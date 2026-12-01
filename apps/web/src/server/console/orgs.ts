import "server-only";
import { and, count, eq, gte, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { agentSettings, appointments, contacts, googleAccounts, messages, tenants, waAccounts, type Db } from "@rudd/db";

// Sarmadax Console back office. Deliberately cross-tenant (the one exception to withTenant): reached
// only through the signed /api/internal/console routes. Returns counts and the owner's contact
// email, never conversation content. Shapes follow @sarmadax/console-auth/contract (OrgRow).

export const STATUS_FILTERS = ["all", "trialing", "active", "past_due", "suspended", "read_only"] as const;
export const PAGE_SIZE = 25;

export const listQuerySchema = z.object({
  q: z.string().max(100).default(""),
  status: z.enum(STATUS_FILTERS).default("all"),
  page: z.coerce.number().int().min(1).max(999_999).default(1),
});
export type ListQuery = z.infer<typeof listQuerySchema>;

type Usage = { key: string; value: number; limit: number | null };
export type OrgRow = {
  id: string;
  name: string;
  country: string | null;
  ownerName: string | null;
  ownerEmail: string | null;
  ownerPhone: string | null;
  plan: string;
  status: "active";
  access: "full";
  trialEndsAt: string;
  currentPeriodEnd: string | null;
  onboardingStatus: "new" | "live";
  usage: Usage[];
  createdAt: string;
};

export type TenantFacts = {
  id: string;
  name: string;
  plan: string;
  createdAt: Date;
  businessName: string | null;
  notificationEmail: string | null;
  whatsappConnected: boolean;
  calendarConnected: boolean;
  contacts: number;
  upcomingAppointments: number;
  messages30d: number;
};

// Rudd has no billing yet: every business is active with full access. "Live" once both WhatsApp
// and Google Calendar are connected, since only then can the agent take bookings.
export const toOrgRow = (t: TenantFacts): OrgRow => ({
  id: t.id,
  name: t.businessName?.trim() || t.name,
  country: null,
  ownerName: null,
  ownerEmail: t.notificationEmail,
  ownerPhone: null,
  plan: t.plan,
  status: "active",
  access: "full",
  trialEndsAt: t.createdAt.toISOString(),
  currentPeriodEnd: null,
  onboardingStatus: t.whatsappConnected && t.calendarConnected ? "live" : "new",
  usage: [
    { key: "contacts", value: t.contacts, limit: null },
    { key: "appointments", value: t.upcomingAppointments, limit: null },
    { key: "messages", value: t.messages30d, limit: null },
    { key: "whatsapp", value: t.whatsappConnected ? 1 : 0, limit: 1 },
    { key: "calendar", value: t.calendarConnected ? 1 : 0, limit: 1 },
  ],
  createdAt: t.createdAt.toISOString(),
});

export const matches = (t: Pick<TenantFacts, "name" | "businessName" | "notificationEmail">, q: string): boolean => {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return [t.name, t.businessName, t.notificationEmail].some((v) => v?.toLowerCase().includes(needle));
};

const countsBy = async (db: Db, ids: string[], now: Date) => {
  if (ids.length === 0) return { contacts: new Map<string, number>(), upcoming: new Map<string, number>(), recent: new Map<string, number>() };
  const since = new Date(now.getTime() - 30 * 86_400_000);
  const [c, a, m] = await Promise.all([
    db.select({ id: contacts.tenantId, n: count() }).from(contacts).where(inArray(contacts.tenantId, ids)).groupBy(contacts.tenantId),
    db.select({ id: appointments.tenantId, n: count() }).from(appointments)
      .where(and(inArray(appointments.tenantId, ids), eq(appointments.status, "scheduled"), gte(appointments.startAt, now)))
      .groupBy(appointments.tenantId),
    db.select({ id: messages.tenantId, n: count() }).from(messages)
      .where(and(inArray(messages.tenantId, ids), gte(messages.createdAt, since)))
      .groupBy(messages.tenantId),
  ]);
  const toMap = (rows: Array<{ id: string; n: number }>) => new Map(rows.map((r) => [r.id, Number(r.n)]));
  return { contacts: toMap(c), upcoming: toMap(a), recent: toMap(m) };
};

const baseTenants = (db: Db) =>
  db.select({
    id: tenants.id,
    name: tenants.name,
    plan: tenants.plan,
    createdAt: tenants.createdAt,
    businessName: agentSettings.businessName,
    notificationEmail: agentSettings.notificationEmail,
    waId: waAccounts.id,
    googleId: googleAccounts.id,
  })
    .from(tenants)
    .leftJoin(agentSettings, eq(agentSettings.tenantId, tenants.id))
    .leftJoin(waAccounts, eq(waAccounts.tenantId, tenants.id))
    .leftJoin(googleAccounts, eq(googleAccounts.tenantId, tenants.id));

type Base = Awaited<ReturnType<ReturnType<typeof baseTenants>["execute"]>>[number];

const withCounts = async (db: Db, bases: Base[], now: Date): Promise<OrgRow[]> => {
  const counts = await countsBy(db, bases.map((b) => b.id), now);
  return bases.map((b) => toOrgRow({
    id: b.id, name: b.name, plan: b.plan, createdAt: b.createdAt,
    businessName: b.businessName, notificationEmail: b.notificationEmail,
    whatsappConnected: b.waId !== null, calendarConnected: b.googleId !== null,
    contacts: counts.contacts.get(b.id) ?? 0,
    upcomingAppointments: counts.upcoming.get(b.id) ?? 0,
    messages30d: counts.recent.get(b.id) ?? 0,
  }));
};

// Newest first, 25 a page. Billing filters other than "all"/"active" match nothing (no billing yet).
export const listOrgs = async (db: Db, query: ListQuery, now = new Date()) => {
  if (query.status !== "all" && query.status !== "active") return { rows: [], total: 0, page: query.page };
  const all = await baseTenants(db).orderBy(sql`${tenants.createdAt} desc`, tenants.id);
  const matching = all.filter((t) => matches(t, query.q));
  const slice = matching.slice((query.page - 1) * PAGE_SIZE, query.page * PAGE_SIZE);
  return { rows: await withCounts(db, slice, now), total: matching.length, page: query.page };
};

export const getOrg = async (db: Db, id: string, now = new Date()) => {
  if (!z.string().uuid().safeParse(id).success) return null;
  const [base] = await baseTenants(db).where(eq(tenants.id, id));
  if (!base) return null;
  const [org] = await withCounts(db, [base], now);
  return org ? { org, notes: null, payments: [], events: [] } : null;
};

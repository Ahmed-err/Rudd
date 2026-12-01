import "server-only";
import { db, appointments, contacts, withTenant } from "@rudd/db";
import { and, asc, count, desc, eq, gte, lt, type SQL } from "drizzle-orm";

export const APPOINTMENTS_PAGE_SIZE = 20;

export const APPOINTMENT_VIEWS = ["upcoming", "past", "all"] as const;
export type AppointmentView = (typeof APPOINTMENT_VIEWS)[number];

export type AppointmentRow = {
  id: string;
  status: string;
  startAt: Date;
  endAt: Date;
  serviceId: string | null;
  notes: string | null;
  contactName: string | null;
  contactWaId: string;
  gcalEventId: string | null;
  reminderStatus: string | null;
};

const viewFilter = (tenantId: string, view: AppointmentView, now: Date): SQL | undefined => {
  const scope = withTenant(tenantId, appointments.tenantId);
  if (view === "upcoming") return and(scope, eq(appointments.status, "scheduled"), gte(appointments.startAt, now));
  if (view === "past") return and(scope, lt(appointments.startAt, now));
  return scope;
};

export const listAppointments = async (
  tenantId: string,
  view: AppointmentView = "all",
  page = 0,
  now = new Date(),
): Promise<AppointmentRow[]> =>
  db
    .select({
      id: appointments.id,
      status: appointments.status,
      startAt: appointments.startAt,
      endAt: appointments.endAt,
      serviceId: appointments.serviceId,
      notes: appointments.notes,
      gcalEventId: appointments.gcalEventId,
      reminderStatus: appointments.reminderStatus,
      contactName: contacts.name,
      contactWaId: contacts.waId,
    })
    .from(appointments)
    .innerJoin(contacts, eq(appointments.contactId, contacts.id))
    .where(viewFilter(tenantId, view, now))
    .orderBy(view === "upcoming" ? asc(appointments.startAt) : desc(appointments.startAt))
    .limit(APPOINTMENTS_PAGE_SIZE)
    .offset(page * APPOINTMENTS_PAGE_SIZE);

export const countAppointments = async (
  tenantId: string,
  view: AppointmentView = "all",
  now = new Date(),
): Promise<number> => {
  const [row] = await db.select({ count: count() }).from(appointments).where(viewFilter(tenantId, view, now));
  return row?.count ?? 0;
};

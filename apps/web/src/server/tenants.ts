import "server-only";
import { db, tenants, webhookEvents, withTenant } from "@rudd/db";
import { eq } from "drizzle-orm";
import { disconnectGoogleCalendar } from "@/server/calendar/client";

/**
 * Deletes everything stored for a tenant. Every tenant-scoped table cascades from `tenants`,
 * except raw webhook payloads (no FK, since they arrive before the tenant is known).
 */
export const deleteTenantData = async (tenantId: string): Promise<void> => {
  await disconnectGoogleCalendar(tenantId);
  await db.delete(webhookEvents).where(withTenant(tenantId, webhookEvents.tenantId));
  await db.delete(tenants).where(eq(tenants.id, tenantId));
};

export const tenantIdForClerkOrg = async (clerkOrgId: string): Promise<string | null> => {
  const [row] = await db.select({ id: tenants.id }).from(tenants).where(eq(tenants.clerkOrgId, clerkOrgId)).limit(1);
  return row?.id ?? null;
};

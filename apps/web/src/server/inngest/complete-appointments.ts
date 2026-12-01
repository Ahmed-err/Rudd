import "server-only";
import { db, appointments, tenants, withTenant } from "@rudd/db";
import { and, eq, lt } from "drizzle-orm";
import { inngest } from "./client";
import { AUTO_COMPLETE_AFTER_MS } from "@/features/appointments/outcomes";

// Past appointments default to "completed"; owners flip the exceptions to no-show from the dashboard.
export const completeTenantAppointments = async (tenantId: string, now = new Date()): Promise<number> => {
  const done = await db
    .update(appointments)
    .set({ status: "completed", updatedAt: now })
    .where(
      and(
        withTenant(tenantId, appointments.tenantId),
        eq(appointments.status, "scheduled"),
        lt(appointments.endAt, new Date(now.getTime() - AUTO_COMPLETE_AFTER_MS)),
      ),
    )
    .returning({ id: appointments.id });
  return done.length;
};

export const completePastAppointments = inngest.createFunction(
  { id: "complete-past-appointments", triggers: [{ cron: "7 * * * *" }], concurrency: { limit: 1 }, retries: 2 },
  async ({ step }) => {
    const tenantIds = await step.run("list-tenants", async () =>
      (await db.select({ id: tenants.id }).from(tenants)).map((t) => t.id),
    );
    return step.run("complete", async () => {
      let completed = 0;
      for (const tenantId of tenantIds) completed += await completeTenantAppointments(tenantId);
      return { tenants: tenantIds.length, completed };
    });
  },
);

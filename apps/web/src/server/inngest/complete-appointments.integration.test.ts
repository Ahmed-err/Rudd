import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";

const LOCAL_DB = /@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL ?? "");

describe.skipIf(!LOCAL_DB)("completeTenantAppointments", async () => {
  const { db, tenants, contacts, appointments } = await import("@rudd/db");
  const { eq, inArray } = await import("drizzle-orm");
  const { completeTenantAppointments } = await import("./complete-appointments");

  const H = 60 * 60_000;
  const now = new Date();
  const [tenantA, tenantB] = [randomUUID(), randomUUID()];
  const ids = {
    endedLongAgo: randomUUID(),
    endedJustNow: randomUUID(),
    future: randomUUID(),
    cancelled: randomUUID(),
    otherTenant: randomUUID(),
  };

  const appt = (id: string, tenantId: string, contactId: string, endOffsetH: number, status = "scheduled") => ({
    id,
    tenantId,
    contactId,
    startAt: new Date(now.getTime() + (endOffsetH - 1) * H),
    endAt: new Date(now.getTime() + endOffsetH * H),
    status,
  });

  beforeAll(async () => {
    const [contactA, contactB] = [randomUUID(), randomUUID()];
    await db.insert(tenants).values([
      { id: tenantA, clerkOrgId: `test_${tenantA}`, name: "A" },
      { id: tenantB, clerkOrgId: `test_${tenantB}`, name: "B" },
    ]);
    await db.insert(contacts).values([
      { id: contactA, tenantId: tenantA, waId: "201000000010" },
      { id: contactB, tenantId: tenantB, waId: "201000000011" },
    ]);
    await db.insert(appointments).values([
      appt(ids.endedLongAgo, tenantA, contactA, -3),
      appt(ids.endedJustNow, tenantA, contactA, -1),
      appt(ids.future, tenantA, contactA, 5),
      appt(ids.cancelled, tenantA, contactA, -10, "cancelled"),
      appt(ids.otherTenant, tenantB, contactB, -3),
    ]);
  });

  afterAll(async () => {
    await db.delete(tenants).where(inArray(tenants.id, [tenantA, tenantB]));
  });

  it("completes only this tenant's appointments that ended over two hours ago", async () => {
    expect(await completeTenantAppointments(tenantA, now)).toBe(1);

    const rows = await db
      .select({ id: appointments.id, status: appointments.status })
      .from(appointments)
      .where(inArray(appointments.id, Object.values(ids)));
    const status = Object.fromEntries(rows.map((r) => [r.id, r.status]));

    expect(status[ids.endedLongAgo]).toBe("completed");
    expect(status[ids.endedJustNow]).toBe("scheduled");
    expect(status[ids.future]).toBe("scheduled");
    expect(status[ids.cancelled]).toBe("cancelled");
    expect(status[ids.otherTenant]).toBe("scheduled");
  });

  it("is idempotent", async () => {
    expect(await completeTenantAppointments(tenantA, now)).toBe(0);
    const [row] = await db.select().from(appointments).where(eq(appointments.id, ids.endedLongAgo));
    expect(row?.status).toBe("completed");
  });
});

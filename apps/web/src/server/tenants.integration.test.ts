import { afterAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";

const LOCAL_DB = /@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL ?? "");

describe.skipIf(!LOCAL_DB)("deleteTenantData", async () => {
  const schema = await import("@rudd/db");
  const { db, tenants, agentSettings, contacts, conversations, messages, appointments, waAccounts, googleAccounts, webhookEvents } = schema;
  const { eq, inArray } = await import("drizzle-orm");
  const { deleteTenantData } = await import("./tenants");

  const [doomed, kept] = [randomUUID(), randomUUID()];

  const seed = async (tenantId: string, n: string) => {
    const contactId = randomUUID();
    const conversationId = randomUUID();
    await db.insert(tenants).values({ id: tenantId, clerkOrgId: `test_${tenantId}`, name: n });
    await db.insert(agentSettings).values({ tenantId, businessName: n });
    await db.insert(waAccounts).values({
      tenantId,
      phoneNumberId: `pn_${tenantId}`,
      businessAccountId: "b",
      encryptedAccessToken: "x",
    });
    await db.insert(contacts).values({ id: contactId, tenantId, waId: `2010000${n}` });
    await db.insert(conversations).values({ id: conversationId, tenantId, contactId });
    await db.insert(messages).values({ tenantId, conversationId, direction: "inbound", role: "user", body: "hi", waMessageId: `wamid_${tenantId}` });
    await db.insert(appointments).values({ tenantId, contactId, startAt: new Date(), endAt: new Date(Date.now() + 3600_000) });
    await db.insert(webhookEvents).values({ tenantId, waMessageId: `wamid_${tenantId}`, payload: { from: n } });
  };

  afterAll(async () => {
    await db.delete(tenants).where(inArray(tenants.id, [doomed, kept]));
    await db.delete(webhookEvents).where(inArray(webhookEvents.tenantId, [doomed, kept]));
  });

  it("removes every row belonging to the tenant and nothing else", async () => {
    await seed(doomed, "111");
    await seed(kept, "222");
    // No Google account, so no revoke call leaves the machine.
    await deleteTenantData(doomed);

    for (const table of [agentSettings, waAccounts, googleAccounts, contacts, conversations, messages, appointments, webhookEvents]) {
      const rows = await db.select({ tenantId: table.tenantId }).from(table).where(eq(table.tenantId, doomed));
      expect(rows).toHaveLength(0);
    }
    expect(await db.select().from(tenants).where(eq(tenants.id, doomed))).toHaveLength(0);

    const keptMessages = await db.select().from(messages).where(eq(messages.tenantId, kept));
    expect(keptMessages).toHaveLength(1);
    const keptEvents = await db.select().from(webhookEvents).where(eq(webhookEvents.tenantId, kept));
    expect(keptEvents).toHaveLength(1);
  });
});

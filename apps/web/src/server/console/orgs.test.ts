import { describe, expect, it } from "vitest";
import { listQuerySchema, matches, toOrgRow, type TenantFacts } from "./orgs";

const facts: TenantFacts = {
  id: "7c1d2e4a-1111-4222-8333-944455556666", name: "Clerk Org Name", plan: "free",
  createdAt: new Date("2026-11-01T08:00:00Z"), businessName: "Smile Dental", notificationEmail: "owner@smile.test",
  whatsappConnected: true, calendarConnected: false, contacts: 42, upcomingAppointments: 3, messages30d: 310,
};

describe("toOrgRow", () => {
  it("uses the business name, the owner's notification email and counts only", () => {
    const row = toOrgRow(facts);
    expect(row).toMatchObject({
      id: facts.id, name: "Smile Dental", ownerEmail: "owner@smile.test", plan: "free",
      status: "active", access: "full", onboardingStatus: "new", createdAt: "2026-11-01T08:00:00.000Z",
    });
    expect(row.usage).toEqual([
      { key: "contacts", value: 42, limit: null },
      { key: "appointments", value: 3, limit: null },
      { key: "messages", value: 310, limit: null },
      { key: "whatsapp", value: 1, limit: 1 },
      { key: "calendar", value: 0, limit: 1 },
    ]);
  });

  it("is live once WhatsApp and Calendar are both connected, and falls back to the org name", () => {
    expect(toOrgRow({ ...facts, calendarConnected: true }).onboardingStatus).toBe("live");
    expect(toOrgRow({ ...facts, businessName: null }).name).toBe("Clerk Org Name");
    expect(toOrgRow({ ...facts, businessName: "  " }).name).toBe("Clerk Org Name");
  });
});

describe("search and query", () => {
  it("matches name, business name or email, case-insensitively", () => {
    expect(matches(facts, "")).toBe(true);
    expect(matches(facts, "SMILE")).toBe(true);
    expect(matches(facts, "owner@")).toBe(true);
    expect(matches(facts, "clerk org")).toBe(true);
    expect(matches(facts, "nope")).toBe(false);
  });

  it("validates the Console's query string", () => {
    expect(listQuerySchema.parse({})).toEqual({ q: "", status: "all", page: 1 });
    expect(listQuerySchema.parse({ q: "x", status: "active", page: "2" })).toEqual({ q: "x", status: "active", page: 2 });
    expect(listQuerySchema.safeParse({ status: "bogus" }).success).toBe(false);
    expect(listQuerySchema.safeParse({ page: "0" }).success).toBe(false);
  });
});

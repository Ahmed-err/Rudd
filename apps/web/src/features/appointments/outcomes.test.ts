import { describe, expect, it } from "vitest";
import { canSetOutcome, computeOutcomeStats, nextOutcomes } from "./outcomes";

const now = new Date("2026-03-10T12:00:00Z");
const past = new Date("2026-03-10T09:00:00Z");
const future = new Date("2026-03-11T09:00:00Z");

describe("outcome eligibility", () => {
  it("allows past scheduled, completed and no-show appointments", () => {
    expect(canSetOutcome({ status: "scheduled", startAt: past }, now)).toBe(true);
    expect(canSetOutcome({ status: "completed", startAt: past }, now)).toBe(true);
    expect(canSetOutcome({ status: "no_show", startAt: past }, now)).toBe(true);
  });

  it("refuses future and cancelled appointments", () => {
    expect(canSetOutcome({ status: "scheduled", startAt: future }, now)).toBe(false);
    expect(canSetOutcome({ status: "cancelled", startAt: past }, now)).toBe(false);
  });

  it("offers the opposite outcome", () => {
    expect(nextOutcomes({ status: "completed", startAt: past }, now)).toEqual(["no_show"]);
    expect(nextOutcomes({ status: "no_show", startAt: past }, now)).toEqual(["completed"]);
    expect(nextOutcomes({ status: "scheduled", startAt: past }, now)).toEqual(["completed", "no_show"]);
    expect(nextOutcomes({ status: "scheduled", startAt: future }, now)).toEqual([]);
  });
});

describe("computeOutcomeStats", () => {
  const rows = (completed: number, noShows: number, reminderStatus: string | null) => [
    ...Array.from({ length: completed }, () => ({ status: "completed", reminderStatus })),
    ...Array.from({ length: noShows }, () => ({ status: "no_show", reminderStatus })),
  ];

  it("computes the overall no-show rate", () => {
    const stats = computeOutcomeStats([...rows(8, 2, null), { status: "cancelled", reminderStatus: null }]);
    expect(stats).toMatchObject({ attended: 8, noShows: 2, noShowRate: 0.2 });
  });

  it("splits by whether a reminder was actually sent", () => {
    const stats = computeOutcomeStats([
      ...rows(9, 1, "sent_text"),
      ...rows(1, 1, "sent_template"),
      ...rows(6, 4, null),
      ...rows(3, 2, "skipped_booked_inside_window"),
    ]);
    expect(stats.withReminder).toEqual({ total: 12, noShows: 2, rate: 2 / 12 });
    expect(stats.withoutReminder).toEqual({ total: 15, noShows: 6, rate: 0.4 });
  });

  it("withholds rates below the minimum sample", () => {
    const stats = computeOutcomeStats(rows(2, 1, "sent_text"));
    expect(stats.noShowRate).toBeNull();
    expect(stats.withReminder.rate).toBeNull();
    expect(stats.withReminder.total).toBe(3);
  });
});

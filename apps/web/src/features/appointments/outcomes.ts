import type { AppointmentOutcome } from "@rudd/shared";

export const AUTO_COMPLETE_AFTER_MS = 2 * 60 * 60_000;
export const MIN_SAMPLE = 5;

type Appt = { status: string; startAt: Date };

// Outcomes only make sense once the appointment has started; cancelled ones stay cancelled.
export const canSetOutcome = (appt: Appt, now: Date): boolean =>
  appt.startAt.getTime() <= now.getTime() && ["scheduled", "completed", "no_show"].includes(appt.status);

export const nextOutcomes = (appt: Appt, now: Date): AppointmentOutcome[] => {
  if (!canSetOutcome(appt, now)) return [];
  if (appt.status === "completed") return ["no_show"];
  if (appt.status === "no_show") return ["completed"];
  return ["completed", "no_show"];
};

type Rate = { total: number; noShows: number; rate: number | null };

export type OutcomeStats = {
  attended: number;
  noShows: number;
  noShowRate: number | null;
  withReminder: Rate;
  withoutReminder: Rate;
};

const rate = (rows: Array<{ status: string }>): Rate => {
  const noShows = rows.filter((r) => r.status === "no_show").length;
  return { total: rows.length, noShows, rate: rows.length >= MIN_SAMPLE ? noShows / rows.length : null };
};

/** Rows are past appointments with a final outcome (completed or no_show). */
export const computeOutcomeStats = (rows: Array<{ status: string; reminderStatus: string | null }>): OutcomeStats => {
  const finished = rows.filter((r) => r.status === "completed" || r.status === "no_show");
  const overall = rate(finished);
  return {
    attended: finished.length - overall.noShows,
    noShows: overall.noShows,
    noShowRate: overall.rate,
    withReminder: rate(finished.filter((r) => r.reminderStatus?.startsWith("sent_"))),
    withoutReminder: rate(finished.filter((r) => !r.reminderStatus?.startsWith("sent_"))),
  };
};

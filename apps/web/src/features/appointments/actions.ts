"use server";

import { getSessionTenant } from "@/lib/session";
import { db, agentSettings, appointments, withTenant } from "@rudd/db";
import { appointmentOutcomeSchema, type AppointmentOutcome } from "@rudd/shared";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { cancelAppointmentForTenant } from "@/server/appointments";
import { canSetOutcome } from "./outcomes";

export const cancelAppointment = async (appointmentId: string): Promise<{ notified: boolean }> => {
  z.string().uuid().parse(appointmentId);
  const { tenantId } = await getSessionTenant();

  const [settings] = await db
    .select({ timezone: agentSettings.timezone })
    .from(agentSettings)
    .where(withTenant(tenantId, agentSettings.tenantId))
    .limit(1);

  const { notified } = await cancelAppointmentForTenant(tenantId, appointmentId, {
    notify: { timeZone: settings?.timezone ?? "UTC" },
  });

  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
  return { notified };
};

export const setAppointmentOutcome = async (appointmentId: string, outcome: AppointmentOutcome): Promise<void> => {
  z.string().uuid().parse(appointmentId);
  const parsedOutcome = appointmentOutcomeSchema.parse(outcome);
  const { tenantId } = await getSessionTenant();

  const scope = and(withTenant(tenantId, appointments.tenantId), eq(appointments.id, appointmentId));
  const [appt] = await db
    .select({ status: appointments.status, startAt: appointments.startAt })
    .from(appointments)
    .where(scope)
    .limit(1);
  if (!appt) throw new Error("Appointment not found");
  if (!canSetOutcome(appt, new Date())) throw new Error("Only past, non-cancelled appointments can be marked");

  await db.update(appointments).set({ status: parsedOutcome, updatedAt: new Date() }).where(scope);

  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
};

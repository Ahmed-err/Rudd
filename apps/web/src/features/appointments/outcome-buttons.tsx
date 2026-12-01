"use client";

import { useTransition, type ReactElement } from "react";
import type { AppointmentOutcome } from "@rudd/shared";
import { setAppointmentOutcome } from "./actions";
import { cn } from "@/lib/utils";

type Props = {
  appointmentId: string;
  outcomes: AppointmentOutcome[];
  labels: Record<AppointmentOutcome, string>;
};

export const OutcomeButtons = ({ appointmentId, outcomes, labels }: Props): ReactElement => {
  const [isPending, startTransition] = useTransition();
  return (
    <div className="flex flex-wrap gap-1">
      {outcomes.map((o) => (
        <button
          key={o}
          type="button"
          disabled={isPending}
          onClick={() => startTransition(() => setAppointmentOutcome(appointmentId, o))}
          className={cn(
            "h-7 rounded-md px-2 text-xs font-medium transition-colors disabled:opacity-50",
            o === "no_show" ? "text-rose-700 hover:bg-rose-50" : "text-emerald-700 hover:bg-emerald-50",
          )}
        >
          {labels[o]}
        </button>
      ))}
    </div>
  );
};

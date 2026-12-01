"use client";

import { useTransition, type ReactElement } from "react";
import { Button } from "@/components/ui/button";
import { disconnectGoogle } from "./actions";

type Props = { label: string; pendingLabel: string; confirmLabel: string };

export const GoogleDisconnectButton = ({ label, pendingLabel, confirmLabel }: Props): ReactElement => {
  const [isPending, startTransition] = useTransition();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={isPending}
      className="text-destructive hover:text-destructive"
      onClick={() => {
        if (window.confirm(confirmLabel)) startTransition(() => disconnectGoogle());
      }}
    >
      {isPending ? pendingLabel : label}
    </Button>
  );
};

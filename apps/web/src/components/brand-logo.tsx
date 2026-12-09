import type { ReactElement } from "react";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = { name: string; className?: string; tone?: "default" | "light" };

export const BrandLogo = ({ name, className, tone = "default" }: Props): ReactElement => (
  <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
    <span
      className={cn(
        "grid size-8 place-items-center rounded-lg shadow-sm",
        tone === "light" ? "bg-white text-primary" : "bg-primary text-primary-foreground",
      )}
    >
      <MessageCircle className="size-4.5" strokeWidth={2.25} aria-hidden />
    </span>
    <span className={cn("text-lg", tone === "light" && "text-white")}>{name}</span>
  </span>
);

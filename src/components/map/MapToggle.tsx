"use client";

import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** A switch on the fan's map (Prieteni, Misiuni, Aglomerație): filled with the foreground color while on. */
export function MapToggle({
  icon: Icon,
  label,
  on,
  onChange,
}: {
  icon: LucideIcon;
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className={cn("h-11 shrink-0 gap-1.5 px-2.5 md:h-9 md:gap-2 md:px-4", on && "border-foreground bg-foreground text-background ui-hover:bg-foreground/90")}
    >
      <Icon className="size-4" aria-hidden />
      {label}
    </Button>
  );
}

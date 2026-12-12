"use client";

import { festivalClock } from "@/lib/format";
import { useFestival } from "@/store/festival";
import { useSimControls } from "@/store/sim-controls";

/** The festival's time, from the store; while NIBIRU AI chooses a pont or a quest, the clock waits and says so. */
export function FestivalClock() {
  const minute = useFestival((s) => s.minute);
  const deciding = useSimControls((s) => s.deciding);
  return (
    <div className="flex items-baseline gap-3">
      <p role="status" className="text-sm font-semibold text-muted-foreground">
        {deciding ? "NIBIRU AI alege…" : ""}
      </p>
      <p className="text-2xl font-bold tabular-nums">
        <span className="sr-only">Ora festivalului: </span>
        {festivalClock(minute)}
      </p>
    </div>
  );
}

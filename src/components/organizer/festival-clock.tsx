"use client";

import { festivalClock } from "@/lib/format";
import { useFestival } from "@/store/festival";

/** The festival's time, from the store. When the clock waits for the AI, the scenario's bar says so (scenario-bar.tsx). */
export function FestivalClock() {
  const minute = useFestival((s) => s.minute);
  return (
    <p className="text-xl font-bold tabular-nums sm:text-2xl">
      <span className="sr-only">Ora festivalului: </span>
      {festivalClock(minute)}
    </p>
  );
}

"use client";

import { festivalClock } from "@/lib/format";
import { useFestival } from "@/store/festival";

/** The festival's time, from the store (the simulator moves it from phase 1). */
export function FestivalClock() {
  const minute = useFestival((s) => s.minute);
  return (
    <p className="text-h2 tabular-nums">
      <span className="sr-only">Ora festivalului: </span>
      {festivalClock(minute)}
    </p>
  );
}

"use client";

import { ZONE_BY_ID, type ZoneId } from "@/data/zones";
import { count, num } from "@/lib/format";
import { FULL_ABOVE } from "@/lib/heat";
import { change, COUNTED } from "@/night/metrics";
import { useFestival } from "@/store/festival";
import { useNight } from "@/store/night";
import { Stat, StatRow } from "./ui";

/** The window of the longest queue's change, in minutes. */
const QUEUE_TREND_MIN = 3;

/** The four figures at the top of Live (docs/DASHBOARD.md, "Live"), each with the line that says where it is going. */
export function KpiRow() {
  const people = useFestival((s) => s.people);
  const zones = useFestival((s) => s.zones);
  const interventions = useFestival((s) => s.interventions);
  const rows = useNight((s) => s.rows);

  const peopleChange = change(rows, (r) => r.people, 10);
  const full = COUNTED.filter((id) => zones[id].load > FULL_ABOVE);

  let longest: ZoneId | null = null;
  for (const id of COUNTED) {
    const w = zones[id].waitMin;
    if (w !== null && w > 0 && (longest === null || w > (zones[longest].waitMin ?? 0))) longest = id;
  }
  // The longest queue's change over the last minutes, beside the figure; nothing when it barely moves.
  const queueChange = longest ? change(rows, (r) => r.seen[longest].waitMin, QUEUE_TREND_MIN) : null;
  const queueDelta =
    queueChange !== null && Math.abs(queueChange) > 1
      ? `${queueChange > 0 ? "+" : "−"}${Math.round(Math.abs(queueChange))} min în ultimele ${QUEUE_TREND_MIN} min`
      : undefined;

  const active = interventions.filter((i) => i.status === "active");
  const ponts = active.filter((i) => i.kind !== "quest").length;
  const quests = active.length - ponts;
  const breakdown = [ponts > 0 ? count(ponts, "pont", "ponturi") : null, quests > 0 ? count(quests, "quest", "quest-uri") : null].filter(Boolean).join(" și ");

  return (
    <StatRow className="mt-4">
      <Stat
        label="Persoane în festival"
        value={num(people)}
        sub={peopleChange === null ? undefined : peopleChange === 0 ? "Fără schimbare în ultimele 10 min" : `${peopleChange > 0 ? "+" : "−"}${num(Math.abs(peopleChange))} în ultimele 10 min`}
      />
      <Stat label="Zone pline" value={full.length} sub={full.length > 0 ? full.map((id) => ZONE_BY_ID[id].name).join(", ") : undefined} />
      <Stat
        label="Cea mai lungă coadă"
        value={longest ? `${zones[longest].waitMin} min` : "0 min"}
        delta={queueDelta}
        sub={longest ? ZONE_BY_ID[longest].name : undefined}
      />
      <Stat label="Intervenții active" value={active.length} sub={breakdown || undefined} />
    </StatRow>
  );
}

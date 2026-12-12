"use client";

import { ZONE_BY_ID, type ZoneId } from "@/data/zones";
import { count, num } from "@/lib/format";
import { FULL_ABOVE } from "@/lib/heat";
import { change, COUNTED } from "@/night/metrics";
import { useFestival } from "@/store/festival";
import { useNight } from "@/store/night";
import { Stat, StatRow } from "./ui";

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
  const queueChange = longest ? change(rows, (r) => r.seen[longest].waitMin, 3) : null;
  const direction = queueChange === null ? "" : queueChange > 1 ? " · urcă" : queueChange < -1 ? " · scade" : " · stabilă";

  const active = interventions.filter((i) => i.status === "active");
  const ponts = active.filter((i) => i.kind !== "quest").length;
  const quests = active.length - ponts;
  const breakdown = [ponts > 0 ? count(ponts, "pont", "ponturi") : null, quests > 0 ? count(quests, "quest", "quest-uri") : null].filter(Boolean).join(" · ");

  return (
    <StatRow className="mt-4">
      <Stat
        label="În festival"
        value={num(people)}
        sub={peopleChange === null ? undefined : peopleChange === 0 ? "la fel ca acum 10 min" : `${peopleChange > 0 ? "+" : "−"}${num(Math.abs(peopleChange))} în ultimele 10 min`}
      />
      <Stat label="Zone pline" value={full.length} sub={full.length > 0 ? full.map((id) => ZONE_BY_ID[id].name).join(", ") : "niciuna"} />
      <Stat
        label="Cea mai lungă coadă"
        value={longest ? `${zones[longest].waitMin} min` : "–"}
        sub={longest ? `${ZONE_BY_ID[longest].name}${direction}` : "nicio coadă"}
      />
      <Stat label="Intervenții active" value={active.length} sub={breakdown || undefined} />
    </StatRow>
  );
}

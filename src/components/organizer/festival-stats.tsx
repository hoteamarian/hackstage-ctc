"use client";

import { ZONE_BY_ID, ZONES, type ZoneId } from "@/data/zones";
import { num } from "@/lib/format";
import { EMPTY_BELOW, FULL_ABOVE } from "@/lib/heat";
import { useFestival, type ZoneState } from "@/store/festival";
import { Stat, StatRow } from "./ui";

const ids = ZONES.map((z) => z.id) as ZoneId[];
/** Entrances are left out: an empty entrance mid-evening is not a problem to solve. */
const namesWhere = (zones: Record<ZoneId, ZoneState>, test: (z: ZoneState) => boolean) =>
  ids.filter((id) => ZONE_BY_ID[id].kind !== "entrance" && test(zones[id])).map((id) => ZONE_BY_ID[id].name).join(", ");

/** The night at a glance, from the store. Selectors return strings and numbers, so nothing re-renders for nothing. */
export function FestivalStats() {
  const people = useFestival((s) => ids.reduce((sum, id) => sum + s.zones[id].people, 0));
  const full = useFestival((s) => namesWhere(s.zones, (z) => z.load > FULL_ABOVE));
  const empty = useFestival((s) => namesWhere(s.zones, (z) => z.load < EMPTY_BELOW));
  const longest = useFestival((s) => ids.reduce<ZoneId | null>((best, id) => ((s.zones[id].waitMin ?? -1) > (best ? (s.zones[best].waitMin ?? -1) : -1) ? id : best), null));
  const longestMin = useFestival((s) => (longest ? s.zones[longest].waitMin : null));
  const countOf = (names: string) => (names ? names.split(", ").length : 0);

  return (
    <StatRow>
      <Stat label="Oameni în festival" value={num(people)} />
      <Stat label="Zone pline" value={countOf(full)} sub={full || undefined} />
      <Stat label="Zone goale" value={countOf(empty)} sub={empty || undefined} />
      <Stat label="Cea mai lungă coadă" value={longestMin !== null ? `${longestMin} min` : "–"} sub={longest ? ZONE_BY_ID[longest].name : undefined} />
    </StatRow>
  );
}

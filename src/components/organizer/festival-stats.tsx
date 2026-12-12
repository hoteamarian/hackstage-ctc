"use client";

import { ZONE_BY_ID, ZONES, type ZoneId } from "@/data/zones";
import { num } from "@/lib/format";
import { EMPTY_BELOW, FULL_ABOVE } from "@/lib/heat";
import { useFestival, type ZoneState } from "@/store/festival";
import { Stat, StatRow } from "./ui";

/** Entrances are left out: an empty entrance mid-evening is not a problem to solve. */
const counted = ZONES.filter((z) => z.kind !== "entrance").map((z) => z.id) as ZoneId[];
const ids = ZONES.map((z) => z.id) as ZoneId[];

/**
 * The zones that pass a test, as one string of ids ("arena|bar-1"). A string is compared by value, so the
 * component re-renders only when the set of zones changes, not on every snapshot.
 */
const zonesWhere = (zones: Record<ZoneId, ZoneState>, test: (z: ZoneState) => boolean) => counted.filter((id) => test(zones[id])).join("|");
const split = (key: string) => (key ? (key.split("|") as ZoneId[]) : []);
const names = (list: ZoneId[]) => list.map((id) => ZONE_BY_ID[id].name).join(", ");

/** The zone with the longest queue, among those with a queue sensor; null when no queue anywhere. */
function longestQueue(zones: Record<ZoneId, ZoneState>): ZoneId | null {
  let best: ZoneId | null = null;
  for (const id of ids) {
    const w = zones[id].waitMin;
    if (w !== null && w > 0 && (best === null || w > (zones[best].waitMin ?? 0))) best = id;
  }
  return best;
}

/** The night at a glance, from the store. */
export function FestivalStats() {
  const people = useFestival((s) => s.people);
  const full = split(useFestival((s) => zonesWhere(s.zones, (z) => z.load > FULL_ABOVE)));
  const empty = split(useFestival((s) => zonesWhere(s.zones, (z) => z.load < EMPTY_BELOW)));
  const longest = useFestival((s) => longestQueue(s.zones));
  const longestMin = useFestival((s) => (longest ? s.zones[longest].waitMin : null));

  return (
    <StatRow>
      <Stat label="Oameni în festival" value={num(people)} />
      <Stat label="Zone pline" value={full.length} sub={names(full) || undefined} />
      <Stat label="Zone goale" value={empty.length} sub={names(empty) || undefined} />
      <Stat label="Cea mai lungă coadă" value={longestMin !== null ? `${longestMin} min` : "–"} sub={longest ? ZONE_BY_ID[longest].name : undefined} />
    </StatRow>
  );
}

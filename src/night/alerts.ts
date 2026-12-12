/**
 * The alerts on Live (docs/DASHBOARD.md, "Live"): few, each with a threshold and a duration so it does not flicker,
 * each saying what NIBIRU does about it. From the night's rows (what the organizer saw), never from the truth.
 */
import { ZONE_BY_ID, ZONES, type ZoneId } from "@/data/zones";
import { FULL_ABOVE } from "@/lib/heat";
import { setPlaying } from "@/quests/planner";
import type { Intervention } from "@/store/festival";
import type { MinuteRow } from "./history";
import { change, COUNTED, minutesOverNow, risingFor } from "./metrics";

/** A zone over 85% this many minutes in a row is an alert. */
export const FULL_FOR_MIN = 5;
/** A queue at least this long, rising at each of the last RISING_FOR minutes, is an alert. */
export const LONG_QUEUE_MIN = 15;
export const RISING_FOR = 3;
/** A stage under this share of its capacity while a set plays is an opportunity. */
export const EMPTY_STAGE = 0.2;
export const MAX_ALERTS = 4;

export type AlertKind = "full" | "rising" | "empty-set";

export interface Alert {
  id: string;
  kind: AlertKind;
  zone: ZoneId;
  title: string;
  /** What NIBIRU does about it, or that nothing is running there. */
  action: string;
}

/** What is running at a zone: the pont or quest that touches it, said from that zone's side. */
function actionFor(zone: ZoneId, interventions: readonly Intervention[]): string {
  const active = interventions.filter((i) => i.status === "active");
  const from = active.find((i) => i.from === zone);
  if (from?.kind === "pont" && from.to) return `Pont activ spre ${ZONE_BY_ID[from.to].name}`;
  if (from?.kind === "pont-timp") return "Pont de revenire activ";
  const to = active.find((i) => i.to === zone);
  if (to?.kind === "quest") return "Quest activ";
  if (to?.kind === "pont" && to.from) return `Pont activ dinspre ${ZONE_BY_ID[to.from].name}`;
  return "Nicio intervenție";
}

export function alerts(rows: readonly MinuteRow[], interventions: readonly Intervention[]): Alert[] {
  const last = rows.at(-1);
  if (!last) return [];
  const out: Alert[] = [];
  for (const zone of COUNTED) {
    const name = ZONE_BY_ID[zone].name;
    const full = minutesOverNow(rows, (r) => r.seen[zone].load, FULL_ABOVE);
    // "Peste 85%", not "plină": the zone names are of every gender ("Muzeul Planetelor", "Food Corner").
    if (full >= FULL_FOR_MIN)
      out.push({ id: `full:${zone}`, kind: "full", zone, title: `${name} peste ${Math.round(FULL_ABOVE * 100)}% în ultimele ${full} min`, action: actionFor(zone, interventions) });
  }
  for (const zone of COUNTED) {
    const wait = (r: MinuteRow) => r.seen[zone].waitMin;
    const now = wait(last);
    if (now === null || now < LONG_QUEUE_MIN || !risingFor(rows, wait, RISING_FOR)) continue;
    const before = now - (change(rows, wait, RISING_FOR) ?? 0);
    out.push({
      id: `rising:${zone}`,
      kind: "rising",
      zone,
      title: `Coada la ${ZONE_BY_ID[zone].name}: ${Math.round(before)} → ${Math.round(now)} min în ultimele ${RISING_FOR} min`,
      action: actionFor(zone, interventions),
    });
  }
  for (const z of ZONES) {
    if (z.kind !== "stage") continue;
    const set = setPlaying(z.id, last.minute);
    const load = last.seen[z.id].load;
    if (!set || load >= EMPTY_STAGE) continue;
    out.push({
      id: `empty-set:${z.id}`,
      kind: "empty-set",
      zone: z.id,
      title: `${z.name} goală (${Math.round(load * 100)}%) cât cântă ${set.artist}`,
      action: actionFor(z.id, interventions),
    });
  }
  return out.slice(0, MAX_ALERTS);
}

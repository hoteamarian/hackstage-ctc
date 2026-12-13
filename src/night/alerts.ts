/**
 * The alerts on Live (docs/SCENARIU-CONCERT.md): the long queues, longest first, each saying what NIBIRU does about it.
 * A queue is an alert once it has stayed at LONG_QUEUE_MIN or more for QUEUE_FOR_MIN minutes, so it does not flicker.
 * From the night's rows (what the organizer saw), never from the truth.
 */
import { ZONE_BY_ID, type ZoneId } from "@/data/zones";
import { LONG_QUEUE_MIN } from "@/lib/heat";
import type { Intervention } from "@/store/festival";
import type { MinuteRow } from "./history";
import { COUNTED, minutesOverNow } from "./metrics";

export const QUEUE_FOR_MIN = 3;
export const MAX_ALERTS = 4;

export interface Alert {
  id: string;
  zone: ZoneId;
  title: string;
  /** What NIBIRU does about it, or that nothing is running there. */
  action: string;
}

/** The pont that reaches this queue, said from its side: where it sends people. */
function actionFor(zone: ZoneId, interventions: readonly Intervention[]): string {
  const pont = interventions.find((i) => i.status === "active" && i.kind === "pont" && i.sources.includes(zone));
  return pont ? `Pont activ: ${pont.destinations.map((d) => ZONE_BY_ID[d.to].name).join(", ")}` : "Nicio intervenție";
}

export function alerts(rows: readonly MinuteRow[], interventions: readonly Intervention[]): Alert[] {
  const last = rows.at(-1);
  if (!last) return [];
  const out: { alert: Alert; wait: number }[] = [];
  for (const zone of COUNTED) {
    const wait = last.seen[zone].waitMin;
    // Waits are whole minutes: "at LONG_QUEUE_MIN or more" is "over LONG_QUEUE_MIN − 1".
    if (wait === null || minutesOverNow(rows, (r) => r.seen[zone].waitMin, LONG_QUEUE_MIN - 1) < QUEUE_FOR_MIN) continue;
    out.push({ alert: { id: `queue:${zone}`, zone, title: `Coadă de ${Math.round(wait)} min la ${ZONE_BY_ID[zone].name}`, action: actionFor(zone, interventions) }, wait });
  }
  return out
    .sort((a, b) => b.wait - a.wait || a.alert.zone.localeCompare(b.alert.zone))
    .slice(0, MAX_ALERTS)
    .map((x) => x.alert);
}

/**
 * What the organizer sees (docs/FAZA-2.md): an estimate made only from signals NIBIRU would have, never from
 * what the simulator knows. A pure function, so it is tested on hand-made signals.
 *
 * - Everyone inside: the gate scans in, minus the scans out, exact.
 * - The crowd in each zone: the visitors the app places there, ÷ the share of visitors the app sees. That share is
 *   itself measured (app locations inside ÷ those inside), so nothing is assumed. Payments are not used for the
 *   crowd: they count buyers, and many people at a bar or a stand do not buy (the accuracy test showed it).
 * - The wait at each point of service (docs/SIMULARE-REALISTA.md, faza B): its camera's count ÷ its payments per
 *   minute (Little's law). A zone's wait is the average of its points weighted by their tills; the shortest and the
 *   longest are kept too: the fan's map shows the shortest, the organizer's alerts the longest.
 * - Coming toward a zone: the visitors whose app shows them getting closer over the last minute, ÷ the same share.
 * - A declaration by the organizer overrides the crowd of its zone for DECLARATION_MANUAL_MIN minutes. The teams'
 *   own declarations are shown beside the estimate as a human check.
 */
import { POINTS, ratePerTill, ZONES, type ZoneId } from "@/data/zones";
import type { FestivalSnapshot, PointState, ZoneState } from "@/store/festival";
import type { Signals, ZoneSignals } from "./engine";
import { APP_SHARE, DECLARATION_MANUAL_MIN, RATE_WINDOW_MIN } from "./params";

/** Average per minute over the first `window` full minutes of a history (most recent first). */
export function ratePerMin(history: number[], window: number): number {
  const k = Math.min(window, history.length);
  if (k === 0) return 0;
  let sum = 0;
  for (let i = 0; i < k; i++) sum += history[i];
  return sum / k;
}

/**
 * Little's law: people waiting ÷ payments per minute. With a queue, the tills are all busy: the pace is never taken
 * below 90% of their full pace, or a queue that has just formed (the payments of the last 2 minutes still slow) would
 * read far longer than it is. Before any payment, the full pace.
 */
export function estimateWait(queued: number, paidPerMin: number, tills: number, perTill: number = 1.5): number {
  if (queued <= 0) return 0;
  const full = tills * perTill;
  const rate = paidPerMin > 0 ? Math.max(paidPerMin, full * 0.9) : full;
  return Math.round(queued / rate);
}

/** The share of visitors the app sees: app locations inside ÷ those inside; the expected share before anyone is in. */
export function appShare(signals: Pick<Signals, "entered" | "appInside"> & { exited?: number }): number {
  const inside = signals.entered - (signals.exited ?? 0);
  return inside > 0 && signals.appInside > 0 ? signals.appInside / inside : APP_SHARE;
}

const pointsOf = new Map(ZONES.map((z) => [z.id as ZoneId, POINTS.filter((p) => p.zoneId === z.id)]));

/** Each point's wait, from its own camera and tills; null for a zone without cameras. */
function pointStates(id: ZoneId, signals: Signals): PointState[] | null {
  const own = pointsOf.get(id) ?? [];
  if (own.length === 0 || !signals.points) return null;
  const out: PointState[] = [];
  for (const p of own) {
    const s = signals.points[p.id];
    if (!s?.queue) return null;
    const queued = s.queue[0] ?? 0;
    out.push({ id: p.id, name: p.name, tills: p.tills, sells: p.sells, queued, waitMin: estimateWait(queued, ratePerMin(s.payments, RATE_WINDOW_MIN), p.tills, ratePerTill(p.sells)) });
  }
  return out;
}

function zoneEstimate(id: ZoneId, capacity: number, s: ZoneSignals, points: PointState[] | null, minute: number, share: number): ZoneState {
  let waitMin: number | null = null;
  let bestWaitMin: number | null = null;
  let worstWaitMin: number | null = null;
  if (points && points.length > 0) {
    let weighted = 0;
    let tills = 0;
    for (const p of points) {
      weighted += p.waitMin * p.tills;
      tills += p.tills;
    }
    waitMin = Math.round(weighted / tills);
    bestWaitMin = Math.min(...points.map((p) => p.waitMin));
    worstWaitMin = Math.max(...points.map((p) => p.waitMin));
  }
  const approaching = Math.round((s.approaching ?? 0) / share);
  const common = { waitMin, bestWaitMin, worstWaitMin, points, approaching, declared: s.declared };
  const manual = s.declared?.by === "organizer" && minute - s.declared.at < DECLARATION_MANUAL_MIN;
  if (manual && s.declared) {
    return { ...common, people: Math.round(s.declared.level * capacity), load: s.declared.level, source: "manual", updatedAt: s.declared.at };
  }
  // Those who solved a quest's clue here are certainly here: never fewer than them.
  const people = Math.max(Math.round(s.app / share), s.clues);
  return { ...common, people, load: Math.min(1, people / capacity), source: "app", updatedAt: minute };
}

export function estimate(signals: Signals): FestivalSnapshot {
  const share = appShare(signals);
  const zones = {} as Record<ZoneId, ZoneState>;
  for (const z of ZONES) zones[z.id] = zoneEstimate(z.id, z.capacity, signals.zones[z.id], pointStates(z.id, signals), signals.minute, share);
  // Gate scans count everyone exactly, in and out.
  return { minute: signals.minute, people: signals.entered - (signals.exited ?? 0), zones, interventions: [] };
}

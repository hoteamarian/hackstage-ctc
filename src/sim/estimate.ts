/**
 * What the organizer sees (docs/FAZA-2.md): an estimate made only from signals NIBIRU would have, never from
 * what the simulator knows. A pure function, so it is tested on hand-made signals.
 *
 * - Everyone inside: the gate scans, exact.
 * - The crowd in each zone: the visitors the app places there, ÷ the share of visitors the app sees. That share is
 *   itself measured (app locations inside ÷ gate scans), so nothing is assumed. Payments are not used for the
 *   crowd: they count buyers, and many people at a bar or a stand do not buy (the accuracy test showed it).
 * - The wait at a queue: the camera's count ÷ the payments per minute (Little's law).
 * - A declaration by the organizer overrides the crowd of its zone for DECLARATION_MANUAL_MIN minutes. The teams'
 *   own declarations are shown beside the estimate as a human check.
 */
import { ZONES, type ZoneId } from "@/data/zones";
import type { FestivalSnapshot, ZoneState } from "@/store/festival";
import type { Signals, ZoneSignals } from "./engine";
import { APP_SHARE, DECLARATION_MANUAL_MIN, PAYMENTS_PER_TILL_MIN, RATE_WINDOW_MIN } from "./params";

const tillsOf = new Map(ZONES.map((z) => [z.id as ZoneId, "pos" in z ? z.pos.reduce((n, p) => n + p.tills, 0) : 0]));

/** Average per minute over the first `window` full minutes of a history (most recent first). */
export function ratePerMin(history: number[], window: number): number {
  const k = Math.min(window, history.length);
  if (k === 0) return 0;
  let sum = 0;
  for (let i = 0; i < k; i++) sum += history[i];
  return sum / k;
}

/** Little's law: people waiting ÷ payments per minute. Before any payment, the tills' full pace. */
export function estimateWait(queued: number, paidPerMin: number, tills: number): number {
  if (queued <= 0) return 0;
  const rate = paidPerMin > 0 ? paidPerMin : tills * PAYMENTS_PER_TILL_MIN;
  return Math.round(queued / rate);
}

/** The share of visitors the app sees: app locations inside ÷ gate scans; the expected share before anyone is in. */
export function appShare(signals: Pick<Signals, "entered" | "appInside">): number {
  return signals.entered > 0 && signals.appInside > 0 ? signals.appInside / signals.entered : APP_SHARE;
}

function zoneEstimate(id: ZoneId, capacity: number, s: ZoneSignals, minute: number, share: number): ZoneState {
  const waitMin = s.queue && s.payments ? estimateWait(s.queue[0] ?? 0, ratePerMin(s.payments, RATE_WINDOW_MIN), tillsOf.get(id) ?? 0) : null;
  const manual = s.declared?.by === "organizer" && minute - s.declared.at < DECLARATION_MANUAL_MIN;
  if (manual && s.declared) {
    return { people: Math.round(s.declared.level * capacity), load: s.declared.level, waitMin, source: "manual", updatedAt: s.declared.at, declared: s.declared };
  }
  // Those who solved a quest's clue here are certainly here: never fewer than them.
  const people = Math.max(Math.round(s.app / share), s.clues);
  return { people, load: Math.min(1, people / capacity), waitMin, source: "app", updatedAt: minute, declared: s.declared };
}

export function estimate(signals: Signals): FestivalSnapshot {
  const share = appShare(signals);
  const zones = {} as Record<ZoneId, ZoneState>;
  for (const z of ZONES) zones[z.id] = zoneEstimate(z.id, z.capacity, signals.zones[z.id], signals.minute, share);
  // Gate scans count everyone exactly; leaving through the gates comes in phase 7.
  return { minute: signals.minute, people: signals.entered, zones, interventions: [] };
}

/**
 * The shared state (docs/PLAN.md): zone crowding, queues, ponts and quests. The fan's balance is not here: it is
 * Beach, Coins! in Sebi's Pass (src/components/pass/pass-store.ts), given with its addPoints.
 * Twice a second it receives what the organizer sees: an estimate made from signals (docs/FAZA-2.md), never what
 * the simulator knows. It starts from the demo's night at its start (22:10). Read one zone at a time: useFestival((s) => s.zones[id]).
 */
import { create } from "zustand";
import type { Product, ZoneId } from "@/data/zones";
import type { Declaration } from "@/sim/engine";
import { organizerView } from "@/sim/instance";

/** Where a zone's crowd comes from: the app's locations, or a declaration by the organizer that overrides them. */
export type ZoneSource = "app" | "manual";

/** One point of service as the organizer sees it: a row of stalls or a bar, its tills, its queue and its wait. */
export interface PointState {
  id: string;
  name: string;
  tills: number;
  sells: Product[];
  /** Visitors the camera counts in its queue. */
  queued: number;
  waitMin: number;
}

export interface ZoneState {
  people: number;
  /** 0 = empty, 1 = full */
  load: number;
  /**
   * Minutes of queue where cameras count it (bars, Food Corner, Terasa Arena): the average of the zone's points weighted
   * by their tills, what a newcomer waits. The shortest (the fan's map) and the longest (the organizer's alerts) beside
   * it; null elsewhere.
   */
  waitMin: number | null;
  bestWaitMin: number | null;
  worstWaitMin: number | null;
  /** Each point of service with its wait; null where there are no cameras. */
  points: PointState[] | null;
  /** Visitors coming toward the zone, from the app's locations over the last minute. */
  approaching: number;
  source: ZoneSource;
  /** Festival minute of the signal behind the crowd figure. */
  updatedAt: number;
  /** The last declaration of the zone's team (or of the organizer), at stages and experiences; null elsewhere. */
  declared: Declaration | null;
}

export type InterventionKind = "pont" | "quest";

/**
 * A pont or a quest (docs/SCENARIU-CONCERT.md): where it sends people and why, what the fan reads, what it promises,
 * how it went. Sebi's clue opens from the card of a quest (`catalogId` names its row in src/data/quests.ts).
 */
export interface Intervention {
  id: string;
  kind: InterventionKind;
  /** pont: the place by the Arena with the longest queue; null for a quest. */
  from: ZoneId | null;
  /** pont: the places by the Arena whose queues it reaches; empty for a quest. */
  sources: ZoneId[];
  /** The destination: a pont's first place, a quest's stand. */
  to: ZoneId | null;
  /** A pont's places, 1–3, each with the wait it states now and the walk; empty for a quest. */
  destinations: PontDestination[];
  /** pont: the wait in the queues by the Arena when it started, in minutes; 0 for a quest. */
  fromWaitMin: number;
  /** For the fan. */
  title: string;
  text: string;
  /** For the organizer: why this one. */
  reason: string;
  points: number;
  /** The benefit at the destination (quest) or the stand's offer (pont). */
  perk: string | null;
  catalogId: string | null;
  author: "claude" | "template";
  status: "active" | "done" | "stopped" | "expired";
  /** Why it ended, and when (festival minute). */
  endReason: string | null;
  endedAt: number | null;
  /** Festival minutes. */
  startedAt: number;
  endsAt: number;
  /** Visitors with the app who got it, who took it, who arrived; points given. */
  sent: number;
  accepted: number;
  arrived: number;
  pointsGiven: number;
  /** For those who arrived through a pont: the queue minutes it promised and those they waited, summed over visitors. */
  promisedMin: number;
  waitedMin: number;
}

/** Where a pont sends people: the place, the wait stated there, the walk. */
export interface PontDestination {
  to: ZoneId;
  waitMin: number;
  walkMin: number;
}

export interface FestivalSnapshot {
  /** Festival minute from the midnight that starts the day (00:30 the next night = 1470). */
  minute: number;
  /** Everyone inside the festival, walking between zones included. */
  people: number;
  zones: Record<ZoneId, ZoneState>;
  interventions: Intervention[];
}

export interface FestivalState extends FestivalSnapshot {
  setSnapshot: (snapshot: FestivalSnapshot) => void;
}

export const useFestival = create<FestivalState>()((set) => ({
  ...organizerView(),
  setSnapshot: (snapshot) => set({ minute: snapshot.minute, people: snapshot.people, zones: snapshot.zones, interventions: snapshot.interventions }),
}));

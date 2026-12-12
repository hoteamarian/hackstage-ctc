/**
 * The shared state (docs/PLAN.md): zone crowding, queues, ponts and quests, and the fan's points.
 * Twice a second it receives what the organizer sees: an estimate made from signals (docs/FAZA-2.md), never what
 * the simulator knows. It starts from the demo's night at 22:40. Read one zone at a time: useFestival((s) => s.zones[id]).
 */
import { create } from "zustand";
import type { ZoneId } from "@/data/zones";
import type { Declaration } from "@/sim/engine";
import { organizerView } from "@/sim/instance";

/** Where a zone's crowd comes from: the app's locations, or a declaration by the organizer that overrides them. */
export type ZoneSource = "app" | "manual";

export interface ZoneState {
  people: number;
  /** 0 = empty, 1 = full */
  load: number;
  /** Minutes of queue where a camera counts it (bars, Food Corner), from the camera and the tills; null elsewhere. */
  waitMin: number | null;
  source: ZoneSource;
  /** Festival minute of the signal behind the crowd figure. */
  updatedAt: number;
  /** The last declaration of the zone's team (or of the organizer), at stages and experiences; null elsewhere. */
  declared: Declaration | null;
}

export type InterventionKind = "pont" | "pont-timp" | "quest";

/**
 * A pont or a quest (docs/FAZA-3.md): where it sends people and why, what the fan reads, what it promises, how it
 * went. Sebi's clue opens from the card of a quest (`catalogId` names its row in src/data/quests.ts).
 */
export interface Intervention {
  id: string;
  kind: InterventionKind;
  /** The crowded zone (pont); null for a quest. */
  from: ZoneId | null;
  /** The destination; null for "pont-timp". */
  to: ZoneId | null;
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
}

export interface FestivalSnapshot {
  /** Festival minute from the midnight that starts the day (00:30 the next night = 1470). */
  minute: number;
  /** Everyone inside the festival, walking between zones included. */
  people: number;
  zones: Record<ZoneId, ZoneState>;
  interventions: Intervention[];
}

export type PointsSource = "quest" | "clue" | "puzzle" | "offer";

export interface PointsEntry {
  source: PointsSource;
  amount: number;
  label: string;
  /** Festival minute. */
  at: number;
}

export interface FestivalState extends FestivalSnapshot {
  points: { total: number; history: PointsEntry[] };
  setSnapshot: (snapshot: FestivalSnapshot) => void;
  /** The only way to give points in the Fan Pass. */
  addPoints: (source: PointsSource, amount: number, label: string) => void;
}

export const useFestival = create<FestivalState>()((set) => ({
  ...organizerView(),
  points: { total: 0, history: [] },
  setSnapshot: (snapshot) => set({ minute: snapshot.minute, people: snapshot.people, zones: snapshot.zones, interventions: snapshot.interventions }),
  addPoints: (source, amount, label) =>
    set((s) => ({
      points: {
        total: s.points.total + amount,
        history: [{ source, amount, label, at: s.minute }, ...s.points.history],
      },
    })),
}));

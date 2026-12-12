/**
 * The shared state (docs/PLAN.md): zone crowding, queues, quests and the fan's points.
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

export type QuestStatus = "active" | "done" | "stopped";

export interface Quest {
  id: string;
  from: ZoneId;
  to: ZoneId;
  title: string;
  points: number;
  status: QuestStatus;
  accepted: number;
  arrived: number;
  /** Festival minute when it started. */
  startedAt: number;
}

export interface FestivalSnapshot {
  /** Festival minute from the midnight that starts the day (00:30 the next night = 1470). */
  minute: number;
  /** Everyone inside the festival, walking between zones included. */
  people: number;
  zones: Record<ZoneId, ZoneState>;
  quests: Quest[];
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
  setSnapshot: (snapshot) => set({ minute: snapshot.minute, people: snapshot.people, zones: snapshot.zones, quests: snapshot.quests }),
  addPoints: (source, amount, label) =>
    set((s) => ({
      points: {
        total: s.points.total + amount,
        history: [{ source, amount, label, at: s.minute }, ...s.points.history],
      },
    })),
}));

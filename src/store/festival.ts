/**
 * The shared state (docs/PLAN.md): zone crowding, queues, quests and the fan's points.
 * The simulator pushes a snapshot twice a second with setSnapshot (src/sim/runner.ts); the store starts from
 * the demo's simulator at 22:40. Read one zone at a time: useFestival((s) => s.zones[id]).
 */
import { create } from "zustand";
import type { ZoneId } from "@/data/zones";
import { getSim } from "@/sim/instance";

export interface ZoneState {
  people: number;
  /** 0 = empty, 1 = full */
  load: number;
  /** Minutes of queue where a sensor counts it (bars, Food Corner); null elsewhere. */
  waitMin: number | null;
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
  ...getSim().snapshot(),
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

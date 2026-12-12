/** The night's history for the pages (src/night/history.ts): a row a minute, and the minute of the first intervention. */
import { create } from "zustand";
import { rowOf, type MinuteRow } from "@/night/history";
import { estimate } from "@/sim/estimate";
import { getSim } from "@/sim/instance";

interface NightState {
  rows: MinuteRow[];
  /** The festival minute of the first pont or quest: until then the two nights are the same. */
  firstIntervention: number | null;
}

/** The first row: the night as it stands now (the demo's start, the same on the server and in the browser). */
export function startingNight(): NightState {
  const sim = getSim();
  return { rows: [rowOf(Math.floor(sim.minute()), estimate(sim.signals()), sim, null)], firstIntervention: null };
}

export const useNight = create<NightState>()(() => startingNight());

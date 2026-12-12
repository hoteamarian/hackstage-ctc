/**
 * The demo's simulator: the fixed seed, run without a screen from 20:00 to 22:40. The server and the
 * browser compute the same state (only exact arithmetic in the simulator), so the page hydrates cleanly.
 */
import type { FestivalSnapshot } from "@/store/festival";
import { createSim, type Sim } from "./engine";
import { estimate } from "./estimate";
import { DEMO_START, SEED } from "./params";

let sim: Sim | null = null;

export function getSim(): Sim {
  if (!sim) sim = createDemoSim();
  return sim;
}

/** From the start again: same seed, same night. */
export function resetSim(): Sim {
  sim = createDemoSim();
  return sim;
}

/** What the organizer sees of the demo's night: the estimate from its signals. */
export function organizerView(sim: Sim = getSim()): FestivalSnapshot {
  return estimate(sim.signals());
}

function createDemoSim(): Sim {
  const s = createSim(SEED);
  s.runUntil(DEMO_START);
  return s;
}

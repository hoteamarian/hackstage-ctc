/**
 * The demo's simulator: the fixed seed, run without a screen from 19:00 to the demo's start (22:10). The server and the
 * browser compute the same state (only exact arithmetic in the simulator), so the page hydrates cleanly.
 * Beside it: the director that sends ponts and quests into it, and the same night without them, for "Efectul".
 */
import { Director } from "@/quests/director";
import type { FestivalSnapshot } from "@/store/festival";
import { createSim, type Sim } from "./engine";
import { DEMO_START, SEED } from "./params";

let sim: Sim | null = null;
let director: Director | null = null;
let without: Sim | null = null;

export function getSim(): Sim {
  if (!sim) sim = createDemoSim();
  return sim;
}

export function getDirector(): Director {
  if (!director) director = new Director(getSim());
  return director;
}

/**
 * The same night with no pont and no quest, brought to the demo's minute when asked. Created on first use, in the
 * browser only: the server never needs it.
 */
export function getNightWithout(): Sim {
  if (!without) without = createDemoSim();
  without.runUntil(getSim().minute());
  return without;
}

/** From the start again: same seed, same night, no ponts or quests. */
export function resetSim(): Sim {
  sim = createDemoSim();
  director = new Director(sim);
  without = null;
  return sim;
}

/** What the organizer sees of the demo's night: the estimate from its signals, and the ponts and quests sent. */
export function organizerView(): FestivalSnapshot {
  return getDirector().view();
}

function createDemoSim(): Sim {
  const s = createSim(SEED);
  s.runUntil(DEMO_START);
  return s;
}

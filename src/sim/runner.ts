/**
 * The simulator's loop in the browser: fixed steps of 5 festival seconds inside requestAnimationFrame
 * (one festival minute per real second at 1×), a summary to the store every 500 ms. No React here.
 */
import { hm, type ZoneId } from "@/data/zones";
import { useFestival } from "@/store/festival";
import { useSimControls } from "@/store/sim-controls";
import { getSim, organizerView, resetSim } from "./instance";
import { STEP_S } from "./params";

const PUBLISH_MS = 500;
/** After a hidden tab, do not catch up on all the time it missed at once. */
const MAX_FRAME_MS = 250;
export const ARENA_SET_END = hm(23);

let frame = 0;
let last = 0;
let lastPublish = 0;
let pending = 0; // festival seconds not yet stepped

function tick(now: number) {
  const dt = Math.min(MAX_FRAME_MS, now - last);
  last = now;
  const { playing, speed } = useSimControls.getState();
  if (playing) {
    pending += (dt / 1000) * 60 * speed;
    const sim = getSim();
    while (pending >= STEP_S) {
      sim.step();
      pending -= STEP_S;
    }
  }
  if (now - lastPublish >= PUBLISH_MS) {
    lastPublish = now;
    publish();
  }
  frame = requestAnimationFrame(tick);
}

/** The store gets what the organizer sees: the estimate from the signals, not the simulator's truth. */
export function publish() {
  useFestival.getState().setSnapshot(organizerView());
}

/** The organizer declares a zone's level in place of its team (docs/FAZA-2.md, "Declarațiile echipelor"). */
export function declareLevel(zoneId: ZoneId, level: number) {
  getSim().declare(zoneId, level);
  publish();
}

/** Starts the loop; returns the function that stops it. */
export function startRunner(): () => void {
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  return () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
}

/** "Se termină concertul de la Arena": the same steps, run at once up to 23:00. */
export function endArenaSet() {
  const sim = getSim();
  if (sim.minute() < ARENA_SET_END) sim.runUntil(ARENA_SET_END);
  pending = 0;
  publish();
}

/** Back to 22:40, with the same seed. */
export function restart() {
  resetSim();
  pending = 0;
  publish();
}

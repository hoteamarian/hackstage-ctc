/**
 * The simulator's loop in the browser: fixed steps of 5 festival seconds inside requestAnimationFrame
 * (one festival minute per real second at 1×), a summary to the store every 500 ms. No React here.
 *
 * Every PLAN_EVERY_MIN festival minutes the director looks at the night (docs/SCENARIU-CONCERT.md). When something is
 * worth sending, it starts at that same minute: a pont once its texts are written (the clock waits for NIBIRU AI, or the
 * template), a quest at once with its mission's texts from Misiuni și hunt. The steps are the ones runDirected takes in
 * the tests, so the template's night is theirs.
 *
 * The night is a scenario (src/sim/scenario.ts): it opens paused, moves a minute at a time or to a chapter ahead,
 * and never runs past its end.
 */
import type { ZoneId } from "@/data/zones";
import { askClaude } from "@/quests/ask";
import { isPlanningMinute } from "@/quests/director";
import { isPont, type Variant } from "@/quests/planner";
import { rowOf } from "@/night/history";
import { templateDecision } from "@/quests/templates";
import { startingNight, useNight } from "@/store/night";
import { createPublisher } from "@/sync/festival-channel";
import { useFestival } from "@/store/festival";
import { useSimControls } from "@/store/sim-controls";
import { estimate } from "./estimate";
import { getDirector, getNightWithout, getSim, organizerView, resetSim } from "./instance";
import { STEP_S } from "./params";
import { SCENARIO } from "./scenario";

const PUBLISH_MS = 500;
/** After a hidden tab, do not catch up on all the time it missed at once. */
const MAX_FRAME_MS = 250;

let frame = 0;
let last = 0;
let lastPublish = 0;
let pending = 0; // festival seconds not yet stepped
/** Run at once up to this minute ("+1 min", a chapter ahead), stopping for decisions on the way. */
let target: number | null = null;
/** Changes on "Ia-o de la capăt": a decision that comes back for an earlier night is dropped. */
let night = 0;
/** Run by the fan's app: the template decides, whatever the organizer's switch says, so a phone never asks Claude. */
let templateOnly = false;
/** The fan's app opened alone: at the end, the night starts over, so the map stays alive. */
let loop = false;
/** Whether the night has already run in this window (the organizer's page, before the fan's): then it goes on. */
let ranHere = false;
/** On the organizer's page: the channel the fan's windows listen to. */
let channel: ReturnType<typeof createPublisher> | null = null;
/** The minute of the first pont or quest: until then the night without them is the same night, not run apart. */
let first: number | null = null;

function tick(now: number) {
  const dt = Math.min(MAX_FRAME_MS, now - last);
  last = now;
  const controls = useSimControls.getState();
  const sim = getSim();
  if (!controls.deciding) {
    if (target !== null) {
      while (sim.minute() < target && !useSimControls.getState().deciding) stepOnce();
      if (sim.minute() >= target) target = null;
      pending = 0;
    } else if (controls.playing) {
      pending += (dt / 1000) * 60 * controls.speed;
      while (pending >= STEP_S && sim.minute() < SCENARIO.end && !useSimControls.getState().deciding) {
        stepOnce();
        pending -= STEP_S;
      }
      // The clock stops for the decision: what was left of this frame does not run after it.
      if (useSimControls.getState().deciding) pending = 0;
    }
    if (getSim().minute() >= SCENARIO.end) atEnd();
  }
  if (now - lastPublish >= PUBLISH_MS) {
    lastPublish = now;
    publish();
  }
  frame = requestAnimationFrame(tick);
}

/**
 * One step; on reaching a new minute, its row in the night's history; on a planning minute, the director's review,
 * and a decision when something is worth sending.
 */
function stepOnce() {
  const sim = getSim();
  const before = Math.floor(sim.minute());
  sim.step();
  const minute = Math.floor(sim.minute());
  if (minute === before) return;
  record(minute);
  if (!isPlanningMinute(minute)) return;
  const variants = getDirector().review();
  if (variants.length > 0) void decide(variants[0]);
}

/** The row of this minute: what the organizer sees, and the two nights (the one without, once they have parted). */
function record(minute: number) {
  const sim = getSim();
  const row = rowOf(minute, estimate(sim.signals()), sim, first !== null ? getNightWithout() : null);
  useNight.setState((s) => ({ rows: [...s.rows, row] }));
}

/**
 * The clock waits while NIBIRU AI (or the template) writes a pont; a quest takes its mission's texts at once. Either
 * starts at the same festival minute.
 */
async function decide(variant: Variant) {
  const controls = useSimControls.getState();
  const director = getDirector();
  const startedFor = night;
  controls.setDeciding(true);
  const decision = controls.mode === "ai" && !templateOnly && isPont(variant) ? await askClaude(director.request(variant)) : templateDecision(variant);
  if (startedFor !== night) return;
  if (first === null) {
    first = Math.floor(director.sim.minute());
    useNight.setState({ firstIntervention: first });
  }
  director.launch(variant, decision.choice, decision.author);
  useSimControls.getState().setDeciding(false);
  publish();
}

/** The store gets what the organizer sees: the estimate from the signals, not the simulator's truth. */
export function publish() {
  const snapshot = organizerView();
  useFestival.getState().setSnapshot(snapshot);
  channel?.publish(snapshot);
}

/** The organizer declares a zone's level in place of its team (docs/FAZA-2.md, "Declarațiile echipelor"). */
export function declareLevel(zoneId: ZoneId, level: number) {
  getSim().declare(zoneId, level);
  publish();
}

/** "Oprește", on a pont or a quest. */
export function stopIntervention(id: string) {
  getDirector().stopByOrganizer(id);
  publish();
}

/** Whether this window has run the night already: switching to the fan's app here goes on with it at once. */
export function nightRanHere(): boolean {
  return ranHere;
}

/**
 * Starts the loop; returns the function that stops it. `broadcast`: the organizer's page, whose summary the fan's
 * windows in the same browser show. `templateOnly`: the fan's app, which never asks Claude. `loop`: the fan's app
 * opened alone, whose night starts over at the end.
 */
export function startRunner(options: { broadcast?: boolean; templateOnly?: boolean; loop?: boolean } = {}): () => void {
  templateOnly = options.templateOnly ?? false;
  loop = options.loop ?? false;
  ranHere = true;
  if (options.broadcast && !channel) channel = createPublisher();
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  return () => {
    cancelAnimationFrame(frame);
    frame = 0;
    channel?.close();
    channel = null;
  };
}

/** The end of the scenario: the night stops there (the fan's app alone starts it over). */
function atEnd() {
  pending = 0;
  target = null;
  if (loop) {
    restart();
    useSimControls.getState().setPlaying(true);
  } else if (useSimControls.getState().playing) useSimControls.getState().setPlaying(false);
}

/** "+1 min": exactly one festival minute, with its decisions. Only while paused, and not past the end. */
export function stepMinute() {
  if (useSimControls.getState().deciding) return;
  const next = Math.floor(getSim().minute()) + 1;
  if (next <= SCENARIO.end) target = next;
}

/** To a minute ahead (a chapter): the same steps, run at once, with the decisions on the way. Never backwards. */
export function jumpTo(minute: number) {
  if (minute > getSim().minute()) target = Math.min(minute, SCENARIO.end);
}

/** Back to the start of the scenario, with the same seed, paused. */
export function restart() {
  night += 1;
  first = null;
  resetSim();
  useNight.setState(startingNight());
  pending = 0;
  target = null;
  useSimControls.getState().setDeciding(false);
  useSimControls.getState().setPlaying(false);
  publish();
}

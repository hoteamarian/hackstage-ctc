/**
 * The simulator's loop in the browser: fixed steps of 5 festival seconds inside requestAnimationFrame
 * (one festival minute per real second at 1×), a summary to the store every 500 ms. No React here.
 *
 * Every PLAN_EVERY_MIN festival minutes the director looks at the night (docs/FAZA-3.md, "Bucla în browser"). When
 * something is worth sending, the clock waits for the decision (Claude, or the template) and the pont or quest starts
 * at that same minute: the steps are the ones runDirected takes in the tests, so the template's night is theirs.
 */
import { hm, type ZoneId } from "@/data/zones";
import { askClaude } from "@/quests/ask";
import { isPlanningMinute } from "@/quests/director";
import { nightEffect, totals, type Totals } from "@/quests/effect";
import type { Variant } from "@/quests/planner";
import { templateDecision } from "@/quests/templates";
import { useNightEffect } from "@/store/effect";
import { createPublisher } from "@/sync/festival-channel";
import { useFestival } from "@/store/festival";
import { useSimControls } from "@/store/sim-controls";
import { getDirector, getNightWithout, getSim, organizerView, resetSim } from "./instance";
import { STEP_S } from "./params";

const PUBLISH_MS = 500;
/** After a hidden tab, do not catch up on all the time it missed at once. */
const MAX_FRAME_MS = 250;
export const ARENA_SET_END = hm(23);

let frame = 0;
let last = 0;
let lastPublish = 0;
let pending = 0; // festival seconds not yet stepped
/** Run at once up to this minute ("Se termină concertul de la Arena"), stopping for decisions on the way. */
let target: number | null = null;
/** Changes on "Ia-o de la capăt": a decision that comes back for an earlier night is dropped. */
let night = 0;
/** Run by the fan's app: the template decides, whatever the organizer's switch says, so a phone never asks Claude. */
let templateOnly = false;
/** Whether the night has already run in this window (the organizer's page, before the fan's): then it goes on. */
let ranHere = false;
/** On the organizer's page: the channel the fan's windows listen to. */
let channel: ReturnType<typeof createPublisher> | null = null;
/** The totals at the first pont or quest, and its minute: until then the two nights are the same. */
let first: { totals: Totals; minute: number } | null = null;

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
      while (pending >= STEP_S && !useSimControls.getState().deciding) {
        stepOnce();
        pending -= STEP_S;
      }
      // The clock stops for the decision: what was left of this frame does not run after it.
      if (useSimControls.getState().deciding) pending = 0;
    }
  }
  if (now - lastPublish >= PUBLISH_MS) {
    lastPublish = now;
    publish();
  }
  frame = requestAnimationFrame(tick);
}

/** One step; on reaching a planning minute, the director's review, and a decision when something is worth sending. */
function stepOnce() {
  const sim = getSim();
  const before = Math.floor(sim.minute());
  sim.step();
  const minute = Math.floor(sim.minute());
  if (minute === before || !isPlanningMinute(minute)) return;
  const variants = getDirector().review();
  if (variants.length > 0) void decide(variants);
}

/** The clock waits while Claude (or the template) chooses; the choice starts at the same festival minute. */
async function decide(variants: Variant[]) {
  const controls = useSimControls.getState();
  const director = getDirector();
  const startedFor = night;
  controls.setDeciding(true);
  const decision = controls.mode === "ai" && !templateOnly ? await askClaude(director.request(variants)) : templateDecision(variants);
  if (startedFor !== night) return;
  const chosen = variants.find((v) => v.id === decision.choice.variantId) ?? variants[0];
  first ??= { totals: totals(director.sim), minute: Math.floor(director.sim.minute()) };
  director.launch(chosen, decision.choice, decision.author);
  useSimControls.getState().setDeciding(false);
  publish();
}

/**
 * The store gets what the organizer sees: the estimate from the signals, not the simulator's truth. "Efectul" gets
 * the comparison with the same night without ponts and quests, once there is something to compare.
 */
export function publish() {
  const snapshot = organizerView();
  useFestival.getState().setSnapshot(snapshot);
  channel?.publish(snapshot);
  useNightEffect.setState({ effect: first ? nightEffect(getSim(), getNightWithout(), first.totals, first.minute) : null });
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
 * windows in the same browser show. `templateOnly`: the fan's app, which never asks Claude.
 */
export function startRunner(options: { broadcast?: boolean; templateOnly?: boolean } = {}): () => void {
  templateOnly = options.templateOnly ?? false;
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

/** "Se termină concertul de la Arena": the same steps, run at once up to 23:00, with the decisions on the way. */
export function endArenaSet() {
  if (getSim().minute() < ARENA_SET_END) target = ARENA_SET_END;
}

/** Back to 22:40, with the same seed. */
export function restart() {
  night += 1;
  first = null;
  resetSim();
  pending = 0;
  target = null;
  useSimControls.getState().setDeciding(false);
  publish();
}

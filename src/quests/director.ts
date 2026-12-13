/**
 * The decision loop (docs/FAZA-3.md, "Bucla în browser"): every PLAN_EVERY_MIN festival minutes it stops the ponts
 * and quests whose job is done, asks the planner what is worth sending, and launches the one chosen (by Claude, or by
 * the template without it). The same code runs in the browser and in the tests, so the tests check what the demo does.
 */
import { ZONES, type ZoneId } from "@/data/zones";
import type { Sim } from "@/sim/engine";
import { appShare, estimate } from "@/sim/estimate";
import { DEMO_START } from "@/sim/params";
import type { FestivalSnapshot, Intervention } from "@/store/festival";
import type { QuestRequest } from "./claude";
import { destinationOpen, plan, promisedWait, stopReason, type Variant } from "./planner";
import { LATER_DURATION_MIN, PLAN_EVERY_MIN, PONT_DURATION_MIN, QUEST_DURATION_MIN, RELAUNCH_AFTER_MIN } from "./rules";
import { templateFor, type Choice } from "./templates";

const DURATION = { pont: PONT_DURATION_MIN, "pont-timp": LATER_DURATION_MIN, quest: QUEST_DURATION_MIN };

export const isPlanningMinute = (minute: number) => minute % PLAN_EVERY_MIN === 0;

export class Director {
  readonly interventions: Intervention[] = [];

  constructor(readonly sim: Sim) {}

  /** What the organizer sees now, with the ponts and quests and how they are going. */
  view(): FestivalSnapshot {
    this.sync();
    return { ...estimate(this.sim.signals()), interventions: this.interventions.map((i) => ({ ...i, destinations: i.destinations.map((d) => ({ ...d })) })) };
  }

  /** Stops what has done its job, then returns what is worth sending now (empty when nothing is). */
  review(): Variant[] {
    const minute = Math.floor(this.sim.minute());
    const signals = this.sim.signals();
    const view = estimate(signals);
    const queues: Partial<Record<ZoneId, number[]>> = {};
    for (const [id, s] of Object.entries(signals.zones)) if (s.queue) queues[id as ZoneId] = s.queue;
    this.sync();
    for (const i of this.interventions) {
      if (i.status !== "active") continue;
      const reason = stopReason(i, view, minute);
      if (reason) this.end(i, reason === "a expirat" ? "expired" : "done", reason, minute);
      else if (i.from) {
        // A running pont states the queues as they are now, as the app would, and drops a destination no longer worth it.
        const from = i.from;
        const waits = i.destinations.map((d) => (destinationOpen(from, d, view) ? (promisedWait(d.to, view, d.products) ?? 0) : null));
        for (let k = 0; k < i.destinations.length; k++) if (waits[k] !== null) i.destinations[k].waitMin = waits[k]!;
        this.sim.updateWaits(i.id, view.zones[i.from].waitMin ?? 0, waits);
      }
    }
    return plan({
      minute,
      view,
      queues,
      active: this.interventions.filter((i) => i.status === "active"),
      recent: this.interventions.filter((i) => i.status !== "active" && i.endedAt !== null && minute - i.endedAt < RELAUNCH_AFTER_MIN),
      pointsLastHour: this.interventions.filter((i) => minute - i.startedAt < 60).reduce((sum, i) => sum + i.pointsGiven, 0),
      share: appShare(signals),
    });
  }

  /** What Claude is told about this minute: the zones as the organizer sees them, the variants, the latest ones. */
  request(variants: Variant[]): QuestRequest {
    const view = estimate(this.sim.signals());
    return {
      minute: Math.floor(this.sim.minute()),
      zones: ZONES.map((z) => ({ id: z.id, load: view.zones[z.id].load, waitMin: view.zones[z.id].waitMin })),
      variants,
      recent: this.interventions.slice(-5).map((i) => ({ kind: i.kind, title: i.title, status: i.status })),
    };
  }

  /** Launches the chosen variant now, with the texts chosen for it. */
  launch(variant: Variant, choice: Choice, author: Intervention["author"]): Intervention {
    const minute = Math.floor(this.sim.minute());
    const endsAt = minute + DURATION[variant.kind];
    // NIBIRU is on from its first message: the fan's map shows the queues from then on.
    this.sim.useAppInfo(true);
    this.sim.launch({
      id: variant.id,
      kind: variant.kind,
      from: variant.from,
      to: variant.to,
      destinations: variant.destinations.map((d) => ({ to: d.to, toWaitMin: d.waitMin, maxAccepted: d.maxAccepted })),
      points: variant.points,
      fromWaitMin: variant.fromWaitMin,
      toWaitMin: variant.toWaitMin,
      startedAt: minute,
      endsAt,
      maxAccepted: variant.maxAccepted,
    });
    const intervention: Intervention = {
      id: variant.id,
      kind: variant.kind,
      from: variant.from,
      to: variant.to,
      destinations: variant.destinations.map((d) => ({ to: d.to, waitMin: d.waitMin, walkMin: d.walkMin, products: [...d.products] })),
      title: choice.title,
      text: choice.text,
      reason: choice.reason,
      points: variant.points,
      perk: variant.perk,
      catalogId: variant.catalogId,
      author,
      status: "active",
      endReason: null,
      endedAt: null,
      startedAt: minute,
      endsAt,
      sent: 0,
      accepted: 0,
      arrived: 0,
      pointsGiven: 0,
      promisedMin: 0,
      waitedMin: 0,
    };
    this.interventions.push(intervention);
    return intervention;
  }

  /** "Oprește", from the organizer. */
  stopByOrganizer(id: string) {
    const i = this.interventions.find((x) => x.id === id && x.status === "active");
    if (i) this.end(i, "stopped", "oprit de organizator", Math.floor(this.sim.minute()));
  }

  /** At a planning minute, without Claude: the template launches the best variant. Returns what it launched. */
  stepWithTemplate(): Intervention | null {
    const variants = this.review();
    if (variants.length === 0) return null;
    return this.launch(variants[0], templateFor(variants[0]), "template");
  }

  private end(i: Intervention, status: Intervention["status"], reason: string, minute: number) {
    this.sim.stop(i.id);
    i.status = status;
    i.endReason = reason;
    i.endedAt = minute;
  }

  /** Copies what the simulator counted (sent, accepted, arrived, points) into the interventions. */
  private sync() {
    const stats = new Map(this.sim.launches().map((s) => [s.id, s]));
    for (const i of this.interventions) {
      const s = stats.get(i.id);
      if (!s) continue;
      i.sent = s.sent;
      i.accepted = s.accepted;
      i.arrived = s.arrived;
      i.pointsGiven = s.points;
      i.promisedMin = s.promisedMin;
      i.waitedMin = s.waitedMin;
      if (i.status === "active" && !s.active) {
        i.status = "expired";
        i.endReason = "a expirat";
        i.endedAt = i.endsAt;
      }
    }
  }
}

/**
 * The night run headless with ponts and quests chosen by the template, minute by minute, as the browser runs it,
 * from `from` (the demo starts at 22:40; before it, the night runs on its own). Used by the tests and the report to
 * compare with the same night without them.
 */
export function runDirected(director: Director, until: number, from: number = DEMO_START) {
  const sim = director.sim;
  if (sim.minute() < from) sim.runUntil(Math.min(from, until));
  let minute = Math.floor(sim.minute());
  while (minute < until) {
    minute += 1;
    sim.runUntil(minute);
    if (isPlanningMinute(minute)) director.stepWithTemplate();
  }
}

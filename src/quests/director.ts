/**
 * The decision loop (docs/SCENARIU-CONCERT.md): every PLAN_EVERY_MIN festival minutes it stops what is done, keeps the
 * running pont's places up to date, asks the planner what is worth sending, and launches it with the texts NIBIRU AI
 * (or the template) wrote. The same code runs in the browser and in the tests, so the tests check what the demo does.
 */
import type { ZoneId } from "@/data/zones";
import type { Sim } from "@/sim/engine";
import { estimate } from "@/sim/estimate";
import { DEMO_START } from "@/sim/params";
import type { FestivalSnapshot, Intervention } from "@/store/festival";
import type { QuestRequest } from "./claude";
import { arenaWait, crowdedZones, destinationOpen, destinationRoom, drinkWait, plan, stopReason, type PontVariant, type Variant } from "./planner";
import { PLAN_EVERY_MIN, PONT_DURATION_MIN, QUEST_DURATION_MIN } from "./rules";
import { templateFor, type Choice } from "./templates";

const DURATION = { pont: PONT_DURATION_MIN, quest: QUEST_DURATION_MIN };

export const isPlanningMinute = (minute: number) => minute % PLAN_EVERY_MIN === 0;

export class Director {
  readonly interventions: Intervention[] = [];

  constructor(readonly sim: Sim) {}

  /** What the organizer sees now, with the ponts and quests and how they are going. */
  view(): FestivalSnapshot {
    this.sync();
    return { ...estimate(this.sim.signals()), interventions: this.interventions.map((i) => ({ ...i, sources: [...i.sources], destinations: i.destinations.map((d) => ({ ...d })) })) };
  }

  /** Stops what is done, refreshes the running pont, then returns what is worth sending now, the first to launch first. */
  review(): Variant[] {
    const minute = Math.floor(this.sim.minute());
    const view = estimate(this.sim.signals());
    this.sync();
    const launches = new Map(this.sim.launches().map((s) => [s.id, s]));
    // Visitors on their way to each place through a pont: the app knows who accepted and has not paid there yet.
    const onTheWay: Partial<Record<ZoneId, number>> = {};
    for (const i of this.interventions) {
      const st = launches.get(i.id);
      if (st) i.destinations.forEach((d, k) => (onTheWay[d.to] = (onTheWay[d.to] ?? 0) + (st.onTheWay[k] ?? 0)));
    }
    for (const i of this.active()) {
      const reason = stopReason(i, view, minute);
      if (reason) this.end(i, reason === "a expirat" ? "expired" : "done", reason, minute);
    }
    const crowded = crowdedZones(view);
    for (const i of this.active()) {
      if (i.kind === "pont") this.refresh(i, view, onTheWay, launches.get(i.id)?.byDestination ?? []);
      else {
        // A running quest reaches the zones crowded now: one that filled since it started too.
        i.sources = [...crowded];
        this.sim.updateSources(i.id, crowded);
      }
    }
    return plan({ minute, view, active: this.active(), onTheWay });
  }

  private active() {
    return this.interventions.filter((i) => i.status === "active");
  }

  /**
   * The running pont, every planning minute: each place states its queue now and takes as many more people as it can
   * serve while its total time still saves PONT_MIN_GAIN_MIN (maxWaitAt); one past it closes (null). The wait by the
   * Arena is the one now.
   */
  private refresh(i: Intervention, view: FestivalSnapshot, onTheWay: Partial<Record<ZoneId, number>>, taken: number[]) {
    const waits = i.destinations.map((d) => (destinationOpen(d.to, view) ? drinkWait(d.to, view) : null));
    const quotas = i.destinations.map((d, k) => (taken[k] ?? 0) + (waits[k] === null ? 0 : destinationRoom(d.to, view, onTheWay[d.to] ?? 0)));
    i.destinations.forEach((d, k) => {
      if (waits[k] !== null) d.waitMin = waits[k]!;
    });
    this.sim.updatePont(i.id, { fromWaitMin: arenaWait(view), toWaits: waits, quotas });
  }

  /** What NIBIRU AI is told to write about: the minute and the pont the planner chose (quests never go to it). */
  request(pont: PontVariant): QuestRequest {
    return { minute: Math.floor(this.sim.minute()), variant: pont };
  }

  /** Launches the variant now, with the texts written for it. */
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
      sources: variant.sources,
      destinations: variant.destinations.map((d) => ({ to: d.to, toWaitMin: d.waitMin, maxAccepted: d.maxAccepted })),
      points: variant.points,
      fromWaitMin: variant.fromWaitMin,
      toWaitMin: variant.destinations[0]?.waitMin ?? 0,
      startedAt: minute,
      endsAt,
      maxAccepted: variant.maxAccepted,
    });
    const intervention: Intervention = {
      id: variant.id,
      kind: variant.kind,
      from: variant.from,
      to: variant.to,
      sources: [...variant.sources],
      destinations: variant.destinations.map((d) => ({ to: d.to, waitMin: d.waitMin, walkMin: d.walkMin })),
      fromWaitMin: variant.fromWaitMin,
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

  /** At a planning minute, without NIBIRU AI: the template launches the first variant. Returns what it launched. */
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
 * The night run headless with ponts and quests written by the template, minute by minute, as the browser runs it, from
 * `from` (before it, the night runs on its own). Used by the tests and the report to compare with the night without them.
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

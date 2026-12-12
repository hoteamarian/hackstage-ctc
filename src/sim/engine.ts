/**
 * The festival simulator (docs/PLAN.md, "Simulatorul"): plain TypeScript, no React, a fixed seed and a fixed
 * step of 5 festival seconds, so the same seed gives the same night on any machine. People live in typed
 * arrays, one row each. A person is in a zone, walking, or strolling in the open space between zones (the alleys
 * and lawns, which no zone covers). They do not know how crowded other zones are: they find out when they get
 * there (a full zone turns them away) and they see only the queue in front of them.
 *
 * Each person draws from their own random generator, and their reactions to messages from a second one of their
 * own (docs/FAZA-3.md, "numere aleatoare comune"): the same night run with and without ponts and quests differs only
 * through the people those messages reached, so the comparison measures their effect, not noise.
 */
import { SCHEDULE, ZONES, type Product, type ZoneId, type ZoneKind } from "@/data/zones";
import { distM, scatter, walkMin, zoneRadiusM } from "./geometry";
import { nextNode, nodeX, nodeY, planRoute, routeMeters } from "./walkways";
import * as P from "./params";
import { createRng, type Rng } from "./random";

/** Where a person is: not in yet, staying (in a zone, or in the open space when zone is -1), walking, waiting at a till, paying at a till. */
export const OUT = 0;
export const STAY = 1;
export const WALK = 2;
export const QUEUE = 3;
export const SERVED = 4;

/** Why a person walks: to spend time in a zone, to eat or drink, to buy at a sponsor's stand, to stroll, for a quest. */
const LEISURE = 0;
const NEED = 1;
const BUY = 2;
const STROLL = 3;
const QUEST = 4;

/** What a hungry or thirsty person wants; NONE until hunger or thirst comes. */
const NONE = 255;
const PRODUCT_BIT: Record<Product, number> = { food: 1, drink: 2 };
const FOOD = 0;
const DRINK = 1;
const WANT_BIT = [PRODUCT_BIT.food, PRODUCT_BIT.drink];

/** Present in a zone, so counted in its crowd: staying, queueing or paying. */
const inZone = (s: number) => s === STAY || s === QUEUE || s === SERVED;

export interface PaymentEvent {
  /** Festival minute. */
  minute: number;
  zoneId: ZoneId;
  posId: string;
  /** In bani. */
  amount: number;
}

export interface ZoneStats {
  /** Visitors who paid, and the revenue in bani. */
  paid: number;
  revenue: number;
  /** Visitors who saw the queue and left without buying (each attempt counts), and what they would have spent. */
  lost: number;
  lostRevenue: number;
}

/** What really happens in the simulated night: for tests and the report only, never shown to the organizer. */
export interface Truth {
  /** Festival minute (whole minutes). */
  minute: number;
  /** Everyone inside the festival, in visitors. */
  people: number;
  /** queued: visitors standing in the zone's queue (0 where there are no tills). */
  zones: Record<ZoneId, { people: number; load: number; waitMin: number | null; queued: number }>;
}

/** A level declared by a zone's team (0, 0.25, 0.5, 0.75 or 1), when, and by whom. */
export interface Declaration {
  level: number;
  at: number;
  by: "team" | "organizer";
}

/** What NIBIRU would see from one zone (docs/FAZA-2.md), in visitors; null where the zone has no such source. */
export interface ZoneSignals {
  /** Payments taken at the zone's tills, per full minute, most recent first. */
  payments: number[] | null;
  /** People waiting, counted by the camera over the queue: [0] now, then at the start of each past minute. */
  queue: number[] | null;
  /** Visitors whose app places them in the zone now. */
  app: number;
  /** The last declaration of the zone's team, or of the organizer in its place. */
  declared: Declaration | null;
  /** Visitors who solved a quest's clue here in the last 30 minutes (they are certainly here). */
  clues: number;
}

export interface Signals {
  /** Festival minute (whole minutes). */
  minute: number;
  /** Visitors scanned in at the gates so far. */
  entered: number;
  /** Visitors inside whose app reports a location: with `entered`, the share of visitors the app sees. */
  appInside: number;
  zones: Record<ZoneId, ZoneSignals>;
}

/** A pont or a quest as the simulator runs it (docs/FAZA-3.md): who it targets, what it promises, for how long. */
export interface Launch {
  id: string;
  kind: "pont" | "pont-timp" | "quest";
  /** The crowded zone whose surroundings receive a pont; null for a quest. */
  from: ZoneId | null;
  /** The destination; null for "pont-timp". */
  to: ZoneId | null;
  /** Points for each visitor who arrives (has the app and pays there, or solves the clue). */
  points: number;
  /** Estimated waits the message states, in minutes: at the crowded zone, and at the destination (pont). */
  fromWaitMin: number;
  toWaitMin: number;
  /** Festival minutes. */
  startedAt: number;
  endsAt: number;
  /** At most this many visitors take it: beyond that, a pont would just move the queue (docs/FAZA-3.md). */
  maxAccepted: number;
}

/** One message received, as recorded with `trace` on (for the tests of the reaction rules). */
export interface MessageTrace {
  minute: number;
  person: number;
  launchId: string;
  kind: Launch["kind"];
  took: boolean;
  /** Visitors with the app in the group; whether hungry or thirsty; minutes since the previous message. */
  app: number;
  hungry: boolean;
  sinceLast: number;
  /** For a pont: the minutes it would save this person (their wait now − walk − the queue there). */
  gainMin: number | null;
  heldBySet: boolean;
  paying: boolean;
}

export interface LaunchStats {
  id: string;
  active: boolean;
  /** Visitors with the app who got the message, who took it, who arrived; points given. */
  sent: number;
  accepted: number;
  arrived: number;
  points: number;
}

export interface Sim {
  /** Festival minute, with the fraction of the current minute. */
  minute(): number;
  step(): void;
  runUntil(minute: number): void;
  /** What really happens: for tests and the report. The organizer sees estimate(signals()). */
  truth(): Truth;
  signals(): Signals;
  /** The organizer declares a zone's level in place of its team; it holds for DECLARATION_MANUAL_MIN minutes. */
  declare(zoneId: ZoneId, level: number): void;
  /** Starts a pont or a quest now: from the next minute, it reaches people in its area. */
  launch(spec: Launch): void;
  /** The waits a running pont states, refreshed as the queues change (the app shows them live). */
  updateWaits(id: string, fromWaitMin: number, toWaitMin: number): void;
  stop(id: string): void;
  launches(): LaunchStats[];
  stats(): Record<ZoneId, ZoneStats>;
  /** Queue length in visitors, as the queue sensor read it at the last full minute. */
  sensor(zoneId: ZoneId): number;
  /**
   * Live arrays, for drawing and for tests: do not modify. `zone` is an index into ZONES, -1 when walking or in the
   * open space; `app` is how many of the WEIGHT visitors a simulated person stands for have the NIBIRU app with
   * location on (the heatmap draws only them).
   */
  positions(): { x: Float64Array; y: Float64Array; state: Uint8Array; zone: Int8Array; app: Uint8Array; count: number };
  payments(): readonly PaymentEvent[];
  /** Every message received, when created with `trace: true`; empty otherwise. */
  messages(): readonly MessageTrace[];
}

const Z = ZONES.length;
const RING = 15;
const MAX_EVENTS = 200;
/** Declared levels: 0, 25, 50, 75 and 100%. */
const LEVELS = 4;
/** Clue scans count as a sure presence for this long. */
const CLUE_MEMORY_MIN = 30;

/** One step of mulberry32 on a generator state kept in a typed array (integer operations only). */
function nextIn(states: Uint32Array, i: number): number {
  const a = (states[i] + 0x6d2b79f5) >>> 0;
  states[i] = a;
  let t = Math.imul(a ^ (a >>> 15), a | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * `trace`: record every message received (for the tests of the reaction rules). `questAccept`: the base rate at which
 * a quest is taken, QUEST_ACCEPT by default; only the sensitivity report changes it.
 */
export function createSim(seed: number = P.SEED, agents: number = P.AGENTS, options: { trace?: boolean; questAccept?: number } = {}): Sim {
  const n = agents;
  const questAccept = options.questAccept ?? P.QUEST_ACCEPT;
  const trace: MessageTrace[] = [];
  /** Each person's own generator, and a second one for their reactions to messages. */
  const own = new Uint32Array(n);
  const react = new Uint32Array(n);
  const seeder = createRng(seed);
  for (let i = 0; i < n; i++) {
    own[i] = (seeder() * 4294967296) >>> 0;
    react[i] = (seeder() * 4294967296) >>> 0;
  }
  const r = (i: number) => nextIn(own, i);
  const rr = (i: number) => nextIn(react, i);
  const between = (i: number, range: readonly [number, number]) => range[0] + (range[1] - range[0]) * r(i);
  /** scatter() takes a generator: this one draws from the person set in `cur`. */
  let cur = 0;
  const curRng: Rng = () => r(cur);
  /** What only observes the night (who has the app, how teams misjudge) and the system's own draws (payment amounts). */
  const side = createRng((seed ^ 0x5bd1e995) >>> 0);
  const sys = createRng((seed ^ 0x2545f491) >>> 0);
  const pt = { x: 0, y: 0 };

  // ---- zones
  const zoneIds = ZONES.map((z) => z.id) as ZoneId[];
  const kind = ZONES.map((z) => z.kind) as ZoneKind[];
  const zx = Float64Array.from(ZONES, (z) => z.x);
  const zy = Float64Array.from(ZONES, (z) => z.y);
  const radius = Float64Array.from(ZONES, (z) => zoneRadiusM(z.capacity));
  const capacity = Float64Array.from(ZONES, (z) => z.capacity);
  /** How many simulated people fit: capacity in visitors ÷ WEIGHT. */
  const room = Float64Array.from(ZONES, (z) => z.capacity / P.WEIGHT);
  const tills = Int32Array.from(ZONES, (z) => ("pos" in z ? z.pos.reduce((n, p) => n + p.tills, 0) : 0));
  const posId = ZONES.map((z) => ("pos" in z ? z.pos[0].id : ""));
  /** What each zone's tills sell, as bits (food 1, drink 2). */
  const sells = Uint8Array.from(ZONES, (z) => ("pos" in z ? z.pos.reduce((m, p) => p.sells.reduce((mm, s) => mm | PRODUCT_BIT[s], m), 0) : 0));
  const sensorZone = ZONES.map((z) => z.kind === "bar" || z.kind === "food");
  const hasTills = ZONES.map((z) => "pos" in z);
  /** Zones without tills or gates, where the team declares how full it is: the stages and the experiences. */
  const declaredZone = ZONES.map((z) => !("pos" in z) && z.kind !== "entrance");
  const price = ZONES.map((z) => P.PRICE_LEI[z.kind] ?? 0);
  const entrances = ZONES.flatMap((z, i) => (z.kind === "entrance" ? [i] : []));
  const needZones = ZONES.flatMap((_, i) => (sells[i] ? [i] : []));
  const needPref = ZONES.map((z) => P.NEED_PREFERENCE[z.id] ?? P.NEED_PREFERENCE_DEFAULT);
  /** Strolls lead to the open space around these zones (not the entrances, which lie at the edge of the map). */
  const strollAround = ZONES.flatMap((z, i) => (z.kind === "entrance" ? [] : [i]));
  const sets = ZONES.map((z) => SCHEDULE.filter((s) => s.zoneId === z.id));
  const zoneIndex = new Map(zoneIds.map((id, i) => [id, i]));

  // ---- people
  const x = new Float64Array(n);
  const y = new Float64Array(n);
  const tx = new Float64Array(n);
  const ty = new Float64Array(n);
  /** Walking along the walkways: the next node to reach, and the last one before the destination (-1: straight). */
  const wp = new Int16Array(n).fill(-1);
  const wpLast = new Int16Array(n).fill(-1);
  const zone = new Int8Array(n).fill(-1);
  const target = new Int8Array(n).fill(-1);
  const state = new Uint8Array(n);
  const goal = new Uint8Array(n);
  const want = new Uint8Array(n).fill(NONE);
  const afterSet = new Uint8Array(n);
  const entryStep = new Int32Array(n);
  const entrance = new Int8Array(n);
  const nextDecision = new Int32Array(n);
  const need = new Float64Array(n);
  const needRate = new Float64Array(n);
  const patience = new Float64Array(n);
  const app = new Uint8Array(n);
  /** The last message received (festival minute), the launch followed (index, -1 = none) and until when it counts. */
  const messagedAt = new Float64Array(n).fill(-1e9);
  const follows = new Int16Array(n).fill(-1);
  const followUntil = new Float64Array(n);
  /** Simulated people present in each zone; kept by place(), the only function that changes zone or state. */
  const present = new Int32Array(Z);

  const entrySteps = (P.ENTRY_END - P.START) * P.STEPS_PER_MIN;
  for (let i = 0; i < n; i++) {
    const e = entrances[Math.floor(r(i) * entrances.length)];
    entrance[i] = e;
    cur = i;
    scatter(curRng, zx[e], zy[e], radius[e], pt);
    x[i] = pt.x;
    y[i] = pt.y;
    entryStep[i] = Math.floor(r(i) * entrySteps);
    need[i] = between(i, P.NEED_AT_ENTRY);
    needRate[i] = 1 / (between(i, P.NEED_FULL_MIN) * P.STEPS_PER_MIN);
    patience[i] = between(i, P.PATIENCE_MIN);
    // Of the WEIGHT visitors this person stands for, each has the app with probability APP_SHARE.
    for (let k = 0; k < P.WEIGHT; k++) if (side() < P.APP_SHARE) app[i]++;
  }

  // ---- tills, queues, payments, sensors, declarations
  const queue: number[][] = ZONES.map(() => []);
  const serving: Int32Array[] = ZONES.map((_, z) => new Int32Array(tills[z]).fill(-1));
  const serveLeft: Int32Array[] = ZONES.map((_, z) => new Int32Array(tills[z]));
  const paidByMinute: Float64Array[] = ZONES.map(() => new Float64Array(RING));
  const sensorReading = new Float64Array(Z);
  const queueByMinute: Float64Array[] = ZONES.map(() => new Float64Array(RING));
  let lastReading = -1; // minute index of the last per-minute camera reading
  let entered = 0;
  const declaredLevel = new Float64Array(Z).fill(-1);
  const declaredAt = new Float64Array(Z);
  const declaredByOrganizer = new Uint8Array(Z);
  const manualUntil = new Float64Array(Z);
  const clueScans: { minute: number; zone: number; visitors: number }[] = [];
  const stats = zoneIds.map(() => ({ paid: 0, revenue: 0, lost: 0, lostRevenue: 0 }));
  const events: PaymentEvent[] = [];

  // ---- ponts and quests
  const launched: Launch[] = [];
  const launchStats: LaunchStats[] = [];
  const launchFrom: number[] = [];
  const launchTo: number[] = [];

  const attraction = new Float64Array(Z);
  /** One weight per zone, plus one for a stroll in the open space. */
  const weights = new Float64Array(Z + 1);
  let step = 0;

  const minuteNow = () => P.START + step / P.STEPS_PER_MIN;
  const toStep = (minute: number) => Math.round((minute - P.START) * P.STEPS_PER_MIN);
  const steps = (i: number, range: readonly [number, number]) => Math.round(between(i, range) * P.STEPS_PER_MIN);

  /** Moves person i to zone z (-1 = none) and state s, keeping the head count of every zone right. */
  function place(i: number, z: number, s: number) {
    if (inZone(state[i]) && zone[i] >= 0) present[zone[i]]--;
    zone[i] = z;
    state[i] = s;
    if (inZone(s) && z >= 0) present[z]++;
  }

  /** The set that holds a crowd at zone z: a strong set, from SET_LEAD_MIN before it starts until it ends. */
  function setHolding(z: number, minute: number) {
    if (z < 0) return null;
    for (const s of sets[z]) {
      if (minute >= s.start - P.SET_LEAD_MIN && minute < s.end && (P.ATTRACTION_BY_SET[s.artist] ?? 0) >= P.SET_HOLDS_FROM) return s;
    }
    return null;
  }

  /** How much each zone draws people now: the set on stage (from SET_LEAD_MIN before it), otherwise the zone's own pull. */
  function updateAttraction(minute: number) {
    for (let z = 0; z < Z; z++) {
      let a = P.ATTRACTION_BY_ZONE[zoneIds[z]] ?? P.ATTRACTION_BY_KIND[kind[z]];
      for (const s of sets[z]) if (minute >= s.start - P.SET_LEAD_MIN && minute < s.end) a = P.ATTRACTION_BY_SET[s.artist] ?? a;
      attraction[z] = a;
    }
  }

  /** A weighted random choice for person i among count candidates; -1 when no candidate has any weight. */
  function pick(i: number, count: number, weightOf: (k: number) => number): number {
    let sum = 0;
    let lastPositive = -1;
    for (let k = 0; k < count; k++) {
      const w = (weights[k] = weightOf(k));
      if (w > 0) {
        sum += w;
        lastPositive = k;
      }
    }
    if (lastPositive < 0) return -1;
    let left = r(i) * sum;
    for (let k = 0; k < count; k++) {
      if (weights[k] <= 0) continue;
      left -= weights[k];
      if (left < 0) return k;
    }
    return lastPositive; // rounding left it at 0: the last candidate that could be chosen
  }

  /**
   * Where to spend time: a zone, by attraction ÷ (1 + distance ÷ scale), or a stroll in the open space (returns Z).
   * `avoid` is a zone just found full or too busy.
   */
  function chooseLeisure(i: number, avoid: number): number {
    return pick(i, Z + 1, (z) => (z === Z ? P.STROLL_ATTRACTION : z === avoid ? 0 : attraction[z] / (1 + distM(x[i], y[i], zx[z], zy[z]) / P.LEISURE_DIST_M)));
  }

  /** Where to eat or drink: among the zones that sell what the person wants, preference ÷ (1 + distance ÷ scale). */
  function chooseNeed(i: number, justLeftSet: boolean): number {
    if (want[i] === NONE) want[i] = r(i) < (justLeftSet ? P.WANT_FOOD_AFTER_SET : P.WANT_FOOD) ? FOOD : DRINK;
    const bit = WANT_BIT[want[i]];
    const k = pick(i, needZones.length, (j) => {
      const z = needZones[j];
      return sells[z] & bit ? needPref[z] / (1 + distM(x[i], y[i], zx[z], zy[z]) / P.NEED_DIST_M) : 0;
    });
    return k < 0 ? -1 : needZones[k];
  }

  /** Stays in zone z. At a strong set, until it ends (then leaves over a few minutes); otherwise for `range` minutes. */
  function settle(i: number, z: number, range: readonly [number, number]) {
    place(i, z, STAY);
    const set = setHolding(z, minuteNow());
    if (set) {
      nextDecision[i] = toStep(set.end) + Math.floor(r(i) * P.AFTER_SET_SPREAD_MIN * P.STEPS_PER_MIN);
      afterSet[i] = 1;
    } else nextDecision[i] = step + steps(i, range);
  }

  function walkTo(i: number, z: number, g: number) {
    target[i] = z;
    goal[i] = g;
    // To a till: close to the zone's center. Otherwise anywhere in the zone.
    cur = i;
    scatter(curRng, zx[z], zy[z], g === LEISURE || g === QUEST ? radius[z] : Math.min(4, radius[z]), pt);
    tx[i] = pt.x;
    ty[i] = pt.y;
    beginWalk(i);
  }

  /** Starts walking to (tx, ty): along the walkways when they lead there, otherwise straight. */
  function beginWalk(i: number) {
    const route = planRoute(x[i], y[i], tx[i], ty[i]);
    wp[i] = route ? route.first : -1;
    wpLast[i] = route ? route.last : -1;
    place(i, -1, WALK);
  }

  /** A stroll: to a spot in the open space around a zone, then a pause there. */
  function stroll(i: number) {
    const k = strollAround[Math.floor(r(i) * strollAround.length)];
    cur = i;
    scatter(curRng, zx[k], zy[k], P.STROLL_RADIUS_M, pt);
    target[i] = -1;
    goal[i] = STROLL;
    tx[i] = pt.x;
    ty[i] = pt.y;
    beginWalk(i);
  }

  /** Spends time somewhere: walks to zone z, or strolls when z is Z. */
  function goTo(i: number, z: number) {
    if (z === Z) stroll(i);
    else walkTo(i, z, z >= 0 && kind[z] === "sponsor" && r(i) < P.SPONSOR_BUY ? BUY : LEISURE);
  }

  /** Somewhere else to spend time, from where the person stands, never back to `avoid`. */
  function goElsewhere(i: number, avoid: number) {
    const z = chooseLeisure(i, avoid);
    if (z >= 0) goTo(i, z);
    else stroll(i);
  }

  function decide(i: number) {
    const here = zone[i];
    const justLeftSet = afterSet[i] === 1;
    if (justLeftSet) {
      afterSet[i] = 0;
      if (r(i) < P.AFTER_SET_HUNGRY && need[i] < 1) need[i] = 1;
    }
    // The next strong set on the same stage may already be holding its crowd: stay for it, unless hungry.
    if (need[i] < 1 && setHolding(here, minuteNow())) return settle(i, here, P.DWELL_MIN);

    if (need[i] >= 1) {
      const z = chooseNeed(i, justLeftSet);
      if (z >= 0) {
        if (z !== here) return walkTo(i, z, NEED);
        goal[i] = NEED;
        return joinQueue(i, z);
      }
    }
    const z = chooseLeisure(i, -1);
    if (z < 0 || (z === here && kind[z] !== "sponsor")) return settle(i, here, here >= 0 ? P.DWELL_MIN : P.STROLL_PAUSE_MIN);
    if (z === here) {
      // Already at a sponsor's stand: buy there, or stay a while longer.
      if (r(i) >= P.SPONSOR_BUY) return settle(i, here, P.DWELL_MIN);
      goal[i] = BUY;
      return joinQueue(i, z);
    }
    goTo(i, z);
  }

  /** At the tills: joins the queue, or leaves without buying when the queue in front is longer than their patience. */
  function joinQueue(i: number, z: number) {
    const waitMin = (queue[z].length * P.SERVICE_STEPS) / P.STEPS_PER_MIN / tills[z];
    if (waitMin > patience[i]) {
      stats[z].lost += P.WEIGHT;
      stats[z].lostRevenue += P.WEIGHT * price[z] * 100;
      if (goal[i] === NEED) need[i] = Math.min(need[i], P.NEED_AFTER_BALK);
      return goElsewhere(i, z);
    }
    queue[z].push(i);
    place(i, z, QUEUE);
  }

  /** Leaves the queue of zone z without it counting as a lost sale (they follow a pont to a shorter queue). */
  function leaveQueue(i: number, z: number) {
    const k = queue[z].indexOf(i);
    if (k >= 0) queue[z].splice(k, 1);
  }

  function arrive(i: number) {
    const z = target[i];
    x[i] = tx[i];
    y[i] = ty[i];
    target[i] = -1;
    if (goal[i] === STROLL) return settle(i, -1, P.STROLL_PAUSE_MIN);
    if (goal[i] === QUEST) return arriveForQuest(i, z);
    if (goal[i] !== LEISURE) return joinQueue(i, z);
    // A full zone turns people away at the edge: queues may spill over, staying may not.
    if (present[z] >= room[z]) return goElsewhere(i, z);
    settle(i, z, P.DWELL_MIN);
  }

  /**
   * One step of walking: node after node along the walkways, then to the destination. What is left of the step at a
   * node is walked on toward the next, so turns do not slow anyone down.
   */
  function walk(i: number) {
    let budget = P.WALK_M_PER_STEP;
    for (;;) {
      const onWay = wp[i] >= 0;
      const gx = onWay ? nodeX(wp[i]) : tx[i];
      const gy = onWay ? nodeY(wp[i]) : ty[i];
      const d = distM(x[i], y[i], gx, gy);
      if (d > budget) {
        const f = budget / d;
        x[i] += (gx - x[i]) * f;
        y[i] += (gy - y[i]) * f;
        return;
      }
      if (!onWay) return arrive(i);
      x[i] = gx;
      y[i] = gy;
      budget -= d;
      wp[i] = wp[i] === wpLast[i] ? -1 : nextNode(wp[i], wpLast[i]);
    }
  }

  function serveTills(z: number) {
    const slots = serving[z];
    const left = serveLeft[z];
    const minuteIndex = Math.floor(step / P.STEPS_PER_MIN);
    for (let t = 0; t < slots.length; t++) {
      const i = slots[t];
      if (i >= 0) {
        left[t]--;
        if (left[t] % P.PAY_EVERY_STEPS === 0) {
          const amount = Math.round(price[z] * 100 * (0.6 + 0.8 * sys()));
          paidByMinute[z][minuteIndex % RING] += 1;
          stats[z].paid += 1;
          stats[z].revenue += amount;
          events.push({ minute: Math.floor(minuteNow()), zoneId: zoneIds[z], posId: posId[z], amount });
          if (events.length > MAX_EVENTS) events.shift();
        }
        if (left[t] === 0) {
          slots[t] = -1;
          if (goal[i] === NEED) {
            need[i] = r(i) * 0.2;
            want[i] = NONE;
          }
          settle(i, z, P.AFTER_PAY_MIN);
        }
      }
      if (slots[t] < 0 && queue[z].length > 0) {
        const next = queue[z].shift()!;
        slots[t] = next;
        left[t] = P.SERVICE_STEPS;
        place(next, z, SERVED);
        creditPont(next, z);
      }
    }
  }

  // ---- ponts and quests (docs/FAZA-3.md, "Aplicația și mesajele")

  /** A pont is proven by paying at its destination in time: the visitors with the app get its points. */
  function creditPont(i: number, z: number) {
    const k = follows[i];
    if (k < 0 || launched[k].kind !== "pont" || launchTo[k] !== z) return;
    if (minuteNow() <= followUntil[i]) {
      launchStats[k].arrived += P.WEIGHT;
      launchStats[k].points += app[i] * launched[k].points;
    }
    follows[i] = -1;
  }

  /** At a quest's destination: a full zone turns them away; otherwise they stay longer and most solve the clue. */
  function arriveForQuest(i: number, z: number) {
    const k = follows[i];
    follows[i] = -1;
    if (present[z] >= room[z]) return goElsewhere(i, z);
    settle(i, z, P.QUEST_STAY_MIN);
    if (k >= 0 && rr(i) < P.CLUE_SOLVED) {
      launchStats[k].arrived += P.WEIGHT;
      launchStats[k].points += app[i] * launched[k].points;
      clueScans.push({ minute: Math.floor(minuteNow()), zone: z, visitors: app[i] });
    }
  }

  /** The share of person i's groups that hear of a message: at least one of GROUP_SIZE friends has the app. */
  function groupsReached(i: number) {
    // Repeated multiplication, not Math.pow: only exact arithmetic in the simulator.
    const missed = 1 - app[i] / P.WEIGHT;
    let none = 1;
    for (let g = 0; g < P.GROUP_SIZE; g++) none *= missed;
    return 1 - none;
  }

  /** Can person i get a message now: has the app, is inside, not paying, not held by a set, not messaged lately. */
  function reachable(i: number, minute: number) {
    return app[i] > 0 && state[i] !== OUT && state[i] !== SERVED && afterSet[i] === 0 && follows[i] < 0 && minute - messagedAt[i] >= P.MESSAGE_COOLDOWN_MIN;
  }

  /** Inside the area of a pont: at the crowded zone, walking to it, or in the open space around it. */
  function nearPont(i: number, s: number) {
    if (zone[i] === s) return true;
    if (state[i] === WALK && target[i] === s) return true;
    return zone[i] < 0 && distM(x[i], y[i], zx[s], zy[s]) <= radius[s] + P.PONT_RADIUS_M;
  }

  /** Inside the area of a quest: strolling, walking, or in a leisure zone, within QUEST_RADIUS_M of its destination. */
  function nearQuest(i: number, t: number) {
    if (state[i] === QUEUE || zone[i] === t) return false;
    if (zone[i] >= 0 && kind[zone[i]] !== "experience" && kind[zone[i]] !== "stage" && kind[zone[i]] !== "entrance") return false;
    return distM(x[i], y[i], zx[t], zy[t]) <= P.QUEST_RADIUS_M;
  }

  /** The wait person i expects where they are now: their place in the queue, or what the message says. */
  function ownWaitMin(i: number, s: number, stated: number) {
    if (state[i] !== QUEUE || zone[i] !== s) return stated;
    const ahead = queue[s].indexOf(i);
    return (ahead * P.SERVICE_STEPS) / P.STEPS_PER_MIN / tills[s];
  }

  function reactToPont(i: number, k: number) {
    const L = launched[k];
    const s = launchFrom[k];
    const t = launchTo[k];
    if (want[i] === NONE || !(sells[t] & WANT_BIT[want[i]])) return false;
    const gain = ownWaitMin(i, s, L.fromWaitMin) - (walkMin(routeMeters(x[i], y[i], zx[t], zy[t])) + L.toWaitMin);
    lastGain = gain;
    if (gain < P.PONT_MIN_GAIN_MIN || rr(i) >= P.PONT_ACCEPT * groupsReached(i)) return false;
    const walking = walkMin(routeMeters(x[i], y[i], zx[t], zy[t]));
    if (state[i] === QUEUE) leaveQueue(i, s);
    walkTo(i, t, NEED);
    follows[i] = k;
    followUntil[i] = minuteNow() + walking + L.toWaitMin + P.PONT_ARRIVE_SLACK_MIN;
    return true;
  }

  function reactToPontLater(i: number, k: number) {
    const s = launchFrom[k];
    if (want[i] === NONE || need[i] >= P.PONT_LATER_MAX_NEED) return false;
    if (rr(i) >= P.PONT_LATER_ACCEPT * groupsReached(i)) return false;
    if (state[i] === QUEUE) leaveQueue(i, s);
    need[i] = P.PONT_LATER_NEED;
    want[i] = NONE;
    goElsewhere(i, s);
    return true;
  }

  function reactToQuest(i: number, k: number) {
    const L = launched[k];
    const t = launchTo[k];
    const hungry = want[i] !== NONE || need[i] >= 1;
    const d = distM(x[i], y[i], zx[t], zy[t]);
    const chance = hungry ? P.QUEST_ACCEPT_HUNGRY : Math.min(P.QUEST_ACCEPT_MAX, (questAccept * (L.points / P.QUEST_POINTS_REF)) / (1 + d / P.QUEST_DIST_M));
    if (rr(i) >= chance * groupsReached(i)) return false;
    if (state[i] === QUEUE) leaveQueue(i, zone[i]);
    walkTo(i, t, QUEST);
    follows[i] = k;
    followUntil[i] = L.endsAt;
    return true;
  }

  let lastGain: number | null = null;

  /** Once a minute, every active pont and quest reaches the people newly inside its area. */
  function deliverMessages(minute: number) {
    for (let k = 0; k < launched.length; k++) {
      const L = launched[k];
      const st = launchStats[k];
      if (st.active && minute >= L.endsAt) st.active = false;
      if (!st.active) continue;
      // Sent gradually: those not reached this minute may be reached the next.
      const limit = Math.min(L.maxAccepted, st.accepted + Math.max(P.WEIGHT, Math.ceil(L.maxAccepted * P.SEND_PACE)));
      for (let i = 0; i < n; i++) {
        if (st.accepted >= limit) break;
        if (!reachable(i, minute)) continue;
        const inArea = L.kind === "quest" ? nearQuest(i, launchTo[k]) : nearPont(i, launchFrom[k]);
        if (!inArea) continue;
        const sinceLast = minute - messagedAt[i];
        const hungry = want[i] !== NONE || need[i] >= 1;
        const heldBySet = afterSet[i] === 1;
        const paying = state[i] === SERVED;
        messagedAt[i] = minute;
        st.sent += app[i];
        lastGain = null;
        const took = L.kind === "pont" ? reactToPont(i, k) : L.kind === "pont-timp" ? reactToPontLater(i, k) : reactToQuest(i, k);
        if (took) st.accepted += P.WEIGHT;
        if (options.trace) trace.push({ minute, person: i, launchId: L.id, kind: L.kind, took, app: app[i], hungry, sinceLast, gainMin: lastGain, heldBySet, paying });
      }
    }
    // A pont not followed by a payment in time no longer counts.
    for (let i = 0; i < n; i++) if (follows[i] >= 0 && minute > followUntil[i]) follows[i] = -1;
  }

  /**
   * A zone's team declares what it sees, rounded to the nearest level: when the level changed and the last
   * declaration is DECLARATION_MIN_GAP_MIN old, at once when it jumped by two levels or more (the zone suddenly
   * filled or emptied), and anyway every DECLARATION_EVERY_MIN. Sometimes it misjudges by a level.
   */
  function declareFromTeam(z: number, minute: number) {
    if (minute < manualUntil[z]) return;
    let level = Math.round(Math.min(1, present[z] / room[z]) * LEVELS);
    if (side() < P.DECLARATION_MISJUDGED) level = Math.min(LEVELS, Math.max(0, level + (side() < 0.5 ? -1 : 1)));
    const since = minute - declaredAt[z];
    const jump = Math.abs(level / LEVELS - declaredLevel[z]) * LEVELS;
    if (declaredLevel[z] < 0 || (jump >= 1 && since >= P.DECLARATION_MIN_GAP_MIN) || jump >= 2 || since >= P.DECLARATION_EVERY_MIN) {
      declaredLevel[z] = level / LEVELS;
      declaredAt[z] = minute;
      declaredByOrganizer[z] = 0;
    }
  }

  function onNewMinute() {
    const minuteIndex = Math.floor(step / P.STEPS_PER_MIN);
    const minute = Math.floor(minuteNow());
    updateAttraction(minuteNow());
    for (let z = 0; z < Z; z++) {
      if (sensorZone[z]) {
        sensorReading[z] = queue[z].length * P.WEIGHT;
        queueByMinute[z][minuteIndex % RING] = sensorReading[z];
      }
      paidByMinute[z][minuteIndex % RING] = 0;
      if (declaredZone[z]) declareFromTeam(z, minute);
    }
    lastReading = minuteIndex;
    if (launched.length > 0) deliverMessages(minute);
  }

  function doStep() {
    if (step % P.STEPS_PER_MIN === 0) onNewMinute();
    for (let i = 0; i < n; i++) {
      const s = state[i];
      if (s === OUT) {
        if (step >= entryStep[i]) {
          // The ticket is scanned at the gate: the one signal that counts everyone exactly.
          entered += P.WEIGHT;
          settle(i, entrance[i], P.AFTER_ENTRY_MIN);
        }
        continue;
      }
      need[i] += needRate[i];
      if (s === STAY && step >= nextDecision[i]) decide(i);
      else if (s === WALK) walk(i);
    }
    for (let z = 0; z < Z; z++) if (tills[z] > 0) serveTills(z);
    step++;
  }

  /** The wait a newcomer would really have: the people ahead, at the pace of the tills. */
  function trueWaitMin(z: number): number {
    return Math.round((queue[z].length * P.SERVICE_STEPS) / P.STEPS_PER_MIN / tills[z]);
  }

  /** A per-minute ring as a history of full minutes, most recent first, ending at minute index `last`. */
  function history(ring: Float64Array, last: number): number[] {
    const out: number[] = [];
    for (let k = 0; k < P.SIGNAL_HISTORY_MIN && last - k >= 0; k++) out.push(ring[(last - k + RING) % RING]);
    return out;
  }

  updateAttraction(P.START);

  return {
    minute: minuteNow,
    step: doStep,
    runUntil(minute) {
      const until = toStep(minute);
      while (step < until) doStep();
    },
    truth() {
      let inside = 0;
      for (let i = 0; i < n; i++) if (state[i] !== OUT) inside++;
      const zones = {} as Truth["zones"];
      for (let z = 0; z < Z; z++) {
        const people = present[z] * P.WEIGHT;
        zones[zoneIds[z]] = {
          people,
          load: Math.min(1, people / capacity[z]),
          waitMin: sensorZone[z] ? trueWaitMin(z) : null,
          queued: queue[z].length * P.WEIGHT,
        };
      }
      return { minute: Math.floor(minuteNow()), people: inside * P.WEIGHT, zones };
    },
    signals() {
      // Payments: full minutes only, the minute under way has not finished counting.
      const lastFull = Math.floor(step / P.STEPS_PER_MIN) - 1;
      const minute = Math.floor(minuteNow());
      const appIn = new Float64Array(Z);
      const clues = new Float64Array(Z);
      let appInside = 0;
      for (let i = 0; i < n; i++) {
        if (state[i] === OUT) continue;
        appInside += app[i];
        if (zone[i] >= 0) appIn[zone[i]] += app[i];
      }
      for (const c of clueScans) if (minute - c.minute < CLUE_MEMORY_MIN) clues[c.zone] += c.visitors;
      const zones = {} as Signals["zones"];
      for (let z = 0; z < Z; z++) {
        zones[zoneIds[z]] = {
          payments: hasTills[z] ? history(paidByMinute[z], lastFull) : null,
          // The camera counts the queue all the time: now, then the reading at the start of each past minute.
          queue: sensorZone[z] ? [queue[z].length * P.WEIGHT, ...(lastReading >= 0 ? history(queueByMinute[z], lastReading) : [])] : null,
          app: appIn[z],
          declared: declaredZone[z] && declaredLevel[z] >= 0 ? { level: declaredLevel[z], at: declaredAt[z], by: declaredByOrganizer[z] ? "organizer" : "team" } : null,
          clues: clues[z],
        };
      }
      return { minute, entered, appInside, zones };
    },
    declare(zoneId, level) {
      const z = zoneIndex.get(zoneId)!;
      if (!declaredZone[z]) throw new Error(`${zoneId} has no team declarations`);
      const minute = Math.floor(minuteNow());
      declaredLevel[z] = Math.round(Math.min(1, Math.max(0, level)) * LEVELS) / LEVELS;
      declaredAt[z] = minute;
      declaredByOrganizer[z] = 1;
      manualUntil[z] = minute + P.DECLARATION_MANUAL_MIN;
    },
    launch(spec) {
      if (launched.some((l) => l.id === spec.id)) throw new Error(`launch ${spec.id} already exists`);
      const from = spec.from === null ? -1 : zoneIndex.get(spec.from)!;
      const to = spec.to === null ? -1 : zoneIndex.get(spec.to)!;
      if (spec.kind !== "quest" && from < 0) throw new Error(`${spec.kind} ${spec.id} needs a crowded zone`);
      if (spec.kind !== "pont-timp" && to < 0) throw new Error(`${spec.kind} ${spec.id} needs a destination`);
      launched.push(spec);
      launchFrom.push(from);
      launchTo.push(to);
      launchStats.push({ id: spec.id, active: true, sent: 0, accepted: 0, arrived: 0, points: 0 });
    },
    updateWaits(id, fromWaitMin, toWaitMin) {
      const L = launched.find((l) => l.id === id);
      if (L) {
        L.fromWaitMin = fromWaitMin;
        L.toWaitMin = toWaitMin;
      }
    },
    stop(id) {
      const st = launchStats.find((s) => s.id === id);
      if (st) st.active = false;
    },
    launches() {
      return launchStats.map((s) => ({ ...s }));
    },
    stats() {
      return Object.fromEntries(zoneIds.map((id, z) => [id, { ...stats[z] }])) as Record<ZoneId, ZoneStats>;
    },
    sensor(zoneId) {
      return sensorReading[zoneIndex.get(zoneId)!];
    },
    positions() {
      return { x, y, state, zone, app, count: n };
    },
    payments() {
      return events;
    },
    messages() {
      return trace;
    },
  };
}

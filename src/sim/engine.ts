/**
 * The festival simulator (docs/PLAN.md, "Simulatorul"): plain TypeScript, no React, a fixed seed and a fixed
 * step of 5 festival seconds, so the same seed gives the same night on any machine. People live in typed
 * arrays, one row each. A person is in a zone, walking, or strolling in the open space between zones (the alleys
 * and lawns, which no zone covers). They do not know how crowded other zones are: they find out when they get
 * there (a full zone turns them away) and they see only the queue in front of them.
 */
import { SCHEDULE, ZONES, type ZoneId, type ZoneKind } from "@/data/zones";
import { distM, scatter, zoneRadiusM } from "./geometry";
import * as P from "./params";
import { between, createRng } from "./random";

/** Where a person is: not in yet, staying (in a zone, or in the open space when zone is -1), walking, waiting at a till, paying at a till. */
export const OUT = 0;
export const STAY = 1;
export const WALK = 2;
export const QUEUE = 3;
export const SERVED = 4;

/** Why a person walks: to spend time in a zone, to eat or drink, to buy at a sponsor's stand, to stroll. */
const LEISURE = 0;
const NEED = 1;
const BUY = 2;
const STROLL = 3;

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
  zones: Record<ZoneId, { people: number; load: number; waitMin: number | null }>;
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
}

const Z = ZONES.length;
const RING = 15;
const MAX_EVENTS = 200;
/** Declared levels: 0, 25, 50, 75 and 100%. */
const LEVELS = 4;

export function createSim(seed: number = P.SEED, agents: number = P.AGENTS): Sim {
  const rng = createRng(seed);
  /** A second generator for what only observes the night (who has the app, how teams misjudge), so it never changes it. */
  const side = createRng((seed ^ 0x5bd1e995) >>> 0);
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
  const sensorZone = ZONES.map((z) => z.kind === "bar" || z.kind === "food");
  const hasTills = ZONES.map((z) => "pos" in z);
  /** Zones without tills or gates, where the team declares how full it is: the stages and the experiences. */
  const declaredZone = ZONES.map((z) => !("pos" in z) && z.kind !== "entrance");
  const price = ZONES.map((z) => P.PRICE_LEI[z.kind] ?? 0);
  const entrances = ZONES.flatMap((z, i) => (z.kind === "entrance" ? [i] : []));
  const needZones = ZONES.flatMap((z, i) => (z.kind === "bar" || z.kind === "food" ? [i] : []));
  const needPref = ZONES.map((z) => P.NEED_PREFERENCE[z.id] ?? P.NEED_PREFERENCE_DEFAULT);
  /** Strolls lead to the open space around these zones (not the entrances, which lie at the edge of the map). */
  const strollAround = ZONES.flatMap((z, i) => (z.kind === "entrance" ? [] : [i]));
  const sets = ZONES.map((z) => SCHEDULE.filter((s) => s.zoneId === z.id));
  const zoneIndex = new Map(zoneIds.map((id, i) => [id, i]));

  // ---- people
  const n = agents;
  const x = new Float64Array(n);
  const y = new Float64Array(n);
  const tx = new Float64Array(n);
  const ty = new Float64Array(n);
  const zone = new Int8Array(n).fill(-1);
  const target = new Int8Array(n).fill(-1);
  const state = new Uint8Array(n);
  const goal = new Uint8Array(n);
  const afterSet = new Uint8Array(n);
  const entryStep = new Int32Array(n);
  const entrance = new Int8Array(n);
  const nextDecision = new Int32Array(n);
  const need = new Float64Array(n);
  const needRate = new Float64Array(n);
  const patience = new Float64Array(n);
  const app = new Uint8Array(n);
  /** Simulated people present in each zone; kept by place(), the only function that changes zone or state. */
  const present = new Int32Array(Z);

  const entrySteps = (P.ENTRY_END - P.START) * P.STEPS_PER_MIN;
  for (let i = 0; i < n; i++) {
    const e = entrances[Math.floor(rng() * entrances.length)];
    entrance[i] = e;
    scatter(rng, zx[e], zy[e], radius[e], pt);
    x[i] = pt.x;
    y[i] = pt.y;
    entryStep[i] = Math.floor(rng() * entrySteps);
    need[i] = between(rng, P.NEED_AT_ENTRY[0], P.NEED_AT_ENTRY[1]);
    needRate[i] = 1 / (between(rng, P.NEED_FULL_MIN[0], P.NEED_FULL_MIN[1]) * P.STEPS_PER_MIN);
    patience[i] = between(rng, P.PATIENCE_MIN[0], P.PATIENCE_MIN[1]);
    // Of the WEIGHT visitors this person stands for, each has the app with probability APP_SHARE.
    for (let k = 0; k < P.WEIGHT; k++) if (side() < P.APP_SHARE) app[i]++;
  }

  // ---- tills, queues, payments, sensors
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
  const stats = zoneIds.map(() => ({ paid: 0, revenue: 0, lost: 0, lostRevenue: 0 }));
  const events: PaymentEvent[] = [];

  const attraction = new Float64Array(Z);
  /** One weight per zone, plus one for a stroll in the open space. */
  const weights = new Float64Array(Z + 1);
  let step = 0;

  const minuteNow = () => P.START + step / P.STEPS_PER_MIN;
  const toStep = (minute: number) => Math.round((minute - P.START) * P.STEPS_PER_MIN);
  const steps = (range: readonly [number, number]) => Math.round(between(rng, range[0], range[1]) * P.STEPS_PER_MIN);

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

  /** A weighted random choice among count candidates; -1 when no candidate has any weight. */
  function pick(count: number, weightOf: (k: number) => number): number {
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
    let r = rng() * sum;
    for (let k = 0; k < count; k++) {
      if (weights[k] <= 0) continue;
      r -= weights[k];
      if (r < 0) return k;
    }
    return lastPositive; // rounding left r at 0: the last candidate that could be chosen
  }

  /**
   * Where to spend time: a zone, by attraction ÷ (1 + distance ÷ scale), or a stroll in the open space (returns Z).
   * `avoid` is a zone just found full or too busy.
   */
  function chooseLeisure(i: number, avoid: number): number {
    return pick(Z + 1, (z) => (z === Z ? P.STROLL_ATTRACTION : z === avoid ? 0 : attraction[z] / (1 + distM(x[i], y[i], zx[z], zy[z]) / P.LEISURE_DIST_M)));
  }

  /** Where to eat or drink: preference ÷ (1 + distance ÷ scale); right after a set, food is preferred. */
  function chooseNeed(i: number, justLeftSet: boolean): number {
    const k = pick(needZones.length, (j) => {
      const z = needZones[j];
      const pref = justLeftSet && kind[z] === "food" ? needPref[z] * P.AFTER_SET_FOOD_BOOST : needPref[z];
      return pref / (1 + distM(x[i], y[i], zx[z], zy[z]) / P.NEED_DIST_M);
    });
    return k < 0 ? -1 : needZones[k];
  }

  /** Stays in zone z. At a strong set, until it ends (then leaves over a few minutes); otherwise for `range` minutes. */
  function settle(i: number, z: number, range: readonly [number, number]) {
    place(i, z, STAY);
    const set = setHolding(z, minuteNow());
    if (set) {
      nextDecision[i] = toStep(set.end) + Math.floor(rng() * P.AFTER_SET_SPREAD_MIN * P.STEPS_PER_MIN);
      afterSet[i] = 1;
    } else nextDecision[i] = step + steps(range);
  }

  function walkTo(i: number, z: number, g: number) {
    target[i] = z;
    goal[i] = g;
    // To a till: close to the zone's center. Otherwise anywhere in the zone.
    scatter(rng, zx[z], zy[z], g === LEISURE ? radius[z] : Math.min(4, radius[z]), pt);
    tx[i] = pt.x;
    ty[i] = pt.y;
    place(i, -1, WALK);
  }

  /** A stroll: to a spot in the open space around a zone, then a pause there. */
  function stroll(i: number) {
    const k = strollAround[Math.floor(rng() * strollAround.length)];
    scatter(rng, zx[k], zy[k], P.STROLL_RADIUS_M, pt);
    target[i] = -1;
    goal[i] = STROLL;
    tx[i] = pt.x;
    ty[i] = pt.y;
    place(i, -1, WALK);
  }

  /** Spends time somewhere: walks to zone z, or strolls when z is Z. */
  function goTo(i: number, z: number) {
    if (z === Z) stroll(i);
    else walkTo(i, z, z >= 0 && kind[z] === "sponsor" && rng() < P.SPONSOR_BUY ? BUY : LEISURE);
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
      if (rng() < P.AFTER_SET_HUNGRY && need[i] < 1) need[i] = 1;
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
      if (rng() >= P.SPONSOR_BUY) return settle(i, here, P.DWELL_MIN);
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

  function arrive(i: number) {
    const z = target[i];
    x[i] = tx[i];
    y[i] = ty[i];
    target[i] = -1;
    if (goal[i] === STROLL) return settle(i, -1, P.STROLL_PAUSE_MIN);
    if (goal[i] !== LEISURE) return joinQueue(i, z);
    // A full zone turns people away at the edge: queues may spill over, staying may not.
    if (present[z] >= room[z]) return goElsewhere(i, z);
    settle(i, z, P.DWELL_MIN);
  }

  function walk(i: number) {
    const d = distM(x[i], y[i], tx[i], ty[i]);
    if (d <= P.WALK_M_PER_STEP) return arrive(i);
    const f = P.WALK_M_PER_STEP / d;
    x[i] += (tx[i] - x[i]) * f;
    y[i] += (ty[i] - y[i]) * f;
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
          const amount = Math.round(price[z] * 100 * (0.6 + 0.8 * rng()));
          paidByMinute[z][minuteIndex % RING] += 1;
          stats[z].paid += 1;
          stats[z].revenue += amount;
          events.push({ minute: Math.floor(minuteNow()), zoneId: zoneIds[z], posId: posId[z], amount });
          if (events.length > MAX_EVENTS) events.shift();
        }
        if (left[t] === 0) {
          slots[t] = -1;
          if (goal[i] === NEED) need[i] = rng() * 0.2;
          settle(i, z, P.AFTER_PAY_MIN);
        }
      }
      if (slots[t] < 0 && queue[z].length > 0) {
        const next = queue[z].shift()!;
        slots[t] = next;
        left[t] = P.SERVICE_STEPS;
        place(next, z, SERVED);
      }
    }
  }

  /**
   * A zone's team declares what it sees, rounded to the nearest level: when the level changed and the last
   * declaration is DECLARATION_MIN_GAP_MIN old, and anyway every DECLARATION_EVERY_MIN. Sometimes it misjudges by a level.
   */
  function declareFromTeam(z: number, minute: number) {
    if (minute < manualUntil[z]) return;
    let level = Math.round(Math.min(1, present[z] / room[z]) * LEVELS);
    if (side() < P.DECLARATION_MISJUDGED) level = Math.min(LEVELS, Math.max(0, level + (side() < 0.5 ? -1 : 1)));
    const since = minute - declaredAt[z];
    const changed = level / LEVELS !== declaredLevel[z];
    if (declaredLevel[z] < 0 || (changed && since >= P.DECLARATION_MIN_GAP_MIN) || since >= P.DECLARATION_EVERY_MIN) {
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
        zones[zoneIds[z]] = { people, load: Math.min(1, people / capacity[z]), waitMin: sensorZone[z] ? trueWaitMin(z) : null };
      }
      return { minute: Math.floor(minuteNow()), people: inside * P.WEIGHT, zones };
    },
    signals() {
      // Payments: full minutes only, the minute under way has not finished counting.
      const lastFull = Math.floor(step / P.STEPS_PER_MIN) - 1;
      const appIn = new Float64Array(Z);
      let appInside = 0;
      for (let i = 0; i < n; i++) {
        if (state[i] === OUT) continue;
        appInside += app[i];
        if (zone[i] >= 0) appIn[zone[i]] += app[i];
      }
      const zones = {} as Signals["zones"];
      for (let z = 0; z < Z; z++) {
        zones[zoneIds[z]] = {
          payments: hasTills[z] ? history(paidByMinute[z], lastFull) : null,
          // The camera counts the queue all the time: now, then the reading at the start of each past minute.
          queue: sensorZone[z] ? [queue[z].length * P.WEIGHT, ...(lastReading >= 0 ? history(queueByMinute[z], lastReading) : [])] : null,
          app: appIn[z],
          declared: declaredZone[z] && declaredLevel[z] >= 0 ? { level: declaredLevel[z], at: declaredAt[z], by: declaredByOrganizer[z] ? "organizer" : "team" } : null,
        };
      }
      return { minute: Math.floor(minuteNow()), entered, appInside, zones };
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
  };
}

/**
 * The festival simulator (docs/PLAN.md, "Simulatorul"): plain TypeScript, no React, a fixed seed and a fixed
 * step of 5 festival seconds, so the same seed gives the same night on any machine. People live in typed
 * arrays, one row each. They do not know how crowded other zones are: they only see the queue in front of them.
 */
import { SCHEDULE, ZONES, type ZoneId, type ZoneKind } from "@/data/zones";
import type { FestivalSnapshot, ZoneState } from "@/store/festival";
import { distM, scatter, zoneRadiusM } from "./geometry";
import * as P from "./params";
import { between, createRng } from "./random";

export const OUT = 0;
export const STAY = 1;
export const WALK = 2;
export const QUEUE = 3;
export const SERVED = 4;

const LEISURE = 0;
const NEED = 1;
const BUY = 2;

export interface PaymentEvent {
  /** Festival minute. */
  minute: number;
  zoneId: ZoneId;
  posId: string;
  /** In bani. */
  amount: number;
}

export interface ZoneStats {
  /** Visitors who paid, revenue in bani, visitors who left a queue without buying and what they would have spent. */
  paid: number;
  revenue: number;
  lost: number;
  lostRevenue: number;
}

export interface Sim {
  /** Festival minute, with the fraction of the current minute. */
  minute(): number;
  step(): void;
  runUntil(minute: number): void;
  snapshot(): FestivalSnapshot;
  stats(): Record<ZoneId, ZoneStats>;
  /** Queue length in visitors, as the queue sensor read it at the last full minute. */
  sensor(zoneId: ZoneId): number;
  /** Live arrays for drawing: do not modify. */
  positions(): { x: Float64Array; y: Float64Array; state: Uint8Array; count: number };
  payments(): readonly PaymentEvent[];
}

const Z = ZONES.length;
const RING = 15;
const MAX_EVENTS = 200;

export function createSim(seed: number = P.SEED, agents: number = P.AGENTS): Sim {
  const rng = createRng(seed);
  const pt = { x: 0, y: 0 };

  // ---- zones
  const zoneIds = ZONES.map((z) => z.id) as ZoneId[];
  const kind = ZONES.map((z) => z.kind) as ZoneKind[];
  const zx = Float64Array.from(ZONES, (z) => z.x);
  const zy = Float64Array.from(ZONES, (z) => z.y);
  const radius = Float64Array.from(ZONES, (z) => zoneRadiusM(z.capacity));
  const capacity = Float64Array.from(ZONES, (z) => z.capacity);
  const tills = Int32Array.from(ZONES, (z) => ("pos" in z ? z.pos.reduce((n, p) => n + p.tills, 0) : 0));
  const posId = ZONES.map((z) => ("pos" in z ? z.pos[0].id : ""));
  const sensorZone = ZONES.map((z) => z.kind === "bar" || z.kind === "food");
  const price = ZONES.map((z) => P.PRICE_LEI[z.kind] ?? 0);
  const entrances = ZONES.flatMap((z, i) => (z.kind === "entrance" ? [i] : []));
  const needZones = ZONES.flatMap((z, i) => (z.kind === "bar" || z.kind === "food" ? [i] : []));
  const needPref = ZONES.map((z) => P.NEED_PREFERENCE[z.id] ?? P.NEED_PREFERENCE_DEFAULT);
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
  const nextDecision = new Int32Array(n);
  const need = new Float64Array(n);
  const needRate = new Float64Array(n);
  const patience = new Float64Array(n);

  const entrySteps = (P.ENTRY_END - P.START) * P.STEPS_PER_MIN;
  for (let i = 0; i < n; i++) {
    const e = entrances[Math.floor(rng() * entrances.length)];
    zone[i] = e;
    scatter(rng, zx[e], zy[e], radius[e], pt);
    x[i] = pt.x;
    y[i] = pt.y;
    entryStep[i] = Math.floor(rng() * entrySteps);
    need[i] = between(rng, P.NEED_AT_ENTRY[0], P.NEED_AT_ENTRY[1]);
    needRate[i] = 1 / (between(rng, P.NEED_FULL_MIN[0], P.NEED_FULL_MIN[1]) * P.STEPS_PER_MIN);
    patience[i] = between(rng, P.PATIENCE_MIN[0], P.PATIENCE_MIN[1]);
  }

  // ---- tills, queues, payments, sensors
  const queue: number[][] = ZONES.map(() => []);
  const serving: Int32Array[] = ZONES.map((_, z) => new Int32Array(tills[z]).fill(-1));
  const serveLeft: Int32Array[] = ZONES.map((_, z) => new Int32Array(tills[z]));
  const paidByMinute: Float64Array[] = ZONES.map(() => new Float64Array(RING));
  const sensorReading = new Float64Array(Z);
  const stats = zoneIds.map(() => ({ paid: 0, revenue: 0, lost: 0, lostRevenue: 0 }));
  const events: PaymentEvent[] = [];

  const attraction = new Float64Array(Z);
  const weights = new Float64Array(Z);
  let step = 0;

  const minuteNow = () => P.START + step / P.STEPS_PER_MIN;
  const toStep = (minute: number) => Math.round((minute - P.START) * P.STEPS_PER_MIN);
  const steps = (range: readonly [number, number]) => Math.round(between(rng, range[0], range[1]) * P.STEPS_PER_MIN);

  /** The set that holds a crowd at zone z now: from SET_LEAD_MIN before it starts until it ends. */
  function setHolding(z: number, minute: number) {
    for (const s of sets[z]) if (minute >= s.start - P.SET_LEAD_MIN && minute < s.end) return s;
    return null;
  }

  function updateAttraction(minute: number) {
    for (let z = 0; z < Z; z++) {
      const set = setHolding(z, minute);
      attraction[z] = set ? (P.ATTRACTION_BY_SET[set.artist] ?? 1) : (P.ATTRACTION_BY_ZONE[zoneIds[z]] ?? P.ATTRACTION_BY_KIND[kind[z]]);
    }
  }

  function pick(count: number, candidates: (z: number) => number): number {
    let sum = 0;
    for (let z = 0; z < count; z++) sum += weights[z] = candidates(z);
    if (sum <= 0) return -1;
    let r = rng() * sum;
    for (let z = 0; z < count; z++) {
      r -= weights[z];
      if (r < 0) return z;
    }
    return count - 1;
  }

  function chooseLeisure(i: number): number {
    return pick(Z, (z) => attraction[z] / (1 + distM(x[i], y[i], zx[z], zy[z]) / P.LEISURE_DIST_M));
  }

  function chooseNeed(i: number, afterSet: boolean): number {
    const k = pick(needZones.length, (j) => {
      const z = needZones[j];
      const pref = afterSet && kind[z] === "food" ? needPref[z] * P.AFTER_SET_FOOD_BOOST : needPref[z];
      return pref / (1 + distM(x[i], y[i], zx[z], zy[z]) / P.NEED_DIST_M);
    });
    return k < 0 ? -1 : needZones[k];
  }

  /** Stay at a stage while a strong set holds the crowd; leave over a few minutes after it ends. */
  function holdForSet(i: number, z: number): boolean {
    const set = setHolding(z, minuteNow());
    if (!set || (P.ATTRACTION_BY_SET[set.artist] ?? 1) < P.SET_HOLDS_FROM) return false;
    nextDecision[i] = toStep(set.end) + Math.floor(rng() * P.AFTER_SET_SPREAD_MIN * P.STEPS_PER_MIN);
    afterSet[i] = 1;
    return true;
  }

  function settle(i: number, z: number, range: readonly [number, number]) {
    state[i] = STAY;
    zone[i] = z;
    if (!holdForSet(i, z)) nextDecision[i] = step + steps(range);
  }

  function walkTo(i: number, z: number, g: number) {
    target[i] = z;
    goal[i] = g;
    // To a till: close to the zone's center. Otherwise anywhere in the zone.
    scatter(rng, zx[z], zy[z], g === LEISURE ? radius[z] : Math.min(4, radius[z]), pt);
    tx[i] = pt.x;
    ty[i] = pt.y;
    state[i] = WALK;
    zone[i] = -1;
  }

  function decide(i: number) {
    const here = zone[i];
    const leavingSet = afterSet[i] === 1;
    if (leavingSet) {
      afterSet[i] = 0;
      if (rng() < P.AFTER_SET_HUNGRY && need[i] < 1) need[i] = 1;
    } else if (here >= 0 && holdForSet(i, here)) return;

    let z: number;
    let g = LEISURE;
    if (need[i] >= 1 && (z = chooseNeed(i, leavingSet)) >= 0) g = NEED;
    else {
      z = chooseLeisure(i);
      if (z >= 0 && kind[z] === "sponsor" && rng() < P.SPONSOR_BUY) g = BUY;
    }
    if (z < 0) z = here;

    if (z === here) {
      if (g === LEISURE) settle(i, z, P.DWELL_MIN);
      else joinQueue(i, z);
    } else walkTo(i, z, g);
  }

  function joinQueue(i: number, z: number) {
    zone[i] = z;
    // The person sees only the queue in front: the people ahead, at the pace of the tills.
    const waitMin = (queue[z].length * P.SERVICE_STEPS) / P.STEPS_PER_MIN / tills[z];
    if (waitMin > patience[i]) {
      stats[z].lost += P.WEIGHT;
      stats[z].lostRevenue += P.WEIGHT * price[z] * 100;
      if (goal[i] === NEED) need[i] = Math.min(need[i], P.NEED_AFTER_BALK);
      settle(i, z, P.AFTER_BALK_MIN);
      return;
    }
    queue[z].push(i);
    state[i] = QUEUE;
  }

  function arrive(i: number) {
    const z = target[i];
    x[i] = tx[i];
    y[i] = ty[i];
    target[i] = -1;
    if (goal[i] === LEISURE) settle(i, z, P.DWELL_MIN);
    else joinQueue(i, z);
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
        state[next] = SERVED;
      }
    }
  }

  function onNewMinute() {
    const minuteIndex = Math.floor(step / P.STEPS_PER_MIN);
    updateAttraction(minuteNow());
    for (let z = 0; z < Z; z++) {
      if (sensorZone[z]) sensorReading[z] = queue[z].length * P.WEIGHT;
      paidByMinute[z][minuteIndex % RING] = 0;
    }
  }

  function doStep() {
    if (step % P.STEPS_PER_MIN === 0) onNewMinute();
    for (let i = 0; i < n; i++) {
      const s = state[i];
      if (s === OUT) {
        if (step >= entryStep[i]) settle(i, zone[i], [0, 2]);
        continue;
      }
      need[i] += needRate[i];
      if (s === STAY && step >= nextDecision[i]) decide(i);
      else if (s === WALK) walk(i);
    }
    for (let z = 0; z < Z; z++) if (tills[z] > 0) serveTills(z);
    step++;
  }

  /** Little's law: people in the queue, from the sensor, ÷ payments per minute over the last full minutes. */
  function waitMin(z: number): number {
    const queued = sensorReading[z];
    if (queued === 0) return 0;
    const minuteIndex = Math.floor(step / P.STEPS_PER_MIN);
    const window = Math.min(P.RATE_WINDOW_MIN, minuteIndex);
    let paid = 0;
    for (let k = 1; k <= window; k++) paid += paidByMinute[z][(minuteIndex - k + RING) % RING];
    const rate = window > 0 && paid > 0 ? paid / window : tills[z] * P.PAYMENTS_PER_TILL_MIN;
    return Math.round(queued / rate);
  }

  updateAttraction(P.START);

  return {
    minute: minuteNow,
    step: doStep,
    runUntil(minute) {
      const until = toStep(minute);
      while (step < until) doStep();
    },
    snapshot() {
      const counts = new Float64Array(Z);
      let inside = 0;
      for (let i = 0; i < n; i++) {
        if (state[i] === OUT) continue;
        inside++;
        if (state[i] !== WALK && zone[i] >= 0) counts[zone[i]]++;
      }
      const zones = {} as Record<ZoneId, ZoneState>;
      for (let z = 0; z < Z; z++) {
        const people = counts[z] * P.WEIGHT;
        zones[zoneIds[z]] = { people, load: Math.min(1, people / capacity[z]), waitMin: sensorZone[z] ? waitMin(z) : null };
      }
      return { minute: Math.floor(minuteNow()), people: inside * P.WEIGHT, zones, quests: [] };
    },
    stats() {
      return Object.fromEntries(zoneIds.map((id, z) => [id, { ...stats[z] }])) as Record<ZoneId, ZoneStats>;
    },
    sensor(zoneId) {
      return sensorReading[zoneIndex.get(zoneId)!];
    },
    positions() {
      return { x, y, state, count: n };
    },
    payments() {
      return events;
    },
  };
}

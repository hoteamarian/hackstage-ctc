/**
 * The festival simulator (docs/PLAN.md, "Simulatorul"; docs/SIMULARE-REALISTA.md): plain TypeScript, no React, a
 * fixed seed and a fixed step of 5 festival seconds, so the same seed gives the same night on any machine. People live
 * in typed arrays, one row each. A person is in a zone, walking, strolling in the open space between zones (the alleys
 * and lawns, which no zone covers), or gone home. They do not know how crowded other zones are: they find out when they
 * get there (a full zone turns them away) and they see only the queues in front of them.
 *
 * Food and drinks are sold at points of service (src/sim/points.ts): a row of stalls or a bar, each with its own queue,
 * its own tills and, at food and drink, a camera. People pick a point by preference and distance, take a visibly shorter
 * queue next to it, give up when a queue looks longer than their patience, and leave a queue they have waited too long in.
 *
 * Each person draws from their own random generator, their reactions to messages from a second one and the amounts
 * they pay from a third (docs/FAZA-3.md, "numere aleatoare comune"): the same night run with and without ponts and
 * quests differs only through the people those messages reached, so the comparison measures their effect, not noise.
 */
import { POINTS, ratePerTill, SCHEDULE, ZONES, type Product, type ZoneId, type ZoneKind } from "@/data/zones";
import { distM, scatter, walkMin } from "./geometry";
import { placePoints, servedRadiusM } from "./points";
import { nextNode, nodeX, nodeY, planRoute, routeMeters } from "./walkways";
import * as P from "./params";
import { createRng, type Rng } from "./random";

/** Where a person is: not in yet, staying (in a zone, or in the open space when zone is -1), walking, waiting at a till, paying at a till, gone home. */
export const OUT = 0;
export const STAY = 1;
export const WALK = 2;
export const QUEUE = 3;
export const SERVED = 4;
export const LEFT = 5;

/** Why a person walks: to spend time in a zone, to eat or drink, to buy at a sponsor's stand, to stroll, for a quest, to go home. */
const LEISURE = 0;
const NEED = 1;
const BUY = 2;
const STROLL = 3;
const QUEST = 4;
const EXIT = 5;

/** What a hungry or thirsty person wants; NONE until hunger or thirst comes. */
const NONE = 255;
const PRODUCT_BIT: Record<Product, number> = { food: 1, drink: 2 };
const FOOD = 0;
const DRINK = 1;
const WANT_BIT = [PRODUCT_BIT.food, PRODUCT_BIT.drink];

/** Present in a zone, so counted in its crowd: staying, queueing or paying. */
const inZone = (s: number) => s === STAY || s === QUEUE || s === SERVED;
/** Inside the festival: entered and not gone home. */
const inside = (s: number) => s !== OUT && s !== LEFT;

export interface PaymentEvent {
  /** Festival minute. */
  minute: number;
  zoneId: ZoneId;
  posId: string;
  /** In bani. */
  amount: number;
}

export interface ZoneStats {
  /** Payments taken, and the revenue in bani. */
  paid: number;
  revenue: number;
  /** Visitors who left without buying, once for each time they were hungry or thirsty, and what they would have spent. */
  lost: number;
  lostRevenue: number;
}

/** What really happens in the simulated night: for tests and the report only, never shown to the organizer. */
export interface Truth {
  /** Festival minute (whole minutes). */
  minute: number;
  /** Everyone inside the festival, in visitors. */
  people: number;
  /**
   * queued: visitors standing in the zone's queues (0 where there are no tills). waitMin: the wait a newcomer would
   * have at the zone, the average of its points weighted by their tills (null without a camera). points: each queue.
   */
  zones: Record<ZoneId, { people: number; load: number; waitMin: number | null; queued: number; points: Record<string, { waitMin: number; queued: number }> | null }>;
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
  /** People waiting, counted by the cameras over the zone's queues: [0] now, then at the start of each past minute. */
  queue: number[] | null;
  /** Visitors whose app places them in the zone now. */
  app: number;
  /** Visitors whose app shows them on their way to the zone: within ON_WAY_RADIUS_M and ON_WAY_M closer over the last minute. */
  approaching: number;
  /** The last declaration of the zone's team, or of the organizer in its place. */
  declared: Declaration | null;
  /** Visitors who solved a quest's clue here in the last 30 minutes (they are certainly here). */
  clues: number;
}

/** What NIBIRU would see from one point of service: its tills' payments and its camera. */
export interface PointSignals {
  payments: number[];
  queue: number[] | null;
}

export interface Signals {
  /** Festival minute (whole minutes). */
  minute: number;
  /** Visitors scanned in at the gates so far, and scanned out. */
  entered: number;
  exited: number;
  /** Visitors inside whose app reports a location: with entered − exited, the share of visitors the app sees. */
  appInside: number;
  zones: Record<ZoneId, ZoneSignals>;
  points: Record<string, PointSignals>;
}

/** One destination of a pont: where, the wait it states there, how many may take it. */
export interface Destination {
  to: ZoneId;
  toWaitMin: number;
  maxAccepted: number;
}

/** A pont or a quest as the simulator runs it (docs/FAZA-3.md): who it targets, what it promises, for how long. */
export interface Launch {
  id: string;
  kind: "pont" | "quest";
  /** A pont's crowded place with the longest queue; null for a quest. */
  from: ZoneId | null;
  /**
   * The crowded places it reaches: a pont's queues (and those walking toward them; default: `from` alone), a quest's
   * crowded zones (those staying in them).
   */
  sources?: ZoneId[];
  /** The destination: a pont's first place, a quest's zone. */
  to: ZoneId | null;
  /** A pont's destinations, 1–3; each person takes the one that sells what they want and saves them most. Empty otherwise. */
  destinations: Destination[];
  /** Points for each visitor who arrives (has the app and pays there, or solves the clue). */
  points: number;
  /** Estimated waits the message states, in minutes: at the crowded zone, and at the (first) destination. */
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
  /** Visitors with the app in the group; whether hungry or thirsty; minutes since the previous message of that kind. */
  app: number;
  hungry: boolean;
  sinceLast: number;
  /** For a pont: the minutes it would save this person at the best destination (their wait now − walk − the queue there). */
  gainMin: number | null;
  heldBySet: boolean;
  paying: boolean;
  /** The zone the person stood in when the message came; null when walking or in the open space. */
  zone: ZoneId | null;
}

export interface LaunchStats {
  id: string;
  active: boolean;
  /** Visitors with the app who got the message, who took it, who arrived; points given. */
  sent: number;
  accepted: number;
  arrived: number;
  points: number;
  /** Visitors who took it, per destination (a pont); of those, the ones still on their way (they have not paid there, and the pont still counts for them). */
  byDestination: number[];
  onTheWay: number[];
  /** For those who arrived through a pont: the queue minutes it promised and those they waited, summed over visitors. */
  promisedMin: number;
  waitedMin: number;
}

/** Waits of those who paid at the food and drink points, from the start of the night: visitors, minutes, and a histogram by whole minute (the last bin is 60 or more). */
export interface Waits {
  served: number;
  minutes: number;
  hist: number[];
}

/** What the director refreshes in a running pont (Sim.updatePont); what is left out stays. */
export interface PontUpdate {
  fromWaitMin: number;
  toWaits: (number | null)[];
  quotas?: number[];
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
  /**
   * A running pont, refreshed every planning minute (the app shows it live): the wait it states where its people are, the
   * waits at its destinations (null closes one), and each destination's quota so far (it grows as the place serves its queue).
   */
  updatePont(id: string, update: PontUpdate): void;
  /** A running quest's crowded zones, refreshed every planning minute: it reaches those staying in them. */
  updateSources(id: string, sources: ZoneId[]): void;
  stop(id: string): void;
  /** NIBIRU starts showing every queue's minutes on the fan's map (the director turns it on with the first message). */
  useAppInfo(on: boolean): void;
  launches(): LaunchStats[];
  stats(): Record<ZoneId, ZoneStats>;
  /** Waits of the visitors who paid at food and drink, since the start of the night. */
  waits(): Waits;
  /** Queue length in visitors, as the cameras read it at the last full minute (all the zone's points). */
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
/** Histogram of waits: one bin per minute, the last for 60 minutes or more. */
const WAIT_BINS = 61;
/** Never in the evening: a step far past the end of any scenario. */
const NEVER = 2_000_000_000;

/** One step of mulberry32 on a generator state kept in a typed array (integer operations only). */
function nextIn(states: Uint32Array, i: number): number {
  const a = (states[i] + 0x6d2b79f5) >>> 0;
  states[i] = a;
  let t = Math.imul(a ^ (a >>> 15), a | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** A value from 20 quantiles (at (j + 0.5) ÷ 20), linearly between them, for a draw u in [0, 1). Arithmetic only. */
export function fromQuantiles(table: readonly number[], u: number): number {
  const n = table.length;
  const t = u * n - 0.5;
  if (t <= 0) return table[0];
  const j = Math.floor(t);
  if (j >= n - 1) return table[n - 1];
  return table[j] + (table[j + 1] - table[j]) * (t - j);
}

/**
 * `trace`: record every message received (for the tests of the reaction rules). The others replace a figure of
 * src/sim/params.ts for one night; only the effect report's sweeps use them: the rates at which a quest and a pont are
 * taken (QUEST_ACCEPT, PONT_ACCEPT), the share of visitors with the app (APP_SHARE), of a set's leavers who head for food
 * (AFTER_SET_HUNGRY) and the scale of patience at a queue (PATIENCE_SCALE).
 */
export interface SimOptions {
  trace?: boolean;
  questAccept?: number;
  pontAccept?: number;
  appShare?: number;
  afterSetHungry?: number;
  patienceScale?: number;
}

export function createSim(seed: number = P.SEED, agents: number = P.AGENTS, options: SimOptions = {}): Sim {
  const n = agents;
  const patienceScale = options.patienceScale ?? P.PATIENCE_SCALE;
  const appShareOf = options.appShare ?? P.APP_SHARE;
  const afterSetHungry = options.afterSetHungry ?? P.AFTER_SET_HUNGRY;
  const questAccept = options.questAccept ?? P.QUEST_ACCEPT;
  const pontAccept = options.pontAccept ?? P.PONT_ACCEPT;
  const trace: MessageTrace[] = [];
  /** Each person's own generator, a second one for their reactions to messages, a third for the amounts they pay. */
  const own = new Uint32Array(n);
  const react = new Uint32Array(n);
  const payGen = new Uint32Array(n);
  const seeder = createRng(seed);
  for (let i = 0; i < n; i++) {
    own[i] = (seeder() * 4294967296) >>> 0;
    react[i] = (seeder() * 4294967296) >>> 0;
  }
  // The third generators come after the first two, so those are the same as before they existed.
  for (let i = 0; i < n; i++) payGen[i] = (seeder() * 4294967296) >>> 0;
  const r = (i: number) => nextIn(own, i);
  const rr = (i: number) => nextIn(react, i);
  const rp = (i: number) => nextIn(payGen, i);
  const between = (i: number, range: readonly [number, number]) => range[0] + (range[1] - range[0]) * r(i);
  /** scatter() takes a generator: this one draws from the person set in `cur`. */
  let cur = 0;
  const curRng: Rng = () => r(cur);
  /** What only observes the night (who has the app, how teams misjudge). */
  const side = createRng((seed ^ 0x5bd1e995) >>> 0);
  const pt0 = { x: 0, y: 0 };

  // ---- zones
  const zoneIds = ZONES.map((z) => z.id) as ZoneId[];
  const kind = ZONES.map((z) => z.kind) as ZoneKind[];
  const zx = Float64Array.from(ZONES, (z) => z.x);
  const zy = Float64Array.from(ZONES, (z) => z.y);
  const capacity = Float64Array.from(ZONES, (z) => z.capacity);
  const radius = Float64Array.from(ZONES, (z) => servedRadiusM(z.capacity, "pos" in z ? z.pos.length : 0));
  /** How many simulated people fit: capacity in visitors ÷ WEIGHT. */
  const room = Float64Array.from(ZONES, (z) => z.capacity / P.WEIGHT);
  const cameraZone = ZONES.map((z) => z.kind === "bar" || z.kind === "food");
  const hasTills = ZONES.map((z) => "pos" in z);
  /** Zones without tills or gates, where the team declares how full it is: the stages and the experiences. */
  const declaredZone = ZONES.map((z) => !("pos" in z) && z.kind !== "entrance");
  const entrances = ZONES.flatMap((z, i) => (z.kind === "entrance" ? [i] : []));
  /** Preference by what is wanted (food 0, drink 1), per zone. */
  const needPref = [P.NEED_PREFERENCE.food, P.NEED_PREFERENCE.drink].map((byZone) => ZONES.map((z) => byZone[z.id] ?? P.NEED_PREFERENCE_DEFAULT));
  /** Strolls lead to the open space around these zones (not the entrances, which lie at the edge of the map). */
  const strollAround = ZONES.flatMap((z, i) => (z.kind === "entrance" ? [] : [i]));
  const sets = ZONES.map((z) => SCHEDULE.filter((s) => s.zoneId === z.id));
  const zoneIndex = new Map(zoneIds.map((id, i) => [id, i]));
  /** The demo's concert: its stage, and the minutes it draws its crowd (from SET_LEAD_MIN before it until it ends). */
  const concertSlot = SCHEDULE.find((s) => s.artist === P.CONCERT_ARTIST);
  if (!concertSlot) throw new Error(`engine: no set of ${P.CONCERT_ARTIST} in SCHEDULE`);
  const concertZone = zoneIndex.get(concertSlot.zoneId)!;
  const concertOn = (minute: number) => minute >= concertSlot.start - P.SET_LEAD_MIN && minute < concertSlot.end;
  /** The zones with food or drink and a camera: where a quest does not pull people heading there. */
  const fnbZones = ZONES.flatMap((z, i) => (cameraZone[i] ? [i] : []));

  // ---- points of service
  const places = placePoints();
  const Pn = POINTS.length;
  const pZone = Int8Array.from(places, (p) => p.zone);
  const pX = Float64Array.from(places, (p) => p.x);
  const pY = Float64Array.from(places, (p) => p.y);
  const pId = POINTS.map((p) => p.id);
  const pTills = Int32Array.from(POINTS, (p) => p.tills);
  const pSells = Uint8Array.from(POINTS, (p) => p.sells.reduce((m, s) => m | PRODUCT_BIT[s], 0));
  /** Steps a simulated person (WEIGHT payments) holds a till, on average: WEIGHT ÷ payments a minute. */
  const pService = Float64Array.from(POINTS, (p) => (P.WEIGHT / ratePerTill(p.sells)) * P.STEPS_PER_MIN);
  const pCamera = POINTS.map((p) => cameraZone[zoneIndex.get(p.zoneId)!]);
  const zonePoints: number[][] = ZONES.map(() => []);
  for (let p = 0; p < Pn; p++) zonePoints[pZone[p]].push(p);
  /** What each zone sells, as bits (food 1, drink 2). */
  const sells = Uint8Array.from(ZONES, (_, z) => zonePoints[z].reduce((m, p) => m | pSells[p], 0));
  const needPoints: number[] = [];
  for (let p = 0; p < Pn; p++) if (pSells[p]) needPoints.push(p);
  /** Tills of each zone that sell food (0) or drinks (1): a zone's preference is shared among its points by them. */
  const zoneTillsFor = [0, 1].map((w) => {
    const out = new Float64Array(Z);
    for (let p = 0; p < Pn; p++) if (pSells[p] & (w === 0 ? 1 : 2)) out[pZone[p]] += pTills[p];
    return out;
  });
  const pointDist = (a: number, b: number) => distM(pX[a], pY[a], pX[b], pY[b]);

  // ---- people
  const x = new Float64Array(n);
  const y = new Float64Array(n);
  const tx = new Float64Array(n);
  const ty = new Float64Array(n);
  /** Where each person stood at the start of this minute and of the previous one: what the app would know. */
  const lx = new Float64Array(n);
  const ly = new Float64Array(n);
  const px = new Float64Array(n);
  const py = new Float64Array(n);
  /** Walking along the walkways: the next node to reach, and the last one before the destination (-1: straight). */
  const wp = new Int16Array(n).fill(-1);
  const wpLast = new Int16Array(n).fill(-1);
  const zone = new Int8Array(n).fill(-1);
  const target = new Int8Array(n).fill(-1);
  /** The point of service a person heads for, queues at or pays at; -1 otherwise. */
  const pt = new Int16Array(n).fill(-1);
  const state = new Uint8Array(n);
  const goal = new Uint8Array(n);
  const want = new Uint8Array(n).fill(NONE);
  /** 1 once a person decided to leave a set that ended, until they choose where to go (they may head for food). */
  const afterSet = new Uint8Array(n);
  /** The step at which the set holding a person ends; -1 when no set holds them. */
  const holdUntil = new Int32Array(n).fill(-1);
  /** At the front of a held crowd: they stay until the set ends, whatever their hunger. */
  const front = new Uint8Array(n);
  /** Held by a set and not at the front: whether they go for food or a drink during it when hungry, or wait for its end. */
  const tripDuringSet = new Uint8Array(n);
  const entryStep = new Int32Array(n);
  const leaveStep = new Int32Array(n);
  const entrance = new Int8Array(n);
  const nextDecision = new Int32Array(n);
  const need = new Float64Array(n);
  const needRate = new Float64Array(n);
  const patience = new Float64Array(n);
  const perceive = new Float64Array(n);
  /** Meters walked in a step. */
  const speed = new Float64Array(n);
  const app = new Uint8Array(n);
  /** The step a person joined their queue; whether they already left without buying since they last ate or drank. */
  const queuedAt = new Int32Array(n);
  const lostThisTime = new Uint8Array(n);
  /** Already tried a second place since they last ate or drank: they do not wander from queue to queue. */
  const tried = new Uint8Array(n);
  /** The last pont and the last quest received (festival minute), the launch followed (index, -1 = none), its destination and until when it counts. */
  const pontAt = new Float64Array(n).fill(-1e9);
  const questAt = new Float64Array(n).fill(-1e9);
  const follows = new Int16Array(n).fill(-1);
  const followDest = new Int8Array(n).fill(-1);
  const followUntil = new Float64Array(n);
  /** The stage someone left during a set for food or a drink (-1 = none): they go back to it once served, while the set plays. */
  const tripFrom = new Int8Array(n).fill(-1);
  /** Came for the concert at the Arena (P.CONCERT_ARTIST): 1 for exactly CONCERT_SHARE of the people. */
  const goer = new Uint8Array(n);
  /** Simulated people present in each zone; kept by place(), the only function that changes zone or state. */
  const present = new Int32Array(Z);

  const minuteToStep = (minute: number) => Math.round((minute - P.START) * P.STEPS_PER_MIN);
  const arrivalShares = P.ARRIVALS.map((a) => a[2]);
  const arrivalTotal = arrivalShares.reduce((s, v) => s + v, 0);
  for (let i = 0; i < n; i++) {
    const e = entrances[Math.floor(r(i) * entrances.length)];
    entrance[i] = e;
    cur = i;
    scatter(curRng, zx[e], zy[e], radius[e], pt0);
    x[i] = pt0.x;
    y[i] = pt0.y;
    // The arrival wave: a phase by its share, then a moment within it.
    let u = r(i) * arrivalTotal;
    let phase = 0;
    while (phase < P.ARRIVALS.length - 1 && u >= arrivalShares[phase]) u -= arrivalShares[phase++];
    const [from, to] = P.ARRIVALS[phase];
    entryStep[i] = minuteToStep(from + (to - from) * r(i));
    need[i] = between(i, P.NEED_AT_ENTRY);
    needRate[i] = 1 / (between(i, P.NEED_FULL_MIN) * P.STEPS_PER_MIN);
    patience[i] = fromQuantiles(P.PATIENCE_QUANTILES_MIN, r(i)) * patienceScale;
    perceive[i] = between(i, P.PERCEIVED_WAIT);
    speed[i] = fromQuantiles(P.SPEED_QUANTILES_MS, r(i)) * P.NIGHT_SPEED * P.STEP_S;
    const leave = r(i);
    const when = r(i);
    if (leave < P.LEAVE_LATE) leaveStep[i] = minuteToStep(P.LEAVE_LATE_WINDOW[0] + (P.LEAVE_LATE_WINDOW[1] - P.LEAVE_LATE_WINDOW[0]) * when);
    else leaveStep[i] = NEVER;
    // Exactly CONCERT_SHARE of the people, spread evenly: the one who takes the count of goers up to the next whole.
    goer[i] = Math.floor((i + 1) * P.CONCERT_SHARE) > Math.floor(i * P.CONCERT_SHARE) ? 1 : 0;
    // Of the WEIGHT visitors this person stands for, each has the app with probability APP_SHARE.
    for (let k = 0; k < P.WEIGHT; k++) if (side() < appShareOf) app[i]++;
  }

  // ---- tills, queues, payments, cameras, declarations
  const queue: number[][] = POINTS.map(() => []);
  const serving: Int32Array[] = POINTS.map((p) => new Int32Array(p.tills).fill(-1));
  const serveLeft: Int32Array[] = POINTS.map((p) => new Int32Array(p.tills));
  const serveTotal: Int32Array[] = POINTS.map((p) => new Int32Array(p.tills));
  const servePaid: Int32Array[] = POINTS.map((p) => new Int32Array(p.tills));
  const paidByMinute: Float64Array[] = POINTS.map(() => new Float64Array(RING));
  const queueByMinute: Float64Array[] = POINTS.map(() => new Float64Array(RING));
  const camera = new Float64Array(Pn);
  let lastReading = -1; // minute index of the last per-minute camera reading
  let entered = 0;
  let exited = 0;
  const declaredLevel = new Float64Array(Z).fill(-1);
  const declaredAt = new Float64Array(Z);
  const declaredByOrganizer = new Uint8Array(Z);
  const manualUntil = new Float64Array(Z);
  const clueScans: { minute: number; zone: number; visitors: number }[] = [];
  const stats = zoneIds.map(() => ({ paid: 0, revenue: 0, lost: 0, lostRevenue: 0 }));
  const waited = { served: 0, minutes: 0, hist: new Array<number>(WAIT_BINS).fill(0) };
  const events: PaymentEvent[] = [];

  // ---- ponts and quests
  const launched: Launch[] = [];
  const launchStats: LaunchStats[] = [];
  const launchTo: number[] = [];
  /** Per launch: the crowded places (zone indices). */
  const launchSources: number[][] = [];
  /** Per launch, per destination: the zone, the stated wait (null: closed), the quota. */
  const destZone: number[][] = [];
  const destWait: (number | null)[][] = [];
  const destQuota: number[][] = [];

  const attraction = new Float64Array(Z);
  /** One weight per zone or point, plus one for a stroll in the open space. */
  const weights = new Float64Array(Math.max(Z, Pn) + 1);
  let step = 0;
  /** Whether the fan's map shows the queues: off in the night without NIBIRU. */
  let appInfo = false;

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

  /** The set that holds person i at zone z now: at the concert, only those who came for it. */
  function holding(i: number, z: number, minute: number) {
    if (z === concertZone && !goer[i] && concertOn(minute)) return null;
    return setHolding(z, minute);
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
  /** Where to spend time: attraction ÷ (1 + distance ÷ scale). During the concert, those who came for it go only there, the others never. */
  function chooseLeisure(i: number, avoid: number): number {
    const concert = concertOn(minuteNow());
    return pick(i, Z + 1, (z) => {
      if (concert && (goer[i] ? z !== concertZone : z === concertZone)) return 0;
      return z === Z ? P.STROLL_ATTRACTION : z === avoid ? 0 : attraction[z] / (1 + distM(x[i], y[i], zx[z], zy[z]) / P.LEISURE_DIST_M);
    });
  }

  /** Where to eat or drink: among the points that sell what the person wants, the zone's preference ÷ (1 + distance ÷ scale). */
  function chooseNeed(i: number, justLeftSet: boolean, avoidZone: number, fromStage = justLeftSet, duringSet = false): number {
    if (want[i] === NONE) want[i] = r(i) < (justLeftSet ? P.WANT_FOOD_AFTER_SET : P.WANT_FOOD) ? FOOD : DRINK;
    const w = want[i];
    const bit = WANT_BIT[w];
    // With NIBIRU, a group whose phone has the app may look at the queues on the map before choosing.
    const informed = appInfo && app[i] > 0 && rr(i) < P.MAP_INFORMED * groupsReached(i);
    // Out of a concert, without the map: only the places around the stage (CONCERT_TRIP_M).
    const near = duringSet && !informed;
    const k = pick(i, needPoints.length, (j) => {
      const p = needPoints[j];
      if (!(pSells[p] & bit) || pZone[p] === avoidZone) return 0;
      if (near && distM(x[i], y[i], pX[p], pY[p]) > P.CONCERT_TRIP_M) return 0;
      const z = pZone[p];
      // From a stage (leaving it, or out for a drink during the set), people take what is closest: the distance weighs more.
      const scale = fromStage ? P.AFTER_SET_DIST_M : P.NEED_DIST_M;
      const pull = (needPref[w][z] * pTills[p]) / zoneTillsFor[w][z] / (1 + distM(x[i], y[i], pX[p], pY[p]) / scale);
      return informed ? pull / (1 + shownWait(p) / P.MAP_WAIT_SCALE_MIN) : pull;
    });
    return k < 0 ? -1 : needPoints[k];
  }

  /**
   * Stays in zone z. At a strong set, until it ends; someone not at the front who gets hungry goes for food or a drink
   * during the set. Otherwise for `range` minutes.
   */
  function settle(i: number, z: number, range: readonly [number, number]) {
    place(i, z, STAY);
    const set = holding(i, z, minuteNow());
    if (set) {
      const end = toStep(set.end);
      // Newly held: the first to arrive take the front (present already counts this person).
      if (holdUntil[i] !== end) {
        front[i] = front[i] || (present[z] <= room[z] * P.FRONT_SHARE ? 1 : 0);
        // Most who get thirsty during the set hold on until it ends; some go, and come back.
        tripDuringSet[i] = r(i) < P.NEED_DURING_SET_SHARE ? 1 : 0;
      }
      holdUntil[i] = end;
      nextDecision[i] = end;
      if (!front[i] && tripDuringSet[i]) {
        const toNeed = need[i] >= 1 ? 0 : Math.ceil((1 - need[i]) / needRate[i]);
        const when = step + toNeed + steps(i, P.NEED_DURING_SET_MIN);
        if (when < end) nextDecision[i] = Math.max(step + 1, when);
      }
      return;
    }
    holdUntil[i] = -1;
    front[i] = 0;
    nextDecision[i] = step + steps(i, range);
  }

  function walkTo(i: number, z: number, g: number) {
    target[i] = z;
    pt[i] = -1;
    goal[i] = g;
    cur = i;
    scatter(curRng, zx[z], zy[z], g === EXIT ? 6 : radius[z], pt0);
    tx[i] = pt0.x;
    ty[i] = pt0.y;
    beginWalk(i);
  }

  /** To a point of service: to its tills, within a few meters. */
  function walkToPoint(i: number, p: number, g: number) {
    target[i] = pZone[p];
    pt[i] = p;
    goal[i] = g;
    cur = i;
    scatter(curRng, pX[p], pY[p], 3, pt0);
    tx[i] = pt0.x;
    ty[i] = pt0.y;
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
    scatter(curRng, zx[k], zy[k], P.STROLL_RADIUS_M, pt0);
    target[i] = -1;
    pt[i] = -1;
    goal[i] = STROLL;
    tx[i] = pt0.x;
    ty[i] = pt0.y;
    beginWalk(i);
  }

  /** Spends time somewhere: walks to zone z, or strolls when z is Z. At a sponsor's stand, some buy. */
  function goTo(i: number, z: number) {
    if (z === Z) return stroll(i);
    if (z >= 0 && kind[z] === "sponsor" && zonePoints[z].length > 0 && r(i) < P.SPONSOR_BUY) return walkToPoint(i, zonePoints[z][0], BUY);
    walkTo(i, z, LEISURE);
  }

  /** Somewhere else to spend time, from where the person stands, never back to `avoid`. */
  function goElsewhere(i: number, avoid: number) {
    if (backToSet(i)) return;
    const z = chooseLeisure(i, avoid);
    if (z >= 0) goTo(i, z);
    else stroll(i);
  }

  /**
   * Back to the concert: someone who left a set for food or a drink, and is done (served, or gave up), goes back while
   * it still plays. False otherwise.
   */
  function backToSet(i: number): boolean {
    const s = tripFrom[i];
    if (s < 0) return false;
    tripFrom[i] = -1;
    if (step >= leaveStep[i] || !holding(i, s, minuteNow())) return false;
    walkTo(i, s, LEISURE);
    return true;
  }

  /**
   * To eat or drink: walks to a point, or joins its queue when already in its zone. False when nothing sells it. From a
   * stage (`fromStage`), the nearest places weigh most.
   */
  function goNeed(i: number, justLeftSet: boolean, fromStage = justLeftSet): boolean {
    const p = chooseNeed(i, justLeftSet, -1, fromStage, fromStage && !justLeftSet);
    if (p < 0) return false;
    if (pZone[p] === zone[i] && state[i] === STAY) {
      goal[i] = NEED;
      pt[i] = p;
      x[i] = pX[p];
      y[i] = pY[p];
      joinQueue(i, p);
    } else walkToPoint(i, p, NEED);
    return true;
  }

  /** Home: to the person's own gate, then out. */
  function goHome(i: number) {
    walkTo(i, entrance[i], EXIT);
  }

  function decide(i: number) {
    const here = zone[i];
    const now = minuteNow();
    if (holdUntil[i] >= 0) {
      if (step < holdUntil[i]) {
        // During the set: someone not at the front who got hungry or thirsty goes, and may come back after.
        if (need[i] >= 1 && !front[i] && tripDuringSet[i]) {
          holdUntil[i] = -1;
          tripFrom[i] = here;
          if (goNeed(i, false, true)) return;
          tripFrom[i] = -1;
        }
        return settle(i, here, P.DWELL_MIN);
      }
      // The set ended (docs/SIMULARE-REALISTA.md, D1).
      holdUntil[i] = -1;
      const next = holding(i, here, now);
      if (next && step < leaveStep[i] && r(i) < P.STAY_FOR_NEXT_SET) return settle(i, here, P.DWELL_MIN);
      front[i] = 0;
      if (!next && r(i) < P.LINGER_AFTER_SET) {
        nextDecision[i] = step + steps(i, P.LINGER_MIN);
        return;
      }
      // Leaves, over a few minutes: the crowd thins rather than vanishing.
      afterSet[i] = 1;
      nextDecision[i] = step + 1 + Math.floor(r(i) * P.AFTER_SET_SPREAD_MIN * P.STEPS_PER_MIN);
      return;
    }
    const justLeftSet = afterSet[i] === 1;
    if (justLeftSet) {
      afterSet[i] = 0;
      if (r(i) < afterSetHungry && need[i] < 1) need[i] = 1;
    }
    if (step >= leaveStep[i]) return goHome(i);
    // Out of a concert for a drink, and served: back to the stage while the set plays.
    if (need[i] < 1 && backToSet(i)) return;
    // The next strong set on the same stage may already be holding its crowd: stay for it, unless hungry.
    if (need[i] < 1 && holding(i, here, now)) return settle(i, here, P.DWELL_MIN);
    if (need[i] >= 1 && goNeed(i, justLeftSet)) return;
    const z = chooseLeisure(i, -1);
    if (z < 0 || (z === here && kind[z] !== "sponsor")) return settle(i, here, here >= 0 ? P.DWELL_MIN : P.STROLL_PAUSE_MIN);
    if (z === here) {
      // Already at a sponsor's stand: buy there, or stay a while longer.
      if (r(i) >= P.SPONSOR_BUY || zonePoints[z].length === 0) return settle(i, here, P.DWELL_MIN);
      goal[i] = BUY;
      pt[i] = zonePoints[z][0];
      return joinQueue(i, pt[i]);
    }
    goTo(i, z);
  }

  /** The minutes the fan's map shows at point p: the camera's count at the start of the minute, whole minutes. */
  const shownWait = (p: number) => (pCamera[p] ? Math.round(waitBehind(p, camera[p] / P.WEIGHT)) : 0);
  /** Minutes of waiting behind `ahead` simulated people at point p. */
  const waitBehind = (p: number, ahead: number) => (ahead * pService[p]) / pTills[p] / P.STEPS_PER_MIN;
  /** Whether point p sells what person i came for. */
  const suits = (i: number, p: number) => (goal[i] === NEED && want[i] !== NONE ? (pSells[p] & WANT_BIT[want[i]]) !== 0 : true);
  /** What a purchase there costs, in lei. */
  const priceOf = (i: number) => (goal[i] === BUY ? P.PRICE_LEI.sponsor : want[i] === FOOD ? P.PRICE_LEI.food : P.PRICE_LEI.drink);

  /** Left without buying: counted once until the person next eats or drinks (each try at a stand counts). */
  function lose(i: number, z: number) {
    if (goal[i] === BUY || !lostThisTime[i]) {
      stats[z].lost += P.WEIGHT;
      stats[z].lostRevenue += P.WEIGHT * priceOf(i) * 100;
    }
    if (goal[i] === NEED) {
      lostThisTime[i] = 1;
      tried[i] = 0;
      need[i] = Math.min(need[i], P.NEED_AFTER_BALK);
    }
  }

  /**
   * At a point's tills: takes a visibly shorter queue at a point next to it, then joins, or leaves without buying when
   * the queue looks longer than their patience. People see the queue, not the wait: most think it shorter than it is.
   */
  function joinQueue(i: number, p0: number) {
    const z = pZone[p0];
    let p = p0;
    for (const q of zonePoints[z]) {
      if (q === p || !suits(i, q) || pointDist(p0, q) > P.JOCKEY_M) continue;
      if (queue[q].length < queue[p].length * P.JOCKEY_SHORTER) p = q;
    }
    if (p !== p0) {
      x[i] = pX[p];
      y[i] = pY[p];
    }
    pt[i] = p;
    if (waitBehind(p, queue[p].length) * perceive[i] > patience[i]) {
      // Too long for them: some try another place that sells it, the others give up for now.
      if (goal[i] === NEED && !tried[i] && r(i) < P.TRY_ELSEWHERE) {
        const other = chooseNeed(i, false, z);
        if (other >= 0) {
          tried[i] = 1;
          return walkToPoint(i, other, NEED);
        }
      }
      lose(i, z);
      return goElsewhere(i, z);
    }
    queue[p].push(i);
    queuedAt[i] = step;
    place(i, z, QUEUE);
  }

  /** Leaves the queue of point p without it counting as a lost sale (they follow a pont to a shorter queue). */
  function leaveQueue(i: number, p: number) {
    const k = queue[p].indexOf(i);
    if (k >= 0) queue[p].splice(k, 1);
  }

  /** Once a minute: those who have waited past their patience, with more than a minute still ahead, give up. */
  function renege() {
    for (let p = 0; p < Pn; p++) {
      const q = queue[p];
      if (q.length === 0) continue;
      let kept = 0;
      for (let k = 0; k < q.length; k++) {
        const i = q[k];
        const waitedMin = (step - queuedAt[i]) / P.STEPS_PER_MIN;
        if (waitedMin > patience[i] && waitBehind(p, kept) > 1) {
          lose(i, pZone[p]);
          goElsewhere(i, pZone[p]);
        } else q[kept++] = i;
      }
      q.length = kept;
    }
  }

  function arrive(i: number) {
    const z = target[i];
    x[i] = tx[i];
    y[i] = ty[i];
    target[i] = -1;
    if (goal[i] === STROLL) return settle(i, -1, P.STROLL_PAUSE_MIN);
    if (goal[i] === QUEST) return arriveForQuest(i, z);
    if (goal[i] === EXIT) {
      place(i, -1, LEFT);
      exited += P.WEIGHT;
      return;
    }
    if (goal[i] === NEED || goal[i] === BUY) return joinQueue(i, pt[i]);
    // A full zone turns people away at the edge: queues may spill over, staying may not.
    if (present[z] >= room[z]) return goElsewhere(i, z);
    settle(i, z, P.DWELL_MIN);
  }

  /**
   * One step of walking: node after node along the walkways, then to the destination. What is left of the step at a
   * node is walked on toward the next, so turns do not slow anyone down.
   */
  function walk(i: number) {
    let budget = speed[i];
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

  /** The tills of point p: each serves one simulated person (WEIGHT payments, one after another), for a variable time. */
  function serveTills(p: number) {
    const slots = serving[p];
    const left = serveLeft[p];
    const total = serveTotal[p];
    const paid = servePaid[p];
    const z = pZone[p];
    const minuteIndex = Math.floor(step / P.STEPS_PER_MIN);
    for (let t = 0; t < slots.length; t++) {
      const i = slots[t];
      if (i >= 0) {
        left[t]--;
        const due = Math.floor(((total[t] - left[t]) * P.WEIGHT) / total[t]);
        while (paid[t] < due) {
          paid[t]++;
          const amount = Math.round(priceOf(i) * 100 * (0.6 + 0.8 * rp(i)));
          paidByMinute[p][minuteIndex % RING] += 1;
          stats[z].paid += 1;
          stats[z].revenue += amount;
          events.push({ minute: Math.floor(minuteNow()), zoneId: zoneIds[z], posId: pId[p], amount });
          if (events.length > MAX_EVENTS) events.shift();
        }
        if (left[t] <= 0) {
          slots[t] = -1;
          if (goal[i] === NEED) {
            need[i] = r(i) * 0.2;
            want[i] = NONE;
            lostThisTime[i] = 0;
            tried[i] = 0;
          }
          pt[i] = -1;
          settle(i, z, P.AFTER_PAY_MIN);
        }
      }
      if (slots[t] < 0 && queue[p].length > 0) {
        const next = queue[p].shift()!;
        slots[t] = next;
        total[t] = Math.max(P.WEIGHT, Math.round(pService[p] * fromQuantiles(P.SERVICE_QUANTILES, r(next))));
        left[t] = total[t];
        paid[t] = 0;
        place(next, z, SERVED);
        const minutes = (step - queuedAt[next]) / P.STEPS_PER_MIN;
        if (pCamera[p]) {
          waited.served += P.WEIGHT;
          waited.minutes += minutes * P.WEIGHT;
          waited.hist[Math.min(WAIT_BINS - 1, Math.floor(minutes))] += P.WEIGHT;
        }
        creditPont(next, z, minutes);
      }
    }
  }

  // ---- ponts and quests (docs/FAZA-3.md, "Aplicația și mesajele"; docs/SIMULARE-REALISTA.md, faza C)

  /** A pont is proven by paying at one of its destinations in time: the visitors with the app get its points. */
  function creditPont(i: number, z: number, minutes: number) {
    const k = follows[i];
    if (k < 0 || launched[k].kind !== "pont") return;
    const d = followDest[i];
    if (d >= 0 && destZone[k][d] === z && minuteNow() <= followUntil[i]) {
      const st = launchStats[k];
      st.arrived += P.WEIGHT;
      st.points += app[i] * launched[k].points;
      st.waitedMin += minutes * P.WEIGHT;
      st.promisedMin += (destWait[k][d] ?? 0) * P.WEIGHT;
    }
    follows[i] = -1;
    followDest[i] = -1;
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

  /** Held by a set that has not ended: they are watching, not reading their phone. */
  const heldBySet = (i: number) => holdUntil[i] >= 0 && step < holdUntil[i];

  /** Can person i get a message of this kind now: has the app, is inside, not paying, not watching a set, not messaged lately. */
  function reachable(i: number, minute: number, pont: boolean) {
    if (app[i] === 0 || !inside(state[i]) || state[i] === SERVED || heldBySet(i) || follows[i] >= 0) return false;
    return minute - (pont ? pontAt[i] : questAt[i]) >= P.MESSAGE_COOLDOWN_MIN;
  }

  /** Coming closer to zone z over the last minute, within `radius`, by at least `closer` meters, from two locations the app would have. */
  function approaching(i: number, z: number, radius: number = P.APPROACH_RADIUS_M, closer: number = P.APPROACH_M) {
    const now = distM(lx[i], ly[i], zx[z], zy[z]);
    return now <= radius && distM(px[i], py[i], zx[z], zy[z]) - now >= closer;
  }

  /**
   * Inside the area of a pont: in one of its crowded places' queues, or coming closer to one of them (by location, as the
   * app sees it). Not someone walking back to the concert past the bars: the app tells them apart by direction, and a
   * pont they do not need would keep them from the next one for MESSAGE_COOLDOWN_MIN.
   */
  function nearPont(i: number, k: number) {
    const sources = launchSources[k];
    if (state[i] === QUEUE) return sources.includes(zone[i]);
    if (state[i] !== WALK || approaching(i, concertZone, Infinity)) return false;
    for (const s of sources) if (approaching(i, s)) return true;
    return false;
  }

  /**
   * Inside the area of a quest: staying in one of its crowded zones (it moves people from there to an empty stand), not
   * queueing. Walking is not staying: someone on the way somewhere, food or a drink included, is left alone.
   */
  function nearQuest(i: number, k: number) {
    return state[i] === STAY && zone[i] >= 0 && launchSources[k].includes(zone[i]);
  }

  /**
   * The wait person i has without the pont: their place in a queue of its crowded places, or, walking to one of them,
   * that queue now (the app's map shows each queue); otherwise what the message says.
   */
  function ownWaitMin(i: number, k: number, stated: number) {
    const p = pt[i];
    if (p < 0 || !launchSources[k].includes(pZone[p])) return stated;
    if (state[i] === QUEUE) return waitBehind(p, queue[p].indexOf(i));
    if (state[i] === WALK) return waitBehind(p, queue[p].length);
    return stated;
  }

  /** Of the points of zone z that sell what person i wants, the one with the shortest queue now (what the app shows). */
  function bestPoint(i: number, z: number): number {
    let best = -1;
    for (const p of zonePoints[z]) {
      if (!(pSells[p] & WANT_BIT[want[i]])) continue;
      if (best < 0 || waitBehind(p, queue[p].length) < waitBehind(best, queue[best].length)) best = p;
    }
    return best;
  }

  function reactToPont(i: number, k: number) {
    const L = launched[k];
    if (want[i] === NONE) return false;
    return followBest(i, k, ownWaitMin(i, k, L.fromWaitMin));
  }

  /**
   * Weighs a pont's destinations against `own`, the wait the person has without it: the one that sells what they want,
   * has quota left and saves them most. Someone out of a concert for a drink counts the longer walk back to the stage
   * too. They take it with the pont's chance for that gain; then they leave their queue, if in one, for the shortest
   * queue there. Not the place they are at or heading for: a bar by the Arena may be both a pont's queue and its
   * destination, and moving within it is no pont.
   */
  function followBest(i: number, k: number, own: number) {
    const stage = tripFrom[i];
    const here = zone[i] >= 0 ? zone[i] : pt[i] >= 0 ? pZone[pt[i]] : -1;
    const backHere = stage >= 0 ? walkMin(routeMeters(x[i], y[i], zx[stage], zy[stage])) : 0;
    let bestD = -1;
    let bestGain = -Infinity;
    let bestWalk = 0;
    for (let d = 0; d < destZone[k].length; d++) {
      const stated = destWait[k][d];
      const t = destZone[k][d];
      if (stated === null || t === here || launchStats[k].byDestination[d] >= destQuota[k][d] || !(sells[t] & WANT_BIT[want[i]])) continue;
      const walking = walkMin(routeMeters(x[i], y[i], zx[t], zy[t]));
      const back = stage >= 0 ? Math.max(0, walkMin(routeMeters(zx[t], zy[t], zx[stage], zy[stage])) - backHere) : 0;
      const gain = own - (walking + stated + back);
      if (gain > bestGain) {
        bestGain = gain;
        bestD = d;
        bestWalk = walking;
      }
    }
    lastGain = bestD >= 0 ? bestGain : null;
    if (bestD < 0 || bestGain < P.PONT_GAIN_MIN || launchStats[k].accepted >= launched[k].maxAccepted) return false;
    const willing = Math.min(1, (bestGain - P.PONT_GAIN_MIN) / (P.PONT_GAIN_FULL_MIN - P.PONT_GAIN_MIN));
    if (rr(i) >= pontAccept * willing * groupsReached(i)) return false;
    const t = destZone[k][bestD];
    const p = bestPoint(i, t);
    if (p < 0) return false;
    if (state[i] === QUEUE && pt[i] >= 0) leaveQueue(i, pt[i]);
    walkToPoint(i, p, NEED);
    follows[i] = k;
    followDest[i] = bestD;
    followUntil[i] = minuteNow() + bestWalk + (destWait[k][bestD] ?? 0) + P.PONT_ARRIVE_SLACK_MIN;
    launchStats[k].byDestination[bestD] += P.WEIGHT;
    return true;
  }

  function reactToQuest(i: number, k: number) {
    const L = launched[k];
    const t = launchTo[k];
    const hungry = want[i] !== NONE || need[i] >= 1;
    const d = distM(x[i], y[i], zx[t], zy[t]);
    const chance = hungry ? P.QUEST_ACCEPT_HUNGRY : Math.min(P.QUEST_ACCEPT_MAX, (questAccept * (L.points / P.QUEST_POINTS_REF)) / (1 + d / P.QUEST_DIST_M));
    if (rr(i) >= chance * groupsReached(i)) return false;
    if (state[i] === QUEUE && pt[i] >= 0) leaveQueue(i, pt[i]);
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
      const pont = L.kind !== "quest";
      // Sent gradually: those not reached this minute may be reached the next.
      const limit = Math.min(L.maxAccepted, st.accepted + Math.max(P.WEIGHT, Math.ceil(L.maxAccepted * P.SEND_PACE)));
      for (let i = 0; i < n; i++) {
        if (st.accepted >= limit) break;
        if (!reachable(i, minute, pont)) continue;
        const inArea = L.kind === "quest" ? nearQuest(i, k) : nearPont(i, k);
        if (!inArea) continue;
        const sinceLast = minute - (pont ? pontAt[i] : questAt[i]);
        const hungry = want[i] !== NONE || need[i] >= 1;
        if (pont) pontAt[i] = minute;
        else questAt[i] = minute;
        st.sent += app[i];
        lastGain = null;
        const where = zone[i];
        const took = L.kind === "pont" ? reactToPont(i, k) : reactToQuest(i, k);
        if (took) st.accepted += P.WEIGHT;
        if (options.trace) trace.push({ minute, person: i, launchId: L.id, kind: L.kind, took, app: app[i], hungry, sinceLast, gainMin: lastGain, heldBySet: heldBySet(i), paying: state[i] === SERVED, zone: where >= 0 ? zoneIds[where] : null });
      }
    }
    // A pont not followed by a payment in time no longer counts.
    for (let i = 0; i < n; i++)
      if (follows[i] >= 0 && minute > followUntil[i]) {
        follows[i] = -1;
        followDest[i] = -1;
      }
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
    for (let i = 0; i < n; i++) {
      px[i] = lx[i];
      py[i] = ly[i];
      lx[i] = x[i];
      ly[i] = y[i];
    }
    for (let p = 0; p < Pn; p++) {
      if (pCamera[p]) {
        camera[p] = queue[p].length * P.WEIGHT;
        queueByMinute[p][minuteIndex % RING] = camera[p];
      }
      paidByMinute[p][minuteIndex % RING] = 0;
    }
    for (let z = 0; z < Z; z++) if (declaredZone[z]) declareFromTeam(z, minute);
    lastReading = minuteIndex;
    renege();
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
          lx[i] = px[i] = x[i];
          ly[i] = py[i] = y[i];
          settle(i, entrance[i], P.AFTER_ENTRY_MIN);
        }
        continue;
      }
      if (s === LEFT) continue;
      need[i] += needRate[i];
      if (s === STAY && step >= nextDecision[i]) decide(i);
      else if (s === WALK) walk(i);
    }
    for (let p = 0; p < Pn; p++) serveTills(p);
    step++;
  }

  /** The wait a newcomer would really have at point p: the people ahead, at the pace of its tills. */
  const trueWait = (p: number) => waitBehind(p, queue[p].length);

  /** A per-minute ring as a history of full minutes, most recent first, ending at minute index `last`. */
  function history(ring: Float64Array, last: number): number[] {
    const out: number[] = [];
    for (let k = 0; k < P.SIGNAL_HISTORY_MIN && last - k >= 0; k++) out.push(ring[(last - k + RING) % RING]);
    return out;
  }

  /** Element-wise sum of histories (they all have the same length). */
  function sumHistories(hs: number[][]): number[] {
    if (hs.length === 0) return [];
    const out = hs[0].slice();
    for (let k = 1; k < hs.length; k++) for (let j = 0; j < out.length; j++) out[j] += hs[k][j];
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
      let people = 0;
      for (let i = 0; i < n; i++) if (inside(state[i])) people++;
      const zones = {} as Truth["zones"];
      for (let z = 0; z < Z; z++) {
        let queued = 0;
        let weighted = 0;
        let tills = 0;
        const points: Record<string, { waitMin: number; queued: number }> = {};
        for (const p of zonePoints[z]) {
          queued += queue[p].length * P.WEIGHT;
          weighted += trueWait(p) * pTills[p];
          tills += pTills[p];
          points[pId[p]] = { waitMin: Math.round(trueWait(p)), queued: queue[p].length * P.WEIGHT };
        }
        zones[zoneIds[z]] = {
          people: present[z] * P.WEIGHT,
          load: Math.min(1, (present[z] * P.WEIGHT) / capacity[z]),
          waitMin: cameraZone[z] ? Math.round(weighted / tills) : null,
          queued,
          points: hasTills[z] ? points : null,
        };
      }
      return { minute: Math.floor(minuteNow()), people: people * P.WEIGHT, zones };
    },
    signals() {
      // Payments: full minutes only, the minute under way has not finished counting.
      const lastFull = Math.floor(step / P.STEPS_PER_MIN) - 1;
      const minute = Math.floor(minuteNow());
      const appIn = new Float64Array(Z);
      const near = new Float64Array(Z);
      const clues = new Float64Array(Z);
      let appInside = 0;
      for (let i = 0; i < n; i++) {
        if (!inside(state[i]) || app[i] === 0) continue;
        appInside += app[i];
        if (zone[i] >= 0) appIn[zone[i]] += app[i];
        else if (state[i] === WALK) for (const z of fnbZones) if (approaching(i, z, P.ON_WAY_RADIUS_M, P.ON_WAY_M)) near[z] += app[i];
      }
      for (const c of clueScans) if (minute - c.minute < CLUE_MEMORY_MIN) clues[c.zone] += c.visitors;
      const points: Signals["points"] = {};
      for (let p = 0; p < Pn; p++) {
        points[pId[p]] = {
          payments: history(paidByMinute[p], lastFull),
          // The camera counts the queue all the time: now, then the reading at the start of each past minute.
          queue: pCamera[p] ? [queue[p].length * P.WEIGHT, ...(lastReading >= 0 ? history(queueByMinute[p], lastReading) : [])] : null,
        };
      }
      const zones = {} as Signals["zones"];
      for (let z = 0; z < Z; z++) {
        const own = zonePoints[z].map((p) => points[pId[p]]);
        zones[zoneIds[z]] = {
          payments: hasTills[z] ? sumHistories(own.map((s) => s.payments)) : null,
          queue: cameraZone[z] ? sumHistories(own.map((s) => s.queue!)) : null,
          app: appIn[z],
          approaching: near[z],
          declared: declaredZone[z] && declaredLevel[z] >= 0 ? { level: declaredLevel[z], at: declaredAt[z], by: declaredByOrganizer[z] ? "organizer" : "team" } : null,
          clues: clues[z],
        };
      }
      return { minute, entered, exited, appInside, zones, points };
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
      if (spec.kind === "pont" && from < 0) throw new Error(`pont ${spec.id} needs a crowded zone`);
      if (to < 0) throw new Error(`${spec.kind} ${spec.id} needs a destination`);
      if (spec.kind === "pont" && spec.destinations.length === 0) throw new Error(`pont ${spec.id} needs destinations`);
      launched.push({ ...spec, destinations: spec.destinations.map((d) => ({ ...d })) });
      launchTo.push(to);
      launchSources.push((spec.sources && spec.sources.length > 0 ? spec.sources : spec.from ? [spec.from] : []).map((id) => zoneIndex.get(id)!));
      destZone.push(spec.destinations.map((d) => zoneIndex.get(d.to)!));
      destWait.push(spec.destinations.map((d) => d.toWaitMin));
      destQuota.push(spec.destinations.map((d) => d.maxAccepted));
      launchStats.push({
        id: spec.id,
        active: true,
        sent: 0,
        accepted: 0,
        arrived: 0,
        points: 0,
        byDestination: spec.destinations.map(() => 0),
        onTheWay: spec.destinations.map(() => 0),
        promisedMin: 0,
        waitedMin: 0,
      });
    },
    updatePont(id, update) {
      const k = launched.findIndex((l) => l.id === id);
      if (k < 0) return;
      const L = launched[k];
      L.fromWaitMin = update.fromWaitMin;
      update.toWaits.forEach((w, d) => {
        if (d < destWait[k].length) destWait[k][d] = w;
      });
      if (destWait[k].length > 0 && destWait[k][0] !== null) L.toWaitMin = destWait[k][0]!;
      if (update.quotas) {
        update.quotas.forEach((q, d) => {
          if (d < destQuota[k].length) destQuota[k][d] = Math.max(launchStats[k].byDestination[d], q);
        });
        L.maxAccepted = destQuota[k].reduce((a, b) => a + b, 0);
      }
    },
    updateSources(id, sources) {
      const k = launched.findIndex((l) => l.id === id);
      if (k < 0) return;
      launched[k].sources = [...sources];
      launchSources[k] = sources.map((s) => zoneIndex.get(s)!);
    },
    stop(id) {
      const st = launchStats.find((s) => s.id === id);
      if (st) st.active = false;
    },
    useAppInfo(on) {
      appInfo = on;
    },
    launches() {
      for (const st of launchStats) st.onTheWay.fill(0);
      for (let i = 0; i < n; i++) if (follows[i] >= 0 && followDest[i] >= 0) launchStats[follows[i]].onTheWay[followDest[i]] += P.WEIGHT;
      return launchStats.map((s) => ({ ...s, byDestination: [...s.byDestination], onTheWay: [...s.onTheWay] }));
    },
    stats() {
      return Object.fromEntries(zoneIds.map((id, z) => [id, { ...stats[z] }])) as Record<ZoneId, ZoneStats>;
    },
    waits() {
      return { served: waited.served, minutes: waited.minutes, hist: [...waited.hist] };
    },
    sensor(zoneId) {
      return zonePoints[zoneIndex.get(zoneId)!].reduce((s, p) => s + camera[p], 0);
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

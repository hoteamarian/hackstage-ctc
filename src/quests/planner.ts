/**
 * The planner (docs/FAZA-3.md, "Planificatorul"): from what the organizer sees (the estimate of phase 2, never the
 * simulator's truth), the ponts and quests worth sending now, ranked. A pure function. Claude then picks one of
 * these and writes its texts; the points and the facts stay the planner's.
 */
import { CATALOG, type CatalogEntry } from "@/data/quests";
import { POINTS, ratePerTill, SCHEDULE, ZONE_BY_ID, ZONES, type Product, type ZoneId } from "@/data/zones";
import { count, festivalClock } from "@/lib/format";
import { distM, walkMin } from "@/sim/geometry";
import { routeMeters } from "@/sim/walkways";
import type { FestivalSnapshot, InterventionKind } from "@/store/festival";
import * as R from "./rules";

export interface Variant {
  /** Stable for the same choice at the same minute: "pont:bar-1>beraria@1383". */
  id: string;
  kind: InterventionKind;
  from: ZoneId | null;
  to: ZoneId | null;
  points: number;
  perk: string | null;
  catalogId: string | null;
  /** pont: what the destination sells of what the queue was for; pont-timp: what the queue is for; quest: nothing. */
  products: Product[];
  /** Estimated waits at the crowded zone and at the destination, in minutes. */
  fromWaitMin: number;
  toWaitMin: number;
  /** The destination's crowd when planned, as a share of its capacity; null for pont-timp, which has none. */
  toLoad: number | null;
  /** pont: minutes saved (walk + queue there, against the queue here). pont-timp: when the wait drops below 10. */
  gainMin: number | null;
  forecastAt: number | null;
  /** A pont's destinations, best first, 1–3 (docs/SIMULARE-REALISTA.md, faza C); empty otherwise. */
  destinations: VariantDestination[];
  /** At most this many visitors may take it (the simulator stops there); how many are expected to; points expected. */
  maxAccepted: number;
  expectedAccepted: number;
  expectedPoints: number;
  score: number;
  /** What Claude and the organizer are told, in Romanian. Claude may use only these. */
  facts: string[];
}

/** One place a pont sends people: its wait now, the walk from the crowded zone, the minutes saved, what it sells, its quota. */
export interface VariantDestination {
  to: ZoneId;
  waitMin: number;
  walkMin: number;
  gainMin: number;
  products: Product[];
  maxAccepted: number;
}

export interface ActiveIntervention {
  kind: InterventionKind;
  from: ZoneId | null;
  to: ZoneId | null;
  destinations?: { to: ZoneId }[];
}

export interface PlanInput {
  minute: number;
  view: FestivalSnapshot;
  /** The camera's counts at each queue: [0] now, then one per past minute (signals of phase 2). */
  queues: Partial<Record<ZoneId, number[]>>;
  active: ActiveIntervention[];
  /** Those that ended less than RELAUNCH_AFTER_MIN ago: their zones wait before a new one. */
  recent: ActiveIntervention[];
  /** Points given in the last hour, against POINTS_PER_HOUR. */
  pointsLastHour: number;
  /** The share of visitors the app sees (phase 2). */
  share: number;
}

const BY_ID = ZONE_BY_ID;
const sellsOf = (id: ZoneId): Product[] => {
  const z = BY_ID[id];
  return z.pos ? [...new Set(z.pos.flatMap((p) => p.sells))] : [];
};
const hasCamera = (id: ZoneId) => BY_ID[id].kind === "bar" || BY_ID[id].kind === "food";
/** Meters walked between two zones, along the walkways (src/sim/walkways.ts), as the simulated people walk them. */
const metersBetween = (a: ZoneId, b: ZoneId) => routeMeters(BY_ID[a].x, BY_ID[a].y, BY_ID[b].x, BY_ID[b].y);
/** Straight-line meters: how far a quest's message reaches (QUEST_RADIUS_M is an area, not a walk). */
const straightBetween = (a: ZoneId, b: ZoneId) => distM(BY_ID[a].x, BY_ID[a].y, BY_ID[b].x, BY_ID[b].y);
const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));
const min = (m: number) => `${Math.round(m)} min`;
const pct = (load: number) => `${Math.round(load * 100)}%`;

/** The set playing at a zone now, if any (start ≤ minute < end). */
export function setPlaying(zoneId: ZoneId, minute: number) {
  return SCHEDULE.find((s) => s.zoneId === zoneId && s.start <= minute && minute < s.end) ?? null;
}

/** Whether a catalog entry can be sent now. */
export function inSeason(entry: CatalogEntry, minute: number): boolean {
  if (entry.when === "always") return true;
  if (entry.when === "during-set") return setPlaying(entry.zoneId, minute) !== null;
  return entry.when.from <= minute && minute < entry.when.to;
}

/**
 * The wait a pont can promise at a destination: at a zone with cameras, the shortest queue among the points that sell
 * what is sought (the follower goes there); at a stand without a camera, a quiet stand has no queue to speak of.
 */
export function promisedWait(id: ZoneId, view: FestivalSnapshot, products: readonly Product[] = []): number | null {
  const z = view.zones[id];
  if (hasCamera(id)) {
    const points = (z.points ?? []).filter((p) => products.length === 0 || p.sells.some((s) => products.includes(s)));
    if (points.length === 0) return z.bestWaitMin ?? z.waitMin ?? 0;
    return Math.min(...points.map((p) => p.waitMin));
  }
  return z.load <= R.STAND_QUIET_LOAD ? R.STAND_QUIET_WAIT_MIN : null;
}

/** Visitors a minute a zone's points that sell any of `products` can serve (all its tills when none is named). */
function servedPerMin(id: ZoneId, products: readonly Product[] = []): number {
  return POINTS.filter((p) => p.zoneId === id && (products.length === 0 || p.sells.some((s) => products.includes(s)))).reduce((n, p) => n + p.tills * ratePerTill(p.sells), 0);
}

/** Visitors the cameras count at the points of a zone that sell any of `products`. */
function queuedAt(id: ZoneId, view: FestivalSnapshot, products: readonly Product[]): number {
  return (view.zones[id].points ?? []).filter((p) => p.sells.some((s) => products.includes(s))).reduce((n, p) => n + p.queued, 0);
}

/** Whether the camera shows a queue growing fast: more than GROWING_QUEUE_MIN minutes of service added in 2 minutes. */
export function queueGrowing(id: ZoneId, queues: PlanInput["queues"]): boolean {
  const h = queues[id];
  if (!h || h.length < 3) return false;
  return h[0] - h[2] > R.GROWING_QUEUE_MIN * servedPerMin(id);
}

/** Minutes a zone's queues will add over `minutes`, at the pace the cameras showed over the last 2 minutes (never less). */
export function forecastRise(id: ZoneId, queues: PlanInput["queues"], minutes: number): number {
  const h = queues[id];
  if (!h || h.length < 3) return 0;
  const perMin = (h[0] - h[2]) / 2;
  const served = servedPerMin(id);
  return perMin > 0 && served > 0 ? (perMin / served) * minutes : 0;
}

/** Of a queue for food and drinks, the share the organizer expects to want only what `products` covers (its own sales mix). */
function wantShare(sold: readonly Product[], products: readonly Product[]): number {
  if (products.length >= sold.length) return 1;
  return products.includes("drink") ? R.DRINK_SHARE : 1 - R.DRINK_SHARE;
}

/**
 * A pont from a crowded zone (docs/SIMULARE-REALISTA.md, faza C): up to 3 destinations, the best for each thing the
 * queue is for first, then the next best. Each destination takes no more than it can serve before its wait rises past
 * QUOTA_HORIZON_MIN or half the minutes saved, counting the queue there and the rise the cameras forecast.
 */
function ponts(input: PlanInput, source: ZoneId, busy: Set<ZoneId>): Variant[] {
  const { view, minute, share } = input;
  const s = view.zones[source];
  const fromWait = s.waitMin ?? 0;
  const queued = (input.queues[source]?.[0] ?? 0) + s.approaching;
  const sold = sellsOf(source);
  const candidates: VariantDestination[] = [];
  for (const z of ZONES) {
    const to = z.id as ZoneId;
    if (to === source || busy.has(to)) continue;
    const products = sold.filter((p) => sellsOf(to).includes(p));
    if (products.length === 0) continue;
    const t = view.zones[to];
    const now = promisedWait(to, view, products);
    if (now === null) continue;
    const walk = walkMin(metersBetween(source, to));
    // The wait there on arrival: the camera's trend over the last 2 minutes, carried over the walk (a crowd already on
    // its way shows up as a growing queue before the estimate can see it).
    const toWait = now + forecastRise(to, input.queues, walk + R.FORECAST_SLACK_MIN);
    const gain = fromWait - (walk + toWait);
    if (gain < R.PONT_MIN_GAIN_MIN) continue;
    // Room there: what its tills serve before the wait rises past the horizon or half the gain, minus its queue. A crowd
    // already on its way is in the forecast above (the camera's trend), not counted again here.
    const allowed = Math.min(R.QUOTA_HORIZON_MIN, toWait + gain / 2);
    const room = hasCamera(to)
      ? servedPerMin(to, products) * allowed - queuedAt(to, view, products) - servedPerMin(to, products) * (toWait - now)
      : Math.max(0, (R.STAND_QUIET_LOAD - t.load) * z.capacity);
    const maxAccepted = Math.floor(Math.max(0, room));
    if (maxAccepted <= 0) continue;
    candidates.push({ to, waitMin: toWait, walkMin: walk, gainMin: gain, products, maxAccepted });
  }
  if (candidates.length === 0) return [];
  candidates.sort((a, b) => b.gainMin - a.gainMin || a.to.localeCompare(b.to));
  const chosen: VariantDestination[] = [];
  for (const product of sold) {
    const best = candidates.find((c) => c.products.includes(product) && !chosen.includes(c));
    if (best && chosen.length < R.MAX_DESTINATIONS) chosen.push(best);
  }
  for (const c of candidates) if (chosen.length < R.MAX_DESTINATIONS && !chosen.includes(c)) chosen.push(c);
  chosen.sort((a, b) => b.gainMin - a.gainMin || a.to.localeCompare(b.to));
  const first = chosen[0];
  const gain = first.gainMin;
  const offer = CATALOG.find((e) => e.kind === "offer" && e.zoneId === first.to && inSeason(e, minute)) ?? null;
  const points = Math.round(clamp(R.PONT_POINTS[0] + gain, R.PONT_POINTS));
  // Of those queueing and coming, the ones who want what a destination sells, who take a pont that saves them time.
  const expected = chosen.map((d) => Math.min(d.maxAccepted, queued * wantShare(sold, d.products) * R.PONT_ACCEPT_ASSUMED * share));
  const expectedAccepted = expected.reduce((a, b) => a + b, 0);
  const products = sold.filter((p) => chosen.some((d) => d.products.includes(p)));
  const what = (ps: readonly Product[]) => ps.map((p) => (p === "food" ? "mâncare" : "băuturi")).join(" și ");
  return [
    {
      id: `pont:${source}>${chosen.map((d) => d.to).join("+")}@${minute}`,
      kind: "pont",
      from: source,
      to: first.to,
      destinations: chosen,
      points,
      perk: offer?.perk ?? null,
      catalogId: offer?.id ?? null,
      products,
      fromWaitMin: fromWait,
      toWaitMin: first.waitMin,
      toLoad: view.zones[first.to].load,
      gainMin: gain,
      forecastAt: null,
      maxAccepted: chosen.reduce((n, d) => n + d.maxAccepted, 0),
      expectedAccepted,
      expectedPoints: expectedAccepted * share * points,
      score: chosen.reduce((sum, d, k) => sum + expected[k] * d.gainMin, 0),
      facts: [
        `${BY_ID[source].name}: coadă de ${min(fromWait)}, ${count(Math.round(queued), "persoană", "persoane")} la coadă sau pe drum`,
        ...chosen.map((d) => `${BY_ID[d.to].name}: coadă de ${min(d.waitMin)}, la ${min(d.walkMin)} de mers, vinde ${what(d.products)}`),
        `Câștig: până la ${min(gain)} pentru cine se mută`,
        ...(offer?.perk ? [`Oferta standului: ${offer.perk}`] : []),
        `Puncte: ${points}, la plata de acolo`,
      ],
    },
  ];
}

/** "The queue drops later": when no other place is better and the camera shows the queue shrinking soon enough. */
function pontLater(input: PlanInput, source: ZoneId): Variant | null {
  const { view, minute, share } = input;
  const fromWait = view.zones[source].waitMin ?? 0;
  const history = input.queues[source] ?? [];
  if (history.length <= R.LATER_TREND_MIN || fromWait <= R.LATER_TARGET_WAIT_MIN) return null;
  const now = history[0];
  const slope = (history[0] - history[R.LATER_TREND_MIN]) / R.LATER_TREND_MIN; // people per minute
  if (slope >= 0 || now <= 0) return null;
  const targetQueue = (now * R.LATER_TARGET_WAIT_MIN) / fromWait;
  const minutes = (now - targetQueue) / -slope;
  if (minutes > R.LATER_HORIZON_MIN) return null;
  const forecastAt = minute + Math.ceil(minutes);
  // Moving people out of a queue that drops anyway: no more than a third of it.
  const maxAccepted = Math.floor(now / 3);
  const expectedAccepted = Math.min(maxAccepted, now * 0.3 * 0.7 * share);
  return {
    id: `pont-timp:${source}@${minute}`,
    kind: "pont-timp",
    from: source,
    to: null,
    destinations: [],
    points: 0,
    perk: null,
    catalogId: null,
    products: sellsOf(source),
    fromWaitMin: fromWait,
    toWaitMin: 0,
    toLoad: null,
    gainMin: null,
    forecastAt,
    maxAccepted,
    expectedAccepted,
    expectedPoints: 0,
    score: expectedAccepted * (fromWait - R.LATER_TARGET_WAIT_MIN) * 0.5,
    facts: [
      `${BY_ID[source].name}: coadă de ${min(fromWait)}, nicio alternativă mai rapidă`,
      `Coada scade: sub ${R.LATER_TARGET_WAIT_MIN} min pe la ${festivalClock(forecastAt)}`,
    ],
  };
}

function quests(input: PlanInput): Variant[] {
  const { view, minute, share } = input;
  const located = Object.values(view.zones).reduce((sum, z) => sum + z.people, 0);
  const strolling = Math.max(0, view.people - located);
  const out: Variant[] = [];
  for (const entry of CATALOG) {
    if (entry.kind === "offer" || !inSeason(entry, minute)) continue;
    const to = entry.zoneId;
    const z = BY_ID[to];
    const t = view.zones[to];
    if (t.load >= R.QUEST_TARGET_MAX_LOAD) continue;
    const points = Math.round(clamp(R.QUEST_POINTS[0] + ((R.QUEST_TARGET_MAX_LOAD - t.load) / R.QUEST_TARGET_MAX_LOAD) * (R.QUEST_POINTS[1] - R.QUEST_POINTS[0]), R.QUEST_POINTS));
    // Who it can reach: the leisure zones within the quest's radius, and a share of those strolling in the alleys.
    let nearby = strolling * 0.3;
    for (const other of ZONES) {
      if (other.id === to || (other.kind !== "experience" && other.kind !== "stage" && other.kind !== "entrance")) continue;
      if (straightBetween(to, other.id as ZoneId) <= 350) nearby += view.zones[other.id as ZoneId].people;
    }
    const maxAccepted = Math.floor(Math.max(0, (R.QUEST_STOP_LOAD - t.load) * z.capacity));
    const expectedAccepted = Math.min(maxAccepted, nearby * 0.12 * 0.7 * share);
    const set = setPlaying(to, minute);
    out.push({
      id: `quest:${entry.id}@${minute}`,
      kind: "quest",
      from: null,
      to,
      destinations: [],
      points,
      perk: entry.perk,
      catalogId: entry.id,
      products: [],
      fromWaitMin: 0,
      toWaitMin: 0,
      toLoad: t.load,
      gainMin: null,
      forecastAt: null,
      maxAccepted,
      expectedAccepted,
      expectedPoints: expectedAccepted * share * points,
      score: expectedAccepted,
      facts: [
        `${z.name}: ocupare ${pct(t.load)}`,
        ...(set ? [`Cântă acum: ${set.artist}, până la ${festivalClock(set.end)}`] : []),
        ...(entry.perk ? [`Beneficiu: ${entry.perk}`] : []),
        `Puncte: ${points}, după indiciul de la destinație`,
      ],
    });
  }
  return out;
}

/** The ponts and quests worth sending now, best first, within the limits. */
export function plan(input: PlanInput): Variant[] {
  if (input.active.length >= R.MAX_ACTIVE) return [];
  const busy = new Set(
    [...input.active, ...input.recent].flatMap((a) => [a.from, a.to, ...(a.destinations ?? []).map((d) => d.to)]).filter((z): z is ZoneId => z !== null),
  );
  const variants: Variant[] = [];
  for (const z of ZONES) {
    const id = z.id as ZoneId;
    if (!hasCamera(id) || busy.has(id) || (input.view.zones[id].waitMin ?? 0) < R.PONT_FROM_WAIT_MIN) continue;
    const found = ponts(input, id, busy);
    if (found.length > 0) variants.push(...found);
    else {
      const later = pontLater(input, id);
      if (later) variants.push(later);
    }
  }
  variants.push(...quests(input).filter((v) => !busy.has(v.to!)));
  const budget = R.POINTS_PER_HOUR - input.pointsLastHour;
  return variants
    .filter((v) => v.expectedAccepted > 0 && v.expectedPoints <= budget)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, R.MAX_VARIANTS);
}

/** Minutes a pont saves now at one destination: the queue at its crowded zone, against walking there and queueing there. */
export function pontGain(from: ZoneId, to: ZoneId, view: FestivalSnapshot, products: readonly Product[] = []): number {
  const toWait = promisedWait(to, view, products);
  return (view.zones[from].waitMin ?? 0) - (walkMin(metersBetween(from, to)) + (toWait ?? Infinity));
}

/**
 * Whether a running pont's destination is still worth it: it still saves at least PONT_STOP_GAIN_MIN. Its queue
 * growing is no reason by itself: the pont's own people make it grow, and the quota already bounds them; what matters is
 * whether the walk plus the queue there still beat the queue here.
 */
export function destinationOpen(from: ZoneId, d: { to: ZoneId; products: readonly Product[] }, view: FestivalSnapshot): boolean {
  return pontGain(from, d.to, view, d.products) >= R.PONT_STOP_GAIN_MIN;
}

/**
 * Why a running pont or quest should stop now, or null to keep it (docs/FAZA-3.md, "se oprește singură"). A full
 * target or the end of its time stop it at once; balanced queues only after MIN_ACTIVE_MIN, below a lower threshold.
 * A pont stops when none of its destinations is worth it any more.
 */
export function stopReason(
  i: { kind: InterventionKind; from: ZoneId | null; to: ZoneId | null; destinations?: { to: ZoneId; products: readonly Product[] }[]; startedAt: number; endsAt: number },
  view: FestivalSnapshot,
  minute: number,
): string | null {
  if (minute >= i.endsAt) return "a expirat";
  if (i.kind === "quest" && i.to && view.zones[i.to].load >= R.QUEST_STOP_LOAD) return `destinația a ajuns la ${pct(R.QUEST_STOP_LOAD)}`;
  const settled = minute - i.startedAt >= R.MIN_ACTIVE_MIN;
  if (i.kind === "pont" && i.from) {
    const from = i.from;
    const destinations = i.destinations && i.destinations.length > 0 ? i.destinations : i.to ? [{ to: i.to, products: [] }] : [];
    // Not before MIN_ACTIVE_MIN, so a pont does not flicker on and off with the queues.
    if (settled && destinations.every((d) => !destinationOpen(from, d, view))) return `câștigul a scăzut sub ${R.PONT_STOP_GAIN_MIN} min`;
  }
  if (!settled) return null;
  if (i.kind === "pont-timp" && i.from && (view.zones[i.from].waitMin ?? 0) <= R.LATER_TARGET_WAIT_MIN) return `coada a scăzut sub ${R.LATER_TARGET_WAIT_MIN} min`;
  return null;
}

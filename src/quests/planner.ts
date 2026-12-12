/**
 * The planner (docs/FAZA-3.md, "Planificatorul"): from what the organizer sees (the estimate of phase 2, never the
 * simulator's truth), the ponts and quests worth sending now, ranked. A pure function. Claude then picks one of
 * these and writes its texts; the points and the facts stay the planner's.
 */
import { CATALOG, type CatalogEntry } from "@/data/quests";
import { SCHEDULE, ZONE_BY_ID, ZONES, type Product, type ZoneId } from "@/data/zones";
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
  /** At most this many visitors may take it (the simulator stops there); how many are expected to; points expected. */
  maxAccepted: number;
  expectedAccepted: number;
  expectedPoints: number;
  score: number;
  /** What Claude and the organizer are told, in Romanian. Claude may use only these. */
  facts: string[];
}

export interface ActiveIntervention {
  kind: InterventionKind;
  from: ZoneId | null;
  to: ZoneId | null;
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

/** The wait a pont can promise at a destination: the camera's estimate, or a quiet stand with no queue to speak of. */
export function promisedWait(id: ZoneId, view: FestivalSnapshot): number | null {
  const z = view.zones[id];
  if (hasCamera(id)) return z.waitMin ?? 0;
  return z.load <= R.STAND_QUIET_LOAD ? R.STAND_QUIET_WAIT_MIN : null;
}

const tillsOf = (id: ZoneId) => {
  const z = BY_ID[id];
  return "pos" in z && z.pos ? z.pos.reduce((n, p) => n + p.tills, 0) : 0;
};

/** Whether the camera shows a queue growing fast: more than GROWING_QUEUE_MIN minutes of service added in 2 minutes. */
export function queueGrowing(id: ZoneId, queues: PlanInput["queues"]): boolean {
  const h = queues[id];
  if (!h || h.length < 3) return false;
  return h[0] - h[2] > R.GROWING_QUEUE_MIN * tillsOf(id) * 1.5;
}

function ponts(input: PlanInput, source: ZoneId): Variant[] {
  const { view, minute, share } = input;
  const s = view.zones[source];
  const fromWait = s.waitMin ?? 0;
  const queued = input.queues[source]?.[0] ?? 0;
  const sold = sellsOf(source);
  const out: Variant[] = [];
  for (const z of ZONES) {
    const to = z.id as ZoneId;
    if (to === source) continue;
    const theirs = sellsOf(to);
    const common = sold.filter((p) => theirs.includes(p));
    if (common.length === 0) continue;
    const t = view.zones[to];
    const toWait = promisedWait(to, view);
    if (toWait === null || t.load > R.PONT_TARGET_MAX_LOAD || queueGrowing(to, input.queues)) continue;
    const walk = walkMin(metersBetween(source, to));
    const gain = fromWait - (walk + toWait);
    if (gain < R.PONT_MIN_GAIN_MIN) continue;
    const offer = CATALOG.find((e) => e.kind === "offer" && e.zoneId === to && inSeason(e, minute)) ?? null;
    const points = Math.round(clamp(R.PONT_POINTS[0] + gain, R.PONT_POINTS));
    // How many it may send: no more than the destination can serve while giving back at most half of the gain
    // (a stand without a camera: no more than keeps it quiet), and never past its room before it turns red.
    const tillsThere = tillsOf(to);
    const served = hasCamera(to) ? (gain / 2) * tillsThere * 1.5 : Math.max(0, (R.STAND_QUIET_LOAD - t.load) * z.capacity);
    const maxAccepted = Math.floor(Math.min(served, Math.max(0, (R.PONT_TARGET_MAX_LOAD - t.load) * z.capacity)));
    // Of those queueing, the ones who want what the destination sells, who take a pont that saves them time.
    const wantShare = common.length / sold.length;
    const expectedAccepted = Math.min(maxAccepted, queued * wantShare * 0.7 * share);
    out.push({
      id: `pont:${source}>${to}@${minute}`,
      kind: "pont",
      from: source,
      to,
      points,
      perk: offer?.perk ?? null,
      catalogId: offer?.id ?? null,
      products: common,
      fromWaitMin: fromWait,
      toWaitMin: toWait,
      toLoad: t.load,
      gainMin: gain,
      forecastAt: null,
      maxAccepted,
      expectedAccepted,
      expectedPoints: expectedAccepted * share * points,
      score: expectedAccepted * gain,
      facts: [
        `${BY_ID[source].name}: coadă de ${min(fromWait)}, ${count(Math.round(queued), "persoană", "persoane")}`,
        `${z.name}: coadă de ${min(toWait)}, la ${min(walk)} de mers`,
        `${z.name} vinde ${common.map((p) => (p === "food" ? "mâncare" : "băuturi")).join(" și ")}`,
        `Câștig: ${min(gain)} pentru cine se mută`,
        ...(offer?.perk ? [`Oferta standului: ${offer.perk}`] : []),
        `Puncte: ${points}, la plata de acolo`,
      ],
    });
  }
  return out;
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
  const busy = new Set([...input.active, ...input.recent].flatMap((a) => [a.from, a.to]).filter((z): z is ZoneId => z !== null));
  const variants: Variant[] = [];
  for (const z of ZONES) {
    const id = z.id as ZoneId;
    if (!hasCamera(id) || busy.has(id) || (input.view.zones[id].waitMin ?? 0) < R.PONT_FROM_WAIT_MIN) continue;
    const found = ponts(input, id).filter((v) => !busy.has(v.to!));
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

/** Minutes a pont saves now: the queue at its crowded zone, against walking to its destination and queueing there. */
export function pontGain(from: ZoneId, to: ZoneId, view: FestivalSnapshot): number {
  const toWait = promisedWait(to, view);
  return (view.zones[from].waitMin ?? 0) - (walkMin(metersBetween(from, to)) + (toWait ?? Infinity));
}

/**
 * Why a running pont or quest should stop now, or null to keep it (docs/FAZA-3.md, "se oprește singură"). A full
 * target or the end of its time stop it at once; balanced queues only after MIN_ACTIVE_MIN, below a lower threshold.
 */
export function stopReason(
  i: { kind: InterventionKind; from: ZoneId | null; to: ZoneId | null; startedAt: number; endsAt: number },
  view: FestivalSnapshot,
  minute: number,
  queues: PlanInput["queues"] = {},
): string | null {
  if (minute >= i.endsAt) return "a expirat";
  if (i.kind === "quest" && i.to && view.zones[i.to].load >= R.QUEST_STOP_LOAD) return `destinația a ajuns la ${pct(R.QUEST_STOP_LOAD)}`;
  if (i.kind === "pont" && i.to && view.zones[i.to].load > R.PONT_TARGET_MAX_LOAD) return `destinația a trecut de ${pct(R.PONT_TARGET_MAX_LOAD)}`;
  if (i.kind === "pont" && i.to && queueGrowing(i.to, queues)) return "coada la destinație crește";
  if (minute - i.startedAt < R.MIN_ACTIVE_MIN) return null;
  if (i.kind === "pont" && i.from && i.to && pontGain(i.from, i.to, view) < R.PONT_STOP_GAIN_MIN) return `câștigul a scăzut sub ${R.PONT_STOP_GAIN_MIN} min`;
  if (i.kind === "pont-timp" && i.from && (view.zones[i.from].waitMin ?? 0) <= R.LATER_TARGET_WAIT_MIN) return `coada a scăzut sub ${R.LATER_TARGET_WAIT_MIN} min`;
  return null;
}

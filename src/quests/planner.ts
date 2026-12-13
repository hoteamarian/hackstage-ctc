/**
 * The planner (docs/SCENARIU-CONCERT.md): from what the organizer sees (the estimate, never the simulator's truth), what
 * is worth sending now. Two things only:
 * - a pont for the queues by NIBIRU Arena: the places with room where a drink costs less time, with the walk back to the
 *   concert counted;
 * - quests to the partners' stands, for those around the festival: each stand's quest from Misiuni și hunt
 *   (src/data/missions.ts), its title and text as they are there.
 * Pure functions. The code chooses the places and the figures; NIBIRU AI (or the template) writes a pont's texts.
 */
import { MISSIONS, type Mission } from "@/data/missions";
import { CATALOG, type CatalogEntry } from "@/data/quests";
import { POINTS, ratePerTill, SCHEDULE, ZONE_BY_ID, ZONES, type Product, type ZoneId } from "@/data/zones";
import { count } from "@/lib/format";
import { walkMin } from "@/sim/geometry";
import { routeMeters } from "@/sim/walkways";
import type { FestivalSnapshot, InterventionKind } from "@/store/festival";
import * as R from "./rules";

export interface Variant {
  /** Stable for the same choice at the same minute: "pont:bar-7>bar-2+food-corner@1332". */
  id: string;
  kind: InterventionKind;
  /** pont: the place by the Arena with the longest queue; quest: null. */
  from: ZoneId | null;
  /** pont: its first destination; quest: the sponsor's stand. */
  to: ZoneId | null;
  /** pont: the places by the Arena whose queues it reaches (ARENA_BARS); quest: the crowded zones it moves people from. */
  sources: ZoneId[];
  /** pont: 1–3 places, the biggest gain first; quest: none. */
  destinations: VariantDestination[];
  points: number;
  perk: string | null;
  catalogId: string | null;
  /** pont: the wait in its queues (weighted by their length) and the longest of them, in minutes; quest: 0. */
  fromWaitMin: number;
  longestWaitMin: number;
  /** quest: the stand's crowd as a share of its capacity; pont: null. */
  toLoad: number | null;
  /** At most this many visitors may take it (the simulator stops there). */
  maxAccepted: number;
  /** What NIBIRU AI and the organizer are told, in Romanian: the texts may use only these. */
  facts: string[];
}

/** A pont's variant: the only kind NIBIRU AI writes. */
export type PontVariant = Variant & { kind: "pont" };
export const isPont = (v: Variant): v is PontVariant => v.kind === "pont";

/** One place a pont sends people: its wait now, the walk there, the minutes saved, how many it can take. */
export interface VariantDestination {
  to: ZoneId;
  waitMin: number;
  walkMin: number;
  gainMin: number;
  maxAccepted: number;
}

export interface PlanInput {
  minute: number;
  view: FestivalSnapshot;
  /** The ponts and quests running now. */
  active: { kind: InterventionKind; to: ZoneId | null }[];
  /** Visitors who took a pont to each place and have not paid there yet (the app knows who accepted). */
  onTheWay?: Partial<Record<ZoneId, number>>;
}

/** A pont is about drinks: what the crowd of a concert goes out for. */
const DRINK: readonly Product[] = ["drink"];
const BY_ID = ZONE_BY_ID;
const ARENA: ZoneId = "arena";
const hasCamera = (id: ZoneId) => BY_ID[id].kind === "bar" || BY_ID[id].kind === "food";
const sells = (id: ZoneId, products: readonly Product[]) => BY_ID[id].pos?.some((p) => p.sells.some((s) => products.includes(s))) ?? false;
/** Minutes on foot between two zones, along the walkways (src/sim/walkways.ts), as the simulated people walk them. */
const walkBetween = (a: ZoneId, b: ZoneId) => walkMin(routeMeters(BY_ID[a].x, BY_ID[a].y, BY_ID[b].x, BY_ID[b].y));
const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));
const min = (m: number) => (Math.round(m) < 1 ? "fără coadă" : `${Math.round(m)} min`);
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

/** Visitors a minute a zone's points that sell any of `products` can serve. */
export function servedPerMin(id: ZoneId, products: readonly Product[] = DRINK): number {
  return POINTS.filter((p) => p.zoneId === id && p.sells.some((s) => products.includes(s))).reduce((n, p) => n + p.tills * ratePerTill(p.sells), 0);
}

/** Visitors the cameras count at the points of a zone that sell any of `products`. */
function queuedAt(id: ZoneId, view: FestivalSnapshot, products: readonly Product[] = DRINK): number {
  return (view.zones[id].points ?? []).filter((p) => p.sells.some((s) => products.includes(s))).reduce((n, p) => n + p.queued, 0);
}

/**
 * The wait at a place for a drink: at a zone with cameras, its shortest queue among the points that sell drinks (the
 * follower goes there); at a stand without a camera, a quiet stand has no queue to speak of; null otherwise.
 */
export function drinkWait(id: ZoneId, view: FestivalSnapshot): number | null {
  const z = view.zones[id];
  if (hasCamera(id)) {
    const points = (z.points ?? []).filter((p) => p.sells.includes("drink"));
    return points.length > 0 ? Math.min(...points.map((p) => p.waitMin)) : null;
  }
  return sells(id, DRINK) && z.load <= R.STAND_QUIET_LOAD ? R.STAND_QUIET_WAIT_MIN : null;
}

/** The queues by the Arena: each place's weight is the people in its queues (at least 1, so empty cameras still average). */
function weightsOf(view: FestivalSnapshot) {
  return R.ARENA_BARS.map((s) => Math.max(1, queuedAt(s, view, ["food", "drink"])));
}

/** Of the places by the Arena, weighted by the people in their queues: `f` of each. */
function weighted(view: FestivalSnapshot, f: (s: ZoneId) => number): number {
  const w = weightsOf(view);
  return R.ARENA_BARS.reduce((n, s, k) => n + w[k] * f(s), 0) / w.reduce((a, b) => a + b, 0);
}

/** The wait by the Arena: its places' waits, weighted by how many people stand in their queues. */
export function arenaWait(view: FestivalSnapshot): number {
  return weighted(view, (s) => view.zones[s].waitMin ?? 0);
}

/** Minutes on foot to a place from the queues by the Arena, weighted like their waits. */
function walkTo(to: ZoneId, view: FestivalSnapshot): number {
  return weighted(view, (s) => walkBetween(s, to));
}

/** The longer walk back to the concert from a place than from the queues by the Arena (they go back after paying). */
function backFrom(to: ZoneId, view: FestivalSnapshot): number {
  return Math.max(0, walkBetween(to, ARENA) - weighted(view, (s) => walkBetween(s, ARENA)));
}

/**
 * Minutes a place saves someone in the queues by the Arena: the wait there against its total time, the walk to it, its
 * queue and the longer walk back to the concert.
 */
export function gainAt(to: ZoneId, wait: number, view: FestivalSnapshot): number {
  return arenaWait(view) - (walkTo(to, view) + wait + backFrom(to, view));
}

/**
 * The longest queue a place may have and still save PONT_MIN_GAIN_MIN to those by the Arena, the walk there and back
 * counted; never past HOT_WAIT_MIN, where a queue counts as long. A bar by the Arena may fill more than a far one: its
 * walk is a minute, with none of the walk back.
 */
export function maxWaitAt(to: ZoneId, view: FestivalSnapshot): number {
  return Math.min(R.HOT_WAIT_MIN, arenaWait(view) - walkTo(to, view) - backFrom(to, view) - R.PONT_MIN_GAIN_MIN);
}

/**
 * How far a pont fills a place's queue: while it still saves PONT_MIN_GAIN_MIN (maxWaitAt), and at least to
 * DEST_FULL_WAIT_MIN, so a running pont does not stop as soon as the queues by the Arena shorten (each person still
 * weighs their own gain); never past HOT_WAIT_MIN.
 */
export function fillUpTo(id: ZoneId, view: FestivalSnapshot): number {
  return Math.min(R.HOT_WAIT_MIN, Math.max(R.DEST_FULL_WAIT_MIN, maxWaitAt(id, view)));
}

/** Whether a running pont still sends people to a place: its queue has not passed fillUpTo. */
export function destinationOpen(id: ZoneId, view: FestivalSnapshot): boolean {
  const wait = drinkWait(id, view);
  return wait !== null && wait <= fillUpTo(id, view);
}

/**
 * How many more people a place can take now before its queue passes fillUpTo: what its tills serve in that time, less
 * its queue and those already walking there. Computed again every planning minute, so a running pont keeps sending
 * while the place serves. A stand without a camera: until it is half full.
 */
export function destinationRoom(id: ZoneId, view: FestivalSnapshot, onTheWay: number): number {
  const room = hasCamera(id) ? servedPerMin(id) * fillUpTo(id, view) - queuedAt(id, view) : (R.STAND_QUIET_LOAD - view.zones[id].load) * BY_ID[id].capacity;
  return Math.floor(Math.max(0, room - onTheWay));
}

const offerAt = (to: ZoneId, minute: number) => CATALOG.find((e) => e.kind === "offer" && e.zoneId === to && inSeason(e, minute)) ?? null;

/**
 * The pont for the queues by the Arena, or null: when one of them reaches HOT_WAIT_MIN and some place's total time saves
 * at least PONT_MIN_GAIN_MIN. Its destinations: any place that sells drinks, the bars by the Arena too, with the
 * shortest totals (the walk there, its queue, the longer walk back to the concert) and room, at most MAX_DESTINATIONS.
 * It reaches the queues of every bar by the Arena; one of them it also sends people to keeps its own queue's people,
 * who find nothing quicker there.
 */
export function arenaPont(input: PlanInput): Variant | null {
  const { view, minute } = input;
  const waits = R.ARENA_BARS.map((s) => view.zones[s].waitMin ?? 0);
  const longest = Math.max(...waits);
  if (longest < R.HOT_WAIT_MIN) return null;
  const from = R.ARENA_BARS[waits.indexOf(longest)];
  const destinations: VariantDestination[] = [];
  for (const z of ZONES) {
    const to = z.id as ZoneId;
    if (to === ARENA || !sells(to, DRINK)) continue;
    const wait = drinkWait(to, view);
    if (wait === null) continue;
    const gain = gainAt(to, wait, view);
    const room = destinationRoom(to, view, input.onTheWay?.[to] ?? 0);
    if (gain < R.PONT_MIN_GAIN_MIN || room <= 0) continue;
    destinations.push({ to, waitMin: wait, walkMin: walkTo(to, view), gainMin: gain, maxAccepted: room });
  }
  if (destinations.length === 0) return null;
  const chosen = destinations.sort((a, b) => b.gainMin - a.gainMin || a.to.localeCompare(b.to)).slice(0, R.MAX_DESTINATIONS);
  const fromWait = arenaWait(view);
  const points = Math.round(clamp(R.PONT_POINTS[0] + chosen[0].gainMin, R.PONT_POINTS));
  const offer = offerAt(chosen[0].to, minute);
  const people = R.ARENA_BARS.reduce((n, s) => n + queuedAt(s, view, ["food", "drink"]) + view.zones[s].approaching, 0);
  return {
    id: `pont:${from}>${chosen.map((d) => d.to).join("+")}@${minute}`,
    kind: "pont",
    from,
    to: chosen[0].to,
    sources: [...R.ARENA_BARS],
    destinations: chosen,
    points,
    perk: offer?.perk ?? null,
    catalogId: offer?.id ?? null,
    fromWaitMin: fromWait,
    longestWaitMin: longest,
    toLoad: null,
    maxAccepted: chosen.reduce((n, d) => n + d.maxAccepted, 0),
    facts: [
      `Barurile de lângă ${BY_ID[ARENA].name}: coadă de până la ${min(longest)} (în medie ${min(fromWait)}), ${count(Math.round(people), "persoană", "persoane")} la coadă sau pe drum`,
      ...chosen.map((d) => `${BY_ID[d.to].name}: coadă de ${min(d.waitMin)}, ${Math.round(d.walkMin)} min de mers, câștig de ${Math.round(d.gainMin)} min cu tot cu drumul înapoi`),
      ...(offer?.perk ? [`Oferta de la ${BY_ID[offer.zoneId].name}: ${offer.perk}`] : []),
      `Puncte: ${points}, la plata de acolo`,
    ],
  };
}

/**
 * The quest of each partner's stand (Kosmo Cola, RevoPay, Mango Mobile): the first mission at the stand in Misiuni și
 * hunt that anyone may take (not 18+ only).
 */
export const STAND_QUESTS: readonly Mission[] = ZONES.filter((z) => z.kind === "sponsor").flatMap((z) => {
  const mission = MISSIONS.find((m) => m.placeId === z.id && !m.adultOnly);
  return mission ? [mission] : [];
});

/**
 * The zones a quest moves people from: those at QUEST_FROM_LOAD or more where people stay around the festival. Not the
 * stages (the crowd is at the concert), the entrances, the bars by the Arena (the pont's) or the partners' stands (the
 * quests' own destinations). Most crowded first.
 */
export function crowdedZones(view: FestivalSnapshot): ZoneId[] {
  return ZONES.filter((z) => z.kind !== "stage" && z.kind !== "entrance" && z.kind !== "sponsor" && !R.ARENA_BARS.includes(z.id) && view.zones[z.id].load >= R.QUEST_FROM_LOAD)
    .map((z) => z.id as ZoneId)
    .sort((a, b) => view.zones[b].load - view.zones[a].load || a.localeCompare(b));
}

/**
 * Quests, to move people from the crowded zones to the partners' stands that have room, each with its quest from
 * Misiuni și hunt. None while no zone is crowded: there is nobody to move.
 */
export function sponsorQuests(input: PlanInput): Variant[] {
  const { view, minute } = input;
  const sources = crowdedZones(view);
  if (sources.length === 0) return [];
  const out: Variant[] = [];
  for (const mission of STAND_QUESTS) {
    const to = mission.placeId as ZoneId;
    const z = BY_ID[to];
    const load = view.zones[to].load;
    if (load >= R.QUEST_TARGET_MAX_LOAD) continue;
    const points = Math.round(clamp(R.QUEST_POINTS[0] + ((R.QUEST_TARGET_MAX_LOAD - load) / R.QUEST_TARGET_MAX_LOAD) * (R.QUEST_POINTS[1] - R.QUEST_POINTS[0]), R.QUEST_POINTS));
    out.push({
      id: `quest:${mission.id}@${minute}`,
      kind: "quest",
      from: null,
      to,
      sources,
      destinations: [],
      points,
      perk: mission.voucher,
      catalogId: mission.id,
      fromWaitMin: 0,
      longestWaitMin: 0,
      toLoad: load,
      maxAccepted: Math.floor(Math.max(0, (R.QUEST_STOP_LOAD - load) * z.capacity)),
      facts: [
        `${z.name}: ocupare ${pct(load)}`,
        `Zone aglomerate: ${sources.map((s) => `${BY_ID[s].name} (${pct(view.zones[s].load)})`).join(", ")}`,
        `Misiunea: ${mission.title}`,
        ...(mission.voucher ? [`Beneficiu: ${mission.voucher}`] : []),
        `Puncte: ${points}`,
      ],
    });
  }
  return out.sort((a, b) => (a.toLoad ?? 0) - (b.toLoad ?? 0) || a.id.localeCompare(b.id));
}

/** What is worth sending now, the first to launch first: the pont when none runs, then a quest to each stand that has none running. */
export function plan(input: PlanInput): Variant[] {
  const out: Variant[] = [];
  if (!input.active.some((a) => a.kind === "pont")) {
    const pont = arenaPont(input);
    if (pont) out.push(pont);
  }
  const quests = input.active.filter((a) => a.kind === "quest");
  out.push(...sponsorQuests(input).filter((q) => !quests.some((a) => a.to === q.to)));
  return out;
}

/**
 * Why a running pont or quest should stop now, or null to keep it: its time is up; a quest's stand passed
 * QUEST_STOP_LOAD; every place of a pont passed fillUpTo.
 */
export function stopReason(
  i: { kind: InterventionKind; to: ZoneId | null; destinations: readonly { to: ZoneId }[]; endsAt: number },
  view: FestivalSnapshot,
  minute: number,
): string | null {
  if (minute >= i.endsAt) return "a expirat";
  if (i.kind === "quest" && i.to && view.zones[i.to].load >= R.QUEST_STOP_LOAD) return `standul a ajuns la ${pct(R.QUEST_STOP_LOAD)}`;
  if (i.kind === "pont" && i.destinations.every((d) => !destinationOpen(d.to, view))) return "destinațiile s-au umplut";
  return null;
}

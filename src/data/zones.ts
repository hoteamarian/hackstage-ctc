/**
 * The simulated zones, their points of service and the stage schedule: the contract with Sebi (docs/PLAN.md).
 * Ids and names come from Sebi's map catalog (src/data/map-catalog.ts); positions come from his pins
 * (src/data/map-pins.json), in percent of the map crop. Changed only through a pull request.
 */
import pinsFile from "./map-pins.json";
import type { MapPinsFile } from "./map";

export type ZoneKind = "stage" | "bar" | "food" | "sponsor" | "experience" | "entrance";

/** What a till sells that a hungry or thirsty visitor looks for. A sponsor's stand may sell neither (an activation). */
export type Product = "food" | "drink";

/**
 * A point of service (docs/SIMULARE-REALISTA.md, faza B): a row of food stalls or one bar, with its own queue, its own
 * tills and, at food and drink, its own camera. In a row people see every stall and take the shortest queue, so the
 * row behaves as one queue. The simulator places the points of a zone around its pin (src/sim/points.ts).
 */
export interface Pos {
  id: string;
  name: string;
  tills: number;
  sells: Product[];
  /** How many stalls a row stands for; 1 for a bar. */
  stalls: number;
}

export interface Zone {
  id: string; // "arena"
  name: string; // "NIBIRU Arena"
  kind: ZoneKind;
  x: number; // position on the map, 0–100 (%)
  y: number;
  capacity: number; // how many people fit
  pos?: Pos[]; // the points of service in the zone, and what they sell
}

/**
 * The night of 40.000 visitors (docs/SCENARIU-CONCERT.md): 30.000 of them at NIBIRU Arena during its concert, the rest
 * around the festival. Capacities: NIBIRU Arena has 30.000 places (the brand's own figure); the others are the estimates
 * for 100.000 visitors × 0,4, an assumption. Tills at food and drink: one per ~150 visitors, inside the range festival
 * guides give (one bartender per 60–200 visitors), so there is room on average. Next to the Arena there is little of
 * it: Terasa Arena and the six bars around the stage have 38 tills for 30.000 people, so its crowd makes long queues
 * there while the places 3–7 minutes away have room. Food Corner's 48 stalls are 8 rows; the split of the rest is our
 * assumption.
 */

const PINS = new Map((pinsFile as MapPinsFile).pins.map((p) => [p.id, p]));

/** A zone's spot is Sebi's pin; a zone without one is a broken contract, not something to guess. */
function at(id: string): { x: number; y: number } {
  const pin = PINS.get(id);
  if (!pin) throw new Error(`zones.ts: no pin for "${id}" in map-pins.json`);
  return { x: pin.x, y: pin.y };
}

const FOOD_AND_DRINK: Product[] = ["food", "drink"];
const FOOD: Product[] = ["food"];
const DRINK: Product[] = ["drink"];
const LETTERS = "ABCDEFGH";

/** `k` rows of stalls, "rândul A" to "rândul H", each with its tills. */
const rows = (id: string, name: string, k: number, tills: number, sells: Product[], stalls: number, first = 0): Pos[] =>
  Array.from({ length: k }, (_, j) => ({ id: `${id}-${LETTERS[first + j].toLowerCase()}`, name: `${name}, rândul ${LETTERS[first + j]}`, tills, sells, stalls }));
/** `k` bars, "Bar Central 1" to "Bar Central 4". */
const bars = (id: string, name: string, k: number, tills: number): Pos[] =>
  Array.from({ length: k }, (_, j) => ({ id: `${id}-${j + 1}`, name: `${name} ${j + 1}`, tills, sells: DRINK, stalls: 1 }));
const one = (id: string, name: string, tills: number, sells: Product[]): Pos[] => [{ id: `${id}-pos`, name, tills, sells, stalls: 1 }];

export const ZONES = [
  { id: "arena", name: "NIBIRU Arena", kind: "stage", ...at("arena"), capacity: 30_000 },
  { id: "central-stage", name: "NIBIRU Central Stage", kind: "stage", ...at("central-stage"), capacity: 8_000 },
  {
    id: "beraria",
    name: "Berăria NIBIRU",
    kind: "bar",
    ...at("beraria"),
    capacity: 3_000,
    pos: [1, 2].map((k) => ({ id: `beraria-${k}`, name: `Berăria NIBIRU, tejgheaua ${k}`, tills: 14, sells: FOOD_AND_DRINK, stalls: 1 })),
  },
  { id: "the-fool", name: "The Fool, stand-up", kind: "experience", ...at("the-fool"), capacity: 1_200 },
  { id: "food-corner", name: "Food Corner", kind: "food", ...at("food-corner"), capacity: 2_500, pos: rows("food-corner", "Food Corner", 8, 8, FOOD_AND_DRINK, 6) },
  {
    id: "terasa-arena",
    name: "Terasa Arena",
    kind: "food",
    ...at("terasa-arena"),
    capacity: 2_500,
    pos: [...rows("terasa-arena", "Terasa Arena", 2, 4, FOOD, 4), ...bars("terasa-arena-bar", "Terasa Arena, barul", 4, 3)],
  },
  { id: "promenada", name: "Promenada și Fashion Street", kind: "experience", ...at("promenada"), capacity: 8_000 },
  { id: "parc-distractii", name: "Parcul de distracții", kind: "experience", ...at("parc-distractii"), capacity: 4_000 },
  { id: "muzeul-planetelor", name: "Muzeul Planetelor", kind: "experience", ...at("muzeul-planetelor"), capacity: 800 },
  { id: "sponsor-1", name: "Stand Kosmo Cola", kind: "sponsor", ...at("sponsor-1"), capacity: 1_000, pos: one("sponsor-1", "Kosmo Cola", 8, DRINK) },
  { id: "sponsor-2", name: "Stand RevoPay", kind: "sponsor", ...at("sponsor-2"), capacity: 1_000, pos: one("sponsor-2", "RevoPay", 8, []) },
  { id: "sponsor-3", name: "Stand Mango Mobile", kind: "sponsor", ...at("sponsor-3"), capacity: 1_000, pos: one("sponsor-3", "Mango Mobile", 8, []) },
  { id: "bar-1", name: "Bar Arena", kind: "bar", ...at("bar-1"), capacity: 800, pos: bars("bar-1", "Bar Arena", 4, 9) },
  { id: "bar-2", name: "Bar Central", kind: "bar", ...at("bar-2"), capacity: 800, pos: bars("bar-2", "Bar Central", 4, 9) },
  { id: "bar-3", name: "Bar Promenadă", kind: "bar", ...at("bar-3"), capacity: 800, pos: bars("bar-3", "Bar Promenadă", 4, 9) },
  { id: "bar-4", name: "Bar Intrare", kind: "bar", ...at("bar-4"), capacity: 800, pos: bars("bar-4", "Bar Intrare", 3, 8) },
  // The bars around NIBIRU Arena (Sebi's pins): 3 tills each, the nearest for the Arena's crowd during its concert.
  { id: "bar-5", name: "Bar Arena 2", kind: "bar", ...at("bar-5"), capacity: 400, pos: one("bar-5", "Bar Arena 2", 3, DRINK) },
  { id: "bar-6", name: "Bar Arena 3", kind: "bar", ...at("bar-6"), capacity: 400, pos: one("bar-6", "Bar Arena 3", 3, DRINK) },
  { id: "bar-7", name: "Bar Arena 4", kind: "bar", ...at("bar-7"), capacity: 400, pos: one("bar-7", "Bar Arena 4", 3, DRINK) },
  { id: "bar-8", name: "Bar Arena 5", kind: "bar", ...at("bar-8"), capacity: 400, pos: one("bar-8", "Bar Arena 5", 3, DRINK) },
  { id: "bar-9", name: "Bar Arena 6", kind: "bar", ...at("bar-9"), capacity: 400, pos: one("bar-9", "Bar Arena 6", 3, DRINK) },
  { id: "bar-10", name: "Bar Arena 7", kind: "bar", ...at("bar-10"), capacity: 400, pos: one("bar-10", "Bar Arena 7", 3, DRINK) },
  { id: "intrare-nord", name: "Intrare nord", kind: "entrance", ...at("intrare-nord"), capacity: 3_000 },
  { id: "intrare-sud", name: "Intrare sud", kind: "entrance", ...at("intrare-sud"), capacity: 3_000 },
] as const satisfies readonly Zone[];

export type ZoneId = (typeof ZONES)[number]["id"];

export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<ZoneId, Zone>;

/** Zones where a camera counts each queue (docs/PLAN.md: the bars, Food Corner and Terasa Arena). */
export const hasQueueSensor = (z: Zone) => z.kind === "bar" || z.kind === "food";

/** Every point of service, in zone order: the simulator's points, the estimate's and the tests'. */
export const POINTS = ZONES.flatMap((z) => ("pos" in z ? z.pos.map((p) => ({ ...p, zoneId: z.id as ZoneId })) : []));
export type PointId = string;

/**
 * Payments a till takes in a minute (docs/SIMULARE-REALISTA.md, D2): a bar 1,25 (75 an hour: festival bars do 40–120,
 * 60 on average, Weezevent; NIBIRU's wristbands pay in a tap); a stall that cooks, 1,0 (no measured rate found: a
 * prudent assumption).
 */
export const BAR_RATE_PER_TILL = 1.25;
export const FOOD_RATE_PER_TILL = 1.0;
export const ratePerTill = (sells: readonly Product[]) => (sells.includes("food") ? FOOD_RATE_PER_TILL : BAR_RATE_PER_TILL);

/**
 * The stage schedule. Times are festival minutes from the midnight that starts the festival day,
 * so 00:30 after midnight is 24 × 60 + 30 = 1470. Artists are fictional.
 */
export interface Slot {
  zoneId: ZoneId;
  artist: string;
  start: number;
  end: number;
}

export const hm = (h: number, m = 0) => h * 60 + m;

export const SCHEDULE: readonly Slot[] = [
  // The demo is the concert at the Arena from 22:00 to 23:30 (docs/SCENARIU-CONCERT.md): 30.000 of the 40.000 there,
  // the rest around it, with small acts on the other stages.
  { zoneId: "arena", artist: "Duo Periheliu", start: hm(20), end: hm(21, 15) },
  { zoneId: "central-stage", artist: "Velar Moss", start: hm(20, 30), end: hm(21, 30) },
  { zoneId: "arena", artist: "Kelvin Halo", start: hm(22), end: hm(23, 30) },
  { zoneId: "central-stage", artist: "Trupa Apogeu", start: hm(22), end: hm(23, 30) },
  { zoneId: "the-fool", artist: "Clubul Satelit", start: hm(22), end: hm(23) },
  { zoneId: "arena", artist: "Lumen Aster", start: hm(24, 30), end: hm(27) },
];

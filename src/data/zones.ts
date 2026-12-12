/**
 * The simulated zones, their tills and the stage schedule: the contract with Sebi (docs/PLAN.md).
 * Ids and names come from Sebi's map catalog (src/data/map-catalog.ts); positions come from his pins
 * (src/data/map-pins.json), in percent of the map crop. Changed only through a pull request.
 */
import pinsFile from "./map-pins.json";
import type { MapPinsFile } from "./map";

export type ZoneKind = "stage" | "bar" | "food" | "sponsor" | "experience" | "entrance";

/** What a till sells that a hungry or thirsty visitor looks for. A sponsor's stand may sell neither (an activation). */
export type Product = "food" | "drink";

export interface Zone {
  id: string; // "arena"
  name: string; // "NIBIRU Arena"
  kind: ZoneKind;
  x: number; // position on the map, 0–100 (%)
  y: number;
  capacity: number; // how many people fit
  pos?: { id: string; name: string; tills: number; sells: Product[] }[]; // the tills in the zone, and what they sell
}

/**
 * Each zone stands for a whole area of the official map: Food Corner for its 48 stalls, a bar for the bars
 * around it. So tills are counted for the area (sized against demand in src/sim/params.ts, NEED_FULL_MIN).
 */

const PINS = new Map((pinsFile as MapPinsFile).pins.map((p) => [p.id, p]));

/** A zone's spot is Sebi's pin; a zone without one is a broken contract, not something to guess. */
function at(id: string): { x: number; y: number } {
  const pin = PINS.get(id);
  if (!pin) throw new Error(`zones.ts: no pin for "${id}" in map-pins.json`);
  return { x: pin.x, y: pin.y };
}

const tills = (id: string, name: string, n: number, sells: Product[]) => [{ id: `${id}-pos`, name, tills: n, sells }];
const FOOD_AND_DRINK: Product[] = ["food", "drink"];
const DRINK: Product[] = ["drink"];

export const ZONES = [
  { id: "arena", name: "NIBIRU Arena", kind: "stage", ...at("arena"), capacity: 12_000 },
  { id: "central-stage", name: "NIBIRU Central Stage", kind: "stage", ...at("central-stage"), capacity: 4_000 },
  { id: "beraria", name: "Berăria NIBIRU", kind: "bar", ...at("beraria"), capacity: 1_500, pos: tills("beraria", "Berăria", 16, FOOD_AND_DRINK) },
  { id: "the-fool", name: "The Fool, stand-up", kind: "experience", ...at("the-fool"), capacity: 600 },
  { id: "food-corner", name: "Food Corner", kind: "food", ...at("food-corner"), capacity: 1_200, pos: tills("food-corner", "Food Corner", 40, FOOD_AND_DRINK) },
  { id: "promenada", name: "Promenada și Fashion Street", kind: "experience", ...at("promenada"), capacity: 3_000 },
  { id: "parc-distractii", name: "Parcul de distracții", kind: "experience", ...at("parc-distractii"), capacity: 1_500 },
  { id: "muzeul-planetelor", name: "Muzeul Planetelor", kind: "experience", ...at("muzeul-planetelor"), capacity: 400 },
  { id: "sponsor-1", name: "Stand Orbit Cola", kind: "sponsor", ...at("sponsor-1"), capacity: 300, pos: tills("sponsor-1", "Orbit Cola", 3, DRINK) },
  { id: "sponsor-2", name: "Stand Nova Bank", kind: "sponsor", ...at("sponsor-2"), capacity: 300, pos: tills("sponsor-2", "Nova Bank", 2, []) },
  { id: "sponsor-3", name: "Stand Lunar Mobile", kind: "sponsor", ...at("sponsor-3"), capacity: 300, pos: tills("sponsor-3", "Lunar Mobile", 2, []) },
  { id: "bar-1", name: "Bar Arena", kind: "bar", ...at("bar-1"), capacity: 400, pos: tills("bar-1", "Bar Arena", 10, DRINK) },
  { id: "bar-2", name: "Bar Central", kind: "bar", ...at("bar-2"), capacity: 400, pos: tills("bar-2", "Bar Central", 10, DRINK) },
  { id: "bar-3", name: "Bar Promenadă", kind: "bar", ...at("bar-3"), capacity: 400, pos: tills("bar-3", "Bar Promenadă", 10, DRINK) },
  { id: "bar-4", name: "Bar Intrare", kind: "bar", ...at("bar-4"), capacity: 400, pos: tills("bar-4", "Bar Intrare", 10, DRINK) },
  { id: "intrare-nord", name: "Intrare nord", kind: "entrance", ...at("intrare-nord"), capacity: 1_500 },
  { id: "intrare-sud", name: "Intrare sud", kind: "entrance", ...at("intrare-sud"), capacity: 1_500 },
] as const satisfies readonly Zone[];

export type ZoneId = (typeof ZONES)[number]["id"];

export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<ZoneId, Zone>;

/** Zones where a queue sensor counts the queue (docs/PLAN.md: bars and Food Corner). */
export const hasQueueSensor = (z: Zone) => z.kind === "bar" || z.kind === "food";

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
  { zoneId: "arena", artist: "Duo Periheliu", start: hm(20, 30), end: hm(21, 45) },
  { zoneId: "arena", artist: "Kelvin Halo", start: hm(22), end: hm(23) },
  { zoneId: "central-stage", artist: "Velar Moss", start: hm(21), end: hm(22) },
  { zoneId: "central-stage", artist: "Trupa Apogeu", start: hm(23), end: hm(24, 30) },
  { zoneId: "the-fool", artist: "Clubul Satelit", start: hm(21), end: hm(22) },
  { zoneId: "arena", artist: "Lumen Aster", start: hm(24, 30), end: hm(27) },
];

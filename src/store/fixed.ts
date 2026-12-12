/**
 * Fixed data at 21:30, before the headliner: the Arena fills, Berăria and Bar Arena are full,
 * Muzeul Planetelor and Nova Bank are nearly empty. Replaced by the simulator in phase 1.
 */
import { hm, ZONE_BY_ID, type ZoneId } from "@/data/zones";
import type { FestivalSnapshot, ZoneState } from "./festival";

const LOAD_AND_WAIT: Record<ZoneId, [load: number, waitMin: number | null]> = {
  arena: [0.72, null],
  "central-stage": [0.38, null],
  beraria: [0.88, 9],
  "the-fool": [0.55, null],
  "food-corner": [0.45, 4],
  promenada: [0.5, null],
  "parc-distractii": [0.4, null],
  "muzeul-planetelor": [0.18, null],
  "sponsor-1": [0.6, null],
  "sponsor-2": [0.22, null],
  "sponsor-3": [0.35, null],
  "bar-1": [0.92, 12],
  "bar-2": [0.5, 4],
  "bar-3": [0.4, 3],
  "bar-4": [0.3, 2],
  "intrare-nord": [0.25, null],
  "intrare-sud": [0.2, null],
};

const zones = Object.fromEntries(
  Object.entries(LOAD_AND_WAIT).map(([id, [load, waitMin]]) => [id, { people: Math.round(load * ZONE_BY_ID[id as ZoneId].capacity), load, waitMin }]),
) as Record<ZoneId, ZoneState>;

export const FIXED_SNAPSHOT: FestivalSnapshot = { minute: hm(21, 30), zones, quests: [] };

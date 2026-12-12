import { distanceM, type MapPinsFile } from "@/data/map";
import { MAP_CATALOG, type CatalogItem } from "@/data/map-catalog";
import pinsFile from "@/data/map-pins.json";

export interface PlacedLocation extends CatalogItem {
  x: number;
  y: number;
}

const typedFile = pinsFile as MapPinsFile;
const pinById = new Map(typedFile.pins.map((p) => [p.id, p]));

const PLACED_LOCATIONS: PlacedLocation[] = [];
const LOCATION_BY_ID = new Map<string, PlacedLocation>();

for (const item of MAP_CATALOG) {
  const pin = pinById.get(item.id);
  if (!pin) continue;
  const placed: PlacedLocation = { ...item, x: pin.x, y: pin.y };
  PLACED_LOCATIONS.push(placed);
  LOCATION_BY_ID.set(item.id, placed);
}

export function getLocations(): PlacedLocation[] {
  return PLACED_LOCATIONS;
}

export function getLocation(id: string): PlacedLocation | null {
  return LOCATION_BY_ID.get(id) ?? null;
}

export function nearestLocation(p: { x: number; y: number }): PlacedLocation | null {
  let best: PlacedLocation | null = null;
  let bestDist = Infinity;
  for (const loc of PLACED_LOCATIONS) {
    const d = distanceM(p, loc);
    if (d < bestDist) {
      bestDist = d;
      best = loc;
    }
  }
  return best;
}

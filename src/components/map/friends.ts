import { clampPct } from "@/data/map";
import { getLocation } from "./locations";
import { findPath, pointAlong, type RoutePath } from "./pathfinding";

export type FriendTone = "blue" | "gold" | "primary" | "neutral";

export interface FriendStop {
  zoneId: string;
  stayS: number;
}

export interface Friend {
  id: string;
  name: string;
  initials: string;
  tone: FriendTone;
  sharing: boolean;
  itinerary: FriendStop[];
}

export const DEMO_SPEED_MPS = 10;

export interface FriendPosition {
  x: number;
  y: number;
  walking: boolean;
  atId: string | null;
  nextId: string | null;
  note?: string;
}

export const FRIENDS: Friend[] = [
  {
    id: "andrei",
    name: "Andrei",
    initials: "AN",
    tone: "blue",
    sharing: true,
    itinerary: [
      { zoneId: "central-stage", stayS: 40 },
      { zoneId: "bar-2", stayS: 30 },
      { zoneId: "food-corner", stayS: 30 },
    ],
  },
  {
    id: "ioana",
    name: "Ioana",
    initials: "IO",
    tone: "gold",
    sharing: true,
    itinerary: [
      { zoneId: "arena", stayS: 40 },
      { zoneId: "bar-1", stayS: 25 },
      { zoneId: "sponsor-1", stayS: 25 },
    ],
  },
  {
    id: "vlad",
    name: "Vlad",
    initials: "VL",
    tone: "primary",
    sharing: true,
    itinerary: [
      { zoneId: "parc-distractii", stayS: 30 },
      { zoneId: "roata", stayS: 30 },
      { zoneId: "muzeul-planetelor", stayS: 30 },
      { zoneId: "beraria", stayS: 30 },
    ],
  },
  {
    id: "maria",
    name: "Maria",
    initials: "MA",
    tone: "neutral",
    sharing: false,
    itinerary: [{ zoneId: "hype-play", stayS: 60 }],
  },
];

// Fixed deterministic offsets (±1.2%) per friend index so markers never stack on top of pins.
const FRIEND_OFFSETS: { dx: number; dy: number }[] = [
  { dx: 1.1, dy: -0.9 },
  { dx: -1.1, dy: 0.9 },
  { dx: 1.0, dy: 1.0 },
  { dx: -1.0, dy: -1.0 },
];

function offsetFor(friendId: string): { dx: number; dy: number } {
  const idx = FRIENDS.findIndex((f) => f.id === friendId);
  return FRIEND_OFFSETS[(idx >= 0 ? idx : 0) % FRIEND_OFFSETS.length];
}

interface ResolvedStop {
  id: string;
  x: number;
  y: number;
  stayMs: number;
}

interface CachedFriendCycle {
  stops: ResolvedStop[];
  routes: RoutePath[];
  walkDurations: number[];
  totalMs: number;
}

const cycleCache = new Map<string, CachedFriendCycle | null>();

function getFriendCycle(friend: Friend): CachedFriendCycle | null {
  if (cycleCache.has(friend.id)) {
    return cycleCache.get(friend.id) ?? null;
  }

  const offset = offsetFor(friend.id);
  const stops: ResolvedStop[] = [];

  for (const stop of friend.itinerary) {
    const loc = getLocation(stop.zoneId);
    if (!loc) continue;
    stops.push({
      id: loc.id,
      x: clampPct(loc.x + offset.dx),
      y: clampPct(loc.y + offset.dy),
      stayMs: Math.max(0, stop.stayS) * 1000,
    });
  }

  if (stops.length === 0) {
    cycleCache.set(friend.id, null);
    return null;
  }

  const routes: RoutePath[] = [];
  const walkDurations: number[] = [];
  let totalMs = 0;

  if (stops.length > 1) {
    for (let i = 0; i < stops.length; i++) {
      const curr = stops[i];
      const next = stops[(i + 1) % stops.length];
      const route = findPath({ x: curr.x, y: curr.y }, { x: next.x, y: next.y });
      const walkMs = (route.lengthM / DEMO_SPEED_MPS) * 1000;
      routes.push(route);
      walkDurations.push(walkMs);
      totalMs += curr.stayMs + walkMs;
    }
  } else {
    totalMs = stops[0].stayMs;
  }

  const built: CachedFriendCycle = { stops, routes, walkDurations, totalMs };
  cycleCache.set(friend.id, built);
  return built;
}

export function friendPosition(friend: Friend, elapsedMs: number): FriendPosition | null {
  const cycle = getFriendCycle(friend);
  if (!cycle) return null;

  const { stops, routes, walkDurations, totalMs } = cycle;

  if (stops.length === 1) {
    return {
      x: stops[0].x,
      y: stops[0].y,
      walking: false,
      atId: stops[0].id,
      nextId: null,
    };
  }

  if (totalMs <= 0) {
    return {
      x: stops[0].x,
      y: stops[0].y,
      walking: false,
      atId: stops[0].id,
      nextId: stops[1].id,
    };
  }

  let t = ((elapsedMs % totalMs) + totalMs) % totalMs;

  for (let i = 0; i < stops.length; i++) {
    const curr = stops[i];
    const next = stops[(i + 1) % stops.length];

    if (t < curr.stayMs) {
      return {
        x: curr.x,
        y: curr.y,
        walking: false,
        atId: curr.id,
        nextId: next.id,
      };
    }
    t -= curr.stayMs;

    const walkMs = walkDurations[i];
    if (t < walkMs) {
      const distWalkedM = (t / 1000) * DEMO_SPEED_MPS;
      const pos = pointAlong(routes[i], distWalkedM);
      return {
        x: pos.x,
        y: pos.y,
        walking: true,
        atId: null,
        nextId: next.id,
      };
    }
    t -= walkMs;
  }

  return {
    x: stops[0].x,
    y: stops[0].y,
    walking: false,
    atId: stops[0].id,
    nextId: stops[1].id,
  };
}

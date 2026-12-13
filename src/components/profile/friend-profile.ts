import { FESTIVALS, type Festival } from "@/data/festivals";
import { levelOf } from "@/data/pass";
import type { AchievementMetrics } from "./achievements";

export interface FriendProfile {
  level: number;
  xp: number;
  events: Festival[];
  metrics: AchievementMetrics;
}

/** 32-bit FNV-1a hash used to turn a string seed into an unsigned integer. */
export function hashSeed(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic PRNG producing numbers in [0, 1). */
export function mulberry32(a: number): () => number {
  let state = a >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generates a deterministic profile (events, level, XP, metrics) from a seed. */
export function generateFriendProfile(seed: string): FriendProfile {
  const rng = mulberry32(hashSeed(seed));

  const eventsCount = 1 + Math.floor(rng() * 5);
  const indices = FESTIVALS.map((_, index) => index);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [indices[i], indices[j]] = [indices[j]!, indices[i]!];
  }
  const events = indices
    .slice(0, eventsCount)
    .sort((a, b) => a - b)
    .map((index) => FESTIVALS[index]!);

  // Like the fan's own Pass: XP comes only from scanned tickets, so it follows the festivals.
  const xp = events.reduce((sum, festival) => sum + festival.xp, 0);
  const level = levelOf(xp).level;

  const missionsDone = Math.floor(rng() * 15);
  const liveDone = Math.min(missionsDone, Math.floor(rng() * 4));
  const sponsorsVisited = Math.min(missionsDone, Math.floor(rng() * 6));
  const huntFinished = rng() < 0.4 ? 1 : 0;
  const orders = Math.floor(rng() * 5);

  return {
    level,
    xp,
    events,
    metrics: {
      missionsDone,
      liveDone,
      sponsorsVisited,
      huntFinished,
      eventsAttended: events.length,
      orders,
      level,
    },
  };
}

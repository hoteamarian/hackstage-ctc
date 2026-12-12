import seasonJson from "../../../data/season.json";
import type { FanState, LevelInfo, Season } from "./types";

const seasonData = seasonJson as Season;
const sortedLevels = [...seasonData.levels].sort((a, b) => a.level - b.level);

export function getSeason(): Season {
  return seasonData;
}

export function xpRequired(level: number): number {
  const found = sortedLevels.find((l) => l.level === level);
  if (found) return found.xpRequired;
  return 100 * Math.pow(Math.max(0, level - 1), 2);
}

export function getLevel(xp: number): LevelInfo {
  const safeXp = Math.max(0, xp);
  let current = sortedLevels[0];
  let currentIndex = 0;

  for (let i = 0; i < sortedLevels.length; i++) {
    if (safeXp >= sortedLevels[i].xpRequired) {
      current = sortedLevels[i];
      currentIndex = i;
    } else {
      break;
    }
  }

  const next = sortedLevels[currentIndex + 1] ?? null;
  if (!next) {
    return {
      level: current.level,
      fanTier: current.fanTier,
      xp: safeXp,
      xpForNext: null,
      progress: 1,
    };
  }

  const span = next.xpRequired - current.xpRequired;
  const rawProgress = span > 0 ? (safeXp - current.xpRequired) / span : 1;
  const progress = Math.min(1, Math.max(0, rawProgress));

  return {
    level: current.level,
    fanTier: current.fanTier,
    xp: safeXp,
    xpForNext: next.xpRequired,
    progress,
  };
}

export function totals(s: FanState): { xp: number; coins: number } {
  let xp = 0;
  for (const entry of s.xpLedger) {
    xp += entry.amount;
  }
  let coins = 0;
  for (const entry of s.coinLedger) {
    coins += entry.amount;
  }
  return { xp, coins };
}

import { FESTIVAL_XP } from "@/data/festivals";
import { PASS_LEVELS } from "@/data/pass";
import { SHOP_ITEMS, type ShopItem } from "@/data/shop";

export interface LevelGate {
  minLevel: number;
  xpNeeded: number;
  festivalsNeeded: number;
  pct: number;
}

/** Returns remaining XP, festivals needed, and progress %, or null if unlocked. */
export function levelGate(minLevel: number | null, xp: number): LevelGate | null {
  if (minLevel === null) return null;
  const target = PASS_LEVELS[minLevel];
  if (!target || xp >= target.xpRequired) return null;

  const xpNeeded = Math.max(0, target.xpRequired - xp);
  const festivalsNeeded = Math.ceil(xpNeeded / FESTIVAL_XP);
  const pct =
    target.xpRequired > 0
      ? Math.min(100, Math.max(0, Math.round((xp / target.xpRequired) * 100)))
      : 100;

  return {
    minLevel,
    xpNeeded,
    festivalsNeeded,
    pct,
  };
}

/** Returns the closest locked level above `level` and its shop items, or null if all unlocked. */
export function nextShopUnlock(
  level: number,
): { level: number; items: ShopItem[] } | null {
  let minNext = Infinity;
  for (const item of SHOP_ITEMS) {
    if (item.minLevel !== null && item.minLevel > level && item.minLevel < minNext) {
      minNext = item.minLevel;
    }
  }
  if (!Number.isFinite(minNext)) return null;

  return {
    level: minNext,
    items: SHOP_ITEMS.filter((item) => item.minLevel === minNext),
  };
}

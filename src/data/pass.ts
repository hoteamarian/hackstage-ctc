export interface PassLevel {
  level: number;
  xpRequired: number;
  tier: "Fan" | "Insider" | "Legend";
  perk: string | null;
}

export const PASS_LEVELS: PassLevel[] = Array.from({ length: 11 }, (_, level) => {
  const tier: PassLevel["tier"] =
    level <= 4 ? "Fan" : level <= 9 ? "Insider" : "Legend";
  const perk =
    level === 5
      ? "Bilete cu 24 h înainte de vânzarea publică"
      : level === 10
        ? "−15% la shop"
        : null;

  return {
    level,
    xpRequired: 100 * level ** 2,
    tier,
    perk,
  };
});

export type PassRewardType = "coins" | "perk" | "item";

export interface PassReward {
  id: string;
  level: number;
  type: PassRewardType;
  coins: number;
  label: string;
}

export const PASS_REWARDS: PassReward[] = [
  { id: "r2", level: 2, type: "coins", coins: 50, label: "50 Beach, Coins!" },
  { id: "r3", level: 3, type: "perk", coins: 0, label: "Acces rapid la Barul Solar" },
  { id: "r4", level: 4, type: "coins", coins: 100, label: "100 Beach, Coins!" },
  { id: "r5", level: 5, type: "perk", coins: 0, label: "Bilete cu 24 h înainte de vânzarea publică" },
  { id: "r6", level: 6, type: "coins", coins: 150, label: "150 Beach, Coins!" },
  { id: "r7", level: 7, type: "item", coins: 0, label: "Șapcă Solaris Waves" },
  { id: "r8", level: 8, type: "coins", coins: 200, label: "200 Beach, Coins!" },
  { id: "r9", level: 9, type: "item", coins: 0, label: "Tricou Nibiru Crew" },
  { id: "r10", level: 10, type: "perk", coins: 0, label: "Acces Legend Lounge" },
];

export function levelOf(xp: number): PassLevel {
  let current = PASS_LEVELS[0];
  for (const lvl of PASS_LEVELS) {
    if (lvl.xpRequired <= xp) {
      current = lvl;
    } else {
      break;
    }
  }
  return current;
}

export function nextLevelOf(xp: number): PassLevel | null {
  const current = levelOf(xp);
  return PASS_LEVELS.find((lvl) => lvl.level === current.level + 1) ?? null;
}

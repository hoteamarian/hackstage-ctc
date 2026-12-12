import settingsJson from "../../../data/settings.json";
import { now } from "./clock";
import { getLevel, totals } from "./season";
import { getState, newId, setState } from "./store";
import type { GrantResult, LedgerEntry, RewardSource, Settings } from "./types";

const settings = settingsJson as Settings;

/** Central ledger mutation helper. Never export this from src/lib/data/index.ts. */
export function grantRewards(
  xp: number,
  coins: number,
  source: RewardSource,
  refId: string | null,
): GrantResult {
  if (xp < 0) {
    throw new Error("XP nu poate fi negativ");
  }

  const beforeState = getState();
  const beforeTotals = totals(beforeState);

  if (coins < 0 && beforeTotals.coins + coins < 0) {
    throw new Error("Nu ai destui Beach Coins");
  }

  const beforeLevel = getLevel(beforeTotals.xp).level;
  const at = now();

  let milestone = false;
  let totalXpGranted = xp;
  let nextLevel = beforeLevel;

  setState((s) => {
    const nextXpEntries: LedgerEntry[] = [];
    if (xp > 0) {
      nextXpEntries.push({
        id: newId("xp"),
        amount: xp,
        source,
        refId,
        at,
      });
    }

    const combinedXpLedger = nextXpEntries.length > 0 ? [...s.xpLedger, ...nextXpEntries] : s.xpLedger;

    if (source === "mission" && xp > 0 && settings.milestoneEvery > 0) {
      const missionCount = combinedXpLedger.filter((entry) => entry.source === "mission").length;
      if (missionCount > 0 && missionCount % settings.milestoneEvery === 0) {
        milestone = true;
        if (settings.milestoneBonus > 0) {
          totalXpGranted += settings.milestoneBonus;
          combinedXpLedger.push({
            id: newId("xp"),
            amount: settings.milestoneBonus,
            source: "milestone",
            refId,
            at,
          });
        }
      }
    }

    const nextCoinLedger =
      coins !== 0
        ? [
            ...s.coinLedger,
            {
              id: newId("coin"),
              amount: coins,
              source,
              refId,
              at,
            },
          ]
        : s.coinLedger;

    const nextState = {
      ...s,
      xpLedger: combinedXpLedger,
      coinLedger: nextCoinLedger,
    };

    nextLevel = getLevel(totals(nextState).xp).level;
    return nextState;
  });

  return {
    xp: totalXpGranted,
    coins,
    levelUp: nextLevel > beforeLevel,
    milestone,
  };
}

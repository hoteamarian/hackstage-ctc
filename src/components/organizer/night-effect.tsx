"use client";

import { festivalClock, lei, num } from "@/lib/format";
import type { Pair } from "@/quests/effect";
import { useNightEffect } from "@/store/effect";
import { Stat, StatRow } from "./ui";

const pct = (load: number) => `${Math.round(load * 100)}%`;
const minutes = (m: number) => `${Math.round(m)} min`;
/** Whole lei: the comparison is about hundreds of lei, not bani. */
const money = (bani: number) => lei(Math.round(bani / 100) * 100);
const without = (p: Pair, show: (n: number) => string) => `fără intervenții: ${show(p.without)}`;

/** The same figures with ponts and quests and, under each, in the same night without them. */
export function NightEffect() {
  const effect = useNightEffect((s) => s.effect);
  if (!effect) return <p className="mt-3 text-muted-foreground">Apare de la prima intervenție.</p>;
  const since = festivalClock(effect.since);
  return (
    <StatRow className="mt-3">
      <Stat label="Coada la Food Corner" value={minutes(effect.foodCornerWaitMin.with)} sub={without(effect.foodCornerWaitMin, minutes)} />
      <Stat label="Central Stage" value={pct(effect.centralStageLoad.with)} sub={without(effect.centralStageLoad, pct)} />
      <Stat label={`Pierdut la cozi din ${since}`} value={money(effect.lostRevenue.with)} sub={without(effect.lostRevenue, money)} />
      <Stat label={`Plăți la sponsori din ${since}`} value={num(effect.sponsorPaid.with)} sub={without(effect.sponsorPaid, num)} />
    </StatRow>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import type { PassLevel } from "@/data/pass";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LevelCard } from "./LevelCard";
import { LevelUpDialog } from "./LevelUpDialog";
import { PassDemoTools } from "./PassDemoTools";
import { PassHistory } from "./PassHistory";
import { PassTrack } from "./PassTrack";
import { TrophyGrid } from "./TrophyGrid";
import { usePass } from "./pass-store";

export function PassScreen({ className }: { className?: string } = {}) {
  const { xp, coins, level, next, entries, claimed, orders, tickets } = usePass();
  const [levelUp, setLevelUp] = useState<PassLevel | null>(null);
  const readyCount = orders.filter((o) => o.status === "ready").length;

  return (
    <div className={cn("mx-auto w-full max-w-[480px] px-4 py-6", className)}>
      <h1 className="text-h1">Fan Pass</h1>

      <div className="mt-6 flex flex-col gap-6">
        <LevelCard xp={xp} coins={coins} level={level} next={next} />

        <TrophyGrid tickets={tickets} onLevelUp={setLevelUp} />

        <PassTrack level={level.level} claimed={claimed} />

        <PassHistory entries={entries} />

        <Card className="p-4">
          <h2 className="text-h3">Shop</h2>
          <p className="mt-1 text-small text-muted-foreground">
            Ai {num(coins)} Beach, Coins! de cheltuit.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/shop"
              className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-colors ui-hover:bg-primary/85 ui-focus:ring-2 ui-focus:ring-ring"
            >
              Mergi la shop
            </Link>
            <Link
              href="/shop/orders"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-input bg-background px-5 text-[15px] font-semibold text-foreground transition-colors ui-hover:bg-muted ui-focus:ring-2 ui-focus:ring-ring"
            >
              <span>Comenzile mele</span>
              {readyCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold tabular-nums text-primary-foreground">
                  {readyCount}
                </span>
              )}
            </Link>
          </div>
        </Card>

        <PassDemoTools />
      </div>

      <LevelUpDialog level={levelUp} onClose={() => setLevelUp(null)} />
    </div>
  );
}

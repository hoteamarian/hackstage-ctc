"use client";

import { useState } from "react";
import Link from "next/link";
import type { PassLevel } from "@/data/pass";
import { PageShell } from "@/components/page-shell";
import { PageTitle } from "@/components/page-title";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/format";
import { EventsSection } from "./EventsSection";
import { LevelCard } from "./LevelCard";
import { LevelUpDialog } from "./LevelUpDialog";
import { PassDemoTools } from "./PassDemoTools";
import { PassHistory } from "./PassHistory";
import { PassTrack } from "./PassTrack";
import { usePass } from "./pass-store";
import { FAN_ROUTES } from "@/components/nav";

export function PassScreen({ className }: { className?: string } = {}) {
  const { xp, coins, level, next, entries, claimed, orders } = usePass();
  const [levelUp, setLevelUp] = useState<PassLevel | null>(null);
  const readyCount = orders.filter((o) => o.status === "ready").length;

  return (
    <PageShell className={className}>
      <PageTitle title="Fan Pass" />

      <div className="mt-6 flex flex-col gap-6 lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div className="contents lg:sticky lg:top-24 lg:flex lg:flex-col lg:gap-6">
          <div className="order-1 lg:order-none">
            <LevelCard xp={xp} coins={coins} level={level} next={next} />
            <Link
              href={FAN_ROUTES.profile}
              className="mt-2 inline-block text-sm font-semibold underline underline-offset-2 transition-colors outline-none ui-hover:text-muted-foreground ui-focus:ring-2 ui-focus:ring-ring"
            >
              Vezi profilul
            </Link>
          </div>

          <Card className="order-5 p-4 lg:order-none">
            <h2 className="text-section">Shop</h2>
            <p className="mt-1 text-small text-muted-foreground">
              Ai {num(coins)} Beach, Coins!
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href={FAN_ROUTES.shop}
                className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-colors ui-hover:bg-primary/85 ui-focus:ring-2 ui-focus:ring-ring"
              >
                Vezi shop-ul
              </Link>
              <Link
                href={FAN_ROUTES.orders}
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

          <div className="order-6 lg:order-none">
            <PassDemoTools />
          </div>
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <div className="order-2 lg:order-none">
            <EventsSection onLevelUp={setLevelUp} />
          </div>

          <div className="order-3 lg:order-none">
            <PassTrack level={level.level} claimed={claimed} />
          </div>

          <div className="order-4 lg:order-none">
            <PassHistory entries={entries} />
          </div>
        </div>
      </div>

      <LevelUpDialog level={levelUp} onClose={() => setLevelUp(null)} />
    </PageShell>
  );
}

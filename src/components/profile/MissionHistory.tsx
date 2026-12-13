"use client";

import { useState } from "react";
import Link from "next/link";
import { sponsorOf } from "@/components/catalog/catalog-store";
import { SponsorBadge } from "@/components/missions/SponsorBadge";
import { FAN_ROUTES } from "@/components/nav";
import { usePass } from "@/components/pass/pass-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { count, num } from "@/lib/format";
import { missionHistory } from "./mission-history";

const TIME_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Bucharest",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function formatClock(ms: number): string {
  return TIME_FORMAT.format(new Date(ms));
}

export function MissionHistory() {
  const { entries } = usePass();
  const [showAll, setShowAll] = useState(false);

  const items = missionHistory(entries);
  const totalCoins = items.reduce((sum, item) => sum + item.coins, 0);
  const visible = showAll ? items : items.slice(0, 5);

  return (
    <section aria-labelledby="profile-missions-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="profile-missions-title" className="text-section">
          Misiunile tale
        </h2>
        <span className="text-small tabular-nums text-muted-foreground">
          {count(items.length, "misiune", "misiuni")}, {num(totalCoins)} Beach, Coins!
        </span>
      </div>

      {items.length === 0 ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="text-small text-muted-foreground">
            Încă n-ai terminat nicio misiune.
          </p>
          <Link
            href={FAN_ROUTES.missions}
            className="text-sm font-semibold underline underline-offset-2 transition-colors outline-none ui-hover:text-muted-foreground ui-focus:ring-2 ui-focus:ring-ring"
          >
            Vezi misiunile
          </Link>
        </Card>
      ) : (
        <>
          <Card className="divide-y divide-separator p-4">
            {visible.map((item) => (
              <div
                key={item.key}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                {item.sponsorId ? (
                  <SponsorBadge sponsor={sponsorOf(item.sponsorId)} size="sm" />
                ) : (
                  <span
                    aria-hidden
                    className="size-6 shrink-0 rounded-full bg-muted"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {formatClock(item.at)}
                    {item.live ? ", misiune live" : ""}
                  </p>
                </div>

                <span className="shrink-0 text-xs font-semibold tabular-nums">
                  +{num(item.coins)}
                  <span className="sr-only"> Beach, Coins!</span>
                </span>
              </div>
            ))}
          </Card>

          {items.length > 5 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={showAll}
              onClick={() => setShowAll((prev) => !prev)}
              className="self-start"
            >
              {showAll ? "Arată mai puține" : `Vezi toate (${items.length})`}
            </Button>
          )}
        </>
      )}
    </section>
  );
}

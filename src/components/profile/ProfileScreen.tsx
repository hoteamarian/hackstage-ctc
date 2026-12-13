"use client";

import { useState } from "react";
import type { PassLevel } from "@/data/pass";
import { PROFILE } from "@/data/profile";
import { PageShell } from "@/components/page-shell";
import { PageTitle } from "@/components/page-title";
import { EventsSection } from "@/components/pass/EventsSection";
import { LevelUpDialog } from "@/components/pass/LevelUpDialog";
import { usePass } from "@/components/pass/pass-store";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/format";
import { AchievementGrid } from "./AchievementGrid";
import { FriendsList } from "./FriendsList";
import { MissionHistory } from "./MissionHistory";

export function ProfileScreen() {
  const { coins, level } = usePass();
  const [levelUp, setLevelUp] = useState<PassLevel | null>(null);

  return (
    <PageShell>
      <PageTitle title="Profil" />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="flex min-w-0 flex-col gap-8">
          <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                {PROFILE.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-h3">{PROFILE.name}</p>
                <p className="text-small text-muted-foreground">
                  Nivel {level.level} {level.tier}
                </p>
                <p className="text-xs text-muted-foreground">
                  Membru NIBIRU din {PROFILE.memberSince}
                </p>
              </div>
            </div>

            <span className="shrink-0 text-sm font-bold tabular-nums">
              {num(coins)} Beach, Coins!
            </span>
          </Card>

          <EventsSection layout="list" onLevelUp={setLevelUp} />
          <MissionHistory />
          <FriendsList />
        </div>

        <div className="min-w-0">
          <AchievementGrid />
        </div>
      </div>

      <LevelUpDialog level={levelUp} onClose={() => setLevelUp(null)} />
    </PageShell>
  );
}

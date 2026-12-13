"use client";

import { Check } from "lucide-react";
import { IconCircle } from "@/components/icon-circle";
import { usePass } from "@/components/pass/pass-store";
import { Card } from "@/components/ui/card";
import { ACHIEVEMENTS, metricsFrom, progressOf, type AchievementMetrics } from "./achievements";

interface AchievementGridProps {
  metrics?: AchievementMetrics;
}

export function AchievementGrid({ metrics: metricsProp }: AchievementGridProps = {}) {
  const { missions, hunt, tickets, orders, level } = usePass();
  const metrics =
    metricsProp ??
    metricsFrom({
      missions,
      hunt,
      tickets,
      orders,
      level: level.level,
    });

  const items = ACHIEVEMENTS.map((achievement, index) => ({
    achievement,
    index,
    ...progressOf(achievement, metrics),
  })).sort((a, b) => Number(b.done) - Number(a.done) || a.index - b.index);

  const doneCount = items.filter((item) => item.done).length;

  return (
    <section aria-labelledby="profile-achievements-title" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="profile-achievements-title" className="text-section">
          Realizări
        </h2>
        <span className="text-small tabular-nums text-muted-foreground">
          {doneCount} din {ACHIEVEMENTS.length}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {items.map(({ achievement, value, done }) => (
          <Card key={achievement.id} className="flex items-center gap-3 p-3">
            <IconCircle
              icon={achievement.icon}
              tone={done ? "pink" : "dark"}
              size="md"
              className={done ? undefined : "[&>svg]:opacity-50"}
            />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{achievement.title}</p>
              <p className="text-xs text-muted-foreground">{achievement.description}</p>
              {!done && achievement.goal > 1 && (
                <div className="mt-1.5 h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.round((value / achievement.goal) * 100)}%` }}
                  />
                </div>
              )}
            </div>

            <div className="shrink-0 text-right text-xs">
              {done ? (
                <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                  <Check className="size-3.5" aria-hidden />
                  Obținută
                </span>
              ) : achievement.goal > 1 ? (
                <span className="tabular-nums text-muted-foreground">
                  {value} din {achievement.goal}
                </span>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

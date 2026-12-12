"use client";

import { Lock } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { PASS_LEVELS, PASS_REWARDS } from "@/data/pass";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { claimReward } from "./pass-store";

interface PassTrackProps {
  level: number;
  claimed: string[];
}

export function PassTrack({ level, claimed }: PassTrackProps) {
  const reduceMotion = useReducedMotion();
  const claimedSet = new Set(claimed);
  const visibleRewards = PASS_REWARDS.filter((r) => !claimedSet.has(r.id));

  return (
    <section aria-labelledby="pass-track-title" className="flex flex-col gap-3">
      <h2 id="pass-track-title" className="text-section">
        Recompense pe pass
      </h2>

      {visibleRewards.length === 0 ? (
        <Card className="p-4">
          <p className="text-small text-muted-foreground">
            Ai revendicat tot pass-ul. Le găsești în istoric.
          </p>
        </Card>
      ) : null}

      <div className="flex flex-col">
        <AnimatePresence initial={false}>
          {visibleRewards.map((reward) => {
            const lvlInfo = PASS_LEVELS.find((l) => l.level === reward.level);
            const locked = reward.level > level;
            const isCurrent = reward.level === level;

            return (
              <motion.div
                key={reward.id}
                layout={!reduceMotion}
                exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="pb-2.5">
                  <div
                    className={cn(
                      "flex min-h-16 items-center gap-4 rounded-2xl bg-card px-4 py-3",
                      isCurrent ? "border-2 border-foreground" : "border border-card-border",
                      locked && "opacity-50",
                    )}
                  >
                    <span className="shrink-0 text-2xl font-bold tabular-nums text-muted-foreground">
                      {String(reward.level).padStart(2, "0")}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{reward.label}</p>
                    </div>

                    {locked ? (
                      <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium tabular-nums text-muted-foreground">
                        <Lock className="size-3.5" aria-hidden />
                        <span>{num(lvlInfo?.xpRequired ?? 0)} XP</span>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="default"
                        size="default"
                        onClick={() => {
                          if (claimReward(reward.id)) {
                            toast(`Ai revendicat: ${reward.label}`);
                          }
                        }}
                      >
                        Revendică
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}

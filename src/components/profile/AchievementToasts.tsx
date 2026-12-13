"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { usePass } from "@/components/pass/pass-store";
import { ACHIEVEMENTS, metricsFrom, progressOf } from "./achievements";

/** Announces newly unlocked achievements with a toast, skipping initial hydration. */
export function AchievementToasts() {
  const { missions, hunt, tickets, orders, level } = usePass();
  const metrics = metricsFrom({
    missions,
    hunt,
    tickets,
    orders,
    level: level.level,
  });

  const earned = ACHIEVEMENTS.filter((a) => progressOf(a, metrics).done);
  const earnedKey = earned.map((a) => a.id).join(",");
  const prevEarnedRef = useRef<Set<string> | null>(null);
  const latestKeyRef = useRef(earnedKey);

  // On a page load the Pass first renders its empty server state, then the fan's saved one. The baseline is taken
  // once both have settled, so the achievements already earned are not announced again.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const key = latestKeyRef.current;
      prevEarnedRef.current = new Set(key ? key.split(",") : []);
    }, 500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    latestKeyRef.current = earnedKey;
    const nextIds = earnedKey ? earnedKey.split(",") : [];
    const prev = prevEarnedRef.current;
    if (prev === null) return;

    for (const id of nextIds) {
      if (prev.has(id)) continue;
      const achievement = ACHIEVEMENTS.find((item) => item.id === id);
      if (!achievement) continue;
      const Icon = achievement.icon;
      toast(`Realizare nouă: ${achievement.title}`, {
        description: achievement.description,
        icon: <Icon className="size-4" aria-hidden />,
      });
    }

    prevEarnedRef.current = new Set(nextIds);
  }, [earnedKey]);

  return null;
}

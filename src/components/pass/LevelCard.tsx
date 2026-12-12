"use client";

import type { PassLevel } from "@/data/pass";
import { num } from "@/lib/format";

interface LevelCardProps {
  xp: number;
  coins: number;
  level: PassLevel;
  next: PassLevel | null;
}

export function LevelCard({ xp, coins, level, next }: LevelCardProps) {
  const pct = next
    ? Math.min(
        100,
        Math.max(
          0,
          ((xp - level.xpRequired) / Math.max(1, next.xpRequired - level.xpRequired)) * 100,
        ),
      )
    : 100;

  return (
    <section
      aria-label={`Nivel ${level.level}`}
      className="rounded-2xl bg-foreground p-5 text-background"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-h2">Nivel {level.level}</span>
          <span className="rounded-full bg-background/15 px-2.5 py-0.5 text-xs font-semibold">
            {level.tier}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-small font-semibold tabular-nums">
          <span className="size-3 shrink-0 rounded-full bg-brand-gold" aria-hidden />
          <span>{num(coins)} Beach, Coins!</span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuemin={level.xpRequired}
        aria-valuemax={next ? next.xpRequired : level.xpRequired}
        aria-valuenow={xp}
        className="mt-4 h-2 w-full overflow-hidden rounded-full bg-background/20"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-700 motion-reduce:transition-none"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums opacity-80">
        <span>
          {next
            ? `${num(xp)} / ${num(next.xpRequired)} XP`
            : `Nivel maxim · ${num(xp)} XP`}
        </span>
      </div>

      {next?.perk && (
        <p className="mt-2 text-xs opacity-75">
          La nivelul {next.level}: {next.perk}
        </p>
      )}
    </section>
  );
}

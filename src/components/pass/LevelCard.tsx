"use client";

import NumberFlow from "@number-flow/react";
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
      className="bg-nibiru-glow rounded-2xl p-5 text-white"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <span className="text-small font-semibold uppercase tracking-wide text-white/80">
            Nivel{" "}
          </span>
          <span className="text-display tabular-nums text-white">{level.level}</span>
          <span className="self-center rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-white">
            {level.tier}
          </span>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 text-small font-semibold tabular-nums text-white">
          <span className="size-3 shrink-0 rounded-full bg-brand-gold" aria-hidden />
          <span>
            <NumberFlow value={coins} locales="ro-RO" /> Beach, Coins!
          </span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuemin={level.xpRequired}
        aria-valuemax={next ? next.xpRequired : level.xpRequired}
        aria-valuenow={xp}
        className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/20"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-700 motion-reduce:transition-none"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums text-white/85">
        <span>
          {next ? (
            <>
              <NumberFlow value={xp} locales="ro-RO" /> / {num(next.xpRequired)} XP
            </>
          ) : (
            <>
              Nivel maxim: <NumberFlow value={xp} locales="ro-RO" /> XP
            </>
          )}
        </span>
      </div>

      {next?.perk && (
        <p className="mt-2 text-xs text-white/80">
          La nivelul {next.level}: {next.perk}
        </p>
      )}
    </section>
  );
}

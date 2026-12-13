"use client";

import { Check } from "lucide-react";
import { sponsorOf } from "@/components/catalog/catalog-store";
import { type Mission } from "@/data/missions";
import { cn } from "@/lib/utils";
import type { LoadState } from "./live-missions";

interface MissionPinProps {
  mission: Mission;
  x: number;
  y: number;
  selected?: boolean;
  done?: boolean;
  locked?: boolean;
  loadState?: LoadState;
  onSelect: () => void;
}

export function MissionPin({
  mission,
  x,
  y,
  selected = false,
  done = false,
  locked = false,
  loadState,
  onSelect,
}: MissionPinProps) {
  const sponsor = sponsorOf(mission.sponsorId);
  const isLive = mission.id.startsWith("live-");
  const isFull = loadState === "full";
  const isBonus = loadState === "bonus";

  return (
    <button
      type="button"
      data-map-ui
      aria-label={mission.title}
      aria-pressed={selected || undefined}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      style={{ left: `${x}%`, top: `${y}%` }}
      className={cn(
        "absolute flex size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center outline-none select-none",
        selected ? "z-20" : "z-10",
      )}
    >
      {!done && !locked && !isFull && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute size-8 animate-ping rounded-lg opacity-40 motion-reduce:animate-none",
            isLive ? "bg-primary" : sponsor.colorClass,
          )}
        />
      )}

      <span
        className={cn(
          "relative flex size-8 items-center justify-center rounded-lg border-2 border-background text-xs font-bold shadow-sm transition-transform duration-150",
          done || locked || isFull
            ? "bg-muted text-muted-foreground"
            : `${sponsor.colorClass} ${sponsor.fgClass}`,
          done && "opacity-75",
          locked && "text-[10px]",
          selected && "scale-110 ring-4 ring-brand-gold",
        )}
      >
        {done ? (
          <Check className="size-4 stroke-[2.5]" aria-hidden />
        ) : locked ? (
          "18+"
        ) : (
          sponsor.short
        )}
        {isBonus && !done && !locked && (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-2 rounded-full bg-brand-gold px-1 text-[9px] font-bold leading-tight text-black ring-1 ring-background"
          >
            ×2
          </span>
        )}
      </span>
    </button>
  );
}

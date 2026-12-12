"use client";

import { useMemo } from "react";
import { Check } from "lucide-react";
import { getLocation } from "@/components/map/locations";
import { findPath } from "@/components/map/pathfinding";
import type { MapPoint } from "@/components/map/use-simulated-walk";
import type { MissionStatus } from "@/components/pass/pass-store";
import { Segmented } from "@/components/ui/segmented";
import { sponsorOf, type Mission } from "@/data/missions";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";

interface MissionListProps {
  missions: Mission[];
  statuses: Record<string, MissionStatus>;
  adult: boolean;
  from: MapPoint;
  onSelect: (id: string) => void;
  onAdultChange: (adult: boolean) => void;
}

const AGE_OPTIONS = [
  { value: "18+", label: "18+" },
  { value: "sub18", label: "sub 18" },
];

export function MissionList({
  missions,
  statuses,
  adult,
  from,
  onSelect,
  onAdultChange,
}: MissionListProps) {
  const rows = useMemo(() => {
    return missions
      .map((mission) => {
        const loc = getLocation(mission.placeId);
        const distM = loc ? Math.round(findPath(from, loc).lengthM) : 0;
        const done = statuses[mission.id] === "done";
        const locked = mission.adultOnly && !adult;
        const rank = done ? 2 : locked ? 1 : 0;
        return { mission, loc, distM, done, locked, rank };
      })
      .sort((a, b) => a.rank - b.rank || a.distM - b.distM);
  }, [adult, from, missions, statuses]);

  const doneCount = rows.filter((r) => r.done).length;
  const availableCount = rows.filter((r) => !r.done && !r.locked).length;

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h2 className="text-h3">Misiuni pe hartă</h2>
        <p className="text-small text-muted-foreground tabular-nums">
          {availableCount} disponibile · {doneCount} făcute
        </p>
      </div>

      <div className="max-h-[38dvh] divide-y divide-separator overflow-y-auto overscroll-contain pr-0.5">
        {rows.map(({ mission, loc, distM, done, locked }) => {
          const sponsor = sponsorOf(mission.sponsorId);
          return (
            <button
              key={mission.id}
              type="button"
              onClick={() => onSelect(mission.id)}
              className={cn(
                "flex min-h-12 w-full items-center gap-3 py-2.5 text-left transition-colors ui-hover:bg-muted/60 outline-none ui-focus:ring-2 ui-focus:ring-ring",
                done && "opacity-50",
              )}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  done || locked
                    ? "bg-muted text-muted-foreground"
                    : `${sponsor.colorClass} text-white`,
                  locked && "text-[10px]",
                )}
              >
                {done ? (
                  <Check className="size-4 stroke-[2.5]" aria-hidden />
                ) : locked ? (
                  "18+"
                ) : (
                  sponsor.short
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{mission.title}</p>
                <p className="truncate text-xs text-muted-foreground tabular-nums">
                  {loc?.name ?? mission.placeId} · {num(distM)} m
                </p>
              </div>

              <div className="shrink-0 text-right text-xs font-semibold tabular-nums">
                {done ? (
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Check className="size-3.5" aria-hidden />
                    +{num(mission.coins)} Beach, Coins!
                  </span>
                ) : locked ? (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                    18+
                  </span>
                ) : (
                  <span>+{num(mission.coins)} Beach, Coins!</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-separator pt-2.5">
        <span className="text-xs font-medium text-muted-foreground">Vârsta în demo</span>
        <Segmented
          options={AGE_OPTIONS}
          value={adult ? "18+" : "sub18"}
          onChange={(v) => onAdultChange(v === "18+")}
          label="Vârsta în demo"
          className="mx-0 px-0"
        />
      </div>
    </div>
  );
}

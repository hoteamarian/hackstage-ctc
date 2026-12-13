"use client";

import { useMemo } from "react";
import { Check, Gift } from "lucide-react";
import { getLocation } from "@/components/map/locations";
import { findPath } from "@/components/map/pathfinding";
import type { MapPoint } from "@/components/map/use-simulated-walk";
import type { MissionStatus } from "@/components/pass/pass-store";
import { Segmented } from "@/components/ui/segmented";
import { SPONSORS, type Mission } from "@/data/missions";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SponsorBadge } from "./SponsorBadge";

interface MissionListProps {
  missions: Mission[];
  statuses: Record<string, MissionStatus>;
  adult: boolean;
  from: MapPoint;
  onSelect: (id: string) => void;
  onFocusStand: (placeId: string) => void;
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
  onFocusStand,
  onAdultChange,
}: MissionListProps) {
  const { groups, availableCount, doneCount } = useMemo(() => {
    const mapped = missions.map((mission) => {
      const loc = getLocation(mission.placeId);
      const distM = loc ? Math.round(findPath(from, loc).lengthM) : 0;
      const done = statuses[mission.id] === "done";
      const locked = mission.adultOnly && !adult;
      const rank = done ? 2 : locked ? 1 : 0;
      return { mission, loc, distM, done, locked, rank };
    });

    const nextDone = mapped.filter((r) => r.done).length;
    const nextAvailable = mapped.filter((r) => !r.done && !r.locked).length;

    const grouped = SPONSORS.map((sponsor) => {
      const items = mapped
        .filter((r) => r.mission.sponsorId === sponsor.id)
        .sort((a, b) => a.rank - b.rank || a.distM - b.distM);
      const maxCoins = items.reduce((acc, r) => acc + r.mission.coins, 0);
      return { sponsor, items, maxCoins };
    }).filter((g) => g.items.length > 0);

    return { groups: grouped, availableCount: nextAvailable, doneCount: nextDone };
  }, [adult, from, missions, statuses]);

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <div>
        <h2 className="text-section">Misiuni</h2>
        <p className="text-small text-muted-foreground tabular-nums">
          {availableCount} disponibile și {doneCount} făcute
        </p>
      </div>

      <div className="flex max-h-[38dvh] flex-col gap-4 overflow-y-auto overscroll-contain pr-0.5 md:max-h-none md:overflow-visible">
        {groups.map(({ sponsor, items, maxCoins }) => (
          <section key={sponsor.id} className="flex flex-col gap-1">
            <div className="flex items-start gap-2.5 pb-1">
              <SponsorBadge sponsor={sponsor} size="md" className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <p className="truncate text-h3">{sponsor.name}</p>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                    până la {num(maxCoins)} Beach, Coins!
                  </span>
                </div>
                <p className="truncate text-xs text-muted-foreground">{sponsor.tagline}</p>
                {sponsor.standPlaceId && (
                  <button
                    type="button"
                    onClick={() => onFocusStand(sponsor.standPlaceId!)}
                    className="mt-0.5 inline-flex items-center text-xs font-semibold text-foreground underline underline-offset-2 transition-colors ui-hover:text-muted-foreground outline-none ui-focus:ring-2 ui-focus:ring-ring"
                  >
                    Vezi standul
                  </button>
                )}
              </div>
            </div>

            <div className="divide-y divide-separator border-t border-separator">
              {items.map(({ mission, loc, distM, done, locked }) => (
                <button
                  key={mission.id}
                  type="button"
                  onClick={() => onSelect(mission.id)}
                  className={cn(
                    "flex min-h-12 w-full items-center gap-3 py-2.5 text-left transition-colors ui-hover:bg-muted/60 outline-none ui-focus:ring-2 ui-focus:ring-ring",
                    done && "opacity-50",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{mission.title}</p>
                    <p className="truncate text-xs text-muted-foreground tabular-nums">
                      {loc?.name ?? mission.placeId} la {num(distM)} m de tine
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 text-right text-xs font-semibold tabular-nums">
                    {mission.voucher && (
                      <Gift className="size-3.5 shrink-0 text-foreground" aria-label="Include voucher" />
                    )}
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
                      <span className="rounded-full bg-primary px-2.5 py-0.5 text-black">
                        +{num(mission.coins)} Beach, Coins!
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-separator pt-2.5">
        <span className="text-xs font-medium text-muted-foreground">Vârstă</span>
        <Segmented
          options={AGE_OPTIONS}
          value={adult ? "18+" : "sub18"}
          onChange={(v) => onAdultChange(v === "18+")}
          label="Vârstă"
          className="mx-0 px-0"
        />
      </div>
    </div>
  );
}

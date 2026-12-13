"use client";

import { useMemo } from "react";
import { Check, Gift } from "lucide-react";
import { getLocation } from "@/components/map/locations";
import { findPath } from "@/components/map/pathfinding";
import type { MapPoint } from "@/components/map/use-simulated-walk";
import type { MissionStatus } from "@/components/pass/pass-store";
import { Segmented } from "@/components/ui/segmented";
import { sponsorOf, useCatalog } from "@/components/catalog/catalog-store";
import { minuteToTime, phaseOf } from "@/components/catalog/mission-schedule";
import type { Mission } from "@/data/missions";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SponsorBadge } from "./SponsorBadge";
import { fansLabel, type LiveInfo, type LoadState } from "./live-missions";

interface MissionListProps {
  missions: Mission[];
  liveMissions: Mission[];
  liveInfo: Record<string, LiveInfo>;
  loadStates: Record<string, LoadState>;
  statuses: Record<string, MissionStatus>;
  minute: number;
  adult: boolean;
  from: MapPoint;
  onSelect: (id: string) => void;
  onFocusStand: (placeId: string) => void;
  onAdultChange: (adult: boolean) => void;
}

const LOAD_DOT_CLASS: Record<LoadState, string> = {
  bonus: "bg-emerald-500",
  normal: "bg-amber-400",
  full: "bg-red-500",
};

function liveDotClass(loadPct: number | null): string | null {
  if (loadPct === null) return null;
  if (loadPct < 50) return "bg-emerald-500";
  if (loadPct < 85) return "bg-amber-400";
  return "bg-red-500";
}

const AGE_OPTIONS = [
  { value: "18+", label: "18+" },
  { value: "sub18", label: "sub 18" },
];

export function MissionList({
  missions,
  liveMissions,
  liveInfo,
  loadStates,
  statuses,
  minute,
  adult,
  from,
  onSelect,
  onFocusStand,
  onAdultChange,
}: MissionListProps) {
  const { sponsors } = useCatalog();

  const { liveItems, groups, upcomingItems, availableCount, doneCount } = useMemo(() => {
    const mappedLive = liveMissions.map((mission) => {
      const loc = getLocation(mission.placeId);
      const distM = loc ? Math.round(findPath(from, loc).lengthM) : 0;
      const done = statuses[mission.id] === "done";
      return { mission, loc, distM, done, info: liveInfo[mission.id] };
    });

    const mapped = missions.map((mission) => {
      const loc = getLocation(mission.placeId);
      const distM = loc ? Math.round(findPath(from, loc).lengthM) : 0;
      const done = statuses[mission.id] === "done";
      const locked = mission.adultOnly && !adult;
      const phase = phaseOf(mission, minute);
      const isUpcoming = phase === "upcoming";
      const loadState: LoadState = loadStates[mission.id] ?? "normal";
      const isFull = !done && !locked && loadState === "full";
      const isBonus = !done && !locked && loadState === "bonus";
      const displayCoins = isBonus ? mission.coins * 2 : mission.coins;
      const rank = done ? 3 : locked ? 2 : isFull ? 1 : 0;
      return {
        mission,
        loc,
        distM,
        done,
        locked,
        isUpcoming,
        loadState,
        isFull,
        isBonus,
        displayCoins,
        rank,
      };
    });

    const activeMapped = mapped.filter((r) => !r.isUpcoming);
    const upcomingItems = mapped
      .filter((r) => r.isUpcoming)
      .sort(
        (a, b) =>
          (a.mission.schedule?.from ?? 0) - (b.mission.schedule?.from ?? 0) ||
          a.distM - b.distM,
      );

    const nextDone =
      activeMapped.filter((r) => r.done).length +
      mappedLive.filter((r) => r.done).length;
    const nextAvailable =
      activeMapped.filter((r) => !r.done && !r.locked).length +
      mappedLive.filter((r) => !r.done).length;

    const grouped = sponsors.map((sponsor) => {
      const items = activeMapped
        .filter((r) => r.mission.sponsorId === sponsor.id)
        .sort((a, b) => a.rank - b.rank || a.distM - b.distM);
      const maxCoins = items.reduce((acc, r) => acc + r.displayCoins, 0);
      return { sponsor, items, maxCoins };
    }).filter((g) => g.items.length > 0);

    return {
      liveItems: mappedLive.filter((r) => !r.done),
      groups: grouped,
      upcomingItems,
      availableCount: nextAvailable,
      doneCount: nextDone,
    };
  }, [adult, from, liveInfo, liveMissions, loadStates, minute, missions, sponsors, statuses]);

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <div className="shrink-0">
        <h2 className="text-section">Misiuni</h2>
        <p className="text-small text-muted-foreground tabular-nums">
          {availableCount} disponibile și {doneCount} făcute. Recompensele sunt în Beach, Coins!
        </p>
      </div>

      <div className="flex min-h-0 max-h-[30dvh] flex-col gap-5 overflow-y-auto overscroll-contain pr-0.5 md:max-h-[calc(100dvh-22rem)]">
        {liveItems.length > 0 && (
          <section className="flex flex-col gap-1">
            <h3 className="text-h3 pb-1">Acum în festival</h3>
            <div className="divide-y divide-separator border-t border-separator">
              {liveItems.map(({ mission, loc, distM, info }) => {
                const dotClass = info ? liveDotClass(info.loadPct) : null;
                return (
                  <button
                    key={mission.id}
                    type="button"
                    onClick={() => onSelect(mission.id)}
                    className="flex min-h-12 w-full items-center gap-3 py-3 text-left transition-colors outline-none ui-hover:bg-muted/60 ui-focus:ring-2 ui-focus:ring-ring"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold">{mission.title}</p>
                      <div className="mt-1 flex min-w-0 items-center gap-1.5">
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-foreground">
                          <span
                            aria-hidden
                            className="size-1.5 animate-pulse rounded-full bg-primary motion-reduce:animate-none"
                          />
                          Live
                        </span>
                        {dotClass && (
                          <span
                            aria-hidden
                            className={cn("size-2 shrink-0 rounded-full", dotClass)}
                          />
                        )}
                        <p className="truncate text-xs text-muted-foreground tabular-nums">
                          {loc?.name ?? mission.placeId} la {num(distM)} m de tine
                          {mission.schedule ? `, până la ${minuteToTime(mission.schedule.to)}` : ""}
                        </p>
                      </div>
                      {info && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground tabular-nums">
                          {info.loadPct !== null
                            ? `Ocupare acum ${info.loadPct}%. ${fansLabel(info.accepted)}`
                            : fansLabel(info.accepted)}
                        </p>
                      )}
                      {info?.perk && (
                        <p className="truncate text-xs font-medium text-foreground">{info.perk}</p>
                      )}
                    </div>

                    <span
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold tabular-nums text-black"
                    >
                      <span
                        aria-hidden
                        className="size-2.5 rounded-full bg-brand-gold ring-1 ring-black/20"
                      />
                      +{num(mission.coins)}<span className="sr-only"> Beach, Coins!</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {groups.map(({ sponsor, items, maxCoins }) => (
          <section key={sponsor.id} className="flex flex-col gap-1 pt-1">
            <div className="flex items-start gap-2.5 pb-2">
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
                    className="mt-0.5 inline-flex items-center text-xs font-semibold text-foreground underline underline-offset-2 transition-colors outline-none ui-hover:text-muted-foreground ui-focus:ring-2 ui-focus:ring-ring"
                  >
                    Vezi standul
                  </button>
                )}
              </div>
            </div>

            <div className="divide-y divide-separator border-t border-separator">
              {items.map(({ mission, loc, distM, done, locked, loadState, isFull, isBonus, displayCoins }) => (
                <button
                  key={mission.id}
                  type="button"
                  onClick={() => onSelect(mission.id)}
                  className={cn(
                    "flex min-h-12 w-full items-center gap-3 py-3 text-left transition-colors outline-none ui-hover:bg-muted/60 ui-focus:ring-2 ui-focus:ring-ring",
                    done && "opacity-50",
                    isFull && "opacity-60",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold">{mission.title}</p>
                    <div className="mt-1 flex min-w-0 items-center gap-1.5">
                      {isBonus && (
                        <span className="shrink-0 rounded-full bg-brand-gold px-2 py-0.5 text-[11px] font-semibold text-black">
                          ×2 acum
                        </span>
                      )}
                      <span
                        aria-hidden
                        className={cn(
                          "size-2 shrink-0 rounded-full",
                          LOAD_DOT_CLASS[loadState],
                        )}
                      />
                      <p className="truncate text-xs text-muted-foreground tabular-nums">
                        {loc?.name ?? mission.placeId} la {num(distM)} m de tine
                        {mission.schedule ? `, până la ${minuteToTime(mission.schedule.to)}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 text-right text-xs font-semibold tabular-nums">
                    {mission.voucher && (
                      <Gift className="size-3.5 shrink-0 text-foreground" aria-label="Include voucher" />
                    )}
                    {done ? (
                      <span
                        className="inline-flex items-center gap-1 text-muted-foreground"
                      >
                        <Check className="size-3.5" aria-hidden />
                        <span
                          aria-hidden
                          className="size-2.5 rounded-full bg-brand-gold ring-1 ring-black/20"
                        />
                        +{num(mission.coins)}<span className="sr-only"> Beach, Coins!</span>
                      </span>
                    ) : locked ? (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                        18+
                      </span>
                    ) : isFull ? (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                        Plin acum
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold tabular-nums text-black"
                      >
                        <span
                          aria-hidden
                          className="size-2.5 rounded-full bg-brand-gold ring-1 ring-black/20"
                        />
                        +{num(displayCoins)}<span className="sr-only"> Beach, Coins!</span>
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}

        {upcomingItems.length > 0 && (
          <section className="flex flex-col gap-1 pt-1">
            <h3 className="pb-1 text-xs font-semibold text-muted-foreground">
              Mai târziu
            </h3>
            <div className="divide-y divide-separator border-t border-separator">
              {upcomingItems.map(({ mission, locked }) => (
                <button
                  key={mission.id}
                  type="button"
                  onClick={() => onSelect(mission.id)}
                  className="flex min-h-12 w-full items-center gap-3 py-3 text-left opacity-60 transition-colors outline-none ui-hover:bg-muted/60 ui-focus:ring-2 ui-focus:ring-ring"
                >
                  <SponsorBadge sponsor={sponsorOf(mission.sponsorId)} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold">{mission.title}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground tabular-nums">
                      Începe la {minuteToTime(mission.schedule?.from ?? 0)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 text-right text-xs font-semibold tabular-nums">
                    {mission.voucher && (
                      <Gift className="size-3.5 shrink-0 text-foreground" aria-label="Include voucher" />
                    )}
                    {locked ? (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                        18+
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold tabular-nums text-black">
                        <span
                          aria-hidden
                          className="size-2.5 rounded-full bg-brand-gold ring-1 ring-black/20"
                        />
                        +{num(mission.coins)}<span className="sr-only"> Beach, Coins!</span>
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="flex items-center gap-4 pt-1 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-emerald-500" />
            liber
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-amber-400" />
            ocupat
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-red-500" />
            plin
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-separator pt-2.5">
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

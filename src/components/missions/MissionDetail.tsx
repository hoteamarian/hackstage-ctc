"use client";

import { Check, Gift } from "lucide-react";
import { getLocation } from "@/components/map/locations";
import { findPath, pathWalkMinutes } from "@/components/map/pathfinding";
import type { MapPoint } from "@/components/map/use-simulated-walk";
import {
  completeMission,
  startMission,
  type MissionStatus,
} from "@/components/pass/pass-store";
import { Button } from "@/components/ui/button";
import { sponsorOf } from "@/components/catalog/catalog-store";
import { VALIDATION_LABEL, type Mission, type Sponsor } from "@/data/missions";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { MissionValidation } from "./MissionValidation";
import { SponsorBadge } from "./SponsorBadge";
import { clock, fansLabel, type LiveInfo, type LoadState } from "./live-missions";

interface MissionDetailProps {
  mission: Mission;
  loadState?: LoadState;
  liveInfo?: LiveInfo;
  from: MapPoint;
  walk: {
    walking: boolean;
    begin: () => void;
    stop: () => void;
  };
  distanceM: number;
  status: MissionStatus | "available" | "locked";
  onBack: () => void;
  onReward: (reward: {
    title: string;
    coins: number;
    sponsor: Sponsor | null;
    voucher: string | null;
  }) => void;
}

export function MissionDetail({
  mission,
  loadState = "normal",
  liveInfo,
  from,
  walk,
  distanceM,
  status,
  onBack,
  onReward,
}: MissionDetailProps) {
  const sponsor = sponsorOf(mission.sponsorId);
  const loc = getLocation(mission.placeId);
  const standLoc = sponsor.standPlaceId ? getLocation(sponsor.standPlaceId) : null;
  const standName = standLoc?.name ?? loc?.name ?? sponsor.name;
  const path = loc ? findPath(from, loc) : null;
  const distM = path ? Math.round(path.lengthM) : Math.round(distanceM);
  const minutes = path ? pathWalkMinutes(path.lengthM) : 1;

  const isLive = Boolean(liveInfo);
  const isBonus = !isLive && loadState === "bonus" && status !== "done" && status !== "locked";
  const isFull = !isLive && loadState === "full" && status !== "done" && status !== "locked";
  const displayCoins = isBonus ? mission.coins * 2 : mission.coins;
  const windowLabel = liveInfo ? `Până la ${clock(liveInfo.endsAt)}` : mission.window;

  return (
    <div className="flex max-h-[38dvh] flex-col gap-3 overflow-y-auto overscroll-contain pr-0.5 md:max-h-none md:overflow-visible">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-11 items-center self-start text-sm font-semibold text-muted-foreground transition-colors ui-hover:text-foreground outline-none ui-focus:ring-2 ui-focus:ring-ring"
      >
        ← Toate misiunile
      </button>

      <div
        className={cn(
          "flex items-center gap-3 rounded-lg p-3",
          sponsor.colorClass,
          sponsor.fgClass,
        )}
      >
        <SponsorBadge sponsor={sponsor} size="lg" className="ring-2 ring-white/60" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">Misiune oferită de {sponsor.name}</p>
          <p className="truncate text-xs opacity-85">{sponsor.tagline}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
        {isLive && (
          <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-foreground">
            <span
              aria-hidden
              className="size-1.5 animate-pulse rounded-full bg-primary motion-reduce:animate-none"
            />
            Live
          </span>
        )}
        <span className="rounded-full bg-surface px-2.5 py-0.5 text-foreground">
          {VALIDATION_LABEL[mission.validation]}
        </span>
        <span className="rounded-full bg-surface px-2.5 py-0.5 text-foreground">
          {windowLabel}
        </span>
      </div>

      <div>
        <h2 className="text-h3">{mission.title}</h2>
        <p className="mt-0.5 text-small text-muted-foreground tabular-nums">
          {loc?.name ?? mission.placeId} la {num(distM)} m de tine ({minutes} min pe jos)
        </p>
        <p className="mt-1.5 text-small text-muted-foreground">{mission.description}</p>
        {liveInfo && (
          <div className="mt-2 flex flex-col gap-0.5 rounded-lg bg-surface px-3 py-2 text-xs text-muted-foreground tabular-nums">
            <p className="font-semibold text-foreground">De ce acum</p>
            <p>Lansat de echipa festivalului la {clock(liveInfo.startedAt)}</p>
            {liveInfo.loadPct !== null && (
              <p>
                Ocupare acum la {loc?.name ?? mission.placeId}: {liveInfo.loadPct}%
              </p>
            )}
            <p>{fansLabel(liveInfo.accepted)}</p>
          </div>
        )}
        {liveInfo?.perk && (
          <p className="mt-1.5 text-xs font-semibold text-foreground">{liveInfo.perk}</p>
        )}
        <p className="mt-1.5 text-sm font-semibold tabular-nums">
          +{num(displayCoins)} Beach, Coins!
        </p>
        {isBonus && (
          <p className="mt-1.5 rounded-lg bg-sand px-3 py-2 text-xs font-semibold text-foreground">
            Standul e liniștit acum: primești dublu.
          </p>
        )}
        {isFull && (
          <p className="mt-1.5 rounded-lg bg-muted px-3 py-2 text-xs font-semibold text-muted-foreground">
            E plin acum. Revino când scade aglomerația.
          </p>
        )}
        {mission.voucher && (
          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
            <Gift className="size-4 shrink-0" aria-hidden />
            <span>
              Voucher: {mission.voucher} (ridici de la {standName})
            </span>
          </p>
        )}
      </div>

      {status === "locked" ? (
        <Button type="button" variant="secondary" disabled className="w-full">
          Disponibilă doar pentru 18+
        </Button>
      ) : status === "done" ? (
        <Button type="button" variant="secondary" disabled className="w-full">
          <Check className="size-4" aria-hidden />
          Făcută
        </Button>
      ) : status === "available" ? (
        <Button
          type="button"
          variant="default"
          className="w-full"
          disabled={isFull}
          onClick={() => startMission(mission.id, isLive ? mission : undefined)}
        >
          Pornește misiunea
        </Button>
      ) : (
        <div className="flex flex-col gap-3">
          {walk.walking ? (
            <Button type="button" variant="secondary" className="w-full" onClick={walk.stop}>
              Oprește
            </Button>
          ) : (
            <Button type="button" variant="outline" className="w-full" onClick={walk.begin}>
              Mergi spre {loc?.name ?? "loc"}
            </Button>
          )}

          <fieldset disabled={isFull} className="m-0 min-w-0 border-0 p-0 disabled:opacity-50">
            <MissionValidation
              validation={mission.validation}
              distanceM={distanceM}
              onDone={() => {
                if (isFull) return;
                const res = completeMission(
                  mission.id,
                  isLive
                    ? { mission }
                    : isBonus
                      ? { coins: displayCoins }
                      : undefined,
                );
                if (res.coins > 0) {
                  onReward({
                    title: mission.title,
                    coins: res.coins,
                    sponsor,
                    voucher: res.voucher,
                  });
                }
              }}
            />
          </fieldset>
        </div>
      )}
    </div>
  );
}

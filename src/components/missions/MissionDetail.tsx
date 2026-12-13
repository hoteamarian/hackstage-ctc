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
import { VALIDATION_LABEL, sponsorOf, type Mission, type Sponsor } from "@/data/missions";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { MissionValidation } from "./MissionValidation";
import { SponsorBadge } from "./SponsorBadge";

interface MissionDetailProps {
  mission: Mission;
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
        <span className="rounded-full bg-surface px-2.5 py-0.5 text-foreground">
          {VALIDATION_LABEL[mission.validation]}
        </span>
        <span className="rounded-full bg-surface px-2.5 py-0.5 text-foreground">
          {mission.window}
        </span>
      </div>

      <div>
        <h2 className="text-h3">{mission.title}</h2>
        <p className="mt-0.5 text-small text-muted-foreground tabular-nums">
          {loc?.name ?? mission.placeId} la {num(distM)} m de tine ({minutes} min pe jos)
        </p>
        <p className="mt-1.5 text-small text-muted-foreground">{mission.description}</p>
        <p className="mt-1.5 text-sm font-semibold tabular-nums">
          +{num(mission.coins)} Beach, Coins!
        </p>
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
          onClick={() => startMission(mission.id)}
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

          <MissionValidation
            validation={mission.validation}
            distanceM={distanceM}
            onDone={() => {
              const res = completeMission(mission.id);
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
        </div>
      )}
    </div>
  );
}

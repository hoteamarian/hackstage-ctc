"use client";

import type { ReactNode } from "react";
import { Gift } from "lucide-react";
import { VALIDATION_LABEL, type Mission, type Sponsor } from "@/data/missions";
import { getLocation } from "@/components/map/locations";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SponsorBadge } from "./SponsorBadge";

interface MissionCardProps {
  mission: Mission;
  sponsor: Sponsor;
  windowLabel: string;
  /** "la 120 m de tine (2 min pe jos)" la fan; null în previzualizare: apare doar numele locului. */
  distanceLabel: string | null;
  coins: number;
  isLive?: boolean;
  /** Banner-ul „18+” arătat în previzualizare când misiunea e doar pentru adulți. */
  showAdultBadge?: boolean;
  children?: ReactNode;
}

export function MissionCard({
  mission,
  sponsor,
  windowLabel,
  distanceLabel,
  coins,
  isLive = false,
  showAdultBadge = false,
  children,
}: MissionCardProps) {
  const loc = getLocation(mission.placeId);
  const placeName = loc?.name ?? mission.placeId;
  const standLoc = sponsor.standPlaceId ? getLocation(sponsor.standPlaceId) : null;
  const standName = standLoc?.name ?? placeName ?? sponsor.name;

  const hasTitle = mission.title.trim().length > 0;
  const hasDescription = mission.description.trim().length > 0;

  return (
    <div className="flex flex-col gap-3">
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
        {showAdultBadge && (
          <span className="rounded-full bg-surface px-2.5 py-0.5 text-foreground">
            18+
          </span>
        )}
      </div>

      <div>
        <h2 className={cn("text-h3", !hasTitle && "text-muted-foreground")}>
          {hasTitle ? mission.title : "Titlul misiunii"}
        </h2>
        <p className="mt-0.5 text-small text-muted-foreground tabular-nums">
          {distanceLabel ? `${placeName} ${distanceLabel}` : placeName}
        </p>
        <p className="mt-1.5 text-small text-muted-foreground">
          {hasDescription ? mission.description : "Descrierea apare aici."}
        </p>
        {children}
        <p className="mt-1.5 text-sm font-semibold tabular-nums">
          +{num(coins)} Beach, Coins!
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
    </div>
  );
}

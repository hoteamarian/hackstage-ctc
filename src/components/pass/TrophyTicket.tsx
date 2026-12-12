"use client";

import { Check, Lock } from "lucide-react";
import type { Festival } from "@/data/festivals";
import { dateRange } from "@/lib/format";
import { cn } from "@/lib/utils";

export type TrophyState = "earned" | "bought" | "locked";

interface TrophyTicketProps {
  festival: Festival;
  state: TrophyState;
  size?: "sm" | "lg";
}

export function TrophyTicket({ festival, state, size = "sm" }: TrophyTicketProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col rounded-lg",
        size === "lg" ? "w-[160px]" : "w-full",
        state === "earned" && "ring-2 ring-brand-gold",
      )}
    >
      <div className="relative overflow-hidden rounded-t-lg bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={festival.poster}
          alt={festival.name}
          className={cn(
            "aspect-[5/7] w-full object-cover",
            state === "locked" && "grayscale opacity-40",
          )}
        />

        {state === "earned" && (
          <span
            aria-label="Trofeu obținut"
            className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-brand-gold text-black shadow-sm"
          >
            <Check className="size-3 stroke-[3]" aria-hidden />
          </span>
        )}

        {state === "bought" && (
          <span className="absolute top-1.5 right-1.5 rounded-full bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background shadow-sm">
            Bilet
          </span>
        )}

        {state === "locked" && (
          <span
            aria-hidden
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-background/80 text-foreground">
              <Lock className="size-4" />
            </span>
          </span>
        )}
      </div>

      <div className="relative border-t border-dashed border-card-border bg-card">
        <span
          aria-hidden
          className="absolute -top-[5px] -left-[5px] size-2.5 rounded-full bg-background"
        />
        <span
          aria-hidden
          className="absolute -top-[5px] -right-[5px] size-2.5 rounded-full bg-background"
        />
      </div>

      <div className="rounded-b-lg border border-t-0 border-card-border bg-card px-2 py-1.5 text-left">
        <p className="line-clamp-1 text-xs font-semibold">{festival.name}</p>
        <p className="truncate text-[11px] text-muted-foreground">
          {dateRange(festival.startDate, festival.endDate)}
        </p>
      </div>
    </div>
  );
}

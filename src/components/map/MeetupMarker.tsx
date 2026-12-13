"use client";

import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface MeetupMarkerProps {
  x: number;
  y: number;
  time?: string;
  draft?: boolean;
}

export function MeetupMarker({ x, y, time, draft = false }: MeetupMarkerProps) {
  return (
    <div
      data-map-ui
      role="img"
      aria-label={time ? `Punct de întâlnire ${time}` : "Punct de întâlnire"}
      style={{ left: `${x}%`, top: `${y}%` }}
      className={cn(
        "absolute z-20 flex -translate-x-1/2 -translate-y-full flex-col items-center select-none",
        draft && "opacity-70",
      )}
    >
      {time && (
        <span className="mb-0.5 rounded-full bg-foreground px-2 py-0.5 text-xs font-semibold tabular-nums whitespace-nowrap text-background">
          {time}
        </span>
      )}
      <MapPin
        className="size-9 fill-primary text-primary-foreground drop-shadow-sm"
        aria-hidden
      />
    </div>
  );
}

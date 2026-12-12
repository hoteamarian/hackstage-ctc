"use client";

import { useId } from "react";

interface HuntZoneProps {
  zone: {
    x: number;
    y: number;
    rxPct: number;
    ryPct: number;
  };
  stepIndex: number;
}

export function HuntZone({ zone, stepIndex }: HuntZoneProps) {
  const maskId = useId();

  return (
    <>
      <svg
        className="pointer-events-none absolute inset-0 z-10 size-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width="100" height="100" fill="white" />
            <ellipse cx={zone.x} cy={zone.y} rx={zone.rxPct} ry={zone.ryPct} fill="black" />
          </mask>
        </defs>

        <rect
          x="0"
          y="0"
          width="100"
          height="100"
          fill="currentColor"
          opacity={0.35}
          mask={`url(#${maskId})`}
          className="text-foreground"
        />

        <ellipse
          cx={zone.x}
          cy={zone.y}
          rx={zone.rxPct}
          ry={zone.ryPct}
          fill="var(--primary)"
          fillOpacity={0.1}
          stroke="white"
          strokeWidth={2}
          strokeDasharray="6 6"
          vectorEffect="non-scaling-stroke"
          className="animate-pulse motion-reduce:animate-none"
        />
      </svg>

      <span
        style={{
          left: `${zone.x}%`,
          top: `${Math.max(4, zone.y - zone.ryPct)}%`,
        }}
        className="pointer-events-none absolute z-10 mb-1 -translate-x-1/2 -translate-y-full rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold whitespace-nowrap shadow-sm"
      >
        Pasul {stepIndex + 1}: e pe aici
      </span>
    </>
  );
}

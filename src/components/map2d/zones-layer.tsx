"use client";

import { useEffect, useState } from "react";
import { ZONES, type Zone, type ZoneId } from "@/data/zones";
import { FULL_ABOVE, heatColor } from "@/lib/heat";
import { cn } from "@/lib/utils";
import { useFestival } from "@/store/festival";

/**
 * The zones on the official map, colored by how full they are, above the heatmap. Goes inside Sebi's MapBase,
 * which places children in percent of the map crop. A click on a zone shows its name beside it; a click anywhere
 * else, on the same zone again, or Esc hides it.
 */
export function ZonesLayer() {
  const [open, setOpen] = useState<ZoneId | null>(null);

  useEffect(() => {
    if (open === null) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest("[data-zone-dot]")) setOpen(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <ul aria-label="Zonele pe hartă">
      {ZONES.map((z) => (
        <ZoneDot key={z.id} zone={z} open={open === z.id} onToggle={() => setOpen((o) => (o === z.id ? null : z.id))} />
      ))}
    </ul>
  );
}

/** Each kind's dot, in CSS px (the queue's minutes are placed around them: queue-layer.tsx). */
export const DOT_SIZE: Record<Zone["kind"], number> = { stage: 22, food: 18, experience: 16, entrance: 14, bar: 14, sponsor: 14 };
/** The area that takes the click, larger than the smaller dots (WCAG 2.2, target size). */
const HIT = 24;

function ZoneDot({ zone, open, onToggle }: { zone: Zone & { id: ZoneId }; open: boolean; onToggle: () => void }) {
  const load = useFestival((s) => s.zones[zone.id].load);
  const size = DOT_SIZE[zone.kind];
  // The state only when it asks for something: a full zone (docs/EDITORIAL-DASHBOARD.md, rule 18).
  const label = `${zone.name}: ocupare ${Math.round(load * 100)}%${load > FULL_ABOVE ? " (plină)" : ""}`;
  return (
    <li className={cn("absolute -translate-x-1/2 -translate-y-1/2", open && "z-10")} style={{ left: `${zone.x}%`, top: `${zone.y}%` }}>
      <button
        type="button"
        data-zone-dot
        aria-label={label}
        aria-pressed={open}
        title={label}
        onClick={onToggle}
        className="relative flex cursor-pointer items-center justify-center rounded-full outline-none ui-focus:ring-2 ui-focus:ring-ring"
        style={{ width: Math.max(size, HIT), height: Math.max(size, HIT) }}
      >
        <span
          aria-hidden
          className={cn(
            "block rounded-full border-2 border-white transition-colors duration-300",
            open ? "ring-2 ring-foreground" : "ring-1 ring-black/40",
          )}
          style={{ width: size, height: size, background: heatColor(load) }}
        />
        {open && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 rounded-full bg-foreground px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-background"
          >
            {zone.name}
          </span>
        )}
      </button>
    </li>
  );
}

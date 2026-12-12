"use client";

import { useSyncExternalStore } from "react";
import { Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MAP_WIDTH_M } from "@/data/map";
import { ZONES, type Zone, type ZoneId } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { heatColor, loadLevel } from "@/lib/heat";
import { cn } from "@/lib/utils";
import { zoneRadiusM } from "@/sim/geometry";
import { useFestival, type ZoneState } from "@/store/festival";

/**
 * "Aglomerație" on the fan's map (docs/PLAN.md, "Ecranele fanului"): each zone in the color of how full it is and,
 * where a camera counts the queue, the minutes of waiting. What NIBIRU knows, never the heatmap of people.
 * The entrances are left out: the fan comes in once.
 */
const SHOWN = ZONES.filter((z) => z.kind !== "entrance") as (Zone & { id: ZoneId })[];

const STORAGE_KEY = "nibiru:crowd";
const listeners = new Set<() => void>();
/** Where storage is blocked (a private window), the choice lives for this visit only. */
let inMemory = false;

function readVisible(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return inMemory;
  }
}

function subscribeVisible(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Whether the fan wants the crowd on the map; remembered on this device. Off until the fan turns it on. */
export function useCrowdVisible(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribeVisible, readVisible, () => false);
  const set = (next: boolean) => {
    inMemory = next;
    try {
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {}
    for (const l of listeners) l();
  };
  return [on, set];
}

export function CrowdToggle({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  const minute = useFestival((s) => s.minute);
  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        aria-pressed={on}
        onClick={() => onChange(!on)}
        className={cn(on && "border-foreground bg-foreground text-background ui-hover:bg-foreground/90")}
      >
        <Layers className="size-4" aria-hidden />
        Aglomerație
      </Button>
      {on && (
        <p className="flex items-center gap-2.5 rounded-full bg-background/95 px-3 py-1.5 text-xs font-medium shadow-sm ring-1 ring-black/10">
          <span className="tabular-nums text-muted-foreground">{festivalClock(minute)}</span>
          {[
            { label: "Goală", load: 0.15 },
            { label: "Normală", load: 0.6 },
            { label: "Plină", load: 0.95 },
          ].map((l) => (
            <span key={l.label} className="flex items-center gap-1">
              <span className="size-2.5 rounded-full ring-1 ring-black/15" style={{ background: heatColor(l.load) }} aria-hidden />
              {l.label}
            </span>
          ))}
        </p>
      )}
    </>
  );
}

/** The layer itself, under the pins: a disc in the zone's color, the queue's minutes under the pin. */
export function CrowdLayer() {
  const zones = useFestival((s) => s.zones);
  return (
    <>
      {SHOWN.map((z) => (
        <CrowdSpot key={z.id} zone={z} state={zones[z.id]} />
      ))}
    </>
  );
}

function CrowdSpot({ zone, state }: { zone: Zone & { id: ZoneId }; state: ZoneState }) {
  // The zone's own size on the map, but never smaller than the pin it sits under.
  const diameterPct = ((zoneRadiusM(zone.capacity) * 2.5) / MAP_WIDTH_M) * 100;
  const color = heatColor(state.load);
  const wait = state.waitMin;
  const label = `${zone.name}: ${loadLevel(state.load)}${wait !== null ? `, ${wait < 1 ? "fără coadă" : `${Math.round(wait)} min de coadă`}` : ""}`;
  return (
    <div role="img" aria-label={label} className="pointer-events-none absolute" style={{ left: `${zone.x}%`, top: `${zone.y}%` }}>
      <span
        aria-hidden
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white/70 transition-colors duration-500"
        style={{ width: `max(2.75rem, ${diameterPct}%)`, aspectRatio: "1", background: color, opacity: 0.55 }}
      />
      {wait !== null && (
        <span
          aria-hidden
          className="absolute z-10 mt-1.5 flex -translate-x-1/2 items-center gap-1 rounded-full bg-background px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap tabular-nums shadow-sm ring-1 ring-black/10"
        >
          <span className="size-2 rounded-full" style={{ background: color }} />
          {wait < 1 ? "fără coadă" : `${Math.round(wait)} min`}
        </span>
      )}
    </div>
  );
}

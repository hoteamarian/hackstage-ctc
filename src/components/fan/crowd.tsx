"use client";

import { useMemo, useSyncExternalStore } from "react";
import { Layers } from "lucide-react";
import type { PinTone } from "@/components/map/PinMarker";
import { Button } from "@/components/ui/button";
import { MAP_CATALOG } from "@/data/map-catalog";
import { MAP_WIDTH_M } from "@/data/map";
import { ZONES } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { heatColor, loadLevel, readableOn } from "@/lib/heat";
import { cn } from "@/lib/utils";
import { zoneRadiusM } from "@/sim/geometry";
import { useFestival, type ZoneState } from "@/store/festival";

/**
 * "Aglomerație" on the fan's map (docs/PLAN.md, "Ecranele fanului"): a second way to see the same map. Off, it is
 * Sebi's map as it is (friends and places); on, the places' pins take the color of how full each is, and tapping one
 * tells its queue. Nothing is added on the map. What NIBIRU knows, never the heatmap of people.
 */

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

/**
 * The pins as the crowd shows them: each simulated zone in the color of how full it is, with its queue (or how full
 * it is) in its label; the other points (toilets, help desk) muted, since nothing is known of their crowd.
 */
export function useCrowdPins(on: boolean): Record<string, { tone: PinTone; note?: string }> | undefined {
  const zones = useFestival((s) => s.zones);
  return useMemo(() => {
    if (!on) return undefined;
    const pins: Record<string, { tone: PinTone; note?: string }> = {};
    for (const item of MAP_CATALOG) {
      const z = (zones as Record<string, ZoneState | undefined>)[item.id];
      if (!z) {
        pins[item.id] = { tone: "muted" };
        continue;
      }
      const background = heatColor(z.load);
      pins[item.id] = { tone: { background, color: readableOn(background) }, note: noteFor(z) };
    }
    return pins;
  }, [on, zones]);
}

/**
 * The crowd's glow under the pins, as on the organizer's map: each zone a soft patch in its color, larger than its pin
 * and stronger the fuller it is, so a full place reads at a glance on the washed-out map. No marks of its own: the
 * numbers stay in the pins' labels.
 */
export function CrowdGlow() {
  const zones = useFestival((s) => s.zones);
  return (
    <>
      {ZONES.map((z) => {
        const load = zones[z.id].load;
        const color = heatColor(load);
        const diameterPct = ((zoneRadiusM(z.capacity) * 4) / MAP_WIDTH_M) * 100;
        return (
          <span
            key={z.id}
            aria-hidden
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-[background,opacity] duration-500"
            style={{
              left: `${z.x}%`,
              top: `${z.y}%`,
              width: `max(5.5rem, ${diameterPct}%)`,
              aspectRatio: "1",
              background: `radial-gradient(circle, ${color} 0%, ${color}b3 30%, ${color}00 70%)`,
              opacity: 0.35 + 0.55 * Math.min(1, load),
            }}
          />
        );
      })}
    </>
  );
}

function noteFor(z: ZoneState): string {
  if (z.waitMin === null) return loadLevel(z.load);
  return z.waitMin < 1 ? "fără coadă" : `${Math.round(z.waitMin)} min la coadă`;
}

"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Hourglass, Layers, Users } from "lucide-react";
import { getLocation } from "@/components/map/locations";
import type { PinShown, PinTone } from "@/components/map/PinMarker";
import { Button } from "@/components/ui/button";
import { MAP_CATALOG } from "@/data/map-catalog";
import { MAP_WIDTH_M } from "@/data/map";
import { hasQueueSensor, ZONES, type ZoneId } from "@/data/zones";
import { crowdView, type CrowdPin, type CrowdView } from "@/lib/crowd";
import { chipWidth, pillWidth, placeChips, type LaidPin } from "@/lib/crowd-layout";
import { festivalClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import { zoneRadiusM } from "@/sim/geometry";
import { useFestival } from "@/store/festival";

/**
 * "Aglomerație" on the fan's map (docs/AGLOMERATIE.md): a second way to see the same map. Off, it is Sebi's map as it
 * is (friends and places); on, the map loses its details and only the places with something to say stay: the bars and
 * Food Corner with their queue on the pin, and a zone while it is crowded, in red. Red only over a threshold, the same
 * as the organizer's. What NIBIRU knows of each place, never the heatmap of people.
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

/**
 * In the row of map controls at the top left: an icon on a phone, as the others there, with its name from a tablet
 * up. While on, the time of the last summary shows under it.
 */
export function CrowdToggle({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  const minute = useFestival((s) => s.minute);
  return (
    <span className="relative flex">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        aria-label="Aglomerație"
        aria-pressed={on}
        onClick={() => onChange(!on)}
        className={cn("size-11 px-0 md:h-9 md:w-auto md:px-4", on && "border-foreground bg-foreground text-background ui-hover:bg-foreground/90")}
      >
        <Layers className="size-4" aria-hidden />
        <span className="hidden md:inline">Aglomerație</span>
      </Button>
      {on && (
        <p className="absolute top-full left-0 mt-2 rounded-full bg-background/95 px-3 py-1.5 text-xs font-medium whitespace-nowrap tabular-nums shadow-sm ring-1 ring-black/10">
          Actualizat la {festivalClock(minute)}
        </p>
      )}
    </span>
  );
}

/**
 * What the map shows of each place, from the summaries the app receives. The memory from one summary to the next
 * (how long a zone has been crowded or not) lives here, so the pins do not flicker around a threshold.
 */
export function useCrowdView(): CrowdView {
  const zones = useFestival((s) => s.zones);
  const minute = useFestival((s) => s.minute);
  const [last, setLast] = useState(() => ({ zones, view: crowdView(null, zones, minute) }));
  if (last.zones !== zones) {
    const next = { zones, view: crowdView(last.view.memory, zones, minute) };
    setLast(next);
    return next.view;
  }
  return last.view;
}

const CALM: PinTone = { background: "var(--background)", color: "var(--foreground)" };
const ALARM: PinTone = { background: "var(--danger)", color: "var(--danger-foreground)" };

/**
 * The side of its pin a queue's minutes try first: right, unless another place that can show is close on the right
 * and there is more room on the left (Berăria, with Bar Intrare just right of it). Two pins are on the same row under
 * SAME_ROW (% of the map's height) and a chip needs CHIP_ROOM (% of its width): a pin's height and a chip's width
 * with the festival grounds filling a laptop's screen, with a margin for a smaller map. The map's real size decides
 * in the end (placeChips).
 */
const SAME_ROW = 5;
const CHIP_ROOM = 10;
const CHIP_SIDE = Object.fromEntries(
  ZONES.filter(hasQueueSensor).map((z) => {
    const row = ZONES.filter((o) => o.id !== z.id && Math.abs(o.y - z.y) < SAME_ROW);
    const right = Math.min(Infinity, ...row.filter((o) => o.x > z.x).map((o) => o.x - z.x));
    const left = Math.min(Infinity, ...row.filter((o) => o.x <= z.x).map((o) => z.x - o.x));
    return [z.id, right < CHIP_ROOM && left > right ? "left" : "right"];
  }),
) as Partial<Record<ZoneId, "left" | "right">>;

/** Over its threshold: a queue of at least 15 min, or a crowded zone. */
const alarming = (pin: CrowdPin | undefined) => pin !== undefined && (pin.kind === "crowded" || pin.long);

/**
 * The pins as "Aglomerație" shows them: the queue's minutes beside the pin, red from 15 min; a crowded zone in red;
 * the rest hidden. `mapWidthPx` is the map's drawn width (it changes with the zoom), to put each queue's minutes
 * where they fit, or leave them out until the fan zooms in.
 */
export function useCrowdPins(view: CrowdView, mapWidthPx: number) {
  const shown = useMemo(() => {
    const laid: (LaidPin & { minutes: number })[] = [];
    for (const item of MAP_CATALOG) {
      const pin = (view.pins as Record<string, CrowdPin | undefined>)[item.id];
      const at = getLocation(item.id);
      if (!pin || !at) continue;
      const minutes = pin.kind === "queue" ? pin.minutes : Number.MAX_SAFE_INTEGER;
      const chip = pin.kind === "queue" ? { width: chipWidth(`${pin.minutes} min`), prefer: CHIP_SIDE[item.id as ZoneId] ?? "right" } : undefined;
      laid.push({ id: item.id, x: at.x, y: at.y, width: pillWidth(item.label, pin.kind === "crowded"), chip, minutes });
    }
    // The shortest queues first: they say where to go, and a long queue stays red without its minutes.
    return laid.sort((a, b) => a.minutes - b.minutes);
  }, [view]);
  const sides = useMemo(() => placeChips(shown, mapWidthPx), [shown, mapWidthPx]);

  return useMemo(() => {
    const pins: Record<string, PinShown> = {};
    for (const item of MAP_CATALOG) {
      const pin = (view.pins as Record<string, CrowdPin | undefined>)[item.id];
      const side = sides[item.id];
      if (!pin) {
        pins[item.id] = { hidden: true };
      } else if (pin.kind === "queue") {
        const chip = (
          <span
            className={cn(
              "inline-flex h-6 items-center gap-0.5 rounded-full px-1.5 text-xs font-semibold whitespace-nowrap tabular-nums",
              pin.long ? "bg-danger text-danger-foreground" : "bg-background text-foreground ring-1 ring-black/15",
            )}
          >
            <Hourglass className="size-3" aria-hidden />
            {pin.minutes} min
          </span>
        );
        pins[item.id] = {
          tone: pin.long ? ALARM : CALM,
          label: `Coadă la ${item.name}: ${pin.minutes} min`,
          raised: pin.long,
          aside: side ? { side, node: chip } : undefined,
        };
      } else {
        pins[item.id] = {
          tone: ALARM,
          label: `Aglomerație la ${item.name}`,
          raised: true,
          badge: <Users className="size-3.5" aria-hidden />,
        };
      }
    }
    return pins;
  }, [view, sides]);
}

/**
 * Reports the map's drawn width, which changes with the zoom; rounded to 25 px so a zoom's animation does not
 * re-place the minutes at every frame. Drawn over the whole map, under the pins, without taking taps.
 */
export function MapWidthProbe({ onWidth }: { onWidth: (px: number) => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => onWidth(Math.round(entry.contentRect.width / 25) * 25));
    observer.observe(el);
    return () => observer.disconnect();
  }, [onWidth]);
  return <span ref={ref} aria-hidden className="pointer-events-none absolute inset-0" />;
}

/**
 * A red glow under each place over its threshold, larger than its pin, so it reads at a glance on the whole map.
 * One red, the same everywhere; nothing under the others. No marks of its own: the minutes stay on the pins.
 */
export function CrowdGlow({ view }: { view: CrowdView }) {
  return (
    <>
      {ZONES.filter((z) => alarming(view.pins[z.id])).map((z) => {
        const diameterPct = ((zoneRadiusM(z.capacity) * 4) / MAP_WIDTH_M) * 100;
        return (
          <span
            key={z.id}
            aria-hidden
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-500 starting:opacity-0"
            style={{
              left: `${z.x}%`,
              top: `${z.y}%`,
              width: `max(5.5rem, ${diameterPct}%)`,
              aspectRatio: "1",
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--danger) 45%, transparent) 0%, color-mix(in srgb, var(--danger) 25%, transparent) 35%, transparent 70%)",
            }}
          />
        );
      })}
    </>
  );
}

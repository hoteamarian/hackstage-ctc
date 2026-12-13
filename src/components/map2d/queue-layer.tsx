"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { MapWidthProbe } from "@/components/fan/crowd";
import { hasQueueSensor, ZONES, type ZoneId } from "@/data/zones";
import { badgeWidth, BADGE_GAP, placeBadges, type Around, type LaidDot } from "@/lib/crowd-layout";
import { heatColor, LONG_QUEUE_MIN } from "@/lib/heat";
import { cn } from "@/lib/utils";
import { useFestival } from "@/store/festival";
import { pontOrigin } from "./interventions-layer";
import { DOT_SIZE } from "./zones-layer";

type Tone = "long" | "free" | "calm";

interface Badge {
  id: ZoneId;
  minutes: number;
  tone: Tone;
}

/**
 * The queue's minutes beside every place that has a camera (the bars, Food Corner, Terasa Arena), from what the
 * organizer sees: red from LONG_QUEUE_MIN, green at the places the running pont sends people to (with the wait it
 * states, also at a stand without a camera, Kosmo Cola), plain otherwise. Above the heatmap, which shows the crowd,
 * not the queues. Each on the side of its dot with room at the map's size (placeBadges): the pont's places first,
 * then the longest queues; one with no room left is left out. Hidden from screen readers: the zones' table says it.
 */
export function QueueLayer() {
  const zones = useFestival((s) => s.zones);
  const interventions = useFestival((s) => s.interventions);
  const [mapWidth, setMapWidth] = useState(0);

  const badges = useMemo(() => {
    const pont = interventions.find((i) => i.status === "active" && i.kind === "pont");
    const sendsTo = new Map(pont?.destinations.map((d) => [d.to, d.waitMin]) ?? []);
    const origin = pont ? pontOrigin(pont, zones) : null;
    const out: Badge[] = [];
    for (const z of ZONES) {
      const id = z.id as ZoneId;
      const sent = sendsTo.get(id);
      const wait = sent ?? (hasQueueSensor(z) ? zones[id].waitMin : null);
      if (wait === null) continue;
      out.push({ id, minutes: Math.round(wait), tone: sent !== undefined ? "free" : wait >= LONG_QUEUE_MIN ? "long" : "calm" });
    }
    // The pont's places first (where it starts, where it sends people), then the longest queues: they matter most.
    const rank = (b: Badge) => (b.id === origin ? 0 : b.tone === "free" ? 1 : 2);
    return out.sort((a, b) => rank(a) - rank(b) || b.minutes - a.minutes || a.id.localeCompare(b.id));
  }, [zones, interventions]);

  const sides = useMemo(() => {
    const withBadge = new Map(badges.map((b) => [b.id, b]));
    const dots: LaidDot[] = [
      ...badges.map((b) => ({ ...dotOf(b.id), badge: { width: badgeWidth(`${b.minutes} min`) } })),
      ...ZONES.filter((z) => !withBadge.has(z.id as ZoneId)).map((z) => dotOf(z.id as ZoneId)),
    ];
    return placeBadges(dots, mapWidth);
  }, [badges, mapWidth]);

  return (
    <>
      <MapWidthProbe onWidth={setMapWidth} />
      <ul aria-hidden className="pointer-events-none">
        {badges.map((b) => {
          const side = sides[b.id];
          if (!side) return null;
          const z = ZONES.find((x) => x.id === b.id)!;
          return (
            <li
              key={b.id}
              className={cn(
                "absolute flex h-[18px] items-center rounded-full px-1.5 text-[11px] leading-none font-semibold whitespace-nowrap tabular-nums shadow-sm",
                b.tone === "long" && "text-white",
                b.tone === "free" && "bg-background text-success-text ring-1 ring-success-text/40",
                b.tone === "calm" && "bg-background text-foreground ring-1 ring-black/15",
              )}
              style={{ left: `${z.x}%`, top: `${z.y}%`, ...placed(side, DOT_SIZE[z.kind]), ...(b.tone === "long" ? { background: heatColor(0.95) } : {}) }}
            >
              {b.minutes} min
            </li>
          );
        })}
      </ul>
    </>
  );
}

function dotOf(id: ZoneId): LaidDot {
  const z = ZONES.find((x) => x.id === id)!;
  return { id, x: z.x, y: z.y, size: DOT_SIZE[z.kind] };
}

/** The badge's offset from its dot's center, on the side placeBadges chose. */
function placed(side: Around, dot: number): CSSProperties {
  const r = dot / 2 + BADGE_GAP;
  switch (side) {
    case "right":
      return { transform: `translate(${r}px, -50%)` };
    case "left":
      return { transform: `translate(calc(-100% - ${r}px), -50%)` };
    case "below":
      return { transform: `translate(-50%, ${r}px)` };
    case "above":
      return { transform: `translate(-50%, calc(-100% - ${r}px))` };
  }
}

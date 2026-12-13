"use client";

import { ZONE_BY_ID, type ZoneId } from "@/data/zones";
import { MAP_HEIGHT_M, MAP_WIDTH_M } from "@/data/map";
import { useFestival, type Intervention, type ZoneState } from "@/store/festival";
import { useMapFocus } from "@/store/map-focus";

/**
 * The active ponts and quests on the map, in meters (the map's scale is the same both ways), kept quiet so the
 * heatmap stays the strongest thing on it: a pont as thin arrows from the longest queue by the Arena now to its places
 * (their minutes beside them: queue-layer.tsx); a quest as one thin ring on the sponsor's stand. Strokes keep the same
 * width in pixels at any map size. The intervention the organizer points at in "Intervenții active" is drawn stronger
 * and the others fade (src/store/map-focus.ts). Drawn in the text color: the page's one accent stays on its action.
 */
export function InterventionsLayer() {
  const interventions = useFestival((s) => s.interventions);
  const zones = useFestival((s) => s.zones);
  const focused = useMapFocus((s) => s.focused);
  const active = interventions.filter((i) => i.status === "active");
  if (active.length === 0) return null;
  // A card that went away while pointed at (its intervention ended) leaves no stale focus behind.
  const lit = active.some((i) => i.id === focused) ? focused : null;
  // The one pointed at is drawn last, over the others.
  const ordered = [...active].sort((a, b) => Number(a.id === lit) - Number(b.id === lit));
  return (
    <svg viewBox={`0 0 ${MAP_WIDTH_M} ${MAP_HEIGHT_M}`} className="pointer-events-none absolute inset-0 size-full" aria-hidden>
      <defs>
        <marker
          id="pont-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerUnits="userSpaceOnUse"
          markerWidth={ARROW_M}
          markerHeight={ARROW_M}
          orient="auto-start-reverse"
        >
          <path d="M0,1 L10,5 L0,9 z" className="fill-foreground" />
        </marker>
      </defs>
      {ordered.map((i) => (
        <Shape key={i.id} intervention={i} zones={zones} tone={lit === null ? "rest" : lit === i.id ? "lit" : "faded"} />
      ))}
    </svg>
  );
}

type Tone = "rest" | "lit" | "faded";

/** Opacity and stroke width in screen pixels, at rest, pointed at, and while another one is pointed at. */
const TONE: Record<Tone, { opacity: number; width: number }> = {
  rest: { opacity: 0.55, width: 1.5 },
  lit: { opacity: 1, width: 2.5 },
  faded: { opacity: 0.2, width: 1.5 },
};

/** Sizes in meters, against zone dots about 7–11 m across on the organizer's map. */
const ARROW_M = 8;
const QUEST_RING_M = 14;
/** Meters left between a line's ends and the zones' centers, so the arrow is not hidden under the target's dot. */
const GAP_M = 14;

const at = (id: NonNullable<Intervention["from"]>) => ({ x: (ZONE_BY_ID[id].x / 100) * MAP_WIDTH_M, y: (ZONE_BY_ID[id].y / 100) * MAP_HEIGHT_M });

/**
 * Where a pont's arrows start: of the places by the Arena whose queues it reaches, the one with the longest queue now,
 * as the organizer sees it (it may change while the pont runs). Its `from` when no camera has a figure.
 */
export function pontOrigin(i: Intervention, zones: Record<ZoneId, ZoneState>): ZoneId | null {
  let best: ZoneId | null = null;
  for (const s of i.sources) {
    const w = zones[s].waitMin;
    if (w !== null && (best === null || w > (zones[best].waitMin ?? 0))) best = s;
  }
  return best ?? i.from;
}

function Shape({ intervention: i, zones, tone }: { intervention: Intervention; zones: Record<ZoneId, ZoneState>; tone: Tone }) {
  const { opacity, width } = TONE[tone];
  const stroke = { strokeWidth: width, vectorEffect: "non-scaling-stroke" } as const;
  const group = { opacity, className: "transition-opacity duration-150" };

  const origin = i.kind === "pont" ? pontOrigin(i, zones) : null;
  if (i.kind === "pont" && origin && i.to) {
    const a = at(origin);
    // One arrow to each of the pont's destinations (a pont may send people to several places at once).
    const targets = i.destinations.length > 0 ? i.destinations.map((d) => d.to) : [i.to];
    return (
      <g {...group}>
        {targets.map((id) => {
          const b = at(id);
          const length = Math.hypot(b.x - a.x, b.y - a.y);
          const gap = Math.min(GAP_M, length / 3) / length;
          return (
            <line
              key={id}
              x1={a.x + (b.x - a.x) * gap}
              y1={a.y + (b.y - a.y) * gap}
              x2={b.x - (b.x - a.x) * gap}
              y2={b.y - (b.y - a.y) * gap}
              className="stroke-foreground"
              strokeLinecap="round"
              markerEnd="url(#pont-arrow)"
              style={stroke}
            />
          );
        })}
      </g>
    );
  }
  if (i.kind === "quest" && i.to) {
    const c = at(i.to);
    return (
      <g {...group}>
        <circle cx={c.x} cy={c.y} r={QUEST_RING_M} className="fill-foreground stroke-foreground" fillOpacity={tone === "lit" ? 0.08 : 0} style={stroke} />
      </g>
    );
  }
  return null;
}

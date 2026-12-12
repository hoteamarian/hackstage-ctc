"use client";

import { ZONE_BY_ID } from "@/data/zones";
import { MAP_HEIGHT_M, MAP_WIDTH_M } from "@/data/map";
import { useFestival, type Intervention } from "@/store/festival";

/**
 * The active ponts and quests on the map, in meters (the map's scale is the same both ways): a pont as a line from
 * the crowded zone to its destination; a quest as a target on its stage or stand; "the queue drops" as a dashed ring
 * on its zone. Drawn in the foreground color: the page's one accent stays on its main action.
 */
export function InterventionsLayer() {
  const interventions = useFestival((s) => s.interventions);
  const active = interventions.filter((i) => i.status === "active");
  if (active.length === 0) return null;
  return (
    <svg viewBox={`0 0 ${MAP_WIDTH_M} ${MAP_HEIGHT_M}`} className="pointer-events-none absolute inset-0 size-full" aria-hidden>
      <defs>
        <marker id="pont-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-foreground" />
        </marker>
      </defs>
      {active.map((i) => (
        <Shape key={i.id} intervention={i} />
      ))}
    </svg>
  );
}

/** Meters left between a line's ends and the zones' dots. */
const GAP_M = 16;

const at = (id: NonNullable<Intervention["from"]>) => ({ x: (ZONE_BY_ID[id].x / 100) * MAP_WIDTH_M, y: (ZONE_BY_ID[id].y / 100) * MAP_HEIGHT_M });

function Shape({ intervention: i }: { intervention: Intervention }) {
  if (i.kind === "pont" && i.from && i.to) {
    const a = at(i.from);
    const b = at(i.to);
    // From the edge of one zone's dot to the edge of the other's, so the arrow is not hidden under the target.
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const gap = Math.min(GAP_M, length / 3) / length;
    return (
      <line
        x1={a.x + (b.x - a.x) * gap}
        y1={a.y + (b.y - a.y) * gap}
        x2={b.x - (b.x - a.x) * gap}
        y2={b.y - (b.y - a.y) * gap}
        className="stroke-foreground"
        strokeWidth={3}
        strokeLinecap="round"
        markerEnd="url(#pont-arrow)"
      />
    );
  }
  if (i.kind === "quest" && i.to) {
    const c = at(i.to);
    return (
      <g className="fill-none stroke-foreground">
        <circle cx={c.x} cy={c.y} r={20} strokeWidth={3} />
        <circle cx={c.x} cy={c.y} r={34} strokeWidth={2} />
      </g>
    );
  }
  if (i.from) {
    const c = at(i.from);
    return <circle cx={c.x} cy={c.y} r={24} className="fill-none stroke-foreground" strokeWidth={3} strokeDasharray="6 5" />;
  }
  return null;
}

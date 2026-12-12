"use client";

import { ZONES, type Zone, type ZoneId } from "@/data/zones";
import { FULL_ABOVE, heatColor } from "@/lib/heat";
import { useFestival } from "@/store/festival";

/**
 * The zones on the official map, colored by how full they are, above the heatmap. Goes inside Sebi's MapBase,
 * which places children in percent of the map crop.
 */
export function ZonesLayer() {
  return (
    <ul aria-label="Zonele pe hartă">
      {ZONES.map((z) => (
        <ZoneDot key={z.id} zone={z} />
      ))}
    </ul>
  );
}

const SIZE: Record<Zone["kind"], number> = { stage: 22, food: 18, experience: 16, entrance: 14, bar: 14, sponsor: 14 };

function ZoneDot({ zone }: { zone: Zone & { id: ZoneId } }) {
  const load = useFestival((s) => s.zones[zone.id].load);
  const size = SIZE[zone.kind];
  // The state only when it asks for something: a full zone (docs/EDITORIAL-DASHBOARD.md, rule 18).
  const label = `${zone.name}: ocupare ${Math.round(load * 100)}%${load > FULL_ABOVE ? " (plină)" : ""}`;
  return (
    <li className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${zone.x}%`, top: `${zone.y}%` }}>
      <span aria-hidden title={label} className="block rounded-full border-2 border-white ring-1 ring-black/40 transition-colors duration-300" style={{ width: size, height: size, background: heatColor(load) }} />
      <span className="sr-only">{label}</span>
    </li>
  );
}

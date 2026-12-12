"use client";

import { ZONES, type Zone, type ZoneId } from "@/data/zones";
import { heatColor, loadLevel } from "@/lib/heat";
import { useFestival } from "@/store/festival";

/**
 * The zones on the official map, colored by how full they are. Goes inside Sebi's MapBase, which places
 * children in percent of the map crop. The heatmap canvas joins this layer in phase 1.
 */
export function ZonesLayer() {
  return (
    <>
      {/* The official map is busy and pink: a white wash keeps it as a backdrop, so the zone colors read first. */}
      <div className="absolute inset-0 bg-background/60" aria-hidden />
      <ul aria-label="Zonele pe hartă">
        {ZONES.map((z) => (
          <ZoneDot key={z.id} zone={z} />
        ))}
      </ul>
    </>
  );
}

const SIZE: Record<Zone["kind"], number> = { stage: 40, food: 30, experience: 26, entrance: 22, bar: 20, sponsor: 20 };

function ZoneDot({ zone }: { zone: Zone & { id: ZoneId } }) {
  const load = useFestival((s) => s.zones[zone.id].load);
  const size = SIZE[zone.kind];
  const label = `${zone.name}: ${Math.round(load * 100)}%, ${loadLevel(load)}`;
  return (
    <li className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${zone.x}%`, top: `${zone.y}%` }}>
      <span aria-hidden title={label} className="block rounded-full border-2 border-white ring-1 ring-black/40 transition-colors duration-300" style={{ width: size, height: size, background: heatColor(load) }} />
      <span className="sr-only">{label}</span>
    </li>
  );
}

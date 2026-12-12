import { MapBase } from "@/components/map/MapBase";
import { HeatLayer } from "./heat-layer";
import { InterventionsLayer } from "./interventions-layer";
import { ZonesLayer } from "./zones-layer";

/**
 * The organizer's map: Sebi's official map, washed out so the data reads first, the heatmap of the crowd,
 * the active ponts and quests, and the zones colored by how full they are.
 */
export function OrganizerMap({ className }: { className?: string }) {
  return (
    <MapBase className={className}>
      <div className="absolute inset-0 bg-background/60" aria-hidden />
      <HeatLayer />
      <InterventionsLayer />
      <ZonesLayer />
    </MapBase>
  );
}

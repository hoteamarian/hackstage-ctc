import { MapBase } from "@/components/map/MapBase";
import { MAP_CROP_V1 } from "@/data/map";
import { HeatLayer } from "./heat-layer";
import { InterventionsLayer } from "./interventions-layer";
import { QueueLayer } from "./queue-layer";
import { ZonesLayer } from "./zones-layer";

/**
 * The organizer's map: Sebi's official map, washed out so the data reads first, the heatmap of the crowd,
 * the active ponts and quests, the zones colored by how full they are, and every queue's minutes beside its place.
 */
export function OrganizerMap({ className }: { className?: string }) {
  return (
    // The festival grounds, without the parking and the field beside them: the crop of the first map.
    <MapBase className={className} view={MAP_CROP_V1} dim>
      <HeatLayer />
      <InterventionsLayer />
      <ZonesLayer />
      <QueueLayer />
    </MapBase>
  );
}

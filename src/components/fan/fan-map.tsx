"use client";

import { MapScreen } from "@/components/map/MapScreen";
import { CrowdGlow, CrowdToggle, useCrowdPins, useCrowdVisible } from "./crowd";

/**
 * Hartă, „ce fac acum”: Sebi's map, with the friends, the meeting point and the route along the walkways. With
 * "Aglomerație" on, the map washes out, each place glows and its pin takes the color of how full it is, as on the
 * organizer's map; tapping a bar tells its queue.
 */
export function FanMap() {
  const [crowd, setCrowd] = useCrowdVisible();
  const pins = useCrowdPins(crowd);
  return (
    <MapScreen
      className="h-full"
      pins={pins}
      dimMap={crowd}
      layers={crowd ? <CrowdGlow /> : null}
      controls={<CrowdToggle on={crowd} onChange={setCrowd} />}
    />
  );
}

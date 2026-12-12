"use client";

import { MapScreen } from "@/components/map/MapScreen";
import { CrowdToggle, useCrowdPins, useCrowdVisible } from "./crowd";

/**
 * Hartă, „ce fac acum”: Sebi's map, with the friends, the meeting point and the route along the walkways. With
 * "Aglomerație" on, the same pins show how full each place is; tapping a bar tells its queue.
 */
export function FanMap() {
  const [crowd, setCrowd] = useCrowdVisible();
  const pins = useCrowdPins(crowd);
  return <MapScreen className="h-full" pins={pins} controls={<CrowdToggle on={crowd} onChange={setCrowd} />} />;
}

"use client";

import { MapScreen } from "@/components/map/MapScreen";
import { CrowdLayer, CrowdToggle, useCrowdVisible } from "./crowd";

/**
 * Hartă, „ce fac acum”: Sebi's map, with the route along the walkways, the friend finder and the meeting point, and
 * the live crowd on the same map when the fan turns it on: how full each place is and how long its queue.
 */
export function FanMap() {
  const [crowd, setCrowd] = useCrowdVisible();
  return <MapScreen className="h-full" layers={crowd ? <CrowdLayer /> : null} controls={<CrowdToggle on={crowd} onChange={setCrowd} />} />;
}

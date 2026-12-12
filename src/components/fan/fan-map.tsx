"use client";

import { useState } from "react";
import { MapScreen } from "@/components/map/MapScreen";
import { CrowdGlow, CrowdToggle, MapWidthProbe, useCrowdPins, useCrowdView, useCrowdVisible } from "./crowd";

/**
 * Hartă, „ce fac acum”: Sebi's map, with the friends, the meeting point and the route along the walkways. With
 * "Aglomerație" on, the map loses its details and only the places with something to say stay: the queue on the pin of
 * each bar and of Food Corner, a crowded zone in red (docs/AGLOMERATIE.md).
 */
export function FanMap({ initialFriendId }: { initialFriendId?: string }) {
  const [crowd, setCrowd] = useCrowdVisible();
  const view = useCrowdView();
  const [mapWidth, setMapWidth] = useState(0);
  const pins = useCrowdPins(view, mapWidth);
  return (
    <MapScreen
      initialFriendId={initialFriendId}
      pins={crowd ? pins : undefined}
      quietMap={crowd}
      layers={
        crowd ? (
          <>
            <MapWidthProbe onWidth={setMapWidth} />
            <CrowdGlow view={view} />
          </>
        ) : null
      }
      controls={<CrowdToggle on={crowd} onChange={setCrowd} />}
    />
  );
}

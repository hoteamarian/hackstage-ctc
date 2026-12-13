"use client";

import { useState } from "react";
import { MapScreen } from "@/components/map/MapScreen";
import { CrowdGlow, CrowdToggle, CrowdUpdated, MapWidthProbe, useCrowdPins, useCrowdView, useCrowdVisible } from "./crowd";
import { FestivalAlerts } from "./festival-alerts";

/**
 * Hartă, „ce fac acum”: one map, with switches on it for what it shows besides the places: Prieteni (with the meeting
 * point), Misiuni (with the treasure hunt) and Aglomerație. With "Aglomerație" on, the map loses its details and only
 * the places with something to say stay: the queue on the pin of each bar and of Food Corner, a crowded zone in red
 * (docs/AGLOMERATIE.md). Over it, the festival's ponts and quests that reach the fan where "Tu" stands.
 */
export function FanMap() {
  const [crowd, setCrowd] = useCrowdVisible();
  const view = useCrowdView();
  const [mapWidth, setMapWidth] = useState(0);
  const pins = useCrowdPins(view, mapWidth);
  return (
    <MapScreen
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
      toggles={<CrowdToggle on={crowd} onChange={setCrowd} />}
      togglesNote={crowd ? <CrowdUpdated /> : null}
      overlay={({ you, showPlace }) => <FestivalAlerts you={you} onShowPlace={showPlace} />}
    />
  );
}

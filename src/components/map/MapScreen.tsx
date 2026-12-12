"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { getLocation, getLocations } from "./locations";
import { PinMarker } from "./PinMarker";
import { RouteMap } from "./RouteMap";
import { useFriendFinder } from "./use-friend-finder";
import type { MapPoint } from "./use-simulated-walk";

export function MapScreen() {
  const locations = useMemo(() => getLocations(), []);

  const initialStart = useMemo<MapPoint>(() => {
    const loc = getLocation("intrare-nord") ?? locations[0];
    return loc ? { x: loc.x, y: loc.y } : { x: 50, y: 50 };
  }, [locations]);

  const [start, setStart] = useState<MapPoint>(initialStart);

  const {
    pos,
    walking,
    begin,
    stop,
    selectedFriend,
    target,
    extraMarkers: friendMarkers,
    cardTop,
    cardBody,
    onArrive,
    meeting,
  } = useFriendFinder({ start });

  const pinMarkers = useMemo(
    () =>
      locations.map((loc) => (
        <div key={loc.id} data-map-ui className="contents">
          <PinMarker item={loc} x={loc.x} y={loc.y} />
        </div>
      )),
    [locations],
  );

  const cardActions = walking ? (
    <Button type="button" variant="secondary" className="w-full" onClick={stop}>
      Oprește
    </Button>
  ) : (
    <Button
      type="button"
      variant="default"
      className="w-full"
      disabled={!target || meeting !== null}
      onClick={begin}
    >
      Mergi spre {selectedFriend?.name ?? "prieten"}
    </Button>
  );

  return (
    <div className="relative h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h))] w-full">
      <RouteMap
        from={pos}
        target={target}
        fill
        extraMarkers={
          <>
            {pinMarkers}
            {friendMarkers}
          </>
        }
        cardTop={cardTop}
        cardBody={cardBody}
        cardActions={cardActions}
        cardClassName="md:inset-x-auto md:left-4 md:bottom-4 md:w-[380px]"
        onMapClick={(p) => setStart(p)}
        onArrive={onArrive}
      />
    </div>
  );
}

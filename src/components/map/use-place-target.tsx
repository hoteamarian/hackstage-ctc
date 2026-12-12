"use client";

import { useMemo, useState } from "react";
import { CATEGORY_LABEL } from "./categories";
import { getLocation } from "./locations";
import { PinMarker } from "./PinMarker";
import type { RouteTarget } from "./RouteMap";

export function usePlaceTarget(pinSize: "sm" | "md" = "md") {
  const [placeId, setPlaceId] = useState<string | null>(null);

  const location = useMemo(() => (placeId ? getLocation(placeId) : null), [placeId]);

  const target: RouteTarget | null = useMemo(() => {
    if (!location) return null;
    return {
      key: `place:${location.id}`,
      name: location.name,
      x: location.x,
      y: location.y,
      detail: CATEGORY_LABEL[location.category],
      marker: (
        <div data-map-ui className="contents">
          <PinMarker item={location} x={location.x} y={location.y} selected size={pinSize} />
        </div>
      ),
    };
  }, [location, pinSize]);

  return { placeId, setPlaceId, target };
}

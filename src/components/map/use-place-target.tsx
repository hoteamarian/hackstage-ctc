"use client";

import { useMemo, useState } from "react";
import { CATEGORY_LABEL } from "./categories";
import { getLocation } from "./locations";
import { PinMarker, type PinShown } from "./PinMarker";
import type { RouteTarget } from "./RouteMap";

/**
 * The place the fan picked on the map. `pins` shows its pin the way the map shows it (the fan's "Aglomerație": the
 * queue on the pin, and its label, "Coadă la Bar Central: 11 min", open above it).
 */
export function usePlaceTarget(pinSize: "sm" | "md" = "md", pins?: Record<string, PinShown>) {
  const [placeId, setPlaceId] = useState<string | null>(null);

  const location = useMemo(() => (placeId ? getLocation(placeId) : null), [placeId]);
  const shown = location ? pins?.[location.id] : undefined;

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
          <PinMarker
            item={location}
            x={location.x}
            y={location.y}
            selected
            size={pinSize}
            tone={shown?.tone}
            label={shown?.label}
            badge={shown?.badge}
            aside={shown?.aside}
          />
        </div>
      ),
    };
  }, [location, pinSize, shown]);

  return { placeId, setPlaceId, target };
}

"use client";

import { useRef, type MouseEvent } from "react";
import { clampOffset, huntZone } from "@/data/hunt";
import { MAP_HEIGHT_M, MAP_WIDTH_M } from "@/data/map";
import { MapBase } from "@/components/map/MapBase";
import { PinMarker } from "@/components/map/PinMarker";
import { getLocation, getLocations } from "@/components/map/locations";
import { HuntZone } from "@/components/missions/HuntZone";
import { Button } from "@/components/ui/button";

interface HuntStepMapProps {
  step: { placeId: string; radiusM: number; offsetM: { dx: number; dy: number } };
  stepIndex?: number;
  onChange: (patch: { placeId?: string; offsetM?: { dx: number; dy: number } }) => void;
}

export function HuntStepMap({ step, stepIndex = 0, onChange }: HuntStepMapProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const locations = getLocations();
  const zone = huntZone({ ...step, clue: "", validation: "qr" }, false);

  const handleMapClick = (e: MouseEvent<HTMLDivElement>) => {
    const overlay = overlayRef.current;
    const loc = getLocation(step.placeId);
    if (!overlay || !loc) return;

    const rect = overlay.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const pctX = ((e.clientX - rect.left) / rect.width) * 100;
    const pctY = ((e.clientY - rect.top) / rect.height) * 100;
    const dx = ((pctX - loc.x) / 100) * MAP_WIDTH_M;
    const dy = ((pctY - loc.y) / 100) * MAP_HEIGHT_M;

    onChange({ offsetM: clampOffset({ dx, dy }, step.radiusM) });
  };

  return (
    <div className="flex flex-col gap-2">
      <div onClick={handleMapClick} className="cursor-crosshair">
        <MapBase overlayRef={overlayRef} className="rounded-lg">
          <HuntZone zone={zone} stepIndex={stepIndex} />

          {locations.map((loc) => {
            const isSelected = loc.id === step.placeId;
            const pin = (
              <PinMarker
                key={loc.id}
                item={loc}
                x={loc.x}
                y={loc.y}
                size="sm"
                selected={isSelected}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange({
                    placeId: loc.id,
                    offsetM: clampOffset(step.offsetM, step.radiusM),
                  });
                }}
              />
            );

            return isSelected ? (
              pin
            ) : (
              <div key={loc.id} className="opacity-70">
                {pin}
              </div>
            );
          })}
        </MapBase>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Click pe un pin alege locul ascuns. Click în altă parte mută zona pe care o văd fanii.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange({ offsetM: { dx: 0, dy: 0 } })}
        >
          Zona centrată pe loc
        </Button>
      </div>
    </div>
  );
}

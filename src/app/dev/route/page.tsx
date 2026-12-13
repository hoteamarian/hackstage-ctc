"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { PhoneFrame } from "@/components/dev/PhoneFrame";
import { getLocation, getLocations } from "@/components/map/locations";
import { PinMarker } from "@/components/map/PinMarker";
import { RouteMap, type RouteTarget } from "@/components/map/RouteMap";
import { useSimulatedWalk } from "@/components/map/use-simulated-walk";
import { Button } from "@/components/ui/button";

export default function RouteDevPage() {
  const locations = useMemo(() => getLocations(), []);

  const defaultToId = useMemo(
    () => (getLocation("central-stage") ? "central-stage" : (locations[0]?.id ?? "")),
    [locations],
  );
  const defaultStartId = useMemo(
    () => (getLocation("intrare-nord") ? "intrare-nord" : (locations[0]?.id ?? "")),
    [locations],
  );

  const [toId, setToId] = useState(defaultToId);
  const [startId, setStartId] = useState(defaultStartId);
  const [customStart, setCustomStart] = useState<{ x: number; y: number } | null>(null);

  const startPoint = useMemo(() => {
    if (customStart) return customStart;
    const loc = getLocation(startId);
    return loc ? { x: loc.x, y: loc.y } : { x: 50, y: 50 };
  }, [customStart, startId]);

  const targetLoc = useMemo(() => getLocation(toId), [toId]);

  const targetPoint = useMemo(
    () => (targetLoc ? { x: targetLoc.x, y: targetLoc.y } : startPoint),
    [startPoint, targetLoc],
  );

  const target: RouteTarget | null = useMemo(() => {
    if (!targetLoc) return null;
    return {
      key: targetLoc.id,
      name: targetLoc.name,
      x: targetLoc.x,
      y: targetLoc.y,
      marker: <PinMarker item={targetLoc} x={targetLoc.x} y={targetLoc.y} selected />,
    };
  }, [targetLoc]);

  const { pos, walking, begin, reset } = useSimulatedWalk(startPoint, targetPoint);

  const handleArrive = useCallback(() => {
    const loc = getLocation(toId);
    if (loc) {
      toast(`Ai ajuns la ${loc.name}`);
    }
  }, [toId]);

  return (
    <div className="mx-auto max-w-[1200px] pb-6 md:px-4 md:py-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-8">
        <div className="order-1 h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h))] md:h-auto lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <PhoneFrame bleed>
            <RouteMap
              from={pos}
              target={target}
              fill
              onMapClick={(p) => setCustomStart(p)}
              onArrive={handleArrive}
            />
          </PhoneFrame>
        </div>

        <h1 className="text-h2 md:text-h1 order-2 px-4 md:px-0 lg:col-start-1 lg:row-start-1">
          Drumul până la destinație
        </h1>

        <div className="order-3 flex flex-wrap items-end gap-3 px-4 md:px-0 lg:col-start-1 lg:row-start-2">
          <label className="flex flex-col gap-1 text-small font-medium">
            <span>Destinație</span>
            <select
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="h-11 rounded-md border border-input bg-background px-3 text-base text-foreground outline-none ui-focus:ring-2 ui-focus:ring-ring"
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-small font-medium">
            <span>Pornești de la</span>
            <select
              value={customStart ? "__custom__" : startId}
              onChange={(e) => {
                if (e.target.value === "__custom__") return;
                setCustomStart(null);
                setStartId(e.target.value);
              }}
              className="h-11 rounded-md border border-input bg-background px-3 text-base text-foreground outline-none ui-focus:ring-2 ui-focus:ring-ring"
            >
              {customStart && <option value="__custom__">Punct ales pe hartă</option>}
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </label>

          <Button type="button" variant="default" onClick={begin} disabled={walking}>
            Pornește
          </Button>
          <Button type="button" variant="ghost" onClick={reset}>
            Resetează
          </Button>
        </div>
      </div>
    </div>
  );
}

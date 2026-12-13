"use client";

import { useMemo, useState } from "react";
import { PhoneFrame } from "@/components/dev/PhoneFrame";
import { getLocation, getLocations } from "@/components/map/locations";
import { RouteMap } from "@/components/map/RouteMap";
import { useFriendFinder } from "@/components/map/use-friend-finder";
import { Button } from "@/components/ui/button";

export default function FriendsDevPage() {
  const locations = useMemo(() => getLocations(), []);

  const defaultStartId = useMemo(
    () => (getLocation("intrare-nord") ? "intrare-nord" : (locations[0]?.id ?? "")),
    [locations],
  );

  const [startId, setStartId] = useState(defaultStartId);
  const [customStart, setCustomStart] = useState<{ x: number; y: number } | null>(null);
  const [paused, setPaused] = useState(false);

  const startPoint = useMemo(() => {
    if (customStart) return customStart;
    const loc = getLocation(startId);
    return loc ? { x: loc.x, y: loc.y } : { x: 50, y: 50 };
  }, [customStart, startId]);

  const {
    pos,
    walking,
    begin,
    stop,
    reset,
    selectedFriend,
    target,
    extraMarkers,
    cardTop,
    cardBody,
    onArrive,
    meeting,
    resetMeetings,
  } = useFriendFinder({ start: startPoint, paused });

  const handleReset = () => {
    reset();
    resetMeetings();
  };

  return (
    <div className="mx-auto max-w-[1200px] pb-6 md:px-4 md:py-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-8">
        <div className="order-1 h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h))] md:h-auto lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <PhoneFrame bleed>
            <RouteMap
              from={pos}
              target={target}
              fill
              extraMarkers={extraMarkers}
              cardTop={cardTop}
              cardBody={cardBody}
              onMapClick={(p) => setCustomStart(p)}
              onArrive={onArrive}
            />
          </PhoneFrame>
        </div>

        <h1 className="text-h2 md:text-h1 order-2 px-4 md:px-0 lg:col-start-1 lg:row-start-1">
          Găsește-ți prietenul
        </h1>

        <div className="order-3 flex flex-wrap items-end gap-3 px-4 md:px-0 lg:col-start-1 lg:row-start-2">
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

          <Button
            type="button"
            variant="default"
            onClick={begin}
            disabled={walking || !target || meeting !== null}
          >
            Mergi spre {selectedFriend?.name ?? "prieten"}
          </Button>
          <Button type="button" variant="outline" onClick={stop} disabled={!walking}>
            Oprește
          </Button>
          <Button type="button" variant="ghost" onClick={handleReset}>
            Resetează
          </Button>
          <Button
            type="button"
            variant="secondary"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? "Prietenii stau pe loc" : "Prietenii se mișcă"}
          </Button>
        </div>
      </div>
    </div>
  );
}

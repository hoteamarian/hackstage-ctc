"use client";

import { useCallback, useMemo, useState } from "react";
import { EyeOff } from "lucide-react";
import { toast } from "sonner";
import { PhoneFrame } from "@/components/dev/PhoneFrame";
import { FRIEND_TONE_CLASS, FriendMarker } from "@/components/map/FriendMarker";
import { FRIENDS } from "@/components/map/friends";
import { getLocation, getLocations, nearestLocation } from "@/components/map/locations";
import { RouteMap, type RouteTarget } from "@/components/map/RouteMap";
import { useChaseWalk } from "@/components/map/use-chase-walk";
import { useFriends } from "@/components/map/use-friends";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function FriendsDevPage() {
  const locations = useMemo(() => getLocations(), []);

  const defaultStartId = useMemo(
    () => (getLocation("intrare-nord") ? "intrare-nord" : (locations[0]?.id ?? "")),
    [locations],
  );

  const [selectedFriendId, setSelectedFriendId] = useState("andrei");
  const [startId, setStartId] = useState(defaultStartId);
  const [customStart, setCustomStart] = useState<{ x: number; y: number } | null>(null);
  const [paused, setPaused] = useState(false);

  const { positions } = useFriends({ paused });

  const startPoint = useMemo(() => {
    if (customStart) return customStart;
    const loc = getLocation(startId);
    return loc ? { x: loc.x, y: loc.y } : { x: 50, y: 50 };
  }, [customStart, startId]);

  const selectedFriend = useMemo(
    () => FRIENDS.find((f) => f.id === selectedFriendId) ?? null,
    [selectedFriendId],
  );

  const selectedPos =
    selectedFriend && selectedFriend.sharing ? (positions[selectedFriend.id] ?? null) : null;

  const chaseTarget = useMemo(
    () => (selectedPos ? { x: selectedPos.x, y: selectedPos.y } : null),
    [selectedPos],
  );

  const { pos, walking, begin, stop, reset } = useChaseWalk(startPoint, chaseTarget);

  const target: RouteTarget | null = useMemo(() => {
    if (!selectedFriend || !selectedPos) return null;

    let detail: string | undefined;
    if (selectedPos.walking && selectedPos.nextId) {
      const nextLoc = getLocation(selectedPos.nextId);
      detail = nextLoc ? `merge spre ${nextLoc.name}` : undefined;
    } else {
      const near = nearestLocation(selectedPos);
      detail = near ? `lângă ${near.name}` : undefined;
    }

    return {
      key: selectedFriend.id,
      name: selectedFriend.name,
      x: selectedPos.x,
      y: selectedPos.y,
      detail,
      marker: (
        <FriendMarker
          friend={selectedFriend}
          x={selectedPos.x}
          y={selectedPos.y}
          selected
          walking={selectedPos.walking}
        />
      ),
    };
  }, [selectedFriend, selectedPos]);

  const extraMarkers = useMemo(
    () =>
      FRIENDS.filter((f) => f.sharing && f.id !== selectedFriendId).map((f) => {
        const p = positions[f.id];
        if (!p) return null;
        return (
          <FriendMarker
            key={f.id}
            friend={f}
            x={p.x}
            y={p.y}
            walking={p.walking}
            onClick={() => setSelectedFriendId(f.id)}
          />
        );
      }),
    [positions, selectedFriendId],
  );

  const cardTop = (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
      {FRIENDS.map((f) => {
        const isSelected = f.id === selectedFriendId;
        return (
          <button
            key={f.id}
            type="button"
            aria-label={f.name}
            aria-pressed={isSelected || undefined}
            onClick={() => {
              if (!f.sharing) {
                toast(`${f.name} nu-și arată locația acum.`);
                return;
              }
              setSelectedFriendId(f.id);
            }}
            className={cn(
              "relative flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-background text-xs font-semibold transition-transform duration-150 outline-none ui-focus:ring-2 ui-focus:ring-ring",
              FRIEND_TONE_CLASS[f.tone],
              !f.sharing && "opacity-50",
              isSelected && "ring-2 ring-foreground",
            )}
          >
            {f.sharing ? (
              f.initials
            ) : (
              <span className="flex items-center gap-0.5">
                <span>{f.initials}</span>
                <EyeOff className="size-3" aria-hidden />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const handleArrive = useCallback(() => {
    stop();
    if (selectedFriend) {
      toast(`Ai ajuns la ${selectedFriend.name}`);
    }
  }, [selectedFriend, stop]);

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
              onMapClick={(p) => setCustomStart(p)}
              onArrive={handleArrive}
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
            disabled={walking || !selectedPos}
          >
            Mergi spre {selectedFriend?.name ?? "prieten"}
          </Button>
          <Button type="button" variant="outline" onClick={stop} disabled={!walking}>
            Oprește
          </Button>
          <Button type="button" variant="ghost" onClick={reset}>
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

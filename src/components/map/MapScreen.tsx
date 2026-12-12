"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BellRing, Check, Expand, MapPin, MapPinPlus, Shrink } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { distanceM } from "@/data/map";
import { PingAlert } from "@/components/ping/PingAlert";
import { ME_ID, sendPing, type Ping } from "@/components/ping/ping-store";
import { usePingInbox } from "@/components/ping/use-ping-inbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FRIENDS, type FriendPosition } from "./friends";
import { getLocation, getLocations } from "./locations";
import { MapLegend } from "./MapLegend";
import { PinMarker, type PinShown } from "./PinMarker";
import { RouteMap } from "./RouteMap";
import { useChaseWalk } from "./use-chase-walk";
import { useFriendFinder } from "./use-friend-finder";
import { useMeetup } from "./use-meetup";
import { usePlaceTarget } from "./use-place-target";
import type { MapPoint } from "./use-simulated-walk";
import { saveYou, useStoredYou } from "./you-position";

type MapFocus = "friend" | "meetup" | "place";

interface MapScreenProps {
  /** Opens the map on this friend (a ping's "Arată pe hartă"). */
  initialFriendId?: string;
  /** Sizes the screen from outside. */
  className?: string;
  /**
   * Pins shown another way, by location id (the fan's "Aglomerație": the queue on the pin, a crowded zone in red, the
   * rest hidden); the others keep their category color.
   */
  pins?: Record<string, PinShown>;
  /** Drawn on the map under the pins and the route (the crowd's glow). Positioned in percent of MAP_CROP. */
  layers?: ReactNode;
  /** Shows the map without its details, so what is drawn over it reads first. */
  quietMap?: boolean;
  /** More controls, in a second row under the ones at the top left (the crowd switch). */
  controls?: ReactNode;
}

export function MapScreen({ initialFriendId, className, pins, layers, quietMap = false, controls }: MapScreenProps = {}) {
  const reduceMotion = useReducedMotion();
  const locations = useMemo(() => getLocations(), []);

  const initialStart = useMemo<MapPoint>(() => {
    const loc = getLocation("intrare-nord") ?? locations[0];
    return loc ? { x: loc.x, y: loc.y } : { x: 50, y: 50 };
  }, [locations]);

  const [start, setStart] = useState<MapPoint>(initialStart);
  const stored = useStoredYou();
  const [appliedStored, setAppliedStored] = useState(false);
  if (!appliedStored && stored) {
    setAppliedStored(true);
    setStart(stored);
  } else if (appliedStored && !stored) {
    setAppliedStored(false);
    setStart(initialStart);
  }
  const [focus, setFocus] = useState<MapFocus>("friend");
  const [viewScale, setViewScale] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [chaseTarget, setChaseTarget] = useState<MapPoint | null>(null);
  const [activePing, setActivePing] = useState<Ping | null>(null);
  const [coolingIds, setCoolingIds] = useState<Record<string, boolean>>({});
  const [focusState, setFocusState] = useState<{
    seq: number;
    req: { key: number; x: number; y: number; radiusM?: number } | null;
  }>({ seq: 0, req: null });

  const focusOn = useCallback((p: MapPoint, radiusM?: number) => {
    setFocusState((prev) => {
      const key = prev.seq + 1;
      return { seq: key, req: { key, x: p.x, y: p.y, radiusM } };
    });
  }, []);

  const shakeRef = useRef<HTMLDivElement>(null);
  const cooldownTimersRef = useRef<number[]>([]);
  const switchFocusRef = useRef<(next: MapFocus) => void>(() => {});
  const positionsRef = useRef<Record<string, FriendPosition | null>>({});

  useEffect(() => {
    const timers = cooldownTimersRef.current;
    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const triggerPing = useCallback((friendId: string) => {
    const friend = FRIENDS.find((f) => f.id === friendId);
    if (!friend) return;
    sendPing(ME_ID, friend.id);
    toast(`Ping trimis lui ${friend.name}`);
    setCoolingIds((prev) => ({ ...prev, [friend.id]: true }));
    const timer = window.setTimeout(() => {
      setCoolingIds((prev) => {
        const next = { ...prev };
        delete next[friend.id];
        return next;
      });
    }, 5000);
    cooldownTimersRef.current.push(timer);
  }, []);

  usePingInbox(ME_ID, setActivePing);

  const walk = useChaseWalk(start, chaseTarget);
  const you = useMemo(() => ({ pos: walk.pos, stop: walk.stop }), [walk.pos, walk.stop]);

  const latestPosRef = useRef(walk.pos);
  useEffect(() => {
    latestPosRef.current = walk.pos;
    const timer = window.setTimeout(() => {
      setAppliedStored(true);
      saveYou(walk.pos);
    }, 300);
    return () => {
      window.clearTimeout(timer);
    };
  }, [walk.pos]);

  useEffect(() => {
    return () => {
      saveYou(latestPosRef.current);
    };
  }, []);

  // Pins shown another way are few and carry their queue's minutes, so they keep their full size.
  const pinSize: "sm" | "md" = pins || viewScale >= 2 ? "md" : "sm";
  const placeTarget = usePlaceTarget(pinSize, pins);

  const meetup = useMeetup({
    from: walk.pos,
    getFriendPosition: (id) => positionsRef.current[id] ?? null,
  });

  const [prevMode, setPrevMode] = useState(meetup.mode);
  if (prevMode !== meetup.mode) {
    setPrevMode(meetup.mode);
    if (meetup.mode === "active") {
      setFocus("meetup");
      if (meetup.meetup) {
        focusOn(meetup.meetup);
      }
    }
  }

  const cardTopLeading =
    meetup.mode === "active" && meetup.meetup ? (
      <button
        type="button"
        onClick={() => {
          switchFocusRef.current("meetup");
          if (meetup.meetup) {
            focusOn(meetup.meetup);
          }
        }}
        aria-pressed={focus === "meetup"}
        className={cn(
          "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold tabular-nums text-primary-foreground outline-none ui-focus:ring-2 ui-focus:ring-ring",
          focus === "meetup" && "ring-2 ring-foreground",
        )}
      >
        <MapPin className="size-3.5" aria-hidden />
        <span>Punct la {meetup.meetup.time}</span>
      </button>
    ) : undefined;

  const isMeetupFocused = meetup.mode === "active" && focus === "meetup";

  const friendFinder = useFriendFinder({
    start,
    you,
    onFriendSelect: (id) => {
      switchFocusRef.current("friend");
      const pos = positionsRef.current[id];
      if (pos) {
        focusOn(pos);
      }
    },
    onPingFriend: triggerPing,
    cardTopLeading,
    highlightSelected: focus === "friend",
    positionOverride: meetup.overridePosition,
  });

  useEffect(() => {
    positionsRef.current = friendFinder.positions;
  }, [friendFinder.positions]);

  const desiredTarget = useMemo<MapPoint | null>(() => {
    if (focus === "meetup") {
      return meetup.mode === "active" && meetup.meetup
        ? { x: meetup.meetup.x, y: meetup.meetup.y }
        : null;
    }
    if (focus === "place") {
      return placeTarget.target ? { x: placeTarget.target.x, y: placeTarget.target.y } : null;
    }
    return friendFinder.target ? { x: friendFinder.target.x, y: friendFinder.target.y } : null;
  }, [focus, friendFinder.target, meetup.meetup, meetup.mode, placeTarget.target]);

  const targetChanged =
    (desiredTarget === null) !== (chaseTarget === null) ||
    (desiredTarget !== null &&
      chaseTarget !== null &&
      (desiredTarget.x !== chaseTarget.x || desiredTarget.y !== chaseTarget.y));
  if (targetChanged) {
    setChaseTarget(desiredTarget);
  }

  const { setPlaceId } = placeTarget;
  const switchFocus = useCallback(
    (next: MapFocus) => {
      if (walk.walking) walk.stop();
      setStart(walk.pos);
      if (next !== "place") {
        setPlaceId(null);
      }
      setFocus(next);
    },
    [setPlaceId, walk],
  );

  useEffect(() => {
    switchFocusRef.current = switchFocus;
  }, [switchFocus]);

  const selectPlace = useCallback(
    (id: string) => {
      setPlaceId(id);
      switchFocus("place");
      const loc = locations.find((l) => l.id === id);
      if (loc) {
        focusOn(loc);
      }
    },
    [focusOn, locations, setPlaceId, switchFocus],
  );

  const { selectFriend } = friendFinder;
  const handleShowPingSender = useCallback(
    (fromId: string) => {
      const friend = FRIENDS.find((f) => f.id === fromId);
      if (!friend || !friend.sharing) return;
      selectFriend(friend.id);
    },
    [selectFriend],
  );

  const didInitFriendRef = useRef(false);
  useEffect(() => {
    // Rulează o singură dată la montare când URL-ul are ?friend=...
    if (didInitFriendRef.current) return;
    didInitFriendRef.current = true;
    if (initialFriendId) {
      handleShowPingSender(initialFriendId);
    }
  }, [handleShowPingSender, initialFriendId]);

  const activeTarget =
    meetup.mode === "composing" || isMeetupFocused
      ? meetup.target
      : focus === "place"
        ? placeTarget.target
        : friendFinder.target;

  const pinMarkers = useMemo(
    () =>
      locations
        .filter((loc) => !(focus === "place" && loc.id === placeTarget.placeId) && !pins?.[loc.id]?.hidden)
        .map((loc) => {
          const shown = pins?.[loc.id];
          return (
            <div key={loc.id} data-map-ui className="contents">
              <PinMarker
                item={loc}
                x={loc.x}
                y={loc.y}
                size={pinSize}
                tone={shown?.tone}
                label={shown?.label}
                badge={shown?.badge}
                aside={shown?.aside}
                raised={shown?.raised}
                onClick={() => selectPlace(loc.id)}
              />
            </div>
          );
        }),
    [focus, locations, pinSize, pins, placeTarget.placeId, selectPlace],
  );

  const extraMarkers = (
    <>
      {layers}
      {pinMarkers}
      {meetup.mode === "active" && !isMeetupFocused ? meetup.marker : null}
      {(meetup.mode === "composing" || focus !== "friend") && friendFinder.target?.marker}
      {friendFinder.extraMarkers}
    </>
  );

  const youAtPin =
    meetup.mode === "active" &&
    meetup.meetup !== null &&
    distanceM(walk.pos, meetup.meetup) < 15;

  const confirmedIds = useMemo(() => {
    if (meetup.mode !== "active" || !meetup.meetup) return [];
    return Object.entries(meetup.meetup.invites)
      .filter(([, st]) => st === "accepted")
      .map(([id]) => id);
  }, [meetup.meetup, meetup.mode]);

  const everyoneHere = useMemo(() => {
    if (!youAtPin || meetup.mode !== "active" || !meetup.meetup) return false;
    const entries = Object.entries(meetup.meetup.invites);
    const pendingCount = entries.filter(([, st]) => st === "pending").length;
    if (pendingCount > 0 || confirmedIds.length === 0) return false;
    const arrivedSet = new Set(meetup.arrivedIds);
    return confirmedIds.every((id) => arrivedSet.has(id));
  }, [confirmedIds, meetup.arrivedIds, meetup.meetup, meetup.mode, youAtPin]);

  const markedSentAtRef = useRef<number | null>(null);
  const { markMet } = friendFinder;

  useEffect(() => {
    if (!everyoneHere || !meetup.meetup) return;
    if (markedSentAtRef.current === meetup.meetup.sentAt) return;
    markedSentAtRef.current = meetup.meetup.sentAt;
    const at = new Intl.DateTimeFormat("ro-RO", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
    markMet(confirmedIds, at);
  }, [confirmedIds, everyoneHere, markMet, meetup.meetup]);

  const handleEndMeetup = useCallback(() => {
    switchFocus("friend");
    setFocusState((prev) => (prev.req ? { seq: prev.seq, req: null } : prev));
    meetup.endMeetup();
  }, [meetup, switchFocus]);

  const handleStartPicking = useCallback(() => {
    switchFocus("friend");
    meetup.startPicking();
  }, [meetup, switchFocus]);

  const handleMeetupArrive = useCallback(() => {
    walk.stop();
    if (!meetup.meetup || everyoneHere) return;
    const arrivedSet = new Set(meetup.arrivedIds);
    const waitingNames = Object.entries(meetup.meetup.invites)
      .filter(([id, status]) => status !== "declined" && !arrivedSet.has(id))
      .map(([id]) => FRIENDS.find((f) => f.id === id)?.name)
      .filter((name): name is string => Boolean(name));
    if (waitingNames.length > 0) {
      toast(`Ai ajuns. Îi aștepți pe ${waitingNames.join(", ")}.`);
    }
  }, [everyoneHere, meetup.arrivedIds, meetup.meetup, walk]);

  const handlePlaceArrive = useCallback(() => {
    walk.stop();
    if (placeTarget.target) {
      toast(`Ai ajuns la ${placeTarget.target.name}`);
    }
  }, [placeTarget.target, walk]);

  const confirmedNames = useMemo(
    () =>
      confirmedIds
        .map((id) => FRIENDS.find((f) => f.id === id)?.name)
        .filter((name): name is string => Boolean(name)),
    [confirmedIds],
  );

  const everyoneHereBody =
    isMeetupFocused && everyoneHere && meetup.meetup ? (
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <motion.div
          initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={
            reduceMotion ? { duration: 0 } : { type: "spring", duration: 0.4, bounce: 0.3 }
          }
          className="flex size-12 items-center justify-center rounded-full bg-success text-black"
        >
          <Check className="size-6 stroke-[2.5]" aria-hidden />
        </motion.div>
        <div>
          <p className="text-h3">Toată lumea e aici!</p>
          <p className="text-small text-muted-foreground">
            {confirmedNames.join(", ")} la {meetup.meetup.time}
          </p>
        </div>
        <Button type="button" variant="default" className="w-full" onClick={handleEndMeetup}>
          Închide întâlnirea
        </Button>
      </div>
    ) : undefined;

  const friendWalkDisabled = !friendFinder.target || friendFinder.meeting !== null;
  const selectedId = friendFinder.selectedFriend?.id ?? null;
  const isPingCooling = selectedId ? Boolean(coolingIds[selectedId]) : false;
  const friendWalkRow = (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
        {walk.walking ? (
          <Button type="button" variant="secondary" className="w-full" onClick={walk.stop}>
            Oprește
          </Button>
        ) : (
          <Button
            type="button"
            variant="default"
            className="w-full"
            disabled={friendWalkDisabled}
            onClick={walk.begin}
          >
            Mergi spre {friendFinder.selectedFriend?.name ?? "prieten"}
          </Button>
        )}
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={`Trimite ping lui ${friendFinder.selectedFriend?.name ?? "prieten"}`}
        disabled={!selectedId || isPingCooling}
        onClick={() => selectedId && triggerPing(selectedId)}
        className="size-11 shrink-0 rounded-full"
      >
        <BellRing className="size-4" aria-hidden />
      </Button>
    </div>
  );

  const placeWalkBtn = walk.walking ? (
    <Button type="button" variant="secondary" className="w-full" onClick={walk.stop}>
      Oprește
    </Button>
  ) : (
    <Button
      type="button"
      variant="default"
      className="w-full"
      disabled={!placeTarget.target}
      onClick={walk.begin}
    >
      Mergi spre {placeTarget.target?.name ?? "destinație"}
    </Button>
  );

  const cardActions =
    meetup.mode === "composing" || everyoneHereBody ? undefined : isMeetupFocused ? (
      <>
        {meetup.inviteRow}
        <div className="flex flex-col gap-1.5">
          {walk.walking ? (
            <Button type="button" variant="secondary" className="w-full" onClick={walk.stop}>
              Oprește
            </Button>
          ) : (
            <Button type="button" variant="default" className="w-full" onClick={walk.begin}>
              Mergi spre punct
            </Button>
          )}
          <Button type="button" variant="ghost" className="w-full" onClick={handleEndMeetup}>
            Anulează întâlnirea
          </Button>
        </div>
      </>
    ) : focus === "place" ? (
      <div className="flex flex-col gap-1.5">
        {placeWalkBtn}
        {meetup.mode === "active" && (
          <Button type="button" variant="ghost" className="w-full" onClick={handleEndMeetup}>
            Anulează întâlnirea
          </Button>
        )}
      </div>
    ) : meetup.mode === "active" ? (
      <div className="flex flex-col gap-1.5">
        {friendWalkRow}
        <Button type="button" variant="ghost" className="w-full" onClick={handleEndMeetup}>
          Anulează întâlnirea
        </Button>
      </div>
    ) : (
      friendWalkRow
    );

  const cardTop = meetup.mode === "composing" ? undefined : friendFinder.cardTop;
  const cardBody =
    meetup.mode === "composing"
      ? meetup.composerBody
      : everyoneHereBody
        ? everyoneHereBody
        : focus === "friend"
          ? friendFinder.cardBody
          : undefined;

  let primaryAction: (() => void) | undefined;
  let primaryActionLabel: string | undefined;
  let primaryActionDisabled = false;

  if (meetup.mode !== "composing" && !everyoneHereBody) {
    if (isMeetupFocused) {
      primaryAction = walk.walking ? walk.stop : walk.begin;
      primaryActionLabel = walk.walking ? "Oprește" : "Mergi spre punct";
    } else if (focus === "place") {
      primaryAction = walk.walking ? walk.stop : walk.begin;
      primaryActionDisabled = !placeTarget.target;
      primaryActionLabel = walk.walking
        ? "Oprește"
        : `Mergi spre ${placeTarget.target?.name ?? "destinație"}`;
    } else {
      primaryAction = walk.walking ? walk.stop : walk.begin;
      primaryActionDisabled = friendWalkDisabled;
      primaryActionLabel = walk.walking
        ? "Oprește"
        : `Mergi spre ${friendFinder.selectedFriend?.name ?? "prieten"}`;
    }
  }

  const handleMapClick = useCallback(
    (p: MapPoint) => {
      if (meetup.mode !== "picking") return;
      switchFocus("friend");
      meetup.placeDraft(p);
      focusOn(p);
    },
    [focusOn, meetup, switchFocus],
  );

  const handleMoveFrom = useCallback(
    (p: MapPoint) => {
      if (walk.walking) walk.stop();
      setStart(p);
    },
    [walk],
  );

  const handleArrive = useMemo(() => {
    if (meetup.mode === "composing" || meetup.mode === "picking") return undefined;
    if (isMeetupFocused) return handleMeetupArrive;
    if (focus === "place") return handlePlaceArrive;
    return friendFinder.onArrive;
  }, [
    focus,
    friendFinder.onArrive,
    handleMeetupArrive,
    handlePlaceArrive,
    isMeetupFocused,
    meetup.mode,
  ]);

  useEffect(() => {
    if (!fullscreen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [fullscreen]);

  const fullscreenBtn = (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      data-map-ui
      aria-label={fullscreen ? "Ieși din ecran complet" : "Ecran complet"}
      onClick={() => setFullscreen((prev) => !prev)}
      className="size-11 rounded-full"
    >
      {fullscreen ? (
        <Shrink className="size-4" aria-hidden />
      ) : (
        <Expand className="size-4" aria-hidden />
      )}
    </Button>
  );

  const canShowPingSender =
    activePing !== null && Boolean(FRIENDS.find((f) => f.id === activePing.from)?.sharing);

  return (
    <div
      ref={shakeRef}
      className={
        fullscreen
          ? "fixed inset-0 z-[45] h-dvh w-full bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          : cn("relative h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h))] w-full", className)
      }
    >
      <RouteMap
        from={walk.pos}
        target={activeTarget}
        fill
        quietMap={quietMap}
        initialView="map"
        collapsible
        focus={focusState.req}
        onViewScale={setViewScale}
        onPrimaryAction={primaryAction}
        primaryActionLabel={primaryActionLabel}
        primaryActionActive={walk.walking}
        primaryActionDisabled={primaryActionDisabled}
        topLeftExtra={
          meetup.mode !== "picking" ? (
            <>
              <MapLegend from={walk.pos} onSelectPlace={selectPlace} />
              {meetup.mode === "idle" && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  aria-label="Punct de întâlnire"
                  onClick={handleStartPicking}
                  className="size-11 px-0 md:h-9 md:w-auto md:px-4"
                >
                  <MapPinPlus className="size-4" aria-hidden />
                  <span className="hidden md:inline">Punct de întâlnire</span>
                </Button>
              )}
            </>
          ) : undefined
        }
        topLeftBelow={meetup.mode !== "picking" ? controls : undefined}
        topRightExtra={fullscreenBtn}
        extraMarkers={extraMarkers}
        cardTop={cardTop}
        cardBody={cardBody}
        cardActions={cardActions}
        cardClassName="md:inset-x-auto md:left-4 md:bottom-4 md:w-[380px]"
        onMoveFrom={meetup.mode === "picking" ? undefined : handleMoveFrom}
        onMapClick={handleMapClick}
        onArrive={handleArrive}
      />

      {meetup.mode === "picking" && (
        <div
          data-map-ui
          className="absolute inset-x-3 top-3 z-50 flex items-center justify-between gap-3 rounded-xl bg-foreground p-3 text-background"
        >
          <span className="text-sm font-semibold">Atinge harta ca să alegi locul</span>
          <Button type="button" variant="secondary" size="sm" onClick={meetup.cancel}>
            Anulează
          </Button>
        </div>
      )}

      <PingAlert
        ping={activePing}
        shakeRef={shakeRef}
        onDismiss={() => setActivePing(null)}
        onShow={canShowPingSender ? handleShowPingSender : undefined}
        onPingBack={(fromId) => {
          sendPing(ME_ID, fromId);
          const targetName = FRIENDS.find((f) => f.id === fromId)?.name;
          if (targetName) {
            toast(`Ping trimis lui ${targetName}`);
          }
        }}
      />
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { BellRing, Check, Expand, MapPin, MapPinPlus, Shrink, Target, Users } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { distanceM } from "@/data/map";
import { useMissionsLayer, type MissionsMode } from "@/components/missions/use-missions-layer";
import { FAN_ROUTES, MAP_MODES } from "@/components/nav";
import { PingAlert } from "@/components/ping/PingAlert";
import { ME_ID, sendPing, type Ping } from "@/components/ping/ping-store";
import { usePingInbox } from "@/components/ping/use-ping-inbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FRIENDS, type FriendPosition } from "./friends";
import { getLocation, getLocations } from "./locations";
import { MapLegend } from "./MapLegend";
import { MapToggle } from "./MapToggle";
import { PinMarker, type PinShown } from "./PinMarker";
import { RouteMap } from "./RouteMap";
import { useChaseWalk } from "./use-chase-walk";
import { useFriendFinder } from "./use-friend-finder";
import { useMeetup } from "./use-meetup";
import { usePlaceTarget } from "./use-place-target";
import type { MapPoint } from "./use-simulated-walk";
import { saveYou, useStoredYou } from "./you-position";

type MapFocus = "friend" | "meetup" | "place";

/** What the map shows besides the places, each with its panel: the friends or the missions (and the hunt). */
type MapLayer = "friends" | "missions";

interface LayerRequest {
  layer: MapLayer | null;
  missionsMode: MissionsMode | null;
}

/** `?mod=` and `?friend=` (a ping's "Arată pe hartă") in the map's address. */
function layerFromUrl(mod: string | null, friend: string | null): LayerRequest {
  if (friend || mod === MAP_MODES.friends) return { layer: "friends", missionsMode: null };
  if (mod === MAP_MODES.missions) return { layer: "missions", missionsMode: "missions" };
  if (mod === MAP_MODES.hunt) return { layer: "missions", missionsMode: "hunt" };
  return { layer: null, missionsMode: null };
}

function urlFor(layer: MapLayer | null, missionsMode: MissionsMode): string {
  if (layer === "friends") return FAN_ROUTES.friends;
  if (layer === "missions") return missionsMode === "hunt" ? FAN_ROUTES.hunt : FAN_ROUTES.missions;
  return FAN_ROUTES.map;
}

interface MapScreenProps {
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
  /** More switches, after Prieteni and Misiuni in the second row at the top left (Aglomerație). */
  toggles?: ReactNode;
  /** Beside the switches, on a line of its own when the row is full (when the queues were updated). */
  togglesNote?: ReactNode;
  /**
   * Drawn over the map, beside a friend's ping (the festival's ponts and quests): it gets where "Tu" stands, walking
   * included, and opens the way to a place as the legend does.
   */
  overlay?: (map: { you: MapPoint; showPlace: (id: string) => void }) => ReactNode;
}

/**
 * The fan's map: the places, the fan's position and the walk, always; with a switch on it, the friends (with the
 * meeting point) or the missions (with the hunt), each with its panel: a sheet at the bottom on a phone, a panel on the
 * left on a wide screen. The map stays put when the fan switches; the address keeps the choice (`?mod=`).
 */
export function MapScreen({ className, pins, layers, quietMap = false, toggles, togglesNote, overlay }: MapScreenProps = {}) {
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
  const searchParams = useSearchParams();
  const urlMod = searchParams.get("mod");
  const urlFriend = searchParams.get("friend");
  const [layer, setLayerState] = useState<MapLayer | null>(() => layerFromUrl(urlMod, urlFriend).layer);
  const [missionsMode, setMissionsMode] = useState<MissionsMode>(
    () => layerFromUrl(urlMod, urlFriend).missionsMode ?? "missions",
  );
  const friendsOn = layer === "friends";
  const missionsOn = layer === "missions";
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

  const clearFocus = useCallback(() => {
    setFocusState((prev) => (prev.req ? { seq: prev.seq, req: null } : prev));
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

  /** Stops the walk where the fan is, before the place to walk to changes. */
  const retarget = useCallback(() => {
    if (walk.walking) walk.stop();
    setStart(walk.pos);
  }, [walk]);

  const handleMissionsMode = useCallback(
    (next: MissionsMode) => {
      retarget();
      clearFocus();
      setMissionsMode(next);
      window.history.replaceState(null, "", urlFor("missions", next));
    },
    [clearFocus, retarget],
  );

  const missionsLayer = useMissionsLayer({
    active: missionsOn,
    mode: missionsMode,
    onModeChange: handleMissionsMode,
    pos: walk.pos,
    walk: { walking: walk.walking, begin: walk.begin, stop: walk.stop },
    retarget,
    focusOn,
    clearFocus,
  });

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
    if (missionsOn) return missionsLayer.chaseTarget;
    if (focus === "place") {
      return placeTarget.target ? { x: placeTarget.target.x, y: placeTarget.target.y } : null;
    }
    if (!friendsOn) return null;
    if (focus === "meetup") {
      return meetup.mode === "active" && meetup.meetup
        ? { x: meetup.meetup.x, y: meetup.meetup.y }
        : null;
    }
    return friendFinder.target ? { x: friendFinder.target.x, y: friendFinder.target.y } : null;
  }, [
    focus,
    friendFinder.target,
    friendsOn,
    meetup.meetup,
    meetup.mode,
    missionsLayer.chaseTarget,
    missionsOn,
    placeTarget.target,
  ]);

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

  /**
   * Turns a switch: the friends, the missions or neither. The panel of the other one closes, a place the fan had
   * picked too, and an unsent meeting point is dropped; the address follows, so a reload keeps the choice.
   */
  const { cancel: cancelMeetup } = meetup;
  const meetupDraft = meetup.mode === "composing" || meetup.mode === "picking";
  const setLayer = useCallback(
    (next: MapLayer | null, nextMissionsMode: MissionsMode = missionsMode) => {
      switchFocus("friend");
      clearFocus();
      if (meetupDraft) cancelMeetup();
      setLayerState(next);
      setMissionsMode(nextMissionsMode);
      window.history.replaceState(null, "", urlFor(next, nextMissionsMode));
    },
    [cancelMeetup, clearFocus, meetupDraft, missionsMode, switchFocus],
  );

  // An address asked for from outside (a link to the hunt, the friends, a friend) opens its panel.
  const urlKey = `${urlMod ?? ""}|${urlFriend ?? ""}`;
  const [seenUrlKey, setSeenUrlKey] = useState(urlKey);
  if (urlKey !== seenUrlKey) {
    setSeenUrlKey(urlKey);
    const asked = layerFromUrl(urlMod, urlFriend);
    const askedMode = asked.missionsMode ?? missionsMode;
    if (asked.layer !== layer || (asked.layer === "missions" && askedMode !== missionsMode)) {
      setStart(walk.pos);
      setPlaceId(null);
      setFocus("friend");
      setFocusState((prev) => (prev.req ? { seq: prev.seq, req: null } : prev));
      setLayerState(asked.layer);
      setMissionsMode(askedMode);
    }
  }

  const selectPlace = useCallback(
    (id: string) => {
      if (missionsOn) setLayer(null);
      setPlaceId(id);
      switchFocus("place");
      const loc = locations.find((l) => l.id === id);
      if (loc) {
        focusOn(loc);
      }
    },
    [focusOn, locations, missionsOn, setLayer, setPlaceId, switchFocus],
  );

  const closePlace = useCallback(() => {
    switchFocus("friend");
    clearFocus();
  }, [clearFocus, switchFocus]);

  const { selectFriend } = friendFinder;
  const handleShowPingSender = useCallback(
    (fromId: string) => {
      const friend = FRIENDS.find((f) => f.id === fromId);
      if (!friend || !friend.sharing) return;
      if (!friendsOn) setLayer("friends");
      selectFriend(friend.id);
    },
    [friendsOn, selectFriend, setLayer],
  );

  // `?friend=` (a ping's "Arată pe hartă" on another page) shows that friend, once per link.
  const shownFriendRef = useRef<string | null>(null);
  useEffect(() => {
    if (!urlFriend) {
      shownFriendRef.current = null;
      return;
    }
    if (shownFriendRef.current === urlFriend) return;
    shownFriendRef.current = urlFriend;
    handleShowPingSender(urlFriend);
  }, [handleShowPingSender, urlFriend]);

  const activeTarget = missionsOn
    ? missionsLayer.target
    : friendsOn && (meetup.mode === "composing" || isMeetupFocused)
      ? meetup.target
      : focus === "place"
        ? placeTarget.target
        : friendsOn
          ? friendFinder.target
          : null;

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
      {missionsOn ? missionsLayer.extraMarkers : pinMarkers}
      {friendsOn && (
        <>
          {meetup.mode === "active" && !isMeetupFocused ? meetup.marker : null}
          {(meetup.mode === "composing" || focus !== "friend") && friendFinder.target?.marker}
          {friendFinder.extraMarkers}
        </>
      )}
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
    if (!friendsOn) setLayer("friends");
    switchFocus("friend");
    meetup.startPicking();
  }, [friendsOn, meetup, setLayer, switchFocus]);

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

  // The card shows one thing: the missions, a place the fan picked, or the friends.
  const placeOpen = !missionsOn && focus === "place" && placeTarget.target !== null;
  const cardOpen = missionsOn || placeOpen || friendsOn;
  const cardKey = missionsOn
    ? `missions:${missionsLayer.cardKey}`
    : placeOpen
      ? `place:${placeTarget.placeId}`
      : friendsOn
        ? "friends"
        : null;
  const cardTop = missionsOn
    ? missionsLayer.cardTop
    : placeOpen || meetup.mode === "composing"
      ? undefined
      : friendFinder.cardTop;
  const cardBody = missionsOn
    ? missionsLayer.cardBody
    : placeOpen
      ? undefined
      : meetup.mode === "composing"
        ? meetup.composerBody
        : everyoneHereBody
          ? everyoneHereBody
          : focus === "friend"
            ? friendFinder.cardBody
            : undefined;
  // The meeting point being written has its own "Anulează".
  const onCardClose = placeOpen
    ? closePlace
    : missionsOn || (friendsOn && meetup.mode !== "composing")
      ? () => setLayer(null)
      : undefined;

  let primaryAction: (() => void) | undefined;
  let primaryActionLabel: string | undefined;
  let primaryActionDisabled = false;

  if (!missionsOn && meetup.mode !== "composing" && !everyoneHereBody) {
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
    if (missionsOn) return undefined;
    if (focus === "place") return handlePlaceArrive;
    if (!friendsOn || meetup.mode === "composing" || meetup.mode === "picking") return undefined;
    if (isMeetupFocused) return handleMeetupArrive;
    return friendFinder.onArrive;
  }, [
    focus,
    friendFinder.onArrive,
    friendsOn,
    handleMeetupArrive,
    handlePlaceArrive,
    isMeetupFocused,
    meetup.mode,
    missionsOn,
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
        bodyCollapsible={missionsOn}
        collapsedLabel={missionsOn ? missionsLayer.collapsedLabel : undefined}
        sidePanel
        cardOpen={cardOpen}
        cardKey={cardKey}
        onCardClose={onCardClose}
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
        topLeftBelow={
          meetup.mode !== "picking" ? (
            // On a phone the switches scroll sideways if they do not fit, and the note goes under them.
            <div className="flex max-w-full min-w-0 flex-col items-start gap-2 md:flex-row md:items-center">
              <div className="no-scrollbar -m-1 flex max-w-[calc(100%_+_0.5rem)] touch-pan-x gap-1.5 overflow-x-auto p-1 md:gap-2">
                <MapToggle icon={Users} label="Prieteni" on={friendsOn} onChange={(on) => setLayer(on ? "friends" : null)} />
                <MapToggle icon={Target} label="Misiuni" on={missionsOn} onChange={(on) => setLayer(on ? "missions" : null)} />
                {toggles}
              </div>
              {togglesNote}
            </div>
          ) : undefined
        }
        topRightExtra={fullscreenBtn}
        extraMarkers={extraMarkers}
        cardTop={cardTop}
        cardBody={cardBody}
        cardActions={missionsOn ? undefined : cardActions}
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

      {missionsLayer.overlay}

      {overlay?.({ you: walk.pos, showPlace: selectPlace })}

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

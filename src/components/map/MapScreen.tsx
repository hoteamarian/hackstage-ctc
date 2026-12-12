"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, MapPin, MapPinPlus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { distanceM } from "@/data/map";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FRIENDS, type FriendPosition } from "./friends";
import { getLocation, getLocations } from "./locations";
import { PinMarker, type PinTone } from "./PinMarker";
import { RouteMap } from "./RouteMap";
import { useChaseWalk } from "./use-chase-walk";
import { useFriendFinder } from "./use-friend-finder";
import { useMeetup } from "./use-meetup";
import type { MapPoint } from "./use-simulated-walk";

/** How a pin is shown from outside (PinMarker's props of the same names). */
export interface PinShown {
  tone?: PinTone;
  label?: string;
  badge?: ReactNode;
  aside?: { node: ReactNode; side: "left" | "right" };
  raised?: boolean;
  hidden?: boolean;
}

interface MapScreenProps {
  /** Sizes the screen from outside (the fan's Hartă tab). */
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
  /** More controls, under "Punct de întâlnire" (the crowd switch). */
  controls?: ReactNode;
}

export function MapScreen({ className, pins, layers, quietMap = false, controls }: MapScreenProps = {}) {
  /** The pin whose label is open: tapping a pin shows its name (and its note), tapping the map closes it. */
  const [openPin, setOpenPin] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const locations = useMemo(() => getLocations(), []);

  const initialStart = useMemo<MapPoint>(() => {
    const loc = getLocation("intrare-nord") ?? locations[0];
    return loc ? { x: loc.x, y: loc.y } : { x: 50, y: 50 };
  }, [locations]);

  const [start, setStart] = useState<MapPoint>(initialStart);
  const [focus, setFocus] = useState<"friend" | "meetup">("friend");
  const switchFocusRef = useRef<(next: "friend" | "meetup") => void>(() => {});
  const positionsRef = useRef<Record<string, FriendPosition | null>>({});

  const meetup = useMeetup({
    from: start,
    getFriendPosition: (id) => positionsRef.current[id] ?? null,
  });

  const [prevMode, setPrevMode] = useState(meetup.mode);
  if (prevMode !== meetup.mode) {
    setPrevMode(meetup.mode);
    if (meetup.mode === "active") {
      setFocus("meetup");
    }
  }

  const cardTopLeading =
    meetup.mode === "active" && meetup.meetup ? (
      <button
        type="button"
        onClick={() => switchFocusRef.current("meetup")}
        aria-pressed={focus === "meetup"}
        className={cn(
          "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold tabular-nums text-primary-foreground outline-none ui-focus:ring-2 ui-focus:ring-ring",
          focus === "meetup" && "ring-2 ring-foreground",
        )}
      >
        <MapPin className="size-3.5" aria-hidden />
        <span>Punct · {meetup.meetup.time}</span>
      </button>
    ) : undefined;

  const isMeetupFocused = meetup.mode === "active" && focus === "meetup";

  const friendFinder = useFriendFinder({
    start,
    onFriendSelect: () => switchFocusRef.current("friend"),
    cardTopLeading,
    highlightSelected: !isMeetupFocused,
    positionOverride: meetup.overridePosition,
  });

  useEffect(() => {
    positionsRef.current = friendFinder.positions;
  }, [friendFinder.positions]);

  const meetupTargetPoint = useMemo(
    () =>
      meetup.mode === "active" && meetup.meetup
        ? { x: meetup.meetup.x, y: meetup.meetup.y }
        : null,
    [meetup.meetup, meetup.mode],
  );

  const meetupWalk = useChaseWalk(start, meetupTargetPoint);

  const displayPos = isMeetupFocused ? meetupWalk.pos : friendFinder.pos;

  const { walking: friendWalking, stop: stopFriend } = friendFinder;
  const { walking: meetupWalking, stop: stopMeetup } = meetupWalk;

  const switchFocus = useCallback(
    (next: "friend" | "meetup") => {
      if (friendWalking) stopFriend();
      if (meetupWalking) stopMeetup();
      setStart(displayPos);
      setFocus(next);
    },
    [displayPos, friendWalking, meetupWalking, stopFriend, stopMeetup],
  );

  useEffect(() => {
    switchFocusRef.current = switchFocus;
  }, [switchFocus]);

  const activeTarget =
    meetup.mode === "composing" || isMeetupFocused ? meetup.target : friendFinder.target;

  const pinMarkers = useMemo(
    () =>
      locations
        .filter((loc) => !pins?.[loc.id]?.hidden)
        .map((loc) => {
          const shown = pins?.[loc.id];
          return (
            <div key={loc.id} data-map-ui className="contents">
              <PinMarker
                item={loc}
                x={loc.x}
                y={loc.y}
                tone={shown?.tone}
                label={shown?.label}
                badge={shown?.badge}
                aside={shown?.aside}
                raised={shown?.raised}
                selected={openPin === loc.id}
                onClick={() => setOpenPin((open) => (open === loc.id ? null : loc.id))}
              />
            </div>
          );
        }),
    [locations, pins, openPin],
  );

  const extraMarkers = (
    <>
      {layers}
      {pinMarkers}
      {meetup.mode === "active" && focus === "friend" ? meetup.marker : null}
      {(meetup.mode === "composing" || isMeetupFocused) && friendFinder.target?.marker}
      {friendFinder.extraMarkers}
    </>
  );

  const youAtPin =
    meetup.mode === "active" &&
    meetup.meetup !== null &&
    distanceM(displayPos, meetup.meetup) < 15;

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
    meetup.endMeetup();
  }, [meetup, switchFocus]);

  const handleStartPicking = useCallback(() => {
    switchFocus("friend");
    meetup.startPicking();
  }, [meetup, switchFocus]);

  const handleMeetupArrive = useCallback(() => {
    meetupWalk.stop();
    if (!meetup.meetup || everyoneHere) return;
    const arrivedSet = new Set(meetup.arrivedIds);
    const waitingNames = Object.entries(meetup.meetup.invites)
      .filter(([id, status]) => status !== "declined" && !arrivedSet.has(id))
      .map(([id]) => FRIENDS.find((f) => f.id === id)?.name)
      .filter((name): name is string => Boolean(name));
    if (waitingNames.length > 0) {
      toast(`Ai ajuns. Îi aștepți pe ${waitingNames.join(", ")}.`);
    }
  }, [everyoneHere, meetup.arrivedIds, meetup.meetup, meetupWalk]);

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
            {confirmedNames.join(", ")} · {meetup.meetup.time}
          </p>
        </div>
        <Button type="button" variant="default" className="w-full" onClick={handleEndMeetup}>
          Gata
        </Button>
      </div>
    ) : undefined;

  const friendWalkBtn = friendFinder.walking ? (
    <Button type="button" variant="secondary" className="w-full" onClick={friendFinder.stop}>
      Oprește
    </Button>
  ) : (
    <Button
      type="button"
      variant="default"
      className="w-full"
      disabled={!friendFinder.target || friendFinder.meeting !== null}
      onClick={friendFinder.begin}
    >
      Mergi spre {friendFinder.selectedFriend?.name ?? "prieten"}
    </Button>
  );

  const cardActions =
    meetup.mode === "composing" || everyoneHereBody ? undefined : isMeetupFocused ? (
      <>
        {meetup.inviteRow}
        <div className="flex flex-col gap-1.5">
          {meetupWalk.walking ? (
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={meetupWalk.stop}
            >
              Oprește
            </Button>
          ) : (
            <Button
              type="button"
              variant="default"
              className="w-full"
              onClick={meetupWalk.begin}
            >
              Mergi spre punct
            </Button>
          )}
          <Button type="button" variant="ghost" className="w-full" onClick={handleEndMeetup}>
            Anulează întâlnirea
          </Button>
        </div>
      </>
    ) : meetup.mode === "active" ? (
      <div className="flex flex-col gap-1.5">
        {friendWalkBtn}
        <Button type="button" variant="ghost" className="w-full" onClick={handleEndMeetup}>
          Anulează întâlnirea
        </Button>
      </div>
    ) : (
      friendWalkBtn
    );

  const cardTop = meetup.mode === "composing" ? undefined : friendFinder.cardTop;
  const cardBody =
    meetup.mode === "composing"
      ? meetup.composerBody
      : everyoneHereBody
        ? everyoneHereBody
        : isMeetupFocused
          ? undefined
          : friendFinder.cardBody;

  const handleMapClick = useCallback(
    (p: MapPoint) => {
      setOpenPin(null);
      if (meetup.mode === "picking") {
        switchFocus("friend");
        meetup.placeDraft(p);
        return;
      }
      setStart(p);
    },
    [meetup, switchFocus],
  );

  const handleArrive = useMemo(() => {
    if (isMeetupFocused) return handleMeetupArrive;
    if (meetup.mode === "composing" || meetup.mode === "picking") return undefined;
    return friendFinder.onArrive;
  }, [friendFinder.onArrive, handleMeetupArrive, isMeetupFocused, meetup.mode]);

  return (
    <div className={cn("relative h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h))] w-full", className)}>
      <RouteMap
        from={displayPos}
        target={activeTarget}
        fill
        extraMarkers={extraMarkers}
        quietMap={quietMap}
        cardTop={cardTop}
        cardBody={cardBody}
        cardActions={cardActions}
        cardClassName="md:inset-x-auto md:left-4 md:bottom-4 md:w-[380px]"
        onMapClick={handleMapClick}
        onArrive={handleArrive}
      />

      {meetup.mode === "idle" && (
        <div data-map-ui className="absolute top-3 left-3 z-40 flex flex-col items-start gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleStartPicking}>
            <MapPinPlus className="size-4" aria-hidden />
            Punct de întâlnire
          </Button>
          {controls}
        </div>
      )}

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
    </div>
  );
}

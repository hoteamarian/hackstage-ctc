"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Clock, EyeOff, Footprints, X } from "lucide-react";
import { toast } from "sonner";
import { clampPct } from "@/data/map";
import { Button } from "@/components/ui/button";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FRIEND_TONE_CLASS } from "./FriendMarker";
import { DEMO_SPEED_MPS, FRIENDS, type Friend, type FriendPosition } from "./friends";
import { getLocation, nearestLocation } from "./locations";
import { MEETUP_REPLIES, meetupTimeSlots, type InviteStatus, type Meetup } from "./meetup";
import { MeetupMarker } from "./MeetupMarker";
import { findPath, pointAlong, type RoutePath } from "./pathfinding";
import type { RouteTarget } from "./RouteMap";
import type { MapPoint } from "./use-simulated-walk";

export type MeetupMode = "idle" | "picking" | "composing" | "active";

interface MeetupWalker {
  path: RoutePath;
  startedAt: number;
}

const MEETUP_OFFSETS: readonly [number, number][] = [
  [0.6, 0],
  [-0.6, 0],
  [0, 0.6],
  [0, -0.6],
];
const MEETUP_WALK_SPEED_MPS = DEMO_SPEED_MPS * 1.5;

function isSharing(id: string): boolean {
  return FRIENDS.find((f) => f.id === id)?.sharing ?? false;
}

function fallbackStart(friend: Friend): MapPoint {
  const stopId = friend.itinerary[0]?.zoneId ?? "hype-play";
  const loc = getLocation(stopId) ?? getLocation("hype-play");
  return loc ? { x: loc.x, y: loc.y } : { x: 50, y: 50 };
}

export function useMeetup({
  from,
  getFriendPosition,
}: {
  from: MapPoint;
  getFriendPosition?: (id: string) => MapPoint | null;
}) {
  const [mode, setMode] = useState<MeetupMode>("idle");
  const [draft, setDraft] = useState<MapPoint | null>(null);
  const [meetup, setMeetup] = useState<Meetup | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [walkers, setWalkers] = useState<Record<string, MeetupWalker>>({});
  const [now, setNow] = useState(0);

  const timersRef = useRef<number[]>([]);
  const getFriendPosRef = useRef(getFriendPosition);

  useEffect(() => {
    getFriendPosRef.current = getFriendPosition;
  }, [getFriendPosition]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const startPicking = useCallback(() => {
    clearTimers();
    setWalkers({});
    setMeetup(null);
    setDraft(null);
    setMode("picking");
  }, [clearTimers]);

  const placeDraft = useCallback((p: MapPoint) => {
    const nextSlots = meetupTimeSlots(new Date());
    setSlots(nextSlots);
    setSelectedTime(nextSlots[0] ?? "22:00");
    setSelectedFriends([]);
    setDraft(p);
    setMode("composing");
  }, []);

  const cancel = useCallback(() => {
    clearTimers();
    setWalkers({});
    setDraft(null);
    setMeetup(null);
    setMode("idle");
  }, [clearTimers]);

  const endMeetup = useCallback(() => {
    clearTimers();
    setWalkers({});
    setDraft(null);
    setMeetup(null);
    setMode("idle");
  }, [clearTimers]);

  const anyWalkerMoving = useMemo(
    () =>
      Object.values(walkers).some(
        (w) => ((now - w.startedAt) / 1000) * MEETUP_WALK_SPEED_MPS < w.path.lengthM,
      ),
    [now, walkers],
  );

  useEffect(() => {
    if (mode !== "active" || !anyWalkerMoving) return;
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 200);
    return () => window.clearInterval(id);
  }, [anyWalkerMoving, mode]);

  const send = useCallback(() => {
    if (!draft || selectedFriends.length === 0) return;

    const near = nearestLocation(draft);
    const placeName = near ? `lângă ${near.name}` : "pe hartă";
    const invites: Record<string, InviteStatus> = {};
    for (const id of selectedFriends) {
      invites[id] = "pending";
    }

    const nextMeetup: Meetup = {
      x: draft.x,
      y: draft.y,
      placeName,
      time: selectedTime,
      invites,
      sentAt: Date.now(),
    };

    clearTimers();
    setWalkers({});
    setMeetup(nextMeetup);
    setDraft(null);
    setMode("active");

    for (const friendId of selectedFriends) {
      const reply = MEETUP_REPLIES[friendId];
      const friendIndex = FRIENDS.findIndex((f) => f.id === friendId);
      const friend = friendIndex >= 0 ? FRIENDS[friendIndex] : undefined;
      if (!reply || !friend) continue;

      const timer = window.setTimeout(() => {
        setMeetup((prev) =>
          prev
            ? {
                ...prev,
                invites: {
                  ...prev.invites,
                  [friendId]: reply.status,
                },
              }
            : prev,
        );
        if (reply.status === "accepted") {
          const [dx, dy] = MEETUP_OFFSETS[friendIndex % MEETUP_OFFSETS.length];
          const fromPt = getFriendPosRef.current?.(friendId) ?? fallbackStart(friend);
          const toPt = {
            x: clampPct(nextMeetup.x + dx),
            y: clampPct(nextMeetup.y + dy),
          };
          const path = findPath(fromPt, toPt);
          const startedAt = Date.now();
          setNow(startedAt);
          setWalkers((prev) => ({
            ...prev,
            [friendId]: { path, startedAt },
          }));
          toast(`${friend.name} a confirmat: ${reply.note}`);
        } else {
          toast(`${friend.name} nu poate: ${reply.note}`);
        }
      }, reply.afterMs);

      timersRef.current.push(timer);
    }
  }, [clearTimers, draft, selectedFriends, selectedTime]);

  /**
   * A friend on the way to the meeting point is shown on that way. One whose location is off stays off the map: the
   * walk still runs, so the row below can tell when they are there, but no position comes out of it.
   */
  const overridePosition = useCallback(
    (id: string, base: FriendPosition | null): FriendPosition | null => {
      if (mode !== "active") return base;
      if (!isSharing(id)) return base;
      const walker = walkers[id];
      if (!walker) return base;
      const traveled = Math.max(0, ((now - walker.startedAt) / 1000) * MEETUP_WALK_SPEED_MPS);
      const pos = pointAlong(walker.path, traveled);
      const walking = traveled < walker.path.lengthM;
      return {
        x: pos.x,
        y: pos.y,
        walking,
        atId: null,
        nextId: null,
        note: walking ? "merge spre punctul de întâlnire" : "a ajuns la punctul de întâlnire",
      };
    },
    [mode, now, walkers],
  );

  const arrivedIds = useMemo(() => {
    if (mode !== "active" || !meetup) return [];
    return Object.entries(meetup.invites)
      .filter(([id, status]) => {
        if (status !== "accepted") return false;
        const walker = walkers[id];
        if (!walker) return false;
        const traveled = Math.max(0, ((now - walker.startedAt) / 1000) * MEETUP_WALK_SPEED_MPS);
        return traveled >= walker.path.lengthM;
      })
      .map(([id]) => id);
  }, [meetup, mode, now, walkers]);

  const toggleFriend = useCallback((id: string) => {
    setSelectedFriends((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const marker = useMemo(() => {
    if (mode === "composing" && draft) {
      return <MeetupMarker x={draft.x} y={draft.y} time={selectedTime} draft />;
    }
    if (mode === "active" && meetup) {
      return <MeetupMarker x={meetup.x} y={meetup.y} time={meetup.time} />;
    }
    return null;
  }, [draft, meetup, mode, selectedTime]);

  const target: RouteTarget | null = useMemo(() => {
    if (mode === "composing" && draft) {
      return {
        key: "meetup-draft",
        name: "Punct de întâlnire",
        x: draft.x,
        y: draft.y,
        marker: <MeetupMarker x={draft.x} y={draft.y} time={selectedTime} draft />,
      };
    }
    if (mode === "active" && meetup) {
      return {
        key: "meetup",
        name: `Punct de întâlnire la ${meetup.time}`,
        x: meetup.x,
        y: meetup.y,
        detail: meetup.placeName,
        marker: <MeetupMarker x={meetup.x} y={meetup.y} time={meetup.time} />,
      };
    }
    return null;
  }, [draft, meetup, mode, selectedTime]);

  const composerBody = useMemo(() => {
    if (mode !== "composing" || !draft) return undefined;
    const near = nearestLocation(draft);
    const nearLabel = near ? `Lângă ${near.name}` : "Pe hartă";
    const distM = Math.round(findPath(from, draft).lengthM);

    return (
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-h3">Ne vedem aici</p>
          <p className="text-small tabular-nums text-muted-foreground">
            {nearLabel}, la {num(distM)} m de tine
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-small font-semibold">La ce oră?</p>
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-0.5">
            {slots.map((slot) => {
              const active = selectedTime === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedTime(slot)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex h-9 shrink-0 items-center rounded-full border px-3 text-xs font-semibold tabular-nums transition-colors duration-150 outline-none ui-focus:ring-2 ui-focus:ring-ring",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-input bg-background text-foreground ui-hover:bg-muted",
                  )}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-small font-semibold">Cu cine?</p>
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-0.5">
            {FRIENDS.map((f) => {
              const checked = selectedFriends.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-label={f.name}
                  aria-pressed={checked}
                  onClick={() => toggleFriend(f.id)}
                  className={cn(
                    "relative flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-background text-xs font-semibold transition-transform duration-150 outline-none ui-focus:ring-2 ui-focus:ring-ring",
                    FRIEND_TONE_CLASS[f.tone],
                    checked && "ring-2 ring-foreground",
                  )}
                >
                  <span>{f.initials}</span>
                  {checked && (
                    <span className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full border-2 border-card bg-success text-black">
                      <Check className="size-2.5 stroke-[3]" aria-hidden />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Button
            type="button"
            variant="default"
            size="lg"
            className="w-full"
            disabled={selectedFriends.length === 0}
            onClick={send}
          >
            Trimite invitația
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={cancel}>
            Anulează
          </Button>
        </div>
      </div>
    );
  }, [cancel, draft, from, mode, selectedFriends, selectedTime, send, slots, toggleFriend]);

  const inviteRow = useMemo(() => {
    if (mode !== "active" || !meetup) return null;
    const entries = Object.entries(meetup.invites);
    const acceptedEntries = entries.filter(([, st]) => st === "accepted");
    const arrivedSet = new Set(arrivedIds);
    const arrivedCount = acceptedEntries.filter(([id]) => arrivedSet.has(id)).length;

    return (
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {entries.map(([id, status]) => {
            const friend = FRIENDS.find((f) => f.id === id);
            if (!friend) return null;
            const walker = walkers[id];
            const traveled = walker
              ? Math.max(0, ((now - walker.startedAt) / 1000) * MEETUP_WALK_SPEED_MPS)
              : 0;
            const remainingM = walker ? Math.max(0, walker.path.lengthM - traveled) : 0;
            const isArrived = status === "accepted" && arrivedSet.has(id);

            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-1 text-xs font-semibold"
              >
                <span>{friend.initials}</span>
                {status === "pending" && (
                  <Clock className="size-3.5 text-muted-foreground" aria-label="În așteptare" />
                )}
                {status === "accepted" && !isArrived && !friend.sharing && (
                  // Location off: no distance either, it would tell where they are.
                  <EyeOff className="size-3.5 text-muted-foreground" aria-label="A confirmat, locația e oprită" />
                )}
                {status === "accepted" && !isArrived && friend.sharing && (
                  <span
                    className="inline-flex items-center gap-0.5 text-muted-foreground tabular-nums"
                    aria-label={`Pe drum, ${num(Math.max(1, Math.ceil(remainingM)))} m`}
                  >
                    <Footprints className="size-3.5" aria-hidden />
                    <span>{num(Math.max(1, Math.ceil(remainingM)))} m</span>
                  </span>
                )}
                {isArrived && (
                  <span
                    className="flex size-4 items-center justify-center rounded-full bg-success text-black"
                    aria-label="A ajuns"
                  >
                    <Check className="size-2.5 stroke-[3]" aria-hidden />
                  </span>
                )}
                {status === "declined" && (
                  <span
                    className="flex size-4 items-center justify-center rounded-full bg-muted text-muted-foreground"
                    aria-label="Nu poate"
                  >
                    <X className="size-2.5 stroke-[2.5]" aria-hidden />
                  </span>
                )}
              </span>
            );
          })}
        </div>
        <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
          {arrivedCount} din {acceptedEntries.length} au ajuns
        </span>
      </div>
    );
  }, [arrivedIds, meetup, mode, now, walkers]);

  return {
    mode,
    draft,
    meetup,
    startPicking,
    placeDraft,
    cancel,
    send,
    endMeetup,
    overridePosition,
    arrivedIds,
    marker,
    target,
    composerBody,
    inviteRow,
  };
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, EyeOff } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FRIEND_TONE_CLASS, FriendMarker } from "./FriendMarker";
import { FRIENDS, type FriendPosition } from "./friends";
import { getLocation, nearestLocation } from "./locations";
import { findPath } from "./pathfinding";
import type { RouteTarget } from "./RouteMap";
import { useChaseWalk, type MapPoint } from "./use-chase-walk";
import { useFriends } from "./use-friends";

export interface MeetingState {
  friendId: string;
  status: "pending" | "confirmed";
  at?: string;
}

export function useFriendFinder({
  start,
  paused = false,
  you,
  onFriendSelect,
  onPingFriend,
  cardTopLeading,
  highlightSelected = true,
  positionOverride,
}: {
  start: MapPoint;
  paused?: boolean;
  you?: { pos: MapPoint; stop: () => void };
  onFriendSelect?: (id: string) => void;
  onPingFriend?: (id: string) => void;
  cardTopLeading?: ReactNode;
  highlightSelected?: boolean;
  positionOverride?: (id: string, base: FriendPosition | null) => FriendPosition | null;
}) {
  const reduceMotion = useReducedMotion();
  const onFriendSelectRef = useRef(onFriendSelect);
  useEffect(() => {
    onFriendSelectRef.current = onFriendSelect;
  }, [onFriendSelect]);

  const [selectedFriendId, setSelectedFriendId] = useState("andrei");
  const [meeting, setMeeting] = useState<MeetingState | null>(null);
  const [met, setMet] = useState<Record<string, string>>({});
  const [snoozed, setSnoozed] = useState<Set<string>>(() => new Set());

  const { positions: basePositions } = useFriends({
    paused: paused || meeting?.status === "pending",
  });

  const positions = useMemo(() => {
    if (!positionOverride) return basePositions;
    const next: Record<string, FriendPosition | null> = {};
    for (const friend of FRIENDS) {
      next[friend.id] = positionOverride(friend.id, basePositions[friend.id] ?? null);
    }
    return next;
  }, [basePositions, positionOverride]);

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

  const ownWalk = useChaseWalk(start, you ? null : chaseTarget);
  const activePos = you ? you.pos : ownWalk.pos;

  // Unsnooze friends once the path distance to them exceeds 30 m.
  if (snoozed.size > 0) {
    let changed = false;
    const next = new Set<string>();
    for (const id of snoozed) {
      const fp = positions[id];
      if (!fp || findPath(activePos, fp).lengthM > 30) {
        changed = true;
      } else {
        next.add(id);
      }
    }
    if (changed) {
      setSnoozed(next);
    }
  }

  // Auto-dismiss confirmed meeting card after 3 seconds.
  useEffect(() => {
    if (meeting?.status !== "confirmed") return;
    const timer = window.setTimeout(() => {
      setMeeting(null);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [meeting?.status]);

  const selectFriend = useCallback((id: string) => {
    setSelectedFriendId(id);
    setMeeting((prev) => (prev && prev.friendId !== id ? null : prev));
    onFriendSelectRef.current?.(id);
  }, []);

  const target: RouteTarget | null = useMemo(() => {
    if (!selectedFriend || !selectedPos) return null;

    let detail: string | undefined;
    if (selectedFriend.id in met) {
      detail = `V-ați întâlnit la ${met[selectedFriend.id]}`;
    } else if (selectedPos.note) {
      detail = selectedPos.note;
    } else if (selectedPos.walking && selectedPos.nextId) {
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
  }, [met, selectedFriend, selectedPos]);

  const extraMarkers = useMemo(
    () =>
      FRIENDS.filter((f) => f.id !== selectedFriendId).map((f) => {
        const p = positions[f.id];
        if (!p) return null;
        return (
          <FriendMarker
            key={f.id}
            friend={f}
            x={p.x}
            y={p.y}
            walking={p.walking}
            onClick={f.sharing ? () => selectFriend(f.id) : undefined}
          />
        );
      }),
    [positions, selectFriend, selectedFriendId],
  );

  const cardTop = (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-0.5">
      {cardTopLeading}
      {FRIENDS.map((f) => {
        const isSelected = highlightSelected && f.id === selectedFriendId;
        const isMet = f.id in met;
        return (
          <button
            key={f.id}
            type="button"
            aria-label={f.name}
            aria-pressed={isSelected || undefined}
            onClick={() => {
              if (!f.sharing) {
                toast(
                  `${f.name} nu își arată locația acum.`,
                  onPingFriend
                    ? {
                        action: {
                          label: "Trimite ping",
                          onClick: () => onPingFriend(f.id),
                        },
                      }
                    : undefined,
                );
                return;
              }
              selectFriend(f.id);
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
            {isMet && (
              <span className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full border-2 border-card bg-success text-black">
                <Check className="size-2.5 stroke-[3]" aria-hidden />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const meetingFriend = meeting
    ? (FRIENDS.find((f) => f.id === meeting.friendId) ?? null)
    : null;

  const cardBody =
    meeting && meetingFriend ? (
      meeting.status === "pending" ? (
        <div className="flex flex-col gap-3 pt-1">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-background text-xs font-semibold",
                FRIEND_TONE_CLASS[meetingFriend.tone],
              )}
            >
              {meetingFriend.initials}
            </span>
            <div className="min-w-0">
              <p className="text-small text-muted-foreground">
                Ești lângă {meetingFriend.name}
              </p>
              <p className="text-h3">Te-ai întâlnit cu {meetingFriend.name}?</p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Button
              type="button"
              variant="default"
              size="lg"
              className="w-full"
              onClick={() => {
                const at = new Intl.DateTimeFormat("ro-RO", {
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(new Date());
                setMet((prev) => ({ ...prev, [meetingFriend.id]: at }));
                setMeeting({ friendId: meetingFriend.id, status: "confirmed", at });
              }}
            >
              Confirmă întâlnirea
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => {
                setSnoozed((prev) => {
                  const next = new Set(prev);
                  next.add(meetingFriend.id);
                  return next;
                });
                setMeeting(null);
              }}
            >
              Nu acum
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 py-2 text-center">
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
          <p className="text-h3">V-ați întâlnit!</p>
          <p className="text-small text-muted-foreground">
            {meetingFriend.name} la {meeting.at}
          </p>
        </div>
      )
    ) : undefined;

  const onArrive = useCallback(() => {
    if (you) {
      you.stop();
    } else {
      ownWalk.stop();
    }
    if (!selectedFriend) return;
    if (selectedFriend.id in met || snoozed.has(selectedFriend.id)) return;
    setMeeting({ friendId: selectedFriend.id, status: "pending" });
  }, [met, ownWalk, selectedFriend, snoozed, you]);

  const markMet = useCallback((ids: string[], at: string) => {
    if (ids.length === 0) return;
    setMet((prev) => {
      const next = { ...prev };
      for (const id of ids) {
        next[id] = at;
      }
      return next;
    });
  }, []);

  const resetMeetings = useCallback(() => {
    setMet({});
    setSnoozed(new Set());
    setMeeting(null);
  }, []);

  return {
    pos: activePos,
    walking: ownWalk.walking,
    begin: ownWalk.begin,
    stop: ownWalk.stop,
    reset: ownWalk.reset,
    selectedFriend,
    selectFriend,
    positions,
    target,
    extraMarkers,
    cardTop,
    cardBody,
    onArrive,
    meeting,
    markMet,
    resetMeetings,
  };
}

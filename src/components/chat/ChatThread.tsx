"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Hand, MapPin, SendHorizontal } from "lucide-react";
import { FRIEND_TONE_CLASS } from "@/components/map/FriendMarker";
import { FRIENDS } from "@/components/map/friends";
import { getLocation, nearestLocation } from "@/components/map/locations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { scheduleAutoReply } from "./auto-replies";
import { ME, markRead, sendMessage, useChat, type ChatMessage } from "./chat-store";

const TIME_FORMAT = new Intl.DateTimeFormat("ro-RO", {
  hour: "2-digit",
  minute: "2-digit",
});

function fallbackPointFor(friendId: string): { x: number; y: number } | null {
  const friend = FRIENDS.find((f) => f.id === friendId);
  const zoneId = friend?.itinerary[0]?.zoneId ?? "hype-play";
  const loc = getLocation(zoneId) ?? getLocation("hype-play");
  return loc ? { x: loc.x, y: loc.y } : null;
}

export interface ChatThreadProps {
  threadId: string;
  viewer: string;
  onShowLocation?: (loc: NonNullable<ChatMessage["loc"]>, msg: ChatMessage) => void;
  getMyPoint?: () => { x: number; y: number } | null;
  getFriendPoint?: (id: string) => { x: number; y: number } | null;
  onBack?: () => void;
}

export function ChatThread({
  threadId,
  viewer,
  onShowLocation,
  getMyPoint,
  getFriendPoint,
  onBack,
}: ChatThreadProps) {
  const allMessages = useChat();
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const friend = useMemo(
    () => FRIENDS.find((f) => f.id === threadId) ?? FRIENDS[0],
    [threadId],
  );

  const otherName = viewer === ME.id ? friend.name : ME.name;
  const otherInitials = viewer === ME.id ? friend.initials : ME.initials;
  const otherToneClass =
    viewer === ME.id ? FRIEND_TONE_CLASS[friend.tone] : "bg-foreground text-background";

  const defaultNearName = useMemo(() => {
    const fallback = fallbackPointFor(viewer);
    const near = fallback ? nearestLocation(fallback) : null;
    return near?.name ?? "scenă";
  }, [viewer]);

  const [liveNear, setLiveNear] = useState<{ viewer: string; name: string | null } | null>(null);
  const nearName = (liveNear?.viewer === viewer ? liveNear.name : null) ?? defaultNearName;

  const getMyPointRef = useRef(getMyPoint);
  useEffect(() => {
    getMyPointRef.current = getMyPoint;
  }, [getMyPoint]);

  useEffect(() => {
    if (viewer === ME.id) return;
    const updateNear = () => {
      const pt = getMyPointRef.current?.() ?? fallbackPointFor(viewer);
      const near = pt ? nearestLocation(pt) : null;
      setLiveNear({ viewer, name: near?.name ?? null });
    };
    const initTimer = window.setTimeout(updateNear, 0);
    const id = window.setInterval(updateNear, 2000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(id);
    };
  }, [viewer]);

  const messages = useMemo(
    () => allMessages.filter((m) => m.threadId === threadId),
    [allMessages, threadId],
  );

  useEffect(() => {
    markRead(threadId, viewer);
  }, [messages.length, threadId, viewer]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, threadId]);

  const resolveFriendPoint = useCallback(
    (id: string) => getFriendPoint?.(id) ?? fallbackPointFor(id),
    [getFriendPoint],
  );

  const dispatchText = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const sent = sendMessage({
        threadId,
        from: viewer,
        kind: "text",
        text: trimmed,
      });
      if (viewer === ME.id) {
        scheduleAutoReply(sent, resolveFriendPoint);
      }
    },
    [resolveFriendPoint, threadId, viewer],
  );

  const handlePing = useCallback(() => {
    const sent = sendMessage({
      threadId,
      from: viewer,
      kind: "ping",
      text: "Ping!",
    });
    if (viewer === ME.id) {
      scheduleAutoReply(sent, resolveFriendPoint);
    }
  }, [resolveFriendPoint, threadId, viewer]);

  const handleSendLocation = useCallback(() => {
    const pt = getMyPointRef.current?.() ?? fallbackPointFor(viewer) ?? { x: 50, y: 50 };
    const near = nearestLocation(pt);
    const label = near ? `lângă ${near.name}` : "pe hartă";
    sendMessage({
      threadId,
      from: viewer,
      kind: "location",
      text: `Aici sunt, ${label}.`,
      loc: { x: pt.x, y: pt.y, label },
    });
  }, [threadId, viewer]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    dispatchText(draft);
    setDraft("");
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-separator px-4 py-3">
        {onBack && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Înapoi"
            onClick={onBack}
            className="-ml-2 size-11 shrink-0 rounded-full"
          >
            <ArrowLeft className="size-4" aria-hidden />
          </Button>
        )}
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-background text-xs font-semibold",
            otherToneClass,
          )}
        >
          {otherInitials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{otherName}</p>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
        {messages.length === 0 ? (
          <p className="py-8 text-center text-small text-muted-foreground">
            Niciun mesaj încă. Scrie ceva sau trimite un ping.
          </p>
        ) : (
          messages.map((m) => {
            const isMine = m.from === viewer;
            const senderName =
              m.from === ME.id
                ? ME.name
                : (FRIENDS.find((f) => f.id === m.from)?.name ?? friend.name);
            const timeStr = TIME_FORMAT.format(new Date(m.at));

            if (m.kind === "ping") {
              return (
                <div key={m.id} className="flex flex-col items-center gap-0.5 py-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-medium text-foreground">
                    <Hand className="size-3.5 text-primary" aria-hidden />
                    <span>
                      {isMine ? "Ai dat ping" : `${senderName} ți-a dat ping`}
                    </span>
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">{timeStr}</span>
                </div>
              );
            }

            if (m.kind === "location") {
              return (
                <div
                  key={m.id}
                  className={cn("flex flex-col gap-1", isMine ? "items-end" : "items-start")}
                >
                  <div
                    className={cn(
                      "flex max-w-[82%] flex-col gap-2 rounded-2xl px-3 py-2 text-sm",
                      isMine
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface text-foreground",
                    )}
                  >
                    <div className="flex items-center gap-1.5 font-medium">
                      <MapPin className="size-4 shrink-0" aria-hidden />
                      <span>{m.loc?.label ?? m.text}</span>
                    </div>
                    {onShowLocation && m.loc && (
                      <Button
                        type="button"
                        variant={isMine ? "secondary" : "default"}
                        size="sm"
                        onClick={() => onShowLocation(m.loc!, m)}
                        className="w-full"
                      >
                        Arată pe hartă
                      </Button>
                    )}
                  </div>
                  <span className="px-1 text-xs tabular-nums text-muted-foreground">
                    {timeStr}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={m.id}
                className={cn("flex flex-col gap-1", isMine ? "items-end" : "items-start")}
              >
                <div
                  className={cn(
                    "max-w-[82%] rounded-2xl px-3 py-2 text-sm",
                    isMine
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface text-foreground",
                  )}
                >
                  {m.text}
                </div>
                <span className="px-1 text-xs tabular-nums text-muted-foreground">{timeStr}</span>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <div className="shrink-0 border-t border-separator bg-card p-3">
        <div className="no-scrollbar mb-2 flex items-center gap-2 overflow-x-auto pb-0.5">
          {viewer === ME.id ? (
            <>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handlePing}
                className="shrink-0"
              >
                <Hand className="size-3.5" aria-hidden />
                Ping
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => dispatchText("Unde ești?")}
                className="shrink-0"
              >
                Unde ești?
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => dispatchText("Vin acum")}
                className="shrink-0"
              >
                Vin acum
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  const pt = getMyPointRef.current?.() ?? fallbackPointFor(viewer);
                  const near = pt ? nearestLocation(pt) : null;
                  dispatchText(`Sunt lângă ${near?.name ?? nearName}`);
                }}
                className="shrink-0"
              >
                Sunt lângă {nearName}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleSendLocation}
                className="shrink-0"
              >
                <MapPin className="size-3.5" aria-hidden />
                Trimite locația
              </Button>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Scrie un mesaj..."
            enterKeyHint="send"
            aria-label="Mesaj"
            className="flex-1"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Trimite"
            disabled={!draft.trim()}
            className="size-12 shrink-0 rounded-full"
          >
            <SendHorizontal className="size-4" aria-hidden />
          </Button>
        </form>
      </div>
    </div>
  );
}

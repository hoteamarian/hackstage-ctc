"use client";

import { useEffect, useRef, type RefObject } from "react";
import { BellRing, X } from "lucide-react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { FRIEND_TONE_CLASS } from "@/components/map/FriendMarker";
import { FRIENDS } from "@/components/map/friends";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ME_ID, type Ping } from "./ping-store";

const TIME_FORMAT = new Intl.DateTimeFormat("ro-RO", {
  hour: "2-digit",
  minute: "2-digit",
});

interface PingAlertProps {
  ping: Ping | null;
  shakeRef: RefObject<HTMLElement | null>;
  onDismiss: () => void;
  onPingBack?: (fromId: string) => void;
  onShow?: (fromId: string) => void;
}

export function PingAlert({
  ping,
  shakeRef,
  onDismiss,
  onPingBack,
  onShow,
}: PingAlertProps) {
  const reduceMotion = useReducedMotion();
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  const pingId = ping?.id ?? null;

  useEffect(() => {
    if (!pingId) return;

    try {
      navigator.vibrate?.([200, 100, 200]);
    } catch {
      // Ignore on browsers without Vibration API (e.g. iOS Safari).
    }

    if (!reduceMotion && shakeRef.current) {
      animate(shakeRef.current, { x: [0, -8, 8, -6, 6, 0] }, { duration: 0.4 });
    }

    const timer = window.setTimeout(() => {
      onDismissRef.current();
    }, 6000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [pingId, reduceMotion, shakeRef]);

  const sender = ping
    ? ping.from === ME_ID
      ? { name: "Alex", initials: "AL", badgeClass: "bg-background text-foreground" }
      : (() => {
          const f = FRIENDS.find((item) => item.id === ping.from);
          return f
            ? { name: f.name, initials: f.initials, badgeClass: FRIEND_TONE_CLASS[f.tone] }
            : { name: ping.from, initials: "?", badgeClass: "bg-muted text-foreground" };
        })()
    : null;

  return (
    <AnimatePresence>
      {ping && sender && (
        <motion.div
          key={ping.id}
          role="status"
          aria-live="assertive"
          data-map-ui
          initial={reduceMotion ? false : { y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduceMotion ? undefined : { y: -16, opacity: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
          className="absolute inset-x-3 top-3 z-50 flex flex-col gap-2.5 rounded-xl bg-foreground p-3 text-background shadow-lg"
        >
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                sender.badgeClass,
              )}
            >
              {sender.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{sender.name} ți-a dat ping</p>
              <p className="text-xs tabular-nums opacity-70">
                {TIME_FORMAT.format(new Date(ping.at))}
              </p>
            </div>
            <button
              type="button"
              aria-label="Închide"
              onClick={onDismiss}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background/15 text-background outline-none ui-hover:bg-background/25 ui-focus:ring-2 ui-focus:ring-ring"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          {(onShow || onPingBack) && (
            <div className="flex flex-wrap items-center gap-2">
              {onShow && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    onShow(ping.from);
                    onDismiss();
                  }}
                >
                  Vezi pe hartă
                </Button>
              )}
              {onPingBack && (
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={() => {
                    onPingBack(ping.from);
                    onDismiss();
                  }}
                >
                  <BellRing className="size-3.5" aria-hidden />
                  Ping înapoi
                </Button>
              )}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

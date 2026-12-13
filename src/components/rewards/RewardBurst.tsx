"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { onReward, type RewardEvent } from "@/components/pass/pass-store";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ActiveBurst {
  id: number;
  event: RewardEvent;
  originX: number;
  originY: number;
  dx: number;
  dy: number;
  chipFading: boolean;
}

const COIN_INDICES = [0, 1, 2, 3, 4, 5, 6, 7] as const;

function formatRewardText(e: RewardEvent): string {
  return e.kind === "coins" ? `+${num(e.amount)} Beach, Coins!` : `+${num(e.amount)} XP`;
}

export function RewardBurst() {
  const reduceMotion = useReducedMotion();
  const reduceMotionRef = useRef(reduceMotion);
  const [active, setActive] = useState<ActiveBurst | null>(null);
  const [status, setStatus] = useState("");

  const queueRef = useRef<RewardEvent[]>([]);
  const playingRef = useRef(false);
  const burstIdRef = useRef(0);
  const timersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    reduceMotionRef.current = reduceMotion;
  }, [reduceMotion]);

  useEffect(() => {
    const timers = timersRef.current;

    const addTimer = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };

    const scheduleNext = () => {
      if (queueRef.current.length === 0) {
        playingRef.current = false;
        return;
      }
      playingRef.current = true;

      if (reduceMotionRef.current) {
        const next = queueRef.current.shift();
        if (!next) {
          playingRef.current = false;
          return;
        }
        setStatus(formatRewardText(next));
        if (next.kind === "coins") {
          window.dispatchEvent(new Event("fanpass:coin-landed"));
        }
        addTimer(scheduleNext, 0);
        return;
      }

      let sawDialog = false;
      const checkDialog = () => {
        if (document.querySelector('[role="dialog"]')) {
          sawDialog = true;
          addTimer(checkDialog, 250);
          return;
        }
        if (sawDialog) {
          addTimer(playNext, 150);
        } else {
          playNext();
        }
      };

      addTimer(checkDialog, 150);
    };

    const playNext = () => {
      const next = queueRef.current.shift();
      if (!next) {
        playingRef.current = false;
        return;
      }

      if (reduceMotionRef.current) {
        setStatus(formatRewardText(next));
        if (next.kind === "coins") {
          window.dispatchEvent(new Event("fanpass:coin-landed"));
        }
        scheduleNext();
        return;
      }

      const originX = window.innerWidth / 2;
      const originY = window.innerHeight * 0.55;
      const targetEl = document.querySelector("[data-coin-target]");
      const rect = targetEl?.getBoundingClientRect();
      const targetX =
        rect && rect.width > 0 && rect.height > 0
          ? rect.left + rect.width / 2
          : window.innerWidth - 40;
      const targetY =
        rect && rect.width > 0 && rect.height > 0 ? rect.top + rect.height / 2 : 32;

      burstIdRef.current += 1;
      const id = burstIdRef.current;

      setStatus(formatRewardText(next));
      setActive({
        id,
        event: next,
        originX,
        originY,
        dx: targetX - originX,
        dy: targetY - originY,
        chipFading: false,
      });

      addTimer(() => {
        setActive((prev) => (prev && prev.id === id ? { ...prev, chipFading: true } : prev));
        if (next.kind === "coins") {
          window.dispatchEvent(new Event("fanpass:coin-landed"));
          try {
            navigator.vibrate?.(20);
          } catch {
            // Ignore on browsers without Vibration API.
          }
        }
      }, 700);

      addTimer(() => {
        setActive((prev) => (prev && prev.id === id ? null : prev));
        scheduleNext();
      }, 1200);
    };

    const unsub = onReward((e) => {
      queueRef.current.push(e);
      if (!playingRef.current) {
        scheduleNext();
      }
    });

    return () => {
      unsub();
      for (const id of timers) {
        window.clearTimeout(id);
      }
      timers.clear();
      queueRef.current = [];
      playingRef.current = false;
    };
  }, []);

  return (
    <>
      <div role="status" className="sr-only">
        {status}
      </div>
      {active && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[60]">
          {active.event.kind === "coins" &&
            COIN_INDICES.map((i) => {
              const midX = active.dx / 2 + ((i % 4) - 1.5) * 40;
              const midY = active.dy / 2 - 60 - (i % 3) * 20;
              return (
                <motion.span
                  key={`${active.id}-coin-${i}`}
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{
                    x: [0, midX, active.dx],
                    y: [0, midY, active.dy],
                    opacity: [1, 1, 0],
                  }}
                  transition={{
                    duration: 0.7,
                    delay: i * 0.04,
                    ease: "easeIn",
                    times: [0, 0.5, 1],
                  }}
                  style={{ left: active.originX - 8, top: active.originY - 8 }}
                  className="fixed size-4 rounded-full border-2 border-black/15 bg-brand-gold"
                />
              );
            })}

          <div
            style={{ left: active.originX, top: active.originY }}
            className="fixed -translate-x-1/2 -translate-y-1/2"
          >
            <motion.div
              key={`${active.id}-chip`}
              initial={{ scale: 0.6, opacity: 0, y: 0 }}
              animate={
                active.chipFading
                  ? { scale: 1, opacity: 0, y: -20 }
                  : { scale: 1, opacity: 1, y: 0 }
              }
              transition={
                active.chipFading
                  ? { duration: 0.3, ease: "easeOut" }
                  : { type: "spring", stiffness: 420, damping: 24 }
              }
              className={cn(
                "rounded-full px-4 py-2 text-base font-bold whitespace-nowrap",
                active.event.kind === "coins"
                  ? "bg-foreground text-background"
                  : "bg-primary text-primary-foreground",
              )}
            >
              {formatRewardText(active.event)}
            </motion.div>
          </div>
        </div>
      )}
    </>
  );
}

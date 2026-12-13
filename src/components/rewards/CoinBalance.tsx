"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import NumberFlow from "@number-flow/react";
import { animate, motion, useReducedMotion } from "motion/react";
import { FAN_ROUTES } from "@/components/nav";
import { onReward, usePass } from "@/components/pass/pass-store";
import { num } from "@/lib/format";

export function CoinBalance() {
  const { coins } = usePass();
  const reduceMotion = useReducedMotion();
  const [held, setHeld] = useState<number | null>(null);
  const coinsRef = useRef(coins);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    coinsRef.current = coins;
  }, [coins]);

  useEffect(() => {
    const clearHoldTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const unsub = onReward((e) => {
      if (e.kind !== "coins" || reduceMotion) return;
      setHeld((prev) => (prev !== null && prev < coinsRef.current ? prev : coinsRef.current));
      clearHoldTimer();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setHeld(null);
      }, 15000);
    });

    const onLanded = () => {
      clearHoldTimer();
      setHeld(null);
      if (!reduceMotion && wrapperRef.current) {
        animate(wrapperRef.current, { scale: [1, 1.18, 1] }, { duration: 0.4 });
      }
    };

    window.addEventListener("fanpass:coin-landed", onLanded);
    return () => {
      unsub();
      window.removeEventListener("fanpass:coin-landed", onLanded);
      clearHoldTimer();
    };
  }, [reduceMotion]);

  const shown = reduceMotion || held === null || coins <= held ? coins : held;

  return (
    <motion.span ref={wrapperRef} className="inline-flex">
      <Link
        href={FAN_ROUTES.pass}
        data-coin-target
        aria-label={`Ai ${num(coins)} Beach, Coins!`}
        className="flex h-9 items-center gap-1.5 rounded-full border-2 border-foreground px-3 text-sm font-semibold tabular-nums transition-colors duration-150 ui-hover:bg-muted ui-focus:ring-2 ui-focus:ring-ring"
      >
        <span aria-hidden className="size-3 shrink-0 rounded-full bg-brand-gold" />
        <NumberFlow value={shown} locales="ro-RO" />
        <span className="hidden md:inline">Beach, Coins!</span>
      </Link>
    </motion.span>
  );
}

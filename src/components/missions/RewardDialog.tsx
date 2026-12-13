"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Coins, Gift } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { IconCircle } from "@/components/icon-circle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Sponsor } from "@/data/missions";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SponsorBadge } from "./SponsorBadge";
import { FAN_ROUTES } from "@/components/nav";

const CONFETTI_COLORS = [
  "bg-primary",
  "bg-brand-gold",
  "bg-brand-blue",
  "bg-brand-purple",
  "bg-success",
] as const;

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  leftPct: 4 + ((idx * 17) % 92),
  delay: (idx % 6) * 0.06,
  driftX: ((idx % 5) - 2) * 14,
  rotate: ((idx % 4) - 1.5) * 140,
  colorClass: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
}));

/** How long after the dialog opens the sum appears. */
const REVEAL_DELAY_MS = 600;

interface RewardDialogProps {
  reward: { title: string; coins: number } | null;
  sponsor: Sponsor | null;
  voucher: string | null;
  onClose: () => void;
}

export function RewardDialog({ reward, sponsor, voucher, onClose }: RewardDialogProps) {
  const reduceMotion = useReducedMotion();
  // The sum pops in once the dialog has opened (no count from 0: rolling 0 → 50 slid a "5" in front of the "0").
  // The reward is compared by what it says, not by identity: the parent re-renders with the festival's clock and
  // passes a new object each time.
  const rewardKey = reward ? `${reward.title}|${reward.coins}` : null;
  const [shownKey, setShownKey] = useState<string | null>(null);

  useEffect(() => {
    if (rewardKey === null || reduceMotion) return;
    const id = window.setTimeout(() => setShownKey(rewardKey), REVEAL_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [reduceMotion, rewardKey]);

  const revealed = reward !== null && (reduceMotion || shownKey === rewardKey);

  return (
    <Dialog
      open={reward !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="overflow-hidden">
        {reward && !reduceMotion && (
          <div
            key={reward.title}
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {CONFETTI_PIECES.map((piece) => (
              <motion.span
                key={piece.id}
                initial={{ y: -16, x: 0, rotate: 0, opacity: 1 }}
                animate={{
                  y: 260,
                  x: piece.driftX,
                  rotate: piece.rotate,
                  opacity: 0,
                }}
                transition={{
                  duration: 1.5,
                  delay: piece.delay,
                  ease: "easeOut",
                }}
                style={{ left: `${piece.leftPct}%` }}
                className={cn("absolute top-0 h-2.5 w-1.5 rounded-xs", piece.colorClass)}
              />
            ))}
          </div>
        )}

        <DialogHeader className="relative items-center text-center">
          <IconCircle icon={Coins} tone="dark" size="lg" />
          <DialogTitle className="text-h3">{reward?.title ?? ""}</DialogTitle>
          {sponsor ? (
            <DialogDescription className="flex items-center justify-center gap-1.5">
              <SponsorBadge sponsor={sponsor} size="sm" />
              <span>Oferit de {sponsor.name}</span>
            </DialogDescription>
          ) : (
            <DialogDescription>Misiune validată.</DialogDescription>
          )}
        </DialogHeader>

        {reward && (
          <div className="relative flex flex-col items-center gap-2 text-center">
            <motion.p
              initial={false}
              animate={revealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
              transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 18 }}
              className="text-3xl font-bold leading-tight tabular-nums sm:text-4xl"
            >
              +{num(reward.coins)} Beach, Coins!
            </motion.p>
            {voucher && (
              <p className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-3 py-2 text-sm font-semibold">
                <Gift className="size-4 shrink-0" aria-hidden />
                <span>Voucher nou: {voucher}</span>
              </p>
            )}
          </div>
        )}

        <DialogFooter className="relative flex-col gap-2 sm:flex-col">
          {voucher && (
            <Link
              href={FAN_ROUTES.orders}
              onClick={onClose}
              className={cn(buttonVariants({ variant: "secondary", size: "default" }), "w-full")}
            >
              Vezi voucherul
            </Link>
          )}
          <Button type="button" variant="default" size="default" className="w-full" onClick={onClose}>
            Închide
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import NumberFlow from "@number-flow/react";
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

interface RewardDialogProps {
  reward: { kind: "mission" | "hunt"; title: string; coins: number } | null;
  sponsor: Sponsor | null;
  voucher: string | null;
  onClose: () => void;
}

export function RewardDialog({ reward, sponsor, voucher, onClose }: RewardDialogProps) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState<{
    reward: RewardDialogProps["reward"];
    coins: number;
  }>({
    reward: null,
    coins: 0,
  });

  useEffect(() => {
    if (!reward || reduceMotion) return;
    const id = window.setTimeout(() => {
      setShown({ reward, coins: reward.coins });
    }, 250);
    return () => window.clearTimeout(id);
  }, [reduceMotion, reward]);

  const isMission = reward?.kind === "mission";
  const shownCoins =
    !reward ? 0 : reduceMotion ? reward.coins : shown.reward === reward ? shown.coins : 0;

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
          <DialogTitle className="text-h3">{isMission ? "Misiune făcută" : (reward?.title ?? "")}</DialogTitle>
          {isMission && (
            <DialogDescription className="font-semibold text-foreground">{reward?.title}</DialogDescription>
          )}
          {sponsor &&
            (isMission ? (
              <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
                <SponsorBadge sponsor={sponsor} size="sm" />
                <span>Oferită de {sponsor.name}</span>
              </p>
            ) : (
              <DialogDescription className="flex items-center justify-center gap-1.5">
                <SponsorBadge sponsor={sponsor} size="sm" />
                <span>Oferit de {sponsor.name}</span>
              </DialogDescription>
            ))}
        </DialogHeader>

        {reward && (
          <div className="relative flex flex-col items-center gap-2 text-center">
            <p className="text-3xl font-bold leading-tight tabular-nums sm:text-4xl">
              +<NumberFlow value={shownCoins} locales="ro-RO" /> Beach, Coins!
            </p>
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

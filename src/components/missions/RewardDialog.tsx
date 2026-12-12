"use client";

import { Award } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";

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
  reward: { title: string; coins: number } | null;
  onClose: () => void;
}

export function RewardDialog({ reward, onClose }: RewardDialogProps) {
  const reduceMotion = useReducedMotion();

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
          <div className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Award className="size-6" aria-hidden />
          </div>
          <DialogTitle className="text-h3">{reward?.title ?? ""}</DialogTitle>
          <DialogDescription>Misiune validată.</DialogDescription>
        </DialogHeader>

        {reward && (
          <p className="relative text-center text-h2 tabular-nums">
            +{num(reward.coins)} Beach, Coins!
          </p>
        )}

        <DialogFooter className="relative sm:justify-center">
          <Button type="button" variant="default" size="default" className="w-full" onClick={onClose}>
            Super
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

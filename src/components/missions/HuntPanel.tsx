"use client";

import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { toast } from "sonner";
import { HotColdMeter } from "@/components/map/HotColdMeter";
import { getLocation } from "@/components/map/locations";
import {
  advanceHunt,
  buyHuntHint,
  startHunt,
  type HuntProgress,
} from "@/components/pass/pass-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HUNT } from "@/data/hunt";
import { GPS_RADIUS_M, VALIDATION_LABEL, sponsorOf } from "@/data/missions";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { MissionValidation } from "./MissionValidation";
import { SponsorBadge } from "./SponsorBadge";

interface HuntPanelProps {
  hunt: HuntProgress;
  coins: number;
  distanceM: number;
  walk: {
    walking: boolean;
    begin: () => void;
    stop: () => void;
  };
  onFound?: () => void;
  onFinished: (coins: number, voucher: string | null) => void;
}

export function HuntPanel({
  hunt,
  coins,
  distanceM,
  walk,
  onFound,
  onFinished,
}: HuntPanelProps) {
  const [validating, setValidating] = useState(false);
  const [prevStep, setPrevStep] = useState(hunt.step);
  const [foundDialog, setFoundDialog] = useState<{
    placeName: string;
    nextStepNum: number;
  } | null>(null);

  if (prevStep !== hunt.step) {
    setPrevStep(hunt.step);
    setValidating(false);
  }

  const sponsor = sponsorOf(HUNT.sponsorId);
  const currentStep =
    hunt.started && !hunt.finished ? (HUNT.steps[hunt.step] ?? null) : null;
  const inRange = Math.round(distanceM) <= GPS_RADIUS_M;

  const handleStepDone = () => {
    if (!currentStep) return;
    const completedStep = hunt.step;
    const placeName = getLocation(currentStep.placeId)?.name ?? "loc";
    const res = advanceHunt();
    setValidating(false);

    if (res.finished) {
      onFinished(res.coins, res.voucher);
    } else {
      setFoundDialog({
        placeName,
        nextStepNum: completedStep + 2,
      });
    }
  };

  return (
    <div className="flex max-h-[38dvh] flex-col gap-3 overflow-y-auto overscroll-contain pr-0.5">
      <div
        className={cn(
          "flex shrink-0 items-center gap-3 rounded-lg p-3",
          sponsor.colorClass,
          sponsor.fgClass,
        )}
      >
        <SponsorBadge sponsor={sponsor} size="lg" className="ring-2 ring-white/60" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            Treasure hunt oferit de {sponsor.name}
          </p>
          <p className="truncate text-xs opacity-85">{sponsor.tagline}</p>
        </div>
      </div>

      {!hunt.started ? (
        <div className="flex flex-col gap-2.5">
          <div>
            <h2 className="text-h3">{HUNT.title}</h2>
            <p className="mt-1 text-small text-muted-foreground">
              Fiecare indiciu arată o zonă, nu locul exact. Premiu: {num(HUNT.coins)} Beach, Coins! și {HUNT.voucher}.
            </p>
          </div>
          <Button type="button" variant="default" className="w-full" onClick={startHunt}>
            Pornește hunt-ul
          </Button>
        </div>
      ) : hunt.finished ? (
        <div className="rounded-xl bg-surface p-3.5 text-sm font-semibold">
          Hunt terminat. Ai găsit comoara.
        </div>
      ) : (
        currentStep && (
          <div className="flex flex-col gap-3">
            <div className="rounded-xl bg-foreground p-4 text-background">
              <p className="text-xs opacity-75 tabular-nums">
                Indiciul {hunt.step + 1} din {HUNT.steps.length}
              </p>
              <p className="mt-1 text-sm font-medium leading-snug">„{currentStep.clue}”</p>
              <p className="mt-2 text-xs opacity-70">Indiciu oferit de {sponsor.name}</p>
            </div>

            <HotColdMeter distanceM={distanceM} />

            {walk.walking ? (
              <Button type="button" variant="secondary" className="w-full" onClick={walk.stop}>
                Oprește
              </Button>
            ) : (
              <Button type="button" variant="outline" className="w-full" onClick={walk.begin}>
                Mergi spre zonă
              </Button>
            )}

            {validating ? (
              <MissionValidation
                validation={currentStep.validation}
                distanceM={distanceM}
                onDone={handleStepDone}
              />
            ) : (
              <Button
                type="button"
                variant="default"
                className="w-full"
                disabled={!inRange}
                onClick={() => {
                  onFound?.();
                  setValidating(true);
                }}
              >
                Am găsit locul
              </Button>
            )}

            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={hunt.hint || coins < HUNT.hintCost}
              onClick={() => {
                if (buyHuntHint()) {
                  toast(`Indiciu extra activ (−${HUNT.hintCost} Beach, Coins!)`);
                }
              }}
            >
              {hunt.hint
                ? "Indiciu extra folosit"
                : `Indiciu extra · ${num(HUNT.hintCost)} Beach, Coins!`}
            </Button>

            <p className="text-xs text-muted-foreground">
              Atinge harta ca să te muți în zonă.
            </p>
          </div>
        )
      )}

      <div className="flex flex-col gap-1.5 border-t border-separator pt-2.5">
        {HUNT.steps.map((step, idx) => {
          const isDone = hunt.finished || (hunt.started && idx < hunt.step);
          const isCurrent = hunt.started && !hunt.finished && idx === hunt.step;
          const locName = getLocation(step.placeId)?.name ?? step.placeId;

          return (
            <div
              key={step.placeId}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border border-card-border bg-card px-3 py-2 text-sm",
                isCurrent && "border-primary ring-1 ring-primary",
                !isDone && !isCurrent && "opacity-50",
              )}
            >
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums",
                  isDone
                    ? "bg-brand-gold text-black"
                    : isCurrent
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {isDone ? (
                  <Check className="size-3.5 stroke-[2.5]" aria-hidden />
                ) : !isCurrent ? (
                  <Lock className="size-3.5" aria-hidden />
                ) : (
                  idx + 1
                )}
              </span>

              <div className="min-w-0 flex-1">
                {isDone ? (
                  <p className="truncate font-medium">{locName}</p>
                ) : isCurrent ? (
                  <p className="truncate font-medium">
                    Pasul curent · {VALIDATION_LABEL[step.validation]}
                  </p>
                ) : (
                  <p className="truncate text-xs text-muted-foreground">
                    {idx === 0 ? "Se deblochează la pornire" : `Se deblochează după pasul ${idx}`}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Dialog
        open={foundDialog !== null}
        onOpenChange={(open) => {
          if (!open) setFoundDialog(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-h3">
              Ai găsit: {foundDialog?.placeName ?? ""}
            </DialogTitle>
            <DialogDescription>
              {foundDialog ? `Pasul ${foundDialog.nextStepNum} s-a deblocat.` : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="default"
              className="w-full"
              onClick={() => setFoundDialog(null)}
            >
              Spre indiciul următor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

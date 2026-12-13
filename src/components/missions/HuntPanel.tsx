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
import { sponsorOf, useCatalog } from "@/components/catalog/catalog-store";
import { GPS_RADIUS_M, VALIDATION_LABEL } from "@/data/missions";
import { count, num } from "@/lib/format";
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

  const { hunt: catalogHunt } = useCatalog();
  const sponsor = sponsorOf(catalogHunt.sponsorId);
  const currentStep =
    hunt.started && !hunt.finished ? (catalogHunt.steps[hunt.step] ?? null) : null;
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
    <div className="flex max-h-[38dvh] flex-col gap-3 overflow-y-auto overscroll-contain pr-0.5 md:max-h-none md:overflow-visible">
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
            <h2 className="text-h3">{catalogHunt.title}</h2>
            <p className="mt-1 text-small text-muted-foreground">
              Găsești {count(catalogHunt.steps.length, "loc", "locuri")} după indicii. Primești{" "}
              {num(catalogHunt.coins)} Beach, Coins! și o{" "}
              {catalogHunt.voucher.charAt(0).toLowerCase()}
              {catalogHunt.voucher.slice(1)}.
            </p>
          </div>
          <Button type="button" variant="default" className="w-full" onClick={startHunt}>
            Pornește treasure hunt-ul
          </Button>
        </div>
      ) : hunt.finished ? (
        <div className="rounded-xl bg-surface p-3.5 text-sm font-semibold">
          Ai găsit toate locurile.
        </div>
      ) : (
        currentStep && (
          <div className="flex flex-col gap-3">
            <div className="rounded-xl bg-foreground p-4 text-background">
              <p className="text-xs opacity-75 tabular-nums">
                Indiciul {hunt.step + 1} din {catalogHunt.steps.length}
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
              disabled={hunt.hint || coins < catalogHunt.hintCost}
              onClick={() => {
                if (buyHuntHint()) {
                  toast(`Indiciu extra (−${num(catalogHunt.hintCost)} Beach, Coins!)`);
                }
              }}
            >
              {hunt.hint
                ? "Indiciu extra activat"
                : `Cumpără un indiciu (${num(catalogHunt.hintCost)} Beach, Coins!)`}
            </Button>
          </div>
        )
      )}

      <div className="flex flex-col gap-1.5 border-t border-separator pt-2.5">
        {catalogHunt.steps.map((step, idx) => {
          const isDone = hunt.finished || (hunt.started && idx < hunt.step);
          const isCurrent = hunt.started && !hunt.finished && idx === hunt.step;
          const locName = getLocation(step.placeId)?.name ?? step.placeId;

          return (
            <div
              key={step.placeId}
              className={cn(
                "flex items-center gap-3 rounded-2xl bg-card px-3.5 py-2.5 text-sm",
                isCurrent ? "border-2 border-foreground" : "border border-card-border",
                !isDone && !isCurrent && "opacity-50",
              )}
            >
              <span className="shrink-0 text-2xl font-bold tabular-nums text-muted-foreground">
                {String(idx + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0 flex-1">
                {isDone ? (
                  <p className="truncate font-medium">{locName}</p>
                ) : isCurrent ? (
                  <p className="truncate font-medium">
                    Pasul curent: {VALIDATION_LABEL[step.validation]}
                  </p>
                ) : (
                  <p className="truncate text-xs text-muted-foreground">
                    {idx === 0 ? "Se deblochează la pornire" : `Se deblochează după pasul ${idx}`}
                  </p>
                )}
              </div>

              {isDone ? (
                <Check className="size-4 shrink-0 stroke-[2.5] text-foreground" aria-hidden />
              ) : !isCurrent ? (
                <Lock className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              ) : null}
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

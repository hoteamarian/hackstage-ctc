"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { VALIDATION_LABEL, type Mission, type Sponsor, type Validation } from "@/data/missions";
import {
  newId,
  upsertMission,
  validateMission,
} from "@/components/catalog/catalog-store";
import { minuteToTime, scheduleLabel, timeToMinute } from "@/components/catalog/mission-schedule";
import { getLocations } from "@/components/map/locations";
import { MissionCard } from "@/components/missions/MissionCard";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

const SELECT_CLASS =
  "h-12 w-full rounded-md border border-input bg-background px-3 text-base text-foreground outline-none transition-colors duration-150 ui-focus:border-ring ui-focus:ring-2 ui-focus:ring-ring";

const VALIDATIONS: Validation[] = ["qr", "staff", "gps", "quiz"];

interface MissionFormProps {
  mission: Mission | "new" | null;
  draft?: Omit<Mission, "id">;
  draftKey?: number;
  sponsors: Sponsor[];
  onClose: () => void;
}

export function MissionForm({
  mission,
  draft,
  draftKey,
  sponsors,
  onClose,
}: MissionFormProps) {
  const isNew = mission === "new";
  const formKey =
    mission === null
      ? "closed"
      : isNew
        ? `new-${draftKey ?? "plain"}`
        : mission.id;

  return (
    <Sheet
      open={mission !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent className="lg:w-[min(60rem,calc(100%-2rem))]">
        <SheetHeader
          title={isNew ? "Adaugă misiune" : "Editează misiunea"}
          description="Modificarea apare imediat în aplicația de fan."
        />
        {mission !== null && (
          <MissionFormFields
            key={formKey}
            initial={isNew ? null : mission}
            draft={isNew ? draft : undefined}
            sponsors={sponsors}
            onClose={onClose}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function MissionFormFields({
  initial,
  draft,
  sponsors,
  onClose,
}: {
  initial: Mission | null;
  draft?: Omit<Mission, "id">;
  sponsors: Sponsor[];
  onClose: () => void;
}) {
  const sortedLocations = useMemo(
    () => [...getLocations()].sort((a, b) => a.name.localeCompare(b.name, "ro")),
    [],
  );

  const seed = initial ?? draft ?? null;
  const [sponsorId, setSponsorId] = useState(
    seed?.sponsorId ?? sponsors[0]?.id ?? "nibiru",
  );
  const [title, setTitle] = useState(seed?.title ?? "");
  const [placeId, setPlaceId] = useState(
    seed?.placeId ?? sortedLocations[0]?.id ?? "",
  );
  const [validation, setValidation] = useState<Validation>(
    seed?.validation ?? "qr",
  );
  const [coinsText, setCoinsText] = useState(
    seed ? String(seed.coins) : "50",
  );
  const [allEvening, setAllEvening] = useState(seed ? seed.schedule === null : true);
  const [fromTime, setFromTime] = useState(
    seed?.schedule ? minuteToTime(seed.schedule.from) : "22:00",
  );
  const [toTime, setToTime] = useState(
    seed?.schedule ? minuteToTime(seed.schedule.to) : "02:00",
  );
  const [voucherText, setVoucherText] = useState(seed?.voucher ?? "");
  const [description, setDescription] = useState(seed?.description ?? "");
  const [adultOnly, setAdultOnly] = useState(seed?.adultOnly ?? false);
  const [errors, setErrors] = useState<string[]>([]);

  const buildCandidate = (id: string): Mission => {
    const parsedCoins = coinsText.trim() === "" ? NaN : Number(coinsText);
    const trimmedVoucher = voucherText.trim();
    const fromMin = timeToMinute(fromTime);
    const toMin = timeToMinute(toTime);
    const schedule = allEvening
      ? null
      : fromMin !== null && toMin !== null
        ? { from: fromMin, to: toMin }
        : { from: 0, to: 0 };

    return {
      id,
      sponsorId,
      title: title.trim(),
      placeId,
      validation,
      coins: parsedCoins,
      schedule,
      paused: seed?.paused ?? false,
      voucher: trimmedVoucher === "" ? null : trimmedVoucher,
      description: description.trim(),
      adultOnly,
    };
  };

  const previewCandidate = buildCandidate(initial?.id ?? "preview");
  const previewCoins = Number.isFinite(previewCandidate.coins)
    ? Math.max(0, Math.round(previewCandidate.coins))
    : 0;
  const selectedSponsor =
    sponsors.find((s) => s.id === sponsorId) ?? sponsors[0]!;
  const selectedPlaceName =
    sortedLocations.find((loc) => loc.id === placeId)?.name ?? placeId;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const candidate = buildCandidate(initial?.id ?? newId("m"));

    const nextErrors = validateMission(candidate, sponsors);
    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      return;
    }

    upsertMission(candidate);
    toast("Misiunea a fost salvată");
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <SheetBody className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6">
        <div className="flex flex-col items-center gap-2 lg:col-start-2 lg:row-start-1 lg:sticky lg:top-0 lg:self-start">
          <p className="w-full max-w-[340px] text-xs font-semibold text-muted-foreground">
            Așa o vede fanul
          </p>
          <div className="w-full max-w-[340px] rounded-[1.75rem] border-4 border-foreground/80 bg-card p-3">
            <MissionCard
              mission={previewCandidate}
              sponsor={selectedSponsor}
              windowLabel={scheduleLabel(previewCandidate)}
              distanceLabel={null}
              coins={previewCoins}
              showAdultBadge={adultOnly}
            />
          </div>
          <p className="w-full max-w-[340px] text-xs text-muted-foreground">
            Pe hartă: pin la {selectedPlaceName}.
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:col-start-1 lg:row-start-1">
        <Field label="Sponsor" htmlFor="mission-sponsor">
          <select
            value={sponsorId}
            onChange={(e) => setSponsorId(e.target.value)}
            className={SELECT_CLASS}
          >
            {sponsors.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Titlu" htmlFor="mission-title">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. Gustă noua Bulbuc Zero"
          />
        </Field>

        <Field label="Locul de pe hartă" htmlFor="mission-place">
          <select
            value={placeId}
            onChange={(e) => setPlaceId(e.target.value)}
            className={SELECT_CLASS}
          >
            {sortedLocations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Validare" htmlFor="mission-validation">
          <select
            value={validation}
            onChange={(e) => setValidation(e.target.value as Validation)}
            className={SELECT_CLASS}
          >
            {VALIDATIONS.map((v) => (
              <option key={v} value={v}>
                {VALIDATION_LABEL[v]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Beach, Coins!" htmlFor="mission-coins">
          <Input
            type="number"
            min={0}
            max={1000}
            step={1}
            value={coinsText}
            onChange={(e) => setCoinsText(e.target.value)}
          />
        </Field>

        <div className="flex flex-col gap-3">
          <label
            htmlFor="mission-all-evening"
            className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-semibold"
          >
            <input
              id="mission-all-evening"
              type="checkbox"
              checked={allEvening}
              onChange={(e) => setAllEvening(e.target.checked)}
              className="size-4 accent-primary"
            />
            Toată seara
          </label>

          {!allEvening && (
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-3">
                <Field label="De la" htmlFor="mission-from">
                  <Input
                    type="time"
                    value={fromTime}
                    onChange={(e) => setFromTime(e.target.value)}
                  />
                </Field>
                <Field label="Până la" htmlFor="mission-to">
                  <Input
                    type="time"
                    value={toTime}
                    onChange={(e) => setToTime(e.target.value)}
                  />
                </Field>
              </div>
              <p className="text-xs text-muted-foreground">
                Orele de după miezul nopții (00:00–07:59) sunt din aceeași noapte.
              </p>
            </div>
          )}
        </div>

        <Field label="Voucher" htmlFor="mission-voucher" hint="Opțional. Lasă gol dacă nu are.">
          <Input
            value={voucherText}
            onChange={(e) => setVoucherText(e.target.value)}
          />
        </Field>

        <Field label="Descriere" htmlFor="mission-description">
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>

        <label
          htmlFor="mission-adult"
          className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-semibold"
        >
          <input
            id="mission-adult"
            type="checkbox"
            checked={adultOnly}
            onChange={(e) => setAdultOnly(e.target.checked)}
            className="size-4 accent-primary"
          />
          Doar 18+
        </label>

        {errors.length > 0 && (
          <div role="alert" className="flex flex-col gap-1 text-small text-danger">
            {errors.map((err) => (
              <p key={err}>{err}</p>
            ))}
          </div>
        )}
        </div>
      </SheetBody>

      <SheetFooter className="flex items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Anulează
        </Button>
        <Button type="submit" variant="default">
          Salvează
        </Button>
      </SheetFooter>
    </form>
  );
}

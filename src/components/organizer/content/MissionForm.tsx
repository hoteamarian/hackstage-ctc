"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { VALIDATION_LABEL, type Mission, type Sponsor, type Validation } from "@/data/missions";
import {
  newId,
  upsertMission,
  validateMission,
} from "@/components/catalog/catalog-store";
import { getLocations } from "@/components/map/locations";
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
      <SheetContent>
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
  const [windowText, setWindowText] = useState(seed?.window ?? "toată ziua");
  const [voucherText, setVoucherText] = useState(seed?.voucher ?? "");
  const [description, setDescription] = useState(seed?.description ?? "");
  const [adultOnly, setAdultOnly] = useState(seed?.adultOnly ?? false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedCoins = coinsText.trim() === "" ? NaN : Number(coinsText);
    const trimmedVoucher = voucherText.trim();
    const candidate: Mission = {
      id: initial?.id ?? newId("m"),
      sponsorId,
      title: title.trim(),
      placeId,
      validation,
      coins: parsedCoins,
      window: windowText.trim(),
      voucher: trimmedVoucher === "" ? null : trimmedVoucher,
      description: description.trim(),
      adultOnly,
    };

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
      <SheetBody className="flex flex-col gap-4">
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
            placeholder="Ex. Încarcă cel puțin 50 lei pe brățară"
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

        <Field label="Interval" htmlFor="mission-window">
          <Input
            value={windowText}
            onChange={(e) => setWindowText(e.target.value)}
            placeholder="toată ziua"
          />
        </Field>

        <Field label="Voucher" htmlFor="mission-voucher" hint="Opțional. Lasă gol dacă nu are.">
          <Input
            value={voucherText}
            onChange={(e) => setVoucherText(e.target.value)}
          />
        </Field>

        <Field label="Descriere" htmlFor="mission-description" hint="Opțional. Lasă gol dacă nu are.">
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

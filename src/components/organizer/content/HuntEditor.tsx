"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { clampOffset, type Hunt, type HuntStep } from "@/data/hunt";
import { VALIDATION_LABEL, type Validation } from "@/data/missions";
import {
  setHunt,
  useCatalog,
  validateHunt,
} from "@/components/catalog/catalog-store";
import { getLocations } from "@/components/map/locations";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HuntStepMap } from "./HuntStepMap";

const SELECT_CLASS =
  "h-12 w-full rounded-md border border-input bg-background px-3 text-base text-foreground outline-none transition-colors duration-150 ui-focus:border-ring ui-focus:ring-2 ui-focus:ring-ring";

const VALIDATIONS: Validation[] = ["qr", "staff", "gps", "quiz"];

interface StepDraft {
  key: string;
  clue: string;
  placeId: string;
  validation: Validation;
  radiusText: string;
  offsetM: { dx: number; dy: number };
}

interface HuntDraft {
  title: string;
  sponsorId: string;
  coinsText: string;
  hintCostText: string;
  voucher: string;
  steps: StepDraft[];
}

function toDraft(hunt: Hunt): HuntDraft {
  return {
    title: hunt.title,
    sponsorId: hunt.sponsorId,
    coinsText: String(hunt.coins),
    hintCostText: String(hunt.hintCost),
    voucher: hunt.voucher,
    steps: hunt.steps.map((step, index) => ({
      key: `init-${index}-${step.placeId}`,
      clue: step.clue,
      placeId: step.placeId,
      validation: step.validation,
      radiusText: String(step.radiusM),
      offsetM: step.offsetM,
    })),
  };
}

function toHunt(id: string, draft: HuntDraft): Hunt {
  const steps: HuntStep[] = draft.steps.map((step) => ({
    clue: step.clue.trim(),
    placeId: step.placeId,
    validation: step.validation,
    radiusM: step.radiusText.trim() === "" ? NaN : Number(step.radiusText),
    offsetM: step.offsetM,
  }));

  return {
    id,
    title: draft.title.trim(),
    sponsorId: draft.sponsorId,
    coins: draft.coinsText.trim() === "" ? NaN : Number(draft.coinsText),
    hintCost: draft.hintCostText.trim() === "" ? NaN : Number(draft.hintCostText),
    voucher: draft.voucher.trim(),
    steps,
  };
}

export function HuntEditor() {
  const { hunt: catalogHunt, sponsors } = useCatalog();
  const sortedLocations = useMemo(
    () => [...getLocations()].sort((a, b) => a.name.localeCompare(b.name, "ro")),
    [],
  );

  const keyCounterRef = useRef(0);

  const [prevCatalogHunt, setPrevCatalogHunt] = useState(catalogHunt);
  const [draft, setDraft] = useState<HuntDraft>(() => toDraft(catalogHunt));
  const [openMapKey, setOpenMapKey] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  if (catalogHunt !== prevCatalogHunt) {
    setPrevCatalogHunt(catalogHunt);
    setDraft(toDraft(catalogHunt));
    setErrors([]);
  }

  const candidate = toHunt(catalogHunt.id, draft);
  const isDirty = JSON.stringify(candidate) !== JSON.stringify(catalogHunt);

  const moveStep = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= draft.steps.length) return;
    setDraft((prev) => {
      const next = prev.steps.slice();
      [next[index], next[target]] = [next[target]!, next[index]!];
      return { ...prev, steps: next };
    });
  };

  const removeStep = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index),
    }));
  };

  const updateStep = (index: number, patch: Partial<StepDraft>) => {
    setDraft((prev) => ({
      ...prev,
      steps: prev.steps.map((step, i) => (i === index ? { ...step, ...patch } : step)),
    }));
  };

  const addStep = () => {
    if (draft.steps.length >= 8) return;
    keyCounterRef.current += 1;
    const key = `added-${keyCounterRef.current}`;
    setDraft((prev) => ({
      ...prev,
      steps: [
        ...prev.steps,
        {
          key,
          clue: "",
          placeId: sortedLocations[0]?.id ?? "muzeul-planetelor",
          validation: "qr",
          radiusText: "100",
          offsetM: { dx: 0, dy: 0 },
        },
      ],
    }));
  };

  const handleResetDraft = () => {
    setDraft(toDraft(catalogHunt));
    setErrors([]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validateHunt(candidate, sponsors);
    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors([]);
    setHunt(candidate);
    toast("Hunt-ul a fost introdus");
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card className="grid gap-4 p-5 md:grid-cols-2">
        <Field label="Titlu" htmlFor="hunt-title">
          <Input
            value={draft.title}
            onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
          />
        </Field>

        <Field label="Sponsor" htmlFor="hunt-sponsor">
          <select
            value={draft.sponsorId}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, sponsorId: e.target.value }))
            }
            className={SELECT_CLASS}
          >
            {sponsors.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Beach, Coins! la final" htmlFor="hunt-coins">
          <Input
            type="number"
            min={0}
            max={1000}
            step={1}
            value={draft.coinsText}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, coinsText: e.target.value }))
            }
          />
        </Field>

        <Field label="Costul unui indiciu extra" htmlFor="hunt-hint-cost">
          <Input
            type="number"
            min={0}
            max={200}
            step={1}
            value={draft.hintCostText}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, hintCostText: e.target.value }))
            }
          />
        </Field>

        <Field label="Premiu (voucher)" htmlFor="hunt-voucher" className="md:col-span-2">
          <Input
            value={draft.voucher}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, voucher: e.target.value }))
            }
          />
        </Field>
      </Card>

      <section aria-labelledby="hunt-steps-title" className="flex flex-col gap-3">
        <h2 id="hunt-steps-title" className="text-section">
          Pași
        </h2>

        <div className="flex flex-col gap-3">
          {draft.steps.map((step, index) => (
            <Card key={step.key} className="flex flex-col gap-4 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">Pasul {index + 1}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={index === 0}
                    aria-label={`Mută pasul ${index + 1} sus`}
                    onClick={() => moveStep(index, -1)}
                  >
                    <ChevronUp className="size-4" aria-hidden />
                    Sus
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={index === draft.steps.length - 1}
                    aria-label={`Mută pasul ${index + 1} jos`}
                    onClick={() => moveStep(index, 1)}
                  >
                    <ChevronDown className="size-4" aria-hidden />
                    Jos
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-danger-text"
                    onClick={() => removeStep(index)}
                  >
                    <Trash2 className="size-4" aria-hidden />
                    Șterge pasul
                  </Button>
                </div>
              </div>

              <Field label="Indiciu" htmlFor={`step-${step.key}-clue`}>
                <Textarea
                  value={step.clue}
                  onChange={(e) => updateStep(index, { clue: e.target.value })}
                />
              </Field>

              <div className="grid gap-4 md:grid-cols-3">
                <Field label="Locul" htmlFor={`step-${step.key}-place`}>
                  <select
                    value={step.placeId}
                    onChange={(e) => updateStep(index, { placeId: e.target.value })}
                    className={SELECT_CLASS}
                  >
                    {sortedLocations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Validare" htmlFor={`step-${step.key}-validation`}>
                  <select
                    value={step.validation}
                    onChange={(e) =>
                      updateStep(index, { validation: e.target.value as Validation })
                    }
                    className={SELECT_CLASS}
                  >
                    {VALIDATIONS.map((v) => (
                      <option key={v} value={v}>
                        {VALIDATION_LABEL[v]}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Raza zonei (m)" htmlFor={`step-${step.key}-radius`}>
                  <Input
                    type="number"
                    min={40}
                    max={200}
                    step={1}
                    value={step.radiusText}
                    onChange={(e) => {
                      const nextRadiusText = e.target.value;
                      const parsed = Number(nextRadiusText);
                      updateStep(index, {
                        radiusText: nextRadiusText,
                        ...(Number.isFinite(parsed) && parsed >= 40
                          ? { offsetM: clampOffset(step.offsetM, parsed) }
                          : {}),
                      });
                    }}
                  />
                </Field>
              </div>

              <div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setOpenMapKey((prev) => (prev === step.key ? null : step.key))
                  }
                >
                  {openMapKey === step.key ? "Ascunde harta" : "Alege pe hartă"}
                </Button>
              </div>

              {openMapKey === step.key && (
                <HuntStepMap
                  step={{
                    placeId: step.placeId,
                    radiusM:
                      Number.isFinite(Number(step.radiusText)) &&
                      Number(step.radiusText) > 0
                        ? Number(step.radiusText)
                        : 100,
                    offsetM: step.offsetM,
                  }}
                  stepIndex={index}
                  onChange={(patch) => updateStep(index, patch)}
                />
              )}
            </Card>
          ))}
        </div>

        <div>
          <Button
            type="button"
            variant="outline"
            disabled={draft.steps.length >= 8}
            onClick={addStep}
          >
            <Plus className="size-4" aria-hidden />
            Adaugă pas
          </Button>
        </div>
      </section>

      {errors.length > 0 && (
        <div role="alert" className="flex flex-col gap-1 text-small text-danger">
          {errors.map((err) => (
            <p key={err}>{err}</p>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="default">
          Salvează hunt-ul
        </Button>
        <Button type="button" variant="outline" onClick={handleResetDraft}>
          Renunță
        </Button>
        {isDirty && (
          <span className="text-small text-muted-foreground">
            Ai modificări nesalvate
          </span>
        )}
      </div>
    </form>
  );
}

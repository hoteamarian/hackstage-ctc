"use client";

import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import type { Sponsor } from "@/data/missions";
import {
  SPONSOR_COLORS,
  newId,
  upsertSponsor,
  validateSponsor,
} from "@/components/catalog/catalog-store";
import { getLocations } from "@/components/map/locations";
import { SponsorBadge } from "@/components/missions/SponsorBadge";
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
import { cn } from "@/lib/utils";

const SELECT_CLASS =
  "h-12 w-full rounded-md border border-input bg-background px-3 text-base text-foreground outline-none transition-colors duration-150 ui-focus:border-ring ui-focus:ring-2 ui-focus:ring-ring";

interface SponsorFormProps {
  sponsor: Sponsor | "new" | null;
  sponsors: Sponsor[];
  onClose: () => void;
}

export function SponsorForm({ sponsor, sponsors, onClose }: SponsorFormProps) {
  const isNew = sponsor === "new";
  const formKey = sponsor === null ? "closed" : isNew ? "new" : sponsor.id;

  return (
    <Sheet
      open={sponsor !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent>
        <SheetHeader
          title={isNew ? "Adaugă sponsor" : "Editează sponsorul"}
          description="Modificarea apare imediat în aplicația de fan."
        />
        {sponsor !== null && (
          <SponsorFormFields
            key={formKey}
            initial={isNew ? null : sponsor}
            sponsors={sponsors}
            onClose={onClose}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function SponsorFormFields({
  initial,
  sponsors,
  onClose,
}: {
  initial: Sponsor | null;
  sponsors: Sponsor[];
  onClose: () => void;
}) {
  const sortedLocations = useMemo(
    () => [...getLocations()].sort((a, b) => a.name.localeCompare(b.name, "ro")),
    [],
  );

  const initialColor =
    SPONSOR_COLORS.find(
      (c) => initial && c.colorClass === initial.colorClass && c.fgClass === initial.fgClass,
    ) ?? SPONSOR_COLORS[0]!;

  const [name, setName] = useState(initial?.name ?? "");
  const [short, setShort] = useState(initial?.short ?? "");
  const [colorId, setColorId] = useState(initialColor.id);
  const [tagline, setTagline] = useState(initial?.tagline ?? "");
  const [standPlaceId, setStandPlaceId] = useState(initial?.standPlaceId ?? "");
  const [errors, setErrors] = useState<string[]>([]);

  const selectedColor =
    SPONSOR_COLORS.find((c) => c.id === colorId) ?? SPONSOR_COLORS[0]!;

  const previewSponsor: Sponsor = {
    id: initial?.id ?? "preview",
    name: name.trim() || "Sponsor",
    short: short.trim() || "S",
    colorClass: selectedColor.colorClass,
    fgClass: selectedColor.fgClass,
    tagline: tagline.trim(),
    standPlaceId: standPlaceId || null,
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const candidate: Sponsor = {
      id: initial?.id ?? newId("s"),
      name: name.trim(),
      short: short.trim().toUpperCase(),
      colorClass: selectedColor.colorClass,
      fgClass: selectedColor.fgClass,
      tagline: tagline.trim(),
      standPlaceId: standPlaceId === "" ? null : standPlaceId,
    };

    const nextErrors = validateSponsor(candidate, sponsors);
    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      return;
    }

    upsertSponsor(candidate);
    toast("Sponsorul a fost salvat");
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <SheetBody className="flex flex-col gap-4">
        <Field label="Nume" htmlFor="sponsor-name">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Bulbuc Cola"
          />
        </Field>

        <Field label="Prescurtare" htmlFor="sponsor-short" hint="1–2 litere mari">
          <Input
            value={short}
            maxLength={2}
            onChange={(e) => setShort(e.target.value.toUpperCase())}
            placeholder="BC"
          />
        </Field>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-foreground">Culoare</span>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {SPONSOR_COLORS.map((color) => {
                const active = color.id === selectedColor.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    aria-label={color.label}
                    aria-pressed={active}
                    onClick={() => setColorId(color.id)}
                    className={cn(
                      "size-9 rounded-full border border-separator transition-transform outline-none ui-focus:ring-2 ui-focus:ring-ring ui-focus:ring-offset-2",
                      color.colorClass,
                      active && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
                    )}
                  />
                );
              })}
            </div>
            <SponsorBadge sponsor={previewSponsor} size="md" />
          </div>
        </div>

        <Field label="Descriere scurtă" htmlFor="sponsor-tagline">
          <Input
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Ex. Răcoritoarele de la stand"
          />
        </Field>

        <Field label="Stand pe hartă" htmlFor="sponsor-stand">
          <select
            value={standPlaceId}
            onChange={(e) => setStandPlaceId(e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Fără stand</option>
            {sortedLocations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
        </Field>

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

"use client";

import { ZONES, type Zone, type ZoneId } from "@/data/zones";
import { declareLevel } from "@/sim/runner";
import { useFestival } from "@/store/festival";
import { cn } from "@/lib/utils";

/**
 * The teams' declarations at the stages and experiences (docs/FAZA-2.md): beside the app's estimate, the level each
 * team reported and when, as a human check. The organizer can declare in a team's place; that overrides the app's
 * estimate for that zone for 10 minutes. In the product, the teams declare from their phones.
 */
const DECLARED = ZONES.filter((z) => !("pos" in z) && z.kind !== "entrance");
const LEVELS = [0, 0.25, 0.5, 0.75, 1];
const pct = (load: number) => `${Math.round(load * 100)}%`;

export function Declarations() {
  return (
    <div className="mt-3">
      {DECLARED.map((z) => (
        <DeclarationRow key={z.id} zone={z} />
      ))}
    </div>
  );
}

function DeclarationRow({ zone }: { zone: Zone & { id: ZoneId } }) {
  const z = useFestival((s) => s.zones[zone.id]);
  const minute = useFestival((s) => s.minute);
  const d = z.declared;
  const manual = z.source === "manual";
  const ago = (at: number) => (minute - at <= 0 ? "acum" : `acum ${minute - at} min`);

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-separator py-3 last:border-b-0">
      <div className="min-w-48 flex-1">
        <p className="font-semibold">{zone.name}</p>
        <p className="text-sm text-muted-foreground tabular-nums">
          {manual ? `Declarat de organizator, ${ago(z.updatedAt)}` : `Aplicația: ${pct(z.load)}`}
          {d && !manual && ` · echipa: ${pct(d.level)}, ${ago(d.at)}`}
        </p>
      </div>
      <div role="group" aria-label={`Declară aglomerarea la ${zone.name}`} className="flex gap-1">
        {LEVELS.map((level) => {
          const on = manual && d?.level === level;
          return (
            <button
              key={level}
              type="button"
              aria-pressed={on}
              onClick={() => declareLevel(zone.id, level)}
              className={cn(
                "inline-flex h-9 min-w-12 items-center justify-center rounded-full border px-3 text-sm font-semibold tabular-nums transition-colors duration-150 ui-focus:ring-2 ui-focus:ring-ring",
                on ? "border-foreground bg-foreground text-background" : "border-input bg-background ui-hover:bg-muted",
              )}
            >
              {pct(level)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

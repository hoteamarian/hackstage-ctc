"use client";

import { useMemo, useState } from "react";
import { List, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetBody, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CATEGORY_CLASS, CATEGORY_LABEL, CATEGORY_ORDER } from "./categories";
import { getLocations, type PlacedLocation } from "./locations";
import { findPath } from "./pathfinding";
import type { MapPoint } from "./use-simulated-walk";

interface MapLegendProps {
  from: MapPoint;
  onSelectPlace: (id: string) => void;
}

export function MapLegend({ from, onSelectPlace }: MapLegendProps) {
  const [open, setOpen] = useState(false);

  const grouped = useMemo(() => {
    if (!open) return [];
    const all = getLocations();
    const byCategory = new Map<string, { loc: PlacedLocation; distM: number }[]>();

    for (const loc of all) {
      const distM = Math.round(findPath(from, loc).lengthM);
      const list = byCategory.get(loc.category) ?? [];
      list.push({ loc, distM });
      byCategory.set(loc.category, list);
    }

    return CATEGORY_ORDER.map((category) => ({
      category,
      label: CATEGORY_LABEL[category],
      items: byCategory.get(category) ?? [],
    })).filter((group) => group.items.length > 0);
  }, [from, open]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        data-map-ui
        aria-label="Legendă"
        onClick={() => setOpen(true)}
        className="size-11 px-0 md:h-9 md:w-auto md:px-4"
      >
        <List className="size-4" aria-hidden />
        <span className="hidden md:inline">Legendă</span>
      </Button>

      <SheetContent data-map-ui>
        <SheetHeader title="Legendă" />
        <SheetBody className="flex flex-col gap-5">
          <section className="flex flex-col gap-2">
            <h3 className="text-small font-semibold text-muted-foreground">Simboluri</h3>
            <div className="grid grid-cols-2 gap-2.5 text-sm">
              <div className="flex items-center gap-2.5 rounded-lg bg-surface px-3 py-2">
                <span className="relative flex size-5 shrink-0 items-center justify-center">
                  <span className="size-4 rounded-full border-[3px] border-background bg-foreground" />
                </span>
                <span>Tu ești aici</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg bg-surface px-3 py-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-background bg-brand-blue text-[10px] font-semibold text-black">
                  AN
                </span>
                <span>Prieten</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg bg-surface px-3 py-2">
                <MapPin className="size-5 shrink-0 fill-primary text-primary-foreground" aria-hidden />
                <span>Punct de întâlnire</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg bg-surface px-3 py-2">
                <svg viewBox="0 0 32 8" className="h-2 w-7 shrink-0" aria-hidden>
                  <line
                    x1="2"
                    y1="4"
                    x2="30"
                    y2="4"
                    stroke="var(--primary)"
                    strokeWidth="3"
                    strokeDasharray="5 5"
                    strokeLinecap="round"
                  />
                </svg>
                <span>Drumul</span>
              </div>
            </div>
          </section>

          {grouped.map((group) => (
            <section key={group.category} className="flex flex-col gap-1.5">
              <h3 className="text-small font-semibold text-muted-foreground">{group.label}</h3>
              <div className="flex flex-col divide-y divide-separator rounded-xl border border-card-border bg-surface">
                {group.items.map(({ loc, distM }) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      onSelectPlace(loc.id);
                      setOpen(false);
                    }}
                    className="flex min-h-11 items-center gap-3 px-3 py-2 text-left transition-colors ui-hover:bg-muted first:rounded-t-xl last:rounded-b-xl outline-none ui-focus:ring-2 ui-focus:ring-ring"
                  >
                    <span
                      className={cn(
                        "inline-flex h-6 min-w-7 shrink-0 items-center justify-center rounded-full px-1.5 text-xs font-bold leading-none",
                        CATEGORY_CLASS[loc.category],
                      )}
                    >
                      {loc.label}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{loc.name}</span>
                    <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
                      {num(distM)} m
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}

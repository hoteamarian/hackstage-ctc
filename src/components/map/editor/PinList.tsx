"use client";

import { useMemo, useState } from "react";
import type { PinCategory } from "@/data/map";
import { MAP_CATALOG } from "@/data/map-catalog";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";
import { CATEGORY_CLASS, CATEGORY_LABEL, CATEGORY_ORDER } from "../categories";
import type { EditorPinsMap } from "./use-editor-pins";

type CategoryFilter = "all" | PinCategory;

interface PinListProps {
  pins: EditorPinsMap;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  className?: string;
}

const FILTER_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "Toate" },
  ...CATEGORY_ORDER.map((cat) => ({ value: cat, label: CATEGORY_LABEL[cat] })),
];

export function PinList({ pins, selectedId, onSelect, onRemove, className }: PinListProps) {
  const [category, setCategory] = useState<CategoryFilter>("all");

  const placedCount = useMemo(
    () => MAP_CATALOG.filter((item) => Boolean(pins[item.id])).length,
    [pins],
  );

  const items = useMemo(() => {
    const filtered =
      category === "all"
        ? MAP_CATALOG
        : MAP_CATALOG.filter((item) => item.category === category);
    return [...filtered].sort((a, b) => {
      const aPlaced = a.id in pins ? 1 : 0;
      const bPlaced = b.id in pins ? 1 : 0;
      return aPlaced - bPlaced;
    });
  }, [category, pins]);

  return (
    <aside className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-h2">Locații</h2>
        <span className="text-small tabular-nums text-muted-foreground">
          {placedCount} din {MAP_CATALOG.length} puse
        </span>
      </div>

      <Segmented
        label="Categorii locații"
        options={FILTER_OPTIONS}
        value={category}
        onChange={setCategory}
      />

      <div className="divide-y divide-separator rounded-md border border-border bg-card lg:max-h-[70vh] lg:overflow-y-auto">
        {items.map((item) => {
          const isPlaced = item.id in pins;
          const isSelected = selectedId === item.id;
          const badge = item.code ?? CATEGORY_LABEL[item.category].slice(0, 1);

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", item.id);
                e.dataTransfer.effectAllowed = "move";
              }}
              onClick={() => onSelect(item.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(item.id);
                }
              }}
              aria-pressed={isSelected}
              className={cn(
                "flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors duration-150 outline-none ui-focus:ring-2 ui-focus:ring-ring",
                isSelected ? "bg-surface" : "ui-hover:bg-muted/60",
              )}
            >
              <span
                className={cn(
                  "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold leading-none",
                  CATEGORY_CLASS[item.category],
                )}
              >
                {badge}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{item.name}</p>
                <p
                  className={cn(
                    "text-xs",
                    isPlaced ? "text-success-text font-medium" : "text-muted-foreground",
                  )}
                >
                  {isPlaced ? "Pus" : "De pus"}
                </p>
              </div>
              {isPlaced && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(item.id);
                  }}
                >
                  Scoate
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}

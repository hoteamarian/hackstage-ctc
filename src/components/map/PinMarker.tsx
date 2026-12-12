"use client";

import type { MouseEvent, PointerEvent } from "react";
import type { CatalogItem } from "@/data/map-catalog";
import { cn } from "@/lib/utils";
import { CATEGORY_CLASS, CATEGORY_LABEL } from "./categories";

interface PinMarkerProps {
  item: CatalogItem;
  x: number;
  y: number;
  selected?: boolean;
  dragging?: boolean;
  onPointerDown?: (e: PointerEvent<HTMLButtonElement>) => void;
  onPointerMove?: (e: PointerEvent<HTMLButtonElement>) => void;
  onPointerUp?: (e: PointerEvent<HTMLButtonElement>) => void;
  onPointerCancel?: (e: PointerEvent<HTMLButtonElement>) => void;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
}

export function PinMarker({
  item,
  x,
  y,
  selected = false,
  dragging = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClick,
}: PinMarkerProps) {
  const badge = item.code ?? CATEGORY_LABEL[item.category].slice(0, 1);

  return (
    <button
      type="button"
      data-pin-id={item.id}
      aria-label={item.name}
      aria-pressed={selected || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onClick={onClick}
      style={{ left: `${x}%`, top: `${y}%` }}
      className={cn(
        "group absolute flex min-h-8 min-w-8 -translate-x-1/2 -translate-y-full touch-none flex-col items-center justify-end outline-none select-none",
        dragging ? "z-30 cursor-grabbing" : selected ? "z-20 cursor-grab" : "z-10 cursor-grab",
      )}
    >
      <span
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded-full bg-foreground px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-background transition-opacity duration-150",
          selected ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
        )}
      >
        {item.name}
      </span>
      <span
        className={cn(
          "inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold leading-none transition-transform duration-150",
          CATEGORY_CLASS[item.category],
          selected && "scale-105 ring-2 ring-ring ring-offset-2 ring-offset-background",
        )}
      >
        {badge}
      </span>
      <span
        aria-hidden
        className="h-0 w-0 border-x-[5px] border-t-[6px] border-x-transparent border-t-foreground"
      />
    </button>
  );
}

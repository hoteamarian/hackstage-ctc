"use client";

import type { MouseEvent, PointerEvent } from "react";
import type { CatalogItem } from "@/data/map-catalog";
import { cn } from "@/lib/utils";
import { CATEGORY_CLASS } from "./categories";

interface PinMarkerProps {
  item: CatalogItem;
  x: number;
  y: number;
  size?: "sm" | "md";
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
  size = "md",
  selected = false,
  dragging = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClick,
}: PinMarkerProps) {
  const isSmall = size === "sm";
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
        dragging
          ? "z-30 cursor-grabbing"
          : selected
            ? "z-20 cursor-pointer"
            : onClick && !onPointerDown
              ? "z-10 cursor-pointer"
              : "z-10 cursor-grab",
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
          "inline-flex items-center justify-center rounded-full font-bold leading-none transition-transform duration-150",
          isSmall ? "h-5 min-w-5 px-1 text-[10px]" : "h-7 min-w-8 px-1.5 text-xs",
          CATEGORY_CLASS[item.category],
          selected && "scale-105 ring-2 ring-ring ring-offset-2 ring-offset-background",
        )}
      >
        {item.label}
      </span>
      <span
        aria-hidden
        className={cn(
          "h-0 w-0 border-x-transparent border-t-foreground",
          isSmall ? "border-x-[3px] border-t-[4px]" : "border-x-[5px] border-t-[6px]",
        )}
      />
    </button>
  );
}

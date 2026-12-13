"use client";

import type { MouseEvent, PointerEvent, ReactNode } from "react";
import type { CatalogItem } from "@/data/map-catalog";
import { cn } from "@/lib/utils";
import { CATEGORY_CLASS } from "./categories";

/** A pin's color from outside (the fan's "Aglomerație"): a background with its text color. */
export type PinTone = { background: string; color: string };

/** How a pin is shown from outside (the props of the same names below), or hidden. */
export interface PinShown {
  tone?: PinTone;
  label?: string;
  badge?: ReactNode;
  aside?: { node: ReactNode; side: "left" | "right" };
  raised?: boolean;
  hidden?: boolean;
}

interface PinMarkerProps {
  item: CatalogItem;
  /** Replaces the category's color. */
  tone?: PinTone;
  /** Said instead of the name, in the pin's label and to screen readers: "Coadă la Bar Arena: 12 min". */
  label?: string;
  /** Shown in the pin, after its letter: an icon. */
  badge?: ReactNode;
  /**
   * Shown beside the pin, on the side with room, so the pin's letter stays on its spot: the queue's minutes. Hidden
   * from screen readers, which read `label` instead.
   */
  aside?: { node: ReactNode; side: "left" | "right" };
  /** Above the other pins where they overlap (a place over its threshold). */
  raised?: boolean;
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
  tone,
  label,
  badge,
  aside,
  raised = false,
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
      aria-label={label ?? item.name}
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
          : cn(
              selected ? "z-20" : raised ? "z-[15]" : "z-10",
              onClick && !onPointerDown ? "cursor-pointer" : "cursor-grab",
            ),
      )}
    >
      <span
        style={{ bottom: "calc((100% + 5px) * var(--pin-scale, 1) + 2px)" }}
        className={cn(
          "pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-full bg-foreground px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-background transition-opacity duration-150",
          selected ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
        )}
      >
        {label ?? item.name}
      </span>
      <span
        className="flex origin-bottom flex-col items-center"
        style={{ scale: "var(--pin-scale, 1)" }}
      >
        <span
          className={cn(
            "relative inline-flex items-center justify-center rounded-full font-bold leading-none transition-[transform,background-color,color,opacity] duration-300",
            isSmall ? "h-5 min-w-5 px-1 text-[10px]" : "h-7 min-w-8 px-1.5 text-xs",
            tone === undefined ? CATEGORY_CLASS[item.category] : "ring-1 ring-black/15",
            badge !== undefined && (isSmall ? "gap-0.5 pr-0.5" : "gap-1 pr-1"),
            selected && "scale-105 ring-2 ring-ring ring-offset-2 ring-offset-background",
          )}
          style={tone ? { background: tone.background, color: tone.color } : undefined}
        >
          {item.label}
          {badge}
          {aside && (
            <span
              aria-hidden
              className={cn("absolute top-1/2 -translate-y-1/2", aside.side === "left" ? "right-full mr-0.5" : "left-full ml-0.5")}
            >
              {aside.node}
            </span>
          )}
        </span>
        <span
          aria-hidden
          className={cn(
            "h-0 w-0 border-x-transparent border-t-foreground",
            isSmall ? "border-x-[3px] border-t-[4px]" : "border-x-[5px] border-t-[6px]",
          )}
        />
      </span>
    </button>
  );
}

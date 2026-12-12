import type { ReactNode, Ref } from "react";
import { MAP_CROP, MAP_IMAGE } from "@/data/map";
import { cn } from "@/lib/utils";

/** A rectangle of the original image, in its pixels (as MAP_CROP). */
export interface MapView {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface MapBaseProps {
  children?: ReactNode;
  className?: string;
  overlayRef?: Ref<HTMLDivElement>;
  /** The part of the map to show (default: all of MAP_CROP). Children still position in percent of MAP_CROP. */
  view?: MapView;
  /** Washes the map out so the data drawn over it reads first (the organizer's map, the fan's crowd). */
  dim?: boolean;
}

/**
 * Shared cropped 2D canvas for the official NIBIRU 2026 map.
 * Children position inside the overlay with `left: x%` and `top: y%` relative to MAP_CROP. With a `view`, the whole
 * MAP_CROP is laid out larger and shifted so that the view fills the box; outside it is clipped.
 */
export function MapBase({ children, className, overlayRef, view, dim = false }: MapBaseProps) {
  const v = view ?? MAP_CROP;
  const imgWidthPct = (MAP_IMAGE.width / MAP_CROP.width) * 100;
  const imgLeftPct = (-MAP_CROP.x / MAP_CROP.width) * 100;
  const imgTopPct = (-MAP_CROP.y / MAP_CROP.height) * 100;

  return (
    <div
      className={cn("relative w-full overflow-hidden rounded-xl bg-surface", className)}
      style={{ aspectRatio: v.width / v.height }}
    >
      <div
        className="absolute"
        style={{
          width: `${(MAP_CROP.width / v.width) * 100}%`,
          height: `${(MAP_CROP.height / v.height) * 100}%`,
          left: `${((MAP_CROP.x - v.x) / v.width) * 100}%`,
          top: `${((MAP_CROP.y - v.y) / v.height) * 100}%`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={MAP_IMAGE.src}
          alt="Harta oficială NIBIRU 2026"
          draggable={false}
          className="pointer-events-none absolute h-auto max-w-none select-none"
          style={{
            width: `${imgWidthPct}%`,
            left: `${imgLeftPct}%`,
            top: `${imgTopPct}%`,
            maxWidth: "none",
          }}
        />
        <div aria-hidden className={cn("pointer-events-none absolute inset-0 bg-background transition-opacity duration-300", dim ? "opacity-60" : "opacity-0")} />
        <div ref={overlayRef} className="absolute inset-0">
          {children}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, type ReactNode, type Ref } from "react";
import { MAP_CROP, MAP_IMAGE, MAP_IMAGE_QUIET } from "@/data/map";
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
  /** Washes the map out so the data drawn over it reads first (the organizer's map). */
  dim?: boolean;
  /** Shows the map without its details, so only what is drawn over it reads (the fan's "Aglomerație"). */
  quiet?: boolean;
}

/**
 * Shared cropped 2D canvas for the official NIBIRU 2026 map.
 * Children position inside the overlay with `left: x%` and `top: y%` relative to MAP_CROP. With a `view`, the whole
 * MAP_CROP is laid out larger and shifted so that the view fills the box; outside it is clipped.
 */
export function MapBase({ children, className, overlayRef, view, dim = false, quiet = false }: MapBaseProps) {
  const v = view ?? MAP_CROP;
  // The quiet map is downloaded the first time it is asked for, then kept, so it fades out as well as in.
  const [quietWanted, setQuietWanted] = useState(quiet);
  if (quiet && !quietWanted) setQuietWanted(true);
  const imgStyle = {
    width: `${(MAP_IMAGE.width / MAP_CROP.width) * 100}%`,
    left: `${(-MAP_CROP.x / MAP_CROP.width) * 100}%`,
    top: `${(-MAP_CROP.y / MAP_CROP.height) * 100}%`,
    maxWidth: "none",
  };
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
          style={imgStyle}
        />
        {quietWanted && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={MAP_IMAGE_QUIET.src}
            alt=""
            draggable={false}
            className={cn(
              "pointer-events-none absolute h-auto max-w-none transition-opacity duration-300 select-none starting:opacity-0",
              quiet ? "opacity-100" : "opacity-0",
            )}
            style={imgStyle}
          />
        )}
        <div aria-hidden className={cn("pointer-events-none absolute inset-0 bg-background transition-opacity duration-300", dim ? "opacity-60" : "opacity-0")} />
        <div ref={overlayRef} className="absolute inset-0">
          {children}
        </div>
      </div>
    </div>
  );
}

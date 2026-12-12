import type { ReactNode, Ref } from "react";
import { MAP_ASPECT, MAP_CROP, MAP_IMAGE } from "@/data/map";
import { cn } from "@/lib/utils";

interface MapBaseProps {
  children?: ReactNode;
  className?: string;
  overlayRef?: Ref<HTMLDivElement>;
}

/**
 * Shared cropped 2D canvas for the official NIBIRU 2026 map.
 * Children position inside the overlay with `left: x%` and `top: y%` relative to MAP_CROP.
 */
export function MapBase({ children, className, overlayRef }: MapBaseProps) {
  const imgWidthPct = (MAP_IMAGE.width / MAP_CROP.width) * 100;
  const imgLeftPct = (-MAP_CROP.x / MAP_CROP.width) * 100;
  const imgTopPct = (-MAP_CROP.y / MAP_CROP.height) * 100;

  return (
    <div
      className={cn("relative w-full overflow-hidden rounded-xl bg-surface", className)}
      style={{ aspectRatio: MAP_ASPECT }}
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
      <div ref={overlayRef} className="absolute inset-0">
        {children}
      </div>
    </div>
  );
}

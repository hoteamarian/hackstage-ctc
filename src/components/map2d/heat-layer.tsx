"use client";

import { useEffect, useRef } from "react";
import SimpleHeat from "simpleheat";
import { HEAT_STOPS } from "@/lib/heat";
import { OUT } from "@/sim/engine";
import { getSim } from "@/sim/instance";

/** About 15 redraws a second: a heatmap is a density, so faster would not show, and recoloring pixels is the costly part. */
const REDRAW_MS = 66;
const GRADIENT = Object.fromEntries(HEAT_STOPS.map(([at, color]) => [at, color]));
/** Overlapping people at which the heat is fully red: the Arena at a headliner, not a busy bar. */
const MAX_DENSITY = 16;

/**
 * The heatmap over the official map: a canvas the size of MapBase, drawn with simpleheat straight from the
 * simulator's positions, outside React. Kept at CSS resolution so high-density screens do not slow it down.
 */
export function HeatLayer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    // simpleheat asks for its context with willReadFrequently: recoloring reads the pixels on every draw.
    const heat = new SimpleHeat(canvas).gradient(GRADIENT);
    const points: [number, number, number][] = [];

    const fit = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      const r = Math.max(6, canvas.width / 80);
      heat.radius(r, r * 1.2);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);

    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < REDRAW_MS) return;
      last = now;
      const { x, y, state, count } = getSim().positions();
      const w = canvas.width;
      const h = canvas.height;
      points.length = 0;
      for (let i = 0; i < count; i++) if (state[i] !== OUT) points.push([(x[i] / 100) * w, (y[i] / 100) * h, 1]);
      heat.data(points).max(MAX_DENSITY).draw(0.05);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}

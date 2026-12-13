"use client";

import { useEffect, useRef } from "react";
import SimpleHeat from "simpleheat";
import { HEAT_STOPS } from "@/lib/heat";
import { LEFT, OUT } from "@/sim/engine";
import { getSim } from "@/sim/instance";
import { APP_SHARE, WEIGHT } from "@/sim/params";

/** About 15 redraws a second: a heatmap is a density, so faster would not show, and recoloring pixels is the costly part. */
const REDRAW_MS = 66;
const GRADIENT = Object.fromEntries(HEAT_STOPS.map(([at, color]) => [at, color]));
/**
 * Overlapping people at which the heat is fully red: the Arena at a headliner, not a busy bar. Sized for 10.000
 * simulated people, the Arena's 3.000 at 2 people/m² (src/sim/geometry.ts).
 */
const MAX_DENSITY = 26;

/**
 * The heatmap over the official map: a canvas the size of MapBase, drawn with simpleheat outside React, from the
 * locations the NIBIRU app reports (docs/FAZA-2.md), not from everyone the simulator knows. Each point is weighted
 * by the share of visitors the app sees. Kept at CSS resolution so high-density screens do not slow it down.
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
      const { x, y, state, app, count } = getSim().positions();
      const w = canvas.width;
      const h = canvas.height;
      points.length = 0;
      // A simulated person with k of its WEIGHT visitors on the app stands, on average, for k ÷ APP_SHARE visitors.
      for (let i = 0; i < count; i++) if (state[i] !== OUT && state[i] !== LEFT && app[i] > 0) points.push([(x[i] / 100) * w, (y[i] / 100) * h, app[i] / (APP_SHARE * WEIGHT)]);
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

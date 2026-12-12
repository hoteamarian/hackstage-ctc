"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { festivalClock } from "@/lib/format";

/**
 * One measure over the festival's minutes, for a few series (docs/DASHBOARD.md, "Cu și fără NIBIRU"): 2px lines on
 * hairline gridlines, the names at the lines' ends and in a legend above, an optional threshold (dashed, named) and a
 * vertical marker (a moment, named). A crosshair follows the pointer or the arrow keys and lists every series at that
 * minute; a table carries every value for screen readers. Never two y-axes: one measure per chart.
 */
export interface LineSeries {
  name: string;
  /** One value per x, null where there is none. */
  values: readonly (number | null)[];
  /** "story": the text color; "context": the gray. */
  tone: "story" | "context";
}

interface LineChartProps {
  title: string;
  /** Festival minutes, ascending. */
  xs: readonly number[];
  series: readonly LineSeries[];
  /** The y axis from 0 to at least this. */
  yMax: number;
  format: (v: number) => string;
  threshold?: { value: number; label: string };
  marker?: { x: number; label: string };
  height?: number;
}

const COLOR = { story: "var(--foreground)", context: "var(--chart-context)" } as const;
const PAD = { top: 16, right: 92, bottom: 26, left: 44 };

/** Round numbers for the y axis: 0 and 3–5 steps up to at least `max`. */
function ticks(max: number): number[] {
  const raw = max / 4;
  const pow = 10 ** Math.floor(Math.log10(raw || 1));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = 0; v <= max + step * 0.001; v += step) out.push(Number(v.toFixed(6)));
  if (out[out.length - 1] < max) out.push(out[out.length - 1] + step);
  return out;
}

export function LineChart({ title, xs, series, yMax, format, threshold, marker, height = 220 }: LineChartProps) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setWidth(Math.max(280, el.clientWidth)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const yTicks = ticks(Math.max(yMax, 1e-9));
  const top = yTicks[yTicks.length - 1];
  const plotW = width - PAD.left - PAD.right;
  const plotH = height - PAD.top - PAD.bottom;
  const x0 = xs[0] ?? 0;
  const span = Math.max(1, (xs[xs.length - 1] ?? 1) - x0);
  const sx = (x: number) => PAD.left + ((x - x0) / span) * plotW;
  const sy = (v: number) => PAD.top + plotH - (Math.max(0, v) / top) * plotH;

  const path = (values: readonly (number | null)[]) => {
    let d = "";
    values.forEach((v, i) => {
      if (v === null) return;
      d += `${d && values[i - 1] !== null ? "L" : "M"}${sx(xs[i]).toFixed(1)},${sy(v).toFixed(1)}`;
    });
    return d;
  };

  // The names at the lines' ends, pushed apart where the ends meet.
  const last = xs.length - 1;
  const ends = series
    .map((s, k) => ({ k, y: s.values[last] !== null && s.values[last] !== undefined ? sy(s.values[last] as number) : null }))
    .filter((e): e is { k: number; y: number } => e.y !== null)
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
  const endY = new Map(ends.map((e) => [e.k, e.y]));

  // A time every 20 minutes from the start, and the last one; a time too close to the next one kept is dropped.
  const candidates = xs.filter((x, i) => (x - x0) % 20 === 0 || i === last);
  const xTicks: number[] = [];
  for (let i = candidates.length - 1; i >= 0; i--) {
    const next = xTicks[0];
    if (next === undefined || sx(next) - sx(candidates[i]) >= 44) xTicks.unshift(candidates[i]);
  }
  const pick = (clientX: number, el: SVGSVGElement) => {
    const rect = el.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * width;
    const minute = x0 + ((px - PAD.left) / plotW) * span;
    let best = 0;
    for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - minute) < Math.abs(xs[best] - minute)) best = i;
    setHover(best);
  };
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setHover((h) => Math.min(last, Math.max(0, (h ?? last) + (e.key === "ArrowRight" ? 1 : -1))));
  };

  return (
    <figure className="min-w-0">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-semibold">{title}</span>
        <span className="flex gap-4 text-sm text-muted-foreground">
          {series.map((s) => (
            <span key={s.name} className="flex items-center gap-1.5">
              <span aria-hidden className="h-0.5 w-4 rounded-full" style={{ background: COLOR[s.tone] }} />
              {s.name}
            </span>
          ))}
        </span>
      </figcaption>
      <div ref={box} className="relative mt-2">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block max-w-full touch-pan-y outline-none ui-focus-visible:ring-2 ui-focus-visible:ring-ring"
          tabIndex={0}
          aria-label={`${title}. Folosește săgețile pentru valori.`}
          onPointerMove={(e: PointerEvent<SVGSVGElement>) => pick(e.clientX, e.currentTarget)}
          onPointerLeave={() => setHover(null)}
          onKeyDown={onKey}
          onBlur={() => setHover(null)}
        >
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={PAD.left + plotW} y1={sy(t)} y2={sy(t)} stroke="var(--separator)" strokeWidth={1} />
              <text x={PAD.left - 8} y={sy(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
                {format(t)}
              </text>
            </g>
          ))}
          {xTicks.map((x) => (
            <text key={x} x={sx(x)} y={height - 6} textAnchor={x === x0 ? "start" : x === xs[last] ? "end" : "middle"} className="fill-muted-foreground text-[11px] tabular-nums">
              {festivalClock(x)}
            </text>
          ))}
          {threshold && threshold.value <= top && (
            <g>
              <line x1={PAD.left} x2={PAD.left + plotW} y1={sy(threshold.value)} y2={sy(threshold.value)} stroke="var(--muted-foreground)" strokeWidth={1.5} strokeDasharray="6 4" />
              <text x={PAD.left + plotW + 6} y={sy(threshold.value)} dy="0.32em" className="fill-muted-foreground text-[11px]">
                {threshold.label}
              </text>
            </g>
          )}
          {marker && marker.x >= x0 && (
            <g>
              <line x1={sx(marker.x)} x2={sx(marker.x)} y1={PAD.top} y2={PAD.top + plotH} stroke="var(--muted-foreground)" strokeWidth={1.5} strokeDasharray="6 4" />
              <text x={sx(marker.x) + 4} y={PAD.top - 4} className="fill-muted-foreground text-[11px]">
                {marker.label}
              </text>
            </g>
          )}
          {/* The context first, so the story's line is drawn over it. */}
          {[...series].sort((a, b) => (a.tone === b.tone ? 0 : a.tone === "context" ? -1 : 1)).map((s) => (
            <path key={s.name} d={path(s.values)} fill="none" stroke={COLOR[s.tone]} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {series.map((s, k) => {
            const y = endY.get(k);
            const v = s.values[last];
            if (y === undefined || v === null || v === undefined) return null;
            return (
              <g key={s.name}>
                <circle cx={sx(xs[last])} cy={sy(v)} r={4} fill={COLOR[s.tone]} stroke="var(--background)" strokeWidth={2} />
                <text x={sx(xs[last]) + 10} y={y} dy="0.32em" className="fill-foreground text-xs font-semibold">
                  {s.name}
                </text>
              </g>
            );
          })}
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={sx(xs[hover])} x2={sx(xs[hover])} y1={PAD.top} y2={PAD.top + plotH} stroke="var(--foreground)" strokeWidth={1} />
              {series.map((s) => {
                const v = s.values[hover];
                return v === null || v === undefined ? null : <circle key={s.name} cx={sx(xs[hover])} cy={sy(v)} r={4} fill={COLOR[s.tone]} stroke="var(--background)" strokeWidth={2} />;
              })}
            </g>
          )}
        </svg>
        {hover !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 min-w-36 -translate-x-1/2 rounded-lg border border-separator bg-background px-3 py-2 text-sm shadow-md"
            style={{ left: Math.min(width - 80, Math.max(80, sx(xs[hover]))) }}
          >
            <p className="text-xs text-muted-foreground tabular-nums">{festivalClock(xs[hover])}</p>
            {series.map((s) => {
              const v = s.values[hover];
              return (
                <p key={s.name} className="mt-1 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span aria-hidden className="h-0.5 w-3 rounded-full" style={{ background: COLOR[s.tone] }} />
                    {s.name}
                  </span>
                  <span className="font-semibold tabular-nums">{v === null || v === undefined ? "–" : format(v)}</span>
                </p>
              );
            })}
          </div>
        )}
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Ora</th>
            {series.map((s) => (
              <th key={s.name} scope="col">
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {xs.map((x, i) => (
            <tr key={x}>
              <th scope="row">{festivalClock(x)}</th>
              {series.map((s) => (
                <td key={s.name}>{s.values[i] === null || s.values[i] === undefined ? "–" : format(s.values[i] as number)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

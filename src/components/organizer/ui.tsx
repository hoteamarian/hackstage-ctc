/** Small building blocks of the organizer page, from the eps Studio: figures, section titles, the load bar. */
import type { ReactNode } from "react";
import { heatColor, loadLevel } from "@/lib/heat";
import { cn } from "@/lib/utils";

/** A figure without a box: label, value, one line under it. */
export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-bold tracking-[-0.01em] tabular-nums">{value}</dd>
      {sub && <dd className="mt-0.5 truncate text-sm text-muted-foreground">{sub}</dd>}
    </div>
  );
}

export function StatRow({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-separator py-5 lg:grid-cols-4", className)}>{children}</dl>;
}

export function SectionTitle({ id, children, aside }: { id: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 id={id} className="text-h2">
        {children}
      </h2>
      {aside && <div className="text-sm text-muted-foreground">{aside}</div>}
    </div>
  );
}

/** How full a zone is: the heat color fills the track; labelled with the same figure for screen readers. */
export function LoadBar({ load, className }: { load: number; className?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, load)) * 100);
  return (
    <div role="img" aria-label={`${pct}%, ${loadLevel(load)}`} className={cn("relative h-2.5 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${pct}%`, background: heatColor(load) }} />
    </div>
  );
}

/** The three levels of the heat scale, as a legend. */
export function HeatLegend() {
  const items = [
    { label: "Goală", load: 0.15 },
    { label: "Normală", load: 0.6 },
    { label: "Plină", load: 0.95 },
  ];
  return (
    <span className="flex flex-wrap gap-x-4 gap-y-1">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <span className="size-3 rounded-full ring-1 ring-black/15" style={{ background: heatColor(i.load) }} />
          {i.label}
        </span>
      ))}
    </span>
  );
}

"use client";

import { useMemo } from "react";
import { heatColor } from "@/lib/heat";
import { alerts, type AlertKind } from "@/night/alerts";
import { useFestival } from "@/store/festival";
import { useNight } from "@/store/night";

/** A full zone or a rising queue in the color of a full zone; an empty stage in the color of an empty one. */
const DOT: Record<AlertKind, string> = { full: heatColor(0.95), rising: heatColor(0.95), "empty-set": heatColor(0.1) };

/** The alerts on Live: what needs attention now, and what NIBIRU does about it. */
export function Alerts() {
  const rows = useNight((s) => s.rows);
  const interventions = useFestival((s) => s.interventions);
  const list = useMemo(() => alerts(rows, interventions), [rows, interventions]);
  if (list.length === 0) return <p className="mt-3 text-muted-foreground">Nicio alertă.</p>;
  return (
    <ul className="mt-3 space-y-2" aria-live="polite">
      {list.map((a) => (
        <li key={a.id} className="flex gap-3 rounded-lg border border-separator p-3">
          <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full ring-1 ring-black/15" style={{ background: DOT[a.kind] }} />
          <div className="min-w-0">
            <p className="font-semibold">{a.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{a.action}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

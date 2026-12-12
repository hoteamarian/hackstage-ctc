"use client";

import { useMemo } from "react";
import { ZONE_BY_ID, ZONES } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { FULL_ABOVE } from "@/lib/heat";
import { COUNTED, minutesOver, peak } from "@/night/metrics";
import { useNight } from "@/store/night";

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** The night so far, from what the organizer saw: the zones longest in the red, and each queue at its longest. */
export function NightSummary() {
  const rows = useNight((s) => s.rows);
  const { fullest, queues } = useMemo(() => {
    const fullest = COUNTED.map((id) => ({ id, over: minutesOver(rows, (r) => r.seen[id].load, FULL_ABOVE), top: peak(rows, (r) => r.seen[id].load) }))
      .filter((z) => z.over > 0)
      .sort((a, b) => b.over - a.over)
      .slice(0, 5);
    const queues = ZONES.filter((z) => rows[0]?.seen[z.id].waitMin !== null)
      .map((z) => ({ id: z.id, top: peak(rows, (r) => r.seen[z.id].waitMin) }))
      .filter((q) => q.top && q.top.value > 0)
      .sort((a, b) => (b.top?.value ?? 0) - (a.top?.value ?? 0));
    return { fullest, queues };
  }, [rows]);

  return (
    <div className="mt-3 grid gap-8 md:grid-cols-2">
      <div>
        <h3 className="font-semibold">Cel mai mult în roșu</h3>
        {fullest.length === 0 ? (
          <p className="mt-2 text-muted-foreground">Nicio zonă peste 85%.</p>
        ) : (
          <ol className="mt-2">
            {fullest.map((z) => (
              <li key={z.id} className="flex items-baseline justify-between gap-4 border-b border-separator py-2 last:border-b-0">
                <span className="truncate">{ZONE_BY_ID[z.id].name}</span>
                <span className="shrink-0 text-sm tabular-nums">
                  <span className="font-semibold">{z.over} min</span>
                  {z.top && <span className="text-muted-foreground"> · vârf {pct(z.top.value)} la {festivalClock(z.top.minute)}</span>}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div>
        <h3 className="font-semibold">Cozile, la cel mai lung</h3>
        {queues.length === 0 ? (
          <p className="mt-2 text-muted-foreground">Nicio coadă încă.</p>
        ) : (
          <ol className="mt-2">
            {queues.map((q) => (
              <li key={q.id} className="flex items-baseline justify-between gap-4 border-b border-separator py-2 last:border-b-0">
                <span className="truncate">{ZONE_BY_ID[q.id].name}</span>
                <span className="shrink-0 text-sm tabular-nums">
                  <span className="font-semibold">{q.top!.value} min</span>
                  <span className="text-muted-foreground"> la {festivalClock(q.top!.minute)}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

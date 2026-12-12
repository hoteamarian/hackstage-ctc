"use client";

import { useMemo, type ReactNode } from "react";
import { ZONE_BY_ID, ZONES } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { FULL_ABOVE } from "@/lib/heat";
import { COUNTED, minutesOver, peak } from "@/night/metrics";
import { useNight } from "@/store/night";

const pct = (v: number) => `${Math.round(v * 100)}%`;

/**
 * The night so far, from what the organizer saw (the estimate, not the simulation): the zones longest over 85%, and
 * each queue at its longest. Its source and interval are said once, under the section's title.
 */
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

  if (rows.length === 0) return null;

  return (
    <div className="mt-3">
      <p className="text-sm text-muted-foreground tabular-nums">
        Valori estimate de la {festivalClock(rows[0].minute)} până la {festivalClock(rows[rows.length - 1].minute)}.
      </p>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <Ranking
          title={`Cel mai mult timp peste ${pct(FULL_ABOVE)}`}
          empty={`Nicio zonă peste ${pct(FULL_ABOVE)}.`}
          columns={[`Timp peste ${pct(FULL_ABOVE)} (min)`, "Vârf"]}
          rows={fullest.map((z) => ({
            key: z.id,
            name: ZONE_BY_ID[z.id].name,
            cells: [z.over, z.top ? <AtTime value={pct(z.top.value)} minute={z.top.minute} /> : "—"],
          }))}
        />
        <Ranking
          title="Cele mai lungi cozi"
          empty="Nicio coadă încă."
          columns={["Coadă maximă (min)"]}
          rows={queues.map((q) => ({ key: q.id, name: ZONE_BY_ID[q.id].name, cells: [<AtTime key="max" value={String(q.top!.value)} minute={q.top!.minute} />] }))}
        />
      </div>
    </div>
  );
}

/** A value with the time it was reached, joined by "la": "100% la 23:06". */
function AtTime({ value, minute }: { value: string; minute: number }) {
  return (
    <>
      <span className="font-semibold">{value}</span> <span className="text-muted-foreground">la {festivalClock(minute)}</span>
    </>
  );
}

/**
 * A short ranked table: the zone, then its figures under named columns with their units. The figures' columns shrink
 * to their content (w-px) so the zone's name gets the rest of the width and is never cut.
 */
function Ranking({ title, empty, columns, rows }: { title: string; empty: string; columns: string[]; rows: { key: string; name: string; cells: ReactNode[] }[] }) {
  return (
    <div>
      <h3 className="font-semibold">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-2 text-muted-foreground">{empty}</p>
      ) : (
        <table className="mt-2 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-separator text-muted-foreground">
              <th scope="col" className="py-2 pr-4 text-left align-bottom font-normal">
                Zonă
              </th>
              {columns.map((c) => (
                <th key={c} scope="col" className="w-px min-w-28 py-2 pl-4 text-right align-bottom font-normal">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b border-separator last:border-b-0">
                <th scope="row" className="py-2 pr-4 text-left text-base font-normal">
                  {r.name}
                </th>
                {r.cells.map((cell, k) => (
                  <td key={k} className="w-px py-2 pl-4 text-right whitespace-nowrap tabular-nums">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

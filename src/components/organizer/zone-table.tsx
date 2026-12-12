"use client";

import { ZONES, type Zone, type ZoneId, type ZoneKind } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { FULL_ABOVE, loadLevel } from "@/lib/heat";
import { Sparkline } from "@/components/charts/sparkline";
import type { MinuteRow } from "@/night/history";
import { minutesOver, peak } from "@/night/metrics";
import { useFestival, type ZoneState } from "@/store/festival";
import { useNight } from "@/store/night";
import { LoadBar } from "./ui";

const KIND: Record<ZoneKind, string> = {
  stage: "Scenă",
  bar: "Bar",
  food: "Mâncare",
  sponsor: "Sponsor",
  experience: "Experiență",
  entrance: "Intrare",
};

/** The last minutes shown in a row's small line. */
const RECENT_MIN = 30;

const pct = (load: number) => `${Math.round(load * 100)}%`;

/**
 * Every zone as a row (docs/DASHBOARD.md, "Zone"): how full it is now, its peak tonight and when, how long it stayed
 * over 85%, the queue now and at its longest, the last half hour, and where the figures come from.
 */
export function ZoneTable() {
  const rows = useNight((s) => s.rows);
  const minute = useFestival((s) => s.minute);
  return (
    <div role="table" aria-label="Zonele festivalului" className="mt-3">
      <div
        role="row"
        className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1.6fr)_5.5rem_4.5rem_4.5rem_5.5rem_minmax(0,1fr)] gap-4 border-b border-separator pb-2 text-sm text-muted-foreground lg:grid"
      >
        <span role="columnheader">Zonă</span>
        <span role="columnheader">Acum</span>
        <span role="columnheader" className="text-right">
          Vârf
        </span>
        <span role="columnheader" className="text-right">
          Peste 85%
        </span>
        <span role="columnheader" className="text-right">
          Coadă
        </span>
        <span role="columnheader" className="text-right">
          Coadă max.
        </span>
        <span role="columnheader">Ultimele {RECENT_MIN} min</span>
      </div>
      {ZONES.map((z) => (
        <ZoneRow key={z.id} zone={z} rows={rows} minute={minute} />
      ))}
      <p className="mt-4 text-sm text-muted-foreground">Capacitățile zonelor sunt estimate; la un festival le stabilește organizatorul.</p>
    </div>
  );
}

function ZoneRow({ zone, rows, minute }: { zone: Zone & { id: ZoneId }; rows: readonly MinuteRow[]; minute: number }) {
  const now = useFestival((s) => s.zones[zone.id]);
  const load = (r: MinuteRow) => r.seen[zone.id].load;
  const wait = (r: MinuteRow) => r.seen[zone.id].waitMin;
  const top = peak(rows, load);
  const over = minutesOver(rows, load, FULL_ABOVE);
  const longest = now.waitMin !== null ? peak(rows, wait) : null;
  const recent = rows.slice(-RECENT_MIN - 1).map(load);
  return (
    <div
      role="row"
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b border-separator py-3 last:border-b-0 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.6fr)_5.5rem_4.5rem_4.5rem_5.5rem_minmax(0,1fr)]"
    >
      <div role="cell" className="min-w-0">
        <p className="truncate font-semibold">{zone.name}</p>
        <p className="truncate text-sm text-muted-foreground">
          {KIND[zone.kind]} · {source(now, minute)}
        </p>
      </div>
      <div role="cell" className="col-span-2 flex items-center gap-3 lg:col-span-1">
        <LoadBar load={now.load} />
        <span className="w-24 shrink-0 text-sm tabular-nums">
          {pct(now.load)} · {loadLevel(now.load)}
        </span>
      </div>
      <div role="cell" className="text-sm tabular-nums max-lg:row-start-1 max-lg:col-start-2 lg:text-right">
        {top ? (
          <>
            <span className="font-semibold">{pct(top.value)}</span> <span className="text-muted-foreground">{festivalClock(top.minute)}</span>
          </>
        ) : (
          "–"
        )}
      </div>
      <div role="cell" className="text-sm tabular-nums lg:text-right">
        <span className="lg:hidden text-muted-foreground">Peste 85%: </span>
        {over > 0 ? `${over} min` : "–"}
      </div>
      <div role="cell" className="text-sm tabular-nums lg:text-right">
        <span className="lg:hidden text-muted-foreground">Coadă: </span>
        {now.waitMin !== null ? `${now.waitMin} min` : "–"}
      </div>
      <div role="cell" className="text-sm tabular-nums lg:text-right">
        <span className="lg:hidden text-muted-foreground">Coadă max.: </span>
        {longest && longest.value > 0 ? (
          <>
            <span className="font-semibold">{longest.value} min</span> <span className="text-muted-foreground">{festivalClock(longest.minute)}</span>
          </>
        ) : (
          "–"
        )}
      </div>
      <div role="cell" className="col-span-2 lg:col-span-1">
        <Sparkline values={recent} threshold={FULL_ABOVE} label={`${zone.name}, aglomerarea în ultimele ${RECENT_MIN} de minute`} />
      </div>
    </div>
  );
}

/** Where the crowd figure (and the queue, where a camera counts it) comes from, and how fresh it is. */
function source(z: ZoneState, minute: number): string {
  const ago = Math.max(0, minute - z.updatedAt);
  const when = ago === 0 ? "acum" : `acum ${ago} min`;
  const crowd = z.source === "manual" ? "declarat" : "aplicație";
  return `${z.waitMin !== null ? `${crowd} și cameră` : crowd}, ${when}`;
}

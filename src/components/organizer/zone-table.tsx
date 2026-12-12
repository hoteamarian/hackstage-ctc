"use client";

import { Cctv } from "lucide-react";
import { ZONES, type Zone, type ZoneId, type ZoneKind } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { EMPTY_BELOW, FULL_ABOVE } from "@/lib/heat";
import { cn } from "@/lib/utils";
import { Sparkline } from "@/components/charts/sparkline";
import type { MinuteRow } from "@/night/history";
import { minutesOver, peak } from "@/night/metrics";
import { setPlaying } from "@/quests/planner";
import { useFestival, type ZoneState } from "@/store/festival";
import { useNight } from "@/store/night";
import { LoadBar } from "./ui";

/** The zones grouped by kind, in this order: the kind is said once, in the group's header. */
const GROUPS: { kind: ZoneKind; label: string }[] = [
  { kind: "stage", label: "Scene" },
  { kind: "bar", label: "Baruri" },
  { kind: "food", label: "Mâncare" },
  { kind: "experience", label: "Experiențe" },
  { kind: "sponsor", label: "Sponsori" },
  { kind: "entrance", label: "Intrări" },
];

/** The last minutes shown in a row's small line. */
const RECENT_MIN = 30;
/** Data older than this is dated on its row; fresher data is not (docs/EDITORIAL-DASHBOARD.md, rule 8). */
const STALE_AFTER_MIN = 2;

const COLUMNS =
  "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.1fr)_4rem_6.5rem_5.5rem_4.5rem_6.5rem_minmax(0,1fr)]";

const pct = (load: number) => `${Math.round(load * 100)}%`;

/**
 * Every zone as a row (docs/DASHBOARD.md, "Zone"), grouped by kind: how full it is now, its state when it asks for
 * something, its peak tonight and when, how long it stayed over 85%, the queue now and at its longest, the last half
 * hour. Units are in the column headers; the source is said once above the table.
 */
export function ZoneTable() {
  const rows = useNight((s) => s.rows);
  const minute = useFestival((s) => s.minute);
  return (
    <div role="table" aria-label="Zonele festivalului" className="mt-3">
      <div role="row" className={cn("hidden gap-4 border-b border-separator pb-2 text-sm text-muted-foreground lg:grid", COLUMNS)}>
        <span role="columnheader">Zonă</span>
        <span role="columnheader">Ocupare</span>
        <span role="columnheader">Stare</span>
        <span role="columnheader" className="text-right">
          Vârf
        </span>
        <span role="columnheader" className="text-right">
          Timp peste {pct(FULL_ABOVE)} (min)
        </span>
        <span role="columnheader" className="text-right">
          Coadă (min)
        </span>
        <span role="columnheader" className="text-right">
          Coadă maximă (min)
        </span>
        <span role="columnheader">
          Ultimele {RECENT_MIN} min (prag {pct(FULL_ABOVE)})
        </span>
      </div>
      {GROUPS.map((g) => {
        const zones = ZONES.filter((z) => z.kind === g.kind);
        if (zones.length === 0) return null;
        return (
          <div key={g.kind} role="rowgroup" aria-label={g.label}>
            <p aria-hidden className="pt-5 pb-1 text-sm font-semibold text-muted-foreground">
              {g.label}
            </p>
            {zones.map((z) => (
              <ZoneRow key={z.id} zone={z} rows={rows} minute={minute} />
            ))}
          </div>
        );
      })}
      <p className="mt-4 text-sm text-muted-foreground">Capacitățile zonelor sunt estimate.</p>
    </div>
  );
}

function ZoneRow({ zone, rows, minute }: { zone: Zone & { id: ZoneId }; rows: readonly MinuteRow[]; minute: number }) {
  const now = useFestival((s) => s.zones[zone.id]);
  const load = (r: MinuteRow) => r.seen[zone.id].load;
  const wait = (r: MinuteRow) => r.seen[zone.id].waitMin;
  const top = peak(rows, load);
  const over = minutesOver(rows, load, FULL_ABOVE);
  const camera = now.waitMin !== null;
  const longest = camera ? peak(rows, wait) : null;
  const recent = rows.slice(-RECENT_MIN - 1).map(load);
  const state = stateOf(zone, now.load, minute);
  const dated = freshness(now, minute);
  return (
    <div
      role="row"
      className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b border-separator py-3 last:border-b-0", COLUMNS)}
    >
      <div role="cell" className="min-w-0">
        <p className="flex items-center gap-1.5 font-semibold">
          <span className="truncate">{zone.name}</span>
          {camera && <Cctv aria-label="Cameră la coadă" className="size-3.5 shrink-0 text-muted-foreground" />}
        </p>
        {dated && <p className="truncate text-sm text-muted-foreground">{dated}</p>}
      </div>
      <div role="cell" className="col-span-2 flex items-center gap-3 lg:col-span-1">
        <LoadBar load={now.load} />
        <span className="w-12 shrink-0 text-right text-sm tabular-nums">{pct(now.load)}</span>
        {state && <span className="shrink-0 text-sm font-semibold lg:hidden">{state}</span>}
      </div>
      <div role="cell" className="hidden text-sm font-semibold lg:block">
        {state}
      </div>
      <div role="cell" className="text-sm tabular-nums max-lg:col-start-2 max-lg:row-start-1 lg:text-right">
        <span className="text-muted-foreground lg:hidden">Vârf: </span>
        {top ? (
          <>
            <span className="font-semibold">{pct(top.value)}</span> <span className="text-muted-foreground">la {festivalClock(top.minute)}</span>
          </>
        ) : (
          <Missing reason="Nicio valoare încă" />
        )}
      </div>
      <div role="cell" className="text-sm tabular-nums lg:text-right">
        <span className="text-muted-foreground lg:hidden">Timp peste {pct(FULL_ABOVE)}: </span>
        <span className={over === 0 ? "text-muted-foreground" : undefined}>{over}</span>
        <span className="lg:hidden"> min</span>
      </div>
      <div role="cell" className="text-sm tabular-nums lg:text-right">
        <span className="text-muted-foreground lg:hidden">Coadă: </span>
        {now.waitMin !== null ? (
          <>
            <span className={now.waitMin === 0 ? "text-muted-foreground" : undefined}>{now.waitMin}</span>
            <span className="lg:hidden"> min</span>
          </>
        ) : (
          <Missing reason="Fără cameră" />
        )}
      </div>
      <div role="cell" className="text-sm tabular-nums lg:text-right">
        <span className="text-muted-foreground lg:hidden">Coadă maximă: </span>
        {!camera ? (
          <Missing reason="Fără cameră" />
        ) : longest && longest.value > 0 ? (
          <>
            <span className="font-semibold">{longest.value}</span>
            <span className="lg:hidden"> min</span> <span className="text-muted-foreground">la {festivalClock(longest.minute)}</span>
          </>
        ) : (
          <>
            <span className="text-muted-foreground">0</span>
            <span className="lg:hidden"> min</span>
          </>
        )}
      </div>
      <div role="cell" className="col-span-2 lg:col-span-1">
        <Sparkline values={recent} threshold={FULL_ABOVE} label={`Ocuparea la ${zone.name} în ultimele ${RECENT_MIN} de minute`} />
      </div>
    </div>
  );
}

/** A value that cannot be measured: a dash, with the reason as a tooltip and for screen readers. */
function Missing({ reason }: { reason: string }) {
  return (
    <>
      <span aria-hidden title={reason} className="text-muted-foreground">
        —
      </span>
      <span className="sr-only">{reason}</span>
    </>
  );
}

/** The state, only where it asks for something: a full zone, or a stage nearly empty while a set plays. */
function stateOf(zone: Zone & { id: ZoneId }, load: number, minute: number): "Plină" | "Goală" | null {
  if (load > FULL_ABOVE) return "Plină";
  if (zone.kind === "stage" && load < EMPTY_BELOW && setPlaying(zone.id, minute)) return "Goală";
  return null;
}

/** The age of a row's figure, only when it is a declaration or older than a couple of minutes. */
function freshness(z: ZoneState, minute: number): string | null {
  const ago = Math.max(0, minute - z.updatedAt);
  const when = ago === 0 ? "acum" : `acum ${ago} min`;
  if (z.source === "manual") return `Declarat ${when}`;
  return ago > STALE_AFTER_MIN ? `Actualizat ${when}` : null;
}

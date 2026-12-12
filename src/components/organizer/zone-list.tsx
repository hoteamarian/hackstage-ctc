"use client";

import { ZONES, type Zone, type ZoneId, type ZoneKind } from "@/data/zones";
import { num } from "@/lib/format";
import { loadLevel } from "@/lib/heat";
import { useFestival } from "@/store/festival";
import { LoadBar } from "./ui";

const KIND: Record<ZoneKind, string> = {
  stage: "Scenă",
  bar: "Bar",
  food: "Mâncare",
  sponsor: "Sponsor",
  experience: "Experiență",
  entrance: "Intrare",
};

/** Every zone as a row: how full it is, how many people, the queue where a sensor counts it. */
export function ZoneList() {
  return (
    <div role="table" aria-label="Zonele festivalului" className="mt-3">
      <div role="row" className="hidden grid-cols-[minmax(0,1.6fr)_minmax(0,2fr)_6rem_5rem] gap-4 border-b border-separator pb-2 text-sm text-muted-foreground md:grid">
        <span role="columnheader">Zonă</span>
        <span role="columnheader">Aglomerare</span>
        <span role="columnheader" className="text-right">
          Oameni
        </span>
        <span role="columnheader" className="text-right">
          Coadă
        </span>
      </div>
      {ZONES.map((z) => (
        <ZoneRow key={z.id} zone={z} />
      ))}
    </div>
  );
}

function ZoneRow({ zone }: { zone: Zone & { id: ZoneId } }) {
  const z = useFestival((s) => s.zones[zone.id]);
  const pct = Math.round(z.load * 100);
  return (
    <div role="row" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-separator py-3 last:border-b-0 md:grid-cols-[minmax(0,1.6fr)_minmax(0,2fr)_6rem_5rem]">
      <div role="cell" className="min-w-0">
        <p className="truncate font-semibold">{zone.name}</p>
        <p className="text-sm text-muted-foreground">
          {KIND[zone.kind]} · {z.source === "manual" ? "declarat de organizator" : "din aplicație"}
        </p>
      </div>
      <div role="cell" className="col-span-2 flex items-center gap-3 md:col-span-1">
        <LoadBar load={z.load} />
        <span className="w-28 shrink-0 text-sm tabular-nums">
          {pct}% · {loadLevel(z.load)}
        </span>
      </div>
      <div role="cell" className="text-right tabular-nums max-md:row-start-1 max-md:col-start-2">
        {num(z.people)}
      </div>
      <div role="cell" className="text-right tabular-nums max-md:hidden">
        {z.waitMin !== null ? `${z.waitMin} min` : ""}
      </div>
    </div>
  );
}

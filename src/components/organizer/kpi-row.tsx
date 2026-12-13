"use client";

import { useMemo } from "react";
import { count, num } from "@/lib/format";
import { arenaLongest, arenaQueue, compare, moved } from "@/night/metrics";
import { useFestival } from "@/store/festival";
import { useNight } from "@/store/night";
import { Stat, StatRow } from "./ui";

/**
 * The four figures at the top of Live (docs/SCENARIU-CONCERT.md): who is at the festival, then what the optimization
 * does about the queues by the Arena, against the same night without it: the queue there, the hours not spent in
 * queues, the people it moved to places with room. On the page it is "optimizare": NIBIRU is the festival.
 */
export function KpiRow() {
  const people = useFestival((s) => s.people);
  const arena = useFestival((s) => s.zones.arena.people);
  const interventions = useFestival((s) => s.interventions);
  const rows = useNight((s) => s.rows);
  const since = useNight((s) => s.firstIntervention);
  const result = useMemo(() => compare(rows, since), [rows, since]);
  const last = rows[rows.length - 1];
  const done = moved(interventions);
  const saved = result ? Math.max(0, result.queueHours.without - result.queueHours.with) : 0;

  return (
    <>
      <StatRow className="mt-4">
        <Stat label="Persoane în festival" value={num(people)} sub={`NIBIRU Arena: ${num(Math.round(arena / 100) * 100)}`} />
        <Stat
          label="Coada medie lângă Arena"
          value={`${Math.round(arenaQueue(last.with))} min`}
          sub={result ? `Fără optimizare: ${Math.round(arenaQueue(last.without))} min` : `Cea mai lungă: ${Math.round(arenaLongest(last.with))} min`}
        />
        <Stat label="Timp economisit la cozi" value={count(Math.round(saved), "oră", "ore")} sub={result ? "Față de aceeași seară fără optimizare" : "Niciun pont încă"} />
        <Stat
          label="Mutați la baruri libere"
          value={num(done.people)}
          sub={done.people > 0 ? `Au așteptat în medie ${Math.round(done.waitMin)} min acolo` : undefined}
        />
      </StatRow>
      <p className="mt-2 text-xs text-muted-foreground">Coada și timpul economisit vin din aceeași seară simulată de două ori, cu optimizare și fără.</p>
    </>
  );
}

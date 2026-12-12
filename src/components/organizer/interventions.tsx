"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ZONE_BY_ID } from "@/data/zones";
import { count, festivalClock, num } from "@/lib/format";
import { stopIntervention } from "@/sim/runner";
import { useFestival, type Intervention } from "@/store/festival";

const KIND: Record<Intervention["kind"], string> = { pont: "Pont", "pont-timp": "Pont: coada scade", quest: "Quest" };

/** The ponts and quests of the night: the active ones first, then those that ended, the latest first. */
export function Interventions() {
  const interventions = useFestival((s) => s.interventions);
  const minute = useFestival((s) => s.minute);
  if (interventions.length === 0) return <p className="mt-3 text-muted-foreground">Nicio intervenție încă.</p>;
  const ordered = [...interventions].reverse().sort((a, b) => Number(b.status === "active") - Number(a.status === "active"));
  return (
    <ul className="mt-3">
      {ordered.map((i) => (
        <InterventionRow key={i.id} intervention={i} minute={minute} />
      ))}
    </ul>
  );
}

/** On Live: the active ponts and quests as compact cards under the map, with "Oprește". */
export function ActiveInterventions() {
  const interventions = useFestival((s) => s.interventions);
  const minute = useFestival((s) => s.minute);
  const active = interventions.filter((i) => i.status === "active").reverse();
  if (active.length === 0) return <p className="mt-3 text-muted-foreground">Nicio intervenție activă.</p>;
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-1">
      {active.map((i) => (
        <li key={i.id} className="flex flex-col rounded-lg border border-separator p-4">
          <p className="text-sm text-muted-foreground">{KIND[i.kind]}</p>
          <Path intervention={i} />
          <p className="mt-2 text-sm">{i.title}</p>
          <p className="mt-2 text-sm tabular-nums text-muted-foreground">
            {num(i.accepted)} au acceptat · {num(i.arrived)} au ajuns
          </p>
          <div className="mt-auto flex items-center justify-between gap-3 pt-3">
            <span className="text-sm tabular-nums text-muted-foreground">încă {Math.max(0, i.endsAt - minute)} min</span>
            <Button variant="outline" onClick={() => stopIntervention(i.id)}>
              Oprește
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Totals for the section's title: points given over the night. */
export function InterventionsAside() {
  const points = useFestival((s) => s.interventions.reduce((n, i) => n + i.pointsGiven, 0));
  return points > 0 ? <>{count(points, "punct dat", "puncte date")}</> : null;
}

function InterventionRow({ intervention: i, minute }: { intervention: Intervention; minute: number }) {
  const active = i.status === "active";
  return (
    <li className="border-b border-separator py-4 last:border-b-0">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{KIND[i.kind]}</p>
          <Path intervention={i} />
        </div>
        {active ? (
          <div className="flex items-center gap-3">
            <span className="text-sm tabular-nums text-muted-foreground">încă {Math.max(0, i.endsAt - minute)} min</span>
            <Button variant="outline" onClick={() => stopIntervention(i.id)}>
              Oprește
            </Button>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">{ended(i)}</span>
        )}
      </div>

      <blockquote className="mt-3 rounded-lg bg-surface px-4 py-3">
        <p className="font-semibold">{i.title}</p>
        <p className="mt-0.5">{i.text}</p>
      </blockquote>

      <p className="mt-2 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{i.author === "claude" ? "NIBIRU AI" : "Șablon"}:</span> {i.reason}
      </p>

      <p className="mt-2 text-sm tabular-nums">
        {num(i.sent)} au primit · {num(i.accepted)} au acceptat · {num(i.arrived)} au ajuns · {count(i.pointsGiven, "punct", "puncte")}
      </p>
    </li>
  );
}

function Path({ intervention: i }: { intervention: Intervention }) {
  const from = i.from ? ZONE_BY_ID[i.from].name : null;
  const to = i.to ? ZONE_BY_ID[i.to].name : null;
  return (
    <p className="flex flex-wrap items-center gap-x-2 font-semibold">
      {from && <span>{from}</span>}
      {from && to && <ArrowRight aria-label="spre" className="size-4 shrink-0" />}
      {to && <span>{to}</span>}
    </p>
  );
}

function ended(i: Intervention): string {
  const at = festivalClock(i.endedAt ?? i.endsAt);
  return i.status === "stopped" ? `Oprită la ${at}` : `Încheiată la ${at} · ${i.endReason ?? "a expirat"}`;
}

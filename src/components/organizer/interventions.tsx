"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ZONE_BY_ID } from "@/data/zones";
import { count, festivalClock, num } from "@/lib/format";
import { stopIntervention } from "@/sim/runner";
import { cn } from "@/lib/utils";
import { useFestival, type Intervention } from "@/store/festival";
import { useMapFocus } from "@/store/map-focus";

/** The stop button names what it stops (docs/EDITORIAL-DASHBOARD.md, rule 21). */
const STOP: Record<Intervention["kind"], string> = { pont: "Oprește pontul", quest: "Oprește quest-ul" };

/** The ponts and quests of the night: the active ones first, then those that ended, the latest first. */
export function Interventions() {
  const interventions = useFestival((s) => s.interventions);
  if (interventions.length === 0) return <p className="mt-3 text-muted-foreground">Nicio intervenție încă.</p>;
  const ordered = [...interventions].reverse().sort((a, b) => Number(b.status === "active") - Number(a.status === "active"));
  return (
    <ul className="mt-3">
      {ordered.map((i) => (
        <InterventionRow key={i.id} intervention={i} />
      ))}
    </ul>
  );
}

/**
 * On Live: the active ponts and quests as compact cards beside the map, with their stop button. Pointing at a card
 * (hover, or keyboard focus inside it) draws its shape stronger on the map (src/store/map-focus.ts).
 */
export function ActiveInterventions() {
  const interventions = useFestival((s) => s.interventions);
  const focused = useMapFocus((s) => s.focused);
  const setFocused = useMapFocus((s) => s.setFocused);
  const active = interventions.filter((i) => i.status === "active").reverse();
  if (active.length === 0) return <p className="mt-3 text-muted-foreground">Nicio intervenție activă.</p>;
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-1">
      {active.map((i) => (
        <li
          key={i.id}
          onPointerEnter={() => setFocused(i.id)}
          onPointerLeave={() => setFocused(null)}
          onFocus={() => setFocused(i.id)}
          onBlur={() => setFocused(null)}
          className={cn("flex flex-col rounded-lg border p-4 transition-colors duration-150", focused === i.id ? "border-foreground/40" : "border-separator")}
        >
          <Title intervention={i} />
          <p className="mt-2 text-sm">{i.title}</p>
          <Figures className="mt-3" items={figures(i)} />
          <div className="mt-auto flex items-center justify-between gap-3 pt-3">
            <span className="text-sm tabular-nums text-muted-foreground">Până la {festivalClock(i.endsAt)}</span>
            <Button variant="outline" onClick={() => stopIntervention(i.id)}>
              {STOP[i.kind]}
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
  return points > 0 ? <>{count(points, "punct acordat", "puncte acordate")}</> : null;
}

function InterventionRow({ intervention: i }: { intervention: Intervention }) {
  const active = i.status === "active";
  const nobodyYet = i.sent === 0 && i.accepted === 0 && i.arrived === 0 && i.pointsGiven === 0;
  return (
    <li className="border-b border-separator py-4 last:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Title intervention={i} />
        {active ? (
          <div className="flex items-center gap-3">
            <span className="text-sm tabular-nums text-muted-foreground">Până la {festivalClock(i.endsAt)}</span>
            <Button variant="outline" onClick={() => stopIntervention(i.id)}>
              {STOP[i.kind]}
            </Button>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">{ended(i)}</span>
        )}
      </div>

      <blockquote className="mt-3 rounded-lg bg-surface px-4 py-3">
        <p className="font-semibold">{i.title}</p>
        {i.text && <p className="mt-0.5">{i.text}</p>}
      </blockquote>

      <p className="mt-2 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">Motiv ({i.kind === "quest" ? "Misiuni și hunt" : i.author === "claude" ? "AI" : "Șablon"}):</span> {i.reason}
      </p>

      {nobodyYet ? (
        <p className="mt-3 text-sm text-muted-foreground">Niciun destinatar încă</p>
      ) : (
        <Figures className="mt-3" items={[["Destinatari", num(i.sent)], ...figures(i), ["Puncte acordate", num(i.pointsGiven)]]} />
      )}
    </li>
  );
}

/** The intervention's name: a pont from the bars by the Arena to its places; a quest at its stand. */
function Title({ intervention: i }: { intervention: Intervention }) {
  if (i.kind === "quest") return <p className="font-semibold">Quest la {i.to ? ZONE_BY_ID[i.to].name : ""}</p>;
  return (
    <p className="flex flex-wrap items-center gap-x-2 font-semibold">
      <span>Pont: barurile de lângă {ZONE_BY_ID.arena.name}</span>
      <ArrowRight aria-label="spre" className="size-4 shrink-0" />
      <span>{i.destinations.map((d) => ZONE_BY_ID[d.to].name).join(", ")}</span>
    </p>
  );
}

/**
 * What it did: who took it and who arrived; for a pont, the queue its people left against the one they found (the
 * wait by the Arena when it started, and the average wait of those who paid at its places).
 */
function figures(i: Intervention): [string, string][] {
  const out: [string, string][] = [
    [i.kind === "pont" ? "Mutați" : "Acceptări", num(i.accepted)],
    ["Au ajuns", num(i.arrived)],
  ];
  if (i.kind === "pont" && i.arrived > 0) out.push(["Coadă", `${Math.round(i.fromWaitMin)} → ${Math.round(i.waitedMin / i.arrived)} min`]);
  return out;
}

/** Small named figures in a row, each label above its number (docs/EDITORIAL-DASHBOARD.md, rule 25). */
function Figures({ items, className }: { items: [string, string][]; className?: string }) {
  return (
    <dl className={`flex flex-wrap gap-x-6 gap-y-2 ${className ?? ""}`}>
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="text-sm font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ended(i: Intervention): string {
  const at = festivalClock(i.endedAt ?? i.endsAt);
  if (i.status === "stopped") return `Oprită la ${at}`;
  if (i.status === "expired") return `Expirată la ${at}`;
  return i.endReason ? `Încheiată la ${at} (${i.endReason})` : `Încheiată la ${at}`;
}

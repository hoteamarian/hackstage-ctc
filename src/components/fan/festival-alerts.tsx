"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { getLocation } from "@/components/map/locations";
import { findPath, pathWalkMinutes } from "@/components/map/pathfinding";
import { toCoins } from "@/components/missions/live-missions";
import { ZONE_BY_ID, type ZoneId } from "@/data/zones";
import { count } from "@/lib/format";
import { useFestival, type FestivalState } from "@/store/festival";
import { alertsFor, emptyMemory, type FanAlert, type Point } from "./fan-alerts";

/** A place by its name and its pin's label on the map: "Bar Arena 2 (B5)". */
function placeName(id: ZoneId): string {
  const label = getLocation(id)?.label;
  return label ? `${ZONE_BY_ID[id].name} (${label})` : ZONE_BY_ID[id].name;
}

/** Minutes on foot from "Tu" to a place, along the map's paths. */
function walkFrom(you: Point, id: ZoneId): number | null {
  const loc = getLocation(id);
  return loc ? pathWalkMinutes(findPath(you, loc).lengthM) : null;
}

/**
 * The ponts and quests that reach the fan where "Tu" stands, as they start or as the fan walks into their area
 * (fan-alerts.ts), one at a time over the map, like a friend's ping. A pont names the queue here and the places with room,
 * each a button that opens the way there; a quest, the crowded zone here and the empty stand. It stays until the fan
 * picks something or closes it. The night's updates (twice a second) bring the check: "Tu" is read when they come.
 */
export function FestivalAlerts({ you, onShowPlace }: { you: Point; onShowPlace: (id: string) => void }) {
  const youRef = useRef(you);
  useEffect(() => {
    youRef.current = you;
  }, [you]);
  const [queue, setQueue] = useState<FanAlert[]>([]);

  useEffect(() => {
    const memory = emptyMemory();
    return useFestival.subscribe((s: FestivalState) => {
      const restarted = s.minute < memory.lastMinute;
      const fresh = alertsFor({ minute: s.minute, interventions: s.interventions, you: youRef.current }, memory);
      // The night started over: what was waiting belongs to the night before.
      if (restarted) setQueue(fresh);
      else if (fresh.length > 0) setQueue((q) => [...q, ...fresh]);
    });
  }, []);

  const current = queue[0] ?? null;
  const currentId = current?.intervention.id ?? null;
  useEffect(() => {
    if (!currentId) return;
    try {
      navigator.vibrate?.([200, 100, 200]);
    } catch {
      // No Vibration API (iOS Safari).
    }
  }, [currentId]);

  const dismiss = () => setQueue((q) => q.slice(1));
  const show = (id: ZoneId) => {
    onShowPlace(id);
    dismiss();
  };

  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence>
      {current && (
        <motion.div
          key={current.intervention.id}
          role="status"
          aria-live="assertive"
          data-map-ui
          initial={reduceMotion ? false : { y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduceMotion ? undefined : { y: -16, opacity: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
          className="absolute inset-x-3 top-3 z-50 flex flex-col gap-3 rounded-2xl bg-foreground p-4 text-background shadow-lg md:right-3 md:left-auto md:w-[24rem]"
        >
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wide text-primary uppercase">{current.intervention.kind === "pont" ? "Pont" : "Quest"}</p>
              <p className="mt-0.5 font-semibold">{toCoins(current.intervention.title)}</p>
            </div>
            <button
              type="button"
              aria-label="Închide"
              onClick={dismiss}
              className="-mt-1 -mr-1 flex size-10 shrink-0 items-center justify-center rounded-full text-background/70 outline-none ui-hover:bg-background/15 ui-hover:text-background ui-focus:ring-2 ui-focus:ring-ring"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          {current.intervention.kind === "pont" ? <PontBody alert={current} you={you} onShow={show} /> : <QuestBody alert={current} you={you} onShow={show} />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * The queue here, then each place the pont sends people to on a row of its own, the quickest for "Tu" first: the
 * minutes until the drink (the walk from here and its queue), with the walk and the queue under them; the stand's offer
 * under the place that has it. A row opens the way there. Not the place "Tu" is at. The points last. The pont's own text
 * says the same in words (the organizer reads it on its card): here the figures stand in rows, so nothing is said twice.
 */
function PontBody({ alert, you, onShow }: { alert: FanAlert; you: Point; onShow: (id: ZoneId) => void }) {
  const wait = useFestival((s) => s.zones[alert.at].waitMin);
  const i = alert.intervention;
  const rows = i.destinations
    .filter((d) => d.to !== alert.at)
    .map((d) => {
      const walk = walkFrom(you, d.to) ?? Math.round(d.walkMin);
      const queue = Math.round(d.waitMin);
      return { d, walk, queue, total: walk + queue };
    })
    .sort((a, b) => a.total - b.total || a.walk - b.walk);
  return (
    <>
      {wait !== null && (
        <p className="text-sm text-background/70">
          Ești la {placeName(alert.at)}: <span className="font-semibold text-background tabular-nums">{Math.round(wait)} min</span> de coadă.
        </p>
      )}
      <ul className="divide-y divide-background/10 overflow-hidden rounded-xl bg-background/10">
        {rows.map(({ d, walk, queue, total }) => (
          <li key={d.to}>
            <button
              type="button"
              onClick={() => onShow(d.to)}
              className="flex w-full items-center gap-3 px-3 py-2.5 text-left outline-none ui-hover:bg-background/10 ui-focus:ring-2 ui-focus:ring-ring ui-focus:ring-inset"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{ZONE_BY_ID[d.to].name}</span>
                {d.to === i.to && i.perk && <span className="block truncate text-xs text-background/60">{i.perk}</span>}
              </span>
              <span className="shrink-0 text-right text-xs text-background/70 tabular-nums">
                <span className="block text-sm font-semibold text-background">{total} min</span>
                <span className="block">
                  {walk} de mers · {queue < 1 ? "fără coadă" : `${queue} coadă`}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-background/50" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <p className="text-xs text-background/60">Primești {toCoins(count(i.points, "punct", "puncte"))} când plătești acolo.</p>
    </>
  );
}

/** The crowded zone here, the mission's text, the empty stand on a row that opens the way there, the points. */
function QuestBody({ alert, you, onShow }: { alert: FanAlert; you: Point; onShow: (id: ZoneId) => void }) {
  const load = useFestival((s) => s.zones[alert.at].load);
  const i = alert.intervention;
  const stand = i.to;
  const walk = stand ? walkFrom(you, stand) : null;
  return (
    <>
      <p className="text-sm text-background/70">
        Ești la {placeName(alert.at)}: <span className="font-semibold text-background tabular-nums">{Math.round(load * 100)}%</span> ocupat.
      </p>
      <p className="text-sm text-background/80">{toCoins(i.text)}</p>
      {stand && (
        <button
          type="button"
          onClick={() => onShow(stand)}
          className="flex w-full items-center gap-3 rounded-xl bg-background/10 px-3 py-2.5 text-left outline-none ui-hover:bg-background/15 ui-focus:ring-2 ui-focus:ring-ring"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{ZONE_BY_ID[stand].name}</span>
            {i.perk && <span className="block truncate text-xs text-background/60">{i.perk}</span>}
          </span>
          <span className="shrink-0 text-right text-xs text-background/70 tabular-nums">
            <span className="block font-semibold text-background">liber</span>
            {walk !== null && <span className="block">{walk} min de mers</span>}
          </span>
          <ChevronRight className="size-4 shrink-0 text-background/50" aria-hidden />
        </button>
      )}
      <p className="text-xs text-background/60">Primești {toCoins(count(i.points, "punct", "puncte"))} când ajungi.</p>
    </>
  );
}

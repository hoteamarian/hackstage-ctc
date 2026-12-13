/**
 * The texts used without Claude (docs/FAZA-3.md): no internet, a refusal, a timeout or an invalid answer. Built
 * only from the variant's own facts, in the same voice as the app: short, second person, no pressure.
 */
import { CATALOG } from "@/data/quests";
import { ZONE_BY_ID, type Product } from "@/data/zones";
import { count, festivalClock } from "@/lib/format";
import { APPROACH_RADIUS_M, QUEST_RADIUS_M } from "@/sim/params";
import { setPlaying, type Variant } from "./planner";
import { LATER_TARGET_WAIT_MIN, QUEST_STOP_LOAD, QUEST_TARGET_MAX_LOAD } from "./rules";

export interface Choice {
  variantId: string;
  title: string;
  text: string;
  reason: string;
}

/** What a decision brings back: the texts to launch with, who wrote them and, for the template, why it answered. */
export interface Decision {
  choice: Choice;
  author: "claude" | "template";
  fallback: string | null;
}

/** The template's decision: the planner's first variant, with its texts. */
export function templateDecision(variants: readonly Variant[], fallback: string | null = null): Decision {
  return { choice: templateFor(variants[0]), author: "template", fallback };
}

const puncte = (n: number) => count(n, "punct", "puncte");
const LABEL: Record<Product, { title: string; text: string }> = {
  drink: { title: "Băuturi", text: "băuturi" },
  food: { title: "Mâncare", text: "mâncare" },
};

/** The one thing a pont's destination has of what its queue was for, when it is not all of it (a bar after food). */
function onlyPart(v: Variant): Product | null {
  if (!v.from || v.products.length !== 1) return null;
  const sold = new Set(ZONE_BY_ID[v.from].pos?.flatMap((p) => p.sells) ?? []);
  return sold.size > 1 ? v.products[0] : null;
}

const pct = (load: number) => `${Math.round(load * 100)}%`;

/** Who a pont reaches: those in its crowded zone's queues and those the app shows coming toward it (the simulator's rule). */
const pontReach = (from: string) => `Destinatari: cei din cozile de la ${from} și cei care se apropie de zonă, de la cel mult ${APPROACH_RADIUS_M} m.`;

/** What a destination has of what the queue was for: "Mâncare", "Băuturi", or both. */
const productsLabel = (ps: readonly Product[]) => (ps.length > 1 ? "Mâncare și băuturi" : LABEL[ps[0]].title);
const waitText = (m: number) => (Math.round(m) < 1 ? "fără coadă" : `${Math.round(m)} min`);

/** The festival minute a variant was planned at: its id ends in "@minute" (see Variant.id). */
function plannedAt(v: Variant): number {
  return Number(v.id.slice(v.id.lastIndexOf("@") + 1));
}

/**
 * The texts without Claude. The fan's title and text in the app's voice (docs/EDITORIAL.md); the reason, for the
 * organizer, as a line of data: the measure, its value, the threshold, who receives it (docs/EDITORIAL-DASHBOARD.md).
 */
export function templateFor(v: Variant): Choice {
  const from = v.from ? ZONE_BY_ID[v.from].name : "";
  const to = v.to ? ZONE_BY_ID[v.to].name : "";
  if (v.kind === "pont" && v.destinations.length > 1) {
    // Several places at once: each says what it sells and its wait, so everyone picks the one for them.
    const here = Math.round(v.fromWaitMin);
    const places = v.destinations.map((d) => `${productsLabel(d.products)}: ${ZONE_BY_ID[d.to].name}, ${waitText(d.waitMin)}`).join(". ");
    return {
      variantId: v.id,
      title: `Coadă lungă la ${from}`,
      text: `${places}. Primești ${puncte(v.points)} când plătești acolo.`,
      reason: `Coadă la ${from}: ${here} min. ${v.destinations.map((d) => `${ZONE_BY_ID[d.to].name}: ${waitText(d.waitMin)}`).join(", ")}. Câștig: până la ${Math.round(v.gainMin ?? 0)} min cu tot cu drumul. ${pontReach(from)}`,
    };
  }
  if (v.kind === "pont") {
    const offer = v.perk ? ` ${v.perk}.` : "";
    const here = Math.round(v.fromWaitMin);
    const there = Math.round(v.toWaitMin);
    const waits = there < 1 ? `la ${to} nu e coadă, aici se așteaptă ${here} min.` : `la ${to} se așteaptă ${there} min, aici ${here} min.`;
    // The message reaches everyone in the queue and each decides: say what is there when it is only part of it.
    const part = onlyPart(v);
    return {
      variantId: v.id,
      title: part ? `${LABEL[part].title}: coadă scurtă la ${to}` : `Coadă scurtă la ${to}`,
      text: `${part ? `Pentru ${LABEL[part].text}: ${waits}` : waits.charAt(0).toUpperCase() + waits.slice(1)}${offer} Primești ${puncte(v.points)} când plătești acolo.`,
      reason: `Coadă la ${from}: ${here} min. La ${to}: ${there < 1 ? "fără coadă" : `${there} min`}. Câștig: ${Math.round(v.gainMin ?? 0)} min cu tot cu drumul. ${pontReach(from)}`,
    };
  }
  if (v.kind === "pont-timp") {
    const at = festivalClock(v.forecastAt ?? 0);
    return {
      variantId: v.id,
      title: `Coada scade sub ${LATER_TARGET_WAIT_MIN} min pe la ${at}`,
      text: `Acum se așteaptă ${Math.round(v.fromWaitMin)} min la ${from}. Pe la ${at} vei aștepta sub ${LATER_TARGET_WAIT_MIN} min.`,
      reason: `Nicio coadă mai scurtă în apropiere. Coada la ${from} ajunge sub ${LATER_TARGET_WAIT_MIN} min la ${at} (estimare). ${pontReach(from)}`,
    };
  }
  const entry = CATALOG.find((e) => e.id === v.catalogId);
  const set = v.to ? setPlaying(v.to, plannedAt(v)) : null;
  const fill = (t: string) =>
    t
      .replace("{puncte}", puncte(v.points))
      .replace("{artist}", set?.artist ?? "")
      .replace("{pana_la}", set ? festivalClock(set.end) : "");
  return {
    variantId: v.id,
    title: fill(entry?.title ?? `Quest la ${to}`),
    text: fill(entry?.text ?? `Primești {puncte} când ajungi la ${to}.`),
    reason: `Ocupare ${pct(v.toLoad ?? 0)}, sub pragul de ${pct(QUEST_TARGET_MAX_LOAD)}. Destinatari: fanii care se plimbă sau stau la scene și experiențe, pe o rază de ${QUEST_RADIUS_M} m. Se oprește la ${pct(QUEST_STOP_LOAD)}.`,
  };
}

/**
 * The texts used without Claude (docs/FAZA-3.md): no internet, a refusal, a timeout or an invalid answer. Built
 * only from the variant's own facts, in the same voice as the app: short, second person, no pressure.
 */
import { CATALOG } from "@/data/quests";
import { ZONE_BY_ID, type Product } from "@/data/zones";
import { count, festivalClock } from "@/lib/format";
import type { Variant } from "./planner";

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

export function templateFor(v: Variant): Choice {
  const from = v.from ? ZONE_BY_ID[v.from].name : "";
  const to = v.to ? ZONE_BY_ID[v.to].name : "";
  if (v.kind === "pont") {
    const offer = v.perk ? ` ${v.perk}.` : "";
    const here = Math.round(v.fromWaitMin);
    const there = Math.round(v.toWaitMin);
    const waits = there < 1 ? `la ${to} nu e coadă, aici se așteaptă ${here} min.` : `la ${to} se așteaptă ${there} min, aici ${here}.`;
    // The message reaches everyone in the queue and each decides: say what is there when it is only part of it.
    const part = onlyPart(v);
    return {
      variantId: v.id,
      title: part ? `${LABEL[part].title}: coadă scurtă la ${to}` : `Coadă scurtă la ${to}`,
      text: `${part ? `Pentru ${LABEL[part].text}: ${waits}` : waits.charAt(0).toUpperCase() + waits.slice(1)}${offer} Primești ${puncte(v.points)} când plătești acolo.`,
      reason: `${from}: ${here} min de coadă. La ${to} se ajunge la rând cu ${Math.round(v.gainMin ?? 0)} min mai repede, cu drum cu tot.`,
    };
  }
  if (v.kind === "pont-timp") {
    return {
      variantId: v.id,
      title: "Coada scade în curând",
      text: `Acum se așteaptă ${Math.round(v.fromWaitMin)} min la ${from}. Pe la ${festivalClock(v.forecastAt ?? 0)} vor fi sub 10.`,
      reason: `Nu e loc mai liber în altă parte, iar coada de la ${from} scade: cine poate aștepta revine mai târziu.`,
    };
  }
  const entry = CATALOG.find((e) => e.id === v.catalogId);
  return {
    variantId: v.id,
    title: entry?.title ?? `Quest la ${to}`,
    text: (entry?.text ?? `Vino la ${to}: {puncte}.`).replace("{puncte}", puncte(v.points)),
    reason: `${to} e aproape gol, iar cine se plimbă prin apropiere poate veni.`,
  };
}

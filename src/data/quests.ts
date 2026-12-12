/**
 * The catalog of quests and offers (docs/FAZA-3.md, "Catalogul de quest-uri și oferte"): what a stage or a stand can
 * offer. The planner proposes only what is here; nothing about a stand is written in code. Shared with Sebi: the
 * shape (CatalogEntry) is Marian's, the rows are Sebi's. Changed only through a pull request, like zones.ts.
 *
 * - stage: a quest to a stage, for people strolling or leaving a set;
 * - activation: a quest to a stand that sells neither food nor drink (a game, an experience);
 * - offer: what a stand that sells food or drink adds to a pont sent its way.
 *
 * Sponsors and offers are fictional (Orbit Cola, Nova Bank, Lunar Mobile).
 */
import type { ZoneId } from "./zones";

export type CatalogKind = "stage" | "activation" | "offer";

export interface CatalogEntry {
  id: string;
  zoneId: ZoneId;
  kind: CatalogKind;
  /**
   * The template, used when Claude is not available. `{puncte}` becomes the points, written out ("150 de puncte");
   * for an entry sent during a set, `{artist}` and `{pana_la}` become the set playing and the time it ends.
   */
  title: string;
  text: string;
  /** The benefit at the destination (quest) or the offer (pont): "Loc în primele rânduri", "−20% la băuturi". */
  perk: string | null;
  /** The clue at the destination, from Sebi's catalog of clues (quests only). */
  clueId: string | null;
  /** When it can be sent: while a set plays on the zone's stage, always, or between two festival minutes. */
  when: "during-set" | "always" | { from: number; to: number };
}

export const CATALOG: readonly CatalogEntry[] = [
  // A test quest, until Sebi's list of real quests and offers arrives.
  {
    id: "central-artist-nou",
    zoneId: "central-stage",
    kind: "stage",
    title: "{artist} cântă la Central Stage până la {pana_la}",
    text: "Primești {puncte} după ce rezolvi indiciul de acolo. Ai loc în primele rânduri.",
    perk: "Loc în primele rânduri",
    clueId: null,
    when: "during-set",
  },
];

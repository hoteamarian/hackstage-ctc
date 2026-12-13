/**
 * The catalog of quests and offers (docs/FAZA-3.md, "Catalogul de quest-uri și oferte"): what a stage or a stand can
 * offer. The planner proposes only what is here; nothing about a stand is written in code. Shared with Sebi: the
 * shape (CatalogEntry) is Marian's, the rows are Sebi's. Changed only through a pull request, like zones.ts.
 *
 * - stage: a quest to a stage, for people strolling or leaving a set;
 * - activation: a quest to a stand that sells neither food nor drink (a game, an experience);
 * - offer: what a stand that sells food or drink adds to a pont sent its way.
 *
 * Sponsors and offers are fictional (Kosmo Cola, RevoPay, Mango Mobile).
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
  {
    id: "arena-set",
    zoneId: "arena",
    kind: "stage",
    title: "{artist} la Arena până la {pana_la}",
    text: "E loc în față. Primești {puncte} după indiciul de lângă scenă.",
    perk: "Acces pe culoarul din față",
    clueId: null,
    when: "during-set",
  },
  {
    id: "the-fool-set",
    zoneId: "the-fool",
    kind: "activation",
    title: "Stand-up cu {artist} la The Fool",
    text: "Mai sunt locuri până la {pana_la}. Primești {puncte} după indiciul de la intrare.",
    perk: "Un suc din partea casei",
    clueId: null,
    when: "during-set",
  },
  {
    id: "promenada-tur",
    zoneId: "promenada",
    kind: "activation",
    title: "Fashion Street e liberă acum",
    text: "Fă turul standurilor de pe Promenadă. Primești {puncte} la final.",
    perk: "−15% la merch Push&Bear",
    clueId: null,
    when: { from: 1410, to: 1680 },
  },
  {
    id: "parc-fara-coada",
    zoneId: "parc-distractii",
    kind: "activation",
    title: "Fără coadă la Parcul de distracții",
    text: "Urcă în orice carusel acum și primești {puncte}.",
    perk: "O tură gratuită",
    clueId: null,
    when: { from: 1410, to: 1680 },
  },
  {
    id: "muzeu-liber",
    zoneId: "muzeul-planetelor",
    kind: "activation",
    title: "Muzeul Planetelor e aproape gol",
    text: "Intră acum, fără coadă. Primești {puncte} după indiciul din sala cu inele.",
    perk: null,
    clueId: null,
    when: { from: 1410, to: 1680 },
  },
  {
    id: "nova-topup",
    zoneId: "sponsor-2",
    kind: "activation",
    title: "Încarcă brățara la RevoPay",
    text: "La stand nu e coadă. Primești {puncte} când ajungi.",
    perk: "Top-up fără comision",
    clueId: null,
    when: { from: 1320, to: 1680 },
  },
  {
    id: "lunar-incarcare",
    zoneId: "sponsor-3",
    kind: "activation",
    title: "Telefon descărcat? Mango Mobile",
    text: "Ai prize și baterii externe la stand. Primești {puncte} când ajungi.",
    perk: "30 de minute de încărcare gratuită",
    clueId: null,
    when: { from: 1320, to: 1680 },
  },
  {
    id: "beraria-oferta",
    zoneId: "beraria",
    kind: "offer",
    title: "Ofertă la Berăria NIBIRU",
    text: "Covrig cald la orice comandă.",
    perk: "Covrig cald gratuit la orice comandă",
    clueId: null,
    when: "always",
  },
  {
    id: "food-corner-oferta",
    zoneId: "food-corner",
    kind: "offer",
    title: "Ofertă la Food Corner",
    text: "Limonadă mică la orice meniu.",
    perk: "Limonadă mică gratuită la orice meniu",
    clueId: null,
    when: "always",
  },
  {
    id: "bar-arena-oferta",
    zoneId: "bar-1",
    kind: "offer",
    title: "Ofertă la Bar Arena",
    text: "Apă la orice comandă.",
    perk: "Apă plată gratuită la orice comandă",
    clueId: null,
    when: "always",
  },
  {
    id: "bar-central-oferta",
    zoneId: "bar-2",
    kind: "offer",
    title: "Ofertă la Bar Central",
    text: "Al doilea suc la jumătate de preț.",
    perk: "Al doilea suc la jumătate de preț",
    clueId: null,
    when: "always",
  },
  {
    id: "bar-promenada-oferta",
    zoneId: "bar-3",
    kind: "offer",
    title: "Ofertă la Bar Promenadă",
    text: "Limonade mai ieftine.",
    perk: "−10% la limonade",
    clueId: null,
    when: "always",
  },
  {
    id: "bar-intrare-oferta",
    zoneId: "bar-4",
    kind: "offer",
    title: "Ofertă la Bar Intrare",
    text: "Sucuri și apă mai ieftine.",
    perk: "−10% la sucuri și apă",
    clueId: null,
    when: "always",
  },
  {
    id: "orbit-oferta",
    zoneId: "sponsor-1",
    kind: "offer",
    title: "Ofertă la standul Kosmo Cola",
    text: "A doua Kosmo Cola gratuită.",
    perk: "A doua Kosmo Cola gratuită",
    clueId: null,
    when: "always",
  },
];

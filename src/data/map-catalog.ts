import type { PinCategory } from "./map";

/**
 * Locațiile demo de pe hartă (32): 24 de zone simulate (zone: true, cu aceleași id-uri în zones.ts) + 8 puncte doar pe hartă.
 * `code` = litera din legenda hărții oficiale. Sponsorii și barurile au nume inventate.
 */
export interface CatalogItem {
  id: string;
  name: string;
  category: PinCategory;
  /** Etichetă unică (1–3 caractere) afișată pe pin și în listă. */
  label: string;
  code?: string;
  /** true = zonă simulată (în zones.ts: oameni, aglomerare, cozi); false = doar punct pe hartă. */
  zone: boolean;
}

export const MAP_CATALOG: CatalogItem[] = [
  { id: "arena", name: "NIBIRU Arena", category: "stage", label: "A", code: "A", zone: true },
  { id: "central-stage", name: "NIBIRU Central Stage", category: "stage", label: "B", code: "B", zone: true },
  { id: "beraria", name: "Berăria NIBIRU", category: "bar", label: "C", code: "C", zone: true },
  { id: "the-fool", name: "The Fool, stand-up", category: "experience", label: "D", code: "D", zone: true },
  { id: "hype-play", name: "Hype Play", category: "experience", label: "E", code: "E", zone: false },
  { id: "parc-distractii", name: "Parcul de distracții", category: "experience", label: "F", code: "F", zone: true },
  { id: "muzeul-planetelor", name: "Muzeul Planetelor", category: "experience", label: "G", code: "G", zone: true },
  { id: "roata", name: "Roata panoramică", category: "experience", label: "H", code: "H", zone: false },
  { id: "food-corner", name: "Food Corner", category: "food", label: "FC", zone: true },
  // Zona de mâncare și băuturi lângă Arena (simularea realistă, docs/SIMULARE-REALISTA.md): poziție aleasă de noi, de confirmat cu Sebi.
  { id: "terasa-arena", name: "Terasa Arena", category: "food", label: "TA", zone: true },
  { id: "promenada", name: "Promenada și Fashion Street", category: "experience", label: "PR", zone: true },
  { id: "sponsor-1", name: "Stand Kosmo Cola", category: "sponsor", label: "S1", zone: true },
  { id: "sponsor-2", name: "Stand RevoPay", category: "sponsor", label: "S2", zone: true },
  { id: "sponsor-3", name: "Stand Mango Mobile", category: "sponsor", label: "S3", zone: true },
  { id: "bar-1", name: "Bar Arena", category: "bar", label: "B1", zone: true },
  { id: "bar-2", name: "Bar Central", category: "bar", label: "B2", zone: true },
  { id: "bar-3", name: "Bar Promenadă", category: "bar", label: "B3", zone: true },
  { id: "bar-4", name: "Bar Intrare", category: "bar", label: "B4", zone: true },
  // Barurile din jurul NIBIRU Arena: simulate (zones.ts), cu câte 12 case: lumea de la scenă le umple întâi.
  { id: "bar-5", name: "Bar Arena 2", category: "bar", label: "B5", zone: true },
  { id: "bar-6", name: "Bar Arena 3", category: "bar", label: "B6", zone: true },
  { id: "bar-7", name: "Bar Arena 4", category: "bar", label: "B7", zone: true },
  { id: "bar-8", name: "Bar Arena 5", category: "bar", label: "B8", zone: true },
  { id: "bar-9", name: "Bar Arena 6", category: "bar", label: "B9", zone: true },
  { id: "bar-10", name: "Bar Arena 7", category: "bar", label: "B10", zone: true },
  { id: "intrare-nord", name: "Intrare nord", category: "entrance", label: "IN", zone: true },
  { id: "intrare-sud", name: "Intrare sud", category: "entrance", label: "IS", zone: true },
  // Stația de autobuz din parcare (stânga-sus pe hartă, «STATIE AUTOBUZ»).
  { id: "statie-autobuz", name: "Stație autobuz", category: "entrance", label: "BUS", zone: false },
  { id: "wc-1", name: "Toalete nord", category: "facility", label: "WC1", zone: false },
  { id: "wc-2", name: "Toalete sud", category: "facility", label: "WC2", zone: false },
  { id: "medic", name: "Punct medical", category: "facility", label: "+", zone: false },
  { id: "help-desk", name: "Help desk", category: "facility", label: "?", zone: false },
  { id: "top-up", name: "Top-up", category: "facility", label: "TU", zone: false },
];

if (process.env.NODE_ENV !== "production") {
  const seenIds = new Set<string>();
  const seenLabels = new Set<string>();
  const dupIds: string[] = [];
  const dupLabels: string[] = [];
  for (const item of MAP_CATALOG) {
    if (seenIds.has(item.id)) dupIds.push(item.id);
    seenIds.add(item.id);
    if (seenLabels.has(item.label)) dupLabels.push(item.label);
    seenLabels.add(item.label);
  }
  if (dupIds.length > 0 || dupLabels.length > 0) {
    console.error("map-catalog: duplicat", { ids: dupIds, labels: dupLabels });
  }
}

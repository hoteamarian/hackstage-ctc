import type { PinCategory } from "./map";

/**
 * Locațiile demo de pe hartă (25). Id-urile sunt cele din zones.ts (Marian).
 * `code` = litera din legenda hărții oficiale. Sponsorii și barurile au nume inventate.
 */
export interface CatalogItem {
  id: string;
  name: string;
  category: PinCategory;
  code?: string;
}

export const MAP_CATALOG: CatalogItem[] = [
  { id: "arena", name: "NIBIRU Arena", category: "stage", code: "A" },
  { id: "central-stage", name: "NIBIRU Central Stage", category: "stage", code: "B" },
  { id: "beraria", name: "Berăria NIBIRU", category: "bar", code: "C" },
  { id: "the-fool", name: "The Fool, stand-up", category: "experience", code: "D" },
  { id: "hype-play", name: "Hype Play", category: "experience", code: "E" },
  { id: "parc-distractii", name: "Parcul de distracții", category: "experience", code: "F" },
  { id: "muzeul-planetelor", name: "Muzeul Planetelor", category: "experience", code: "G" },
  { id: "roata", name: "Roata panoramică", category: "experience", code: "H" },
  { id: "food-corner", name: "Food Corner", category: "food" },
  { id: "promenada", name: "Promenada și Fashion Street", category: "experience" },
  { id: "sponsor-1", name: "Stand Orbit Cola", category: "sponsor" },
  { id: "sponsor-2", name: "Stand Nova Bank", category: "sponsor" },
  { id: "sponsor-3", name: "Stand Lunar Mobile", category: "sponsor" },
  { id: "bar-1", name: "Bar Arena", category: "bar" },
  { id: "bar-2", name: "Bar Central", category: "bar" },
  { id: "bar-3", name: "Bar Promenadă", category: "bar" },
  { id: "bar-4", name: "Bar Intrare", category: "bar" },
  { id: "intrare-nord", name: "Intrare nord", category: "entrance" },
  { id: "intrare-sud", name: "Intrare sud", category: "entrance" },
  // Stația e în afara decupajului (peste calea ferată): pinul se pune la marginea din stânga, lângă Intrare nord.
  { id: "statie-autobuz", name: "Stație autobuz", category: "entrance" },
  { id: "wc-1", name: "Toalete nord", category: "facility" },
  { id: "wc-2", name: "Toalete sud", category: "facility" },
  { id: "medic", name: "Punct medical", category: "facility" },
  { id: "help-desk", name: "Help desk", category: "facility" },
  { id: "top-up", name: "Top-up", category: "facility" },
];

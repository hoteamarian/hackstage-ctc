/**
 * Event imagery: crops exported by redesign/photos/export.mjs (manifest.json next to the files).
 * Keyed by event id, like a CMS asset table. Alt texts describe the photo, not the event.
 */
import manifest from "../../public/img/events/manifest.json";

export interface Crop {
  src: string;
  width: number;
  height: number;
}
export interface EventMedia {
  "45"?: Crop;
  "169"?: Crop;
  alt: string;
}

const ALT: Record<string, string> = {
  hero: "Stațiunea NIBIRU văzută de sus, la apus, cu luminile aprinse deasupra norilor",
  "galaxia-2027": "Scenă cu un inel de lumină și jeturi de foc, mulțimea în față",
  "nebula-x-2027": "Scenă magenta cu un inel luminos, mulțime văzută din spate",
  "rock-days-2027": "Scenă albastră cu inel de lumini, mulțime mare în fața ei",
  "k-pop-days-2027": "Arena văzută de sus, lasere albastre și mulțime violet",
  "stardust-2027": "Scenă cu spoturi albe, noaptea, în fața unei mulțimi mari",
  "retrograde-2027": "Arena văzută de sus, în lumină roșie, cu fascicule de lasere",
  "promenada-2027": "Planete gonflabile luminate la apus, oameni pe alee",
  "beraria-bdlp-2027-08-13": "Artist pe scenă văzut din spate, publicul cu lanternele telefoanelor aprinse",
  "the-fool-2027-08-14": "Seară de stand-up, publicul văzut din spate",
  "hype-play-2027": "Tobogane lungi în lumina caldă de după-amiază",
  "drop-1-leu-2027": "Felinar aprins pe nisip, la ora albastră",
  "mina-2027": "Sală goală cu proiecții de lumină roz și turcoaz",
  "resort-planets": "Planetele NIBIRU pe iarbă, la apus",
  "resort-night": "Promenada NIBIRU noaptea, văzută de sus",
};

const table = manifest as Record<string, { "45"?: Crop & { source: string }; "169"?: Crop & { source: string } }>;

/** A photo of the NIBIRU library by its key (events store the key they use). */
export function mediaFor(id: string | null | undefined): EventMedia | null {
  if (!id) return null;
  const m = table[id];
  if (!m) return null;
  return { ...m, alt: ALT[id] ?? "" };
}

/** The NIBIRU photo library: every photo with a 4:5 crop (the event photo), by key. */
export function photoLibrary(): { key: string; media: EventMedia }[] {
  return Object.keys(table)
    .filter((k) => table[k]?.["45"] && k !== "hero")
    .map((k) => ({ key: k, media: mediaFor(k)! }));
}

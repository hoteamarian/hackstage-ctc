// The official map without its details, for "Aglomerație" on the fan's map (docs/AGLOMERATIE.md, section 4).
// What the map draws over the ground (its pink and purple markers, the stalls, the planets, the courts) is taken out
// by color and filled in from the ground around it; a median filter then wipes out the lettering and the small
// icons. What stays is the ground: walkways, lawns, trees, the sea. Gray and light, so the pins over it read first.
// Same size as Sebi's map, so the coordinates stay the same. Run after scripts/build-map.mjs:
// `node scripts/build-quiet-map.mjs`.
import { resolve } from "node:path";
import sharp from "sharp";

const SRC = resolve("public/map/nibiru-2026-campus.webp");
const OUT = resolve("public/map/nibiru-2026-campus-quiet.webp");

/** A pixel at least this saturated is drawn over the ground, unless it is green (lawns, trees) or the pale sea. */
const DRAWN_SATURATION = 0.22;
const GREEN_HUE = [60, 170];
const SEA_HUE = [180, 240];
/** The sea is pale; the courts, as blue, are not. */
const SEA_MAX_SATURATION = 0.5;
/** How far around a removed marker the ground is looked for, in px (the largest markers are ~80 px wide). */
const FILL_SIGMA = 24;
/** Lettering and icons left over are thinner than this, in px. */
const MEDIAN_PX = 7;
/** How much of the map's contrast is kept; the rest goes to white. */
const CONTRAST = 0.45;

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const n = width * height;

// The ground: every pixel not drawn over it, with a mask of which ones those are.
const ground = Buffer.alloc(n * 3);
// Three channels like the ground: sharp returns three channels for a blurred one-channel image.
const kept = Buffer.alloc(n * 3);
for (let i = 0; i < n; i++) {
  const r = data[i * 3];
  const g = data[i * 3 + 1];
  const b = data[i * 3 + 2];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const saturation = max === 0 ? 0 : (max - min) / max;
  if (saturation >= DRAWN_SATURATION && !isGround(r, g, b, max, min, saturation)) continue;
  ground[i * 3] = r;
  ground[i * 3 + 1] = g;
  ground[i * 3 + 2] = b;
  kept.fill(255, i * 3, i * 3 + 3);
}

// Each removed pixel takes the average of the ground around it (normalized convolution).
const blur = (buf) => sharp(buf, { raw: { width, height, channels: 3 } }).blur(FILL_SIGMA).raw().toBuffer();
const [groundBlur, keptBlur] = await Promise.all([blur(ground), blur(kept)]);
const filled = Buffer.alloc(n * 3);
for (let j = 0; j < n * 3; j++) {
  filled[j] = kept[j] ? data[j] : keptBlur[j] > 0 ? Math.min(255, (groundBlur[j] * 255) / keptBlur[j]) : 255;
}

const out = await sharp(filled, { raw: { width, height, channels: 3 } })
  .median(MEDIAN_PX)
  .grayscale()
  .linear(CONTRAST, 255 * (1 - CONTRAST))
  .webp({ quality: 80 })
  .toFile(OUT);

console.log(`${OUT}: ${out.width}×${out.height}, ${Math.round(out.size / 1024)} KB`);

/** A colored pixel that belongs to the ground: a lawn or a tree, or the sea. */
function isGround(r, g, b, max, min, saturation) {
  if (max === min) return false;
  let hue;
  if (max === r) hue = ((g - b) / (max - min)) % 6;
  else if (max === g) hue = (b - r) / (max - min) + 2;
  else hue = (r - g) / (max - min) + 4;
  hue = (hue * 60 + 360) % 360;
  if (hue >= GREEN_HUE[0] && hue <= GREEN_HUE[1]) return true;
  return hue >= SEA_HUE[0] && hue <= SEA_HUE[1] && saturation < SEA_MAX_SATURATION;
}

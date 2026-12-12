import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import sharp from "sharp";

const SRC = resolve("assets/map/nibiru-2026-original.webp");
const OUT = resolve("public/map/nibiru-2026-campus.webp");

const PATCHES = [
  {
    name: "legend",
    rect: { x: 170, y: 600, width: 1160, height: 1416 },
    sample: { left: 1357, top: 1342 },
  },
  {
    name: "title-logo",
    rect: { x: 2730, y: 130, width: 830, height: 270 },
    sample: { left: 2683, top: 358 },
  },
];

async function sampleRgb(inputPath, { left, top }) {
  const buf = await sharp(inputPath)
    .extract({ left, top, width: 1, height: 1 })
    .raw()
    .toBuffer();
  return [buf[0], buf[1], buf[2]];
}

function solidRectSvg(width, height, [r, g, b]) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="rgb(${r},${g},${b})"/></svg>`,
  );
}

async function main() {
  mkdirSync(dirname(OUT), { recursive: true });

  const overlays = [];
  for (const patch of PATCHES) {
    const rgb = await sampleRgb(SRC, patch.sample);
    console.log(`${patch.name}: sampled (${patch.sample.left}, ${patch.sample.top}) -> rgb(${rgb.join(", ")})`);
    overlays.push({
      input: solidRectSvg(patch.rect.width, patch.rect.height, rgb),
      left: patch.rect.x,
      top: patch.rect.y,
    });
  }

  await sharp(SRC).composite(overlays).webp({ quality: 85 }).toFile(OUT);
  console.log(`Generated ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

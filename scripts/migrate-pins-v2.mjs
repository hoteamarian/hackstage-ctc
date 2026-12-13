import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const PINS_PATH = resolve("src/data/map-pins.json");

const MAP_CROP_V1 = { x: 1476, y: 403, width: 2364, height: 1613 };
const MAP_CROP_V2 = { x: 0, y: 0, width: 3840, height: 2016 };

function clampPct(n) {
  return Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
}

function migratePinV1(p) {
  const px = MAP_CROP_V1.x + (p.x / 100) * MAP_CROP_V1.width;
  const py = MAP_CROP_V1.y + (p.y / 100) * MAP_CROP_V1.height;
  return {
    id: p.id,
    x: clampPct((px / MAP_CROP_V2.width) * 100),
    y: clampPct((py / MAP_CROP_V2.height) * 100),
  };
}

const data = JSON.parse(readFileSync(PINS_PATH, "utf8"));

if (data.version === 2) {
  console.log("src/data/map-pins.json este deja version: 2; nimic de migrat.");
  process.exit(0);
}

if (data.version !== 1 || !Array.isArray(data.pins)) {
  console.error("Format necunoscut în src/data/map-pins.json.");
  process.exit(1);
}

const migratedPins = data.pins.map((p) => {
  const next = migratePinV1(p);
  console.log(`${p.id}: (${p.x}, ${p.y}) → (${next.x}, ${next.y})`);
  return next;
});

const nextFile = {
  version: 2,
  crop: MAP_CROP_V2,
  pins: migratedPins,
};

writeFileSync(PINS_PATH, `${JSON.stringify(nextFile, null, 2)}\n`, "utf8");
console.log(`Migrat ${migratedPins.length} pini la version: 2.`);

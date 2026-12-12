/**
 * Harta oficială NIBIRU 2026: contract comun Sebi ↔ Marian.
 * Ambele hărți (2D și 3D) folosesc aceeași imagine și același decupaj, deci aceleași coordonate:
 * x, y între 0 și 100 = procente din MAP_CROP (stânga-sus = 0, 0). `Zone.x` / `Zone.y` din zones.ts folosesc aceeași convenție.
 */
export const MAP_IMAGE = { src: "/map/nibiru-2026.webp", width: 3840, height: 2016 } as const;

/** Zona festivalului din imaginea oficială, în pixeli ai imaginii originale (fără legendă, parcare, logo). */
export const MAP_CROP = { x: 1476, y: 403, width: 2364, height: 1613 } as const;

export const MAP_ASPECT = MAP_CROP.width / MAP_CROP.height;

export type PinCategory = "stage" | "bar" | "food" | "sponsor" | "experience" | "entrance" | "facility";

/** x, y: 0–100, procente din MAP_CROP, cu o zecimală. */
export interface MapPin {
  id: string;
  x: number;
  y: number;
}

export interface MapPinsFile {
  version: 1;
  crop: typeof MAP_CROP;
  pins: MapPin[];
}

/** Limitează la 0–100 și rotunjește la o zecimală. */
export function clampPct(n: number): number {
  return Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
}

/**
 * Scara hărții: lățimea decupajului în metri. ESTIMAT (de la calea ferată până la mare), de calibrat.
 * Folosit pentru distanțe și timpi de mers (ex. mesajul de plecare spre stația de autobuz).
 */
export const MAP_WIDTH_M = 700;
export const MAP_HEIGHT_M = MAP_WIDTH_M / MAP_ASPECT;

/** Distanța în linie dreaptă, în metri, între două puncte x/y (0–100). */
export function distanceM(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = ((a.x - b.x) / 100) * MAP_WIDTH_M;
  const dy = ((a.y - b.y) / 100) * MAP_HEIGHT_M;
  return Math.hypot(dx, dy);
}

/** Minute de mers pe jos (1,2 m/s, cu ×1,3 pentru alei care nu merg în linie dreaptă), rotunjit în sus. */
export function walkMinutes(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.ceil((distanceM(a, b) * 1.3) / 72);
}

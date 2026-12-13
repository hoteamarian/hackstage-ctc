import { clampPct, MAP_HEIGHT_M, MAP_WIDTH_M } from "@/data/map";
import type { Validation } from "@/data/missions";
import { getLocation } from "@/components/map/locations";

export interface HuntStep {
  clue: string;
  placeId: string;
  validation: Validation;
  radiusM: number;
  offsetM: { dx: number; dy: number };
}

export interface Hunt {
  id: string;
  title: string;
  sponsorId: string;
  coins: number;
  hintCost: number;
  voucher: string;
  steps: HuntStep[];
}

export const HUNT: Hunt = {
  id: "comoara-planetelor",
  title: "Comoara planetelor",
  sponsorId: "lunar",
  coins: 200,
  hintCost: 20,
  voucher: "Husă de telefon Mango Mobile",
  steps: [
    {
      clue: "Planetele nu se învârt aici în jurul Soarelui, ci în jurul tău. Caut-o pe cea cu inele.",
      placeId: "muzeul-planetelor",
      validation: "qr",
      radiusM: 120,
      offsetM: { dx: 60, dy: -50 },
    },
    {
      clue: "Ai văzut planetele de jos. Acum urcă să vezi tot festivalul de sus.",
      placeId: "roata",
      validation: "gps",
      radiusM: 100,
      offsetM: { dx: -45, dy: 40 },
    },
    {
      clue: "Unde e cel mai mult zgomot la noapte? Pe scena cea mare din dreapta hărții.",
      placeId: "central-stage",
      validation: "staff",
      radiusM: 110,
      offsetM: { dx: -50, dy: 55 },
    },
    {
      clue: "Comoara e la cei care țin festivalul conectat.",
      placeId: "sponsor-3",
      validation: "qr",
      radiusM: 90,
      offsetM: { dx: 40, dy: -35 },
    },
  ],
};

/** Ține locul ascuns în zona de căutare: lungimea deplasării e cel mult 0,8 × raza; rotunjit la metru. */
export function clampOffset(
  offset: { dx: number; dy: number },
  radiusM: number,
): { dx: number; dy: number } {
  const max = Math.max(0, 0.8 * radiusM);
  const len = Math.hypot(offset.dx, offset.dy);
  if (len <= max || len === 0) {
    return { dx: Math.round(offset.dx) || 0, dy: Math.round(offset.dy) || 0 };
  }
  const scale = max / len;
  return {
    dx: Math.round(offset.dx * scale) || 0,
    dy: Math.round(offset.dy * scale) || 0,
  };
}

export function huntZone(
  step: HuntStep,
  hint: boolean,
): { x: number; y: number; rxPct: number; ryPct: number } {
  const loc = getLocation(step.placeId) ?? { x: 50, y: 50 };
  const factor = hint ? 0.5 : 1;
  const x = clampPct(loc.x + ((step.offsetM.dx * factor) / MAP_WIDTH_M) * 100);
  const y = clampPct(loc.y + ((step.offsetM.dy * factor) / MAP_HEIGHT_M) * 100);
  const rxPct = ((step.radiusM * factor) / MAP_WIDTH_M) * 100;
  const ryPct = ((step.radiusM * factor) / MAP_HEIGHT_M) * 100;
  return { x, y, rxPct, ryPct };
}

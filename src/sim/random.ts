/**
 * Seeded generator (mulberry32). Integer operations only, so every JavaScript engine gives the same
 * sequence: the scenario comes out identical in Node (the tests) and in any browser.
 */
export type Rng = () => number;

export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number between lo and hi. */
export const between = (rng: Rng, lo: number, hi: number) => lo + (hi - lo) * rng();

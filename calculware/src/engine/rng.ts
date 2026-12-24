// Hasard à graine (mulberry32). L'état est un simple nombre : il se range dans la partie ou
// dans la sauvegarde, et la même graine redonne exactement la même partie.

export type Rng = { s: number };

/** Texte → graine 32 bits (xmur3). */
export function hashSeed(text: string): number {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

export const rngFrom = (seed: string): Rng => ({ s: hashSeed(seed) });

/** Nombre dans [0, 1[. Fait avancer l'état. */
export function random(r: Rng): number {
  r.s = (r.s + 0x6d2b79f5) >>> 0;
  let t = r.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function pick<T>(r: Rng, list: readonly T[]): T {
  if (!list.length) throw new Error("tirage dans une liste vide");
  return list[Math.floor(random(r) * list.length)]!;
}

export function pickWeighted<T>(r: Rng, list: readonly T[], weight: (t: T) => number): T {
  if (!list.length) throw new Error("tirage dans une liste vide");
  let roll = random(r) * list.reduce((s, x) => s + weight(x), 0);
  return list.find((x) => (roll -= weight(x)) < 0) ?? list.at(-1)!;
}

/** Copie mélangée (Fisher-Yates). */
export function shuffle<T>(r: Rng, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random(r) * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

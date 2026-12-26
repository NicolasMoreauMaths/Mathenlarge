/** Suite de nombres entre 0 et 1, toujours la même pour une même graine. */
export function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
/** Une graine tirée d'un texte : chaque indice est mélangé à sa façon. */
export const seedFrom = (text: string, seed = 0): number => [...text].reduce((h, c) => Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0, (2166136261 ^ seed) >>> 0);

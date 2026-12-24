// Générateur pseudo-aléatoire à graine (mulberry32) : la même graine redonne exactement la même partie.
/** Nombre dans [0, 1[ ; chaque appel avance d'un cran */
export type Rng = () => number;

/** Hachage d'un texte en entier 32 bits (xmur3) */
function hash(text: string): number {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}
/** `stream` sépare les usages (un par journée) : une journée ne décale jamais la suivante. */
export function createRng(seed: string, stream = ""): Rng {
  let s = hash(`${seed}::${stream}`);
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Tirage selon des poids ; null si aucun poids n'est positif */
export function pick<T>(rng: Rng, items: readonly T[], weight: (x: T) => number): T | null {
  const total = items.reduce((t, x) => t + Math.max(0, weight(x)), 0);
  if (!(total > 0)) return null;
  let r = rng() * total, last: T | null = null;
  for (const x of items) { const w = Math.max(0, weight(x)); if (!w) continue; last = x; if ((r -= w) < 0) return x; }
  return last;
}

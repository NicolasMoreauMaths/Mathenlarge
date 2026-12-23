// Générateur pseudo-aléatoire à graine (mulberry32). L'état est un simple
// nombre : il se sauvegarde avec la partie, et une même graine redonne
// exactement la même partie (indispensable pour les tests et la reprise).

export type RngState = { s: number };

/** Hachage d'une chaîne en entier 32 bits (xmur3). */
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

/** Un flux indépendant par usage (carte, combat, récompenses, questions…) : tirer une question ne décale pas les pioches. */
export function rngFromSeed(seed: string, stream = ""): RngState {
  return { s: hashSeed(`${seed}::${stream}`) };
}

/** Nombre dans [0, 1[. Fait avancer l'état. */
export function nextFloat(r: RngState): number {
  r.s = (r.s + 0x6d2b79f5) >>> 0;
  let t = r.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Entier dans [min, max] (bornes comprises). */
export function nextInt(r: RngState, min: number, max: number): number {
  return min + Math.floor(nextFloat(r) * (max - min + 1));
}

export function pick<T>(r: RngState, items: readonly T[]): T {
  if (items.length === 0) throw new Error("pick : liste vide");
  return items[Math.floor(nextFloat(r) * items.length)]!;
}

/** Mélange en place (Fisher-Yates) et renvoie le tableau. */
export function shuffle<T>(r: RngState, items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(nextFloat(r) * (i + 1));
    [items[i], items[j]] = [items[j]!, items[i]!];
  }
  return items;
}

/** Tirage pondéré. Les poids nuls ou négatifs ne sortent jamais. */
export function weightedPick<T>(r: RngState, items: readonly T[], weight: (item: T) => number): T {
  const weights = items.map((it) => Math.max(0, weight(it)));
  const total = weights.reduce((a, b) => a + b, 0);
  if (items.length === 0 || total <= 0) throw new Error("weightedPick : aucun élément tirable");
  let x = nextFloat(r) * total;
  for (let i = 0; i < items.length; i++) {
    x -= weights[i]!;
    if (x < 0) return items[i]!;
  }
  return items[items.length - 1]!;
}

/** Graine lisible pour une nouvelle partie (affichée au joueur, ressaisissable). */
export function randomSeed(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 8; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

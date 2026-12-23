// Le hasard, rejouable grâce au code de partie : deux joueurs qui entrent le
// même code reçoivent les mêmes cartes, les mêmes rivaux et le même refuge.
// ATTENTION : toute modification ici change les parties de tous les codes.

export type Rng = () => number;

export function hacher(texte: string): number {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) { h ^= texte.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function generateur(graine: number): Rng {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngPour(run: { graine: number }, cle: string): Rng { return generateur(hacher(run.graine + ":" + cle)); }

export function hasard(rng?: Rng | null): number { return (rng || Math.random)(); }
export function tirer<T>(tab: readonly T[], rng?: Rng | null): T { return tab[Math.floor(hasard(rng) * tab.length)] as T; }
export function entier(rng: Rng | null | undefined, a: number, b: number): number { return a + Math.floor(hasard(rng) * (b - a + 1)); }
export function melanger<T>(tab: readonly T[], rng?: Rng | null): T[] {
  const t = tab.slice();
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(hasard(rng) * (i + 1));
    const x = t[i] as T; t[i] = t[j] as T; t[j] = x;
  }
  return t;
}

/** Tirage pondéré : chaque choix a sa « chance » ; null si le tirage tombe après la dernière. */
export function tirerSelonChance<T extends { chance?: number }>(choix: readonly T[], rng?: Rng | null): T | null {
  const x = hasard(rng);
  let cumul = 0;
  for (const c of choix) {
    if (c.chance == null) return c; // sans chance indiquée : « tout le reste »
    cumul = Math.round((cumul + c.chance) * 1e9) / 1e9;
    if (x < cumul) return c;
  }
  return null;
}

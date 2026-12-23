// Le hasard. Dans le jeu il vient du navigateur ; dans les tests et la validation, d'une graine (toujours les mêmes tirages).

export type Rng = () => number;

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

export function hasard(rng?: Rng | null): number { return (rng || Math.random)(); }
/** Un nombre entier entre a et b, bornes comprises */
export function entier(rng: Rng | null | undefined, a: number, b: number): number { return a + Math.floor(hasard(rng) * (b - a + 1)); }
export function tirer<T>(tab: readonly T[], rng?: Rng | null): T {
  if (!tab.length) throw new Error("tirage dans une liste vide");
  return tab[Math.floor(hasard(rng) * tab.length)] as T;
}
export function melanger<T>(tab: readonly T[], rng?: Rng | null): T[] {
  const t = tab.slice();
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(hasard(rng) * (i + 1));
    const x = t[i] as T; t[i] = t[j] as T; t[j] = x;
  }
  return t;
}
/** Un choix parmi plusieurs, chacun avec son poids (1 si rien n'est indiqué) */
export function tirerSelonPoids<T extends { poids?: number }>(choix: readonly T[], rng?: Rng | null): T {
  let x = hasard(rng) * choix.reduce((s, c) => s + (c.poids ?? 1), 0);
  for (const c of choix) if ((x -= c.poids ?? 1) < 0) return c;
  return choix[choix.length - 1]!;
}

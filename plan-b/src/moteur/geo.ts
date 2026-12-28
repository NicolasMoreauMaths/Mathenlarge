/** Géométrie du plan : points à coordonnées entières et transformations, sans aucun affichage. */
export interface P { x: number; y: number }
/** Partie linéaire d'une transformation : (x ; y) ↦ (a x + b y ; c x + d y). */
export type Lin = readonly [number, number, number, number];

export const p = (x: number, y: number): P => ({ x, y });
export const egal = (a: P, b: P): boolean => a.x === b.x && a.y === b.y;
export const plus = (a: P, b: P): P => ({ x: a.x + b.x, y: a.y + b.y });
export const moins = (a: P, b: P): P => ({ x: a.x - b.x, y: a.y - b.y });
export const manhattan = (a: P, b: P): number => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const carre = (a: P, b: P): number => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export const entier = (a: P): boolean => Number.isInteger(a.x) && Number.isInteger(a.y);
export const cle = (a: P): string => `${a.x},${a.y}`;
export const appliquer = (l: Lin, v: P): P => ({ x: l[0] * v.x + l[1] * v.y || 0, y: l[2] * v.x + l[3] * v.y || 0 });
export const DIRS: readonly P[] = [p(1, 0), p(0, 1), p(-1, 0), p(0, -1)];

export type Axe = "v" | "h" | "d" | "a";
export type Angle = 90 | -90 | 180;
export const AXES: Record<Axe, Lin> = { v: [-1, 0, 0, 1], h: [1, 0, 0, -1], d: [0, 1, 1, 0], a: [0, -1, -1, 0] };
export const ROTS: Record<string, Lin> = { "90": [0, -1, 1, 0], "-90": [0, 1, -1, 0], "180": [-1, 0, 0, -1] };
export const IDENTITE: Lin = [1, 0, 0, 1];
export const homothetie = (k: number): Lin => [k, 0, 0, k];

/** Image de m par la transformation de centre c et de partie linéaire l. */
export const image = (l: Lin, c: P, m: P): P => plus(c, appliquer(l, moins(m, c)));

/** Écrit un nombre à la française (vrai signe moins, virgule). */
export const nb = (n: number): string => String(n).replace("-", "−").replace(".", ",");
export const coord = (a: P): string => `(${nb(a.x)} ; ${nb(a.y)})`;

export interface Frac { n: number; d: number }
const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : Math.abs(a));
export const frac = (n: number, d: number): Frac => { const g = pgcd(n, d) || 1, s = d < 0 ? -1 : 1; return { n: s * n / g || 0, d: s * d / g }; };
export const fracEgal = (a: Frac, b: Frac): boolean => a.n * b.d === b.n * a.d;
export const fracTexte = (f: Frac): string => (f.d === 1 ? nb(f.n) : `${nb(f.n)}/${f.d}`);
/** Lit « 3 », « -1/2 », « 0,5 »… ; null si ce n'est pas un nombre. */
export function lireFrac(t: string): Frac | null {
  const s = t.replace(/\s/g, "").replace(/−/g, "-").replace(",", ".");
  const m = /^([+-]?\d+)\/([+-]?\d+)$/.exec(s); if (m) return Number(m[2]) ? frac(Number(m[1]), Number(m[2])) : null;
  if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return null;
  const v = Number(s); return frac(Math.round(v * 1000), 1000);
}
/** Le point (x ; y) est-il sur la droite y = a x + b ? */
export const surDroite = (a: Frac, b: Frac, m: P): boolean => m.y * a.d * b.d === a.n * m.x * b.d + b.n * a.d;
/** Droite passant par deux points d'abscisses différentes. */
export function droite(m: P, n: P): { a: Frac; b: Frac } | null {
  if (m.x === n.x) return null;
  const a = frac(n.y - m.y, n.x - m.x); return { a, b: frac(m.y * a.d - a.n * m.x, a.d) };
}

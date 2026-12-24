// Boîte à outils des modèles de questions : nombres, écriture à la française,
// propositions de QCM, déclaration. Aucun énoncé ici.
// Le moteur des modèles (dés, graines) est dans engine/models.ts.

import { gcd } from "../engine/math/check.ts";
import { Reroll } from "../engine/models.ts";
import type { Dice, Draft, Model } from "../engine/models.ts";
import type { Level } from "../schemas/common.ts";

export type { Dice, Draft } from "../engine/models.ts";

// ── nombres ──

export { gcd };
export const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;
/** Efface le bruit des calculs à virgule (0,1 + 0,2 = 0,3). */
export const r = (x: number): number => { const v = Math.round(x * 1e9) / 1e9; return v === 0 ? 0 : v; };
export const sum = (l: readonly number[]): number => r(l.reduce((a, b) => a + b, 0));
export const isPrime = (n: number): boolean => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
export const PRIMES = Array.from({ length: 100 }, (_, i) => i).filter(isPrime);
export const divisors = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1).filter((k) => n % k === 0);
/** Facteurs premiers dans l'ordre croissant : 12 → [2, 2, 3]. */
export function primeFactors(n: number): number[] {
  const out: number[] = [];
  for (let p = 2; n > 1; p++) while (n % p === 0) { out.push(p); n /= p; }
  return out;
}
/** Triplets de Pythagore (côté, côté, hypoténuse) à petits nombres. */
export const TRIPLES: readonly (readonly [number, number, number])[] = [
  [3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25], [20, 21, 29],
];

// ── écriture ──

/** Nombre à la française, lisible par l'analyseur : 45 000 ; -3,5. */
export function n(x: number): string {
  const [i, d] = String(Math.abs(r(x))).split(".") as [string, string | undefined];
  return (r(x) < 0 ? "-" : "") + i.replace(/\B(?=(\d{3})+$)/g, " ") + (d ? `,${d}` : "");
}
/** Le même, entre parenthèses s'il est négatif : (-3). */
export const p = (x: number): string => (x < 0 ? `(${n(x)})` : n(x));
/** Avec son signe : + 3 ou - 3 (pour continuer une somme). */
export const plus = (x: number): string => (x < 0 ? `- ${n(-x)}` : `+ ${n(x)}`);
/** Le même nombre dans une phrase, hors des $…$ : le signe moins est un vrai « − ». */
export const t = (x: number): string => n(x).replace("-", "−");

/** Fraction irréductible : « 3/4 », « -2/3 » ou « 5 ». */
export function frac(a: number, b: number): string {
  if (b < 0) { a = -a; b = -b; }
  const g = gcd(a, b) || 1;
  return b / g === 1 ? n(a / g) : `${a / g}/${b / g}`;
}
/** Fraction telle quelle, sans simplifier. */
export const rawFrac = (a: number, b: number): string => `${a}/${b}`;

/** Monôme : 3x, -x, x^2 ; chaîne vide si le coefficient est nul. */
export const mono = (a: number, x = "x"): string => (a === 0 ? "" : a === 1 ? x : a === -1 ? `-${x}` : `${n(a)}${x}`);
/** Somme de termes [coefficient, lettre] (lettre vide = nombre seul) : 3x - 4. */
export function poly(...terms: readonly (readonly [number, string])[]): string {
  let out = "";
  for (const [a, x] of terms) {
    if (a === 0) continue;
    const body = x ? mono(Math.abs(a), x) : n(Math.abs(a));
    out += out ? ` ${a < 0 ? "-" : "+"} ${body}` : `${a < 0 ? "-" : ""}${body}`;
  }
  return out || "0";
}
/** ax + b */
export const lin = (a: number, b: number, x = "x"): string => poly([a, x], [b, ""]);

/** « 3 ; 5 ; 8 » */
export const list = (l: readonly number[]): string => l.map(t).join(" ; ");
/** « 2 ; 4 et 6 » */
export const listEt = (l: readonly number[]): string => (l.length < 2 ? l.map(t).join("") : `${l.slice(0, -1).map(t).join(" ; ")} et ${t(l[l.length - 1]!)}`);
export const s = (k: number): string => (Math.abs(k) >= 2 ? "s" : "");
/** « 1re », « 3e » */
export const rank = (k: number): string => (k === 1 ? "1re" : `${k}e`);

// ── QCM ──

/** Un QCM à quatre propositions : la bonne et trois erreurs plausibles, toutes différentes. S'il n'y en a pas assez, on retire les nombres. */
export function qcm(right: string, wrongs: readonly (string | null | false)[]): Pick<Draft, "type" | "choices" | "answer"> {
  const key = (x: string) => x.replace(/\s+/g, "");
  const seen = new Set([key(right)]);
  const kept: string[] = [];
  for (const w of wrongs) {
    if (!w || seen.has(key(w))) continue;
    seen.add(key(w));
    kept.push(w);
    if (kept.length === 3) break;
  }
  if (kept.length < 3) throw new Reroll("pas assez de propositions différentes");
  return { type: "qcm", choices: [right, ...kept], answer: right };
}
/** Entoure de $…$ */
export const m = (x: string | number): string => `$${typeof x === "number" ? n(x) : x}$`;
/** Trois nombres voisins du bon, pour compléter un QCM numérique. */
export const near = (x: number, step = 1): number[] => [x + step, x - step, x + 2 * step, x - 2 * step, x + 3 * step].map(r);

// ── déclaration ──

type Grades = Partial<Record<Level, number>>;
/** Déclare un modèle pour une ou plusieurs classes : `{ "5e": 2, "4e": 1 }` donne la difficulté dans chacune. */
export function define(theme: string, figure = false) {
  const models: Model[] = [];
  const add = (slug: string, tags: string[], grades: Grades, make: (d: Dice, level: Level) => Draft | null): void => {
    for (const [level, difficulty] of Object.entries(grades) as [Level, number][]) {
      models.push({ id: `${theme}-${level}-m-${slug}`, theme, level, difficulty, tags, ...(figure ? { figure } : {}), make: (d) => make(d, level) });
    }
  };
  return { models, add };
}

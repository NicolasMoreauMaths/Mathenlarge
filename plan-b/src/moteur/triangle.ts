/** Une longueur à calculer dans un triangle rectangle, sans quadrillage : l'hypoténuse, ou un côté de l'angle droit.
 *  Deux longueurs sont mesurées, la troisième est le trajet à régler. Les nombres changent à chaque essai : on ne gagne pas en devinant. */
import { type P, p } from "./geo.ts";
import { dir, dist, surPlaque } from "./libre.ts";
import type { Faute } from "./memoire.ts";
import { type Etat, creerMachine, creerUnite } from "./regles.ts";

export interface Releve { /** Ce qui part vers la machine. */ arme: "caisse" | "onde"; cherche: "cote" | "hyp"; /** cote : [hypoténuse, côté connu]. hyp : [côté, côté]. En mètres. */ l: [number, number][]; /** L'inclinaison du côté qui va vers la machine. */ angle: number; miroir?: boolean; forme?: "carre" | "rond" | "ovale" | "octo" }
/** Un relevé, avec ses nombres et ses points : D le départ, M la machine, T le troisième sommet. L'angle droit est en D (cote) ou en T (hyp). */
export interface Tir { r: Releve; a: number; b: number; /** Le carré du trajet : ce qu'il faut écrire sous la racine. */ n: number; /** Un mètre, sur le plan. */ u: number; D: P; M: P; T: P; bat: P }
const RAYON = 3.4, plus = (a: P, u: P, k: number): P => p(a.x + u.x * k, a.y + u.y * k);
/** La distance d'un point à un segment. */
const pres = (q: P, a: P, b: P): number => { const x = b.x - a.x, y = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * x + (q.y - a.y) * y) / (x * x + y * y))); return dist(q, p(a.x + x * t, a.y + y * t)); };

export function tirer(r: Releve, k: number): Tir {
  const [a, b] = r.l[((k % r.l.length) + r.l.length) % r.l.length]!, cote = r.cherche === "cote", n = cote ? a * a - b * b : a * a + b * b, long = cote ? a : Math.sqrt(n), vers = cote ? Math.sqrt(n) : b, autre = cote ? b : a, u = 4.7 / long;
  const e1 = dir(r.angle), e2 = r.miroir ? p(e1.y, -e1.x) : p(-e1.y, e1.x), R0 = p(0, 0), M0 = plus(R0, e1, vers * u), O0 = plus(R0, e2, autre * u), xs = [0, M0.x, O0.x], ys = [0, M0.y, O0.y], g = p((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2), pose = (q: P): P => p(q.x - g.x, q.y - g.y);
  // Avec la caisse, la machine est près du bord : un trajet bien trop long sort du quai
  const c0 = pose(cote ? R0 : O0), m0 = pose(M0), t0 = pose(cote ? O0 : R0), l0 = dist(c0, m0), v = p((m0.x - c0.x) / l0, (m0.y - c0.y) / l0), dans = (q: P, k: number, m: number): boolean => surPlaque(r.forme ?? "carre", RAYON, plus(q, v, k), m); let g2 = 0; if (r.arme === "caisse") while (g2 < 2 && dans(m0, g2 + .05, .75) && dans(t0, g2 + .05, .6)) g2 += .05;
  const cale = (q: P): P => plus(pose(q), v, g2), R = cale(R0), M = cale(M0), O = cale(O0), D = cote ? R : O, T = cote ? O : R, L = dist(D, M), w = p((M.x - D.x) / L, (M.y - D.y) / L), loin = plus(D, w, 9);
  // L'immeuble se met là où il gêne le moins : loin du triangle et du câble
  let bat = p(0, 0), m = -1; for (let i = 0; i < 24; i++) for (const q of [2.9, 2.4]) { const c = dir(i * 15), z = p(c.x * q, c.y * q); if (!surPlaque(r.forme ?? "carre", RAYON, z, .5)) continue; const v = Math.min(pres(z, D, loin), pres(z, D, T), pres(z, M, T)); if (v > m + .02) { m = v; bat = z; } }
  return { r, a, b, n, u, D, M, T, bat };
}
export function monterReleve(t: Tir): Etat {
  const e: Etat = { r: RAYON, tour: 1, graine: 7, prochain: 1, fini: "", trous: [], cages: [], voie: [], effondre: [], unites: [], emergences: [], vagues: [], reseau: 1, reseauMax: 1, objectif: { sorte: "vider", tours: 99 }, pris: 0, justes: 0, essais: 0, elan: 0, jauge: 0, brouillard: false, modules: {}, fige: false, calme: true, lisse: { forme: t.r.forme ?? "carre", rayon: RAYON } };
  const onde = t.r.arme === "onde"; e.unites.push(creerUnite(e, "robot", "compa", onde ? t.D : t.T, 3), creerMachine(e, "rampant", t.M), creerUnite(e, "bat", "immeuble", t.bat, 1)); if (onde) e.unites.push(creerUnite(e, "tour", "chimney-large", t.T, 99)); return e;
}
/** Le bord du quai, le long du câble : au-delà, la caisse se fracasse en bas. */
export function bord(t: Tir): number { let k = 0; while (k < 12 && surPlaque(t.r.forme ?? "carre", RAYON, plus(t.D, p((t.M.x - t.D.x) / dist(t.D, t.M), (t.M.y - t.D.y) / dist(t.D, t.M)), k))) k += .02; return k; }
/** Où arrive un tir de longueur √n, et s'il sort du quai. */
export function arrivee(t: Tir, n: number): { q: P; dehors: boolean } { const L = dist(t.D, t.M), k = Math.sqrt(n) * t.u, B = bord(t), x = Math.min(k, B); return { q: plus(t.D, p((t.M.x - t.D.x) / L, (t.M.y - t.D.y) / L), x), dehors: k > B }; }
const c2 = (x: number): string => `${x}²`;
const quoi = (t: Tir): string => (t.r.arme === "caisse" ? "Le trajet de la caisse" : "Le rayon de l'onde");
/** La faute de l'élève, puis le bon calcul : comme dans le cahier, avec l'hypoténuse d'abord. */
export function expliquerTir(t: Tir, n: number): string {
  const { a, b } = t, r = Math.sqrt(t.n), rond = Number.isInteger(r);
  if (rond && n === r) return `√${n} n'est pas égal à ${n} : ${c2(r)} = ${t.n}, donc **${r} = √${t.n}**. Sous la racine, on écrit le **carré** de la longueur.`;
  if (t.r.cherche === "cote") {
    const calcul = `${c2(a)}\u00a0−\u00a0${c2(b)}\u00a0=\u00a0${a * a}\u00a0−\u00a0${b * b}\u00a0=\u00a0**${t.n}**`;
    if (n === a * a + b * b) return `Tu as **additionné** : ton trajet est plus long que l'hypoténuse, ${a} m. Impossible ! Pour un **côté de l'angle droit**, on **soustrait** : ${calcul}.`;
    if (n === a - b || n === (a - b) ** 2) return `On ne soustrait pas les longueurs, mais leurs **carrés** : ${calcul}.`;
    if (n === 2 * a - 2 * b) return `${c2(a)}, c'est ${a} × ${a}, pas ${a} × 2. Donc : ${calcul}.`;
    if (n === a * a || n === b * b) return `Tu n'as utilisé qu'une longueur. L'hypoténuse mesure ${a} m, et l'autre côté ${b} m : ${calcul}.`;
    return `L'hypoténuse mesure ${a} m : ${c2(a)} = ${c2(b)} + **?²**. Donc **?²** = ${calcul}.`;
  }
  const calcul = `${c2(a)}\u00a0+\u00a0${c2(b)}\u00a0=\u00a0${a * a}\u00a0+\u00a0${b * b}\u00a0=\u00a0**${t.n}**`;
  if (n === Math.abs(a * a - b * b)) return `Tu as **soustrait**. ${quoi(t)} est en face de l'angle droit : c'est l'**hypoténuse**, le côté le plus long. On **additionne** : ${calcul}.`;
  if (n === a + b || n === (a + b) ** 2) return `On n'additionne pas les longueurs, mais leurs **carrés** : ${calcul}.`;
  if (n === 2 * a + 2 * b) return `${c2(a)}, c'est ${a} × ${a}, pas ${a} × 2. Donc : ${calcul}.`;
  return `${quoi(t)} est en face de l'angle droit : c'est l'**hypoténuse**. Son carré : ${calcul}.`;
}
/** Deux coups de pouce : regarder l'angle droit, puis écrire l'égalité. Jamais le calcul. */
export function indiceTir(t: Tir, k: number): string {
  if (k < 2) return `Où est l'**angle droit** ? En face de lui, c'est l'**hypoténuse**. Et toi, tu cherches l'hypoténuse, ou un **côté de l'angle droit** ?`;
  return t.r.cherche === "cote" ? `L'hypoténuse mesure **${t.a} m**. Pythagore dit : ${c2(t.a)}\u00a0=\u00a0${c2(t.b)}\u00a0+\u00a0**?²**. Combien vaut **?²** ?` : `${quoi(t)} est l'hypoténuse. Pythagore dit : **?²**\u00a0=\u00a0${c2(t.a)}\u00a0+\u00a0${c2(t.b)}. Combien vaut **?²** ?`;
}
/** L'erreur qui peut revenir en ville : seulement celles qui portent sur l'hypoténuse, la ville ne sait pas poser l'autre question. */
export const fauteTir = (t: Tir, n: number): Faute | null => (t.r.cherche === "hyp" && [Math.abs(t.a ** 2 - t.b ** 2), t.a + t.b, (t.a + t.b) ** 2, 2 * t.a + 2 * t.b].includes(n) ? "pythagore" : null);

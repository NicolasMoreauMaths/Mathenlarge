// Les questions vues par le jeu : nature de la réponse, thème, variante de nombres.
import type { Hasard } from "./hasard.ts";

export interface Brute { id: string; t: string; e: string; a: string; d?: string; rep?: string[]; qcm?: { text: string; correct?: boolean }[]; f?: string; fc?: string; wide?: boolean }
export interface Starter { id: string; n: number; questions: Brute[] }
export interface Question extends Brute { starter: number; theme: string; famille: Famille; aide?: string; variante: boolean }
export type Famille = "calcul" | "fractions" | "pourcentages" | "litteral" | "equations" | "fonctions" | "geometrie" | "mesures" | "stats" | "programme" | "reperage" | "proportion";
export type Clavier = "nombre" | "maths" | "mots";
export interface Niveau { id: string; nom: string; starters: Starter[]; aides: Record<string, string>; variantes: Record<string, (h: Hasard) => Pick<Brute, "e" | "a" | "d" | "rep" | "qcm">> }

const FAMILLES: [RegExp, Famille, string][] = [
  [/pourcent/i, "pourcentages", "Pourcentages"], [/fraction/i, "fractions", "Fractions"], [/probab/i, "stats", "Probabilités"], [/statist/i, "stats", "Statistiques"],
  [/inéqua|équation/i, "equations", "Équations"], [/fonction|lecture graph/i, "fonctions", "Fonctions"], [/scratch|algo|tableur/i, "programme", "Programmes"],
  [/littéral/i, "litteral", "Calcul avec des lettres"], [/repérage/i, "reperage", "Se repérer"], [/vitesse/i, "proportion", "Vitesse"], [/proportion|partage|ratio/i, "proportion", "Proportionnalité"],
  [/trigo/i, "geometrie", "Trigonométrie"], [/pythagore/i, "geometrie", "Pythagore"], [/thal/i, "geometrie", "Thalès"], [/aire|périm|volume|conversion|grandeur|agrand/i, "mesures", "Longueurs, aires, durées"],
  [/puissance|scientif/i, "calcul", "Puissances"], [/divis|arithm/i, "calcul", "Diviseurs et nombres premiers"], [/relatif|signe/i, "calcul", "Nombres relatifs"],
  [/géom|angle|symét|translat|rotat|homoth|cercle|segment|section/i, "geometrie", "Géométrie"],
];
export function famille(t: string): [Famille, string] { for (const [r, f, nom] of FAMILLES) if (r.test(t)) return [f, nom]; return ["calcul", "Calcul"]; }

export function preparer(q: Brute, starter: number, niveau: Niveau, h: Hasard, change: boolean): Question {
  const [f, theme] = famille(q.t), v = change ? niveau.variantes[q.id]?.(h) : undefined;
  const { d: _d, ...sans } = q;
  return { ...(v ? { ...sans, ...v } : q), starter, theme, famille: f, variante: !!v, ...(niveau.aides[q.id] ? { aide: niveau.aides[q.id]! } : {}) };
}
/** La réponse est-elle un entier que l'on peut viser sur une règle graduée ? */
export function entierVise(q: Brute): number | undefined { const s = q.rep?.[0]; if (!s || q.rep!.length !== 1 && !q.rep!.every((r) => Number(r.replace("%", "")) === Number(s)) || !/^-?\d{1,2}$/.test(s)) return; const x = Number(s); return Math.abs(x) <= 30 ? x : undefined; }
export const chiffre = (q: Brute): number | undefined => { const x = entierVise(q); return x !== undefined && x >= 0 && x <= 9 ? x : undefined; };
export function clavier(q: Brute): Clavier { const r = q.rep ?? []; if (r.some((x) => /[a-zéèà]{4,}/i.test(x))) return "mots"; return r.every((x) => /^-?[\d.,]+(\/\d+)?%?$/.test(x)) ? "nombre" : "maths"; }

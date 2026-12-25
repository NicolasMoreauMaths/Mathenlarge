// Les questions vues par le jeu : nature de la réponse, thème, variante de nombres.
import { estJuste } from "./correction.ts";
import type { Modele } from "./forme.ts";
import type { Hasard } from "./hasard.ts";

export interface Brute { id: string; t: string; e: string; a: string; d?: string; rep?: string[]; qcm?: { text: string; correct?: boolean }[]; f?: string; fc?: string; wide?: boolean; ordre?: boolean; boutons?: boolean; avant?: string; apres?: string; egales?: boolean; exact?: boolean; dec?: boolean; juge?: (reponse: string) => boolean; /** Les cases à remplir, les étiquettes ou les nombres à cocher, quand la question les donne elle-même. */ modele?: Modele }
/** Les propositions d'une question : la première est la bonne. `selon` : la bonne dépend des nombres, et l'ordre reste fixe. */
export type Choix = string[] | { selon: string[] };
export interface Starter { id: string; n: number; questions: Brute[] }
export interface Question extends Brute { starter: number; theme: string; famille: Famille; aide?: string; variante: boolean }
export type Famille = "calcul" | "fractions" | "pourcentages" | "litteral" | "equations" | "fonctions" | "geometrie" | "mesures" | "stats" | "programme" | "reperage" | "proportion";
export type Clavier = "nombre" | "maths" | "mots";
export interface Niveau { id: string; chapitre: string; starters: Starter[]; aides: Record<string, string>; variantes: Record<string, (h: Hasard) => Pick<Brute, "e" | "a" | "d" | "rep" | "qcm" | "f" | "apres" | "juge" | "modele">>; choix?: Record<string, Choix>; themes?: Record<string, [Famille, string]>; creatures?: Record<number, [nom: string, texte: string]> }

const FAMILLES: [RegExp, Famille, string][] = [
  [/numération|écriture décimale/i, "calcul", "Numération"], [/logique|vrai \/ faux/i, "calcul", "Logique"], [/euclid/i, "calcul", "Division"], [/multiples/i, "calcul", "Multiples"], [/échelle/i, "proportion", "Proportionnalité"],
  [/pourcent/i, "pourcentages", "Pourcentages"], [/fraction/i, "fractions", "Fractions"], [/probab/i, "stats", "Probabilités"], [/statist/i, "stats", "Statistiques"],
  [/inéqua|équation/i, "equations", "Équations"], [/fonction/i, "fonctions", "Fonctions"], [/lecture graph/i, "fonctions", "Lecture graphique"], [/scratch|algo|tableur|programmation/i, "programme", "Programmes"],
  [/littéral/i, "litteral", "Calcul avec des lettres"], [/repérage/i, "reperage", "Se repérer"], [/vitesse/i, "proportion", "Vitesse"], [/proportion|partage|ratio/i, "proportion", "Proportionnalité"],
  [/trigo/i, "geometrie", "Trigonométrie"], [/pythagore/i, "geometrie", "Pythagore"], [/thal/i, "geometrie", "Thalès"], [/grandeur/i, "mesures", "Grandeurs et mesures"], [/\baires?\b|périm|volume|formule|conversion|agrand|durée|longueur/i, "mesures", "Longueurs, aires, durées"],
  [/puissance|scientif/i, "calcul", "Puissances"], [/divis|arithm/i, "calcul", "Diviseurs et nombres premiers"], [/relatif|signe/i, "calcul", "Nombres relatifs"],
  [/géom|angle|symét|translat|rotat|homoth|cercle|segment|section|notation|solide|parallélo/i, "geometrie", "Géométrie"],
];
/** Famille et thème d'une question. `themes` : les noms propres à un niveau, quand un même mot y désigne autre chose. */
export function famille(t: string, themes?: Niveau["themes"]): [Famille, string] { if (themes?.[t]) return themes[t]; for (const [r, f, nom] of FAMILLES) if (r.test(t)) return [f, nom]; return ["calcul", "Calcul"]; }

/** Ce que le jeu change à une question de la page : la façon de répondre, l'unité déjà écrite, très rarement l'énoncé (un programme redessiné, une coquille). */
export type Adaptation = Partial<Pick<Brute, "t" | "d" | "rep" | "e" | "a" | "f" | "avant" | "apres" | "juge" | "qcm" | "modele">>;
/** Applique ces changements. Une réponse donnée ici remplace le QCM de la page ; les fractions égales sont acceptées, sauf s'il faut simplifier. */
export function adapter(starters: Starter[], l: Record<string, Adaptation>): Starter[] {
  return starters.map((s) => ({ ...s, questions: s.questions.map((q) => { const c = l[q.id], { qcm, ...sans } = q, r: Brute = c?.rep ? { ...sans, ...c } : { ...sans, ...(qcm ? { qcm } : {}), ...c }; return r.rep && !q.exact && !/simplifier|irréductible/i.test(q.e) ? { ...r, egales: true } : r; }) }));
}
export function preparer(q: Brute, starter: number, niveau: Niveau, h: Hasard, change: boolean): Question {
  const [f, theme] = famille(q.t, niveau.themes), v = change ? niveau.variantes[q.id]?.(h) : undefined;
  const { d: _d, ...sans } = q;
  return choisir({ ...(v ? { ...sans, ...v } : q), ...habit(q), starter, theme, famille: f, variante: !!v, ...(niveau.aides[q.id] ? { aide: niveau.aides[q.id]! } : {}) }, niveau.choix?.[q.id]);
}
const UNITES: Record<string, string> = { eleves: "élèves", cm2: "cm²", mm2: "mm²", "cm^2": "cm²", cm3: "cm³", "cm^3": "cm³", kmh: "km/h", heures: "h" };
/** Ce qui est déjà écrit autour du champ : « x = », « triangle », l'unité. L'élève n'écrit que le nombre. */
export function habit(q: Brute): { avant?: string; apres?: string } {
  const r = q.rep ?? []; if (q.qcm || !r.some((x) => /^-?\d+([.,]\d+)?$/.test(x))) return {};
  const cherche = (m: RegExp) => r.map((x) => x.match(m)?.[1]).find(Boolean), a = cherche(/^([a-z])=/), f = cherche(/^(triangle|figure)\d/), u = cherche(/^-?\d+(?:[.,]\d+)?\s?(%|°C?|€|[a-z][a-z/^23²³]*)$/);
  if (a) return { avant: `$${a} =$` }; if (f) return { avant: f }; if (u) return { apres: UNITES[u] ?? u };
  return /€/.test(q.e) && /prix|coût|text\{ de \}/.test(q.e) && !/multiplier|pourcentage/.test(q.e) ? { apres: "€" } : {};
}
/** Une réponse qui n'est ni un nombre ni un calcul se choisit parmi quelques propositions. */
export function choisir<Q extends Brute>(q: Q, c?: Choix): Q {
  if (!c || q.qcm) return q; const { rep: _r, ...sans } = q, l = Array.isArray(c) ? c : c.selon, net = (x: string) => x.replace(/^\$\\?|\$$/g, ""), bon = Array.isArray(c) ? 0 : l.findIndex((x) => estJuste(q, net(x))); if (bon < 0) return q;
  return { ...(sans as Q), qcm: l.map((text, i) => (i === bon ? { text, correct: true } : { text })), boutons: true, ...(Array.isArray(c) ? {} : { ordre: true }) };
}
/** La réponse est-elle un entier que l'on peut viser sur une règle graduée ? */
export function entierVise(q: Brute): number | undefined { const s = q.rep?.[0]; if (!s || q.rep!.length !== 1 && !q.rep!.every((r) => Number(r.replace("%", "")) === Number(s)) || !/^-?\d{1,2}$/.test(s)) return; const x = Number(s); return Math.abs(x) <= 30 ? x : undefined; }
export const chiffre = (q: Brute): number | undefined => { const x = entierVise(q); return x !== undefined && x >= 0 && x <= 9 ? x : undefined; };
export function clavier(q: Brute): Clavier { const r = q.rep ?? []; if (r.some((x) => /[a-zéèà]{4,}/i.test(x))) return "mots"; return r.every((x) => /^-?[\d.,]+(\/\d+)?%?$/.test(x)) ? "nombre" : "maths"; }

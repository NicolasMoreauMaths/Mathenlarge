// Les réponses et les écritures de 1re spécialité : intervalles, évolutions, sommets, cercles, angles en radians…
// Les cases à remplir et l'arbre pondéré sont ceux de la 2nde et de la 1ère : voir 2nde-outils.ts et 1ere-outils.ts.
import type { Hasard } from "../moteur/hasard.ts";
import { arbre, carres, cases, coefficients, puissance, python, quartiles, racine, scientifique, tape } from "./1ere-outils.ts";
import { brut, frac, irr, n, net, s } from "./variantes-outils.ts";
export { arbre, cases, python, quartiles, racine };
type Reponse = ReturnType<typeof cases>;

/** Un entier de a à b, sauf ceux de la liste. */
export const sauf = (h: Hasard, a: number, b: number, ...non: number[]): number => { let x: number; do x = h.entier(a, b); while (non.includes(x)); return x; };
/** Des propositions : la bonne d'abord, puis au plus trois autres, toutes différentes. */
export const Q = (bon: string, ...autres: string[]) => ({ qcm: [{ text: bon, correct: true } as { text: string; correct?: boolean }, ...[...new Set(autres)].filter((x) => x !== bon).slice(0, 3).map((text) => ({ text }))] });
/** Un nombre à écrire, ou un calcul avec des lettres. */
export const nb = (x: number) => ({ rep: [brut(x)] });
export const ex = (t: string) => ({ rep: [net(t)] });
export const fra = (a: number, b: number) => ({ rep: frac(a, b).rep });
/** L'ensemble {a ; b}. */
export const ens = (a: number, b: number): string => `\\{${n(a)}\\,;\\,${n(b)}\\}`;
/** Un intervalle de a à b (null : l'infini). fa et fb : la borne est-elle comprise ? */
export const bor = (a: number | null, b: number | null, fa: unknown, fb: unknown): string => `${a === null ? "]{-}\\infty" : `${fa ? "[" : "]"}${a < 0 ? `{-}${n(-a)}` : n(a)}`}\\,;\\,${b === null ? "+\\infty[" : `${n(b)}${fb ? "]" : "["}`}`;
/** x - a, entre parenthèses. */
export const fact = (a: number): string => (a ? `(x ${s(-a)})` : "x");
/** Une fraction irréductible, le signe devant. */
export const fq = (a: number, b: number) => { const f = frac(a, b); return { ...f, tex: f.tex.replace(/^\\dfrac\{-/, "-\\dfrac{") }; };
/** aπ/b */
export const pi = (a: number, b: number): string => { const [u, v] = irr(a, b), h = u === 1 ? "\\pi" : u === -1 ? "-\\pi" : `${u}\\pi`; return v === 1 ? h : `\\dfrac{${h}}{${v}}`; };
const D = (t: string) => `$${t}$`, hors = (a: number, b: number, f: unknown) => `${bor(null, a, f, f)}\\,\\cup\\,${bor(b, null, f, f)}`;
/** Les solutions d'une inéquation : entre deux valeurs, à l'extérieur, avant ou après une valeur. f : les bornes sont-elles comprises ? */
export const dedans = (a: number, b: number, f: unknown) => Q(D(bor(a, b, f, f)), D(hors(a, b, f)), D(bor(a, b, !f, !f)), D(bor(-b, -a, f, f)), D(hors(a, b, !f)));
export const dehors = (a: number, b: number, f: unknown) => Q(D(hors(a, b, f)), D(bor(a, b, f, f)), D(hors(a, b, !f)), D(hors(-b, -a, f)), D(bor(a, b, !f, !f)));
export const avantI = (a: number, f: unknown) => Q(D(bor(null, a, f, f)), D(bor(a, null, f, f)), D(bor(null, a, !f, !f)), D(bor(null, -a, f, f)), D(bor(a, null, !f, !f)));
export const apresI = (a: number, f: unknown) => Q(D(bor(a, null, f, f)), D(bor(null, a, f, f)), D(bor(a, null, !f, !f)), D(bor(-a, null, f, f)), D(bor(null, a, !f, !f)));

// ─── Les formes de réponse ───
const bloc = (l: string[]) => l.map((x) => `<span class="bloc">${x}</span>`).join(" ");
/** Un nombre et son unité, déjà écrite. */
export const un = (x: number, u: string) => ({ rep: [brut(x)], apres: u });
/** Une droite : « y = » est déjà écrit. Avec une fraction devant x, on donne a et b. */
export const droite = (t: string): { avant?: string; rep: string[]; modele?: Reponse["modele"] } => { const m = /^(-?\d+)\/(\d+)x([-+]\d+)?$/.exec(net(t)); return m ? cases(`<span class="milieu">$y = ax + b$, avec</span> ${bloc(['$a =$ <span class="frac-c">{0}<u></u>{1}</span>', "$b =$ {2}"])}`, [m[1]!, m[2]!, String(Number(m[3] ?? 0))]) : { avant: "$y =$", rep: [net(t)] }; };
/** Une évolution en pourcentage : le mot ou le signe est écrit, il reste le nombre. */
export const evol = (t: number, _faux?: number[]) => ({ avant: t > 0 ? "hausse de" : "baisse de", rep: [brut(Math.abs(t))], apres: "%" });
export const taux = (t: number) => ({ avant: t > 0 ? "$+$" : "$-$", rep: [brut(Math.abs(t))], apres: "%" });
/** b^k, avec b déjà écrit ; e^k de même. */
export const puis = (b: number, k: number) => puissance(b, k);
export const expo = (k: number) => cases('<span class="puissance">$\\mathrm e$<sup>{0}</sup></span>', [String(k)], {}, `e^${k}`);
export const scien = (m: number, k: number) => scientifique(m, k);
/** Deux solutions, dans l'ordre que l'on veut. */
export const deux = (a: number, b: number, mot = "ou", x = "x"): Reponse => a === -b && mot === "ou" && x === "x" ? carres(Math.abs(b)) : cases(`<span class="bloc">$${x} =$ {0}</span> <span class="milieu">${mot}</span> <span class="bloc">$${x} =$ {1}</span>`, [tape(a), tape(b)], { libre: true });
export const nombres = (a: number, b: number) => cases('{0} <span class="milieu">et</span> {1}', [tape(a), tape(b)], { libre: true });
/** Deux résultats qui ont chacun leur nom. */
export const paire = (u: string, a: number, v: string, b: number, _faux?: string[]) => cases(bloc([`$${u} =$ {0}`, `$${v} =$ {1}`]), [tape(a), tape(b)]);
export const couple = (x: number, y: number, _faux?: string[]) => cases("$($ {0} <b>;</b> {1} $)$", [tape(x), tape(y)]);
export const coefs = (a: number, b: number, c: number) => coefficients(a, b, c);
export const extremum = (_mot: string, v: number, x: number, _faux?: string[]) => cases(bloc([`${_mot} : {0}`, "atteint en $x =$ {1}"]), [tape(v), tape(x)]);
export const cercle = (a: number, b: number, k: number, _faux?: string[]) => cases(bloc(["centre $($ {0} <b>;</b> {1} $)$", "rayon {2}"]), [a, b, k].map(tape));
/** Compléter (x + …)² - … */
export const complete = (a: number, c: number, _faux?: string[]) => cases("$(x\\,+$ {0} $)^2\\,-$ {1}", [tape(a), tape(c)]);
/** N × q^n */
export const formule = (N: number, q: number) => cases('{0} $\\times$ <span class="puissance">{1}<sup>$n$</sup></span>', [tape(N), tape(q)]);
/** k√b, ou √b tout seul. */
export const rac = (b: number, k = 1, _faux?: string[], nom = "") => (k === 1 ? cases(`${nom ? `$${nom} =$ ` : ""}<span class="racine">{0}</span>`, [String(b)], {}, `√${b}`) : racine(k, b));
/** Un angle en radians : la fraction est prête, π est écrit. */
export const angle = (a: number, b: number, _faux?: string[]) => (a === 1 ? cases('<span class="frac-c">$\\pi$<u></u>{0}</span> <span class="milieu">simplifiée</span>', [String(b)]) : cases('<span class="frac-c"><span>{0} $\\pi$</span><u></u>{1}</span> <span class="milieu">simplifiée</span>', [String(a), String(b)]));
export const encadre = (k: number, N: number) => cases(`{0} $<\\sqrt{${N}}<$ {1}`, [String(k), String(k + 1)]);

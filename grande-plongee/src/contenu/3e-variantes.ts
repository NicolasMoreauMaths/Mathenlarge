// Variantes des questions de 3e : même notion, même phrase, autres nombres.
// Clé : numéro du Starter puis de la question (« 3e-01-q6 » s'écrit "1.6"). Les nombres sont choisis pour se calculer de tête.
import type { Hasard } from "../moteur/hasard.ts";

export interface Variante { e: string; a: string; d?: string; rep?: string[]; qcm?: { text: string; correct?: boolean }[] }
type Fabrique = (h: Hasard) => Variante;

/** Écriture française d'un nombre, dans une formule : 3.5 → 3{,}5 et 12000 → 12\,000 */
export const n = (x: number): string => {
  const [e, d] = String(+Math.abs(x).toFixed(8)).split(".") as [string, string?];
  return (x < 0 ? "-" : "") + (e.length > 3 ? e.replace(/\B(?=(\d{3})+$)/g, "\\,") : e) + (d ? `{,}${d}` : "");
};
const r = (x: number) => +x.toFixed(8);
const brut = (x: number) => { const t = r(x); return Math.abs(t) < 1e-6 && t !== 0 ? t.toFixed(8).replace(/0+$/, "") : String(t); };
const p = (x: number) => (x < 0 ? `(${n(x)})` : n(x));
const s = (x: number) => (x < 0 ? `- ${n(-x)}` : `+ ${n(x)}`);
const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : Math.abs(a));
const fr = (a: number, b: number) => `\\dfrac{${n(a)}}{${n(b)}}`;
const irr = (a: number, b: number) => { const g = pgcd(a, b); return [a / g, b / g] as const; };
const gras = (x: string) => `\\boldsymbol{${x}}`;
const frac = (a: number, b: number) => { const [u, v] = irr(a, b); return v === 1 ? { tex: n(u), rep: [String(u)] } : { tex: fr(u, v), rep: [`${u}/${v}`, ...(Number.isInteger((u / v) * 1000) ? [brut(u / v)] : [])] }; };
/** a·x + b, bien écrit : x, −x, 3x − 5… */
const cx = (a: number, x = "x") => (a === 1 ? x : a === -1 ? `-${x}` : `${n(a)}${x}`);
const aff = (a: number, b: number, x = "x") => cx(a, x) + (b ? ` ${s(b)}` : "");
const poly = (a: number, b: number, c: number) => { const t: string[] = []; for (const [k, m] of [[a, "x^2"], [b, "x"], [c, ""]] as const) if (k) t.push(m ? cx(Math.abs(k), m) : n(Math.abs(k))), t[t.length - 1] = (k < 0 ? (t.length > 1 ? "- " : "-") : t.length > 1 ? "+ " : "") + t[t.length - 1]; return t.join(" "); };
const net = (t: string) => t.replace(/\{,\}/g, ".").replace(/\\,|\s/g, "");
const eq = (verbe: string, ex: string, rep: string, etape = "", d?: string): Variante => ({ e: `${verbe} :<br><br>$$${ex}$$`, a: `${etape}$= ${gras(rep)}$`, rep: [net(rep)], ...(d ? { d } : {}) });
const calc = (ex: string, v: number, etape = "", d?: string): Variante => ({ e: `Calculer :<br><br>$$${ex}$$`, a: `$${ex} ${etape} = ${gras(n(v))}$`, rep: [brut(v)], ...(d ? { d } : {}) });
const val = (e: string, v: number, a: string, unite = ""): Variante => ({ e, a: `${a}${a ? "<br>" : ""}$${gras(n(v))}$${unite ? ` ${unite}` : ""}`, rep: [brut(v)] });
const serie = (l: number[]) => l.map(n).join(" \\;;\\; ");
const tri = (l: number[]) => [...l].sort((a, b) => a - b);
const heures = (m: number) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
const signes = (ex: number[]) => ex.map((x, i) => (i ? s(x) : n(x))).join(" ");
const plusmoins = (l: number[]): Variante => { const P = l.filter((x) => x > 0).reduce((a, b) => a + b, 0), N = l.filter((x) => x < 0).reduce((a, b) => a + b, 0); return { e: `Calculer :<br><br>$$${signes(l)}$$`, a: `Positifs : $${n(P)}$ · Négatifs : $${n(N)}$<br>$${n(P)} ${s(N)} = ${gras(n(P + N))}$`, rep: [brut(P + N)] }; };

const pourcent = (h: Hasard, liste: [number, number, string][], de: string, u: string): Variante => { const [t, div, mot] = h.parmi(liste); const base = div * h.entier(3, 12) * (h.vrai() ? 1 : 10); return val(`Calculer $${t}\\,\\%$ de $${n(base)}$${de && ` ${de}`}.`, (base * t) / 100, `$${t}\\,\\%$, c'est ${mot} : $${n(base)} \\div ${div}$`, u); };
const prix = (h: Hasard, sens: 1 | -1): Variante => { const b = h.entier(3, 19) * 5, q = b / 10; return val(`Un article à $${n(b)}$ € ${sens > 0 ? "augmente" : "diminue"} de $10\\,\\%$. Quel est son nouveau prix ?`, b + sens * q, `$10\\,\\%$ de $${n(b)}$ : $${n(q)}$ €<br>$${n(b)} ${s(sens * q)}$`, "€"); };
const unite = (h: Hasard, objet: string, un: string, prixs: number[]): Variante => { const u = h.parmi(prixs), a = h.entier(2, 6), b = h.sauf(2, 7, a); return val(`$${a}$ ${objet} coûtent $${n(a * u)}$ €. Combien coûtent $${b}$ ${objet} ?`, b * u, `$1$ ${un} : $${n(a * u)} \\div ${a} = ${n(u)}$ €<br>$${b} \\times ${n(u)}$`, "€"); };
const ratio = (h: Hasard, liste: number[][], quoi: string): Variante => { const l = h.parmi(liste), S = l.reduce((a, b) => a + b, 0), k = h.entier(2, 6), R = l.map((x) => x * k); return { e: `Partager $${S * k}$ ${quoi} dans le ratio $${l.join(" : ")}$.`, a: `$${l.join(" + ")} = ${S}$ parts<br>$${S * k} \\div ${S} = ${k}$ par part<br>$${R.map((x) => gras(n(x))).join("$ ; $")}$`, rep: [R.join(";")] }; };
const distance = (h: Hasard, minutes: number, div: number, mot: string): Variante => { const v = div * h.entier(Math.ceil(24 / div), Math.floor(110 / div)); return val(`Un véhicule roule en moyenne à $${v}$ km/h. Quelle distance parcourt-il en $${minutes}$ min ?`, v / div, `$${minutes}$ min, c'est ${mot}.<br>$${v} \\div ${div}$`, "km"); };
const moyenne = (h: Hasard, nb: number): Variante => { const m = h.entier(6, 14); let l: number[]; do { l = Array.from({ length: nb - 1 }, () => h.entier(Math.max(1, m - 6), m + 6)); l.push(m * nb - l.reduce((a, b) => a + b, 0)); } while (l[nb - 1]! < 1 || l[nb - 1]! > 20); return { e: `Calculer la moyenne de cette série :<br><br>$$${serie(l)}$$`, a: `$\\dfrac{${l.join(" + ")}}{${nb}} = \\dfrac{${m * nb}}{${nb}} = ${gras(n(m))}$`, rep: [String(m)] }; };
const mediane = (h: Hasard, nb: number): Variante => { const l = h.melange(Array.from({ length: 19 }, (_, i) => i + 1)).slice(0, nb), t = tri(l), k = nb >> 1, m = nb % 2 ? t[k]! : (t[k - 1]! + t[k]!) / 2; return { e: `Quelle est la médiane de cette série ?<br><br>$$${serie(l)}$$`, a: `On range : $${serie(t)}$<br>${nb % 2 ? `$${nb}$ valeurs : celle du milieu.` : `$${nb}$ valeurs : la moyenne des deux du milieu, $\\dfrac{${t[k - 1]} + ${t[k]}}{2}$.`}<br>Médiane $= ${gras(n(m))}$`, rep: [brut(m)] }; };
const etendue = (h: Hasard): Variante => { const l = h.melange(Array.from({ length: 24 }, (_, i) => i + 1)).slice(0, 5), t = tri(l); return { e: `Calculer l'étendue de cette série :<br><br>$$${serie(l)}$$`, a: `Étendue $= ${t[4]} - ${t[0]} = ${gras(n(t[4]! - t[0]!))}$`, rep: [String(t[4]! - t[0]!)] }; };
const divise = (h: Hasard): Variante => { const [a, b, c, d] = h.parmi([[7, 2, 5, 3], [4, 3, 5, 7], [2, 5, 3, 7], [1, 3, 5, 4], [7, 4, 3, 5], [5, 2, 7, 3], [2, 3, 5, 7], [9, 5, 2, 7]] as const), R = frac(a * d, b * c); return { e: `Calculer :<br><br>$$${fr(a, b)} \\div ${fr(c, d)}$$`, a: `$${fr(a, b)} \\times ${fr(d, c)} = ${gras(R.tex)}$`, rep: R.rep }; };
const image = (h: Hasard, f: string, neg: boolean): Variante => { const a = h.entier(2, 9), b = h.sauf(-9, 9, 0), x = neg ? -h.entier(2, 6) : h.entier(2, 9); return val(`Soit $${f}(x) = ${aff(a, b)}$.<br>Calculer l'image de $${x}$ par $${f}$.`, a * x + b, `$${f}(${x}) = ${a} \\times ${p(x)} ${s(b)} = ${n(a * x)} ${s(b)}$`); };
const antecedent = (h: Hasard, f: string): Variante => { const a = h.entier(2, 9), b = h.sauf(-12, 12, 0), x = h.sauf(-6, 9, 0), y = a * x + b; return val(`Soit $${f}(x) = ${aff(a, b)}$.<br>Calculer l'antécédent de $${y}$ par $${f}$.`, x, `$${aff(a, b)} = ${y}$<br>$${cx(a)} = ${n(y - b)}$`); };
const equation = (h: Hasard): Variante => { const a = h.entier(2, 9), b = h.sauf(-12, 16, 0), x = h.sauf(-8, 9, 0); return { e: `Résoudre l'équation :<br><br>$$${aff(a, b)} = ${n(a * x + b)}$$`, a: `$${cx(a)} = ${n(a * x)}$<br>$x = ${gras(n(x))}$`, rep: [String(x)] }; };
const equation2 = (h: Hasard): Variante => { const c = h.entier(2, 6), x = h.sauf(-6, 9, 0), b = h.sauf(-9, 9, 0); return { e: `Résoudre l'équation :<br><br>$$${aff(c + 1, b)} = ${aff(c, x + b)}$$`, a: `$x ${s(b)} = ${n(x + b)}$<br>$x = ${gras(n(x))}$`, rep: [String(x)] }; };
const inequation = (h: Hasard, neg: boolean, avecB: boolean): Variante => {
  const a = h.entier(2, 6) * (neg ? -1 : 1), b = avecB ? h.sauf(-9, 9, 0) : 0, x = h.sauf(-7, 8, 0), op = h.parmi(["\\leqslant", "\\geqslant"]), inv = op === "\\leqslant" ? "\\geqslant" : "\\leqslant", bon = neg ? inv : op, faux = neg ? op : inv;
  return { e: `Résoudre l'inéquation :<br><br>$$${aff(a, b)} ${op} ${n(a * x + b)}$$`, a: `$${cx(a)} ${op} ${n(a * x)}$<br>${neg ? "On divise par un nombre négatif : on change le sens.<br>" : ""}$x ${bon} ${gras(n(x))}$`, qcm: [{ text: `$x ${bon} ${x}$`, correct: true }, { text: `$x ${faux} ${x}$` }, { text: `$x ${bon} ${-x}$` }, { text: `$x ${faux} ${-x}$` }] };
};
const mettre = (h: Hasard, sg: 1 | -1): Variante => { const k = h.entier(2, 9), b = h.entier(2, 9); return eq("Factoriser l'expression", aff(k, sg * k * b), `${k}(x ${s(sg * b)})`); };
const mettrex = (h: Hasard, k0: number): Variante => { const k = k0 || h.entier(2, 6), b = h.sauf(2, 9, 1); return eq("Factoriser l'expression", poly(k, k * b, 0), `${cx(k)}(x + ${b})`); };
const developper = (h: Hasard): Variante => { const a = h.entier(2, 5), b = h.sauf(-9, 9, 0); return eq("Développer", `x(${aff(a, b)})`, poly(a, b, 0)); };
const reduire = (h: Hasard, a: number, sous: boolean): Variante => { const k = h.entier(2, 5), b = h.entier(2, 5), c = h.sauf(-6, 6, 0); return sous ? eq("Réduire l'expression", `${n(a)} - ${k}(${aff(b, c)})`, aff(-k * b, a - k * c), `$${n(a)} ${s(-k * b)}x ${s(-k * c)}$<br>`) : eq("Réduire l'expression", `${cx(a)} - ${k}(${aff(b, c)})`, a - k * b === 0 ? n(-k * c) : aff(a - k * b, -k * c), `$${cx(a)} ${s(-k * b)}x ${s(-k * c)}$<br>`); };
const puissances = (h: Hasard): Variante => { const a = h.entier(3, 8), b = -h.entier(1, 5); return { e: `Écrire sous la forme d'une puissance de $10$ :<br><br>$$10^{${a}} \\times 10^{${b}}$$`, a: `$10^{${a} + (${b})} = ${gras(`10^{${a + b}}`)}$`, rep: [`10^${a + b}`] }; };
const fois10 = (h: Hasard, c: number[], ex: number): Variante => { const x = h.parmi(c); return calc(`${n(x)} \\times 10^{${ex}}`, x * 10 ** ex); };
const priorite = (h: Hasard, fin: boolean): Variante => { const a = h.entier(2, 9), b = h.entier(2, 6), c = -h.entier(2, 6), d = fin ? h.sauf(-6, 6, 0) : 0; return calc(`${a} - ${b} \\times (${c})${d ? ` ${s(d)}` : ""}`, a - b * c + d, `= ${a} - (${b * c})${d ? ` ${s(d)}` : ""}`, "La multiplication est prioritaire."); };
const table = (h: Hasard): Variante => { const a = h.entier(6, 9), b = h.entier(4, 9); return calc(`${a} \\times ${b}`, a * b); };
const signeProduit = (h: Hasard, tout: number): Variante => { const P = tout - h.entier(20, 70), N = tout - P, pair = N % 2 === 0; return { e: `Un produit contient $${tout}$ facteurs, dont $${P}$ sont positifs et aucun n'est nul. Quel est le signe du résultat ?`, a: `$${tout} - ${P} = ${N}$ facteurs négatifs.<br>$${N}$ est ${pair ? "pair" : "impair"} : le résultat est $${gras(`\\text{${pair ? "positif" : "négatif"}}`)}$.`, rep: pair ? ["positif", "+"] : ["negatif", "-"] }; };
const minutes = (h: Hasard): Variante => { const m = h.entier(1, 4) * 60 + h.entier(6, 54); return { e: `Convertir $${m}$ minutes en heures et minutes.`, a: `$${m} = ${Math.floor(m / 60)} \\times 60 + ${m % 60}$<br>$${gras(`${Math.floor(m / 60)}\\text{ h }${String(m % 60).padStart(2, "0")}\\text{ min}`)}$`, rep: [heures(m)] }; };
const urne = (h: Hasard, deux: boolean): Variante => { const T = h.parmi([10, 12, 20]), v = h.entier(2, T / 2 - 1), b = h.entier(1, T - v - 1), c = T - v - b, bon = deux ? v + b : b, R = frac(bon, T); return { e: `Une urne contient $${v}$ boule${v > 1 ? "s" : ""} verte${v > 1 ? "s" : ""}, $${b}$ bleue${b > 1 ? "s" : ""} et $${c}$ blanche${c > 1 ? "s" : ""}. Quelle est la probabilité de tirer une boule ${deux ? "verte ou bleue" : "bleue"} ?`, a: `$${T}$ boules au total, $${bon}$ favorable${bon > 1 ? "s" : ""}.<br>$P = ${fr(bon, T)}${pgcd(bon, T) > 1 ? ` = ${R.tex}` : ""}$`, rep: [`${bon}/${T}`, ...R.rep] }; };
const remarquable = (h: Hasard): Variante => { const a = h.entier(2, 9); return eq("Développer", `(x + ${a})(x - ${a})`, `x^2 - ${a * a}`, `$x^2 - ${a}^2$ `); };
const carre = (h: Hasard, sg: 1 | -1): Variante => { const a = h.entier(2, 9); return eq("Développer", `(x ${s(sg * a)})^2`, poly(1, 2 * sg * a, a * a), `$x^2 ${sg > 0 ? "+" : "-"} 2 \\times x \\times ${a} + ${a}^2$ `); };
const decimalFraction = (h: Hasard, l: [string, number, number][]): Variante => { const [t, a, b] = h.parmi(l); return { e: `Écrire $${t}$ sous la forme d'une fraction.`, a: `$${t} = ${gras(fr(a, b))}$`, rep: [`${a}/${b}`, ...[10, 100].filter((k) => k % b === 0 && k !== b).map((k) => `${(a * k) / b}/${k}`)] }; };
const DF: [string, number, number][] = [["0{,}25", 1, 4], ["0{,}75", 3, 4], ["0{,}5", 1, 2], ["0{,}2", 1, 5], ["0{,}4", 2, 5], ["0{,}6", 3, 5], ["0{,}8", 4, 5], ["0{,}3", 3, 10], ["0{,}7", 7, 10]];
const zero = (h: Hasard): Variante => { const a = h.entier(1, 9), b = h.sauf(1, 9, a); return { e: `Donner une solution de l'équation :<br><br>$$(x - ${a})(x + ${b}) = 0$$`, a: `Un produit est nul si l'un de ses facteurs est nul.<br>$x = ${gras(String(a))}$ ou $x = ${gras(String(-b))}$`, rep: [String(a), String(-b), `${a};${-b}`] }; };

const V: Record<string, Fabrique> = {
  "1.1": (h) => decimalFraction(h, DF), "1.2": developper,
  "1.3": (h) => { const a = h.entier(21, 89) / 10, b = h.entier(11, 69) / 10; return a === b ? calc(`-${n(a)} + ${n(b)}`, 0) : calc(`-${n(a)} + ${n(b)}`, r(b - a)); },
  "1.6": (h) => pourcent(h, [[25, 4, "un quart"]], "élèves", "élèves"),
  "1.7": (h) => { const a = h.entier(3, 98); return calc(`${a} \\times 0{,}001`, a / 1000, `= ${a} \\div 1\\,000`); },
  "2.1": (h) => urne(h, false), "2.2": (h) => unite(h, "kg de pommes", "kg", [1.5, 2, 2.5, 3]),
  "2.4": (h) => { const a = h.entier(2, 5), b = h.entier(2, 4), c = h.entier(2, 6), d = h.entier(2, 5); return { e: `Simplifier l'expression : $${a} \\times x \\times ${b} \\times x + ${c} \\times ${d} \\times x$.`, a: `$${gras(poly(a * b, c * d, 0))}$`, rep: [net(poly(a * b, c * d, 0))] }; },
  "2.6": (h) => ratio(h, [[1, 2, 3], [1, 1, 3], [2, 3, 4], [1, 2, 5]], "bonbons"),
  "3.1": (h) => { const [mot, k] = h.parmi([["tiers", 3], ["quart", 4], ["cinquième", 5]] as const), x = h.entier(4, 12); return val(`Calculer le ${mot} de $${k * x}$.`, x, `$${k * x} \\div ${k}$`); },
  "3.2": (h) => { const d = h.parmi([3, 9]), x = h.entier(1000, 9800), S = [...String(x)].reduce((a, c) => a + +c, 0), oui = S % d === 0; return { e: `$${n(x)}$ est-il divisible par $${d}$ ?`, a: `$${[...String(x)].join(" + ")} = ${S}$, ${oui ? "un" : "et ce n'est pas un"} multiple de $${d}$ : <b>${oui ? "oui" : "non"}</b>.`, rep: [oui ? "oui" : "non"] }; },
  "3.4": (h) => distance(h, 30, 2, "la moitié d'une heure"),
  "3.5": (h) => plusmoins([-h.entier(5, 12), h.entier(1, 6), h.entier(1, 6), -h.entier(2, 9), h.entier(1, 6)]),
  "3.6": minutes, "3.7": table, "3.10": (h) => moyenne(h, 4),
  "4.1": (h) => decimalFraction(h, DF),
  "4.2": (h) => { const [a, b] = h.parmi([[5, 7], [2, 3], [3, 4], [4, 5], [3, 7], [5, 8]] as const), k = h.entier(3, 9); return { e: `Simplifier la fraction $${fr(a * k, b * k)}$.`, a: `On divise par $${k}$ en haut et en bas : $${gras(fr(a, b))}$`, rep: [`${a}/${b}`] }; },
  "4.3": (h) => { const a = h.entier(2, 9), b = h.sauf(-9, 9, 0), x = h.entier(3, 9); return val(`Calculer $${aff(a, b)}$ pour $x = ${x}$.`, a * x + b, `$${a} \\times ${x} ${s(b)} = ${a * x} ${s(b)}$`); },
  "4.5": (h) => { const [a, b, c, d] = h.parmi([[5, 3, 7, 8], [2, 7, 3, 5], [3, 4, 5, 7], [7, 2, 3, 5], [4, 9, 2, 5]] as const), R = frac(a * c, b * d); return { e: `Calculer $${fr(a, b)} \\times ${fr(c, d)}$.`, a: `$\\dfrac{${a} \\times ${c}}{${b} \\times ${d}} = ${gras(R.tex)}$`, rep: R.rep }; },
  "4.6": (h) => { const a = h.entier(2, 5), b = h.entier(a + 1, 7), R = frac(b - a, a * b), m = (a * b) / pgcd(a, b); return { e: `Calculer $${fr(1, a)} - ${fr(1, b)}$.`, a: `$${fr(m / a, m)} - ${fr(m / b, m)} = ${gras(R.tex)}$`, rep: R.rep }; },
  "4.7": divise,
  "4.8": (h) => prix(h, 1),
  "5.2": (h) => { const x = h.parmi([12, 16, 18, 24, 28, 30, 45]), l = Array.from({ length: x }, (_, i) => i + 1).filter((d) => x % d === 0); return { e: `Lister les diviseurs de $${x}$.`, a: `$${gras(l.join(" \\;;\\; "))}$`, rep: [l.join(";")] }; },
  "5.4": (h) => distance(h, 15, 4, "un quart d'heure"),
  "5.5": (h) => { const a = h.entier(2, 9); return eq("Réduire l'expression suivante", `x + ${a}x`, `${a + 1}x`); },
  "5.6": (h) => { const e = h.entier(2, 4), b = h.entier(3, 7), a = h.entier(1, b - 1), R = frac(e * b - a, b); return { e: `Calculer $${e} - ${fr(a, b)}$.`, a: `$${fr(e * b, b)} - ${fr(a, b)} = ${gras(R.tex)}$`, rep: R.rep }; },
  "5.7": (h) => { const [t, d] = h.parmi([[50, 2], [25, 4], [10, 10], [20, 5]] as const), b = d * h.entier(2, 9), q = b / d; return val(`Un article à $${b}$ € passe à $${b + q}$ €.<br>Quel est le pourcentage d'augmentation du prix de l'article ?`, t, `Augmentation : $${q}$ €, et $${q} = ${b} \\div ${d}$.`, "%"); },
  "6.1": (h) => { const a = h.entier(12, 68), b = h.entier(13, 29); return calc(`${a} + ${b}`, a + b); },
  "6.2": (h) => unite(h, "stylos", "stylo", [1.2, 1.5, 0.8, 2.5]),
  "6.5": (h) => mettre(h, 1),
  "6.6": (h) => plusmoins([-h.entier(1, 5), h.entier(1, 5), -h.entier(2, 7), -h.entier(1, 5), h.entier(3, 9), h.entier(1, 6)]),
  "6.7": (h) => { const [m, k] = h.parmi([["double", 2], ["triple", 3]] as const), b = h.entier(2, 9); return { e: `Calculer le ${m} de $x + ${b}$, sans parenthèses.`, a: `$${k}(x + ${b}) = ${gras(`${k}x + ${k * b}`)}$`, rep: [`${k}x+${k * b}`] }; },
  "6.8": (h) => moyenne(h, 4),
  "7.1": (h) => decimalFraction(h, DF), "7.2": (h) => mettrex(h, 1),
  "7.4": (h) => { const [m, d] = h.parmi([["dixième", 10], ["quart", 4], ["cinquième", 5], ["tiers", 3], ["sixième", 6]] as const); return val(`À combien de minutes est égal le ${m} d'une heure ?`, 60 / d, `$60 \\div ${d}$`, "minutes"); },
  "7.6": (h) => { const a = h.entier(1, 4), b = h.entier(3, 9), c = h.entier(2, 6), d = h.entier(1, b - 1); return eq("Réduire l'expression", `${cx(a, "x^2")} + ${b}x + ${c}x^2 - ${cx(d)}`, poly(a + c, b - d, 0)); },
  "7.7": (h) => { const [a, b] = h.parmi([[2, 3], [2, 4], [3, 3], [5, 2], [2, 5], [4, 2], [10, 4]] as const); return calc(`${a}^{${b}}`, a ** b, `= ${Array(b).fill(a).join(" \\times ")}`); },
  "7.8": (h) => { const c = h.entier(3, 12); return val(`Quel est le périmètre d'un losange de côté $${c}$ cm ?`, 4 * c, `Quatre côtés égaux : $4 \\times ${c}$`, "cm"); },
  "8.1": (h) => { const [m, k] = h.parmi([["double", 2], ["triple", 3], ["quadruple", 4]] as const); return { e: `Donner l'expression du ${m} de $n$.`, a: `$${gras(`${k}n`)}$`, rep: [`${k}n`] }; },
  "8.2": (h) => { const a = h.entier(2, 5), b = h.entier(2, 4); return eq("Développer", `${a}x(${b}x + y)`, `${a * b}x^2 + ${a}xy`); },
  "8.4": (h) => { const g = h.parmi([10, 20, 30, 40, 60]), m = h.parmi([150, 250, 300, 350]); return val(`Pour $100$ g de céréales, il y a $${g}$ g de sucres. Quelle masse de sucres y a-t-il pour $${m}$ g de céréales ?`, (g * m) / 100, `Pour $50$ g : $${g / 2}$ g.<br>$${m / 50} \\times ${g / 2}$`, "g"); },
  "8.6": (h) => mettre(h, 1), "8.7": (h) => reduire(h, h.entier(2, 9), false),
  "8.8": (h) => { const a = h.entier(12, 98) * 10; return calc(`${n(a)} \\times 0{,}0001`, a / 10000); },
  "8.9": (h) => { const [a, b, c] = [h.entier(2, 6), h.entier(2, 5), h.entier(2, 5)]; return val(`Quel est le volume d'un pavé droit de longueur $${a}$ cm, de largeur $${b}$ cm et de hauteur $${c}$ cm ?`, a * b * c, `$${a} \\times ${b} \\times ${c}$`, "cm³"); },
  "9.1": (h) => { const a = h.parmi([1.5, 2.5, 3.5, 4.5]), b = h.entier(2, 6), c = h.parmi([1.5, 2.5, 0.5]); return calc(`-${n(a)} + ${b} \\times ${n(c)}`, r(b * c - a), `= -${n(a)} + ${n(b * c)}`, "La multiplication est prioritaire."); },
  "9.2": (h) => { const [T, F] = h.parmi([[25, 10], [20, 12], [30, 12], [24, 6], [28, 14]] as const), R = frac(F, T); return { e: `Dans une classe de $${T}$ élèves, il y a $${T - F}$ garçons. Quelle est la proportion de filles dans cette classe ?`, a: `$${T} - ${T - F} = ${F}$ filles.<br>$${fr(F, T)} = ${gras(R.tex)}$`, rep: [`${F}/${T}`, ...R.rep] }; },
  "9.4": (h) => { const [m, k] = h.parmi([[15, 4], [20, 3], [30, 2], [10, 6]] as const), d = h.entier(3, 20); return val(`Un véhicule parcourt en moyenne $${d}$ km en $${m}$ min. Quelle distance parcourt-il en moyenne en $1$ h ?`, k * d, `$1$ h $= ${k} \\times ${m}$ min<br>$${k} \\times ${d}$`, "km"); },
  "9.5": (h) => { const a = h.entier(3, 8), b = h.entier(4, 9), c = h.entier(1, a - 1), d = h.entier(1, b - 1); return eq("Réduire l'expression", `+(${aff(a, b)}) - (${aff(c, d)})`, aff(a - c, b - d), `$${aff(a, b)} - ${cx(c)} ${s(-d)}$<br>`); },
  "9.6": (h) => ratio(h, [[5, 4, 2], [3, 2, 1], [4, 3, 2], [5, 3, 2]], "bonbons"), "9.7": (h) => prix(h, 1),
  "9.8": (h) => { const a = h.entier(21, 79) / 10, b = h.entier(11, 19) / 10; return calc(`-${n(a)} + ${n(b)}`, r(b - a)); },
  "10.1": (h) => { const [t, d] = h.parmi([[50, 2], [25, 4], [10, 10], [20, 5]] as const), b = d * 10 * h.entier(1, 6), q = b / d; return val(`Un objet à $${b}$ € passe à $${b + q}$ €. Quel est le pourcentage d'augmentation du prix de l'objet ?`, t, `Augmentation : $${q}$ €, et $${q} = ${b} \\div ${d}$.`, "%"); },
  "10.2": (h) => { const l = [2, 3, 1, 2].map((x) => (h.vrai() ? -1 : 1) * h.entier(1, x + 1)); return calc(l.map(p).join(" \\times "), l.reduce((a, b) => a * b, 1), "", `Facteurs négatifs : $${l.filter((x) => x < 0).length}$.`); },
  "10.3": (h) => signeProduit(h, 153), "10.4": (h) => unite(h, "croissants", "croissant", [1.5, 1.2, 1.1]),
  "10.7": (h) => { const [a, b, c] = [h.sauf(-7, 7, 0), h.sauf(-7, 7, 0), h.sauf(-7, 7, 0)], q = (x: number) => `(${x > 0 ? "+" : ""}${x})`; return calc(`${q(a)} - ${q(b)} - ${q(c)}`, a - b - c, `= ${n(a)} ${s(-b)} ${s(-c)}`); },
  "10.9": minutes,
  "11.1": (h) => { const [a, b, x, y] = [h.entier(2, 5), h.entier(2, 5), h.entier(2, 6), -h.entier(2, 6)]; return val(`Calculer $${a}x + ${b}y$ pour $x = ${x}$ et $y = ${y}$.`, a * x + b * y, `$${a} \\times ${x} + ${b} \\times (${y}) = ${a * x} ${s(b * y)}$`); },
  "11.2": (h) => { const a = h.parmi([3, 5, 7, 9, 11]), sg = h.vrai(); return { e: `Calculer :<br><br>$$\\dfrac{-${a}}{${sg ? "-2" : "2"}}$$`, a: `$${gras(n(((sg ? 1 : -1) * a) / 2))}$`, d: sg ? "Deux signes négatifs : le quotient est positif." : "Un seul signe négatif : le quotient est négatif.", rep: [brut(((sg ? 1 : -1) * a) / 2), `${sg ? "" : "-"}${a}/2`] }; },
  "11.4": (h) => { const [a, b, k] = h.parmi([[9, 2, 2], [5, 3, 2], [7, 2, 3], [3, 5, 4], [5, 4, 3]] as const), R = frac(a, b * k); return { e: `Calculer :<br><br>$$${fr(a, b)} \\div ${k}$$`, a: `$${fr(a, b)} \\times ${fr(1, k)} = ${gras(R.tex)}$`, rep: R.rep }; },
  "11.7": (h) => signeProduit(h, 89),
  "12.1": (h) => { const a = h.entier(3, 12); return calc(`\\sqrt{${a * a}}`, a, "", `$${a}^2 = ${a * a}$`); }, "12.2": equation, "12.3": (h) => inequation(h, false, true),
  "12.4": (h) => { const a = h.entier(4, 12); return calc(`${a}^2`, a * a, `= ${a} \\times ${a}`); },
  "12.6": (h) => { const x = h.entier(2, 7), k = h.entier(2, 4), y = -h.entier(2, 5); return val(`Calculer $x^2 + ${k}y$ pour $x = ${x}$ et $y = ${y}$.`, x * x + k * y, `$${x}^2 + ${k} \\times (${y}) = ${x * x} ${s(k * y)}$`); },
  "12.9": (h) => moyenne(h, 4), "12.10": (h) => priorite(h, true),
  "13.1": (h) => mediane(h, 5), "13.4": puissances, "13.5": equation, "13.6": divise, "13.7": etendue, "13.8": equation2, "13.10": (h) => inequation(h, true, false),
  "14.2": (h) => urne(h, true), "14.3": table, "14.6": (h) => priorite(h, false), "14.7": etendue,
  "14.8": (h) => { const a = h.entier(2, 6); return calc(`10^{${a}}`, 10 ** a, "", `Un $1$ suivi de $${a}$ zéros.`); },
  "14.9": (h) => { const a = h.entier(11, 69) / 10; return val(`Un cercle a pour rayon $${n(a)}$ cm.<br>Quel est son diamètre ?`, r(2 * a), `$2 \\times ${n(a)}$`, "cm"); },
  "15.1": (h) => image(h, "f", false), "15.2": (h) => unite(h, "stylos", "stylo", [1.5, 2.5, 1.2]),
  "15.3": (h) => { const a = h.entier(2, 12); return { e: `Donner une solution de l'équation :<br><br>$$x^2 = ${a * a}$$`, a: `$x = ${gras(String(a))}$ ou $x = ${gras(String(-a))}$`, rep: [String(a), String(-a), `${a};${-a}`] }; },
  "15.4": (h) => priorite(h, true), "15.6": (h) => mettre(h, -1), "15.7": (h) => mediane(h, 4), "15.8": (h) => antecedent(h, "g"), "15.9": (h) => ratio(h, [[2, 5], [1, 4], [3, 4], [2, 3]], "élèves"),
  "16.2": (h) => image(h, "h", true),
  "16.3": (h) => { const d = h.entier(3, 12); return val(`Un véhicule parcourt $${3 * d}$ km en $45$ min.<br>Quelle distance parcourt-il en $15$ min ?`, d, `$15$ min, c'est trois fois moins : $${3 * d} \\div 3$`, "km"); },
  "16.4": (h) => { const d = h.entier(3, 12); return val(`Un véhicule parcourt $${3 * d}$ km en $45$ min.<br>Quelle distance parcourt-il en $1$ h ?`, 4 * d, `En $15$ min : $${d}$ km.<br>$1$ h $= 4 \\times 15$ min : $4 \\times ${d}$`, "km"); },
  "16.6": (h) => { const [a, b, c, d] = h.parmi([[3, 5, 1, 2], [3, 4, 1, 3], [2, 3, 1, 5], [4, 5, 1, 4], [5, 6, 1, 4]] as const), R = frac(a * d - c * b, b * d); return { e: `Calculer :<br><br>$$${fr(a, b)} - ${fr(c, d)}$$`, a: `$${fr(a * d, b * d)} - ${fr(c * b, b * d)} = ${gras(R.tex)}$`, rep: R.rep }; },
  "16.7": (h) => { const e = h.entier(2, 9), d = h.entier(1, 9); return { e: `Écrire $${e}{,}0${d}$ sous la forme d'une fraction.`, a: `$${gras(`\\dfrac{${e * 100 + d}}{100}`)}$`, rep: [...new Set([`${e * 100 + d}/100`, irr(e * 100 + d, 100).join("/")])] }; },
  "17.1": (h) => image(h, "f", true), "17.3": (h) => { const a = h.entier(3, 9), b = h.sauf(3, 9, a); return calc(`\\sqrt{${a * a}} - \\sqrt{${b * b}}`, a - b, `= ${a} - ${b}`); },
  "17.6": (h) => { const [a, b, c, d] = [-h.entier(2, 9), -h.entier(2, 5), -h.entier(1, 4), h.entier(2, 6)]; return calc(`(${a}) \\times (${b}) + (${c}) \\times ${d}`, a * b + c * d, `= ${a * b} ${s(c * d)}`); },
  "17.8": (h) => { const a = h.entier(2, 9), b = h.sauf(-9, 9, 0); return { e: `Écrire sans parenthèses :<br><br>$$-(${aff(-a, b)})$$`, a: `$${gras(aff(a, -b))}$`, rep: [net(aff(a, -b))] }; }, "17.9": (h) => prix(h, -1),
  "18.1": (h) => { const a = h.entier(151, 399) / 100, b = h.entier(21, 95) / 100; return calc(`${n(a)} - ${n(b)}`, r(a - b)); }, "18.2": (h) => inequation(h, true, true), "18.5": (h) => mettrex(h, 0),
  "18.6": (h) => { const [a, b, c] = [h.entier(2, 6), h.entier(2, 5), h.entier(2, 5)]; return val(`Calculer le volume d'un pavé droit de longueur $${a}$ cm, de largeur $${b}$ cm et de hauteur $${c}$ cm.`, a * b * c, `$${a} \\times ${b} \\times ${c}$`, "cm³"); },
  "18.7": (h) => antecedent(h, "f"),
  "18.8": (h) => { const a = h.entier(4, 8), b = -h.entier(1, 3), c = h.entier(1, 3); return { e: `Écrire sous la forme d'une puissance de $10$ :<br><br>$$\\dfrac{10^{${a}} \\times 10^{${b}}}{10^{${c}}}$$`, a: `$\\dfrac{10^{${a + b}}}{10^{${c}}} = ${gras(`10^{${a + b - c}}`)}$`, rep: [`10^${a + b - c}`] }; },
  "19.1": (h) => pourcent(h, [[25, 4, "le quart"], [50, 2, "la moitié"]], "", ""), "19.4": (h) => { const b = h.entier(2, 12) * 4; return val(`Calculer $75\\,\\%$ de $${b}$.`, (b * 3) / 4, `Le quart : $${b / 4}$. Trois fois plus : $3 \\times ${b / 4}$`); },
  "19.3": (h) => mediane(h, 6),
  "19.7": (h) => { const b = h.entier(1, 5), k = h.entier(2, 5), x = -h.entier(2, 7); return val(`Soit $g(x) = (x - ${b}) \\times ${k}$.<br>Calculer l'image de $${x}$ par $g$.`, (x - b) * k, `$(${x} - ${b}) \\times ${k} = ${x - b} \\times ${k}$`); },
  "19.8": (h) => { const [a, b, c, d] = [-h.entier(1, 8), h.entier(2, 5), -h.entier(2, 5), h.sauf(-6, 6, 0)]; return calc(`${a} + ${b} \\times (${c}) ${s(d)}`, a + b * c + d, `= ${a} + (${b * c}) ${s(d)}`, "La multiplication est prioritaire."); },
  "19.9": (h) => { const d = h.entier(4, 9), q = h.entier(3, 9), t = h.entier(1, d - 1); return val(`Quel est le reste de la division euclidienne de $${d * q + t}$ par $${d}$ ?`, t, `$${d * q + t} = ${d} \\times ${q} + ${t}$`); },
  "20.1": minutes, "20.2": (h) => { const a = h.entier(2, 12); return { e: `Donner une solution de l'équation :<br><br>$$x^2 - ${a * a} = 0$$`, a: `$x^2 = ${a * a}$<br>$x = ${gras(String(a))}$ ou $x = ${gras(String(-a))}$`, rep: [String(a), String(-a), `${a};${-a}`] }; },
  "20.3": (h) => { const [m, k] = h.parmi([[15, 4], [20, 3], [30, 2], [10, 6]] as const), d = h.entier(5, 25); return val(`Un véhicule parcourt en moyenne $${d}$ km en $${m}$ min. Quelle est sa vitesse moyenne en km/h ?`, k * d, `$60$ min $= ${k} \\times ${m}$ min<br>$${k} \\times ${d}$`, "km/h"); },
  "20.7": (h) => prix(h, -1), "20.8": (h) => { const a = h.entier(1101, 9899) / 100, k = h.parmi([10, 100, 1000]); return calc(`${n(a)} \\times ${n(k)}`, r(a * k)); },
  "21.1": (h) => reduire(h, h.entier(2, 9), false), "21.2": (h) => { const a = h.entier(11, 98) / 10; return { e: `Convertir en mètres :<br><br>$$${n(a)} \\text{ km}$$`, a: `$${n(a)} \\times 1\\,000 = ${gras(n(r(a * 1000)))}$ m`, rep: [brut(a * 1000)] }; }, "21.3": remarquable,
  "21.4": (h) => { const v = 4 * h.entier(5, 25); return val(`Un véhicule roule à une vitesse moyenne de $${v}$ km/h. Quelle distance parcourt-il en $45$ min ?`, (v * 3) / 4, `En $15$ min : $${v} \\div 4 = ${v / 4}$ km.<br>$3 \\times ${v / 4}$`, "km"); },
  "21.6": (h) => pourcent(h, [[20, 5, "le cinquième"]], "€", "€"), "21.7": (h) => { const a = h.entier(2, 10); return eq("Factoriser", `x^2 - ${a * a}`, `(x - ${a})(x + ${a})`, `$x^2 - ${a}^2$ `); },
  "21.8": (h) => { const a = h.entier(2, 9) / 10; return { e: `Convertir en cm² :<br><br>$$${n(a)} \\text{ dm}^2$$`, a: `$${n(a)} \\times 100 = ${gras(n(r(a * 100)))}$ cm²`, rep: [brut(a * 100)] }; },
  "21.9": (h) => { const a = h.entier(11, 69) / 10, b = h.entier(11, 69) / 10; return calc(`-${n(a)} - ${n(b)}`, r(-a - b)); }, "21.10": (h) => { const a = h.entier(2, 12); return { e: `Convertir en litres :<br><br>$$${a} \\text{ m}^3$$<br>Rappel : $1$ dm$^3$ = $1$ L`, a: `$${a} \\times 1\\,000 = ${gras(n(a * 1000))}$ L`, rep: [String(a * 1000)] }; },
  "22.2": (h) => { const [b, k] = h.parmi([[20, 5], [25, 4], [50, 2], [10, 10]] as const), a = h.entier(1, b - 1); return { e: `Convertir en pourcentage :<br><br>$$${fr(a, b)}$$`, a: `$${fr(a * k, 100)} = ${gras(`${a * k}\\,\\%`)}$`, rep: [String(a * k), `${a * k}%`] }; },
  "22.3": (h) => { const a = h.entier(2, 5), b = h.entier(1, 5); return eq("Développer", `(${a}a + ${b})(${a}a - ${b})`, `${a * a}a^2 - ${b * b}`); },
  "22.4": (h) => distance(h, 10, 6, "un sixième d'heure"), "22.8": (h) => { const t = h.parmi([30, 40, 60, 70]), b = h.entier(2, 9) * 100; return val(`Calculer $${t}\\,\\%$ de $${b}$ km/h.`, (b * t) / 100, `$10\\,\\%$ : $${b / 10}$ km/h<br>$${t / 10} \\times ${b / 10}$`, "km/h"); },
  "22.9": (h) => { const a = h.entier(2, 5), b = h.parmi([1, 3, 5, 7]); return pgcd(a, b) > 1 ? eq("Factoriser", "4x^2 - 25", "(2x - 5)(2x + 5)") : eq("Factoriser", `${a * a}x^2 - ${b * b}`, `(${a}x - ${b})(${a}x + ${b})`); },
  "23.1": (h) => { const b = h.sauf(-12, 12, 0), x = h.entier(3, 20); return val(`Soit $h(x) = ${aff(1, b)}$.<br>Trouver $x$ tel que $h(x) = ${x + b}$.`, x, `$x = ${x + b} ${s(-b)}$`); },
  "23.3": (h) => pourcent(h, [[25, 4, "le quart"]], "personnes", "personnes"),
  "23.7": (h) => { const t = h.parmi([5, 10, 12, 20, 25, 30, 40]), up = h.vrai(), c = r((100 + (up ? t : -t)) / 100); return { e: `${up ? "Augmenter" : "Diminuer"} un prix de $${t}\\,\\%$ revient à le multiplier par combien ?`, a: `$100 ${up ? "+" : "-"} ${t} = ${100 + (up ? t : -t)}\\,\\% = ${gras(n(c))}$`, rep: [brut(c)] }; },
  "24.1": divise, "24.2": (h) => { const x = h.entier(3, 199) / 100; return { e: `Écrire $${n(x)}$ sous la forme d'un pourcentage.`, a: `$${n(x)} = ${gras(`${n(r(x * 100))}\\,\\%`)}$`, rep: [brut(x * 100), `${brut(x * 100)}%`] }; },
  "24.3": (h) => plusmoins([-h.entier(1, 5), h.entier(1, 6), -h.entier(3, 9), -h.entier(2, 7), h.entier(3, 9)]), "24.4": (h) => { const d = h.entier(6, 25) / 10; return val(`Une personne parcourt en moyenne $${n(d)}$ km en $10$ min.<br>Quelle est sa vitesse moyenne en km/h ?`, r(6 * d), `$6 \\times 10$ min $= 1$ h<br>$6 \\times ${n(d)}$`, "km/h"); },
  "24.6": table, "24.7": (h) => image(h, "f", true), "24.9": (h) => { const b = h.entier(12, 98) * 5; return val(`Calculer $10\\,\\%$ de $${b}$ €.`, b / 10, `$${b} \\div 10$`, "€"); }, "24.10": (h) => reduire(h, h.entier(2, 9), true),
  "25.1": (h) => moyenne(h, 5), "25.6": (h) => mettre(h, -1), "25.8": (h) => antecedent(h, "f"),
  "26.1": (h) => { const x = h.entier(1001, 9899) / 10000, v = Math.round(x * 100 + 1e-9) / 100; return { e: `Arrondir au centième le nombre suivant :<br><br>$$${n(x)}$$`, a: `On regarde le chiffre des millièmes : $${Math.floor(x * 1000 + 1e-9) % 10}$.<br>$${gras(n(v))}$`, rep: [brut(v)] }; },
  "26.3": (h) => unite(h, "t-shirts", "t-shirt", [12, 15, 9, 20]), "26.7": (h) => mettrex(h, 3), "26.9": (h) => carre(h, 1), "26.10": (h) => { const a = h.parmi([3, 5, 7, 9, 11, 13]); return { e: `Calculer :<br><br>$$\\dfrac{-${a}}{-2}$$`, a: `$\\dfrac{${a}}{2} = ${gras(n(a / 2))}$`, rep: [brut(a / 2), `${a}/2`] }; },
  "27.1": (h) => { const b = h.entier(2, 15) * 2; return val(`Calculer $25\\,\\%$ de $${b}$.`, b / 4, `Le quart : $${b} \\div 4$`); }, "27.3": (h) => { const b = h.entier(2, 15) * 2; return val(`Calculer $75\\,\\%$ de $${b}$.`, (b * 3) / 4, `Le quart : $${n(b / 4)}$. Trois fois plus : $3 \\times ${n(b / 4)}$`); }, "27.6": zero, "27.8": (h) => reduire(h, h.entier(2, 9), true), "27.9": divise,
  "28.2": (h) => { const v = h.entier(3, 12) * 10, k = h.entier(1, 4); return val(`Une moto roule à une vitesse moyenne de $${v}$ km/h. Quelle distance parcourt-elle en $${k}$ h $30$ min ?`, v * k + v / 2, `En $${k}$ h : $${v * k}$ km. En $30$ min : $${v / 2}$ km.<br>$${v * k} + ${v / 2}$`, "km"); },
  "28.3": (h) => { const a = h.sauf(-9, 9, 0), b = h.sauf(-9, 9, 0); return val(`Quel est le coefficient directeur de cette fonction ?<br><br>$$g(x) = ${aff(a, b)}$$`, a, "C'est le nombre devant $x$."); }, "28.5": zero,
  "28.6": (h) => { const e = h.entier(1, 4), b = h.entier(3, 7), a = h.entier(1, b - 1), R = frac(e * b + a, b); return { e: `Calculer :<br><br>$$${e} + ${fr(a, b)}$$`, a: `$${fr(e * b, b)} + ${fr(a, b)} = ${gras(R.tex)}$`, rep: R.rep }; }, "28.7": (h) => { const [t, m] = h.parmi([[0.25, 15], [0.5, 30], [0.75, 45], [0.1, 6], [0.2, 12], [1.5, 90]] as const); return val(`Convertir :<br><br>$$${n(t)} \\text{ h} = \\ldots\\ldots \\text{ min}$$`, m, `$${n(t)} \\times 60$`, "min"); },
  "29.2": (h) => mediane(h, 4), "29.3": (h) => { const v = 4 * h.entier(5, 25), k = h.entier(1, 3); return val(`Un véhicule roule à une vitesse moyenne de $${v}$ km/h. Quelle distance parcourt-il en $${k}$ h $15$ min ?`, v * k + v / 4, `En $${k}$ h : $${v * k}$ km. En $15$ min : $${v / 4}$ km.<br>$${v * k} + ${v / 4}$`, "km"); }, "29.4": (h) => signeProduit(h, 181),
  "29.6": (h) => { const b = h.sauf(-15, 15, 0), a = h.parmi([1, -1]); return val(`Donner le coefficient directeur de cette fonction :<br><br>$$g(x) = ${aff(a, b)}$$`, a, `$${cx(a)}$, c'est $${a}x$.`); }, "29.8": equation2,
  "30.3": (h) => { const [a, b] = h.parmi([[12, 18], [15, 20], [24, 36], [14, 21], [16, 24], [30, 45], [18, 27]] as const); return val(`Quel est le plus grand diviseur commun entre $${a}$ et $${b}$ ?`, pgcd(a, b), `$${a} = ${pgcd(a, b)} \\times ${a / pgcd(a, b)}$ et $${b} = ${pgcd(a, b)} \\times ${b / pgcd(a, b)}$`); }, "30.4": (h) => priorite(h, true), "30.6": (h) => mediane(h, 5), "30.7": (h) => inequation(h, true, true), "30.8": etendue, "30.9": (h) => { const a = h.entier(2, 9); return eq("Factoriser", `x^2 + ${2 * a}x + ${a * a}`, `(x + ${a})^2`); },
  "31.1": (h) => { const [a, b] = h.parmi([[2, 3], [2, 4], [3, 2], [3, 3], [1, 5], [5, 2], [10, 3]] as const); return calc(`(-${a})^${b}`, (-a) ** b, "", b % 2 ? "Exposant impair : résultat négatif." : "Exposant pair : résultat positif."); },
  "31.2": (h) => { const [a, b] = h.parmi([[2, 2], [2, 3], [3, 2], [5, 2], [4, 2], [10, 2], [6, 2]] as const); return { e: `Calculer :<br><br>$$${a}^{-${b}}$$`, a: `$\\dfrac{1}{${a}^${b}} = ${gras(fr(1, a ** b))}$`, rep: [`1/${a ** b}`] }; }, "31.3": (h) => image(h, "f", true), "31.4": (h) => fois10(h, [345, 72, 128, 906, 57], -2), "31.8": (h) => fois10(h, [0.58, 0.91, 1.37, 4.2, 0.045], 3), "31.9": (h) => carre(h, -1),
  "32.2": (h) => fois10(h, [0.05, 0.3, 0.7, 0.08], -3), "32.6": (h) => { const a = h.entier(2, 9), b = h.entier(2, 5), c = h.entier(2, 4); return calc(`${a} - ${b} \\times ${c}^2`, a - b * c * c, `= ${a} - ${b} \\times ${c * c} = ${a} - ${b * c * c}`, "D'abord la puissance, puis la multiplication."); },
  "32.8": (h) => { const [a, b] = h.parmi([[1, 3], [2, 3], [3, 4], [1, 4], [2, 5], [3, 5]] as const), k = h.parmi([20, 30, 50, 100, 150]); return { e: `Donner la fraction irréductible de :<br><br>$$${fr(a * k, b * k)}$$`, a: `On divise par $${k}$ : $${gras(fr(a, b))}$`, rep: [`${a}/${b}`] }; }, "32.9": (h) => { const [a, b] = h.parmi([[4, 2], [2, 3], [3, 2], [5, 2], [2, 4], [7, 2]] as const); return { e: `Calculer :<br><br>$$${a}^{-${b}}$$`, a: `$\\dfrac{1}{${a}^${b}} = ${gras(fr(1, a ** b))}$`, rep: [`1/${a ** b}`] }; },
};
export const VARIANTES: Record<string, Fabrique> = Object.fromEntries(Object.entries(V).map(([c, f]) => { const [st, q] = c.split("."); return [`3e-${st!.padStart(2, "0")}-q${q}`, f]; }));

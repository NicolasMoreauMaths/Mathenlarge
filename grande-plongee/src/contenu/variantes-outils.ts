// De quoi fabriquer des variantes : même notion, même phrase, autres nombres, choisis pour se calculer de tête.
// Aucune question n'est écrite ici : voir variantes-communes.ts, 3e-variantes.ts et 4e-variantes.ts.
import type { Hasard } from "../moteur/hasard.ts";

export interface Variante { e: string; a: string; d?: string; rep?: string[]; qcm?: { text: string; correct?: boolean }[]; f?: string; apres?: string; juge?: (reponse: string) => boolean }
export type Fabrique = (h: Hasard) => Variante;

/** Écriture française d'un nombre, dans une formule : 3.5 → 3{,}5 et 12000 → 12\,000 */
export const n = (x: number): string => {
  const [e, d] = String(+Math.abs(x).toFixed(8)).split(".") as [string, string?];
  return (x < 0 ? "-" : "") + (e.length > 3 ? e.replace(/\B(?=(\d{3})+$)/g, "\\,") : e) + (d ? `{,}${d}` : "");
};
export const r = (x: number) => +x.toFixed(8);
export const brut = (x: number) => { const t = r(x); return Math.abs(t) < 1e-6 && t !== 0 ? t.toFixed(8).replace(/0+$/, "") : String(t); };
export const p = (x: number) => (x < 0 ? `(${n(x)})` : n(x));
export const s = (x: number) => (x < 0 ? `- ${n(-x)}` : `+ ${n(x)}`);
export const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : Math.abs(a));
export const fr = (a: number, b: number) => `\\dfrac{${n(a)}}{${n(b)}}`;
export const irr = (a: number, b: number) => { const g = pgcd(a, b); return [a / g, b / g] as const; };
export const gras = (x: string) => `\\boldsymbol{${x}}`;
export const frac = (a: number, b: number) => { const [u, v] = irr(a, b); return v === 1 ? { tex: n(u), rep: [String(u)] } : { tex: fr(u, v), rep: [`${u}/${v}`, ...(Number.isInteger((u / v) * 1000) ? [brut(u / v)] : [])] }; };
/** a·x + b, bien écrit : x, −x, 3x − 5… */
export const cx = (a: number, x = "x") => (a === 1 ? x : a === -1 ? `-${x}` : `${n(a)}${x}`);
export const aff = (a: number, b: number, x = "x") => cx(a, x) + (b ? ` ${s(b)}` : "");
export const poly = (a: number, b: number, c: number) => { const t: string[] = []; for (const [k, m] of [[a, "x^2"], [b, "x"], [c, ""]] as const) if (k) t.push(m ? cx(Math.abs(k), m) : n(Math.abs(k))), t[t.length - 1] = (k < 0 ? (t.length > 1 ? "- " : "-") : t.length > 1 ? "+ " : "") + t[t.length - 1]; return t.join(" "); };
export const net = (t: string) => t.replace(/\{,\}/g, ".").replace(/\\,|\s/g, "");
export const eq = (verbe: string, ex: string, rep: string, etape = "", d?: string): Variante => ({ e: `${verbe} :<br><br>$$${ex}$$`, a: `${etape}$= ${gras(rep)}$`, rep: [net(rep)], ...(d ? { d } : {}) });
export const calc = (ex: string, v: number, etape = "", d?: string): Variante => ({ e: `Calculer :<br><br>$$${ex}$$`, a: `$${ex} ${etape} = ${gras(n(v))}$`, rep: [brut(v)], ...(d ? { d } : {}) });
export const val = (e: string, v: number, a: string, unite = "", dit = n(v)): Variante => ({ e, a: `${a}${a ? "<br>" : ""}$${gras(dit)}$${unite ? ` ${unite}` : ""}`, rep: [brut(v)] });
export const serie = (l: number[]) => l.map(n).join(" \\;;\\; ");
export const tri = (l: number[]) => [...l].sort((a, b) => a - b);
export const heures = (m: number) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
export const signes = (ex: number[]) => ex.map((x, i) => (i ? s(x) : n(x))).join(" ");
export const plusmoins = (l: number[]): Variante => { const P = l.filter((x) => x > 0).reduce((a, b) => a + b, 0), N = l.filter((x) => x < 0).reduce((a, b) => a + b, 0); return { e: `Calculer :<br><br>$$${signes(l)}$$`, a: `Positifs : $${n(P)}$ · Négatifs : $${n(N)}$<br>$${n(P)} ${s(N)} = ${gras(n(P + N))}$`, rep: [brut(P + N)] }; };

export const pourcent = (h: Hasard, liste: [number, number, string][], de: string, u: string): Variante => { const [t, div, mot] = h.parmi(liste); const base = div * h.entier(3, 12) * (h.vrai() ? 1 : 10); return val(`Calculer $${t}\\,\\%$ de $${n(base)}$${de && ` ${de}`}.`, (base * t) / 100, `$${t}\\,\\%$, c'est ${mot} : $${n(base)} \\div ${div}$`, u); };
export const prix = (h: Hasard, sens: 1 | -1): Variante => { const b = h.entier(3, 19) * 5, q = b / 10; return val(`Un article à $${n(b)}$ € ${sens > 0 ? "augmente" : "diminue"} de $10\\,\\%$. Quel est son nouveau prix ?`, b + sens * q, `$10\\,\\%$ de $${n(b)}$ : $${n(q)}$ €<br>$${n(b)} ${s(sens * q)}$`, "€"); };
/** Un prix : « 2,40 », jamais « 2,4 ». */
export const euros = (x: number): string => (Number.isInteger(r(x)) ? n(x) : r(x).toFixed(2).replace(".", "{,}"));
export const unite = (h: Hasard, objet: string, un: string, prixs: number[]): Variante => { const u = h.parmi(prixs), a = h.entier(2, 6), b = h.sauf(2, 7, a); return val(`$${a}$ ${objet} coûtent $${euros(a * u)}$ €. Combien coûtent $${b}$ ${objet} ?`, b * u, `$1$ ${un} : $${euros(a * u)} \\div ${a} = ${euros(u)}$ €<br>$${b} \\times ${euros(u)}$`, "€", euros(b * u)); };
export const ratio = (h: Hasard, liste: number[][], quoi: string): Variante => { const l = h.parmi(liste), S = l.reduce((a, b) => a + b, 0), k = h.entier(2, 6), R = l.map((x) => x * k); return { e: `Partager $${S * k}$ ${quoi} dans le ratio $${l.join(" : ")}$.`, a: `$${l.join(" + ")} = ${S}$ parts<br>$${S * k} \\div ${S} = ${k}$ par part<br>$${R.map((x) => gras(n(x))).join("$ ; $")}$`, rep: [R.join(";")] }; };
export const distance = (h: Hasard, minutes: number, div: number, mot: string): Variante => { const v = div * h.entier(Math.ceil(24 / div), Math.floor(110 / div)); return val(`Un véhicule roule en moyenne à $${v}$ km/h. Quelle distance parcourt-il en $${minutes}$ min ?`, v / div, `$${minutes}$ min, c'est ${mot}.<br>$${v} \\div ${div}$`, "km"); };
export const moyenne = (h: Hasard, nb: number): Variante => { const m = h.entier(6, 14); let l: number[]; do { l = Array.from({ length: nb - 1 }, () => h.entier(Math.max(1, m - 6), m + 6)); l.push(m * nb - l.reduce((a, b) => a + b, 0)); } while (l[nb - 1]! < 1 || l[nb - 1]! > 20); return { e: `Calculer la moyenne de cette série :<br><br>$$${serie(l)}$$`, a: `$\\dfrac{${l.join(" + ")}}{${nb}} = \\dfrac{${m * nb}}{${nb}} = ${gras(n(m))}$`, rep: [String(m)] }; };
export const mediane = (h: Hasard, nb: number): Variante => { const l = h.melange(Array.from({ length: 19 }, (_, i) => i + 1)).slice(0, nb), t = tri(l), k = nb >> 1, m = nb % 2 ? t[k]! : (t[k - 1]! + t[k]!) / 2; return { e: `Quelle est la médiane de cette série ?<br><br>$$${serie(l)}$$`, a: `On range : $${serie(t)}$<br>${nb % 2 ? `$${nb}$ valeurs : celle du milieu.` : `$${nb}$ valeurs : la moyenne des deux du milieu, $\\dfrac{${t[k - 1]} + ${t[k]}}{2}$.`}<br>Médiane $= ${gras(n(m))}$`, rep: [brut(m)] }; };
export const etendue = (h: Hasard): Variante => { const l = h.melange(Array.from({ length: 24 }, (_, i) => i + 1)).slice(0, 5), t = tri(l); return { e: `Calculer l'étendue de cette série :<br><br>$$${serie(l)}$$`, a: `Étendue $= ${t[4]} - ${t[0]} = ${gras(n(t[4]! - t[0]!))}$`, rep: [String(t[4]! - t[0]!)] }; };
export const divise = (h: Hasard): Variante => { const [a, b, c, d] = h.parmi([[7, 2, 5, 3], [4, 3, 5, 7], [2, 5, 3, 7], [1, 3, 5, 4], [7, 4, 3, 5], [5, 2, 7, 3], [2, 3, 5, 7], [9, 5, 2, 7]] as const), R = frac(a * d, b * c); return { e: `Calculer :<br><br>$$${fr(a, b)} \\div ${fr(c, d)}$$`, a: `$${fr(a, b)} \\times ${fr(d, c)} = ${gras(R.tex)}$`, rep: R.rep }; };
export const image = (h: Hasard, f: string, neg: boolean): Variante => { const a = h.entier(2, 9), b = h.sauf(-9, 9, 0), x = neg ? -h.entier(2, 6) : h.entier(2, 9); return val(`Soit $${f}(x) = ${aff(a, b)}$.<br>Calculer l'image de $${x}$ par $${f}$.`, a * x + b, `$${f}(${x}) = ${a} \\times ${p(x)} ${s(b)} = ${n(a * x)} ${s(b)}$`); };
export const antecedent = (h: Hasard, f: string): Variante => { const a = h.entier(2, 9), b = h.sauf(-12, 12, 0), x = h.sauf(-6, 9, 0), y = a * x + b; return val(`Soit $${f}(x) = ${aff(a, b)}$.<br>Calculer l'antécédent de $${y}$ par $${f}$.`, x, `$${aff(a, b)} = ${y}$<br>$${cx(a)} = ${n(y - b)}$`); };
export const equation = (h: Hasard): Variante => { const a = h.entier(2, 9), b = h.sauf(-12, 16, 0), x = h.sauf(-8, 9, 0); return { e: `Résoudre l'équation :<br><br>$$${aff(a, b)} = ${n(a * x + b)}$$`, a: `$${cx(a)} = ${n(a * x)}$<br>$x = ${gras(n(x))}$`, rep: [String(x)] }; };
export const equation2 = (h: Hasard): Variante => { const c = h.entier(2, 6), x = h.sauf(-6, 9, 0), b = h.sauf(-9, 9, 0); return { e: `Résoudre l'équation :<br><br>$$${aff(c + 1, b)} = ${aff(c, x + b)}$$`, a: `$x ${s(b)} = ${n(x + b)}$<br>$x = ${gras(n(x))}$`, rep: [String(x)] }; };
export const inequation = (h: Hasard, neg: boolean, avecB: boolean): Variante => {
  const a = h.entier(2, 6) * (neg ? -1 : 1), b = avecB ? h.sauf(-9, 9, 0) : 0, x = h.sauf(-7, 8, 0), op = h.parmi(["\\leqslant", "\\geqslant"]), inv = op === "\\leqslant" ? "\\geqslant" : "\\leqslant", bon = neg ? inv : op, faux = neg ? op : inv;
  return { e: `Résoudre l'inéquation :<br><br>$$${aff(a, b)} ${op} ${n(a * x + b)}$$`, a: `$${cx(a)} ${op} ${n(a * x)}$<br>${neg ? "On divise par un nombre négatif : on change le sens.<br>" : ""}$x ${bon} ${gras(n(x))}$`, qcm: [{ text: `$x ${bon} ${x}$`, correct: true }, { text: `$x ${faux} ${x}$` }, { text: `$x ${bon} ${-x}$` }, { text: `$x ${faux} ${-x}$` }] };
};
export const mettre = (h: Hasard, sg: 1 | -1): Variante => { const k = h.entier(2, 9), b = h.entier(2, 9); return eq("Factoriser l'expression", aff(k, sg * k * b), `${k}(x ${s(sg * b)})`); };
export const mettrex = (h: Hasard, k0: number): Variante => { const k = k0 || h.entier(2, 6), b = h.sauf(2, 9, 1); return eq("Factoriser l'expression", poly(k, k * b, 0), `${cx(k)}(x + ${b})`); };
export const developper = (h: Hasard): Variante => { const a = h.entier(2, 5), b = h.sauf(-9, 9, 0); return eq("Développer", `x(${aff(a, b)})`, poly(a, b, 0)); };
export const reduire = (h: Hasard, a: number, sous: boolean): Variante => { const k = h.entier(2, 5), b = h.entier(2, 5), c = h.sauf(-6, 6, 0); return sous ? eq("Réduire l'expression", `${n(a)} - ${k}(${aff(b, c)})`, aff(-k * b, a - k * c), `$${n(a)} ${s(-k * b)}x ${s(-k * c)}$<br>`) : eq("Réduire l'expression", `${cx(a)} - ${k}(${aff(b, c)})`, a - k * b === 0 ? n(-k * c) : aff(a - k * b, -k * c), `$${cx(a)} ${s(-k * b)}x ${s(-k * c)}$<br>`); };
export const puissances = (h: Hasard): Variante => { const a = h.entier(3, 8), b = -h.entier(1, 5); return { e: `Écrire sous la forme d'une puissance de $10$ :<br><br>$$10^{${a}} \\times 10^{${b}}$$`, a: `$10^{${a} + (${b})} = ${gras(`10^{${a + b}}`)}$`, rep: [`10^${a + b}`] }; };
export const fois10 = (h: Hasard, c: number[], ex: number): Variante => { const x = h.parmi(c); return calc(`${n(x)} \\times 10^{${ex}}`, x * 10 ** ex); };
export const priorite = (h: Hasard, fin: boolean): Variante => { const a = h.entier(2, 9), b = h.entier(2, 6), c = -h.entier(2, 6), d = fin ? h.sauf(-6, 6, 0) : 0; return calc(`${a} - ${b} \\times (${c})${d ? ` ${s(d)}` : ""}`, a - b * c + d, `= ${a} - (${b * c})${d ? ` ${s(d)}` : ""}`, "La multiplication est prioritaire."); };
export const table = (h: Hasard): Variante => { const a = h.entier(6, 9), b = h.entier(4, 9); return calc(`${a} \\times ${b}`, a * b); };
export const signeProduit = (h: Hasard, tout: number): Variante => { const P = tout - h.entier(20, 70), N = tout - P, pair = N % 2 === 0; return { e: `Un produit contient $${tout}$ facteurs, dont $${P}$ sont positifs et aucun n'est nul. Quel est le signe du résultat ?`, a: `$${tout} - ${P} = ${N}$ facteurs négatifs.<br>$${N}$ est ${pair ? "pair" : "impair"} : le résultat est $${gras(`\\text{${pair ? "positif" : "négatif"}}`)}$.`, rep: pair ? ["positif", "+"] : ["negatif", "-"] }; };
export const minutes = (h: Hasard): Variante => { const m = h.entier(1, 4) * 60 + h.entier(6, 54); return { e: `Convertir $${m}$ minutes en heures et minutes.`, a: `$${m} = ${Math.floor(m / 60)} \\times 60 + ${m % 60}$<br>$${gras(`${Math.floor(m / 60)}\\text{ h }${String(m % 60).padStart(2, "0")}\\text{ min}`)}$`, rep: [heures(m)] }; };
export const urne = (h: Hasard, deux: boolean): Variante => { const T = h.parmi([10, 12, 20]), v = h.entier(2, T / 2 - 1), b = h.entier(1, T - v - 1), c = T - v - b, bon = deux ? v + b : b, R = frac(bon, T); return { e: `Une urne contient $${v}$ boule${v > 1 ? "s" : ""} verte${v > 1 ? "s" : ""}, $${b}$ bleue${b > 1 ? "s" : ""} et $${c}$ blanche${c > 1 ? "s" : ""}. Quelle est la probabilité de tirer une boule ${deux ? "verte ou bleue" : "bleue"} ?`, a: `$${T}$ boules au total, $${bon}$ favorable${bon > 1 ? "s" : ""}.<br>$P = ${fr(bon, T)}${pgcd(bon, T) > 1 ? ` = ${R.tex}` : ""}$`, rep: [`${bon}/${T}`, ...R.rep] }; };
export const remarquable = (h: Hasard): Variante => { const a = h.entier(2, 9); return eq("Développer", `(x + ${a})(x - ${a})`, `x^2 - ${a * a}`, `$x^2 - ${a}^2$ `); };
export const carre = (h: Hasard, sg: 1 | -1): Variante => { const a = h.entier(2, 9); return eq("Développer", `(x ${s(sg * a)})^2`, poly(1, 2 * sg * a, a * a), `$x^2 ${sg > 0 ? "+" : "-"} 2 \\times x \\times ${a} + ${a}^2$ `); };
export const decimalFraction = (h: Hasard, l: [string, number, number][]): Variante => { const [t, a, b] = h.parmi(l); return { e: `Écrire $${t}$ sous la forme d'une fraction.`, a: `$${t} = ${gras(fr(a, b))}$`, rep: [`${a}/${b}`, ...[10, 100].filter((k) => k % b === 0 && k !== b).map((k) => `${(a * k) / b}/${k}`)] }; };
export const DF: [string, number, number][] = [["0{,}25", 1, 4], ["0{,}75", 3, 4], ["0{,}5", 1, 2], ["0{,}2", 1, 5], ["0{,}4", 2, 5], ["0{,}6", 3, 5], ["0{,}8", 4, 5], ["0{,}3", 3, 10], ["0{,}7", 7, 10]];
export const zero = (h: Hasard): Variante => { const a = h.entier(1, 9), b = h.sauf(1, 9, a); return { e: `Quelles sont les solutions de l'équation :<br><br>$$(x - ${a})(x + ${b}) = 0$$`, a: `Un produit est nul si l'un de ses facteurs est nul.<br>$x = ${gras(String(a))}$ ou $x = ${gras(String(-b))}$`, rep: [String(a), String(-b), `${a};${-b}`] }; };
/** « 3.6 » du niveau 3e s'écrit « 3e-03-q6 » dans la page. */
export const identifiants = <T,>(niveau: string, v: Record<string, T>): Record<string, T> => Object.fromEntries(Object.entries(v).map(([c, f]) => { const [st, q] = c.split("."); return [`${niveau}-${st!.padStart(2, "0")}-q${q}`, f]; }));
/** Accepte tous les diviseurs de n, sauf 1 et lui-même. */
export const diviseur = (n: number) => (s: string): boolean => /^\d+$/.test(s) && Number(s) > 1 && Number(s) < n && n % Number(s) === 0;
/** Accepte tous les produits de deux entiers égaux à n : « 3x7 », « 7x3 », « 1x21 ». */
export const produitDe = (n: number) => (s: string): boolean => { const m = /^(\d+)[x×](\d+)$/.exec(s); return !!m && Number(m[1]) * Number(m[2]) === n; };

// Variantes propres aux Starters de 4e (celles partagées avec la 3e sont dans variantes-communes.ts).
import type { Hasard } from "../moteur/hasard.ts";
import { COMMUNES } from "./variantes-communes.ts";
import { aff, brut, calc, cx, diviseur, divise, eq, fr, frac, gras, heures, identifiants, irr, mediane, moyenne, n, net, p, pgcd, poly, r, s, unite, val, type Fabrique, type Variante } from "./variantes-outils.ts";

const resoudre = (ex: string, x: string, etapes: string, rep: string[]): Variante => ({ e: `Résoudre :<br><br>$$${ex}$$`, a: `${etapes}$x = ${gras(x)}$`, rep });
/** a·x + b = c, avec une solution entière. */
const equation = (h: Hasard, neg = false): Variante => { const a = h.entier(2, 9) * (neg ? -1 : 1), b = h.sauf(-12, 16, 0), x = h.sauf(-8, 9, 0); return resoudre(`${aff(a, b)} = ${n(a * x + b)}`, n(x), `$${cx(a)} = ${n(a * x + b)} ${s(-b)}$<br>$${cx(a)} = ${n(a * x)}$<br>$x = \\dfrac{${a * x}}{${a}}$<br>`, [String(x)]); };
const valeur = (h: Hasard, neg: boolean): Variante => { const a = h.entier(2, 9), b = h.sauf(-9, 9, 0), x = neg ? -h.entier(2, 6) : h.entier(2, 9); return val(`Calculer $${aff(a, b)}$ pour $x = ${x}$.`, a * x + b, `$${a} \\times ${p(x)} ${s(b)} = ${n(a * x)} ${s(b)}$`); };
const premiers = (h: Hasard, l: number[]): Variante => { const x = h.parmi(l), f: number[] = []; for (let v = x, d = 2; v > 1; ) if (v % d) d++; else { f.push(d); v /= d; } return { e: `Décomposer $${x}$ en produit de facteurs premiers.`, a: `$${x} = ${gras(f.join(" \\times "))}$`, rep: [f.join("x")] }; };
const comparer = (h: Hasard): Variante => {
  const b = h.entier(5, 25), petit: [number, number] = [b - h.entier(1, 3), b], c = h.entier(5, 25), grand: [number, number] = [c + h.entier(1, 3), c], cas = h.entier(0, 2), [u, v, k] = h.parmi([[2, 3, 5], [3, 4, 4], [1, 2, 7], [3, 5, 6]] as const);
  const [g, d, signe] = cas === 0 ? [petit, grand, "<"] : cas === 1 ? [grand, petit, ">"] : [[u, v], [u * k, v * k], "="] as const, G = fr(g[0]!, g[1]!), D = fr(d[0]!, d[1]!);
  return { e: `Compléter par $<$, $>$ ou $=$ :<br><br>$$${G} \\quad \\ldots \\quad ${D}$$`, a: cas === 2 ? `$${D} = \\dfrac{${u} \\times ${k}}{${v} \\times ${k}} = ${gras(G)}$` : `$${G} ${signe} 1$ et $${D} ${signe === "<" ? ">" : "<"} 1$, donc $${gras(`${G} ${signe} ${D}`)}$`, rep: [signe] };
};
/** Tableau de proportionnalité à quatre cases. `ou` : la case à trouver. */
const tableau = (h: Hasard, enonce: string, ou: 0 | 2 | 3, quoi: string): Variante => {
  const k = h.entier(2, 6), a = h.entier(2, 9), b = h.sauf(2, 9, a), v = [a, a * k, b, b * k], x = v[ou]!, td = (i: number) => (i === ou ? `<td style="color:var(--brique);font-weight:700">${quoi === "?" ? "?" : "$a$"}</td>` : `<td>${v[i]}</td>`);
  return { e: enonce, a: ou === 3 ? `De $${a}$ à $${a * k}$ : on multiplie par $${k}$.<br>$${b} \\times ${k} = ${gras(String(x))}$` : `De la 1<sup>re</sup> colonne à la 2<sup>e</sup>, on multiplie par $${k}$.<br>$${x * k} \\div ${k} = ${gras(String(x))}$`, rep: [String(x)], f: `<table class="val-table"><tr>${td(0)}${td(1)}</tr><tr>${td(2)}${td(3)}</tr></table>` };
};
const DE: [string, number[]][] = [["un nombre pair", [2, 4, 6]], ["un multiple de $3$", [3, 6]], ["un nombre plus grand que $4$", [5, 6]], ["un diviseur de $6$", [1, 2, 3, 6]], ["un nombre plus petit que $6$", [1, 2, 3, 4, 5]], ["un nombre premier", [2, 3, 5]]];
const listeEt = (l: number[]) => l.join("$, $");
const de = (h: Hasard, contraire: boolean, enonce: (quoi: string) => string): Variante => { const [quoi, l] = h.parmi(DE), k = l.length, u = contraire ? 6 - k : k, R = frac(u, 6), F = frac(k, 6); return { e: enonce(quoi), a: `Issues qui réalisent $A$ : $${listeEt(l)}$, donc $P(A) = ${fr(k, 6)}${F.tex === fr(k, 6) ? "" : ` = ${F.tex}`}$.${contraire ? `<br>$P(\\overline{A}) = 1 - ${F.tex} = ${gras(R.tex)}$` : ""}`, rep: [`${u}/6`, ...R.rep] }; };
const sommeFractions = (h: Hasard, sg: 1 | -1, l: (readonly [number, number, number, number])[]): Variante => { const [a, b, c, d] = h.parmi(l), m = (b * d) / pgcd(b, d), A = (a * m) / b, C = (c * m) / d, R = frac(A + sg * C, m); return { e: `Calculer $${fr(a, b)} ${sg > 0 ? "+" : "-"} ${fr(c, d)}$.`, a: `$${fr(A, m)} ${sg > 0 ? "+" : "-"} ${fr(C, m)} = ${gras(R.tex)}$`, rep: R.rep }; };
const divisible = (h: Hasard): Variante => { const N = 3 * h.entier(41, 140) , S = [...String(N)].reduce((a, c) => a + +c, 0); return { e: `Par quel entier (autre que $1$ et lui-même) peut-on diviser $${N}$ ?`, a: `$${[...String(N)].join(" + ")} = ${S}$, un multiple de $3$.<br>$${N}$ est divisible par $${gras("3")}$.`, rep: ["3"], juge: diviseur(N) }; };
const partage = (h: Hasard, l: number[][], quoi: string): Variante => { const R = h.parmi(l), S = R.reduce((a, b) => a + b, 0), k = h.entier(2, 6), v = R.map((x) => x * k); return { e: `Partager $${S * k}$ ${quoi} dans le ratio $${R.join(" : ")}$.`, a: `$${R.join(" + ")} = ${S}$ parts<br>$${S * k} \\div ${S} = ${k}$ par part<br>$${v.map((x) => gras(String(x))).join("$ ; $")}$`, rep: [v.join(";")] }; };
const depart = (h: Hasard, qui: string): Variante => { const d = h.entier(1, 3) * 60 + h.entier(16, 55), a = h.entier(9, 19) * 60 + h.entier(2, 40), t = a - d; return { e: `${qui} arrive à $${Math.floor(a / 60)}$h$${String(a % 60).padStart(2, "0")}$ après $${Math.floor(d / 60)}$h$${String(d % 60).padStart(2, "0")}$ de trajet. Heure de départ ?`, a: `On recule de $${Math.floor(d / 60)}$ h : $${heures(a - 60 * Math.floor(d / 60)).replace("h", "\\text{h}")}$.<br>On recule encore de $${d % 60}$ min : $${gras(heures(t).replace("h", "\\text{h}"))}$`, rep: [heures(t)] }; };
const fraction2 = (h: Hasard): Variante => { const [a, b, c, d] = h.parmi([[3, 5, 2, 7], [2, 3, 4, 5], [5, 3, 7, 8], [2, 7, 3, 5], [3, 4, 5, 7], [7, 2, 3, 5]] as const); return { e: `Calculer $${fr(a, b)} \\times ${fr(c, d)}$.`, a: `$\\dfrac{${a} \\times ${c}}{${b} \\times ${d}} = ${gras(frac(a * c, b * d).tex)}$`, rep: frac(a * c, b * d).rep }; };
const produit = (h: Hasard, nb: number): Variante => { const l = Array.from({ length: nb }, () => (h.vrai() ? -1 : 1) * h.entier(1, 5)), N = l.filter((x) => x < 0).length; return calc(l.map((x) => `(${x > 0 ? "+" : ""}${x})`).join(" \\times "), l.reduce((a, b) => a * b, 1), "", `Facteurs négatifs : $${N}$.`); };
/** Écriture scientifique : la bonne, puis les écarts habituels (rang, signe de l'exposant, virgule mal placée). */
const scientifique = (texte: string, m: number, k: number): Variante => { const E = (x: number, e: number) => `$${n(r(x))} \\times 10^{${e}}$`; return { e: `Donner l'écriture scientifique de $${texte}$.`, a: `$${gras(`${n(m)} \\times 10^{${k}}`)}$`, qcm: [{ text: E(m, k), correct: true }, { text: E(m * 10, k - 1) }, { text: E(m, -k) }, { text: E(m / 10, k + 1) }] }; };
const mantisse = (h: Hasard) => h.entier(1, 9) + h.entier(11, 99) / 100;

/** La courbe de 26.9 avec d'autres relevés : la température cherchée est sur une ligne du quadrillage et n'est atteinte qu'une fois. */
const temperature = (h: Hasard): Variante => {
  const H = [6, 8, 10, 12, 14, 16], [T, i] = h.parmi([[10, 1], [10, 2], [10, 3], [10, 4], [15, 1], [15, 2], [15, 3], [15, 4], [20, 3], [20, 4]] as const), v = Array<number>(6).fill(T);
  const haut = Math.min(5, Math.floor((25 - T) / (5 - i))), bas = Math.min(6, Math.floor((T - 1) / i));
  for (let k = i + 1; k < 6; k++) v[k] = v[k - 1]! + h.entier(2, haut);
  for (let k = i - 1; k >= 0; k--) v[k] = v[k + 1]! - h.entier(2, bas);
  const x = (k: number) => 90 + 50 * k, y = (t: number) => 220 - 8 * t, mot = (a: number, b: number, ancre: string, t: string | number, plus = "") => `<text x="${a}" y="${b}" style="font-size:10px;text-anchor:${ancre}"${plus}>${t}</text>`;
  const axeY = [0, 5, 10, 15, 20, 25].map((t) => (t ? `<line x1="46" y1="${y(t)}" x2="370" y2="${y(t)}" class="grid-line"/>` : "") + mot(38, y(t) + 4, "end", t)).join("");
  const axeX = H.map((u, k) => `<line x1="${x(k)}" y1="220" x2="${x(k)}" y2="225" class="stroke"/>${mot(x(k), 240, "middle", `${u}h`)}`).join("");
  const courbe = `<polyline fill="none" stroke="var(--brique)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${v.map((t, k) => `${x(k)},${y(t)}`).join(" ")}"/>${v.map((t, k) => `<circle cx="${x(k)}" cy="${y(t)}" r="3.5" fill="var(--brique)"/>`).join("")}`;
  const f = `<svg viewBox="0 0 380 260" xmlns="http://www.w3.org/2000/svg" style="height:auto;width:100%;max-width:640px;display:block;margin:.4rem auto"><path d="M50 20V220H370" class="stroke" style="stroke-width:1.4"/>${axeY}${axeX}${mot(210, 256, "middle", "Heure", ' class="it"')}${mot(14, 120, "middle", "°C", ' class="it" transform="rotate(-90,14,120)"')}${courbe}</svg>`;
  return { e: `D'après le graphique, à quelle heure la température atteint-elle $${T}$ °C ?`, f, a: `On lit : la courbe atteint $${T}$ °C à $${gras(`${H[i]}\\text{ h}`)}$.`, rep: [String(H[i])] };
};

const V: Record<string, Fabrique> = {
  "1.3": (h) => { const a = h.entier(5, 19), b = h.sauf(3, 19, a); return calc(`-${a} + ${b}`, b - a); },
  "1.4": (h) => moyenne(h, 4),
  "1.5": (h) => tableau(h, "Dans ce tableau de proportionnalité, trouver la valeur manquante.", 3, "?"),
  "3.2": (h) => { const N = h.entier(1000, 9800), S = [...String(N)].reduce((a, c) => a + +c, 0), oui = S % 3 === 0, som = "la somme de ses chiffres"; return { e: `$${n(N)}$ est-il divisible par $3$ ?`, a: `$${[...String(N)].join(" + ")} = ${S}$, ${oui ? "un" : "et ce n'est pas un"} multiple de $3$ : <b>${oui ? "oui" : "non"}</b>.`, qcm: [{ text: `Oui, car ${som} est un multiple de $3$`, ...(oui ? { correct: true } : {}) }, { text: `Non, car ${som} n'est pas un multiple de $3$`, ...(oui ? {} : { correct: true }) }, { text: `Non, car ${N % 10 === 3 ? "il est trop grand" : "il ne se termine pas par $3$"}` }, { text: String(N).includes("3") ? "Oui, car il contient le chiffre $3$" : N % 2 ? "Non, car il est impair" : "Oui, car il est pair" }] }; },
  "3.10": (h) => premiers(h, [12, 18, 20, 28, 30, 45, 50]),
  "4.4": comparer,
  "4.10": (h) => { const k = h.entier(2, 8), l = h.melange(Array.from({ length: 10 }, (_, i) => (i < k ? "pile" : "face"))), R = frac(k, 10); return { e: `On lance $10$ fois une pièce. Résultats : ${l.join(", ")}. Fréquence de « pile » ?`, a: `$${k}$ piles sur $10$ : $${fr(k, 10)}${R.tex === fr(k, 10) ? "" : ` = ${R.tex}`} = ${gras(n(k / 10))}$`, rep: [`${k}/10`, ...R.rep] }; },
  "5.3": (h) => { const [m, k] = h.parmi([["la moitié", 2], ["le tiers", 3], ["le quart", 4], ["le dixième", 10]] as const); return { e: `Quelle écriture définit ${m} de $x$ ?`, a: `${m[0]!.toUpperCase()}${m.slice(1)} de $x$ s'écrit $${gras(`\\dfrac{x}{${k}}`)}$`, qcm: [{ text: `$\\dfrac{x}{${k}}$`, correct: true }, { text: `$${k}x$` }, { text: `$x - ${k}$` }, { text: `$\\dfrac{${k}}{x}$` }] }; },
  "7.3": (h) => { const [t, d, mot] = h.parmi([[25, 4, "un quart"], [50, 2, "la moitié"], [20, 5, "un cinquième"], [10, 10, "un dixième"]] as const), N = h.parmi([80, 120, 160, 200, 240, 400]), q = N / d; return val(`Dans un collège de $${N}$ élèves, $${t}\\,\\%$ participent aux olympiades. Combien ne participent pas ?`, N - q, `$${t}\\,\\%$, c'est ${mot} : $${q}$ participent.<br>$${N} - ${q}$`, "élèves"); },
  "7.5": (h) => tableau(h, "Dans le tableau de proportionnalité, trouver la valeur manquante.", 3, "?"),
  "8.2": (h) => { const a = h.entier(2, 6), b = h.entier(2, 5), c = h.sauf(-9, 9, 0); return eq("Développer", `${a}x(${aff(b, c)})`, poly(a * b, a * c, 0)); },
  "8.7": comparer,
  "9.1": (h) => { const a = h.entier(21, 78), b = h.entier(31, 129) / 10; return calc(`${a} + ${n(b)}`, r(a + b)); },
  "9.5": (h) => { const a = h.entier(2, 5), b = h.entier(2, 4), c = h.entier(2, 9); return { e: `Simplifier :<br><br>$$${a} \\times x \\times x \\times ${b} + ${c} \\times a \\times y$$`, a: `$${gras(`${a * b}x^2 + ${c}ay`)}$`, rep: [`${a * b}x^2+${c}ay`] }; },
  "10.8": (h) => de(h, false, (q) => `On lance un dé à $6$ faces. On note $A$ : « obtenir ${q} ». Quelle est la probabilité de $A$ ?`),
  "11.4": (h) => sommeFractions(h, -1, [[2, 3, 1, 5], [3, 4, 1, 3], [4, 5, 1, 2], [5, 6, 1, 4], [3, 5, 1, 4], [2, 3, 2, 7]]),
  "11.7": (h) => { const a = h.entier(1, 6) + .5, b = h.entier(3, 9) + .5, c = h.entier(2, 5), d = h.entier(2, 6); return calc(`${n(a)} - ${n(b)} + ${c} \\times ${d}`, a - b + c * d, `= ${n(a)} - ${n(b)} + ${c * d}`, "La multiplication est prioritaire."); },
  "11.8": divisible,
  "12.2": (h) => { const k = h.sauf(101, 989, 500), [u, v] = irr(k, 1000); return { e: `Écrire $${n(k / 1000)}$ sous la forme d'une fraction.`, a: `$${n(k / 1000)} = ${gras(`\\dfrac{${k}}{1\\,000}`)}$`, rep: [`${k}/1000`, `${u}/${v}`] }; },
  "12.6": (h) => { const x = -h.entier(2, 7), k = h.entier(2, 4), y = -h.entier(2, 5); return val(`Calculer $x^2 + ${k}y$ pour $x = ${x}$ et $y = ${y}$.`, x * x + k * y, `$(${x})^2 + ${k} \\times (${y}) = ${x * x} ${s(k * y)}$`); },
  "12.10": (h) => { const k = h.entier(1001, 2999), v = k % 2 ? -1 : 1; return { e: `Calculer $\\underbrace{(-1) \\times (-1) \\times \\cdots \\times (-1)}_{${n(k)} \\text{ fois}}$.`, a: `$${n(k)}$ est ${k % 2 ? "impair" : "pair"} : le résultat est $${gras(String(v))}$.`, rep: [String(v)] }; },
  "13.1": (h) => { const a = h.entier(2, 9), x = h.entier(2, 9), b = h.sauf(-9, 9, 0); return { e: `Que mettre dans les pointillés ?<br><br>$$${a} \\times \\ldots ${s(b)} = ${a * x + b}$$`, a: `$${a * x + b} ${s(-b)} = ${a * x}$<br>$${a * x} \\div ${a} = ${gras(String(x))}$`, rep: [String(x)] }; },
  "13.4": (h) => { const a = h.entier(1, 5) * 10, b = h.sauf(11, 89, 50) / 10; return calc(`${a} - ${n(b)}`, r(a - b)); },
  "13.5": (h) => { const a = h.entier(2, 9), b = h.entier(2, 9), [u, k, v, m] = h.parmi([["dizaines", 10, "centièmes", 100], ["dizaines", 10, "millièmes", 1000], ["centaines", 100, "dixièmes", 10], ["unités", 1, "centièmes", 100]] as const); return val(`Donner l'écriture décimale de : ${a} ${u} et ${b} ${v}.`, r(a * k + b / m), `$${n(a * k)} + ${n(b / m)}$`); },
  "13.6": (h) => { const d = h.sauf(4, 38, 10), [c, k] = h.parmi([[0.1, 10], [0.05, 20], [0.2, 5]] as const); return val(`Un véhicule consomme $${n(c)}$ L/km. Après quelle distance aura-t-il consommé $${n(r(c * d))}$ L ?`, d, `Avec $1$ L, il parcourt $${k}$ km.<br>$${n(r(c * d))} \\times ${k}$`, "km"); },
  "13.7": (h) => { const [mot, k] = h.parmi([["deux", 2], ["trois", 3]] as const), x = h.entier(6, 16), b = h.entier(2, 9), oui = h.vrai(), y = k * x + (oui ? b : -b); return val(`En multipliant par ${mot} l'âge de Léo puis en ${oui ? "ajoutant" : "enlevant"} ${b}, on obtient ${y}. Quel âge a Léo ?`, x, `$${y} ${oui ? "-" : "+"} ${b} = ${k * x}$<br>$${k * x} \\div ${k}$`, "ans"); },
  "13.8": (h) => { const c = h.entier(1, 4), a = c + h.entier(1, 5), b = h.entier(2, 6), d = h.entier(2, 6); return eq("Réduire", `${cx(a, "x^2")} + ${b}x - ${cx(c, "x^2")} + ${d}x`, poly(a - c, b + d, 0)); },
  "13.10": (h) => sommeFractions(h, 1, [[1, 3, 1, 4], [1, 2, 1, 5], [2, 3, 1, 5], [1, 4, 2, 5], [3, 7, 1, 2], [1, 6, 3, 5]]),
  "14.1": (h) => { const a = h.entier(11, 59) / 10, b = r(a + h.entier(3, 38) / 10); return calc(`${n(a)} - ${n(b)}`, r(a - b)); },
  "14.9": (h) => { const R = h.parmi([3, 5, 6, 7, 10]); return { e: `Quel est le périmètre d'un cercle de rayon $${R}$ cm (valeur exacte) ?`, a: `$2 \\times \\pi \\times ${R} = ${gras(`${2 * R}\\pi`)}$ cm`, qcm: [2 * R, R, R * R, 4 * R].map((x, i) => ({ text: `$${x}\\pi$ cm`, ...(i ? {} : { correct: true }) })) }; },
  "15.1": (h) => valeur(h, false),
  "15.3": (h) => tableau(h, "Dans le tableau de proportionnalité, trouver $a$.", 3, "a"),
  "15.4": (h) => { const a = h.entier(21, 89) / 10, b = r(a - h.entier(3, 19) / 10); return calc(`-${n(a)} + ${n(b)}`, r(b - a)); },
  "15.7": (h) => { const a = h.entier(3, 12); return { ...calc(`\\sqrt{${a * a}}`, a), d: `$${a}^2 = ${a * a}$` }; },
  "15.8": (h) => { const a = h.entier(2, 9), x = h.entier(2, 9), b = h.sauf(-9, 9, 0); return { e: `Par quoi remplir les pointillés ?<br><br>$$${a} \\times \\ldots ${s(b)} = ${a * x + b}$$`, a: `$${a * x + b} ${s(-b)} = ${a * x}$<br>$${a * x} \\div ${a} = ${gras(String(x))}$`, rep: [String(x)] }; },
  "16.1": (h) => { const k = h.entier(2, 9), a = h.entier(2, 9), b = h.sauf(2, 9, a); return { e: "Quel est le coefficient de proportionnalité de ce tableau ?", a: `$${fr(k * a, a)} = ${fr(k * b, b)} = ${gras(String(k))}$`, rep: [String(k)], f: `<table class="val-table"><tr><td>${a}</td><td>${b}</td></tr><tr><td>${k * a}</td><td>${k * b}</td></tr></table>` }; },
  "16.2": (h) => valeur(h, true),
  "16.8": (h) => depart(h, "Léo"),
  "16.9": (h) => { const a = h.entier(11, 98) / 10; return calc(`${n(a)} \\times 0{,}01`, r(a / 100), `= ${n(a)} \\div 100`); },
  "17.1": (h) => { const a = h.entier(2, 5), b = h.entier(2, 5), c = h.entier(2, 9); return eq("Développer", `${a}x(${b}x + ${c})`, poly(a * b, a * c, 0)); },
  "17.2": (h) => { const u = h.entier(3, 9) * 2, k = h.entier(1, 5) + .5; return val(`Un aspirateur aspire $${u}$ poils/m². Combien de m² pour en aspirer $${u * k}$ ?`, k, `$${u * k} \\div ${u}$`, "m²"); },
  "17.4": (h) => { const N = 9 * h.entier(11223, 98765), S = [...String(N)].reduce((a, c) => a + +c, 0); return { e: `Donner un diviseur de $${n(N)}$ autre que $1$ et lui-même.`, a: `$${[...String(N)].join(" + ")} = ${S}$, un multiple de $3$ et de $9$.<br>$${n(N)}$ est divisible par $${gras("3")}$ et par $${gras("9")}$.`, rep: ["3", "9"], juge: diviseur(N) }; },
  "17.7": (h) => { const a = h.entier(1, 3), c = a + h.entier(2, 5), b = h.entier(2, 12), d = h.entier(2, 12); return eq("Réduire", `${cx(a)} + ${b} - ${c}x + ${d}`, aff(a - c, b + d)); },
  "18.2": (h) => { const a = h.entier(2, 9); return calc(`(-${a})^2`, a * a, `= (-${a}) \\times (-${a})`); },
  "18.3": (h) => { const a = h.entier(2, 6), b = h.entier(2, 9), c = h.entier(2, 6), d = h.entier(2, 9); return { e: `Calculer :<br><br>$$+(+${a}x + ${b}) - (-${c}x + ${d})$$`, a: `$${a}x + ${b} + ${c}x - ${d} = ${gras(aff(a + c, b - d))}$`, rep: [net(aff(a + c, b - d))] }; },
  "18.4": (h) => { const a = h.entier(2, 7), b = h.sauf(-4, 6, a), S = 2 * (a + b); return a + b === 0 ? { e: "Périmètre d'un rectangle de longueur $x + 5$ et largeur $x - 2$ ?", a: `$2(x + 5) + 2(x - 2) = ${gras("4x + 6")}$`, rep: ["4x+6"] } : b === 0 ? { e: `Périmètre d'un rectangle de longueur $x + ${a}$ et largeur $x$ ?`, a: `$2(x + ${a}) + 2x = ${gras(aff(4, S))}$`, rep: [net(aff(4, S))] } : { e: `Périmètre d'un rectangle de longueur $x + ${Math.max(a, b)}$ et largeur $x ${s(Math.min(a, b))}$ ?`, a: `$2(x + ${Math.max(a, b)}) + 2(x ${s(Math.min(a, b))}) = ${gras(aff(4, S))}$`, rep: [net(aff(4, S))] }; },
  "18.8": (h) => { const a = h.entier(4, 12); return calc(`${a}^2`, a * a, `= ${a} \\times ${a}`); },
  "19.1": (h) => { const a = -h.entier(2, 6), b = h.sauf(-9, 9, 0); return eq("Développer", `${a}(x ${s(b)})`, aff(a, a * b)); },
  "19.2": (h) => { const [T, F] = h.parmi([[30, 16], [25, 15], [24, 10], [28, 12], [20, 8], [27, 12]] as const), R = frac(F, T); return { e: `Classe de $${T}$ élèves, $${T - F}$ garçons. Probabilité de tomber sur une fille ?`, a: `$${T} - ${T - F} = ${F}$ filles.<br>$P = ${fr(F, T)} = ${gras(R.tex)}$`, rep: [`${F}/${T}`, ...R.rep] }; },
  "19.3": (h) => { const [a, b, c] = [h.entier(2, 9), h.entier(2, 9), h.entier(2, 9)], [u, m] = h.parmi([["centièmes", 100], ["millièmes", 1000]] as const); return val(`Écrire : ${a} milliers, ${b} unités et ${c} ${u}.`, r(a * 1000 + b + c / m), `$${n(a * 1000)} + ${b} + ${n(c / m)}$`); },
  "19.4": (h) => { const [a, b, c] = [h.entier(2, 9), h.entier(2, 9), h.entier(2, 9)], m = h.parmi([10, 100, 1000]); return { e: `Écrire en écriture décimale :<br><br>$$${a} \\times 100 + ${b} \\times 1 + ${c} \\times ${fr(1, m)}$$`, a: `$${a * 100} + ${b} + ${n(c / m)} = ${gras(n(r(a * 100 + b + c / m)))}$`, rep: [brut(a * 100 + b + c / m)] }; },
  "19.5": (h) => tableau(h, "Dans le tableau de proportionnalité, trouver $a$.", 0, "a"),
  "19.7": (h) => { const b = h.entier(1, 4), x = -h.entier(2, 7); return val(`Calculer $(a - ${b}) \\times a$ pour $a = ${x}$.`, (x - b) * x, `$(${x} - ${b}) \\times (${x}) = (${x - b}) \\times (${x})$`); },
  "20.2": (h) => { const a = h.entier(2, 9), m = h.parmi([10, 100, 1000]), sg = h.vrai(); return { e: `Calculer $\\dfrac{-${a}}{${sg ? "-" : ""}${n(m)}}$.`, a: `${sg ? "Deux signes négatifs : le quotient est positif." : "Un seul signe négatif : le quotient est négatif."}<br>$${gras(n(((sg ? 1 : -1) * a) / m))}$`, rep: [brut(((sg ? 1 : -1) * a) / m), `${sg ? "" : "-"}${a}/${m}`] }; },
  "20.4": (h) => premiers(h, [24, 36, 40, 54, 60, 90, 100]),
  "20.6": (h) => { const a = h.entier(3, 10), b = h.sauf(3, 10, a); return calc(`\\sqrt{${a * a}} - \\sqrt{${b * b}}`, a - b, `= ${a} - ${b}`); },
  "20.9": (h) => { const a = h.entier(3, 12), k = h.entier(2, 5), c = h.sauf(-6, 6, 0); return eq("Développer et réduire", `${a} - ${k}(x ${s(c)})`, aff(-k, a - k * c), `$${a} ${s(-k)}x ${s(-k * c)}$<br>`); },
  "21.1": (h) => { const a = h.parmi([1, 2, 3, 4, 5, 10]); return calc(`(-${a})^3`, -(a ** 3), `= (-${a}) \\times (-${a}) \\times (-${a})`); },
  "21.3": (h) => partage(h, [[2, 6, 5], [1, 3, 4], [2, 3, 5], [3, 4, 1]], "stylos"),
  "21.5": (h) => moyenne(h, 5),
  "21.7": (h) => { const [b, k] = h.parmi([[20, 5], [25, 4], [50, 2], [10, 10], [5, 20]] as const), a = h.entier(1, b - 1); return { e: `Convertir $${fr(a, b)}$ en pourcentage.`, a: `$${fr(a, b)} = ${fr(a * k, 100)} = ${gras(`${a * k}\\,\\%`)}$`, rep: [String(a * k), `${a * k}%`] }; },
  "21.9": (h) => { const a = h.entier(11, 69) / 10, b = h.sauf(11, 69, Math.round(a * 10)) / 10; return calc(`-${n(a)} - (-${n(b)})`, r(b - a), `= -${n(a)} + ${n(b)}`); },
  "22.1": (h) => { const R = h.entier(4, 12), b = h.entier(1, 9); return { e: `Compléter :<br><br>$$\\sqrt{\\ldots + ${b}} = ${R}$$`, a: `$${R}^2 = ${R * R}$<br>$${R * R} - ${b} = ${gras(String(R * R - b))}$`, rep: [String(R * R - b)] }; },
  "22.3": (h) => unite(h, "cahiers", "cahier", [3.5, 2.5, 1.5, 4.5]),
  "22.8": (h) => { const t = h.parmi([30, 40, 60, 70]), b = h.entier(2, 9) * 100; return val(`Calculer $${t}\\,\\%$ de $${b}$.`, (b * t) / 100, `$10\\,\\%$ : $${b / 10}$<br>$${t / 10} \\times ${b / 10}$`); },
  "22.9": (h) => { const [a, b] = h.parmi([[3, 4], [2, 3], [2, 5], [4, 3], [3, 5]] as const), k = h.entier(2, 5); return eq("Factoriser", `${k * a}x^2 + ${k * b}x`, `${k}x(${a}x + ${b})`); },
  "23.1": (h) => { const b = h.sauf(-15, 15, 0), x = h.sauf(-9, 20, 0); return resoudre(`${aff(1, b)} = ${n(x + b)}`, n(x), `$x = ${n(x + b)} ${s(-b)}$<br>`, [String(x)]); },
  "23.3": (h) => { const a = h.entier(2, 9); return { e: `Calculer $-${a}^2$.`, a: `Le signe moins n'est pas dans la puissance.<br>$-(${a} \\times ${a}) = ${gras(String(-a * a))}$`, rep: [String(-a * a)] }; },
  "23.4": (h) => { const [a, b] = h.parmi([[3, 7], [3, 5], [7, 4], [6, 5], [3, 2], [7, 9], [9, 4]] as const); return resoudre(`${a}x = ${b}`, fr(b, a), `On divise les deux membres par $${a}$.<br>`, [`${b}/${a}`]); },
  "23.5": (h) => { const k = h.entier(2, 5), a = h.entier(2, 9), b = h.sauf(3, 12, a); return { e: "Dans le tableau de proportionnalité, trouver $a$.", a: `$${b * k} \\div ${k} = ${b}$, donc $a = ${a * k} \\div ${k} = ${gras(String(a))}$`, rep: [String(a)], f: `<table class="val-table"><tr><td>${b}</td><td>${b * k}</td></tr><tr><td style="color:var(--brique);font-weight:700">$a$</td><td>${a * k}</td></tr></table>` }; },
  "23.6": (h) => { const t = h.entier(3, 240); return { e: `Donner l'écriture décimale de $${t}\\,\\%$.`, a: `$${fr(t, 100)} = ${gras(n(t / 100))}$`, rep: [brut(t / 100)] }; },
  "23.7": (h) => { const c = h.entier(1, 8), x = h.sauf(-15, 20, 0); return resoudre(`${c + 1}x = ${aff(c, x)}`, n(x), `$${c + 1}x - ${cx(c)} = ${n(x)}$<br>`, [String(x)]); },
  "23.9": (h) => { const c = h.entier(2, 5), a = c + h.entier(1, 4), x = h.sauf(-6, 8, 0), b = h.sauf(-9, 9, 0), d = (a - c) * x + b; if (!d) return resoudre("4x + 2 = 2x + 6", "2", "$4x - 2x = 6 - 2$<br>$2x = 4$<br>", ["2"]); return resoudre(`${aff(a, b)} = ${aff(c, d)}`, n(x), `$${a}x - ${c}x = ${n(d)} ${s(-b)}$<br>${a - c > 1 ? `$${a - c}x = ${n(d - b)}$<br>$x = \\dfrac{${d - b}}{${a - c}}$<br>` : ""}`, [String(x)]); },
  "24.1": (h) => produit(h, 4),
  "24.5": (h) => { const a = -h.entier(2, 9), x = h.sauf(-9, 9, 0); return resoudre(`${a}x = ${a * x}`, n(x), `$x = \\dfrac{${a * x}}{${a}}$<br>`, [String(x)]); },
  "24.6": (h) => { const a = h.sauf(-9, 9, 0), b = h.entier(2, 6), c = -h.entier(2, 6); return calc(`${a} + ${b} \\times (${c})`, a + b * c, `= ${a} + (${b * c})`, "La multiplication est prioritaire."); },
  "24.7": (h) => valeur(h, true),
  "24.8": (h) => equation(h, true),
  "25.1": (h) => { const x = h.entier(1001, 9899) / 10000, v = Math.round(x * 10 + 1e-9) / 10; return { e: `Arrondir au dixième :<br><br>$$${n(x)}$$`, a: `On regarde le chiffre des centièmes : $${Math.floor(x * 100 + 1e-9) % 10}$.<br>$${gras(n(v))}$`, rep: [brut(v)] }; },
  "25.2": (h) => de(h, false, (q) => `On lance un dé à $6$ faces. $A$ : « obtenir ${q} ». Calculer $P(A)$.`),
  "25.3": (h) => de(h, true, (q) => `On lance un dé à $6$ faces. $A$ : « obtenir ${q} ». Calculer $P(\\overline{A})$ (évènement contraire).`),
  "25.4": (h) => { const P = h.parmi([100, 200, 300, 500]), t = h.parmi([10, 20]), b = (P * (100 - t)) / 100, f = r((b * (100 + t)) / 100); return val(`Un objet à $${P}$ € diminue de $${t}\\,\\%$, puis augmente de $${t}\\,\\%$. Prix final ?`, f, `$${P} - ${P - b} = ${b}$ €, puis $${b} + ${n(f - b)}$`, "€"); },
  "25.6": (h) => { const a = h.entier(2, 5), b = h.entier(2, 9), c = h.entier(2, 5), d = h.entier(2, 9); return { e: `Réduire :<br><br>$$-(-${a}x + ${b}) + (${c}x + ${d})$$`, a: `$${a}x - ${b} + ${c}x + ${d} = ${gras(aff(a + c, d - b))}$`, rep: [net(aff(a + c, d - b))] }; },
  "25.9": (h) => equation(h),
  "26.2": (h) => { const [A, B, C] = h.parmi([[60, 50, 20], [50, 40, 10], [70, 40, 30], [45, 35, 20], [55, 60, 25], [30, 50, 10]] as const), T = A + B - C, R = frac(T, 100); return { e: `Sur $100$ personnes : $${A}$ aiment le thé, $${B}$ le café, $${C}$ les deux. $P(\\text{thé ou café})$ ?`, a: `$${A} + ${B} - ${C} = ${T}$ personnes.<br>$P = ${fr(T, 100)} = ${gras(n(T / 100))}$`, rep: [`${T}/100`, ...R.rep] }; },
  "26.4": (h) => equation(h),
  "26.5": (h) => premiers(h, [42, 70, 30, 66, 105, 63, 110]),
  "26.7": (h) => { const k = h.entier(2, 4), a = k + h.entier(1, 4), b = h.entier(1, 9), c = h.entier(1, 5); return { e: `Développer et réduire : $${a}x + ${b} - ${k}(x + ${c})$.`, a: `$${a}x + ${b} - ${k}x - ${k * c} = ${gras(aff(a - k, b - k * c))}$`, rep: [net(aff(a - k, b - k * c))] }; },
  "26.8": (h) => depart(h, "Léa"),
  "26.9": temperature,
  "27.1": (h) => { const [t, d, mot] = h.parmi([[50, 2, "la moitié"], [25, 4, "un quart"], [10, 10, "un dixième"], [20, 5, "un cinquième"]] as const), b = d * 10 * h.entier(1, 6), q = b / d; return val(`Un objet passe de $${b}$ € à $${b + q}$ €. Pourcentage d'augmentation ?`, t, `Augmentation : $${b + q} - ${b} = ${q}$ €, c'est ${mot} de $${b}$ €.`, "%"); },
  "27.2": (h) => { const d = h.entier(5, 30); return val(`$${3 * d}$ km en $45$ min. Distance en $15$ min ?`, d, `$45 \\div 3 = 15$, donc $${3 * d} \\div 3$`, "km"); },
  "27.3": (h) => { const d = h.entier(5, 30); return val(`$${3 * d}$ km en $45$ min. Vitesse moyenne en km/h ?`, 4 * d, `$${d}$ km en $15$ min.<br>$${d} \\times 4$`, "km/h"); },
  "27.7": (h) => equation(h),
  "27.8": fraction2,
  "27.10": (h) => { const [a, b, k] = h.parmi([[7, 3, 2], [9, 2, 2], [5, 3, 2], [7, 2, 3], [3, 5, 4], [5, 4, 3]] as const), R = frac(a, b * k); return { e: `Calculer $${fr(a, b)} \\div ${k}$.`, a: `$${fr(a, b)} \\times ${fr(1, k)} = ${gras(R.tex)}$`, rep: R.rep }; },
  "28.1": (h) => { const c = h.entier(1, 3), a = c + h.entier(1, 4), b = h.entier(2, 5), d = h.entier(2, 5), f = h.sauf(-9, 9, 0); return eq("Réduire", `${a}x^2 + ${b}x - ${cx(c, "x^2")} + ${d}x ${s(f)}`, poly(a - c, b + d, f)); },
  "28.3": divise,
  "28.5": (h) => { const [a, b] = h.parmi([[3, 4], [2, 3], [1, 5], [5, 7], [3, 10], [2, 9]] as const); return { e: `Calculer $\\left(${fr(a, b)}\\right)^2$.`, a: `$${fr(a, b)} \\times ${fr(a, b)} = ${gras(fr(a * a, b * b))}$`, rep: [`${a * a}/${b * b}`] }; },
  "28.9": (h) => { const [a, b] = h.parmi([[4, 3], [2, 4], [3, 3], [5, 3], [2, 5], [10, 3]] as const); return calc(`${a}^${b}`, a ** b, `= ${Array(b).fill(a).join(" \\times ")}`); },
  "29.1": (h) => de(h, true, (q) => `On lance un dé à $6$ faces. $A$ : « tomber sur ${q} ». Calculer $P(\\overline{A})$.`),
  "29.4": (h) => { const d = h.parmi([3, 9]), c = h.parmi([1, 2, 4, 5, 7, 8]), v = Array.from({ length: 90 }, (_, i) => 1000 + 10 * i + c).find((x) => x % d === 0)!; return { e: `Donner un nombre entier à $4$ chiffres, divisible par $${d}$ et se terminant par $${c}$.`, a: `Par exemple $${gras(n(v))}$ : $${[...String(v)].join(" + ")} = ${[...String(v)].reduce((a, x) => a + +x, 0)}$, un multiple de $${d}$.`, rep: [String(v)], juge: (t) => /^[1-9]\d{3}$/.test(t) && Number(t) % d === 0 && t.endsWith(String(c)) }; },
  "29.5": (h) => { const a = h.entier(2, 9), b = h.entier(2, 9), sg = h.vrai(); return calc(`(-0{,}${a}) \\times ${sg ? `(-0{,}${b})` : `0{,}${b}`}`, r(((sg ? 1 : -1) * a * b) / 100), "", sg ? "Deux facteurs négatifs : le produit est positif." : "Un seul facteur négatif : le produit est négatif."); },
  "29.6": (h) => { const a = h.entier(2, 6), b = h.entier(2, 9); return { e: `Calculer l'aire d'un rectangle de longueur $x$ et de largeur $${a}x + ${b}$.`, a: `$x \\times (${a}x + ${b}) = ${gras(poly(a, b, 0))}$`, rep: [`${a}x^2+${b}x`, `x(${a}x+${b})`] }; },
  "29.7": (h) => { const [t, m, c] = h.parmi([["une demi-heure", 30, "60 \\div 2"], ["un quart d'heure", 15, "60 \\div 4"], ["trois quarts d'heure", 45, "3 \\times 15"], ["un tiers d'heure", 20, "60 \\div 3"], ["un dixième d'heure", 6, "60 \\div 10"]] as const); return { e: `Convertir : ${t} $= \\ldots$ min.`, a: `$${c} = ${gras(String(m))}$ min`, rep: [String(m)] }; },
  "29.8": (h) => { const a = h.entier(4, 12); return calc(`\\sqrt{${a * a}}`, a, "", `$${a} \\times ${a} = ${a * a}$`); },
  "30.1": (h) => premiers(h, [12, 20, 28, 44, 45]), "30.2": (h) => premiers(h, [18, 30, 42, 50, 75]),
  "30.5": (h) => { const [t, d, mot] = h.parmi([[25, 4, "un quart"], [50, 2, "la moitié"], [20, 5, "un cinquième"]] as const), b = 20 * h.entier(1, 9), q = b / d; return val(`Un article à $${b}$ € diminue de $${t}\\,\\%$. Nouveau prix ?`, b - q, `$${t}\\,\\%$, c'est ${mot} : $${q}$ €.<br>$${b} - ${q}$`, "€"); },
  "30.7": (h) => partage(h, [[5, 7, 1], [2, 1, 4], [3, 5, 2], [1, 6, 2]], "peluches"),
  "30.9": (h) => mediane(h, 4), "31.3": (h) => valeur(h, true), "31.5": (h) => mediane(h, 5),
  "31.7": (h) => { const m = mantisse(h), k = -h.entier(2, 5); return scientifique(`0{,}${"0".repeat(-k - 1)}${Math.round(m * 100)}`, m, k); },
  "32.4": (h) => { const m = mantisse(h), k = h.entier(3, 6); return scientifique(n(Math.round(m * 100) * 10 ** (k - 2)), m, k); },
  "32.7": (h) => { const m = mantisse(h), k = h.entier(3, 6); return scientifique(`${Math.round(m * 100)} \\times 10^{${k}}`, m, k + 2); },
  "32.9": (h) => { const [a, b, c] = [h.entier(12, 48) / 10, h.entier(2, 9), h.entier(2, 9)]; return calc(`${n(a)} \\times 10^2 - ${b} \\times 10 + ${c} \\times 10^{-1}`, r(a * 100 - b * 10 + c / 10), `= ${n(r(a * 100))} - ${b * 10} + ${n(c / 10)}`); },
};
export const VARIANTES = identifiants("4e", { ...COMMUNES, ...V });

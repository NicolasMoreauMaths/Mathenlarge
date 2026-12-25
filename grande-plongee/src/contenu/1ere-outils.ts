// Les figures de 1ère : tableaux de signes, nuages de points, arbres pondérés, diagrammes circulaires.
// Les cases à remplir, les repères et les tableaux de variations sont ceux de la 2nde : voir 2nde-outils.ts.
import { cases, tape } from "./2nde-outils.ts";
export * from "./2nde-outils.ts";

/** Les trois coefficients d'une fonction du second degré. */
export const coefficients = (a: number, b: number, c: number) => cases(["a", "b", "c"].map((l, i) => `<span class="bloc">$${l} =$ {${i}}</span>`).join(" "), [a, b, c].map(tape));
/** « À partir de » une valeur : le signe est écrit, il reste le nombre. */
export const depasse = (x: number) => cases("$x >$ {0}", [tape(x)]);
/** 1,05³ : un coefficient et son exposant. */
export const repete = (c: number, k: number) => cases('<span class="puissance">{0}<sup>{1}</sup></span>', [tape(c), String(k)], {}, `${tape(c)}^${k}`);

const BRIQUE = "#B0442F", ENCRE = "#2B2A28", TRAME = "#d8ccb0", BLEU = "#1f6d91", moins = (x: number | string): string => String(x).replace("-", "−").replace(".", ","), a1 = (x: number): string => String(+x.toFixed(1));
const svg = (l: number, h: number, dedans: string, plus = ""): string => `<svg viewBox="0 0 ${l} ${h}" xmlns="http://www.w3.org/2000/svg" ${plus}>${dedans}</svg>`;
const MATHS = 'style="font-family:KaTeX_Math,serif;font-style:italic;font-weight:400;font-size:19px"', NB = (s = 17, plus = "") => `style="font-family:KaTeX_Main,serif;font-weight:400;font-size:${s}px;${plus}"`, HALO = "paint-order:stroke;stroke:#FFFDF7;stroke-width:7px;stroke-linejoin:round";
const GRAD = 'style="font-size:16px"';
const texte = (x: number, y: number, t: string, plus: string, ancre = "middle"): string => `<text x="${a1(x)}" y="${a1(y)}" text-anchor="${ancre}" ${plus}>${t}</text>`;
/** Un tableau de signes. `zeros` : les valeurs qui annulent f, dans l'ordre ; `s` : un signe par intervalle. */
export function signes(zeros: (number | string)[], s: string): string {
  const G = 54, P = zeros.length > 1 ? 78 : 104, x = ["-∞", ...zeros, "+∞"], L = G + (x.length - 1) * P + 48, H1 = 32, H = 68, px = (i: number) => G + 24 + i * P, droit = '<tspan style="font-family:KaTeX_Main;font-style:normal">';
  return svg(L, H, `<path class="trait" d="M1 1H${L - 1}V${H - 1}H1zM1 ${H1}H${L - 1}M${G} 1V${H - 1}" stroke="${ENCRE}" stroke-width="1.6" fill="none"/>${zeros.map((_, i) => `<path class="trait" d="M${px(i + 1)} ${H1}V${H - 1}" stroke="${ENCRE}" stroke-width="1.2"/>`).join("")}${texte(G / 2, 22, "x", MATHS)}${texte(G / 2, 56, `f${droit}(</tspan>x${droit})</tspan>`, MATHS)}${x.map((t, i) => texte(px(i), 22, moins(t), NB())).join("")}${zeros.map((_, i) => texte(px(i + 1), 56, "0", NB(17, HALO))).join("")}${[...s].map((c, i) => texte(px(i) + P / 2, 58, moins(c), NB(23, `fill:${c === "+" ? BLEU : BRIQUE}`))).join("")}`, 'class="variations signes"');
}
/** Un nuage de points sur un quadrillage. `pas` : ce que vaut une graduation verticale. */
export function nuage(x: number[], y: number[], pas: number, haut = Math.ceil((Math.max(...y) + .01) / pas) * pas): string {
  const U = 44, V = 22, g = 42, m = 16, X = (v: number) => g + v * U, nb = haut / pas, Y = (v: number) => m + (nb - v / pas) * V + 8, L = X(Math.max(...x) + .8), H = Y(0) + 26; let d = "", t = "";
  for (let i = 1; i <= Math.max(...x); i++) { d += `M${X(i)} ${Y(haut)}V${Y(0)}`; t += texte(X(i), Y(0) + 21, String(i), GRAD); }
  for (let k = 1; k <= nb; k++) { d += `M${X(0)} ${Y(k * pas)}H${a1(L - 12)}`; t += texte(X(0) - 8, Y(k * pas) + 5.5, moins(+(k * pas).toFixed(2)), GRAD, "end"); }
  return svg(Math.round(L), Math.round(H), `<path class="trait" d="${d}" stroke="${TRAME}" stroke-width="1" fill="none"/><path d="M${X(0)} ${Y(0) + 5}V10M${X(0) - 5} ${Y(0)}H${a1(L - 10)}" stroke="${ENCRE}" stroke-width="1.8" fill="none"/><path d="M${a1(L - 3)} ${Y(0)}l-9 -4.5v9zM${X(0)} 3l-4.5 9h9z" fill="${ENCRE}"/>${t}${texte(X(0) - 8, Y(0) + 21, "0", GRAD, "end")}${texte(L - 8, Y(0) - 10, "x", MATHS)}${texte(X(0) + 14, 16, "y", MATHS)}${x.map((v, i) => `<circle cx="${X(v)}" cy="${a1(Y(y[i]!))}" r="5.5" fill="${BRIQUE}" stroke="#FFFDF7" stroke-width="1.5"/>`).join("")}`, 'class="nuage"');
}
/** Un arbre pondéré à deux niveaux. `p` : A, contraire de A, puis B et son contraire sachant A, puis sachant le contraire de A. « ? » est ce que l'on cherche, le vide ne montre rien. */
export function arbre(p: [string, string, string, string, string, string]): string {
  const N: [number, number][] = [[14, 100], [126, 52], [126, 148], [252, 24], [252, 80], [252, 120], [252, 176]], lien: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]], nom = ["", "A", "-A", "B", "-B", "B", "-B"];
  const br = lien.map(([a, b], i) => { const [xa, ya] = N[a]!, [xb, yb] = N[b]!, x1 = a ? xa + 17 : xa, k = xb - 16 - x1, y1 = a ? ya + (yb - ya) * .1 : ya, y2 = yb - (yb - ya) * .06, q = p[i]!; return `<path class="trait" d="M${x1} ${a1(y1)}L${x1 + k} ${a1(y2)}" stroke="${q === "?" ? BRIQUE : ENCRE}" stroke-width="${q === "?" ? 2.6 : 1.7}"/>${q ? `<rect class="trait" x="${a1(x1 + k * .5 - (q.length > 1 ? q.length * 5.5 : 9))}" y="${a1((y1 + y2) / 2 - 12)}" width="${q.length > 1 ? q.length * 11 : 18}" height="24" fill="#FFFDF7"/>` + texte(x1 + k * .5, (y1 + y2) / 2 + 7, moins(q), NB(q === "?" ? 26 : 21, `${HALO};fill:${q === "?" ? BRIQUE : ENCRE}`)) : ""}`; }).join("");
  return svg(272, 200, `${br}<circle cx="14" cy="100" r="3.5" fill="${ENCRE}"/>${N.slice(1).map(([x, y], i) => { const t = nom[i + 1]!, c = t.startsWith("-"); return texte(x, y + 7.5, t.replace("-", ""), MATHS.replace("19px", "23px")) + (c ? `<path class="trait" d="M${x - 7} ${y - 12}h16" stroke="${ENCRE}" stroke-width="1.4"/>` : ""); }).join("")}`, 'class="arbre"');
}
/** Un diagramme circulaire à deux parts. `part` : le pourcentage de la première. */
export function camembert(part: number, noms: [string, string], dits: [string, string]): string {
  const R = 78, cx = 90, cy = 90, a = (part / 100) * 2 * Math.PI, P = (t: number, r = R): [string, string] => [a1(cx + r * Math.sin(t)), a1(cy - r * Math.cos(t))], [x, y] = P(a), etiquette = (t: number, i: 0 | 1) => { const [u, v] = P(t, 43); return texte(Number(u), Number(v) - 3, noms[i], 'style="font-size:18px"') + texte(Number(u), Number(v) + 19, dits[i], NB(21)); };
  return svg(180, 180, `<circle class="trait" cx="${cx}" cy="${cy}" r="${R}" fill="#f6e4dc" stroke="${ENCRE}" stroke-width="1.6"/><path class="trait" d="M${cx} ${cy}V${cy - R}A${R} ${R} 0 ${part > 50 ? 1 : 0} 1 ${x} ${y}z" fill="#cfe6ee" stroke="${ENCRE}" stroke-width="1.6" stroke-linejoin="round"/>${etiquette(a / 2, 0)}${etiquette(Math.PI + a / 2, 1)}`, 'class="camembert"');
}

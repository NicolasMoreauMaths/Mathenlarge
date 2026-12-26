// Les façons de répondre et les figures de 2nde : elles servent aux questions de la page comme à leurs variantes.
// Aucun texte de question ici : voir 2nde-choix.ts et 2nde-variantes.ts.
import type { Modele } from "../moteur/forme.ts";

// ─── Les réponses à remplir ───
type Reponse = { rep: string[]; modele: Modele };
/** Un nombre comme l'élève le tape : 3.7 → « 3,7 ». */
export const tape = (x: number): string => String(+x.toFixed(8)).replace(".", ",");
export const cases = (html: string, juste: string[], plus: Partial<Modele> = {}, rep = juste.join(";")): Reponse => ({ rep: [rep], modele: { html, juste, ...plus } });
const bloc = (l: string[]) => l.map((x) => `<span class="bloc">${x}</span>`).join(" ");
/** 3³ : la base est écrite, il reste l'exposant. */
export const puissance = (base: number, ex: number): Reponse => cases(`<span class="puissance">$${base}$<sup>{0}</sup></span>`, [String(ex)], {}, `${base}^${ex}`);
/** 3,7 × 10⁻³ : le nombre et l'exposant. */
export const scientifique = (m: number, k: number): Reponse => cases('{0} $\\times$ <span class="puissance">$10$<sup>{1}</sup></span>', [tape(m), String(k)], {}, `${tape(m)}x10^${k}`);
/** 5√2 : ce qui sort de la racine, et ce qui y reste. */
export const racine = (a: number, b: number): Reponse => cases('{0}<span class="racine">{1}</span>', [String(a), String(b)], {}, `${a}√${b}`);
/** Un vecteur : ses deux coordonnées, l'une au-dessus de l'autre. */
export const colonne = (nom: string, x: number, y: number): Reponse => cases(`$${nom}$ <span class="colonne">{0}{1}</span>`, [tape(x), tape(y)]);
export const pente = (a: number, b: number): Reponse => cases(bloc(["$a =$ {0}", "$b =$ {1}"]), [tape(a), tape(b)]);
export const images = (x: number, fx: number, y: number, fy: number): Reponse => cases(bloc([`$f(${x}) =$ {0}`, `$f(${y}) =$ {1}`]), [tape(fx), tape(fy)]);
/** x = … ou x = … : l'ordre ne compte pas. */
export const deux = (a: number, b: number, mot = "ou"): Reponse => cases(`<span class="bloc">$x =$ {0}</span> <span class="milieu">${mot}</span> <span class="bloc">$x =$ {1}</span>`, [tape(a), tape(b)], { libre: true });
export const quartiles = (q1: number, q3: number): Reponse => cases(bloc(["$Q_1 =$ {0}", "$Q_3 =$ {1}"]), [tape(q1), tape(q3)]);
export const boiteAlire = (l: number[]): Reponse => cases(bloc(["min {0}", "$Q_1$ {1}", "Me {2}", "$Q_3$ {3}", "max {4}"]), l.map(tape));
export const extremum = (mot: "maximum" | "minimum", v: number, x: number): Reponse => cases(bloc([`${mot} : {0}`, "atteint en $x =$ {1}"]), [tape(v), tape(x)]);
export const division = (a: number, b: number): Reponse => cases(bloc([`<code>${a} // ${b}</code> $=$ {0}`, `<code>${a} % ${b}</code> $=$ {1}`]), [String(Math.floor(a / b)), String(a % b)]);
/** Un vecteur à écrire avec deux lettres, parmi celles de l'énoncé. */
export const vecteur = (nom: string, lettres: string): Reponse => cases('<span class="fleche">{0}{1}</span>', [...nom], { tuiles: [...lettres].sort() }, nom);
/** Des nombres à ranger. `ordre` : du plus petit au plus grand ; `melange` : l'ordre des étiquettes, celui de l'énoncé. */
export const ranger = (ordre: string[], melange: string[], tex: (x: string) => string): Reponse => cases(ordre.map((_, i) => `{${i}}`).join(" $<$ "), ordre, { tuiles: melange, dessin: Object.fromEntries(ordre.map((x) => [x, tex(x)])) }, ordre.join("<"));
export const cocher = (valeurs: number[], juste: number[], quoi: string, col = valeurs.length): Reponse => ({ rep: [juste.join(";")], modele: { coche: valeurs, juste: juste.map(String), quoi, col } });
/** x² = k : les solutions, au milieu des calculs que l'on fait trop vite. */
export const carres = (racineDeK: number): Reponse => { const k = racineDeK ** 2, v = [...new Set([racineDeK, 2 * racineDeK, k / 2, k].filter(Number.isInteger).flatMap((x) => [-x, x]))].sort((a, b) => a - b); return cocher(v, [-racineDeK, racineDeK], "la ou les solutions", v.length > 6 ? 4 : v.length); };
/** Les abscisses lues sur une courbe. */
export const lues = (min: number, max: number, juste: number[], quoi: string): Reponse => cocher(Array.from({ length: max - min + 1 }, (_, i) => min + i), juste, quoi, 4);

// ─── Les figures ───
const BRIQUE = "#B0442F", ENCRE = "#2B2A28", TRAME = "#d8ccb0", moins = (x: number | string): string => String(x).replace("-", "−").replace(".", ","), a1 = (x: number): string => String(+x.toFixed(1));
const texte = (x: number, y: number, t: string, plus = ""): string => `<text x="${a1(x)}" y="${a1(y)}" ${plus}>${t}</text>`;
const svg = (l: number, h: number, dedans: string, plus = ""): string => `<svg viewBox="0 0 ${l} ${h}" xmlns="http://www.w3.org/2000/svg" ${plus}>${dedans}</svg>`;
/** Le nom d'une courbe, C indice f, comme dans l'énoncé. */
const NOM_F = '<tspan style="font-family:KaTeX_Caligraphic;font-weight:400;font-size:19px">C</tspan><tspan dy="4" style="font-family:KaTeX_Math;font-style:italic;font-weight:400;font-size:13px">f</tspan>';
export interface Courbe { f(x: number): number; de: number; a: number; nom?: string; ou?: [number, number]; couleur?: string }
export interface Repere { x: [number, number]; y: [number, number]; courbes: Courbe[] }
/** Un repère quadrillé et ses courbes. Les graduations sont entières : tout se lit sur les croisements du quadrillage. */
export function repere(o: Repere): string {
  const U = 36, m = 12, [x0, x1] = o.x, [y0, y1] = o.y, X = (x: number) => m + (x - x0 + .35) * U, Y = (y: number) => m + (y1 - y + .35) * U, L = 2 * m + (x1 - x0 + .7) * U, H = 2 * m + (y1 - y0 + .7) * U; let g = "", t = "";
  for (let x = x0; x <= x1; x++) { g += `M${a1(X(x))} ${m}V${a1(H - m)}`; if (x) t += texte(X(x), Y(0) + 15, moins(x), 'text-anchor="middle"'); } for (let y = y0; y <= y1; y++) { g += `M${m} ${a1(Y(y))}H${a1(L - m)}`; if (y) t += texte(X(0) - 6, Y(y) + 4.5, moins(y), 'text-anchor="end"'); }
  const fx = L - 5, fy = 5, axes = `<path d="M${m - 4} ${a1(Y(0))}H${a1(fx - 4)}M${a1(X(0))} ${a1(H - m + 4)}V${fy + 4}" stroke="${ENCRE}" stroke-width="1.8" fill="none"/><path d="M${a1(fx)} ${a1(Y(0))}l-9 -4.5v9zM${a1(X(0))} ${fy}l-4.5 9h9z" fill="${ENCRE}"/>`;
  const trace = o.courbes.map((c) => { const N = 120, p: string[] = []; let coupe = true; for (let i = 0; i <= N; i++) { const x = c.de + ((c.a - c.de) * i) / N, y = c.f(x); if (y > y1 + .36 || y < y0 - .36) { coupe = true; continue; } p.push(`${coupe ? "M" : "L"}${a1(X(x))} ${a1(Y(y))}`); coupe = false; } return `<path class="trait" d="${p.join("")}" stroke="${c.couleur ?? BRIQUE}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }).join("");
  const noms = o.courbes.filter((c) => c.nom && c.ou).map((c) => texte(X(c.ou![0]), Y(c.ou![1]), c.nom === "f" ? NOM_F : c.nom!, `text-anchor="middle" style="fill:${c.couleur ?? BRIQUE};font-size:16px;paint-order:stroke;stroke:#FFFDF7;stroke-width:5px;stroke-linejoin:round"`)).join("");
  return svg(Math.round(L), Math.round(H), `<path d="${g}" stroke="${TRAME}" stroke-width="1" fill="none"/>${axes}${trace}<g style="paint-order:stroke;stroke:#FFFDF7;stroke-width:4px;stroke-linejoin:round">${t}${texte(X(0) - 6, Y(0) + 15, "0", 'text-anchor="end"')}</g>${noms}`);
}
const italique = 'style="font-family:KaTeX_Math,serif;font-style:italic;font-weight:400;font-size:19px"', nombre = (s = 17) => `style="font-family:KaTeX_Main,serif;font-weight:400;font-size:${s}px"`;
/** Un tableau de variations : les abscisses, puis les images (ou leur seul sens, quand `muet`). */
export function variations(x: string[], v: number[], muet = false, dit: string[] = v.map(moins)): string {
  const G = 54, P = x.length === 2 ? 170 : x.length === 3 ? 100 : 74, L = G + (x.length - 1) * P + 48, H1 = 32, H = muet ? 92 : 112, px = (i: number) => G + 24 + i * P, haut = (i: number) => (i ? v[i]! > v[i - 1]! : v[0]! > v[1]!), py = (i: number) => (haut(i) ? H1 + 21 : H - 11);
  const fl = v.slice(1).map((_, i) => { const e = muet ? 10 : 22, xa = px(i) + e, xb = px(i + 1) - e, ya = py(i) - 5, yb = py(i + 1) - 5, d = Math.hypot(xb - xa, yb - ya), ux = (xb - xa) / d, uy = (yb - ya) / d; return `<path class="trait" d="M${a1(xa)} ${a1(ya)}L${a1(xb - ux * 7)} ${a1(yb - uy * 7)}" stroke="${BRIQUE}" stroke-width="2.4" stroke-linecap="round"/><path d="M${a1(xb)} ${a1(yb)}L${a1(xb - ux * 11 - uy * 5)} ${a1(yb - uy * 11 + ux * 5)}L${a1(xb - ux * 11 + uy * 5)} ${a1(yb - uy * 11 - ux * 5)}z" fill="${BRIQUE}"/>`; }).join("");
  return svg(L, H, `<path class="trait" d="M1 1H${L - 1}V${H - 1}H1zM1 ${H1}H${L - 1}M${G} 1V${H - 1}" stroke="${ENCRE}" stroke-width="1.6" fill="none"/>${texte(G / 2, 22, "x", `text-anchor="middle" ${italique}`)}${texte(G / 2, (H + H1) / 2 + 6, 'f<tspan style="font-family:KaTeX_Main;font-style:normal">(</tspan>x<tspan style="font-family:KaTeX_Main;font-style:normal">)</tspan>', `text-anchor="middle" ${italique}`)}${x.map((t, i) => texte(px(i), 22, moins(t), `text-anchor="middle" ${nombre()}`)).join("")}${muet ? "" : dit.map((t, i) => (t ? texte(px(i), py(i) + 1, t, `text-anchor="middle" ${nombre()}`) : "")).join("")}${fl}`, 'class="variations"');
}
/** Une fonction qui passe par ces points et change de sens seulement à ceux du milieu. */
export const lisse = (x: number[], y: number[]) => (t: number): number => {
  let i = 0; while (i < x.length - 2 && t > x[i + 1]!) i++; const u = Math.min(1, Math.max(0, (t - x[i]!) / (x[i + 1]! - x[i]!))), d = y[i + 1]! - y[i]!;
  return i === 0 && x.length > 2 ? y[1]! - d * (1 - u) ** 1.8 : i === x.length - 2 && x.length > 2 ? y[i]! + d * u ** 1.8 : y[i]! + d * u * u * (3 - 2 * u);
};
/** Où écrire le nom d'une courbe : à côté du point d'abscisse x, au-dessus (1) ou au-dessous (-1), sans la toucher. */
export const aCote = (f: (x: number) => number, x: number, sens: number, d = .62): [number, number] => { const p = (f(x + .02) - f(x - .02)) / .04, n = Math.hypot(p, 1); return [x - (sens * d * p) / n, f(x) + (sens * d) / n]; };
/** Une droite graduée et un intervalle dessiné dessus. Rond plein : la borne est comprise. */
export function dessinIntervalle(a: number, b: number, plein: [boolean, boolean]): string {
  const xa = 62, xb = 158, y = 22, rond = (x: number, p: boolean) => `<circle cx="${x}" cy="${y}" r="7" fill="${p ? BRIQUE : "#FFFDF7"}" stroke="${BRIQUE}" stroke-width="3"/>`;
  return svg(220, 54, `<path d="M8 ${y}H208" stroke="${ENCRE}" stroke-width="1.8"/><path d="M214 ${y}l-10 -5v10z" fill="${ENCRE}"/><path d="M${xa} ${y}H${xb}" stroke="${BRIQUE}" stroke-width="5"/>${rond(xa, plein[0])}${rond(xb, plein[1])}${texte(xa, 49, moins(a), `text-anchor="middle" ${nombre(18)}`)}${texte(xb, 49, moins(b), `text-anchor="middle" ${nombre(18)}`)}`, 'class="intervalle"');
}
/** Une boîte à moustaches sur un axe gradué de un en un. `l` : min, Q1, médiane, Q3, max. */
export function boite(l: number[], max: number): string {
  const U = 11, X = (x: number) => 14 + x * U, y = 40, H = 104, base = 76, [mi, q1, me, q3, ma] = l.map(X) as [number, number, number, number, number]; let g = "", t = "";
  for (let x = 0; x <= max; x++) { g += `M${X(x)} ${base}v${x % 5 ? 5 : 10}`; if (x % 5 === 0) t += texte(X(x), base + 25, String(x), 'text-anchor="middle"'); }
  return svg(28 + max * U, H, `<path d="${[mi, q1, me, q3, ma].map((x, i) => `M${x} ${i % 4 ? y + 18 : y + 9}V${base}`).join("")}" stroke="${BRIQUE}" stroke-width="1.2" stroke-dasharray="3 3" fill="none" opacity=".75"/><path class="trait" d="M${X(0) - 8} ${base}H${X(max) + 8}${g}" stroke="${ENCRE}" stroke-width="1.5" fill="none"/>${t}<g stroke="${BRIQUE}" stroke-width="2.8" fill="none"><path class="trait" d="M${mi} ${y}H${q1}M${q3} ${y}H${ma}M${mi} ${y - 9}v18M${ma} ${y - 9}v18"/><rect x="${q1}" y="${y - 18}" width="${q3 - q1}" height="36" rx="2" fill="#f6e4dc"/><path d="M${me} ${y - 18}v36"/></g>`);
}
/** Un tableau d'effectifs, avec ses totaux. */
export const effectifs = (cols: [string, string], lignes: [string, string], v: [[number, number], [number, number]]): string => { const T = (a: number, b: number, c: number) => `<td>${a}</td><td>${b}</td><td>${c}</td>`, [[a, b], [c, d]] = v; return `<table class="val-table"><tr><th></th><th>${cols[0]}</th><th>${cols[1]}</th><th>Total</th></tr><tr><th>${lignes[0]}</th>${T(a, b, a + b)}</tr><tr><th>${lignes[1]}</th>${T(c, d, c + d)}</tr><tr><th>Total</th>${T(a + c, b + d, a + b + c + d)}</tr></table>`; };
/** Un programme Python : les mots du langage et les textes sont en couleur. */
export const python = (lignes: string[]): string => `<pre class="python"><code>${lignes.map((l) => l.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"[^"]*"|\b(?:for|in|if|else|while|print|range)\b/g, (m) => (m[0] === '"' ? `<i>${m}</i>` : `<b>${m}</b>`))).join("\n")}</code></pre>`;
/** Les trois courbes de référence, nommées (a), (b) et (c) dans l'ordre donné. */
export const REFERENCE = { carre: ["x^2", "x²"], racine: ["\\sqrt{x}", "√x"], inverse: ["\\dfrac{1}{x}", "1/x"] } as const;
export type Ref = keyof typeof REFERENCE;
const REF: Record<Ref, Omit<Courbe, "nom" | "couleur">> = { carre: { f: (x) => x * x, de: 0, a: 2.1, ou: [2.35, 4.1] }, racine: { f: Math.sqrt, de: 0, a: 5.3, ou: [4.95, 2.6] }, inverse: { f: (x) => 1 / x, de: .2, a: 5.3, ou: [4.95, .5] } };
export const reference = (l: Ref[]): string => repere({ x: [0, 5], y: [0, 4], courbes: l.map((r, i) => ({ ...REF[r], nom: `(${"abc"[i]})`, couleur: [BRIQUE, "#1f6d91", "#2b7d4f"][i]! })) });
export const associer = (l: Ref[]): Reponse => { const id = (r: Ref) => REFERENCE[r][1]; return cases(bloc(["(a) {0}", "(b) {1}", "(c) {2}"]), l.map(id), { tuiles: (["carre", "inverse", "racine"] as Ref[]).map(id), dessin: Object.fromEntries((Object.keys(REFERENCE) as Ref[]).map((r) => [id(r), REFERENCE[r][0]])) }, l.map(id).join(" ; ")); };

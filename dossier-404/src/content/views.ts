// Ce que l'on peut lire sur une preuve : le validateur s'assure que chaque donnée chiffrée y figure vraiment.
import type { InspectView, MathValue } from "../schemas/evidence.ts";
import { french } from "./expression.ts";

/** Tous les textes affichés sur la vue */
export function visibleTexts(v: InspectView): string[] {
  const out = [v.title, v.footnote ?? ""];
  if (v.type === "table") out.push(...v.headers, ...v.rows.flat());
  if (v.type === "ticket") for (const l of [...v.lines, ...(v.total ? [v.total] : [])]) out.push(l.label, l.value);
  if (v.type === "note") out.push(...v.paragraphs);
  if (v.type === "graph") out.push(v.x_axis.label, v.y_axis.label, ...v.series.map((s) => s.label));
  if (v.type === "figure") out.push(...Object.values(v.points).map((p) => p.label ?? ""), ...v.segments.map((s) => s.label ?? ""), ...v.angles.map((a) => a.label ?? ""));
  return out;
}
/** Le texte contient-il ce nombre ou cette valeur, sans être un morceau d'un nombre plus grand ? */
export function mentions(text: string, what: string): boolean {
  const e = what.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\d,−]|\\d )${e}(?!\\d|,\\d| \\d{3}(?!\\d))`).test(text);
}
const EXP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
/** Le nombre que l'on comprend en lisant « 20 h 50 », « −13 °C », « 2,10 m », « 10⁴ »… */
export function readNumber(text: string): number | null {
  let m = /^(\d{1,2}) h (\d{2})(?: min (\d{2}) s)?$/.exec(text);
  if (m) return Number(m[1]) * 60 + Number(m[2]) + Number(m[3] ?? 0) / 60;
  m = /^10([⁰¹²³⁴-⁹⁻]+)/.exec(text);
  if (m) return 10 ** Number([...m[1]!].map((c) => EXP[c]).join(""));
  m = /^1\/(\d[\d ]*)/.exec(text);
  if (m) return 1 / Number(m[1]!.replace(/ /g, ""));
  m = /^(−?)(\d{1,3}(?: \d{3})+|\d+)(?:,(\d+))?/.exec(text);
  return m ? (m[1] ? -1 : 1) * Number(m[2]!.replace(/ /g, "") + (m[3] ? "." + m[3] : "")) : null;
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** Les égalités et les durées écrites dans une explication : « 60 + 45 = 105 », « de 20 h 50 à 21 h, il y a 10 min » */
export function sumProblems(text: string): string[] {
  const out: string[] = [], n = "\\(?−?\\d{1,3}(?: \\d{3})+\\)?(?!\\d)|\\(?−?\\d+(?:,\\d+)?\\)?", read = (s: string) => readNumber(s.replace(/[()]/g, ""))!;
  for (const [all] of text.matchAll(new RegExp(`(?<![\\d,=+−×÷(/] ?|\\p{L})(?:${n})(?: [+−×÷=] (?:${n})(?![\\d⁰¹²³⁴-⁹(/\\p{L}]))+`, "gu"))) {
    const sides = all.split(" = ").map((side) => {
      const t = side.split(/ ([+−×÷]) /), v = [read(t[0]!)];
      for (let i = 1; i < t.length; i += 2) { const x = read(t[i + 1]!); if (t[i] === "×") v.push(v.pop()! * x); else if (t[i] === "÷") v.push(v.pop()! / x); else v.push(t[i] === "+" ? x : -x); }
      return v.reduce((a, b) => a + b, 0);
    });
    if (sides.some((s) => !near(s, sides[0]!))) out.push(`« ${all} » est faux`);
  }
  for (const [all, from, to, length] of text.matchAll(/de (\d+ h(?: \d{2})?) à (\d+ h(?: \d{2})?)(?:, il y a| :) (\d+) min/gi)) {
    const time = (s: string) => readNumber(/ h$/.test(s) ? s + " 00" : s)!;
    if (time(to!) - time(from!) !== Number(length)) out.push(`« ${all} » est faux`);
  }
  return out;
}

/** La valeur de la courbe en x (points reliés par des segments) */
function curveAt(points: [number, number][], x: number): number | null {
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!, [x1, y1] = points[i]!;
    if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return null;
}
/** Ce qui ne va pas entre une donnée et la vue, ou null */
export function valueProblem(v: MathValue, view: InspectView): string | null {
  const texts = visibleTexts(view);
  if (Array.isArray(v.value)) {
    const cells = texts.map((t) => readNumber(t)).filter((n) => n != null);
    for (const n of v.value) { const i = cells.findIndex((c) => near(c, n)); if (i < 0) return `${french(n)} n'est pas lisible sur la preuve`; cells.splice(i, 1); }
    return null;
  }
  if (v.graph) {
    const { series, x, y } = v.graph;
    if (view.type !== "graph") return "« graph » demande une vue de type graph";
    const s = view.series.find((l) => l.id === series);
    if (!s) return `courbe « ${series} » introuvable`;
    const at = curveAt(s.points, x);
    if (at == null || !near(at, y)) return `le point (${x} ; ${y}) n'est pas sur la courbe`;
    if (!near(v.value, x) && !near(v.value, y)) return `la valeur ${v.value} n'est aucune des coordonnées du point`;
    const onGrid = (n: number, a: { min: number; step: number }) => { const k = ((n - a.min) / a.step) * 2; return near(k, Math.round(k)); };
    if (!onGrid(x, view.x_axis) || !onGrid(y, view.y_axis)) return `le point (${x} ; ${y}) ne tombe pas sur une graduation ou une demi-graduation : lecture impossible`;
    return null;
  }
  const read = readNumber(v.display!);
  if (!texts.some((t) => mentions(t, v.display!))) return `« ${v.display} » n'est pas écrit sur la preuve`;
  if (read == null || !near(read, v.value)) return `« ${v.display} » ne vaut pas ${v.value}`;
  return null;
}

/** Une figure doit être dessinée à l'échelle, sinon elle trompe l'élève */
export function figureProblems(v: InspectView): string[] {
  if (v.type === "table") return v.rows.some((r) => r.length !== v.headers.length) ? ["une ligne du tableau n'a pas autant de cases que l'en-tête"] : [];
  if (v.type === "graph") {
    const out: string[] = [];
    for (const s of v.series) s.points.forEach(([x, y], i) => {
      if (x < v.x_axis.min || x > v.x_axis.max || y < v.y_axis.min || y > v.y_axis.max) out.push(`le point (${x} ; ${y}) sort du repère`);
      if (i && x <= s.points[i - 1]![0]) out.push(`courbe « ${s.id} » : les abscisses doivent augmenter`);
    });
    return out;
  }
  if (v.type !== "figure") return [];
  const out: string[] = [];
  const at = (n: string) => { const p = v.points[n]; if (!p) out.push(`point ${n} introuvable`); return p?.at ?? ([0, 0] as [number, number]); };
  let scale = 0;
  for (const s of v.segments) {
    const [ax, ay] = at(s.from), [bx, by] = at(s.to), drawn = Math.hypot(ax - bx, ay - by);
    if (!drawn) out.push(`segment ${s.from}${s.to} de longueur nulle`);
    if (s.length && drawn) { const k = s.length / drawn; scale ||= k; if (Math.abs(k / scale - 1) > 0.01) out.push(`${s.from}${s.to} n'est pas à la même échelle que le reste de la figure`); }
    if (s.length && !(s.label && near(readNumber(s.label) ?? NaN, s.length))) out.push(`${s.from}${s.to} : l'étiquette ne correspond pas à la longueur ${s.length}`);
  }
  for (const a of v.angles) {
    const o = at(a.at), dir = (n: string) => { const p = at(n); return Math.atan2(p[1] - o[1], p[0] - o[0]); };
    let d = Math.abs(((dir(a.from) - dir(a.to)) * 180) / Math.PI);
    if (d > 180) d = 360 - d;
    if (Math.abs(d - a.degrees) > 0.6) out.push(`angle en ${a.at} : annoncé ${a.degrees}°, dessiné ${d.toFixed(1)}°`);
    if (a.label ? !near(readNumber(a.label) ?? a.degrees, a.degrees) : a.degrees !== 90) out.push(`angle en ${a.at} : étiquette absente ou fausse`);
  }
  return out;
}

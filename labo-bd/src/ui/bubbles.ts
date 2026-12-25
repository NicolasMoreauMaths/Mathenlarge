// Bulles, cartouches et onomatopées, dessinés à la taille exacte de leur texte.
import type { Bubble } from "../schemas/index.ts";
import { h, svg } from "./dom.ts";

export type BubbleKind = Bubble["kind"];
const LINE: Record<BubbleKind, { fill: string; dash?: string }> = { speech: { fill: "#fff" }, thought: { fill: "#fff" }, shout: { fill: "#FFF3B0" }, whisper: { fill: "#fff", dash: "7 6" }, radio: { fill: "#DDF6FF" }, caption: { fill: "#FFE28A" } };

const rounded = (x: number, y: number, w: number, k: number, r: number) => `M${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + k - r}Q${x + w},${y + k} ${x + w - r},${y + k}H${x + r}Q${x},${y + k} ${x},${y + k - r}V${y + r}Q${x},${y} ${x + r},${y}Z`;
function body(kind: BubbleKind, w: number, k: number): string {
  if (kind === "caption") return `M1,3L${w - 2},0L${w},${k - 2}L3,${k}Z`;
  if (kind === "shout") { const n = Math.max(14, Math.round((w + k) / 26)), out: string[] = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.max(Math.abs(c) ** 5 + Math.abs(s) ** 5, 0.2) ** 0.2, e = i % 2 ? 0 : 9 + (i % 4) * 2; out.push(`${w / 2 + c * (w / 2 * q + e)},${k / 2 + s * (k / 2 * q + e)}`); } return `M${out.join("L")}Z`; }
  if (kind === "thought") { const nx = Math.max(3, Math.round(w / 46)), ny = Math.max(2, Math.round(k / 40)), dx = w / nx, dy = k / ny; let d = "M0,0"; for (let i = 0; i < nx; i++) d += `a${dx / 2},${dx / 3.4} 0 0 1 ${dx},0`; for (let i = 0; i < ny; i++) d += `a${dy / 3},${dy / 2} 0 0 1 0,${dy}`; for (let i = 0; i < nx; i++) d += `a${dx / 2},${dx / 3.4} 0 0 1 ${-dx},0`; for (let i = 0; i < ny; i++) d += `a${dy / 3},${dy / 2} 0 0 1 0,${-dy}`; return `${d}Z`; }
  return rounded(0, 0, w, k, Math.min(26, k / 2.1));
}
/** La queue part du bord le plus proche et vise la bouche, sans la toucher. */
function tail(kind: BubbleKind, w: number, k: number, tx: number, ty: number): string[] {
  if (kind === "caption") return [];
  const up = ty < k / 2, by = up ? 5 : k - 5, bx = Math.min(w - 26, Math.max(26, tx * 0.65 + w * 0.175)), half = Math.min(11, w / 8);
  if (kind === "thought") return [0.35, 0.65, 0.92].map((q, i) => { const r = 8 - i * 2.2, x = bx + (tx - bx) * q, y = by + (ty - by) * q; return `M${x - r},${y}a${r},${r * 0.8} 0 1 0 ${r * 2},0a${r},${r * 0.8} 0 1 0 ${-r * 2},0`; });
  if (kind === "radio") { const mx = (bx + tx) / 2, my = (by + ty) / 2; return [`M${bx - half},${by}L${mx + 7},${my - 3}L${mx - 6},${my - 1}L${tx},${ty}L${mx + 14},${my + 2}L${mx + 2},${my}L${bx + half},${by}Z`]; }
  return [`M${bx - half},${by}Q${(bx + tx) / 2 - half * 0.4},${(by + ty) / 2} ${tx},${ty}Q${(bx + tx) / 2 + half * 0.9},${(by + ty) / 2} ${bx + half},${by}Z`];
}
export function bubble(kind: BubbleKind, text: string): HTMLElement { return h("div", { class: `bulle k-${kind}` }, h("p", null, text)); }
/** Les tracés d'une bulle de cette taille : le corps, puis la queue. */
export const bubbleShape = (kind: BubbleKind, w: number, k: number, target: { x: number; y: number } | null): { fill: string; dash?: string; paths: string[] } => ({ ...LINE[kind], paths: [body(kind, w, k), ...(target ? tail(kind, w, k, target.x, target.y) : [])] });
/** Trace le contour d'une bulle déjà mesurée. `target` : la bouche, dans le repère de la bulle. */
export function drawBubble(el: HTMLElement, target: { x: number; y: number } | null): void {
  el.querySelector("svg")?.remove();
  const kind = [...el.classList].find((c) => c.startsWith("k-"))!.slice(2) as BubbleKind, w = el.offsetWidth, k = el.offsetHeight, look = bubbleShape(kind, w, k, target);
  const all = look.paths, stroke = { fill: look.fill, stroke: "#17121f", "stroke-linejoin": "round", "stroke-width": 6 };
  el.prepend(svg("svg", { width: w, height: k, viewBox: `0 0 ${w} ${k}`, "aria-hidden": "true" }, ...all.map((d) => svg("path", { ...stroke, d, "stroke-dasharray": look.dash })), ...all.map((d) => svg("path", { fill: look.fill, d }))));
}

/** Encre du mot, éclat du fond, éclat du milieu, liseré. */
const POW: Record<string, [string, string, string, string]> = { splash: ["#FFE14D", "#F2542D", "#E5337A", "#fff"], eclair: ["#FFFFFF", "#FFC928", "#2F8FEF", "#fff"], metal: ["#FFFFFF", "#FF8A2B", "#5B2FA8", "#FFE14D"], souffle: ["#34B9F2", "#BFEFFF", "#FFFFFF", "#fff"], craquement: ["#FFE14D", "#17121f", "#E23B2E", "#FFC928"] };
const dice = (seed: number) => () => ((seed = (seed * 16807 + 11) % 2147483647) % 1000) / 1000;
/** Éclat à pointes inégales, centré, dans un cadre de 160 sur 100. */
function burst(n: number, inner: number, r: () => number, reach = 1): string { const out: string[] = [], turn = r(); for (let i = 0; i < n * 2; i++) { const a = ((i + turn) / (n * 2)) * Math.PI * 2, q = i % 2 ? inner + r() * 0.06 : (0.78 + r() * 0.32) * reach; out.push(`${(80 + Math.cos(a) * 76 * q).toFixed(1)},${(50 + Math.sin(a) * 47 * q).toFixed(1)}`); } return out.join(" "); }
/** Éclat électrique : des dents de scie qui zigzaguent. */
function jagged(r: () => number, k: number): string { const out: string[] = [], n = 9; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 0.34) / n) * Math.PI * 2, c = ((i + 0.52) / n) * Math.PI * 2, d = ((i + 0.72) / n) * Math.PI * 2, at = (t: number, q: number) => out.push(`${(80 + Math.cos(t) * 76 * q * k).toFixed(1)},${(50 + Math.sin(t) * 47 * q * k).toFixed(1)}`); at(a, 0.98 + r() * 0.16); at(b, 0.7); at(c, 0.86); at(d, 0.62); } return out.join(" "); }
function cloud(r: () => number, k: number): string { const n = 11, pts = [...Array(n)].map((_, i) => { const a = (i / n) * Math.PI * 2 + 0.2, q = (0.7 + r() * 0.13) * k; return [80 + Math.cos(a) * 80 * q, 50 + Math.sin(a) * 46 * q] as const; }); return `M${pts[0]!.map((v) => v.toFixed(1)).join(",")}` + pts.map((p, i) => { const q = pts[(i + 1) % n]!, d = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.56; return `A${d.toFixed(1)},${d.toFixed(1)} 0 0 1 ${q[0].toFixed(1)},${q[1].toFixed(1)}`; }).join("") + "Z"; }
export const star = (x: number, y: number, s: number, turn = 0): string => [...Array(10)].map((_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + turn, q = i % 2 ? s * 0.45 : s; return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`; }).join(" ");
/** Onomatopée : un éclat à sa façon, des lettres qui dansent, des étoiles ou des gouttes qui s'échappent. */
export function pow(text: string, style = "splash", seed = 1): HTMLElement {
  const [ink, back, mid, rim] = POW[style] ?? POW.splash!, r = dice(seed * 977 + text.length * 31 + 7), id = `pt-${style}`, ink2 = { stroke: "#17121f", "stroke-width": 2.6, "stroke-linejoin": "round" }, poly = (points: string, a: object) => svg("polygon", { points, ...a }), path = (d: string, a: object) => svg("path", { d, ...a });
  const dots = svg("pattern", { id, width: 5, height: 5, patternUnits: "userSpaceOnUse", patternTransform: "rotate(30)" }, svg("circle", { cx: 2.5, cy: 2.5, r: 1.25, fill: style === "souffle" ? "#7fd3f2" : "#ffffff", opacity: 0.55 })), parts: SVGElement[] = [svg("defs", {}, dots)];
  if (style === "souffle") { const d = cloud(r, 1.12); parts.push(path("M8,30L-14,24M4,50L-22,50M8,70L-14,77", { ...ink2, "stroke-width": 3.2, "stroke-linecap": "round", fill: "none" }), path(d, { fill: "#17121f", transform: "translate(3 4)" }), path(d, { fill: back, ...ink2 }), path(d, { fill: `url(#${id})` }), path(cloud(r, 0.9), { fill: mid })); }
  else { const a = style === "eclair" ? jagged(r, 1.12) : burst(style === "metal" ? 12 : 16, style === "craquement" ? 0.52 : 0.66, r, 1.12), b = style === "eclair" ? jagged(r, 0.86) : burst(style === "metal" ? 12 : 14, 0.62, r, 0.86); parts.push(poly(a, { fill: "#17121f", transform: "translate(3 4)" }), poly(a, { fill: back, ...ink2 }), poly(a, { fill: `url(#${id})` }), poly(b, { fill: mid, stroke: rim, "stroke-width": 2, "stroke-linejoin": "round" })); }
  for (let i = 0; i < 4; i++) { const a = (i / 4 + 0.1 + r() * 0.14) * Math.PI * 2, x = 80 + Math.cos(a) * 88, y = 50 + Math.sin(a) * 56, s = 4 + r() * 5; parts.push(style === "souffle" ? svg("circle", { cx: x, cy: y, r: s * 0.6, fill: "#fff", ...ink2, "stroke-width": 2 }) : i % 2 ? poly(star(x, y, s, r()), { fill: i % 4 === 1 ? "#FFE14D" : "#FF5F94", ...ink2, "stroke-width": 1.8 }) : svg("circle", { cx: x, cy: y, r: s * 0.34, fill: back, ...ink2, "stroke-width": 1.8 })); }
  // Les lettres montent, descendent et grossissent comme si on les criait.
  const spec = [...text].map((c, i, all) => ({ c, style: { "--r": `${((r() - 0.5) * 20).toFixed(1)}deg`, "--y": `${((r() - 0.5) * 0.2 - Math.sin((i / Math.max(1, all.length - 1)) * Math.PI) * 0.06).toFixed(2)}em`, "--g": (0.92 + Math.sin((i / Math.max(1, all.length - 1)) * Math.PI) * 0.24 + r() * 0.1).toFixed(2), "--i": i } })), letters = () => spec.map((x) => (x.c === " " ? h("i", { class: "blanc" }) : h("i", { style: x.style }, x.c)));
  return h("div", { class: `pow pow-${style}`, style: { "--mot": ink, "--n": Math.max(4, text.length) }, "aria-hidden": "true" }, svg("svg", { viewBox: "0 0 160 100" }, ...parts), text ? [h("b", { class: "contour" }, letters()), h("b", null, letters())] : null);
}

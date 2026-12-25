// Les effets de BD : éclats, nuages, ondes de choc, lignes de vitesse, images fantômes. Rien ici ne change le jeu ; « animations réduites » les coupe.
import { pow, star } from "./bubbles.ts";
import { h, svg } from "./dom.ts";
import type { Trail } from "../schemas/index.ts";

type TrailShape = Trail["shape"];

const calm = () => document.documentElement.classList.contains("calme");
const put = (host: HTMLElement, el: HTMLElement, x: number, y: number, ms: number): void => { el.style.left = `${x}px`; el.style.top = `${y}px`; el.setAttribute("aria-hidden", "true"); host.append(el); setTimeout(() => el.remove(), ms); };
const INKS = ["#ffc928", "#ff5f94", "#4fb8f5", "#7ed348", "#ff7f3f", "#fff"];
let turn = 0;
/** Petit éclat vide : quelque chose vient de claquer ici. */
export function spark(host: HTMLElement, x: number, y: number, size = 90, style = "splash"): void { if (calm()) return; const el = pow("", style, ++turn); el.classList.add("fx-eclat"); el.style.setProperty("--l", `${size}px`); put(host, el, x, y, 420); }
/** Nuage de poussière. */
export function puff(host: HTMLElement, x: number, y: number, size = 40, dx = 0): void {
  if (calm()) return; const el = h("div", { class: "fx-nuage", style: { "--t": `${size}px`, "--dx": `${dx}px` } }, svg("svg", { viewBox: "0 0 60 40" }, svg("path", { d: "M12,34a10,10 0 0 1 0,-19a12,11 0 0 1 20,-7a11,10 0 0 1 17,8a9,9 0 0 1 -1,18Z", fill: "#fff", stroke: "#17121f", "stroke-width": 3, "stroke-linejoin": "round" }), svg("path", { d: "M20,20a6,5 0 0 1 9,-2M36,17a5,5 0 0 1 6,4", fill: "none", stroke: "#17121f", "stroke-width": 2.2, "stroke-linecap": "round" }))); put(host, el, x, y, 620);
}
/** Ce qui s'envole derrière un héros équipé d'un sillage. */
const SHAPE: Record<TrailShape, () => SVGElement> = {
  etoile: () => svg("polygon", { points: star(20, 20, 17) }), carre: () => svg("rect", { x: 6, y: 6, width: 28, height: 28 }), papier: () => svg("polygon", { points: "5,12 34,5 36,24 8,33" }),
  goutte: () => svg("path", { d: "M20,3C25,14 34,18 34,27A14,11 0 0 1 6,27C6,18 15,14 20,3Z" }), eclair: () => svg("polygon", { points: "22,1 7,22 18,22 13,39 33,15 22,15 28,1" }),
  flocon: () => svg("path", { d: "M20,2V38M4,11L36,29M36,11L4,29M14,5L20,11L26,5M14,35L20,29L26,35", "stroke-linecap": "round" }),
};
export function shard(t: Trail, color: string): SVGElement {
  const el = SHAPE[t.shape](), lines = t.shape === "flocon", set = (e: SVGElement, o: Record<string, string>) => { for (const [k, v] of Object.entries(o)) e.setAttribute(k, v); return e; };
  if (!lines) return svg("svg", { viewBox: "0 0 40 40" }, set(el, { fill: color, stroke: color === "#17121F" ? "#fff" : "#17121f", "stroke-width": "3.4", "stroke-linejoin": "round" }));
  return svg("svg", { viewBox: "0 0 40 40" }, set(el, { fill: "none", stroke: "#17121f", "stroke-width": "9" }), set(el.cloneNode() as SVGElement, { stroke: color, "stroke-width": "4" }));
}
export function trail(host: HTMLElement, x: number, y: number, size: number, dx: number, t: Trail, n = 2): void {
  if (calm()) return; for (let i = 0; i < n; i++) put(host, h("div", { class: "fx-sillage", style: { "--t": `${size * (0.7 + Math.random() * 0.7)}px`, "--dx": `${dx * (0.6 + Math.random() * 1.4)}px`, "--dy": `${(-0.4 - Math.random() * 1.7) * size}px`, "--r": `${Math.round(Math.random() * 300 - 150)}deg` } }, shard(t, t.colors[Math.floor(Math.random() * t.colors.length)]!)), x, y - Math.random() * size * 1.4, 950);
}
/** Onde de choc en dents de scie. */
export function shock(host: HTMLElement, x: number, y: number, size = 220, color = "#ffe14d"): void {
  if (calm()) return; const ring = (r: number) => [...Array(32)].map((_, i) => { const a = (i / 32) * Math.PI * 2, q = r * (i % 2 ? 0.86 : 1); return `${50 + Math.cos(a) * q},${50 + Math.sin(a) * q}`; }).join(" "); put(host, h("div", { class: "fx-onde", style: { "--t": `${size}px` } }, svg("svg", { viewBox: "0 0 100 100" }, svg("polygon", { points: ring(44), fill: "none", stroke: "#17121f", "stroke-width": 9, "stroke-linejoin": "round" }), svg("polygon", { points: ring(44), fill: "none", stroke: color, "stroke-width": 4.5, "stroke-linejoin": "round" }))), x, y, 620);
}
/** Lignes de concentration, comme dans un manga : tout converge vers le point. */
export function focus(host: HTMLElement, x: number, y: number, ms = 900, color = "#17121f"): void { if (calm()) return; const el = h("div", { class: "fx-lignes", style: { "--x": `${x}px`, "--y": `${y}px`, "--c": color, "--ms": `${ms}ms` } }); put(host, el, 0, 0, ms); }
export function shake(el: HTMLElement, hard = false): void { if (calm()) return; const c = hard ? "fx-secoue-fort" : "fx-secoue"; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); setTimeout(() => el.classList.remove(c), 520); }
/** Éclaboussure d'étoiles et de papiers. */
export function scatter(host: HTMLElement, x: number, y: number, n = 22, reach = 320): void {
  if (calm()) return; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.random(), d = reach * (0.45 + Math.random() * 0.6), s = 14 + Math.random() * 20; put(host, h("div", { class: "fx-bout", style: { "--dx": `${Math.cos(a) * d}px`, "--dy": `${Math.sin(a) * d * 0.7}px`, "--r": `${Math.round(Math.random() * 720 - 360)}deg`, "--t": `${s}px` } }, svg("svg", { viewBox: "0 0 20 20" }, svg("polygon", { points: i % 3 ? star(10, 10, 9) : "2,5 17,2 18,14 4,18", fill: INKS[i % INKS.length]!, stroke: "#17121f", "stroke-width": 1.8, "stroke-linejoin": "round" }))), x, y, 1300); }
}
/** Grosse onomatopée plein cadre. */
export function boom(host: HTMLElement, text: string, style: string, x: number, y: number, size: number, ms = 1000): void { const el = pow(text, style, ++turn); el.classList.add("fx-boum"); el.style.setProperty("--l", `${size}px`); el.style.setProperty("--ms", `${ms}ms`); put(host, el, x, y, ms); }
/** Image fantôme : la trace d'un déplacement éclair. */
export function ghost(host: HTMLElement, img: HTMLImageElement, box: { x: number; y: number }): void { if (calm()) return; const g = img.cloneNode() as HTMLImageElement; g.classList.add("fx-fantome"); g.alt = ""; const w = h("div", { class: "fx-place" }, g); put(host, w, box.x, box.y, 420); }
/** Couche par-dessus toute la page, pour les effets qui ne tiennent pas dans un cadre. */
export function overlay(): HTMLElement { let el = document.getElementById("effets"); if (!el) { el = h("div", { id: "effets", "aria-hidden": "true" }); document.body.append(el); } return el; }
export const centre = (el: Element): { x: number; y: number } => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

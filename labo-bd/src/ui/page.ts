// La mise en page des planches : des cases en biais, de tailles différentes, séparées par des gouttières blanches.
import { h, svg } from "./dom.ts";
import { inset, polygons, type Mesh, type Point } from "./mesh.ts";
export { boardMesh, coverMesh, span, storyMesh, type Mesh, type Point } from "./mesh.ts";

export interface Cell { /** Ce qui est découpé par la case. */ el: HTMLElement; /** Ce qui peut déborder : bulles, titre, onomatopée. */ over?: HTMLElement; cls?: string; /** `poly` est donné dans le repère de la case. */ place?: (poly: Point[], w: number, h: number) => void }
/** Une planche : découpe les cases à la taille de la page et trace leurs cadres. */
export function comicPage(cells: readonly Cell[], mesh: () => Mesh, o: { cls?: string; gutter?: number } = {}): { el: HTMLElement; frames: SVGElement[]; layout: () => void; watch: ResizeObserver } {
  const frames = cells.map((c) => svg("polygon", { class: `cadre-case ${c.cls ?? ""}` })), ink = svg("svg", { class: "cadres", "aria-hidden": "true" }, ...frames), el = h("div", { class: `page-bd ${o.cls ?? ""}` }, cells.map((c) => c.el), ink as unknown as Node, cells.map((c) => c.over));
  cells.forEach((c, i) => { const on = (b: boolean) => () => { frames[i]!.classList.toggle("vise", b); c.over?.classList.toggle("vise", b); }; if (c.el instanceof HTMLButtonElement) { c.el.addEventListener("pointerenter", on(true)); c.el.addEventListener("pointerleave", on(false)); c.el.addEventListener("focus", on(true)); c.el.addEventListener("blur", on(false)); } });
  function layout(): void {
    const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; ink.setAttribute("viewBox", `0 0 ${W} ${H}`); const g = (o.gutter ?? 1) * Math.max(4, Math.min(W, H) * 0.0085);
    polygons(mesh()).forEach((poly, i) => { const c = cells[i]; if (!c) return; const p = inset(poly.map(([x, y]) => [(x * W) / 100, (y * H) / 100] as Point), g, W, H), x0 = Math.min(...p.map((q) => q[0])), y0 = Math.min(...p.map((q) => q[1])), w = Math.max(...p.map((q) => q[0])) - x0, k = Math.max(...p.map((q) => q[1])) - y0, own = p.map((q) => [q[0] - x0, q[1] - y0] as Point);
      frames[i]!.setAttribute("points", p.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")); for (const e of [c.el, c.over]) if (e) Object.assign(e.style, { left: `${x0}px`, top: `${y0}px`, width: `${w}px`, height: `${k}px` });
      c.el.style.clipPath = `polygon(${own.map((q) => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(",")})`; c.place?.(own, w, k); });
  }
  const watch = new ResizeObserver(layout); watch.observe(el); return { el, frames, layout, watch };
}

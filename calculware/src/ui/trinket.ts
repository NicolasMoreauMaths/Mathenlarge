// Un bibelot dans sa vitrine : dessin, matière (mat, brillant, métal, holographique) et petit mouvement.

import type { Collectible } from "../schemas/collectibles.ts";
import { icon } from "./art.ts";
import { h } from "./dom.ts";

export function trinket(item: Collectible, owned = true): HTMLElement {
  const v = item.visual_preset, art = icon(v.drawing, "trinket-art");
  const el = h("span", { class: `trinket ${owned ? `finish-${v.finish} idle-${v.idle}` : "ghost"}`, "data-rarity": item.rarity, style: `--main:${v.main_color};--accent:${v.accent_color}` }, h("span", { class: "trinket-move" }, art));
  if (owned && v.finish !== "mat") {
    // Le reflet épouse la silhouette du dessin.
    const svg = art.querySelector("svg")!.cloneNode(true) as SVGElement;
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const shine = h("span", { class: "shine", "aria-hidden": "true" });
    shine.style.setProperty("--mask", `url("data:image/svg+xml,${encodeURIComponent(svg.outerHTML)}")`);
    el.querySelector(".trinket-move")!.append(shine);
  }
  return el;
}

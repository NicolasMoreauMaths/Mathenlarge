// Un dessin aux dimensions exactes de l'objet qu'il habille.

import { drawing } from "../art.ts";
import { h } from "../dom.ts";

const boxes = new Map<string, string>();
/** Cadre serré autour d'un dessin : sans lui, un objet de 72 × 72 flotterait au-dessus du sol. */
function frame(name: string): string {
  let box = boxes.get(name);
  if (box) return box;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 72 72");
  svg.style.cssText = "position:absolute;width:72px;height:72px;visibility:hidden";
  svg.innerHTML = `<g>${drawing(name)}</g>`;
  document.body.append(svg);
  const b = (svg.firstChild as SVGGElement).getBBox();
  svg.remove();
  box = `${b.x - 0.9} ${b.y - 0.9} ${b.width + 1.8} ${b.height + 1.8}`;
  boxes.set(name, box);
  return box;
}
/** Un dessin qui remplit exactement son objet. */
export const sprite = (name: string, cls = ""): HTMLElement =>
  h("span", { class: `sprite ${cls}`, html: `<svg viewBox="${frame(name)}" preserveAspectRatio="none" aria-hidden="true">${drawing(name)}</svg>` });

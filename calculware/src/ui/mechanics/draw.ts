// Traits communs aux instruments dessinés : même encre et même épaisseur que les personnages.

import { place } from "../art.ts";

export const INK = "#14101C", PAPER = "#FFFDF5", GOOD = "#16B364";
export const ink = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
export const line = (x1: number, y1: number, x2: number, y2: number, w = 4, color = INK, extra = "") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
export const rect = (x: number, y: number, w: number, h: number, r: number, fill: string, sw = 4) =>
  `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${r}" fill="${fill}" ${sw ? ink(sw) : ""}/>`;
export const text = (x: number, y: number, s: string, size: number, anchor = "middle", fill = INK, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" dominant-baseline="central" fill="${fill}" class="num" ${extra}>${s}</text>`;
/** Texte lisible sur n'importe quel fond. */
export const badge = (x: number, y: number, s: string, size: number, fill = PAPER) => {
  const w = s.length * size * 0.56 + size * 1.1, h = size * 1.7;
  return rect(x - w / 2, y - h / 2, w, h, h / 2, fill, 3) + text(x, y + size * 0.05, s, size);
};
/** Poignée ronde à attraper. */
export const grip = (x: number, y: number, r: number, axis: "x" | "y" | "turn") => {
  const a = r * 0.45, b = r * 0.25;
  const arrows = `<path d="M${-a + b} ${-b}L${-a} 0L${-a + b} ${b}M${a - b} ${-b}L${a} 0L${a - b} ${b}" fill="none" ${ink(4)}/>`;
  return `<g transform="translate(${x} ${y})" class="grip"><circle cx="3" cy="4" r="${r}" fill="${INK}"/><circle r="${r}" fill="#FFD23F" ${ink(4)}/><g transform="rotate(${axis === "y" ? 90 : 0})">${arrows}</g></g>`;
};
export const tickMark = (x: number, y: number, size: number) => place("coche", x, y, size);
export const defs = (s: string) => `<defs>${s}</defs>`;

// Dessine une salle en SVG pour les planches de relecture. Ce n'est pas le rendu du jeu.

import type { Palette, Room } from "../src/schemas/chapters.ts";
import type { Collectible } from "../src/schemas/collectibles.ts";
import { COLS, ROWS } from "../src/schemas/common.ts";
import { image, transformLabel, vectorLabel } from "../src/maths/geometry.ts";
import { opLabel, predicateLabel } from "../src/maths/predicates.ts";
import { ratioLabel } from "../src/maths/ratio.ts";
import { exprLabel, signChanges } from "../src/maths/sign.ts";

const T = 8, W = COLS * T, H = ROWS * T;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export function drawRoom(room: Room, pal: Palette, extra: { path?: { x: number; y: number; g: number }[]; berries?: Collectible[]; /** Pour jouer : ni départ, ni solutions (zéros, plateformes cachées), sauf si les indices sont éclairés. */ play?: { hints: boolean } } = {}): string {
  const o: string[] = [], R = (x: number, y: number, w: number, h: number, a: string) => o.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${a}/>`);
  const text = (x: number, y: number, s: string, size = 7, fill = pal.maths, anchor = "middle") => o.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="700" paint-order="stroke" stroke="${pal.sky_top}" stroke-width="1.6" stroke-linejoin="round">${esc(s)}</text>`);
  const spikes = (x: number, y: number, w: number, h: number, dir: string) => {
    const n = Math.round((dir === "up" || dir === "down" ? w : h) / 4), p: string[] = [];
    for (let i = 0; i < n; i++) {
      const a = i * 4;
      if (dir === "up") p.push(`M${x + a} ${y + h}l2 -5l2 5z`);
      if (dir === "down") p.push(`M${x + a} ${y}l2 5l2 -5z`);
      if (dir === "left") p.push(`M${x + w} ${y + a}l-5 2l5 2z`);
      if (dir === "right") p.push(`M${x} ${y + a}l5 2l-5 2z`);
    }
    o.push(`<path d="${p.join("")}" fill="${pal.danger}"/>`);
  };
  o.push(`<defs><linearGradient id="g${room.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.sky_top}"/><stop offset="1" stop-color="${pal.sky_bottom}"/></linearGradient></defs>`);
  R(0, 0, W, H, `fill="url(#g${room.id})"`);
  const f = room.frame, u = f ? f.unit * T : 0;
  const px = (x: number) => f!.col * T + x * u, py = (y: number) => f!.row * T - y * u;
  // Champs de signe : fond coloré là où la pesanteur est inversée
  for (const e of room.entities) if (e.kind === "sign-field" && f) {
    const horizontal = e.variable === "x", roots = signChanges(e.expr);
    R(e.x * T, e.y * T, e.w * T, e.h * T, `fill="${pal.maths}" opacity=".10" stroke="${pal.maths}" stroke-dasharray="2 2"`);
    if (!extra.play || extra.play.hints) for (const r of roots) o.push(horizontal ? `<line x1="${px(r)}" x2="${px(r)}" y1="${e.y * T}" y2="${(e.y + e.h) * T}" stroke="${pal.maths}" stroke-dasharray="1 3" opacity=".9"/>` : `<line y1="${py(r)}" y2="${py(r)}" x1="${e.x * T}" x2="${(e.x + e.w) * T}" stroke="${pal.maths}" stroke-dasharray="1 3" opacity=".9"/>`);
  }
  if (f && f.show === "both") {
    for (let c = f.col % f.unit; c <= COLS; c += f.unit) o.push(`<line x1="${c * T}" x2="${c * T}" y1="0" y2="${H}" stroke="#FFFFFF" opacity="${c === f.col ? 0.4 : 0.09}" stroke-width=".6"/>`);
    for (let r = f.row % f.unit; r <= ROWS; r += f.unit) o.push(`<line y1="${r * T}" y2="${r * T}" x1="0" x2="${W}" stroke="#FFFFFF" opacity="${r === f.row ? 0.4 : 0.09}" stroke-width=".6"/>`);
  }
  room.map.forEach((row, r) => [...row].forEach((c, i) => {
    if (c === "#") R(i * T, r * T, T + 0.3, T + 0.3, `fill="${pal.rock}"`);
    if (c === "=") R(i * T, r * T, T, 2.5, `fill="${pal.rock_edge}"`);
    const d = { "^": "up", v: "down", "<": "left", ">": "right" }[c];
    if (d) spikes(i * T, r * T, T, T, d);
  }));
  room.map.forEach((row, r) => [...row].forEach((c, i) => { if (c === "#" && r > 0 && room.map[r - 1]![i] !== "#") R(i * T, r * T, T, 1.6, `fill="${pal.rock_edge}"`); }));
  for (const e of room.entities) switch (e.kind) {
    case "refill": o.push(`<path d="M${e.x * T} ${e.y * T - 5}l4 5l-4 5l-4 -5z" fill="#8CF5B0" stroke="#fff" stroke-width=".7"/>`); break;
    case "spring": R(e.x * T, e.y * T + 4, T, 4, `fill="#FFC857" rx="1"`); text(e.x * T + 4, e.y * T + 3, e.dir === "up" ? "▲" : e.dir === "right" ? "►" : "◄", 5, "#FFC857"); break;
    case "crumble": R(e.x * T, e.y * T, e.w * T, e.h * T, `fill="${pal.rock_edge}" opacity=".55" stroke="${pal.rock_edge}" stroke-dasharray="3 1.5"`); break;
    case "spikes": spikes(e.x * T, e.y * T, e.w * T, e.h * T, e.dir); break;
    case "block": R(e.x * T, e.y * T, e.w * T, e.h * T, `fill="${pal.rock}" stroke="${pal.rock_edge}"`); break;
    case "pulse-block": R(e.x * T + 0.5, e.y * T + 0.5, e.w * T - 1, e.h * T - 1, `fill="${pal.maths}" fill-opacity=".28" stroke="${pal.maths}"`); text((e.x + e.w / 2) * T, (e.y + e.h / 2) * T + 2.8, predicateLabel(e.when), 8, "#FFFFFF"); break;
    case "pulse-beam": R(e.x * T, e.y * T, e.w * T, e.h * T, `fill="${pal.danger}" opacity=".42"`); text((e.x + e.w / 2) * T, (e.y + Math.min(e.h / 2, 3)) * T + 3, predicateLabel(e.when), 8, "#FFFFFF"); break;
    case "sign-field": text((e.x + e.w / 2) * T, (e.y + e.h * 0.3) * T + 3, exprLabel(e.expr, e.variable), 9); break;
    case "vector-bubble": o.push(`<circle cx="${e.x * T}" cy="${e.y * T}" r="7.5" fill="${pal.maths}" fill-opacity=".25" stroke="${pal.maths}"/>`); text(e.x * T, e.y * T - 9.5, vectorLabel(e.vector), 6, "#FFFFFF"); break;
    case "echo-hazard": R(e.x * T, e.y * T, e.w * T, e.h * T, `fill="none" stroke="${pal.danger}" stroke-dasharray="1.5 1.5"`); R(e.x * T, e.y * T, e.w * T, e.h * T, `fill="${pal.danger}" opacity=".2"`); break;
    case "shard": o.push(`<circle cx="${e.x * T}" cy="${e.y * T}" r="4" fill="${e.by === "image" ? "none" : pal.maths}" stroke="${pal.maths}" stroke-width="1.6"/>`); break;
    case "hidden-platform": {
      if (!extra.play || extra.play.hints) R(e.x * T, e.y * T, e.w * T, e.h * T, `fill="none" stroke="#FFFFFF" opacity=".45" stroke-dasharray="1 2"`);
      if (room.mirror && f) {
        const p = image(room.mirror, { x: (e.x - f.col) / f.unit, y: (f.row - e.y) / f.unit }), q = image(room.mirror, { x: (e.x + e.w - f.col) / f.unit, y: (f.row - e.y - e.h) / f.unit });
        R(Math.min(px(p.x), px(q.x)), Math.min(py(p.y), py(q.y)), Math.abs(px(p.x) - px(q.x)), Math.abs(py(p.y) - py(q.y)), `fill="${pal.maths}" opacity=".6"`);
      }
      break;
    }
    case "launch-strip": R(e.x * T, e.y * T, e.w * T, T, `fill="#FFC857"`); for (let i = 1; i < e.w; i += 2) text((e.x + i) * T, e.y * T + 6.5, e.dir === "right" ? "›" : "‹", 9, pal.rock); break;
    case "ratio-gate": R(e.x * T, e.y * T, e.w * T, e.h * T, `fill="${pal.maths}" fill-opacity=".25" stroke="${pal.maths}"`); text((e.x + e.w / 2) * T, e.y * T - 2, ratioLabel(e.ratio), 7, "#FFFFFF"); break;
    case "ratio-mark": text(e.x * T, e.y * T, ratioLabel(e.ratio), 6, "#FFC857"); break;
    case "charge-orb": o.push(`<circle cx="${e.x * T}" cy="${e.y * T}" r="7" fill="${e.refills ? "#2E8B62" : pal.rock}" stroke="${e.refills ? "#8CF5B0" : pal.maths}"/>`); text(e.x * T, e.y * T + 2.5, opLabel(e.op), 6.5, "#FFFFFF"); break;
    case "door": R(e.x * T, e.y * T, e.w * T, e.h * T, `fill="${pal.maths}" fill-opacity=".5" stroke="#FFFFFF"`); text((e.x + e.w / 2) * T, e.y * T - 2, e.opens.type === "charge" ? predicateLabel(e.opens.when) : "◆", 7, "#FFFFFF"); break;
  }
  if (room.mirror && f) {
    const m = room.mirror;
    if (m.type === "axis-x") o.push(`<line x1="${px(m.at)}" x2="${px(m.at)}" y1="0" y2="${H}" stroke="#fff" stroke-dasharray="6 2 1 2" opacity=".8"/>`);
    if (m.type === "axis-y") o.push(`<line y1="${py(m.at)}" y2="${py(m.at)}" x1="0" x2="${W}" stroke="#fff" stroke-dasharray="6 2 1 2" opacity=".8"/>`);
    if (m.type === "central" || m.type === "quarter-turn") o.push(`<path d="M${px(m.cx) - 5} ${py(m.cy)}h10M${px(m.cx)} ${py(m.cy) - 5}v10" stroke="#fff" stroke-width="1.4"/>`);
    text(W - 6, 14, transformLabel(m), 6, "#FFFFFF", "end");
  }
  for (const [k, p] of Object.entries(room.points ?? {})) if (f) { o.push(`<circle cx="${px(p.x)}" cy="${py(p.y)}" r="1.8" fill="#fff"/>`); text(px(p.x) + 6, py(p.y) - 3, k, 8, "#FFFFFF"); }
  if (room.vectors) text(6, 14, Object.entries(room.vectors).map(([k, v]) => `${k}→(${v.a} ; ${v.b})`.replace(/-/g, "−")).join("   "), 6, "#FFFFFF", "start");
  if (f && f.show !== "none") {
    const num = (v: number) => String(v).replace("-", "−");
    if (f.show !== "y") for (let c = f.col % f.unit; c < COLS; c += f.unit) if (c > 0) text(c * T, H - 1.5, num((c - f.col) / f.unit), 5.5, "#FFFFFF");
    if (f.show !== "x") for (let r = f.row % f.unit; r < ROWS; r += f.unit) if (r > 0) text(4.5, r * T + 2, num((f.row - r) / f.unit), 5.5, "#FFFFFF");
  }
  if (extra.path?.length) o.push(`<polyline points="${extra.path.filter((_, i) => i % 2 === 0).map((p) => `${p.x + 4},${p.y + 5.5}`).join(" ")}" fill="none" stroke="${pal.player}" stroke-width="1.3" stroke-opacity=".85" stroke-dasharray="3 1.6"/>`);
  for (const b of extra.berries ?? []) { o.push(`<circle cx="${b.x * T}" cy="${b.y * T}" r="4.6" fill="${b.kind === "cristal" ? "#7DE3FF" : "#FF4F6D"}" stroke="#fff"/>`); if (b.kind === "fraise-ailee") text(b.x * T, b.y * T - 5, "ᐯ ᐯ", 5, "#FFFFFF"); if (b.condition) text(b.x * T, b.y * T - 6.5, predicateLabel(b.condition.when), 6.5, "#FFFFFF"); }
  if (!extra.play) room.map.forEach((row, r) => { const c = row.indexOf("S"); if (c >= 0) { R(c * T, (r + 1) * T - 11, 8, 11, `fill="${pal.player}" rx="2"`); } });
  if (room.charge_start !== null && !extra.play) text(room.map.findIndex((q) => q.includes("S")) >= 0 ? (room.map.find((q) => q.includes("S"))!.indexOf("S") + 0.5) * T : 10, (room.map.findIndex((q) => q.includes("S")) - 1) * T, `[${room.charge_start}]`, 7, "#FFFFFF");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${extra.play ? ` width="${W * 4}" height="${H * 4}"` : ""} font-family="Verdana, DejaVu Sans, sans-serif">${o.join("")}</svg>`;
}

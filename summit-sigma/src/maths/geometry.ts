import type { Transform, VectorDef } from "../schemas/maths.ts";
import { coef, minus } from "./format.ts";

export type Vec = { a: number; b: number };
export type Pt = { x: number; y: number };

export function vectorValue(v: VectorDef, points: Record<string, Pt>, vectors: Record<string, Vec>): Vec | null {
  if (v.form === "coords") return { a: v.a, b: v.b };
  if (v.form === "points") {
    const p = points[v.from], q = points[v.to];
    return p && q ? { a: q.x - p.x, b: q.y - p.y } : null;
  }
  let a = 0, b = 0;
  for (const t of v.terms) {
    const u = vectors[t.ref];
    if (!u) return null;
    a += t.k * u.a; b += t.k * u.b;
  }
  return { a, b };
}
export function vectorLabel(v: VectorDef): string {
  if (v.form === "coords") return `(${minus(v.a)} ; ${minus(v.b)})`;
  if (v.form === "points") return `${v.from}${v.to}→`;
  return v.terms.map((t, i) => (i === 0 ? coef(t.k) : (t.k < 0 ? " − " : " + ") + coef(Math.abs(t.k))) + t.ref + "→").join("");
}

/** Image d'un point par la transformation, dans le repère mathématique (y vers le haut). */
export function image(t: Transform, p: Pt): Pt {
  switch (t.type) {
    case "axis-x": return { x: 2 * t.at - p.x, y: p.y };
    case "axis-y": return { x: p.x, y: 2 * t.at - p.y };
    case "central": return { x: 2 * t.cx - p.x, y: 2 * t.cy - p.y };
    case "translation": return { x: p.x + t.a, y: p.y + t.b };
    case "quarter-turn": {
      const dx = p.x - t.cx, dy = p.y - t.cy;
      return t.direct ? { x: t.cx - dy, y: t.cy + dx } : { x: t.cx + dy, y: t.cy - dx };
    }
  }
}
export function inverse(t: Transform): Transform {
  if (t.type === "translation") return { ...t, a: -t.a, b: -t.b };
  if (t.type === "quarter-turn") return { ...t, direct: !t.direct };
  return t;
}
export function transformLabel(t: Transform): string {
  switch (t.type) {
    case "axis-x": return `axe x = ${minus(t.at)}`;
    case "axis-y": return `axe y = ${minus(t.at)}`;
    case "central": return `centre (${minus(t.cx)} ; ${minus(t.cy)})`;
    case "translation": return `translation (${minus(t.a)} ; ${minus(t.b)})`;
    case "quarter-turn": return `quart de tour ${t.direct ? "↺" : "↻"} centre (${minus(t.cx)} ; ${minus(t.cy)})`;
  }
}

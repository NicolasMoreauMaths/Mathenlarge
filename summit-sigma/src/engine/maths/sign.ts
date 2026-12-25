import { evalExpr } from "../../maths/sign.ts";
import { TILE } from "../../schemas/common.ts";
import type { State, World } from "../types.ts";

/** Valeur de l'expression du champ où se trouve le grimpeur (son centre), ou null hors des champs. */
export function fieldValue(w: World, s: State): number | null {
  const { w: bw, h: bh } = w.rules.physics.hitbox, cx = s.x + bw / 2, cy = s.y + bh / 2;
  for (const f of w.fields) {
    if (cx < f.x || cx >= f.x + f.w || cy < f.y || cy >= f.y + f.h) continue;
    const r = w.room.frame!;
    return evalExpr(f.e.expr, f.e.variable === "x" ? (cx / TILE - r.col) / r.unit : (r.row - cy / TILE) / r.unit);
  }
  return null;
}

/** Positif : on tombe vers le bas. Négatif : vers le haut. Nul : rien ne change. Hors d'un champ : vers le bas. */
export function gravity(w: World, s: State): 1 | -1 {
  const v = fieldValue(w, s);
  return v === null || v > 0 ? 1 : v < 0 ? -1 : s.g;
}

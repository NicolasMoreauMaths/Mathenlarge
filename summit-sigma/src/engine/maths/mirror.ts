import { image } from "../../maths/geometry.ts";
import { TILE } from "../../schemas/common.ts";
import type { World } from "../types.ts";

/** Image d'un point de l'écran (en pixels) par la transformation de la salle ; le point lui-même s'il n'y en a pas. */
export function imageOf(w: World, x: number, y: number): { x: number; y: number } {
  const t = w.room.mirror, f = w.room.frame;
  if (!t || !f) return { x, y };
  const u = f.unit * TILE, q = image(t, { x: (x - f.col * TILE) / u, y: (f.row * TILE - y) / u });
  return { x: q.x * u + f.col * TILE, y: f.row * TILE - q.y * u };
}

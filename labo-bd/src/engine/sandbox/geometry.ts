// Un personnage est un point ; une zone est un rectangle, bords compris.
export interface Point { x: number; y: number }
export interface Box { x: number; y: number; w: number; h: number }
const EPS = 1e-6;

export const inside = (p: Point, z: Box): boolean => Math.abs(p.x - z.x) <= z.w / 2 + EPS && Math.abs(p.y - z.y) <= z.h / 2 + EPS;

/** Où le trajet de `p` à `q` entre dans la zone : une part du trajet entre 0 et 1, ou `undefined` s'il l'évite. */
export function entry(p: Point, q: Point, z: Box): number | undefined {
  let from = 0, to = 1;
  for (const [a, b, center, half] of [[p.x, q.x, z.x, z.w / 2 + EPS], [p.y, q.y, z.y, z.h / 2 + EPS]] as const) {
    const d = b - a, low = center - half, high = center + half;
    if (Math.abs(d) < 1e-12) { if (a < low || a > high) return undefined; continue; }
    const s = (low - a) / d, t = (high - a) / d;
    from = Math.max(from, Math.min(s, t));
    to = Math.min(to, Math.max(s, t));
  }
  return from <= to ? from : undefined;
}

/** Direction façon Scratch : 90 vers la droite, 0 vers le haut, toujours entre −180 (exclu) et 180. */
export function normalizeDirection(d: number): number {
  const r = ((d % 360) + 360) % 360;
  return r > 180 ? r - 360 : r;
}

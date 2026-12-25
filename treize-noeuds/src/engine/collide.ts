// Collisions au pixel près : Milo avance pixel par pixel, il ne peut donc rien traverser.
import { TILE } from "../schemas/common.ts";
import type { State, World } from "./types.ts";

/** Y a-t-il de la roche si Milo est en (x, y) ? Les bords du monde sont des murs ; le ciel est ouvert. */
export function blocked(w: World, x: number, y: number): boolean {
  const { w: bw, h: bh } = w.physics.hitbox;
  if (x < 0 || x + bw > w.cols * TILE) return true;
  const c0 = x >> 3, c1 = (x + bw - 1) >> 3, r0 = Math.max(0, y >> 3), r1 = Math.min(w.rows - 1, (y + bh - 1) >> 3);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (w.solid[r * w.cols + c] === 1) return true;
  return false;
}
/** Passerelle : ne porte que si les pieds étaient au-dessus. */
function onLedge(w: World, x: number, y: number): boolean {
  const { w: bw, h: bh } = w.physics.hitbox, feet = y + bh;
  if ((feet - 1) % TILE !== 0) return false;
  const r = (feet - 1) / TILE;
  if (r < 0 || r >= w.rows) return false;
  for (let c = Math.max(0, x >> 3); c <= Math.min(w.cols - 1, (x + bw - 1) >> 3); c++) if (w.solid[r * w.cols + c] === 2) return true;
  return false;
}
export const stands = (w: World, s: State): boolean => blocked(w, s.x, s.y + 1) || onLedge(w, s.x, s.y + 1);
/** Mur à portée du côté d (1 : à droite). */
export function wallNear(w: World, s: State, d: number): boolean {
  for (let q = 1; q <= w.physics.wall.reach; q++) if (blocked(w, s.x + d * q, s.y)) return true;
  return false;
}
/** La ligne droite entre deux points est-elle libre de roche ? */
export function clear(w: World, ax: number, ay: number, bx: number, by: number): boolean {
  const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) / 4);
  for (let i = 0; i <= n; i++) {
    const c = Math.floor((ax + ((bx - ax) * i) / n) / TILE), r = Math.floor((ay + ((by - ay) * i) / n) / TILE);
    if (r >= 0 && r < w.rows && c >= 0 && c < w.cols && w.solid[r * w.cols + c] === 1) return false;
  }
  return true;
}

/** Arrondi pareil des deux côtés : gauche et droite se valent. */
const whole = (r: number): number => (r < 0 ? -Math.round(-r) : Math.round(r));
/** Avance de « amount » pixels. Vrai si un mur arrête. Un dash à plat glisse par-dessus un coin de quelques pixels. */
export function moveX(w: World, s: State, amount: number): boolean {
  s.rx += amount;
  let n = whole(s.rx);
  s.rx -= n;
  const d = Math.sign(n);
  for (; n !== 0; n -= d) {
    if (!blocked(w, s.x + d, s.y)) { s.x += d; continue; }
    if (!(s.dash > 0 && s.dash_y === 0 && nudge(w.physics.corner_correction.dash_px, (q) => {
      if (blocked(w, s.x, s.y + q) || blocked(w, s.x + d, s.y + q)) return false;
      s.y += q; s.x += d; return true;
    }))) { s.rx = 0; return true; }
  }
  return false;
}
/** Comme moveX, en hauteur. Un saut qui accroche un coin de plafond se décale de quelques pixels. */
export function moveY(w: World, s: State, amount: number): boolean {
  s.ry += amount;
  let n = whole(s.ry);
  s.ry -= n;
  const d = Math.sign(n);
  for (; n !== 0; n -= d) {
    if (!blocked(w, s.x, s.y + d) && !(d === 1 && onLedge(w, s.x, s.y + 1))) { s.y += d; continue; }
    if (!(d === -1 && nudge(w.physics.corner_correction.jump_px, (q) => {
      if (blocked(w, s.x + q, s.y) || blocked(w, s.x + q, s.y + d)) return false;
      s.x += q; s.y += d; return true;
    }))) { s.ry = 0; return true; }
  }
  return false;
}
function nudge(max: number, attempt: (q: number) => boolean): boolean {
  for (let k = 1; k <= max; k++) if (attempt(-k) || attempt(k)) return true;
  return false;
}

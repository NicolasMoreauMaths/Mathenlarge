// Collisions au pixel près : le grimpeur avance pixel par pixel, il ne peut donc rien traverser.

import { COLS, ROWS, TILE } from "../schemas/common.ts";
import { isOpen } from "./maths/charge.ts";
import { count } from "./maths/pulse.ts";
import type { Box, State, World } from "./types.ts";
import { HEIGHT, WIDTH } from "./world.ts";

export const hit = (a: Box, x: number, y: number, w: number, h: number): boolean => x < a.x + a.w && x + w > a.x && y < a.y + a.h && y + h > a.y;

export function inOpening(w: World, x: number, y: number): boolean {
  const o = w.exit, { w: bw, h: bh } = w.rules.physics.hitbox;
  return o.side === "left" || o.side === "right" ? y >= o.from * TILE && y + bh <= o.to * TILE : x >= o.from * TILE && x + bw <= o.to * TILE;
}
/** Au-dessus de l'écran, on peut dépasser un peu (saut près du plafond ouvert), pas plus. */
const TOP = -14;

/** Y a-t-il quelque chose de solide si le grimpeur est en (x, y) ? */
export function blocked(w: World, s: State, x: number, y: number): boolean {
  const { w: bw, h: bh } = w.rules.physics.hitbox;
  if (x < 0) return !(w.exit.side === "left" && inOpening(w, x, y));
  if (x + bw > WIDTH) return !(w.exit.side === "right" && inOpening(w, x, y));
  if (y < TOP) return true;
  const c0 = x >> 3, c1 = (x + bw - 1) >> 3, r0 = Math.max(0, y >> 3), r1 = Math.min(ROWS - 1, (y + bh - 1) >> 3);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (w.solid[r * COLS + c]) return true;
  for (const b of w.blocks) if (hit(b, x, y, bw, bh)) return true;
  for (const b of w.strips) if (hit(b, x, y, bw, bh)) return true;
  // Ce qui apparaît sur le grimpeur reste traversable jusqu'à ce qu'il en sorte : jamais d'écrasement injuste.
  const now = (b: Box) => hit(b, x, y, bw, bh) && !hit(b, s.x, s.y, bw, bh);
  if (w.pulse_blocks.length) { const n = count(w, s.t); for (const b of w.pulse_blocks) if (b.on[n] && now(b)) return true; }
  for (let i = 0; i < w.crumbles.length; i++) { const t = s.timers[w.refills.length + i]!; if ((t === 0 || t > w.rules.physics.crumble.respawn_frames) && now(w.crumbles[i]!)) return true; }
  for (const d of w.doors) if (!isOpen(w, s, d.e) && now(d)) return true;
  return false;
}
/** Passerelle : ne porte que si les pieds étaient au-dessus. */
function onLedge(w: World, x: number, y: number): boolean {
  const { w: bw, h: bh } = w.rules.physics.hitbox, feet = y + bh;
  if ((feet - 1) % TILE !== 0) return false;
  const r = (feet - 1) / TILE;
  if (r < 0 || r >= ROWS) return false;
  for (let c = Math.max(0, x >> 3); c <= Math.min(COLS - 1, (x + bw - 1) >> 3); c++) if (w.one_way[r * COLS + c]) return true;
  return false;
}
export const stands = (w: World, s: State): boolean => blocked(w, s, s.x, s.y + s.g) || (s.g === 1 && onLedge(w, s.x, s.y + 1));
/** Mur à portée de saut du côté d (1 : à droite). */
export function wallNear(w: World, s: State, d: number): boolean {
  for (let q = 1; q <= w.rules.physics.wall.reach; q++) if (blocked(w, s, s.x + d * q, s.y)) return true;
  return false;
}

/** Pixels entiers contenus dans r, arrondis de la même façon des deux côtés : gauche et droite se valent. */
const whole = (r: number): number => (r < 0 ? -Math.round(-r) : Math.round(r));

/** Avance de « amount » pixels. Vrai si un mur arrête. Un dash à plat glisse par-dessus un coin de quelques pixels. */
export function moveX(w: World, s: State, amount: number): boolean {
  s.rx += amount;
  let n = whole(s.rx);
  s.rx -= n;
  const d = Math.sign(n);
  for (; n !== 0; n -= d) {
    if (!blocked(w, s, s.x + d, s.y)) { s.x += d; continue; }
    if (!(s.dash > 0 && s.dash_y === 0 && nudge(w.rules.physics.corner_correction.dash_px, (q) => {
      if (blocked(w, s, s.x, s.y + q) || blocked(w, s, s.x + d, s.y + q)) return false;
      s.y += q; s.x += d;
      return true;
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
    if (!blocked(w, s, s.x, s.y + d) && !(d === 1 && s.g === 1 && onLedge(w, s.x, s.y + 1))) { s.y += d; continue; }
    if (!(d === -s.g && nudge(w.rules.physics.corner_correction.jump_px, (q) => {
      if (blocked(w, s, s.x + q, s.y) || blocked(w, s, s.x + q, s.y + d)) return false;
      s.x += q; s.y += d;
      return true;
    }))) { s.ry = 0; return true; }
  }
  return false;
}
function nudge(max: number, attempt: (q: number) => boolean): boolean {
  for (let k = 1; k <= max; k++) if (attempt(-k) || attempt(k)) return true;
  return false;
}
/** Tombé hors de l'écran, d'un côté ou de l'autre selon la pesanteur. */
export const fellOut = (s: State): boolean => s.y > HEIGHT + 4 || (s.g === -1 && s.y <= TOP);

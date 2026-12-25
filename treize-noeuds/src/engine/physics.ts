// Moteur du mouvement : une image de jeu à la fois, 60 par seconde. Pur et déterministe : le même monde, le même
// état et les mêmes touches donnent toujours le même résultat (ni horloge, ni hasard).
import { METRE, TILE } from "../schemas/common.ts";
import { blocked, clear, moveX, moveY, stands, wallNear } from "./collide.ts";
import type { Dir, GameEvent, Input, Ring, State, World } from "./types.ts";

/** Pendant le grand plongeon, plus rien à faire : la longueur est déjà choisie. */
const DIVE: Input = { h: 1, v: 0, jump: false, dash: false, grab: false, rope: false };

export function advance(w: World, s: State, input: Input, events?: GameEvent[]): void {
  if (s.dead) return;
  const p = w.physics, dt = 1 / p.fps;
  if (s.dive) { if (s.rope >= 0 && handX(w, s) < w.hooks[s.rope]!.x) input = DIVE; else s.dive = false; }
  const jump = input.jump && !s.jump_held, dash = input.dash && !s.dash_held, rope = input.rope && !s.rope_held;
  s.jump_held = input.jump; s.dash_held = input.dash; s.rope_held = input.rope;
  const x0 = s.x, y0 = s.y;
  s.t++;
  for (let i = 0; i < s.gems.length; i++) if (s.gems[i]! > 0) s.gems[i]!--;
  // Un appui un peu trop tôt est gardé quelques images. La corde reste prête tant que la touche est tenue.
  if (jump) s.jump_buffer = p.jump.buffer_frames + 1;
  if (dash) s.dash_buffer = p.dash.buffer_frames + 1;
  if (rope) s.rope_buffer = p.rope.buffer_frames + 1;

  onGround(w, s, events);
  startDash(w, s, input, events);
  useRope(w, s, events);
  if (input.h) s.face = input.h;
  if (s.rope >= 0) swing(w, s, input, dt, events);
  else {
    if (s.dash > 0) keepDashing(w, s, events);
    else if (!climb(w, s, input, events)) run(w, s, input, dt, events);
    if (s.dash > 0) s.grip = 0;
    if (moveX(w, s, s.vx * dt)) { s.vx = 0; s.fling = false; if (s.dash > 0 && s.dash_y === 0) s.dash = 0; }
    if (moveY(w, s, s.vy * dt)) { s.vy = 0; s.hold = 0; }
  }
  if (s.jump_buffer > 0) s.jump_buffer--;
  if (s.dash_buffer > 0) s.dash_buffer--;
  if (s.rope_buffer > 0) { s.rope_buffer--; if (s.rope_buffer === 0 && s.rope < 0) { if (input.rope && !s.ground) s.rope_buffer = 1; else events?.push({ type: "whiff", ...at(w, s) }); } }

  if (thorny(w, s, s.x - x0, s.y - y0)) s.dead = "thorns";
  else if (s.y > w.depth[Math.min(w.cols - 1, Math.max(0, s.x >> 3))]!) s.dead = "fall";
  if (s.dead) { s.rope = -1; events?.push({ type: "death", ...at(w, s) }); return; }
  for (let i = 0; i < w.gems.length; i++) {
    const g = w.gems[i]!;
    if (s.gems[i] !== 0 || s.dashes > 0 || Math.abs(g.x - s.x) > 40 || !near(w, s, g.x, g.y, p.gem.radius)) continue;
    s.dashes = 1; s.gems[i] = p.gem.respawn_frames; events?.push({ type: "gem", x: g.x, y: g.y });
  }
}

export const at = (w: World, s: State): { x: number; y: number } => ({ x: s.x + w.physics.hitbox.w / 2, y: s.y + w.physics.hitbox.h / 2 });
export const handX = (w: World, s: State): number => s.x + s.rx + w.physics.hitbox.w / 2;
export const handY = (w: World, s: State): number => s.y + s.ry + w.physics.rope.hand_y;
/** Le point (x, y) est-il à moins de r pixels du corps ? */
export function near(w: World, s: State, x: number, y: number, r: number): boolean {
  const { w: bw, h: bh } = w.physics.hitbox, dx = Math.max(s.x - x, 0, x - s.x - bw), dy = Math.max(s.y - y, 0, y - s.y - bh);
  return dx * dx + dy * dy < r * r;
}
const toward = (v: number, target: number, by: number): number => (v < target ? Math.min(target, v + by) : Math.max(target, v - by));

// ── La corde ───────────────────────────────────────────────────────────────────

/** Le piton que la corde attraperait maintenant, en vol : le plus proche, plutôt devant et au-dessus. −1 : aucun. */
export function target(w: World, s: State): number {
  const r = w.physics.rope, hx = handX(w, s), hy = handY(w, s); let best = -1, least = Infinity;
  for (let i = 0; i < w.hooks.length; i++) {
    const h = w.hooks[i]!;
    if (h.ring >= 0 || !h.on || Math.abs(h.x - hx) > r.reach || h.y > hy + 8) continue;
    const dx = h.x - hx, dy = h.y - hy, d = Math.sqrt(dx * dx + dy * dy);
    if (d > r.reach || d < 6) continue;
    const cost = d + (dx * s.face < -8 ? 60 : 0) + (i === s.last && !s.ground ? 70 : 0);
    if (cost < least && clear(w, hx, hy, h.x, h.y)) { least = cost; best = i; }
  }
  return best;
}
function useRope(w: World, s: State, events?: GameEvent[]): void {
  if (s.rope_buffer <= 0) return;
  if (s.rope >= 0) { if (s.roped > 3) { release(w, s, false, events); s.rope_buffer = 0; } return; }
  const i = target(w, s);
  if (i < 0) return;
  const h = w.hooks[i]!, dx = handX(w, s) - h.x, dy = handY(w, s) - h.y;
  attach(w, s, i, Math.max(w.physics.rope.min_length, Math.sqrt(dx * dx + dy * dy)), events);
}
function attach(w: World, s: State, i: number, len: number, events?: GameEvent[]): void {
  s.rope = i; s.len = len; s.roped = 0; s.rope_buffer = 0; s.last = i; s.dash = 0; s.hold = 0; s.grip = 0; s.lock = 0; s.fling = false;
  s.dashes = 1; s.stamina = w.physics.climb.stamina;
  events?.push({ type: "hook", x: w.hooks[i]!.x, y: w.hooks[i]!.y });
}
function release(w: World, s: State, lift: boolean, events?: GameEvent[]): void {
  const r = w.physics.rope;
  s.rope = -1; s.dive = false; s.fling = !s.ground; s.coyote = 0; s.fall_cap = w.physics.gravity.max_fall;
  if (lift) { s.vy = Math.max(Math.min(s.vy, 0) - r.release_lift, -r.max_speed * 0.75); s.hold = 0; }
  events?.push({ type: "unhook", ...at(w, s) });
}
/** Grand lancer depuis la borne : la corde tient si elle est assez longue. Rend vrai si l'anneau est pris. */
export function throwRope(w: World, s: State, ring: Ring, which: number, metres: number, events?: GameEvent[]): boolean {
  const m = ring.layouts[ring.layout]!.marks[which]!;
  if (metres * metres < m.dx * m.dx + m.dy * m.dy) { events?.push({ type: "whiff", ...at(w, s) }); return false; }
  attach(w, s, ring.hooks[which]!, metres * METRE, events);
  s.dive = true; s.face = 1; s.jump_buffer = 0; s.dash_buffer = 0;
  return true;
}

/** Au bout de la corde : un pendule dès qu'elle est tendue, une chute libre quand elle a du mou. */
function swing(w: World, s: State, input: Input, dt: number, events?: GameEvent[]): void {
  const p = w.physics, r = p.rope, a = w.hooks[s.rope]!;
  s.roped++;
  if (s.ground) run(w, s, input, dt, events);
  else {
    if (s.jump_buffer > 0 && s.roped > 5 && s.coyote <= 0) { s.jump_buffer = 0; release(w, s, true, events); moveX(w, s, s.vx * dt); moveY(w, s, s.vy * dt); return; }
    if (s.jump_buffer > 0 && s.coyote > 0) run(w, s, input, dt, events);
    else {
      if (s.hold > 0) { if (input.jump) { s.vy = Math.min(s.vy, -p.jump.speed); s.hold--; } else s.hold = 0; }
      else s.vy = Math.min(s.vy + r.gravity * dt, r.max_speed);
      s.vx += input.h * r.pump * dt;
    }
  }
  const hx = handX(w, s), hy = handY(w, s), ox = hx - a.x, oy = hy - a.y, d = Math.sqrt(ox * ox + oy * oy) || 1, nx = ox / d, ny = oy / d, out = s.vx * nx + s.vy * ny;
  let gx = hx + s.vx * dt, gy = hy + s.vy * dt;
  if (!s.ground && d >= s.len - 0.6 && out >= 0) {
    // Tendue : la vitesse se garde le long du cercle.
    let v = (s.vx * -ny + s.vy * nx) * (1 - r.damping * dt); v = Math.max(-r.max_speed, Math.min(r.max_speed, v));
    const k = (v * dt) / s.len, cos = 1 - (k * k) / 2 + (k * k * k * k) / 24, sin = k - (k * k * k) / 6, mx = nx * cos - ny * sin, my = ny * cos + nx * sin;
    gx = a.x + mx * s.len; gy = a.y + my * s.len; s.vx = -my * v; s.vy = mx * v;
  } else {
    const qx = gx - a.x, qy = gy - a.y, q = Math.sqrt(qx * qx + qy * qy);
    if (q > s.len) {
      const mx = qx / q, my = qy / q, v = s.vx * mx + s.vy * my;
      gx = a.x + mx * s.len; gy = a.y + my * s.len;
      if (v > 0) { s.vx -= v * mx; s.vy -= v * my; if (v > 60) events?.push({ type: "taut", x: a.x, y: a.y }); }
    }
  }
  if (moveX(w, s, gx - hx)) s.vx *= -0.25;
  if (moveY(w, s, gy - hy)) { s.vy = 0; s.hold = 0; }
}

// ── Mouvement ──────────────────────────────────────────────────────────────────

function onGround(w: World, s: State, events?: GameEvent[]): void {
  const p = w.physics, was = s.ground;
  s.ground = s.vy >= 0 && stands(w, s);
  if (s.ground) {
    if (!was) events?.push({ type: "land", ...at(w, s) });
    // Une de plus : la première image dans le vide est déjà comptée.
    s.coyote = p.jump.coyote_frames + 1; s.slide = p.wall.slide_frames; s.stamina = p.climb.stamina; s.fall_cap = p.gravity.max_fall; s.fling = false; s.last = -1;
    if (s.refill_wait <= 0) s.dashes = 1;
  } else if (s.coyote > 0) s.coyote--;
  if (s.dash_cooldown > 0) s.dash_cooldown--;
  if (s.refill_wait > 0) s.refill_wait--;
}

function startDash(w: World, s: State, input: Input, events?: GameEvent[]): void {
  if (s.dash_buffer <= 0 || s.dashes <= 0 || s.dash_cooldown > 0) return;
  const d = w.physics.dash, dx = input.h || (input.v ? 0 : s.face), dy = input.v, n = dx && dy ? Math.sqrt(2) : 1;
  if (s.rope >= 0) release(w, s, false, events);
  s.dash_buffer = 0; s.dashes--;
  s.dash = d.frames; s.dash_cooldown = d.cooldown_frames; s.refill_wait = d.ground_refill_frames;
  s.dash_x = dx / n; s.dash_y = dy / n;
  // Un élan plus rapide que le dash, dans le même sens, est conservé.
  const v = s.dash_x * d.speed;
  if (!(s.vx * v > 0 && Math.abs(s.vx) > Math.abs(v))) s.vx = v;
  s.vy = s.dash_y * d.speed;
  s.hold = 0; s.lock = 0; s.rx = 0; s.ry = 0; s.fling = false;
  events?.push({ type: "dash", ...at(w, s), dx, dy });
}

function keepDashing(w: World, s: State, events?: GameEvent[]): void {
  const p = w.physics;
  // Saut pendant un dash au ras du sol : on garde presque toute la vitesse.
  if (s.jump_buffer > 0 && s.coyote > 0 && s.dash_x !== 0 && s.dash_y >= 0) {
    s.vx = Math.sign(s.dash_x) * p.dash.jump_out_speed; s.vy = -p.jump.speed;
    s.hold = p.jump.hold_frames; s.coyote = 0; s.dash = 0; s.jump_buffer = 0;
    events?.push({ type: "jump", ...at(w, s) });
  } else if (--s.dash === 0) {
    if (Math.abs(s.vx) <= p.dash.speed) s.vx = s.dash_x * p.dash.end_speed;
    s.vy = s.dash_y * p.dash.end_speed * (s.dash_y < 0 ? p.dash.end_up_factor : 1);
  }
}

/** Prise au mur : renvoie vrai si elle décide du mouvement de cette image. */
function climb(w: World, s: State, input: Input, events?: GameEvent[]): boolean {
  const p = w.physics, c = p.climb, before = s.grip;
  s.grip = 0;
  // On s'agrippe en l'air ou au pied du mur, jamais en pleine montée d'un saut.
  if (!input.grab || s.stamina <= 0 || s.lock > 0 || (s.vy < 0 && !before)) return false;
  const side = ([before || s.face, -(before || s.face)] as (1 | -1)[]).find((d) => wallNear(w, s, d));
  if (!side || (s.ground && input.v !== -1)) return false;
  if (!before) events?.push({ type: "grab", ...at(w, s) });
  s.fling = false;
  if (s.jump_buffer > 0) {
    // Vers l'extérieur : saut de mur ordinaire. Sinon, un saut le long du mur, payé en endurance.
    if (input.h === -side) return false;
    s.jump_buffer = 0; s.stamina -= c.jump_cost; s.vx = 0; s.vy = -p.jump.speed; s.hold = p.jump.hold_frames; s.coyote = 0;
    events?.push({ type: "climb-jump", ...at(w, s) });
    return true;
  }
  s.grip = side; s.face = side; s.hold = 0; s.coyote = 0;
  if (!blocked(w, s.x + side, s.y)) moveX(w, s, side);
  s.vx = 0;
  const up = input.v === -1, down = input.v === 1, had = s.stamina;
  s.vy = up ? -c.up_speed : down ? c.down_speed : 0;
  s.stamina -= up ? c.up_cost : down ? 0 : 1;
  if (had > c.tired_at && s.stamina <= c.tired_at) events?.push({ type: "tired", ...at(w, s) });
  // En haut du mur, une petite impulsion pour passer le rebord.
  if (up && !blocked(w, s.x + side, s.y - 4)) { s.vx = side * c.hop_x; s.vy = -c.hop_y; s.grip = 0; s.lock = 8; s.lock_dir = side; }
  return true;
}

function run(w: World, s: State, input: Input, dt: number, events?: GameEvent[]): void {
  const p = w.physics;
  let want: Dir = input.h;
  if (s.lock > 0) { s.lock--; want = s.lock_dir; }
  if (s.fling && s.vx * want < 0) s.fling = false;
  const over = Math.abs(s.vx) > p.run.max_speed && s.vx * want >= 0;
  if (s.fling && (over || !want)) s.vx = toward(s.vx, 0, p.rope.fling_drag * dt);
  else {
    const rate = over && want ? (s.ground ? p.run.overspeed_drag_ground : p.run.overspeed_drag_air) : (s.vx * want < 0 ? p.run.turn_accel : p.run.accel) * (s.ground ? 1 : p.run.air_control);
    s.vx = toward(s.vx, want * p.run.max_speed, rate * dt);
  }
  const held = input.jump;
  if (!s.ground) {
    s.fall_cap = toward(s.fall_cap, input.v === 1 ? p.gravity.fast_fall : p.gravity.max_fall, p.gravity.fast_fall_accel * dt);
    let max = s.fall_cap;
    if (s.vy > 0 && s.slide > 0 && input.h && blocked(w, s.x + input.h, s.y)) { max = p.wall.slide_speed + (p.gravity.max_fall - p.wall.slide_speed) * (1 - s.slide / p.wall.slide_frames); s.slide--; }
    // Près du sommet d'un saut tenu, on flotte un instant : c'est là que l'on vise.
    s.vy = Math.min(max, s.vy + p.gravity.base * ((held || s.fling) && Math.abs(s.vy) < p.gravity.apex_speed ? p.gravity.apex_factor : 1) * dt);
  } else if (s.vy > 0) s.vy = 0;
  if (s.hold > 0) { if (held) { s.vy = Math.min(s.vy, -p.jump.speed); s.hold--; } else s.hold = 0; }
  if (s.jump_buffer <= 0) return;
  if (s.coyote > 0) {
    s.vy = -p.jump.speed; s.coyote = 0; s.vx += input.h * p.jump.forward_boost;
    events?.push({ type: "jump", ...at(w, s) });
  } else {
    const d = [s.face, -s.face].find((q) => wallNear(w, s, q));
    if (!d) return;
    s.vy = -p.jump.speed; s.vx = -d * p.wall.jump_push; s.lock = p.wall.jump_lock_frames; s.lock_dir = -d as Dir; s.slide = p.wall.slide_frames; s.fling = false;
    events?.push({ type: "wall-jump", ...at(w, s) });
  }
  s.jump_buffer = 0; s.hold = p.jump.hold_frames;
}

/** Touche-t-on des épines ? Elles ne blessent pas celui qui s'en éloigne. */
function thorny(w: World, s: State, mx: number, my: number): boolean {
  const { hitbox: { w: bw, h: bh }, spikes: { depth: e, side_margin: m } } = w.physics;
  for (let r = Math.max(0, s.y >> 3); r <= Math.min(w.rows - 1, (s.y + bh - 1) >> 3); r++) for (let c = Math.max(0, s.x >> 3); c <= Math.min(w.cols - 1, (s.x + bw - 1) >> 3); c++) {
    const k = w.thorns[r * w.cols + c];
    if (!k) continue;
    const x = c * TILE, y = r * TILE, [ax, ay, aw, ah] = k === 1 ? [x + m, y + 8 - e, 8 - 2 * m, e] : k === 2 ? [x + m, y, 8 - 2 * m, e] : k === 3 ? [x + 8 - e, y + m, e, 8 - 2 * m] : [x, y + m, e, 8 - 2 * m];
    if (s.x < ax + aw && s.x + bw > ax && s.y < ay + ah && s.y + bh > ay && !((k === 1 && my < 0) || (k === 2 && my > 0) || (k === 3 && mx < 0) || (k === 4 && mx > 0))) return true;
  }
  return false;
}

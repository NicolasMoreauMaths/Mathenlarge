// Moteur du grimpeur : une image de jeu à la fois, 60 par seconde.
//
// Pur et déterministe : le même monde, le même état et les mêmes touches donnent toujours le même résultat.
// Pas d'horloge, pas de hasard, et seulement + − × ÷ √, que tous les navigateurs calculent au bit près.
// C'est ce qui permet de rejouer un essai (le fantôme) en ne gardant que ses touches.

import { applyOp, holds } from "../maths/predicates.ts";
import { blocked, fellOut, hit, inOpening, moveX, moveY, stands, wallNear } from "./collide.ts";
import { isOpen, orbBit, shardBit, shardsLeft } from "./maths/charge.ts";
import { imageOf } from "./maths/mirror.ts";
import { active, count } from "./maths/pulse.ts";
import { hasMomentum, loseMomentum, passGate, stripSpeed } from "./maths/ratio.ts";
import { gravity } from "./maths/sign.ts";
import type { DeathCause, GameEvent, Input, State, World } from "./types.ts";
import { copyState, WIDTH } from "./world.ts";

/** À augmenter dès que le mouvement change : les mesures du robot et les fantômes d'avant ne valent plus. */
export const ENGINE_VERSION = 3;

/** Fait avancer d'une image, sans toucher à l'état reçu. Les évènements de l'image sont ajoutés à « events ». */
export function stepPhysics(w: World, state: State, input: Input, events?: GameEvent[]): State {
  const s = copyState(state);
  advance(w, s, input, events);
  return s;
}

/** Le même calcul, sur place : pour le robot, qui essaie des millions d'images. */
export function advance(w: World, s: State, input: Input, events?: GameEvent[]): void {
  if (s.dead || s.out) return;
  const p = w.rules.physics, { w: bw, h: bh } = p.hitbox, dt = 1 / p.fps;
  const jump = input.jump && !s.jump_held, dash = input.dash && !s.dash_held;
  s.jump_held = input.jump; s.dash_held = input.dash;
  // Le temps attend le premier geste : lire la salle est gratuit.
  if (s.t === 0 && !input.h && !jump && !dash && !(input.grab && input.v)) return;
  const x0 = s.x, y0 = s.y, open = events && w.doors.length ? w.doors.map((d) => isOpen(w, s, d.e)) : null;
  s.t++;
  for (let i = 0; i < s.timers.length; i++) if (s.timers[i]! > 0) s.timers[i]!--;
  // Un appui un peu trop tôt est gardé quelques images.
  if (jump) s.jump_buffer = p.jump.buffer_frames + 1;
  if (dash) s.dash_buffer = p.dash.buffer_frames + 1;

  const g = gravity(w, s);
  if (g !== s.g) { s.g = g; s.coyote = 0; s.hold = 0; s.spring_v = 0; s.fall_cap = p.gravity.max_fall; events?.push({ type: "flip", ...at(w, s), g }); }

  if (s.bubble >= 0) rideBubble(w, s, dt, events);
  else {
    onGround(w, s, events);
    startDash(w, s, input, events);
    if (input.h) s.face = input.h;
    if (s.dash > 0) keepDashing(w, s, events);
    else if (!climb(w, s, input, events)) run(w, s, input, dt, events);
    if (s.dash > 0) s.grip = 0;
    if (moveX(w, s, s.vx * dt)) { s.vx = 0; loseMomentum(s); if (s.dash > 0 && s.dash_y === 0) s.dash = 0; }
    if (moveY(w, s, s.vy * dt)) { s.vy = 0; s.hold = 0; s.spring_v = 0; }
  }
  if (s.jump_buffer > 0) s.jump_buffer--;
  if (s.dash_buffer > 0) s.dash_buffer--;

  const cause = danger(w, s, s.x - x0, s.y - y0);
  if (cause) { s.dead = cause; events?.push({ type: "death", ...at(w, s), cause }); return; }
  touch(w, s, events);
  if (open) w.doors.forEach((d, i) => { if (!open[i] && isOpen(w, s, d.e)) events!.push({ type: "door", x: d.x + d.w / 2, y: d.y + d.h / 2 }); });

  const o = w.exit;
  if ((o.side === "right" && s.x + bw > WIDTH) || (o.side === "left" && s.x < 0) || (o.side === "top" && s.y < 0 && inOpening(w, s.x, s.y)) || (o.side === "bottom" && s.y + bh > w.room.map.length * 8 && inOpening(w, s.x, s.y))) {
    s.out = true;
    events?.push({ type: "exit", ...at(w, s) });
  }
}

const at = (w: World, s: State): { x: number; y: number } => ({ x: s.x + w.rules.physics.hitbox.w / 2, y: s.y + w.rules.physics.hitbox.h / 2 });
const refillDash = (w: World, s: State): void => { s.dashes = Math.max(s.dashes, w.dashes); };

// ── Mouvement ──────────────────────────────────────────────────────────────────

/** Attente dans la bulle, puis translation en ligne droite, exactement du vecteur. */
function rideBubble(w: World, s: State, dt: number, events?: GameEvent[]): void {
  const v = w.rules.physics.vector_bubble, b = w.bubbles[s.bubble]!, { w: bw, h: bh } = w.rules.physics.hitbox;
  if (s.bubble_wait > 0) {
    if (s.jump_buffer > 0 || s.dash_buffer > 0) { s.bubble_wait = 0; s.jump_buffer = 0; s.dash_buffer = 0; } else s.bubble_wait--;
    if (s.bubble_wait > 0) return;
    s.travel = 0; s.rx = 0; s.ry = 0;
  }
  s.travel = Math.min(b.len, s.travel + v.travel_speed * dt);
  const gx = b.x - bw / 2 + (b.tx * s.travel) / b.len, gy = b.y - Math.floor(bh / 2) + (b.ty * s.travel) / b.len;
  const stopped = moveX(w, s, gx - (s.x + s.rx)) || moveY(w, s, gy - (s.y + s.ry));
  if (!stopped && s.travel < b.len) return;
  const f = stopped ? 0 : (v.travel_speed * v.exit_factor) / b.len;
  s.vx = b.tx * f; s.vy = b.ty * f;
  s.timers[w.refills.length + w.crumbles.length + s.bubble] = v.respawn_frames;
  s.bubble = -1; s.hold = 0; s.dash_cooldown = 0;
  refillDash(w, s);
  events?.push({ type: "bubble-out", ...at(w, s) });
}

function onGround(w: World, s: State, events?: GameEvent[]): void {
  const p = w.rules.physics, { w: bw, h: bh } = p.hitbox, was = s.ground;
  s.ground = s.vy * s.g >= 0 && stands(w, s);
  if (s.ground) {
    if (!was) events?.push({ type: "land", ...at(w, s) });
    // Une de plus : la première image dans le vide est déjà comptée.
    s.coyote = p.jump.coyote_frames + 1; s.slide = p.wall.slide_frames; s.stamina = p.climb.stamina; s.spring_v = 0; s.fall_cap = p.gravity.max_fall;
    if (s.refill_wait <= 0) refillDash(w, s);
    for (let i = 0; i < w.crumbles.length; i++) {
      const k = w.refills.length + i, c = w.crumbles[i]!;
      if (s.timers[k] !== 0 || !hit(c, s.x, s.y + s.g, bw, bh)) continue;
      s.timers[k] = p.crumble.respawn_frames + p.crumble.delay_frames;
      events?.push({ type: "crumble", x: c.x + c.w / 2, y: c.y + c.h / 2 });
    }
  } else if (s.coyote > 0) s.coyote--;
  if (s.dash_cooldown > 0) s.dash_cooldown--;
  if (s.refill_wait > 0) s.refill_wait--;
  if (w.rules.infinite_dash && s.dash_cooldown === 0) s.dashes = Math.max(1, s.dashes, w.dashes);

  const strip = s.ground ? w.strips.find((b) => hit(b, s.x, s.y + s.g, bw, bh)) : undefined;
  if (strip) {
    if (!hasMomentum(s)) { s.kn = 1; s.kd = 1; s.gate = -1; events?.push({ type: "strip", ...at(w, s) }); }
    s.lock_dir = strip.dir;
  } else if (s.ground) loseMomentum(s);
}

function startDash(w: World, s: State, input: Input, events?: GameEvent[]): void {
  if (s.dash_buffer <= 0 || s.dashes <= 0 || s.dash_cooldown > 0) return;
  const d = w.rules.physics.dash, dx = input.h || (input.v ? 0 : s.face), dy = input.v, n = dx && dy ? Math.sqrt(2) : 1;
  s.dash_buffer = 0; s.dashes--; s.used++;
  s.dash = d.frames; s.dash_cooldown = d.cooldown_frames; s.refill_wait = d.ground_refill_frames;
  s.dash_x = dx / n; s.dash_y = dy / n;
  // Un élan plus rapide que le dash, dans le même sens, est conservé.
  const v = s.dash_x * d.speed;
  if (!(s.vx * v > 0 && Math.abs(s.vx) > Math.abs(v))) s.vx = v;
  s.vy = s.dash_y * d.speed;
  s.hold = 0; s.spring_v = 0; s.lock = 0; s.rx = 0; s.ry = 0;
  loseMomentum(s);
  events?.push({ type: "dash", ...at(w, s), dx, dy });
  if (w.cycle > 1) events?.push({ type: "count", ...at(w, s), n: count(w, s.used) });
}

function keepDashing(w: World, s: State, events?: GameEvent[]): void {
  const p = w.rules.physics;
  // Saut pendant un dash au ras du sol : on garde presque toute la vitesse.
  if (s.jump_buffer > 0 && s.coyote > 0 && s.dash_x !== 0 && s.dash_y * s.g >= 0) {
    s.vx = Math.sign(s.dash_x) * p.dash.jump_out_speed; s.vy = -s.g * p.jump.speed;
    s.hold = p.jump.hold_frames; s.coyote = 0; s.dash = 0; s.jump_buffer = 0;
    events?.push({ type: "jump", ...at(w, s) });
  } else if (--s.dash === 0) {
    if (Math.abs(s.vx) <= p.dash.speed) s.vx = s.dash_x * p.dash.end_speed;
    s.vy = s.dash_y * p.dash.end_speed * (s.dash_y * s.g < 0 ? p.dash.end_up_factor : 1);
  }
}

/** Prise au mur : renvoie vrai si elle décide du mouvement de cette image. */
function climb(w: World, s: State, input: Input, events?: GameEvent[]): boolean {
  const p = w.rules.physics, c = p.climb, before = s.grip;
  s.grip = 0;
  // On s'agrippe en l'air ou au pied du mur, jamais en pleine montée d'un saut ou d'un ressort.
  if (!input.grab || s.stamina <= 0 || hasMomentum(s) || s.lock > 0 || s.spring_v > 0 || (s.vy * s.g < 0 && !before)) return false;
  const side = ([before || s.face, -(before || s.face)] as (1 | -1)[]).find((d) => wallNear(w, s, d));
  if (!side || (s.ground && !(input.v === -s.g))) return false;
  if (!before) events?.push({ type: "grab", ...at(w, s) });

  if (s.jump_buffer > 0) {
    // Vers l'extérieur : saut de mur ordinaire. Sinon, un saut le long du mur, payé en endurance.
    if (input.h === -side) return false;
    s.jump_buffer = 0; s.stamina -= c.jump_cost; s.vx = 0; s.vy = -s.g * p.jump.speed; s.hold = p.jump.hold_frames; s.spring_v = 0; s.coyote = 0;
    events?.push({ type: "climb-jump", ...at(w, s) });
    return true;
  }
  s.grip = side; s.face = side; s.hold = 0; s.coyote = 0;
  // Se coller au mur : la portée est de quelques pixels.
  if (!blocked(w, s, s.x + side, s.y)) moveX(w, s, side);
  s.vx = 0;
  const up = input.v === -s.g, down = input.v === s.g, had = s.stamina;
  s.vy = up ? -s.g * c.up_speed : down ? s.g * c.down_speed : 0;
  s.stamina -= up ? c.up_cost : down ? 0 : 1;
  if (had > c.tired_at && s.stamina <= c.tired_at) events?.push({ type: "tired", ...at(w, s) });
  // En haut du mur, une petite impulsion pour passer le rebord.
  if (up && !blocked(w, s, s.x + side, s.y - s.g * 4)) { s.vx = side * c.hop_x; s.vy = -s.g * c.hop_y; s.grip = 0; s.lock = 8; s.lock_dir = side; }
  return true;
}
const toward = (v: number, target: number, by: number): number => (v < target ? Math.min(target, v + by) : Math.max(target, v - by));

function run(w: World, s: State, input: Input, dt: number, events?: GameEvent[]): void {
  const p = w.rules.physics;
  if (hasMomentum(s)) s.vx = s.lock_dir * stripSpeed(w, s);
  else {
    let want: number = input.h;
    if (s.lock > 0) { s.lock--; want = s.lock_dir; }
    const over = Math.abs(s.vx) > p.run.max_speed && s.vx * want > 0;
    const rate = over ? (s.ground ? p.run.overspeed_drag_ground : p.run.overspeed_drag_air) : (s.vx * want < 0 ? p.run.turn_accel : p.run.accel) * (s.ground ? 1 : p.run.air_control);
    s.vx = toward(s.vx, want * p.run.max_speed, rate * dt);
  }

  // En hauteur, on compte dans le sens de la pesanteur : « fall » positif quand on tombe, au sol comme au plafond.
  let fall = s.vy * s.g;
  const held = input.jump || s.spring_v > 0;
  if (!s.ground) {
    s.fall_cap = toward(s.fall_cap, input.v === s.g ? p.gravity.fast_fall : p.gravity.max_fall, p.gravity.fast_fall_accel * dt);
    let max = s.fall_cap;
    if (fall > 0 && s.slide > 0 && input.h && blocked(w, s, s.x + input.h, s.y)) { max = p.wall.slide_speed + (p.gravity.max_fall - p.wall.slide_speed) * (1 - s.slide / p.wall.slide_frames); s.slide--; }
    // Près du sommet d'un saut tenu, on flotte un instant : c'est là que l'on vise.
    fall = Math.min(max, fall + p.gravity.base * (held && Math.abs(fall) < p.gravity.apex_speed ? p.gravity.apex_factor : 1) * dt);
  } else if (fall > 0) fall = 0;
  if (s.hold > 0) { if (held) { fall = Math.min(fall, -(s.spring_v || p.jump.speed)); s.hold--; } else s.hold = 0; }

  if (s.jump_buffer > 0) {
    if (s.coyote > 0) {
      fall = -p.jump.speed; s.coyote = 0;
      if (!hasMomentum(s)) s.vx += input.h * p.jump.forward_boost;
      events?.push({ type: "jump", ...at(w, s) });
      jumped(w, s);
    } else for (const d of [s.face, -s.face]) if (wallNear(w, s, d)) {
      fall = -p.jump.speed; s.vx = -d * p.wall.jump_push; s.lock = p.wall.jump_lock_frames; s.lock_dir = -d; s.slide = p.wall.slide_frames;
      loseMomentum(s);
      events?.push({ type: "wall-jump", ...at(w, s) });
      jumped(w, s);
      break;
    }
  }
  s.vy = fall * s.g;
}
function jumped(w: World, s: State): void { s.jump_buffer = 0; s.hold = w.rules.physics.jump.hold_frames; s.spring_v = 0; }

// ── Contacts ───────────────────────────────────────────────────────────────────

/** Ce qui tue à la position atteinte. Des pics ne blessent pas celui qui s'en éloigne. */
function danger(w: World, s: State, mx: number, my: number): DeathCause | null {
  const { w: bw, h: bh } = w.rules.physics.hitbox;
  if (fellOut(s)) return "fall";
  if (w.rules.invulnerable) return null;
  for (const k of w.spikes) {
    if (!hit(k, s.x, s.y, bw, bh)) continue;
    if (!((k.dir === "up" && my < 0) || (k.dir === "down" && my > 0) || (k.dir === "left" && mx < 0) || (k.dir === "right" && mx > 0))) return "spikes";
  }
  for (const b of w.beams) if (hit(b, s.x, s.y, bw, bh) && active(w, b.on, s.used)) return "beam";
  if (w.echoes.length) { const q = imageOf(w, s.x + bw / 2, s.y + bh / 2); for (const b of w.echoes) if (hit(b, q.x - bw / 2, q.y - bh / 2, bw, bh)) return "echo"; }
  return null;
}

function touch(w: World, s: State, events?: GameEvent[]): void {
  const p = w.rules.physics, { w: bw, h: bh } = p.hitbox;
  /** Le point q est-il à moins de r pixels du rectangle centré en (x, y) ? */
  const near = (q: { x: number; y: number }, r: number, x = s.x + bw / 2, y = s.y + bh / 2) => {
    const dx = Math.max(0, Math.abs(q.x - x) - bw / 2), dy = Math.max(0, Math.abs(q.y - y) - bh / 2);
    return dx * dx + dy * dy < r * r;
  };
  if (w.shards.length) {
    const q = imageOf(w, s.x + bw / 2, s.y + bh / 2);
    w.shards.forEach((d, i) => {
      if (s.taken & shardBit(i) || !(d.by_image ? near(d, p.shard.radius, q.x, q.y) : near(d, p.shard.radius))) return;
      s.taken |= shardBit(i);
      events?.push({ type: "shard", x: d.x, y: d.y, left: shardsLeft(w, s) });
    });
  }
  for (let i = 0; i < w.orbs.length; i++) {
    const o = w.orbs[i]!, bit = orbBit(w, i);
    if (s.taken & bit || !near(o, p.charge_orb.radius)) continue;
    s.taken |= bit; s.charge = applyOp(o.op, s.charge);
    if (o.refills) refillDash(w, s);
    events?.push({ type: "orb", x: o.x, y: o.y, charge: s.charge, refills: o.refills });
  }
  if (w.berry && s.berry === "there") {
    const b = w.berry, q = { x: b.x * 8, y: b.y * 8 };
    if (b.kind === "fraise-ailee" && s.used > 0) { s.berry = "flown"; events?.push({ type: "berry-flown", ...q }); }
    else if (near(q, p.shard.radius) && (!b.condition || holds(b.condition.when, b.condition.on === "count" ? count(w, s.used) : s.charge))) { s.berry = "held"; events?.push({ type: "berry", ...q }); }
  }
  for (let i = 0; i < w.refills.length; i++) {
    const full = Math.max(1, w.dashes), r = w.refills[i]!;
    if (s.timers[i] !== 0 || s.dashes >= full || !near(r, p.refill.radius)) continue;
    s.dashes = full; s.timers[i] = p.refill.respawn_frames;
    events?.push({ type: "refill", x: r.x, y: r.y });
  }
  if (s.bubble < 0) for (let i = 0; i < w.bubbles.length; i++) {
    const b = w.bubbles[i]!;
    // Il faut vraiment entrer dans la bulle, pas l'effleurer.
    if (s.timers[w.refills.length + w.crumbles.length + i] !== 0 || !near(b, p.vector_bubble.radius - 4)) continue;
    s.bubble = i; s.bubble_wait = p.vector_bubble.hold_frames; s.dash = 0; s.vx = 0; s.vy = 0; s.hold = 0; s.spring_v = 0;
    loseMomentum(s);
    // Recalé au centre : la translation part toujours du même point.
    s.x = Math.round(b.x - bw / 2); s.y = Math.round(b.y - Math.floor(bh / 2)); s.rx = 0; s.ry = 0;
    events?.push({ type: "bubble-in", x: b.x, y: b.y });
    break;
  }
  for (const q of w.springs) {
    const up = q.e.dir === "up";
    if (up ? !(s.vy >= 0 && hit({ x: q.x, y: q.y + 3, w: 8, h: 5 }, s.x, s.y, bw, bh)) : !hit({ x: q.x + (q.e.dir === "right" ? 0 : 4), y: q.y - 4, w: 4, h: 16 }, s.x, s.y, bw, bh)) continue;
    s.dash = 0; s.coyote = 0;
    // En plein élan, le tremplin transforme le dash en vol : seul le coefficient décide où l'on retombe.
    if (up && hasMomentum(s)) s.dashes = 0; else refillDash(w, s);
    if (up) { s.vy = -p.spring[q.e.power]; s.hold = p.jump.hold_frames; s.spring_v = p.spring[q.e.power]; }
    else { s.vx = (q.e.dir === "right" ? 1 : -1) * p.spring.side_push; s.vy = -p.spring.side_lift; s.hold = 4; s.spring_v = p.spring.side_lift; loseMomentum(s); }
    events?.push({ type: "spring", x: q.x + 4, y: q.y + 4 });
    break;
  }
  if (hasMomentum(s)) {
    let inside = -1;
    for (let i = 0; i < w.gates.length; i++) if (hit(w.gates[i]!, s.x, s.y, bw, bh)) inside = i;
    if (passGate(w, s, inside)) events?.push({ type: "gate", ...at(w, s), k: { num: s.kn, den: s.kd } });
  }
}

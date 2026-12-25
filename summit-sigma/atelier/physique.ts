// Physique d'essai de l'atelier : elle sert UNIQUEMENT à vérifier que les salles sont franchissables
// et à mesurer des temps. Le moteur du jeu (src/engine/stepPhysics.ts) est l'affaire de l'étape 2.

import type { Room } from "../src/schemas/chapters.ts";
import { COLS, ROWS, TILE } from "../src/schemas/common.ts";
import type { EntityOf } from "../src/schemas/entities.ts";
import type { Physics } from "../src/schemas/physics.ts";
import { image, vectorValue } from "../src/maths/geometry.ts";
import { applyOp, holds } from "../src/maths/predicates.ts";
import { evalExpr } from "../src/maths/sign.ts";
import { ratioValue } from "../src/maths/ratio.ts";

export const W = COLS * TILE, H = ROWS * TILE;
type Box = { x: number; y: number; w: number; h: number };
const box = (e: { x: number; y: number; w: number; h: number }): Box => ({ x: e.x * TILE, y: e.y * TILE, w: e.w * TILE, h: e.h * TILE });
const hit = (a: Box, x: number, y: number, w: number, h: number) => x < a.x + a.w && x + w > a.x && y < a.y + a.h && y + h > a.y;

export type Input = { h: -1 | 0 | 1; v: -1 | 0 | 1; jump: boolean; dash: boolean };

export type State = {
  x: number; y: number; rx: number; ry: number; vx: number; vy: number; g: 1 | -1; face: 1 | -1;
  ground: boolean; coyote: number; hold: number; auto: boolean; dashT: number; dx: number; dy: number; dashes: number; cd: number; refillCd: number;
  lockT: number; lockDir: number; slide: number;
  /** Élan verrouillé : coefficient, ou 0 hors d'une piste. */
  k: number; gateIn: number;
  bubble: number; bubbleT: number; tx: number; ty: number; travel: number;
  jumpHeld: boolean; dashHeld: boolean;
  t: number; mask: number; charge: number; timers: number[];
  dead: boolean; out: boolean; used: number;
  /** Vitesse du dernier ressort touché. */
  springV: number;
};

/** Pour les contre-épreuves : on retire une mécanique et on regarde si la salle devient infranchissable. */
export type Without = Partial<Record<"pulse" | "sign" | "vector" | "mirror" | "ratio" | "charge", boolean>>;

export class World {
  readonly solid = new Uint8Array(COLS * ROWS);
  readonly oneWay = new Uint8Array(COLS * ROWS);
  readonly spikes: (Box & { dir: string })[] = [];
  readonly blocks: Box[] = [];
  readonly pulseBlocks: (Box & { on: boolean[] })[] = [];
  readonly beams: (Box & { on: boolean[] })[] = [];
  readonly doors: (Box & { e: EntityOf<"door"> })[] = [];
  readonly crumbles: Box[] = [];
  readonly strips: (Box & { dir: number })[] = [];
  readonly gates: (Box & { k: number })[] = [];
  readonly fields: (Box & { e: EntityOf<"sign-field"> })[] = [];
  readonly springs: (Box & { e: EntityOf<"spring"> })[] = [];
  readonly refills: { x: number; y: number }[] = [];
  readonly bubbles: { x: number; y: number; tx: number; ty: number; id: string }[] = [];
  readonly echoes: Box[] = [];
  readonly shards: { x: number; y: number; image: boolean }[] = [];
  readonly orbs: { x: number; y: number; e: EntityOf<"charge-orb"> }[] = [];
  readonly cycle: number;
  readonly spawn: { x: number; y: number };
  readonly room: Room;
  readonly p: Physics;
  readonly beat: number;
  /** Fraise à prendre avant de sortir (facultatif). */
  goal: { x: number; y: number; ok: (s: State, n: number) => boolean } | null = null;

  constructor(room: Room, p: Physics, beat: number, without: Without = {}) {
    this.room = room; this.p = p; this.beat = beat;
    this.cycle = without.pulse ? 1 : room.pulse?.cycle ?? 1;
    const d = p.spikes.depth, m = p.spikes.side_margin;
    const addSpikes = (x: number, y: number, w: number, h: number, dir: string) => {
      if (dir === "up") this.spikes.push({ x: x + m, y: y + h - d, w: w - 2 * m, h: d, dir });
      if (dir === "down") this.spikes.push({ x: x + m, y, w: w - 2 * m, h: d, dir });
      if (dir === "left") this.spikes.push({ x: x + w - d, y: y + m, w: d, h: h - 2 * m, dir });
      if (dir === "right") this.spikes.push({ x, y: y + m, w: d, h: h - 2 * m, dir });
    };
    let sx = 0, sy = 0;
    room.map.forEach((row, r) => [...row].forEach((c, i) => {
      if (c === "#") this.solid[r * COLS + i] = 1;
      if (c === "=") this.oneWay[r * COLS + i] = 1;
      const dir = { "^": "up", v: "down", "<": "left", ">": "right" }[c];
      if (dir) addSpikes(i * TILE, r * TILE, TILE, TILE, dir);
      if (c === "S") { sx = i * TILE; sy = (r + 1) * TILE - p.hitbox.h; }
    }));
    this.spawn = { x: sx, y: sy };
    const beats = (when: Parameters<typeof holds>[0]) => Array.from({ length: this.cycle + 1 }, (_, n) => n > 0 && holds(when, n));
    const u = room.frame?.unit ?? 1;
    for (const e of room.entities) {
      switch (e.kind) {
        case "refill": this.refills.push({ x: e.x * TILE, y: e.y * TILE }); break;
        case "spring": this.springs.push({ x: e.x * TILE, y: e.y * TILE, w: TILE, h: TILE, e }); break;
        case "crumble": this.crumbles.push(box(e)); break;
        case "spikes": addSpikes(e.x * TILE, e.y * TILE, e.w * TILE, e.h * TILE, e.dir); break;
        case "block": this.blocks.push(box(e)); break;
        case "pulse-block": if (!without.pulse) this.pulseBlocks.push({ ...box(e), on: beats(e.when) }); break;
        case "pulse-beam": this.beams.push({ ...box(e), on: beats(e.when).map((b, n) => b || (!!without.pulse && n > 0)) }); break;
        case "sign-field": if (!without.sign) this.fields.push({ ...box(e), e }); break;
        case "vector-bubble": {
          const v = vectorValue(e.vector, room.points ?? {}, room.vectors ?? {});
          if (v && !without.vector) this.bubbles.push({ x: e.x * TILE, y: e.y * TILE, tx: v.a * u * TILE, ty: -v.b * u * TILE, id: e.id });
          break;
        }
        case "echo-hazard": this.echoes.push(box(e)); break;
        case "shard": this.shards.push({ x: e.x * TILE, y: e.y * TILE, image: e.by === "image" && !without.mirror }); break;
        case "hidden-platform": if (!without.mirror) this.blocks.push(box(e)); break;
        case "launch-strip": this.strips.push({ ...box({ ...e, h: 1 }), dir: e.dir === "right" ? 1 : -1 }); break;
        case "ratio-gate": { const f = ratioValue(e.ratio); this.gates.push({ ...box(e), k: without.ratio ? 1 : f.num / f.den }); break; }
        case "charge-orb": this.orbs.push({ x: e.x * TILE, y: e.y * TILE, e: without.charge ? { ...e, op: { type: "multiply", value: 1 } } : e }); break;
        case "door": this.doors.push({ ...box(e), e }); break;
        case "ratio-mark": break;
      }
    }
  }

  start(phase = 0): State {
    return {
      x: this.spawn.x, y: this.spawn.y, rx: 0, ry: 0, vx: 0, vy: 0, g: 1, face: this.room.entry.side === "right" ? -1 : 1,
      ground: true, coyote: 0, hold: 0, auto: false, dashT: 0, dx: 0, dy: 0, dashes: this.room.dashes, cd: 0, refillCd: 0, lockT: 0, lockDir: 0, slide: this.p.wall.slide_frames,
      k: 0, gateIn: -1, bubble: -1, bubbleT: 0, tx: 0, ty: 0, travel: 0, jumpHeld: false, dashHeld: false,
      t: phase, mask: 0, charge: this.room.charge_start ?? 0, timers: new Array(this.refills.length + this.crumbles.length + this.bubbles.length).fill(0),
      dead: false, out: false, used: 0, springV: 0,
    };
  }
  /** Numéro du battement, de 1 à « cycle ». */
  count(t: number): number { return this.cycle === 1 ? 1 : ((Math.floor(t / this.beat) + (this.room.pulse?.start ?? 1) - 1) % this.cycle) + 1; }
  shardBit(i: number): number { return 1 << i; }
  orbBit(i: number): number { return 1 << (this.shards.length + i); }
  get goalBit(): number { return 1 << (this.shards.length + this.orbs.length); }

  private inOpening(x: number, y: number): boolean {
    const o = this.room.exit, { w, h } = this.p.hitbox;
    return o.side === "left" || o.side === "right" ? y >= o.from * TILE && y + h <= o.to * TILE : x >= o.from * TILE && x + w <= o.to * TILE;
  }
  blocked(s: State, x: number, y: number): boolean {
    const { w, h } = this.p.hitbox;
    if (x < 0) return !(this.room.exit.side === "left" && this.inOpening(x, y));
    if (x + w > W) return !(this.room.exit.side === "right" && this.inOpening(x, y));
    if (y < -14) return true;
    const c0 = Math.max(0, x >> 3), c1 = Math.min(COLS - 1, (x + w - 1) >> 3), r0 = Math.max(0, y >> 3), r1 = Math.min(ROWS - 1, (y + h - 1) >> 3);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (this.solid[r * COLS + c]) return true;
    for (const b of this.blocks) if (hit(b, x, y, w, h)) return true;
    for (const b of this.strips) if (hit(b, x, y, w, h)) return true;
    // Un bloc qui apparaît sur le joueur reste traversable jusqu'à ce qu'il en sorte.
    const solidNow = (b: Box) => hit(b, x, y, w, h) && !hit(b, s.x, s.y, w, h);
    if (this.pulseBlocks.length) { const n = this.count(s.t); for (const b of this.pulseBlocks) if (b.on[n] && solidNow(b)) return true; }
    for (let i = 0; i < this.crumbles.length; i++) { const t = s.timers[this.refills.length + i]!; if ((t === 0 || t > this.p.crumble.respawn_frames) && solidNow(this.crumbles[i]!)) return true; }
    for (const d of this.doors) if (!this.open(s, d.e) && solidNow(d)) return true;
    return false;
  }
  open(s: State, e: EntityOf<"door">): boolean {
    if (e.opens.type === "charge") return holds(e.opens.when, s.charge);
    const all = (1 << this.shards.length) - 1;
    return (s.mask & all) === all;
  }
  /** Passerelle : ne porte que si les pieds étaient au-dessus. */
  private ledge(x: number, y: number): boolean {
    const { w, h } = this.p.hitbox, feet = y + h;
    if ((feet - 1) % TILE !== 0) return false;
    const r = (feet - 1) / TILE;
    if (r < 0 || r >= ROWS) return false;
    for (let c = Math.max(0, x >> 3); c <= Math.min(COLS - 1, (x + w - 1) >> 3); c++) if (this.oneWay[r * COLS + c]) return true;
    return false;
  }
  stands(s: State): boolean { return this.blocked(s, s.x, s.y + s.g) || (s.g === 1 && this.ledge(s.x, s.y + 1)); }

  private moveX(s: State, amount: number): boolean {
    s.rx += amount;
    let n = Math.round(s.rx); s.rx -= n;
    const d = Math.sign(n);
    for (; n !== 0; n -= d) {
      if (this.blocked(s, s.x + d, s.y)) {
        if (s.dashT > 0 && s.dy === 0) {
          let fixed = false;
          for (let k = 1; k <= this.p.corner_correction.dash_px && !fixed; k++) for (const q of [-k, k]) if (!this.blocked(s, s.x, s.y + q) && !this.blocked(s, s.x + d, s.y + q)) { s.y += q; s.x += d; fixed = true; break; }
          if (fixed) continue;
        }
        s.rx = 0;
        return true;
      }
      s.x += d;
    }
    return false;
  }
  private moveY(s: State, amount: number): boolean {
    s.ry += amount;
    let n = Math.round(s.ry); s.ry -= n;
    const d = Math.sign(n);
    for (; n !== 0; n -= d) {
      if (this.blocked(s, s.x, s.y + d) || (d === 1 && s.g === 1 && this.ledge(s.x, s.y + 1))) {
        if (d === -s.g) {
          let fixed = false;
          for (let k = 1; k <= this.p.corner_correction.jump_px && !fixed; k++) for (const q of [-k, k]) if (!this.blocked(s, s.x + q, s.y) && !this.blocked(s, s.x + q, s.y + d)) { s.x += q; s.y += d; fixed = true; break; }
          if (fixed) continue;
        }
        s.ry = 0;
        return true;
      }
      s.y += d;
    }
    return false;
  }

  copy(s: State): State { return { ...s, timers: s.timers.length ? s.timers.slice() : s.timers }; }
  /** Avance d'une image. Modifie « s » : en faire une copie avant pour garder l'état d'avant. */
  step(s: State, input: Input): State {
    const p = this.p, dt = 1 / p.fps, prev = { x: s.x, y: s.y };
    const { w, h } = p.hitbox;
    s.t++;
    const jump = input.jump && !s.jumpHeld, dash = input.dash && !s.dashHeld;
    s.jumpHeld = input.jump; s.dashHeld = input.dash;
    for (let i = 0; i < s.timers.length; i++) if (s.timers[i]! > 0) s.timers[i]!--;

    // Pesanteur
    let g: 1 | -1 = 1;
    for (const f of this.fields) {
      const cx = s.x + w / 2, cy = s.y + h / 2;
      if (cx < f.x || cx >= f.x + f.w || cy < f.y || cy >= f.y + f.h) continue;
      const fr = this.room.frame!, v = evalExpr(f.e.expr, f.e.variable === "x" ? (cx / TILE - fr.col) / fr.unit : (fr.row - cy / TILE) / fr.unit);
      g = v > 0 ? 1 : v < 0 ? -1 : s.g;
      break;
    }
    if (g !== s.g) { s.g = g; s.coyote = 0; s.hold = 0; s.auto = false; }

    // Bulle : attente, puis translation en ligne droite
    if (s.bubble >= 0) {
      const b = this.bubbles[s.bubble]!;
      if (s.bubbleT > 0) {
        s.bubbleT = jump || dash ? 0 : s.bubbleT - 1;
        if (s.bubbleT > 0) return this.touch(s, prev);
        s.travel = 0; s.rx = 0; s.ry = 0;
      }
      const len = Math.hypot(b.tx, b.ty), next = Math.min(len, s.travel + p.vector_bubble.travel_speed * dt);
      const gx = b.x - w / 2 + (b.tx * next) / len, gy = b.y - 5 + (b.ty * next) / len;
      const stop = this.moveX(s, gx - (s.x + s.rx)) || this.moveY(s, gy - (s.y + s.ry));
      s.travel = next;
      if (stop || next >= len) {
        const f = stop ? 0 : p.vector_bubble.travel_speed * p.vector_bubble.exit_factor;
        s.vx = (b.tx / len) * f; s.vy = (b.ty / len) * f;
        s.timers[this.refills.length + this.crumbles.length + s.bubble] = p.vector_bubble.respawn_frames;
        s.bubble = -1; s.dashes = Math.max(s.dashes, this.room.dashes); s.hold = 0; s.cd = 0;
      }
      return this.touch(s, prev);
    }

    s.ground = this.stands(s) && s.vy * s.g >= 0;
    if (s.ground) {
      s.coyote = p.jump.coyote_frames; s.slide = p.wall.slide_frames;
      if (s.refillCd <= 0) s.dashes = Math.max(s.dashes, this.room.dashes);
      for (let i = 0; i < this.crumbles.length; i++) if (s.timers[this.refills.length + i] === 0 && hit(this.crumbles[i]!, s.x, s.y + s.g, w, h)) s.timers[this.refills.length + i] = p.crumble.respawn_frames + p.crumble.delay_frames;
    } else if (s.coyote > 0) s.coyote--;
    if (s.cd > 0) s.cd--;
    if (s.refillCd > 0) s.refillCd--;

    // Piste de lancement
    const strip = s.ground ? this.strips.find((b) => hit(b, s.x, s.y + s.g, w, h)) : undefined;
    if (strip) { if (s.k === 0) { s.k = 1; s.gateIn = -1; } s.lockDir = strip.dir; } else if (s.ground) s.k = 0;

    // Dash
    if (dash && s.dashes > 0 && s.cd <= 0) {
      s.dashes--; s.used++; s.dashT = p.dash.frames; s.cd = p.dash.cooldown_frames; s.refillCd = p.dash.ground_refill_frames;
      let dx: number = input.h, dy: number = input.v;
      if (!dx && !dy) dx = s.face;
      const n = Math.hypot(dx, dy);
      s.dx = dx / n; s.dy = dy / n; s.k = 0;
      const speed = s.dx * p.dash.speed;
      s.vx = Math.sign(s.vx) === Math.sign(speed) && Math.abs(s.vx) > Math.abs(speed) ? s.vx : speed;
      s.vy = s.dy * p.dash.speed; s.hold = 0; s.auto = false; s.lockT = 0; s.rx = 0; s.ry = 0;
    }
    if (input.h) s.face = input.h;

    if (s.dashT > 0) {
      if (jump && s.coyote > 0 && s.dx !== 0 && s.dy * s.g >= 0) {
        s.vx = Math.sign(s.dx) * p.dash.jump_out_speed; s.vy = -s.g * p.jump.speed; s.hold = p.jump.hold_frames; s.coyote = 0; s.dashT = 0;
      } else if (--s.dashT === 0) {
        s.vx = Math.abs(s.vx) > p.dash.speed ? s.vx : s.dx * p.dash.end_speed;
        s.vy = s.dy * p.dash.end_speed * (s.dy * s.g < 0 ? p.dash.end_up_factor : 1);
      }
    } else {
      // Horizontal
      if (s.k > 0) s.vx = s.lockDir * Math.min(p.launch_strip.max_speed, p.launch_strip.speed * s.k);
      else {
        let want: number = input.h;
        if (s.lockT > 0) { s.lockT--; want = s.lockDir; }
        const air = s.ground ? 1 : p.run.air_control, target = want * p.run.max_speed;
        const over = Math.abs(s.vx) > p.run.max_speed && Math.sign(s.vx) === want;
        const rate = over ? (s.ground ? p.run.overspeed_drag_ground : p.run.overspeed_drag_air) : (want && Math.sign(s.vx) === -want ? p.run.turn_accel : p.run.accel) * air;
        const gap = target - s.vx;
        s.vx += Math.sign(gap) * Math.min(Math.abs(gap), rate * dt);
      }
      // Vertical (dans le sens de la pesanteur)
      let fall = s.vy * s.g;
      if (!s.ground) {
        const wall = input.h && this.blocked(s, s.x + input.h, s.y);
        let max = p.gravity.max_fall;
        if (wall && fall > 0 && s.slide > 0) { max = p.wall.slide_speed + (p.gravity.max_fall - p.wall.slide_speed) * (1 - s.slide / p.wall.slide_frames); s.slide--; }
        else if (input.v === s.g) max = p.gravity.fast_fall;
        const mult = Math.abs(fall) < p.gravity.apex_speed && (input.jump || s.auto) ? p.gravity.apex_factor : 1;
        fall = Math.min(max, fall + p.gravity.base * mult * dt);
      } else if (fall > 0) fall = 0;
      if (s.hold > 0) { if (input.jump || s.auto) { fall = Math.min(fall, -(s.auto ? this.springSpeed(s) : p.jump.speed)); s.hold--; } else s.hold = 0; }
      if (jump) {
        if (s.coyote > 0) { fall = -p.jump.speed; s.coyote = 0; s.hold = p.jump.hold_frames; s.auto = false; if (s.k === 0) s.vx += input.h * p.jump.forward_boost; }
        else for (const d of [s.face, -s.face]) {
          let near = false;
          for (let q = 1; q <= p.wall.reach && !near; q++) near = this.blocked(s, s.x + d * q, s.y);
          if (near) { fall = -p.jump.speed; s.vx = -d * p.wall.jump_push; s.lockT = p.wall.jump_lock_frames; s.lockDir = -d; s.hold = p.jump.hold_frames; s.auto = false; s.slide = p.wall.slide_frames; s.k = 0; break; }
        }
      }
      s.vy = fall * s.g;
    }
    if (this.moveX(s, s.vx * dt)) { s.vx = 0; s.k = 0; if (s.dashT > 0 && s.dy === 0) s.dashT = 0; }
    if (this.moveY(s, s.vy * dt)) { s.vy = 0; s.hold = 0; s.auto = false; }
    return this.touch(s, prev);
  }
  private springSpeed(s: State): number { return s.springV || this.p.spring.normal; }

  /** Tout ce que l'on touche en arrivant à la nouvelle position. */
  private touch(s: State, prev: { x: number; y: number }): State {
    const p = this.p, { w, h } = p.hitbox, cx = s.x + w / 2, cy = s.y + h / 2, n = this.count(s.t);
    const near = (q: { x: number; y: number }, r: number, x = cx, y = cy) => Math.hypot(Math.max(0, Math.abs(q.x - x) - w / 2), Math.max(0, Math.abs(q.y - y) - h / 2)) < r;
    // Dangers
    const mx = s.x - prev.x, my = s.y - prev.y;
    for (const k of this.spikes) {
      if (!hit(k, s.x, s.y, w, h)) continue;
      if ((k.dir === "up" && my < 0) || (k.dir === "down" && my > 0) || (k.dir === "left" && mx < 0) || (k.dir === "right" && mx > 0)) continue;
      s.dead = true; return s;
    }
    for (const b of this.beams) if (b.on[n] && hit(b, s.x, s.y, w, h)) { s.dead = true; return s; }
    if (s.y > H + 4 || (s.g === -1 && s.y <= -14)) { s.dead = true; return s; }
    let ix = cx, iy = cy;
    if (this.room.mirror) {
      const f = this.room.frame!, u = f.unit * TILE;
      const q = image(this.room.mirror, { x: (cx - f.col * TILE) / u, y: (f.row * TILE - cy) / u });
      ix = q.x * u + f.col * TILE; iy = f.row * TILE - q.y * u;
      for (const b of this.echoes) if (hit(b, ix - w / 2, iy - h / 2, w, h)) { s.dead = true; return s; }
    }
    // Objets
    for (let i = 0; i < this.shards.length; i++) { const q = this.shards[i]!; if (!(s.mask & this.shardBit(i)) && near(q, p.shard.radius, q.image ? ix : cx, q.image ? iy : cy)) s.mask |= this.shardBit(i); }
    for (let i = 0; i < this.orbs.length; i++) {
      const q = this.orbs[i]!;
      if (s.mask & this.orbBit(i) || !near(q, p.charge_orb.radius)) continue;
      s.mask |= this.orbBit(i); s.charge = applyOp(q.e.op, s.charge);
      if (q.e.refills) { s.dashes = Math.max(s.dashes, this.room.dashes); }
    }
    if (this.goal && !(s.mask & this.goalBit) && near(this.goal, p.shard.radius) && this.goal.ok(s, n)) s.mask |= this.goalBit;
    for (let i = 0; i < this.refills.length; i++) if (s.timers[i] === 0 && s.dashes < Math.max(1, this.room.dashes) && near(this.refills[i]!, p.refill.radius)) { s.dashes = Math.max(1, this.room.dashes); s.timers[i] = p.refill.respawn_frames; }
    if (s.bubble < 0) for (let i = 0; i < this.bubbles.length; i++) {
      const b = this.bubbles[i]!;
      if (s.timers[this.refills.length + this.crumbles.length + i] !== 0 || !near(b, p.vector_bubble.radius - 4)) continue;
      s.bubble = i; s.bubbleT = p.vector_bubble.hold_frames; s.dashT = 0; s.vx = 0; s.vy = 0; s.k = 0; s.hold = 0;
      // Recalage au centre de la bulle : la translation part toujours du même point.
      s.x = Math.round(b.x - w / 2); s.y = Math.round(b.y - 5); s.rx = 0; s.ry = 0;
      break;
    }
    for (const q of this.springs) {
      const up = q.e.dir === "up";
      if (up ? !(s.vy >= 0 && hit({ x: q.x, y: q.y + 3, w: 8, h: 5 }, s.x, s.y, w, h)) : !hit({ x: q.x + (q.e.dir === "right" ? 0 : 4), y: q.y - 4, w: 4, h: 16 }, s.x, s.y, w, h)) continue;
      const v = p.spring[q.e.power];
      s.dashT = 0; s.auto = true; s.coyote = 0; s.dashes = Math.max(s.dashes, this.room.dashes);
      if (up) { s.vy = -v; s.hold = p.jump.hold_frames; s.springV = v; }
      else { s.vx = (q.e.dir === "right" ? 1 : -1) * p.spring.side_push; s.vy = -p.spring.side_lift; s.hold = 4; s.springV = p.spring.side_lift; s.k = 0; }
      break;
    }
    if (s.k > 0) {
      let inside = -1;
      for (let i = 0; i < this.gates.length; i++) if (hit(this.gates[i]!, s.x, s.y, w, h)) inside = i;
      if (inside >= 0 && inside !== s.gateIn) s.k *= this.gates[inside]!.k;
      s.gateIn = inside;
    }
    // Sortie
    const o = this.room.exit;
    if ((o.side === "right" && s.x + w > W) || (o.side === "left" && s.x < 0) || (o.side === "top" && s.y < 0 && this.inOpening(s.x, s.y)) || (o.side === "bottom" && s.y + h > H && this.inOpening(s.x, s.y))) {
      if (!this.goal || s.mask & this.goalBit) s.out = true; else s.dead = true;
    }
    return s;
  }
}

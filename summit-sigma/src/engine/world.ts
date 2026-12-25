import { applyVariant } from "../content/resolve.ts";
import { vectorValue } from "../maths/geometry.ts";
import { ratioValue } from "../maths/ratio.ts";
import type { Room, Variant } from "../schemas/chapters.ts";
import type { Collectible } from "../schemas/collectibles.ts";
import { COLS, ROWS, TILE } from "../schemas/common.ts";
import type { PhysicsFile } from "../schemas/physics.ts";
import { truthTable } from "./maths/pulse.ts";
import type { Box, Dir, Rules, State, World } from "./types.ts";

export const WIDTH = COLS * TILE, HEIGHT = ROWS * TILE;
const SPIKES: Record<string, Dir> = { "^": "up", v: "down", "<": "left", ">": "right" };
const box = (e: { x: number; y: number; w: number; h: number }): Box => ({ x: e.x * TILE, y: e.y * TILE, w: e.w * TILE, h: e.h * TILE });

/** Physique de référence, sans aide ni tolérance changée. */
export const plainRules = (file: PhysicsFile): Rules => ({ physics: file.physics, spike_forgiveness: 0, extra_dash: 0, infinite_dash: false, invulnerable: false });

/** Prépare une salle déjà passée par son tirage. */
export function buildWorld(room: Room, rules: Rules, beat: number, berry: Collectible | null = null): World {
  const p = rules.physics, m = p.spikes.side_margin, d = Math.max(1, p.spikes.depth - rules.spike_forgiveness);
  const w: World = {
    room, rules, beat, cycle: room.pulse?.cycle ?? 1, first: room.pulse?.start ?? 1, dashes: room.dashes + rules.extra_dash, spawn: { x: 0, y: 0 }, exit: room.exit,
    solid: new Uint8Array(COLS * ROWS), one_way: new Uint8Array(COLS * ROWS), spikes: [], blocks: [], pulse_blocks: [], beams: [], crumbles: [], doors: [], fields: [], springs: [], refills: [],
    bubbles: [], echoes: [], shards: [], strips: [], gates: [], orbs: [], berry,
  };
  const spikes = (b: Box, dir: Dir) => {
    if (dir === "up") w.spikes.push({ x: b.x + m, y: b.y + b.h - d, w: b.w - 2 * m, h: d, dir });
    if (dir === "down") w.spikes.push({ x: b.x + m, y: b.y, w: b.w - 2 * m, h: d, dir });
    if (dir === "left") w.spikes.push({ x: b.x + b.w - d, y: b.y + m, w: d, h: b.h - 2 * m, dir });
    if (dir === "right") w.spikes.push({ x: b.x, y: b.y + m, w: d, h: b.h - 2 * m, dir });
  };
  room.map.forEach((row, r) => [...row].forEach((c, i) => {
    if (c === "#") w.solid[r * COLS + i] = 1;
    if (c === "=") w.one_way[r * COLS + i] = 1;
    if (SPIKES[c]) spikes({ x: i * TILE, y: r * TILE, w: TILE, h: TILE }, SPIKES[c]);
    if (c === "S") w.spawn = { x: i * TILE, y: (r + 1) * TILE - p.hitbox.h };
  }));
  const u = (room.frame?.unit ?? 1) * TILE;
  for (const e of room.entities) {
    const x = e.x * TILE, y = e.y * TILE;
    switch (e.kind) {
      case "refill": w.refills.push({ x, y }); break;
      case "spring": w.springs.push({ x, y, w: TILE, h: TILE, e }); break;
      case "crumble": w.crumbles.push(box(e)); break;
      case "spikes": spikes(box(e), e.dir); break;
      case "block": case "hidden-platform": w.blocks.push(box(e)); break;
      case "pulse-block": w.pulse_blocks.push({ ...box(e), id: e.id, on: truthTable(e.when, w.cycle) }); break;
      case "pulse-beam": w.beams.push({ ...box(e), id: e.id, on: truthTable(e.when, w.cycle) }); break;
      case "sign-field": w.fields.push({ ...box(e), e }); break;
      case "vector-bubble": {
        const v = vectorValue(e.vector, room.points ?? {}, room.vectors ?? {});
        if (v) { const tx = v.a * u, ty = -v.b * u; w.bubbles.push({ x, y, tx, ty, len: Math.sqrt(tx * tx + ty * ty) }); }
        break;
      }
      case "echo-hazard": w.echoes.push(box(e)); break;
      case "shard": w.shards.push({ x, y, by_image: e.by === "image" }); break;
      case "launch-strip": w.strips.push({ ...box({ ...e, h: 1 }), dir: e.dir === "right" ? 1 : -1 }); break;
      case "ratio-gate": w.gates.push({ ...box(e), ratio: ratioValue(e.ratio) }); break;
      case "charge-orb": w.orbs.push({ x, y, op: e.op, refills: e.refills }); break;
      case "door": w.doors.push({ ...box(e), e }); break;
      case "ratio-mark": break;
    }
  }
  return w;
}
export const buildVariant = (room: Room, variant: Variant, rules: Rules, beat: number, berry: Collectible | null = null): World => buildWorld(applyVariant(room, variant), rules, beat, berry);

/** Le grimpeur au départ de la salle, immobile, le temps à zéro. */
export function spawn(w: World): State {
  const p = w.rules.physics;
  return {
    x: w.spawn.x, y: w.spawn.y, rx: 0, ry: 0, vx: 0, vy: 0, g: 1, face: w.room.entry.side === "right" ? -1 : 1, ground: true,
    coyote: 0, hold: 0, spring_v: 0, jump_buffer: 0, dash_buffer: 0, fall_cap: p.gravity.max_fall,
    dash: 0, dash_x: 0, dash_y: 0, dashes: w.dashes, dash_cooldown: 0, refill_wait: 0, lock: 0, lock_dir: 0, slide: p.wall.slide_frames, stamina: p.climb.stamina, grip: 0,
    kn: 0, kd: 1, gate: -1, bubble: -1, bubble_wait: 0, travel: 0, jump_held: false, dash_held: false,
    t: 0, taken: 0, charge: w.room.charge_start ?? 0, timers: new Array<number>(w.refills.length + w.crumbles.length + w.bubbles.length).fill(0),
    berry: "there", dead: null, out: false, used: 0,
  };
}
export const copyState = (s: State): State => ({ ...s, timers: s.timers.length ? s.timers.slice() : s.timers });

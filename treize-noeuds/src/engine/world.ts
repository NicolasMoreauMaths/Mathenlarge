// Assemble les morceaux du monde bout à bout : le sol de l'un continue celui du précédent.
import { METRE, TILE } from "../schemas/common.ts";
import { DIRS } from "../schemas/world.ts";
import type { Physics, Section } from "../schemas/world.ts";
import type { Layout, Mark, Ring, State, World } from "./types.ts";

export type Placed = { section: Section; /** Colonne et ligne du coin du morceau dans le monde. */ col: number; row: number };
export type Trigger = { scene: string; x: number; ground: boolean; section: string };
export type Built = { world: World; placed: Placed[]; triggers: Trigger[] };

/** Plus petit nombre entier de mètres qui atteint le point : comparaison de carrés, sans racine. */
export function needed(m: Mark): number { let n = 1; while (n * n < m.dx * m.dx + m.dy * m.dy) n++; return n; }

const SKY = 26, ROOT = 14;
export function buildWorld(physics: Physics, sections: Section[]): Built {
  // Première passe : la hauteur de chaque morceau, pour que les sols se rejoignent.
  const placed: Placed[] = []; let col = 0, ground = 0, top = 0, bottom = 0;
  for (const s of sections) {
    const row = ground - s.sol[0]![1];
    placed.push({ section: s, col, row });
    const ys = [...s.sol.map((q) => q[1]), ...s.blocs.map((b) => b[1]), ...s.pitons.map((p) => Math.floor(p[1])), ...s.ponts.map((p) => p[1])];
    top = Math.min(top, row + Math.min(...ys)); bottom = Math.max(bottom, row + Math.max(...ys));
    ground = row + s.sol.at(-1)![1]; col += s.largeur;
  }
  for (const p of placed) p.row += SKY - top;
  const cols = col, rows = bottom - top + SKY + ROOT, n = cols * rows, triggers: Trigger[] = [];
  const w: World = { physics, cols, rows, solid: new Uint8Array(n), thorns: new Uint8Array(n), depth: new Int32Array(cols), hooks: [], rings: [], gems: [], flies: [], fires: [] };
  for (const { section: s, col: c0, row: r0 } of placed) {
    const groundAt = (x: number) => s.sol.findLast((q) => q[0] <= x)!;
    let low = Math.max(...s.sol.map((q) => q[1])) + 9 + r0;
    for (let x = 0; x < s.largeur; x++) {
      const [, y, kind] = groundAt(x);
      w.depth[c0 + x] = low * TILE;
      if (kind === "vide") continue;
      for (let r = r0 + y; r < rows; r++) w.solid[r * cols + c0 + x] = 1;
      if (kind === "ronces") w.thorns[(r0 + y - 1) * cols + c0 + x] = 1;
    }
    for (const [x, y, bw, bh] of s.blocs) for (let r = y; r < y + bh; r++) for (let c = x; c < x + bw; c++) w.solid[(r + r0) * cols + c + c0] = 1;
    for (const [x, y, len] of s.ponts) for (let c = x; c < x + len; c++) w.solid[(y + r0) * cols + c + c0] = 2;
    for (const [x, y, len, dir] of s.ronces) { const k = DIRS.indexOf(dir), flat = k < 2; for (let i = 0; i < len; i++) w.thorns[(y + r0 + (flat ? 0 : i)) * cols + x + c0 + (flat ? i : 0)] = k + 1; }
    const at = (x: number, y: number) => ({ x: (x + c0) * TILE, y: (y + r0) * TILE });
    for (const [x, y] of s.pitons) w.hooks.push({ ...at(x, y), ring: -1, on: true });
    for (const [x, y] of s.gemmes) w.gems.push(at(x, y));
    for (const [x, y] of s.lucioles) w.flies.push(at(x, y));
    s.feux.forEach((x, i) => w.fires.push({ ...at(x + 1, groundAt(x)[1]), id: `${s.id}-${i}`, ring: -1 }));
    for (const d of s.anneaux) {
      const foot = at(d.x + 1, groundAt(d.x)[1]), hand = { x: foot.x, y: foot.y - physics.hitbox.h + physics.rope.hand_y };
      const layouts: Layout[] = d.genre === "longueur"
        ? d.mesures.map(([dx, dy]) => ({ marks: [{ dx, dy }], good: 0, length: needed({ dx, dy }) }))
        : d.essais.map((e) => { const marks = e.map(([dx, dy]) => ({ dx, dy })); return { marks, good: marks.findIndex((m) => needed(m) <= d.corde), length: d.corde }; });
      const hooks = layouts[0]!.marks.map(() => w.hooks.push({ x: 0, y: 0, ring: w.rings.length, on: false }) - 1);
      const ring: Ring = { data: d, x: foot.x, y: foot.y, hand, gap: [c0 + d.trou[0], c0 + d.trou[1]], row: r0 + groundAt(d.x)[1], layouts, hooks, layout: 0 };
      w.fires.push({ x: foot.x, y: foot.y, id: d.id, ring: w.rings.length });
      w.rings.push(ring); setLayout(w, ring, 0);
    }
    for (const t of s.scenes) triggers.push({ scene: t.scene, x: (c0 + t.x) * TILE, ground: t.sol, section: s.id });
  }
  w.fires.sort((a, b) => a.x - b.x); triggers.sort((a, b) => a.x - b.x);
  return { world: w, placed, triggers };
}

/** Change la disposition d'un grand lancer : les anneaux se déplacent, et les ronces suivent le bas du bon balancement. */
export function setLayout(w: World, r: Ring, k: number): void {
  r.layout = ((k % r.layouts.length) + r.layouts.length) % r.layouts.length;
  const l = r.layouts[r.layout]!, good = l.marks[l.good] ?? l.marks[0]!;
  r.hooks.forEach((h, i) => { const m = l.marks[i]!, q = w.hooks[h]!; q.x = r.hand.x + m.dx * METRE; q.y = r.hand.y - m.dy * METRE; });
  // Au point le plus bas, les pieds passent 2 × (longueur − hauteur) tuiles sous le bord, juste au-dessus des épines.
  const floor = r.row + 2 * (l.length - good.dy) + 1;
  for (let c = r.gap[0]; c < r.gap[1]; c++) {
    for (let y = r.row - 1; y < w.rows; y++) { const i = y * w.cols + c; w.solid[i] = y >= floor ? 1 : 0; w.thorns[i] = y === floor - 1 ? 1 : 0; }
    w.depth[c] = (floor + 9) * TILE;
  }
}

export function spawn(w: World, x: number, y: number): State {
  const p = w.physics;
  return {
    t: 0, x: Math.round(x - p.hitbox.w / 2), y: y - p.hitbox.h, rx: 0, ry: 0, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, hold: 0, jump_buffer: 0, dash_buffer: 0, rope_buffer: 0,
    jump_held: true, dash_held: true, rope_held: true, dash: 0, dash_x: 0, dash_y: 0, dashes: 1, dash_cooldown: 0, refill_wait: 0,
    stamina: p.climb.stamina, grip: 0, slide: p.wall.slide_frames, lock: 0, lock_dir: 0, fall_cap: p.gravity.max_fall,
    rope: -1, len: 0, roped: 0, last: -1, fling: false, dive: false, gems: w.gems.map(() => 0), dead: null,
  };
}
export const copyState = (s: State): State => ({ ...s, gems: s.gems.slice() });

// Le robot : il cherche, avec le moteur du jeu, une suite de touches qui mène d'un feu de camp au suivant.
// Il ne décide que toutes les 5 images (12 fois par seconde) : ce qu'il passe ne demande jamais un appui à l'image près.
import { stands, wallNear } from "../src/engine/collide.ts";
import { advance, target } from "../src/engine/physics.ts";
import type { Input, State, World } from "../src/engine/types.ts";
import { copyState } from "../src/engine/world.ts";

const PACE = 5, NONE: Input = { h: 0, v: 0, jump: false, dash: false, grab: false, rope: false };
type Move = { input: Input; press: "jump" | "dash" | "rope" | null };
const DIRS: [-1 | 0 | 1, -1 | 0 | 1][] = [[1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [1, 1], [0, 1], [-1, 1]];
export type Found = { ok: boolean; keys: Input[]; frames: number; nodes: number; path: { x: number; y: number }[]; dirs: string[] };
export type Options = { rope?: boolean; dash?: boolean; grab?: boolean; budget?: number };

function moves(w: World, s: State, o: Options): Move[] {
  const out: Move[] = [], add = (i: Partial<Input>, press: Move["press"] = null) => out.push({ input: { ...NONE, ...i }, press });
  if (s.dash > 0) { add({}); if (s.coyote > 0 && s.dash_y >= 0 && s.dash_x) add({ h: Math.sign(s.dash_x) as 1, jump: true }, "jump"); return out; }
  const ground = stands(w, s), wall = !ground && (wallNear(w, s, 1) || wallNear(w, s, -1));
  for (const h of [1, -1, 0] as const) {
    add({ h });
    if (s.hold > 0 && s.jump_held) add({ h, jump: true });
    if (ground || s.coyote > 0 || wall || (s.rope >= 0 && s.roped > 5)) add({ h, jump: true }, "jump");
  }
  if (o.grab !== false && s.stamina > 0 && s.rope < 0 && (wallNear(w, s, 1) || wallNear(w, s, -1)) && (s.vy >= 0 || s.grip)) { add({ grab: true, v: -1 }); if (!ground) add({ grab: true, v: -1, jump: true }, "jump"); }
  if (o.rope !== false && s.rope < 0 && target(w, s) >= 0) add({ rope: true }, "rope");
  if (o.dash !== false && s.dashes > 0 && s.dash_cooldown <= 0) for (const [h, v] of DIRS) if (!(ground && v === 1)) add({ h, v, dash: true }, "dash");
  return out;
}
/** Pour rappuyer sur une touche tenue, il faut d'abord la lâcher, une image. */
function keyAt(s: State, m: Move, i: number): Input {
  const held = m.press === "jump" ? s.jump_held : m.press === "dash" ? s.dash_held : m.press === "rope" ? s.rope_held : false;
  return i === 0 && held && m.press ? { ...m.input, [m.press]: false } : m.input;
}

/** Distance en tuiles jusqu'au but, en contournant la roche, sur les colonnes [c0, c1). */
function flood(w: World, c0: number, c1: number, gx: number, gy: number): (x: number, y: number) => number {
  const W = c1 - c0, d = new Float32Array(W * w.rows).fill(1e6), q: number[][] = [[]], start = (Math.floor(gy / 8) * W) + Math.floor(gx / 8) - c0;
  d[start] = 0; q[0]!.push(start);
  for (let k = 0; k < q.length; k++) for (const i of q[k] ?? []) {
    if (Math.round(d[i]! * 2) !== k) continue;
    const c = i % W, r = (i - c) / W;
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      const nc = c + x, nr = r + y; if ((!x && !y) || nc < 0 || nr < 0 || nc >= W || nr >= w.rows || w.solid[nr * w.cols + nc + c0] === 1) continue;
      const v = d[i]! + (x && y ? 1.5 : 1), j = nr * W + nc;
      if (v < d[j]!) { d[j] = v; (q[Math.round(v * 2)] ??= []).push(j); }
    }
  }
  return (x, y) => d[Math.max(0, Math.min(w.rows - 1, Math.floor(y / 8))) * W + Math.max(0, Math.min(W - 1, Math.floor(x / 8) - c0))]!;
}

export function search(w: World, from: State, goal: { x: number; y: number }, o: Options = {}): Found {
  const budget = o.budget ?? 60000, c0 = Math.max(0, Math.floor(Math.min(from.x, goal.x) / 8) - 14), c1 = Math.min(w.cols, Math.ceil(Math.max(from.x, goal.x) / 8) + 14), dist = flood(w, c0, c1, goal.x, goal.y - 4);
  type Node = { s: State; f: number; from: Node | null; m: Move | null };
  const heap: Node[] = [], seen = new Set<string>();
  const push = (n: Node) => { let i = heap.push(n) - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p]!.f <= n.f) break; heap[i] = heap[p]!; i = p; } heap[i] = n; };
  const pop = (): Node => { const top = heap[0]!, n = heap.pop()!; if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1]!.f < heap[c]!.f) c++; if (heap[c]!.f >= n.f) break; heap[i] = heap[c]!; i = c; } heap[i] = n; } return top; };
  const cost = (s: State) => (s.t - from.t) + dist(s.x + 4, s.y + 6) * 11, max = 60 * 40;
  push({ s: copyState(from), f: cost(from), from: null, m: null }); let nodes = 0;
  while (heap.length && nodes < budget) {
    const n = pop(); nodes++;
    for (const m of moves(w, n.s, o)) {
      const c = copyState(n.s); let won = false;
      for (let i = 0; i < PACE && !c.dead; i++) { advance(w, c, keyAt(c, m, i)); if (Math.abs(c.x + 4 - goal.x) < 10 && Math.abs(c.y + 11 - goal.y) < 12 && c.ground) { won = true; break; } }
      if (c.dead || c.t - from.t > max || c.x < c0 * 8 || c.x > c1 * 8) continue;
      const node: Node = { s: c, f: cost(c), from: n, m };
      if (won) return finish(w, from, node, nodes);
      const q = c.rope >= 0 ? 24 : 30, key = `${c.x >> 2},${c.y >> 2},${Math.round(c.vx / q)},${Math.round(c.vy / q)},${c.dashes},${c.rope},${c.ground ? 1 : 0}${c.dash > 0 ? 1 : 0}${c.hold > 0 ? 1 : 0},${Math.ceil(c.stamina / 60)}`;
      if (seen.has(key)) continue;
      seen.add(key); push(node);
    }
  }
  return { ok: false, keys: [], frames: 0, nodes, path: [], dirs: [] };
}
type Chain = { from: Chain | null; m: Move | null };
function finish(w: World, from: State, last: Chain, nodes: number): Found {
  const list: Move[] = []; for (let n: Chain | null = last; n?.m; n = n.from) list.unshift(n.m);
  const s = copyState(from), keys: Input[] = [], path = [{ x: s.x, y: s.y }], dirs: string[] = [];
  for (const m of list) { if (m.press === "dash") dirs.push(`${m.input.h},${m.input.v}`); for (let i = 0; i < PACE; i++) { const k = keyAt(s, m, i); keys.push(k); advance(w, s, k); path.push({ x: s.x, y: s.y }); } }
  return { ok: true, keys, frames: keys.length, nodes, path, dirs };
}

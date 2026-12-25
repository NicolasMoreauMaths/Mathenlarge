// Le robot grimpeur : il cherche, avec la physique d'essai, une suite de touches qui mène du départ à la sortie.
// Il ne décide qu'une fois toutes les 4 images (15 fois par seconde) : une salle qu'il franchit ne demande donc
// jamais un appui à l'image près.

import { image, inverse } from "../src/maths/geometry.ts";
import { COLS, ROWS, TILE } from "../src/schemas/common.ts";
import { H, type Input, type State, W, World } from "./physique.ts";

export const REACTION = 4;
export type Move = { input: Input; frames: number; press: boolean };
export type Result = { found: boolean; frames: number; dashes: number; nodes: number; capped: boolean; path: { x: number; y: number; g: number; t: number }[]; charge: number; start: number; moves: Move[]; end: State | null };

const NONE: Input = { h: 0, v: 0, jump: false, dash: false };
const DIRS: [-1 | 0 | 1, -1 | 0 | 1][] = [[1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [1, 1], [0, 1], [-1, 1]];

function moves(w: World, s: State, canDash: boolean): Move[] {
  if (s.bubble >= 0) return s.bubbleT > 0 ? [{ input: { ...NONE, dash: true }, frames: REACTION, press: true }, { input: NONE, frames: REACTION, press: false }] : [{ input: NONE, frames: REACTION, press: false }];
  const out: Move[] = [];
  if (s.dashT > 0) {
    out.push({ input: NONE, frames: Math.min(s.dashT, REACTION), press: false });
    if (s.coyote > 0 && s.dx !== 0 && s.dy * s.g >= 0) out.push({ input: { h: Math.sign(s.dx) as 1 | -1, v: 0, jump: true, dash: false }, frames: REACTION, press: true });
    return out;
  }
  const ground = w.stands(s), locked = s.k > 0 && !(!ground && false);
  let wall = false;
  if (!ground && s.coyote === 0) for (let q = 1; q <= w.p.wall.reach && !wall; q++) wall = w.blocked(s, s.x + q, s.y) || w.blocked(s, s.x - q, s.y);
  const strip = w.strips.length > 0 && locked;
  for (const h of strip ? ([0] as const) : ([1, -1, 0] as const)) {
    out.push({ input: { h, v: 0, jump: false, dash: false }, frames: REACTION, press: false });
    if (s.hold > 0 && !s.auto && s.jumpHeld) out.push({ input: { h, v: 0, jump: true, dash: false }, frames: REACTION, press: false });
    if (ground || s.coyote > 0 || wall) out.push({ input: { h, v: 0, jump: true, dash: false }, frames: REACTION, press: true });
  }
  if (canDash && s.dashes > 0 && s.cd <= 0) for (const [h, v] of DIRS) if (!(ground && v === s.g)) out.push({ input: { h, v, jump: false, dash: true }, frames: REACTION, press: true });
  return out;
}

export function run(w: World, s: State, m: Move): State {
  const c = w.copy(s);
  if (m.press) { c.jumpHeld = false; c.dashHeld = false; }
  for (let i = 0; i < m.frames && !c.dead && !c.out; i++) w.step(c, m.input);
  return c;
}

/** Distance en tuiles depuis chaque case jusqu'à la cible, en contournant la roche. */
function flood(w: World, tx: number, ty: number): Float64Array {
  const d = new Float64Array(COLS * ROWS).fill(1e9), solid = w.solid.slice();
  for (const b of w.blocks) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (c * TILE + 4 > b.x && c * TILE + 4 < b.x + b.w && r * TILE + 4 > b.y && r * TILE + 4 < b.y + b.h) solid[r * COLS + c] = 1;
  const c0 = Math.min(COLS - 1, Math.max(0, Math.floor(tx / TILE))), r0 = Math.min(ROWS - 1, Math.max(0, Math.floor(ty / TILE)));
  const q: number[] = [r0 * COLS + c0]; d[q[0]!] = 0;
  while (q.length) {
    let bi = 0; for (let i = 1; i < q.length; i++) if (d[q[i]!]! < d[q[bi]!]!) bi = i;
    const k = q.splice(bi, 1)[0]!, c = k % COLS, r = (k - c) / COLS;
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      const nc = c + x, nr = r + y;
      if ((!x && !y) || nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
      const nk = nr * COLS + nc;
      if (solid[nk] || (x && y && (solid[r * COLS + nc] || solid[nr * COLS + c]))) continue;
      const v = d[k]! + (x && y ? 1.4 : 1);
      if (v < d[nk]! - 1e-9) { d[nk] = v; q.push(nk); }
    }
  }
  return d;
}

export type Options = { maxNodes?: number; weight?: number; noDash?: boolean; phase?: number; from?: State; toGoal?: boolean };

export function search(w: World, opt: Options = {}): Result {
  const { maxNodes = 1_500_000, weight = 1.3, noDash = false, phase = 0, from, toGoal = false } = opt, room = w.room, ox = room.exit;
  const ex = ox.side === "right" ? W - 4 : ox.side === "left" ? 4 : ((ox.from + ox.to) / 2) * TILE;
  const ey = ox.side === "bottom" ? H - 4 : ox.side === "top" ? 4 : (ox.to - 1) * TILE + 4;
  const exitD = flood(w, ex, ey), targets: { bit: number; d: Float64Array }[] = [];
  const u = (room.frame?.unit ?? 1) * TILE, fc = (room.frame?.col ?? 0) * TILE, fr = (room.frame?.row ?? 0) * TILE;
  if (w.doors.some((d) => d.e.opens.type === "shards")) w.shards.forEach((q, i) => {
    let { x, y } = q;
    if (q.image && room.mirror) { const p = image(inverse(room.mirror), { x: (x - fc) / u, y: (fr - y) / u }); x = p.x * u + fc; y = fr - p.y * u; }
    targets.push({ bit: w.shardBit(i), d: flood(w, x, y) });
  });
  if (w.goal) targets.push({ bit: w.goalBit, d: flood(w, w.goal.x, w.goal.y) });
  const PER_TILE = (TILE / 150) * 60;
  const guess = (s: State): number => {
    const c = Math.min(COLS - 1, Math.max(0, (s.x + 4) >> 3)), r = Math.min(ROWS - 1, Math.max(0, (s.y + 5) >> 3)), k = r * COLS + c;
    let left = 0, best = 1e9;
    for (const t of targets) if (!(s.mask & t.bit)) { left++; best = Math.min(best, t.d[k]!); }
    let v = left ? best + left * 14 : exitD[k]!;
    if (v > 1e8) v = 60;
    return v * PER_TILE;
  };
  const extra = new Map<string, number>(), seen = new Set<number>();
  const key = (s: State): number => {
    const e = `${s.mask}|${s.charge}|${s.k.toFixed(3)}|${s.bubble}|${s.gateIn}|${s.timers.map((t) => (t === 0 ? 0 : 1 + (t >> 4))).join(",")}`;
    let id = extra.get(e); if (id === undefined) { id = extra.size; extra.set(e, id); }
    // Sur une piste ralentie, 4 images font moins de 4 pixels : on garde alors la position exacte.
    let n = s.k > 0 && s.k < 0.6 ? id * 4 + (s.x & 3) + 1 : id * 4;
    n = n * (w.cycle > 1 ? Math.ceil((w.cycle * w.beat) / 6) : 1) + (w.cycle > 1 ? Math.floor((s.t % (w.cycle * w.beat)) / 6) : 0);
    n = n * 110 + ((s.x + 8) >> 2); n = n * 60 + ((s.y + 20) >> 2);
    n = n * 26 + Math.round((s.vx + 370) / 30); n = n * 20 + Math.round((s.vy + 270) / 30);
    n = n * 3 + Math.min(2, s.dashes); n = n * 2 + (s.g + 1) / 2;
    n = n * 2 + (s.coyote > 0 ? 1 : 0); n = n * 3 + (s.dashT > 0 ? 2 : s.cd > 0 ? 1 : 0); n = n * 2 + (s.hold > 0 ? 1 : 0);
    return n;
  };
  const states: State[] = [from ? w.copy(from) : w.start(phase)], parent: number[] = [-1], how: (Move | null)[] = [null];
  const buckets: number[][] = []; let low = 0, waiting = 0;
  const push = (i: number, f: number) => { const b = Math.max(0, Math.floor(f)); (buckets[b] ??= []).push(i); if (b < low) low = b; waiting++; };
  push(0, guess(states[0]!)); seen.add(key(states[0]!));
  const t0 = states[0]!.t;
  let nodes = 0;
  while (waiting && nodes < maxNodes) {
    while (!buckets[low]?.length) low++;
    const i = buckets[low]!.pop()!; waiting--; nodes++;
    const s = states[i]!;
    for (const m of moves(w, s, !noDash)) {
      const c = run(w, s, m);
      if (c.dead) continue;
      if (c.out || (toGoal && c.mask & w.goalBit)) {
        const chain: Move[] = [m];
        for (let k = i; parent[k]! >= 0; k = parent[k]!) chain.push(how[k]!);
        chain.reverse();
        const q = from ? w.copy(from) : w.start(phase), path = [{ x: q.x, y: q.y, g: q.g as number, t: q.t }];
        for (const mv of chain) { if (mv.press) { q.jumpHeld = false; q.dashHeld = false; } for (let f = 0; f < mv.frames && !q.out; f++) { w.step(q, mv.input); path.push({ x: q.x, y: q.y, g: q.g, t: q.t }); } }
        return { found: q.out || (toGoal && !q.dead), frames: q.t - t0, dashes: q.used, nodes, capped: false, path, charge: q.charge, start: phase, moves: chain, end: q };
      }
      const kk = key(c);
      if (seen.has(kk)) continue;
      seen.add(kk);
      states.push(c); parent.push(i); how.push(m);
      push(states.length - 1, (c.t - t0) + weight * guess(c));
    }
    states[i] = undefined as unknown as State;
  }
  return { found: false, frames: 0, dashes: 0, nodes, capped: waiting > 0, path: [], charge: 0, start: phase, moves: [], end: null };
}

/** Va chercher la fraise (« w.goal »), puis ressort vivant : deux recherches bout à bout, avec plusieurs instants de cueillette. */
export function fetchBerry(w: World, opt: Options = {}): Result {
  let nodes = 0, capped = false, last: Result | null = null;
  const beats = w.cycle > 1 ? Math.min(w.cycle, 12) : 1;
  for (let k = 0; k < beats; k++) {
    // Compteur : on essaie aussi de partir plus tard, en attendant k battements sur place.
    const s0 = w.start(0);
    for (let i = 0; i < k * w.beat && !s0.dead; i++) w.step(s0, { h: 0, v: 0, jump: false, dash: false });
    const go = search(w, { ...opt, from: s0, toGoal: true });
    nodes += go.nodes; capped ||= go.capped; last = go;
    if (!go.found || !go.end) continue;
    const back = go.end.out ? null : search(w, { ...opt, from: go.end });
    if (back) { nodes += back.nodes; capped ||= back.capped; if (!back.found) { last = back; continue; } }
    return { ...(back ?? go), nodes, capped: false, frames: k * w.beat + go.frames + (back?.frames ?? 0), path: [...go.path, ...(back?.path ?? [])], moves: [...go.moves, ...(back?.moves ?? [])] };
  }
  return { ...last!, found: false, nodes, capped };
}

/** Rejoue les mêmes touches dans un autre monde : sert à vérifier que changer les nombres change la salle. */
export function replay(w: World, moves: Move[]): boolean {
  const s = w.start(0);
  for (const m of moves) { if (m.press) { s.jumpHeld = false; s.dashHeld = false; } for (let i = 0; i < m.frames && !s.dead && !s.out; i++) w.step(s, m.input); if (s.dead) return false; }
  return s.out;
}

// Le robot grimpeur : il cherche, avec le moteur du jeu, une suite de touches qui mène du départ à la sortie.
// Il ne décide qu'une fois toutes les 4 images (15 fois par seconde) : une salle qu'il franchit ne demande donc
// jamais un appui à l'image près.

import { image, inverse } from "../src/maths/geometry.ts";
import { COLS, ROWS, TILE } from "../src/schemas/common.ts";
import { blocked, stands, wallNear } from "../src/engine/collide.ts";
import { orbBit, shardBit } from "../src/engine/maths/charge.ts";
import { hasMomentum } from "../src/engine/maths/ratio.ts";
import { Recorder } from "../src/engine/replay.ts";
import { advance } from "../src/engine/stepPhysics.ts";
import type { Input, State, World } from "../src/engine/types.ts";
import { copyState, HEIGHT as H, spawn, WIDTH as W } from "../src/engine/world.ts";

export const REACTION = 4;
export type Move = { input: Input; frames: number; press: boolean };
export type Result = { found: boolean; frames: number; dashes: number; nodes: number; capped: boolean; path: { x: number; y: number; g: number; t: number }[]; charge: number; keys: Input[]; end: State | null };

/** Ce que l'état a déjà ramassé : éclats, cristaux, puis la fraise. */
const BERRY = 1 << 29, got = (s: State): number => s.taken | (s.berry === "held" ? BERRY : 0);
const NONE: Input = { h: 0, v: 0, jump: false, dash: false, grab: false };
const DIRS: [-1 | 0 | 1, -1 | 0 | 1][] = [[1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [1, 1], [0, 1], [-1, 1]];

function moves(w: World, s: State, canDash: boolean, canGrab: boolean): Move[] {
  if (s.bubble >= 0) return s.bubble_wait > 0 ? [{ input: { ...NONE, dash: true, grab: false }, frames: REACTION, press: true }, { input: NONE, frames: REACTION, press: false }] : [{ input: NONE, frames: REACTION, press: false }];
  const out: Move[] = [];
  if (s.dash > 0) {
    out.push({ input: NONE, frames: Math.min(s.dash, REACTION), press: false });
    if (s.coyote > 0 && s.dash_x !== 0 && s.dash_y * s.g >= 0) out.push({ input: { h: Math.sign(s.dash_x) as 1 | -1, v: 0, jump: true, dash: false, grab: false }, frames: REACTION, press: true });
    return out;
  }
  const ground = stands(w, s), locked = hasMomentum(s);
  const wall = !ground && s.coyote === 0 && (wallNear(w, s, 1) || wallNear(w, s, -1));
  const strip = w.strips.length > 0 && locked;
  for (const h of strip ? ([0] as const) : ([1, -1, 0] as const)) {
    out.push({ input: { h, v: 0, jump: false, dash: false, grab: false }, frames: REACTION, press: false });
    if (s.hold > 0 && s.spring_v === 0 && s.jump_held) out.push({ input: { h, v: 0, jump: true, dash: false, grab: false }, frames: REACTION, press: false });
    if (ground || s.coyote > 0 || wall) out.push({ input: { h, v: 0, jump: true, dash: false, grab: false }, frames: REACTION, press: true });
  }
  // S'agripper : tenir, monter, ou sauter le long du mur.
  const up = -s.g as 1 | -1, near = canGrab && s.stamina > 0 && !locked && s.lock === 0 && (s.grip !== 0 || s.vy * s.g >= 0) && (wallNear(w, s, 1) || wallNear(w, s, -1));
  if (near) {
    out.push({ input: { h: 0, v: up, jump: false, dash: false, grab: true }, frames: REACTION, press: false });
    if (!ground) out.push({ input: { ...NONE, grab: true }, frames: REACTION, press: false }, { input: { h: 0, v: up, jump: true, dash: false, grab: true }, frames: REACTION, press: true });
  }
  if (canDash && s.dashes > 0 && s.dash_cooldown <= 0) for (const [h, v] of DIRS) if (!(ground && v === s.g)) out.push({ input: { h, v, jump: false, dash: true, grab: false }, frames: REACTION, press: true });
  return out;
}

export function run(w: World, s: State, m: Move): State {
  const c = copyState(s);
  for (let i = 0; i < m.frames && !c.dead && !c.out; i++) advance(w, c, keyAt(c, m, i));
  return c;
}
/** Touches de la i-ème image d'un geste. Pour rappuyer sur une touche tenue, il faut d'abord la lâcher, une image. */
function keyAt(s: State, m: Move, i: number): Input {
  const again = i === 0 && m.press && ((m.input.jump && s.jump_held) || (m.input.dash && s.dash_held));
  return again ? { ...m.input, jump: false, dash: false } : m.input;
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

export type Options = { maxNodes?: number; weight?: number; noDash?: boolean; noGrab?: boolean; from?: State; toGoal?: boolean };

export function search(w: World, opt: Options = {}): Result {
  const { maxNodes = 1_500_000, weight = 1.3, noDash = false, noGrab = false, from, toGoal = false } = opt, room = w.room, ox = room.exit;
  const ex = ox.side === "right" ? W - 4 : ox.side === "left" ? 4 : ((ox.from + ox.to) / 2) * TILE;
  const ey = ox.side === "bottom" ? H - 4 : ox.side === "top" ? 4 : (ox.to - 1) * TILE + 4;
  const exitD = flood(w, ex, ey), targets: { bit: number; d: Float64Array }[] = [];
  const u = (room.frame?.unit ?? 1) * TILE, fc = (room.frame?.col ?? 0) * TILE, fr = (room.frame?.row ?? 0) * TILE;
  if (w.doors.some((d) => d.e.opens.type === "shards")) w.shards.forEach((q, i) => {
    let { x, y } = q;
    if (q.by_image && room.mirror) { const p = image(inverse(room.mirror), { x: (x - fc) / u, y: (fr - y) / u }); x = p.x * u + fc; y = fr - p.y * u; }
    targets.push({ bit: shardBit(i), d: flood(w, x, y) });
  });
  if (w.berry) targets.push({ bit: BERRY, d: flood(w, w.berry.x * TILE, w.berry.y * TILE) });
  const PER_TILE = (TILE / 150) * 60;
  const guess = (s: State): number => {
    const c = Math.min(COLS - 1, Math.max(0, (s.x + 4) >> 3)), r = Math.min(ROWS - 1, Math.max(0, (s.y + 5) >> 3)), k = r * COLS + c;
    let left = 0, best = 1e9;
    for (const t of targets) if (!(got(s) & t.bit)) { left++; best = Math.min(best, t.d[k]!); }
    let v = left ? best + left * 14 : exitD[k]!;
    if (v > 1e8) v = 60;
    return v * PER_TILE;
  };
  const extra = new Map<string, number>(), seen = new Set<number>();
  const key = (s: State): number => {
    const e = `${got(s)}|${s.charge}|${s.kn}/${s.kd}|${s.bubble}|${s.gate}|${s.timers.map((t) => (t === 0 ? 0 : 1 + (t >> 4))).join(",")}`;
    let id = extra.get(e); if (id === undefined) { id = extra.size; extra.set(e, id); }
    // Sur une piste ralentie, 4 images font moins de 4 pixels : on garde alors la position exacte.
    let n = !w.strips.length ? id : hasMomentum(s) && s.kn / s.kd < 0.6 ? id * 5 + (s.x & 3) + 1 : id * 5;
    n = n * (w.cycle > 1 ? Math.ceil((w.cycle * w.beat) / 6) : 1) + (w.cycle > 1 ? Math.floor((s.t % (w.cycle * w.beat)) / 6) : 0);
    n = n * 110 + ((s.x + 8) >> 2); n = n * 60 + ((s.y + 20) >> 2);
    n = n * 26 + Math.round((s.vx + 370) / 30); n = n * 20 + Math.round((s.vy + 270) / 30);
    n = n * 3 + Math.min(2, s.dashes); n = n * 2 + (s.g + 1) / 2;
    n = n * 2 + (s.coyote > 0 ? 1 : 0); n = n * 3 + (s.dash > 0 ? 2 : s.dash_cooldown > 0 ? 1 : 0); n = n * 2 + (s.hold > 0 ? 1 : 0);
    return n * 6 + (s.stamina >= w.rules.physics.climb.stamina ? 5 : Math.max(0, Math.floor(s.stamina / 60)));
  };
  const states: State[] = [from ? copyState(from) : spawn(w)], parent: number[] = [-1], how: (Move | null)[] = [null];
  const buckets: number[][] = []; let low = 0, waiting = 0;
  const push = (i: number, f: number) => { const b = Math.max(0, Math.floor(f)); (buckets[b] ??= []).push(i); if (b < low) low = b; waiting++; };
  push(0, guess(states[0]!)); seen.add(key(states[0]!));
  const t0 = states[0]!.t;
  let nodes = 0;
  while (waiting && nodes < maxNodes) {
    while (!buckets[low]?.length) low++;
    const i = buckets[low]!.pop()!; waiting--; nodes++;
    const s = states[i]!;
    for (const m of moves(w, s, !noDash, !noGrab)) {
      const c = run(w, s, m);
      if (c.dead || c.berry === "flown" || (c.out && w.berry && c.berry !== "held")) continue;
      if (c.out || (toGoal && c.berry === "held")) {
        const chain: Move[] = [m];
        for (let k = i; parent[k]! >= 0; k = parent[k]!) chain.push(how[k]!);
        chain.reverse();
        const q = from ? copyState(from) : spawn(w), path = [{ x: q.x, y: q.y, g: q.g as number, t: q.t }], keys: Input[] = [];
        for (const mv of chain) { for (let f = 0; f < mv.frames && !q.out; f++) { const key = keyAt(q, mv, f); keys.push(key); advance(w, q, key); path.push({ x: q.x, y: q.y, g: q.g, t: q.t }); } }
        return { found: q.out || (toGoal && !q.dead), frames: q.t - t0, dashes: q.used, nodes, capped: false, path, charge: q.charge, keys, end: q };
      }
      const kk = key(c);
      if (seen.has(kk)) continue;
      seen.add(kk);
      states.push(c); parent.push(i); how.push(m);
      push(states.length - 1, (c.t - t0) + weight * guess(c));
    }
    states[i] = undefined as unknown as State;
  }
  return { found: false, frames: 0, dashes: 0, nodes, capped: waiting > 0, path: [], charge: 0, keys: [], end: null };
}

/** Va chercher la fraise (« w.berry »), puis ressort vivant : deux recherches bout à bout, avec plusieurs instants de cueillette. */
export function fetchBerry(w: World, opt: Options = {}): Result {
  let nodes = 0, capped = false, last: Result | null = null;
  const beats = w.cycle > 1 ? Math.min(w.cycle, 12) : 1;
  for (let k = 0; k < beats; k++) {
    // Compteur : on essaie aussi de partir plus tard, en attendant k battements sur place.
    const s0 = spawn(w), pause: Input[] = [];
    // Le temps ne démarre qu'au premier geste : un pas d'une image, puis on attend.
    for (let i = 0; i < k * w.beat && !s0.dead; i++) { const key = i === 0 ? { ...NONE, h: s0.face } : NONE; pause.push(key); advance(w, s0, key); }
    const go = search(w, { ...opt, from: s0, toGoal: true });
    nodes += go.nodes; capped ||= go.capped; last = go;
    if (!go.found || !go.end) continue;
    const back = go.end.out ? null : search(w, { ...opt, from: go.end });
    if (back) { nodes += back.nodes; capped ||= back.capped; if (!back.found) { last = back; continue; } }
    return { ...(back ?? go), nodes, capped: false, frames: k * w.beat + go.frames + (back?.frames ?? 0), path: [...go.path, ...(back?.path ?? [])], keys: [...pause, ...go.keys, ...(back?.keys ?? [])] };
  }
  return { ...last!, found: false, nodes, capped };
}

/** Rejoue les mêmes touches dans un autre monde : sert à vérifier que changer les nombres change la salle. */
export function replay(w: World, keys: Input[]): boolean {
  const s = spawn(w);
  for (const k of keys) advance(w, s, k);
  return s.out;
}
export function write(keys: Input[]): string { const r = new Recorder(); for (const k of keys) r.add(k); return r.keys; }

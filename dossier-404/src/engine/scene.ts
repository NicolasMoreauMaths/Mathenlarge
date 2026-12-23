// Le plan vu de dessus : déplacements, murs et meubles, chemins au clic, patrouilles. Aucune image ici.
// Les positions sont en cases ; le centre de la case (3 ; 2) est le point (3,5 ; 2,5).
import { has, inside, reachable, walkable } from "../content/grid.ts";
import type { Pos } from "../content/grid.ts";
import { onWall } from "../schemas/room.ts";
import type { Plan } from "../schemas/case.ts";
import type { Rules } from "../schemas/rules.ts";
import type { Suspect } from "../schemas/suspect.ts";

export type Target = { kind: "object" | "suspect"; id: string };
export type SceneEvent = { type: "step" } | { type: "door" } | { type: "room"; id: string } | { type: "arrived"; target: Target | null };
export type Facing = "up" | "down" | "left" | "right";
export type Actor = { x: number; y: number; facing: Facing; walking: boolean };
export type SuspectActor = Actor & { id: string; room_id: string };

const MAX_FRAME = 0.1, MAX_MOVE = 0.15; // une image très en retard ne fait pas traverser un mur
const cell = (p: Pos): Pos => ({ x: Math.floor(p.x), y: Math.floor(p.y) });
const center = (p: Pos): Pos => ({ x: p.x + 0.5, y: p.y + 0.5 });
const distance = (a: Pos, b: Pos) => Math.hypot(a.x - b.x, a.y - b.y);
const face = (dx: number, dy: number, now: Facing): Facing => (dx === 0 && dy === 0 ? now : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");

/** Le plus court chemin (cases voisines, diagonales comprises, sans couper les coins). [] : on y est déjà ; null : impossible. */
export function findPath(free: Set<string>, from: Pos, goal: (p: Pos) => boolean): Pos[] | null {
  type Node = Pos & { cost: number; prev: Node | null };
  const key = (p: Pos) => `${p.x},${p.y}`, best = new Map<string, number>([[key(from), 0]]), done = new Set<string>(), open: Node[] = [{ ...from, cost: 0, prev: null }];
  while (open.length) {
    let i = 0;
    for (let j = 1; j < open.length; j++) if (open[j]!.cost < open[i]!.cost) i = j;
    const n = open.splice(i, 1)[0]!;
    if (done.has(key(n))) continue;
    done.add(key(n));
    if (goal(n)) { const path: Pos[] = []; for (let p: Node = n; p.prev; p = p.prev) path.unshift({ x: p.x, y: p.y }); return path; }
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const p = { x: n.x + dx, y: n.y + dy }, cost = n.cost + Math.hypot(dx, dy);
      if (!has(free, p) || cost >= (best.get(key(p)) ?? Infinity)) continue;
      if (dx && dy && !(has(free, { x: n.x + dx, y: n.y }) && has(free, { x: n.x, y: n.y + dy }))) continue;
      best.set(key(p), cost); open.push({ ...p, cost, prev: n });
    }
  }
  return null;
}

/** Avance vers les points du chemin ; renvoie la distance parcourue */
function follow(a: Actor, path: Pos[], move: number): number {
  let left = move;
  while (path.length && left > 1e-9) {
    const to = center(path[0]!), d = distance(a, to), k = Math.min(1, left / (d || 1));
    a.facing = face(to.x - a.x, to.y - a.y, a.facing);
    a.x += (to.x - a.x) * k; a.y += (to.y - a.y) * k;
    left -= Math.min(d, left);
    if (k >= 1 || d < 1e-9) { a.x = to.x; a.y = to.y; path.shift(); }
  }
  return move - left;
}

type Patrol = { stops: { x: number; y: number; pause_seconds: number }[]; next: number; way: 1 | -1; pause: number; path: Pos[] };

export class Scene {
  readonly player: Actor;
  readonly suspects: SuspectActor[];
  room_id: string;
  /** Multiplie la vitesse du joueur (réglage de sensibilité) */
  sensitivity = 1;
  readonly #case: Plan;
  readonly #m: Rules["movement"];
  readonly #free: Set<string>;
  readonly #reach: Set<string>;
  readonly #patrols = new Map<string, Patrol>();
  #input: Pos = { x: 0, y: 0 };
  #path: Pos[] = [];
  #target: { target: Target | null; at: Pos | null } | null = null;
  #talking: string | null = null;
  #walked = 0;
  #inDoor = false;

  constructor(c: Plan, rules: Rules, start?: Pos) {
    this.#case = c; this.#m = rules.movement;
    this.#free = walkable(c); this.#reach = reachable(this.#free, c.player_start);
    const first = center(c.player_start), at = start && !this.#blocked(start.x, start.y) && has(this.#reach, cell(start)) ? start : first;
    this.player = { x: at.x, y: at.y, facing: "down", walking: false };
    this.room_id = this.#roomAt(at) ?? c.player_start.room_id;
    this.suspects = c.suspects.map((s) => ({ id: s.id, ...center(s), facing: "down", walking: false, room_id: s.start_room_id }));
    for (const s of c.suspects) if (s.movement_mode === "patrol") this.#patrols.set(s.id, newPatrol(s));
  }

  #roomAt(p: Pos): string | null { return this.#case.rooms.find((r) => inside(cell(p), r))?.id ?? null; }
  #blocked(x: number, y: number): boolean {
    const r = this.#m.player_radius;
    for (const dx of [-r, r]) for (const dy of [-r, r]) if (!has(this.#free, cell({ x: x + dx, y: y + dy }))) return true;
    return false;
  }

  /** Rien ne gêne dans tout le rectangle qui va d'un point à l'autre, épaules comprises */
  #clear(a: Pos, b: Pos): boolean {
    const r = this.#m.player_radius, from = cell({ x: Math.min(a.x, b.x) - r, y: Math.min(a.y, b.y) - r }), to = cell({ x: Math.max(a.x, b.x) + r, y: Math.max(a.y, b.y) + r });
    for (let x = from.x; x <= to.x; x++) for (let y = from.y; y <= to.y; y++) if (!has(this.#free, { x, y })) return false;
    return true;
  }

  /** Direction du clavier ou du doigt, de −1 à 1 sur chaque axe ; un petit vecteur fait marcher plus lentement. Annule le trajet au clic. */
  setInput(x: number, y: number): void {
    this.#input = { x, y };
    if (x || y) { this.#path = []; this.#target = null; }
  }
  stop(): void { this.#input = { x: 0, y: 0 }; this.#path = []; this.#target = null; this.player.walking = false; }

  /** Aller à un endroit du plan : la case accessible la plus proche du clic */
  walkTo(point: Pos): boolean {
    let best: Pos | null = null, d = Infinity;
    for (const k of this.#reach) { const [x, y] = k.split(",").map(Number) as [number, number], e = distance(center({ x, y }), point); if (e < d) { d = e; best = { x, y }; } }
    const goal = best && findPath(this.#free, cell(this.player), (p) => p.x === best!.x && p.y === best!.y);
    return this.#go(goal, null);
  }
  /** Aller jusqu'à un objet ou un suspect ; l'évènement « arrived » dit quand on y est */
  approach(target: Target): boolean { return this.#go(this.#pathTo(target), target); }

  #go(path: Pos[] | null, target: Target | null): boolean {
    this.#path = path ?? []; this.#input = { x: 0, y: 0 };
    // Près d'un angle, aller tout droit vers la première case mordrait sur le mur : on se recentre d'abord
    const p = this.player, first = this.#path[0];
    if (first && !this.#clear(p, center(first))) this.#path = [cell(p), ...this.#path];
    this.#target = path ? { target, at: target?.kind === "suspect" ? cell(this.suspects.find((s) => s.id === target.id)!) : null } : null;
    return path !== null;
  }
  #pathTo({ kind, id }: Target): Pos[] | null {
    const suspect = kind === "suspect" ? this.suspects.find((s) => s.id === id) : null, object = kind === "object" ? this.#case.rooms.flatMap((r) => r.objects).find((o) => o.id === id) : null;
    const r = suspect ? { ...cell(suspect), w: 1, h: 1 } : object;
    if (!r) throw new Error(`« ${id} » n'est pas sur le plan`);
    const near = (p: Pos) => distanceTo(center(p), r) <= 0.5 + 1e-9; // une case voisine, ou l'objet lui-même s'il se traverse
    return findPath(this.#free, cell(this.player), (p) => near(p) && !(suspect && inside(p, r)));
  }

  /** Pendant un dialogue, le suspect ne s'en va pas et se tourne vers le joueur */
  talkTo(id: string | null): void { this.#talking = id; if (id) this.stop(); }

  /** Ce que l'on peut inspecter, ou la personne à qui parler, juste à côté */
  nearby(): Target | null {
    let best: Target | null = null, d = this.#m.reach;
    const see = (target: Target, room: string, gap: number) => { if (room === this.room_id && gap <= d) { d = gap; best = target; } };
    // Un tapis passe après les meubles posés à côté, et les personnes passent avant les meubles
    for (const o of this.#case.rooms.find((r) => r.id === this.room_id)!.objects) see({ kind: "object", id: o.id }, this.room_id, distanceTo(this.player, o) + (o.solid ? 0 : onWall(o.kind) ? 0.2 : 0.6));
    for (const s of this.suspects) if (s.room_id === this.room_id) { const gap = distance(this.player, s) - 0.5; if (gap <= this.#m.reach && gap - 0.4 <= d) { d = gap - 0.4; best = { kind: "suspect", id: s.id }; } }
    return best;
  }

  update(seconds: number): SceneEvent[] {
    const events: SceneEvent[] = [];
    let left = Math.min(Math.max(0, seconds), MAX_FRAME);
    this.player.walking = false;
    while (left > 1e-9) {
      const dt = Math.min(left, MAX_MOVE / (this.#m.player_speed * this.sensitivity));
      left -= dt;
      this.#movePlayer(dt, events);
      for (const s of this.suspects) this.#moveSuspect(s, dt);
    }
    return events;
  }

  #movePlayer(dt: number, events: SceneEvent[]): void {
    const p = this.player, { x, y } = this.#input, move = this.#m.player_speed * this.sensitivity * dt;
    let walked = 0;
    if (x || y) {
      const force = Math.hypot(x, y), k = move / Math.max(1, force), from = { ...p };
      p.facing = face(x, y, p.facing);
      if (x) this.#slide("x", x * k, Math.abs(y) < force * 0.4);
      if (y) this.#slide("y", y * k, Math.abs(x) < force * 0.4);
      walked = distance(from, p);
    } else if (this.#target) {
      const t = this.#target;
      if (t.target?.kind === "suspect" && t.at) { // il a pu bouger entre-temps
        const now = cell(this.suspects.find((s) => s.id === t.target!.id)!);
        if (now.x !== t.at.x || now.y !== t.at.y) this.#go(this.#pathTo(t.target), t.target);
      }
      walked = follow(p, this.#path, move);
      if (this.#target && !this.#path.length) {
        const { target } = this.#target;
        this.#target = null;
        events.push({ type: "arrived", target });
      }
    }
    if (walked < 1e-6) return;
    p.walking = true;
    this.#walked += walked;
    if (this.#walked >= this.#m.stride) { this.#walked %= this.#m.stride; events.push({ type: "step" }); }
    const room = this.#roomAt(p);
    if (!room && !this.#inDoor) events.push({ type: "door" });
    this.#inDoor = !room;
    if (room && room !== this.room_id) { this.room_id = room; events.push({ type: "room", id: room }); }
  }
  /** Avance sur un axe ; devant une porte un peu décalée, glisse vers son milieu au lieu de rester coincé */
  #slide(axis: "x" | "y", by: number, assist: boolean): void {
    const p = this.player, other = axis === "x" ? "y" : "x", at = (a: number, b: number) => (axis === "x" ? this.#blocked(a, b) : this.#blocked(b, a));
    if (!at(p[axis] + by, p[other])) { p[axis] += by; return; }
    if (!assist) return;
    const middle = Math.floor(p[other]) + 0.5, gap = middle - p[other];
    if (Math.abs(gap) > 1e-6 && !at(p[axis] + by, middle)) p[other] += Math.sign(gap) * Math.min(Math.abs(gap), Math.abs(by));
  }

  #moveSuspect(s: SuspectActor, dt: number): void {
    const toPlayer = distance(s, this.player), patrol = this.#patrols.get(s.id);
    if (this.#talking === s.id || (toPlayer < this.#m.courtesy_distance && s.room_id === this.room_id)) { s.walking = false; s.facing = face(this.player.x - s.x, this.player.y - s.y, s.facing); return; }
    if (!patrol) return;
    if (patrol.path.length) {
      s.walking = follow(s, patrol.path, this.#m.suspect_speed * dt) > 0;
      s.room_id = this.#roomAt(s) ?? s.room_id;
      if (!patrol.path.length) { s.walking = false; patrol.pause = patrol.stops[patrol.next]!.pause_seconds; }
    } else if ((patrol.pause -= dt) <= 0) {
      if (!patrol.stops[patrol.next + patrol.way]) patrol.way = patrol.way === 1 ? -1 : 1;
      patrol.next += patrol.way;
      const to = patrol.stops[patrol.next]!;
      patrol.path = findPath(this.#free, cell(s), (p) => p.x === to.x && p.y === to.y) ?? [];
      if (!patrol.path.length) patrol.pause = to.pause_seconds;
    }
  }
}

function newPatrol(s: Extract<Suspect, { movement_mode: "patrol" }>): Patrol {
  const next = s.patrol_room_ids.indexOf(s.start_room_id);
  return { stops: s.patrol_stops, next, way: 1, pause: s.patrol_stops[next]!.pause_seconds, path: [] };
}
/** Distance d'un point au bord d'un rectangle (0 à l'intérieur) */
function distanceTo(p: Pos, r: { x: number; y: number; w: number; h: number }): number {
  return Math.hypot(Math.max(r.x - p.x, 0, p.x - r.x - r.w), Math.max(r.y - p.y, 0, p.y - r.y - r.h));
}

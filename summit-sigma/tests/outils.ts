import { readRawContent } from "../src/content/load-node.ts";
import type { Content } from "../src/content/types.ts";
import { validateContent } from "../src/content/validate.ts";
import { advance } from "../src/engine/stepPhysics.ts";
import type { GameEvent, Input, Rules, State, World } from "../src/engine/types.ts";
import { NO_INPUT } from "../src/engine/types.ts";
import { buildWorld, plainRules, spawn } from "../src/engine/world.ts";
import { Room } from "../src/schemas/chapters.ts";
import type { Collectible } from "../src/schemas/collectibles.ts";

export const report = validateContent(readRawContent());
export const content = report.content as Content, robot = report.robot!;
export const physics = content.physics.physics;
export const rules = (over: Partial<Rules> = {}): Rules => ({ ...plainRules(content.physics), ...over });

export const key = (k: Partial<Input> = {}): Input => ({ ...NO_INPUT, ...k });
export const RIGHT = key({ h: 1 }), LEFT = key({ h: -1 }), JUMP = key({ jump: true }), NONE = NO_INPUT;

/** Salle d'essai : un sol en ligne 18 (ses pieds à y = 144), le départ en case (5, 17), et ce que l'on ajoute. */
export function room(over: Record<string, unknown> = {}, cells: [number, number, string][] = [], hole: [number, number] | null = null): Room {
  const map = Array.from({ length: 22 }, (_, r) => [..."#" + (r === 0 || r >= 18 ? "#" : ".").repeat(38) + (r >= 15 && r < 18 ? "." : "#")]);
  if (hole) for (let r = 18; r < 22; r++) for (let c = hole[0]; c < hole[1]; c++) map[r]![c] = ".";
  map[17]![5] = "S";
  for (const [c, r, x] of cells) map[r]![c] = x;
  return Room.parse({
    id: "essai", name: "Essai", intent: "Essai", hint: null, mechanics: [], techniques: ["jump"], notions: [], difficulty: 1, dashes: 1,
    entry: { side: "left", from: 15, to: 18 }, exit: { side: "right", from: 15, to: 18 }, map: map.map((l) => l.join("")), frame: null, pulse: null, mirror: null, charge_start: null, points: null, vectors: null,
    entities: [], variants: [{ id: "a", set: {} }], medals: { argent: 3, or: 2, sigma: 1 }, ...over,
  });
}
export const world = (over: Record<string, unknown> = {}, opt: { cells?: [number, number, string][]; hole?: [number, number]; rules?: Partial<Rules>; beat?: number; berry?: Collectible } = {}): World =>
  buildWorld(room(over, opt.cells, opt.hole ?? null), rules(opt.rules), opt.beat ?? 30, opt.berry ?? null);

/** Joue des touches : [touches, nombre d'images], … Renvoie l'état et tout ce qui s'est passé. */
export function play(w: World, script: [Input, number][], from: State = spawn(w)): { s: State; events: GameEvent[]; path: { x: number; y: number }[] } {
  const events: GameEvent[] = [], path: { x: number; y: number }[] = [];
  for (const [input, n] of script) for (let i = 0; i < n; i++) { advance(w, from, input, events); path.push({ x: from.x, y: from.y }); }
  return { s: from, events, path };
}
export const kinds = (events: GameEvent[]): string[] => events.map((e) => e.type);
/** Le grimpeur posé à un autre endroit, le temps déjà lancé. */
export const place = (w: World, x: number, y: number, over: Partial<State> = {}): State => ({ ...spawn(w), x, y, t: 1, ground: false, ...over });
export const FLOOR = 144 - 11;

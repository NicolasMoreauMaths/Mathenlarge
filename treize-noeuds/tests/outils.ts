import { contentOrThrow } from "../src/engine/load-node.ts";
import { advance } from "../src/engine/physics.ts";
import type { GameEvent, Input, State, World } from "../src/engine/types.ts";
import { buildWorld } from "../src/engine/world.ts";
export const content = contentOrThrow();
export const fresh = () => buildWorld(content.physics, content.sections);
export const NONE: Input = { h: 0, v: 0, jump: false, dash: false, grab: false, rope: false };
export const key = (o: Partial<Input>): Input => ({ ...NONE, ...o });
/** Joue une suite de [touches, nombre d'images] et rend tous les évènements. */
export function play(w: World, s: State, list: [Input, number][]): GameEvent[] {
  const all: GameEvent[] = []; for (const [i, n] of list) for (let k = 0; k < n && !s.dead; k++) { const e: GameEvent[] = []; advance(w, s, { ...i }, e); all.push(...e); } return all;
}

// Le vrai moteur du jeu, vu par le robot : une salle, une fraise à rapporter, et la possibilité de retirer une mécanique.

import type { Room } from "../src/schemas/chapters.ts";
import type { Collectible } from "../src/schemas/collectibles.ts";
import type { MechanicId } from "../src/schemas/common.ts";
import type { Physics } from "../src/schemas/physics.ts";
import type { World } from "../src/engine/types.ts";
import { buildWorld } from "../src/engine/world.ts";

export const world = (room: Room, physics: Physics, beat: number, berry: Collectible | null = null): World =>
  buildWorld(room, { physics, spike_forgiveness: 0, extra_dash: 0, infinite_dash: false, invulnerable: false }, beat, berry);

/** Contre-épreuve : la même salle sans une mécanique. Est-elle encore franchissable ? */
export function without(w: World, m: MechanicId): World {
  switch (m) {
    case "pulse": return { ...w, cycle: 1, pulse_blocks: [], beams: w.beams.map((b) => ({ ...b, on: [false, true] })) };
    case "sign": return { ...w, fields: [] };
    case "vector": return { ...w, bubbles: [] };
    case "mirror": { const hidden = new Set(w.room.entities.filter((e) => e.kind === "hidden-platform").map((e) => `${e.x * 8},${e.y * 8}`)); return { ...w, blocks: w.blocks.filter((b) => !hidden.has(`${b.x},${b.y}`)), shards: w.shards.map((s) => ({ ...s, by_image: false })) }; }
    case "ratio": return { ...w, gates: w.gates.map((g) => ({ ...g, ratio: { num: 1, den: 1 } })) };
    case "charge": return { ...w, orbs: w.orbs.map((o) => ({ ...o, op: { type: "multiply", value: 1 } })) };
  }
}

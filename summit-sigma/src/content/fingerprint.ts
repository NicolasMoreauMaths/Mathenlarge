import { ENGINE_VERSION } from "../engine/stepPhysics.ts";
import type { Room } from "../schemas/chapters.ts";
import type { Collectible } from "../schemas/collectibles.ts";
import type { Physics } from "../schemas/physics.ts";

/** Empreinte courte d'un texte (FNV-1a, 2 × 32 bits) : sert à savoir si une mesure du robot est encore à jour. */
function hash(text: string): string {
  let a = 0x811c9dc5, b = 0x1000193;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x85ebca6b) ^ (b >>> 13); }
  return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
}

/** Tout ce qui change la façon de franchir la salle ; ni son nom, ni ses médailles. */
export function roomPrint(room: Room, physics: Physics, beat: number): string {
  const { name: _n, intent: _i, hint: _h, notions: _o, difficulty: _d, techniques: _t, medals: _m, ...play } = room;
  return hash(JSON.stringify([ENGINE_VERSION, play, physics, beat]));
}
export const berryPrint = (c: Collectible, room: string): string => hash(JSON.stringify([c.kind, c.x, c.y, c.condition, room]));

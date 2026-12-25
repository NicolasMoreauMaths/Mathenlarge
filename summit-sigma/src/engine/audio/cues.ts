// Du jeu vers le son : quel bruitage pour quel évènement, et à quelle hauteur.
// La hauteur porte du sens : une porte ×3/2 multiplie la fréquence par 3/2 (une quinte), et le battement
// monte d'un ton (×9/8) juste avant qu'un bloc ou un rayon apparaisse.

import type { Cue } from "../../schemas/audio.ts";
import type { ClimbEvent } from "../climb.ts";
import { forecast } from "../maths/pulse.ts";
import type { State, World } from "../types.ts";

export type Sounding = { cue: Cue; rate: number };
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
/** Gamme de do majeur, pour les éclats ramassés à la suite. */
const STAIRS = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8, 2];

/** Un bloc ou un rayon change-t-il d'état en apparaissant au prochain battement ? */
export const appearsNext = (w: World, t: number): boolean => [...w.pulse_blocks, ...w.beams].some((b) => { const f = forecast(w, b.on, t); return !f.active && f.in !== null && f.in <= w.beat; });

export function soundsOf(e: ClimbEvent, w: World, s: State): Sounding[] {
  const one = (cue: Cue, rate = 1): Sounding[] => [{ cue, rate }];
  switch (e.type) {
    case "flip": return one(e.g === 1 ? "flip-down" : "flip-up");
    case "gate": return one("gate", clamp(e.k.num / e.k.den, 0.25, 4));
    case "orb": return one(e.charge < 0 ? "orb-negative" : "orb");
    case "shard": return one("shard", STAIRS[clamp(w.shards.length - e.left - 1, 0, STAIRS.length - 1)]!);
    case "beat": return appearsNext(w, s.t) ? one("beat-warning", 9 / 8) : one("beat");
    case "room-cleared": return [...one("room-cleared"), ...(e.result.record && e.result.medal ? one("medal") : []), ...(e.result.berry ? one("berry-kept") : [])];
    case "room-entered": return [];
    default: return one(e.type);
  }
}

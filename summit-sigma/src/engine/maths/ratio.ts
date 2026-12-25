import { times } from "../../maths/ratio.ts";
import type { State, World } from "../types.ts";

/** Vitesse imposée par l'élan : exactement proportionnelle, jusqu'à la vitesse maximale. */
export const stripSpeed = (w: World, s: State): number => { const p = w.rules.physics.launch_strip; return Math.min(p.max_speed, (p.speed * s.kn) / s.kd); };
export const hasMomentum = (s: State): boolean => s.kn > 0;
export function loseMomentum(s: State): void { s.kn = 0; s.kd = 1; }

/** Une porte ne compte qu'une fois par passage. Renvoie vrai si l'élan vient de changer. */
export function passGate(w: World, s: State, inside: number): boolean {
  const crossed = inside >= 0 && inside !== s.gate;
  if (crossed) { const k = times({ num: s.kn, den: s.kd }, w.gates[inside]!.ratio); s.kn = k.num; s.kd = k.den; }
  s.gate = inside;
  return crossed;
}

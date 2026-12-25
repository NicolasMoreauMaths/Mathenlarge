import type { AssistOption, PhysicsFile } from "../schemas/physics.ts";
import type { Rules } from "./types.ts";

/** Aides choisies : pour chaque type, vrai ou faux, et la vitesse en %. */
export type Assist = { [K in Exclude<AssistOption["type"], "game-speed">]: boolean } & { "game-speed": number };
export const NO_ASSIST: Assist = { "game-speed": 100, "infinite-dash": false, invulnerable: false, "reveal-maths": false, "extra-dash": false, "freeze-numbers": false };
export const isAssisted = (a: Assist): boolean => (Object.keys(NO_ASSIST) as (keyof Assist)[]).some((k) => a[k] !== NO_ASSIST[k]);

export const profileOf = (file: PhysicsFile, id: string) => file.profiles.find((p) => p.id === id) ?? file.profiles.find((p) => p.is_default)!;

/** Règles d'une salle : la physique commune, les tolérances du profil, puis les aides. Un essai déjà lancé garde les siennes. */
export function rulesFor(file: PhysicsFile, profile_id: string, assist: Assist): Rules {
  const p = profileOf(file, profile_id), f = file.physics;
  return {
    physics: { ...f, jump: { ...f.jump, coyote_frames: p.coyote_frames, buffer_frames: p.jump_buffer_frames }, dash: { ...f.dash, buffer_frames: p.dash_buffer_frames } },
    spike_forgiveness: p.spike_forgiveness_px, extra_dash: assist["extra-dash"] ? 1 : 0, infinite_dash: assist["infinite-dash"], invulnerable: assist.invulnerable,
  };
}
/** Les indices s'éclairent-ils ? Aide choisie, ou profil qui les montre après quelques morts dans la salle. */
export function hintsLit(file: PhysicsFile, profile_id: string, assist: Assist, deaths_here: number): boolean {
  const after = profileOf(file, profile_id).reveal_after_deaths;
  return assist["reveal-maths"] || (after !== null && deaths_here >= after);
}

import { z } from "zod";
import { Id, Mechanic, byDevice, shortText } from "./common.ts";

/** Ce que l'interface sait faire pour embêter le joueur. Une farce gêne la vue ou presse le pas :
 *  elle ne change jamais la question, et chacune s'arrête ou se chasse d'elle-même. */
export const PRANK_TYPES = ["cat_paw", "paint_splat", "blackout", "torch", "fog", "popups", "melting_prompt", "flipped_prompt", "quake", "parade", "pocket_screen", "snow", "short_fuse", "rain"] as const;

export const Prank = z.strictObject({
  id: Id,
  label: shortText(26),
  description: byDevice(shortText(90)),
  type: z.enum(PRANK_TYPES),
  /** Personnages qui la font deux fois plus souvent que les autres. */
  friends: z.array(Id),
  /** Gestes que cette farce rendrait injouables. */
  not_with: z.array(Mechanic),
  /** Secondes ajoutées pour compenser la gêne. */
  bonus_sec: z.number().min(0).max(4),
  /** Part du temps laissée au joueur (1 : tout). */
  time_mult: z.number().min(0.6).max(1),
});
export type Prank = z.infer<typeof Prank>;
export const PranksFile = z.strictObject({ pranks: z.array(Prank).min(6) });

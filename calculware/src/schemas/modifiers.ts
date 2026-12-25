import { z } from "zod";
import { Id, shortText } from "./common.ts";

export const Modifier = z.strictObject({
  id: Id,
  label: shortText(24),
  description: shortText(120),
  /** « run » : choisi par le joueur · « auto » : posé par un micro-jeu (tempo_cap_modifier_id). */
  scope: z.enum(["run", "auto"]),
  tempo_cap_mult: z.number().min(0.5).max(3).optional(),
  hide_visual_guides: z.boolean().optional(),
  score_mult: z.number().min(0.1).max(5),
  /** Les commandes changent de côté ; les nombres et les figures restent à l'endroit. */
  mirror_ui: z.boolean().optional(),
  /** Vies en plus, ou en moins si le nombre est négatif. */
  extra_lives: z.number().int().optional(),
  incompatible_with: z.array(Id),
});
export type Modifier = z.infer<typeof Modifier>;
export const ModifiersFile = z.strictObject({ modifiers: z.array(Modifier).min(4) });

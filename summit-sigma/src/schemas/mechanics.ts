import { z } from "zod";
import { MechanicId, shortText } from "./common.ts";

/** Le carnet du grimpeur : une page par mécanique, ouverte quand on la rencontre, relue quand on veut. */
export const Mechanic = z.strictObject({
  id: MechanicId,
  name: shortText(24),
  /** La règle en une ligne, montrée à la première rencontre. */
  rule: shortText(80),
  page: z.array(shortText(170)).min(2).max(5),
  words: z.array(z.strictObject({ word: shortText(30), meaning: shortText(170), example: shortText(110) })).min(1),
  /** Le signal visible en plein vol, sans lire. */
  signal: shortText(170),
});
export type Mechanic = z.infer<typeof Mechanic>;
export const MechanicsFile = z.strictObject({ mechanics: z.array(Mechanic) });

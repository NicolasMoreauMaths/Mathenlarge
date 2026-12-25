import { z } from "zod";
import { Condition } from "./achievements.ts";
import { Color, Id, shortText } from "./common.ts";

/** Le visage du joueur : offert dès le début, ou gagné en jouant (la condition est celle des succès). */
export const Avatar = z.strictObject({
  id: Id,
  name: shortText(24),
  picture: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("drawing"), art: Id }),
    z.strictObject({ type: z.literal("character"), character_id: Id }),
  ]),
  /** Couleur du rond derrière le dessin. */
  color: Color,
  /** Comment le gagner ; null pour un avatar offert. */
  how: shortText(80).nullable(),
  condition: Condition.nullable(),
  secret: z.boolean(),
}).refine((a) => (a.how === null) === (a.condition === null), "« how » et « condition » vont ensemble");
export type Avatar = z.infer<typeof Avatar>;
export const AvatarsFile = z.strictObject({ avatars: z.array(Avatar).min(4) });

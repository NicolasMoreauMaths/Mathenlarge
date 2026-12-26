import { z } from "zod";
import { Color, HERO_COSTUMES, Id, shortText } from "./common.ts";

export const Costume = z.strictObject({ id: shortText(20), look: shortText(170) });
const Palette3 = z.strictObject({ main: Color, second: Color, accent: Color });

export const Hero = z.strictObject({
  id: Id,
  name: shortText(24),
  tagline: shortText(70),
  bio: shortText(320),
  colors: Palette3,
  /** Mêmes trois costumes pour chaque héros (voir HERO_COSTUMES). */
  costumes: z.array(Costume).length(HERO_COSTUMES.length),
  /** Effet dessiné seulement : aucun héros n'est plus fort qu'un autre. */
  power: z.strictObject({ name: shortText(30), visual: shortText(170), onomatopoeia: shortText(14) }),
  lines: z.strictObject({
    select: shortText(110), investigate: shortText(110), run: shortText(110),
    success: z.array(shortText(110)).min(2), blocked: z.array(shortText(110)).min(2), logic_gap: z.array(shortText(110)).min(2),
  }),
});
export type Hero = z.infer<typeof Hero>;

export const CastMember = z.strictObject({
  id: Id,
  name: shortText(28),
  role: z.enum(["alliée", "allié", "témoin", "gardien", "adversaire", "machine"]),
  bio: shortText(260),
  colors: Palette3,
  costumes: z.array(Costume).min(1),
});
export type CastMember = z.infer<typeof CastMember>;

export const Casting = z.strictObject({ heroes: z.array(Hero).min(4), cast: z.array(CastMember).min(4) });
export type Casting = z.infer<typeof Casting>;

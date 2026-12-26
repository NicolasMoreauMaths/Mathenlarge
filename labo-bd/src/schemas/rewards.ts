import { z } from "zod";
import { AchievementCondition } from "./achievements.ts";
import { Color, Id, shortText } from "./common.ts";
import { Onomatopoeia } from "./panels.ts";

/** Teinture du costume de héros : du plus sombre au plus clair, puis la couleur des ceintures, gants et détails. La peau et les cheveux ne changent pas. */
export const Dye = z.strictObject({
  ramp: z.array(Color).min(3).max(5), accent: Color,
  pattern: z.strictObject({ kind: z.enum(["dots", "checker", "rows", "columns", "crumble", "patches"]), color: Color, color2: Color.optional(), size: z.number().positive() }).optional(),
});
export type Dye = z.infer<typeof Dye>;
/** Formes laissées derrière le héros quand il se déplace. */
export const TRAIL_SHAPES = ["etoile", "goutte", "eclair", "papier", "carre", "flocon"] as const;

const base = { id: Id, name: shortText(28), /** Comment on la gagne, écrit pour l'élève. */ how: shortText(70), condition: AchievementCondition };
export const Outfit = z.strictObject({ ...base, dye: Dye });
export const Trail = z.strictObject({ ...base, shape: z.enum(TRAIL_SHAPES), colors: z.array(Color).min(1).max(6) });
export const Shout = z.strictObject({ ...base, word: Onomatopoeia });
export type Outfit = z.infer<typeof Outfit>; export type Trail = z.infer<typeof Trail>; export type Shout = z.infer<typeof Shout>;
export const RewardBank = z.strictObject({
  title: shortText(24), intro: shortText(90),
  /** Noms des trois étagères. */
  shelves: z.strictObject({ outfit: shortText(24), trail: shortText(24), shout: shortText(28) }),
  /** Nom de ce qu'on porte quand on n'a rien choisi. */
  none: z.strictObject({ outfit: shortText(28), trail: shortText(28), shout: shortText(28), word: Onomatopoeia }),
  outfits: z.array(Outfit).min(1), trails: z.array(Trail).min(1), shouts: z.array(Shout).min(1),
});
export type RewardBank = z.infer<typeof RewardBank>;

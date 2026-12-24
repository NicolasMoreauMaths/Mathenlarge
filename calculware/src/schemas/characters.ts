import { z } from "zod";
import { Color, Id, Text, Theme, shortText } from "./common.ts";

/** Effets visuels légers, propres à chaque chapitre. Ils habillent le bord de l'écran
 *  et ne touchent jamais à la figure à lire. */
export const GIMMICKS = ["flour_puffs", "deck_sway", "fizzy_bubbles", "speed_lines", "tv_static", "falling_boxes"] as const;

const Lines = z.array(shortText(64)).min(3, "au moins 3 répliques par situation");

export const Character = z.strictObject({
  id: Id,
  name: shortText(24),
  title: shortText(60),
  archetype_color: Color,
  accent_color: Color,
  motto: shortText(80),
  theme_tags: z.array(Theme).min(1),
  intro_verb: shortText(16),
  boss_microgame_id: Id,
  bio: Text.max(320),
  reactions: z.strictObject({ streak: Lines, fail_streak: Lines, boss_intro: Lines, win_run: Lines }),
  gimmick: z.strictObject({ type: z.enum(GIMMICKS), label: shortText(30), description: shortText(140) }),
});
export type Character = z.infer<typeof Character>;
export const CharactersFile = z.strictObject({ characters: z.array(Character).min(5).max(6) });

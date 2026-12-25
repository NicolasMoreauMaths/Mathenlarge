import { z } from "zod";
import { Ast } from "./ast.ts";
import { Cue } from "./audio.ts";
import { Id, OpId, shortText } from "./common.ts";
import { ComicPanel, Onomatopoeia } from "./panels.ts";
import { TestCase } from "./rules-of-scene.ts";
import { Stage } from "./stage.ts";

/** Ce qui arrive au corps du personnage quand ça tourne mal. */
export const TUMBLES = ["crepe", "affiche", "vrille", "electrise", "ballon", "trappe", "glisse", "affole", "tremble", "dort", "decor", "confettis", "gomme", "ejecte", "eternue", "titube"] as const;
export const PROP_MOVES = ["tombe", "surgit", "monte", "tourne", "brule", "fonce", "balaie"] as const;
/** Un raté de dessin animé. x et y : place de l'accessoire par rapport aux pieds du personnage, en pas ; w : sa largeur. */
export const Gag = z.strictObject({
  id: Id,
  /** Ce qu'on voit, pour celui qui relit les données. */
  look: shortText(120),
  body: z.enum(TUMBLES),
  props: z.array(z.strictObject({ image: Id, how: z.enum(PROP_MOVES), x: z.number(), y: z.number(), w: z.number().positive(), behind: z.boolean().optional(), delay: z.number().min(0).max(1500).optional() })).max(5),
  tint: z.enum(["encre", "suie", "blanc", "rouge"]).optional(),
  word: Onomatopoeia.optional(),
  cue: Cue,
  /** Durée, en millièmes de seconde. */
  ms: z.number().int().min(600).max(2600),
});
export type Gag = z.infer<typeof Gag>;
export const GagBank = z.strictObject({ gags: z.array(Gag).min(5) });

/** L'ouverture : un script déjà prêt, que l'élève n'a plus qu'à lancer. L'histoire commence après l'explosion. */
export const Opening = z.strictObject({
  title: shortText(40),
  stage: Stage,
  blocks: z.array(OpId).min(1),
  script: Ast,
  setup: TestCase.shape.setup,
  /** Ce que dit le guide, puis le mot du gros bouton. */
  invite: shortText(120),
  button: shortText(16),
  boom: Onomatopoeia,
  panels: z.array(ComicPanel).min(1),
});
export type Opening = z.infer<typeof Opening>;

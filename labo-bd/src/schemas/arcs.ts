import { z } from "zod";
import { Ast } from "./ast.ts";
import { Challenge } from "./challenges.ts";
import { EscapeClue, Unlock } from "./clues.ts";
import { Color, Id, Level, OpId, Pose, PosInt, shortText } from "./common.ts";
import { ComicPanel, VerdictPanel } from "./panels.ts";
import { ValidationRules } from "./rules-of-scene.ts";
import { Stage } from "./stage.ts";

/** Rappel gradué : le premier est gratuit, les suivants pèsent un peu sur le rang. */
export const Hint = z.strictObject({ tier: PosInt, about: z.enum(["enquête", "méthode", "script"]), text: shortText(190), cost: z.number().int().min(0).max(20) });
export type Hint = z.infer<typeof Hint>;

export const NewWord = z.strictObject({ word: shortText(30), meaning: shortText(200) });

export const Scene = z.strictObject({
  id: Id,
  arc_id: Id,
  level: Level,
  title: shortText(48),
  /** Le temps fort de la scène ; toutes ont les trois temps enquête, atelier, exécution. */
  kind: z.enum(["enquête", "création", "sabotage"]),
  notions: z.array(shortText(50)).min(1).max(4),
  /** Mots expliqués au moment où ils servent, puis rangés dans le lexique. */
  new_words: z.array(NewWord),
  comic_panels: z.array(ComicPanel).min(2),
  /** Les objets à fouiller se trouvent dans ce décor. */
  search_backdrop: Id,
  escape_clues: z.array(EscapeClue).min(2),
  unlock: Unlock,
  stage: Stage,
  /** Les blocs proposés dans l'atelier. */
  available_blocks: z.array(OpId).min(1),
  starter_ast: Ast,
  solution_ast: Ast,
  /** Ce que la saboteuse a déréglé, montré seulement après la réussite. */
  sabotages: z.array(z.strictObject({ id: Id, what: shortText(170) })),
  validation_rules: ValidationRules,
  graduated_hints: z.array(Hint).min(3),
  par_block_count: PosInt,
  /** Ratés montrés, à tour de rôle, quand rien ne bloque mais que le but n'est pas atteint. */
  gags: z.array(Id).min(1).max(4),
  verdicts: z.strictObject({ success: VerdictPanel, blocked: VerdictPanel, logic_gap: VerdictPanel }),
  /** Ce qu'on peut encore y faire une fois qu'elle est réussie. */
  challenges: z.array(Challenge).min(1),
});
export type Scene = z.infer<typeof Scene>;
/** Ce qu'il faut pour jouer un script sur une scène, sans enquête ni énigme : l'ouverture et l'atelier libre s'en servent aussi. */
export type PlayScene = Pick<Scene, "id" | "stage" | "available_blocks" | "starter_ast" | "validation_rules" | "verdicts" | "comic_panels">;

export const Arc = z.strictObject({
  id: Id,
  order: PosInt,
  level: Level,
  title: shortText(40),
  subtitle: shortText(90),
  summary: shortText(320),
  adversary: Id,
  /** La couverture de l'album : décor, couleur, et pose du héros face à son adversaire. */
  cover: z.strictObject({ backdrop: Id, color: Color, hero_pose: Pose, adversary_pose: Pose }),
  /** Attendus de programmation travaillés dans l'arc. */
  skills: z.array(shortText(110)).min(2),
  scenes: z.array(Scene).min(5),
  finale_panels: z.array(ComicPanel).min(2),
});
export type Arc = z.infer<typeof Arc>;

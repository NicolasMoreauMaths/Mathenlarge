import { z } from "zod";
import { MISTAKES } from "../engine/mistakes.ts";
import { Ast } from "./ast.ts";
import { Challenge } from "./challenges.ts";
import { EscapeClue, Unlock } from "./clues.ts";
import { Color, Id, Level, OpId, Pose, PosInt, shortText, Text } from "./common.ts";
import { ComicPanel, Onomatopoeia, VerdictPanel } from "./panels.ts";
import { TestCase, ValidationRules } from "./rules-of-scene.ts";
import { Sketch } from "./sketches.ts";
import { Stage } from "./stage.ts";

/** Rappel gradué : le premier est gratuit, les suivants pèsent un peu sur le rang. */
export const Hint = z.strictObject({ tier: PosInt, about: z.enum(["enquête", "méthode", "script"]), text: shortText(190), cost: z.number().int().min(0).max(20) });
export type Hint = z.infer<typeof Hint>;

export const NewWord = z.strictObject({ word: shortText(30), meaning: shortText(200) });

/** Le décor des épisodes hors-série d'une scène : tout ce qui change quand la mission dépasse le programme de la classe. */
export const HorsSerie = z.strictObject({ stage: Stage, available_blocks: z.array(OpId).min(1), starter_ast: Ast, time_limit: z.number().positive().max(60), cases: z.array(TestCase).min(1), new_words: z.array(NewWord), graduated_hints: z.array(Hint).min(1) });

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
  /** Calculé à la fabrication du jeu, jamais écrit à la main : les empreintes des erreurs classiques, à la place de la solution. */
  slips: z.strictObject({ known: z.record(z.string(), z.enum(MISTAKES)), bags: z.record(z.string(), z.tuple([z.string(), z.string()])) }).optional(),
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
  hors_serie: HorsSerie.optional(),
  /** Niveaux courts à faire juste avant : ils amènent, un par un, tout ce que la scène demande. */
  sketches: z.array(Sketch).default([]),
});
export type Scene = z.infer<typeof Scene>;
/** Ce qu'il faut pour jouer un script sur une scène, sans enquête ni énigme : l'ouverture et l'atelier libre s'en servent aussi. */
export type PlayScene = Pick<Scene, "id" | "stage" | "available_blocks" | "starter_ast" | "validation_rules" | "verdicts" | "comic_panels">;

/** Un album sombre : encre noire, papier blanc, taches rouges, et un rôdeur qui gomme les héros scène après scène. */
export const Noir = z.strictObject({
  /** Qui rôde, et dans quelle attitude. */
  prowler: z.strictObject({ who: Id, costume: Text, pose: Pose }),
  /** Morceaux déjà gommés sur les personnages, scène par scène (12 au plus). Un raté en ajoute un. */
  erased: z.array(z.number().int().min(0).max(12)),
  /** Ceux que la gomme n'atteint pas. */
  spared: z.array(Id),
  /** Scènes dont il traverse les planches. */
  crosses: z.array(Id),
  /** Dans l'atelier : première visite, écart entre deux, et temps pour le chasser, en secondes. Il ne touche jamais au résultat. */
  visits: z.strictObject({ first: PosInt, every: PosInt, warning: PosInt, max: PosInt }),
  lines: z.strictObject({ arrives: shortText(110), chased: z.array(shortText(60)).min(1), rubbed: shortText(130), redrawn: shortText(80), not_ready: shortText(130) }),
  cry: Onomatopoeia,
});
export type Noir = z.infer<typeof Noir>;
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
  noir: Noir.optional(),
  scenes: z.array(Scene).min(5),
  finale_panels: z.array(ComicPanel).min(2),
});
export type Arc = z.infer<typeof Arc>;

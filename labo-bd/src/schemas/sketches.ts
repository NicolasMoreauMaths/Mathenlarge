import { z } from "zod";
import { Ast, Stmt } from "./ast.ts";
import { Id, OpId, PosInt, shortText } from "./common.ts";
import { VerdictPanel } from "./panels.ts";
import { ValidationRules } from "./rules-of-scene.ts";
import { Stage } from "./stage.ts";

const Index = z.number().int().min(0);
/** Une télécommande : chaque touche ajoute un bloc et le joue aussitôt. `most` : après tant d'appuis, on recommence. */
const remote = { keys: z.array(Stmt).min(2).max(5), most: PosInt.optional() };
/** Ce que fait l'élève dans une esquisse. Chaque façon de jouer a ses propres gestes : c'est elle qui rend un niveau différent du précédent. */
export const SketchGame = z.discriminatedUnion("type", [
  /** Écrire un script, à partir de rien. */
  z.strictObject({ type: z.literal("programmer") }),
  /** Remettre en ordre un script déréglé. */
  z.strictObject({ type: z.literal("réparer") }),
  /** Écrire deux scripts qui se jouent en même temps. */
  z.strictObject({ type: z.literal("duo") }),
  /** Le script ne bouge pas : on ne change que les nombres. */
  z.strictObject({ type: z.literal("régler") }),
  /** Pas de bonne réponse : l'élève invente son numéro. */
  z.strictObject({ type: z.literal("inventer") }),
  /** Regarder `model` faire son numéro (son script reste secret), puis programmer le même. */
  z.strictObject({ type: z.literal("imiter"), model: Id }),
  /** Conduire en direct : le script s'écrit tout seul. */
  z.strictObject({ type: z.literal("piloter"), ...remote }),
  /** Conduire au tour par tour, pendant que quelqu'un d'autre bouge aussi. */
  z.strictObject({ type: z.literal("poursuivre"), ...remote }),
  /** Barrer le bloc de trop : `at` est sa place dans le script de départ. */
  z.strictObject({ type: z.literal("intrus"), at: Index }),
  /** Le script est écrit : on place l'objet `zone` là où il faut. `x`, `y` : une bonne place. */
  z.strictObject({ type: z.literal("piège"), zone: Id, x: z.number(), y: z.number() }),
  /** Retrouver le script d'après ses traces au sol, ou d'après un film. */
  z.strictObject({ type: z.literal("détective"), clue: z.enum(["traces", "film"]), scripts: z.array(Ast).length(3), answer: Index.max(2) }),
]);
export type SketchGame = z.infer<typeof SketchGame>;
export type GameType = SketchGame["type"];
export const GAME_TYPES = SketchGame.options.map((o) => o.shape.type.value) as GameType[];

/** Une esquisse : un niveau court avant une grande scène. Une petite situation, un geste, et c'est joué. */
export const Sketch = z.strictObject({
  id: Id,
  game: SketchGame,
  title: shortText(34),
  mission: shortText(110),
  /** Le bloc rencontré ici pour la première fois : une fiche le présente avant de commencer. */
  new_block: OpId.optional(),
  /** L'unique idée du niveau : dite en réussissant. */
  idea: shortText(130),
  /** Conseils du guide qui n'ont rien à faire dans ce niveau : ils attendent le suivant. */
  hush: z.array(z.enum(["slot", "menu", "coordinates", "boxes"])).optional(),
  /** Le quadrillage aide à compter les pas. */
  grid: z.boolean().default(false),
  /** Quand la scène se joue, tout est noir tant que cette zone est éteinte. */
  night: Id.optional(),
  /** La chute du gag, une fois le niveau réussi. */
  punchline: z.strictObject({ gag: Id, on: Id }).optional(),
  /** Une zone reprend un objet déjà dessiné pour n'importe quelle grande scène (`art`), à la même taille. */
  stage: Stage,
  available_blocks: z.array(OpId).min(1),
  starter_ast: Ast,
  solution_ast: Ast,
  validation_rules: ValidationRules,
  hints: z.array(shortText(190)).min(1).max(3),
  par_block_count: PosInt,
  verdicts: z.strictObject({ success: VerdictPanel, missed: VerdictPanel }),
});
export type Sketch = z.infer<typeof Sketch>;

/** Une façon de jouer : son nom, son dessin, et la règle en une phrase, montrée la première fois. */
export const GameWords = z.strictObject({ name: shortText(24), art: Id, how: shortText(150) });
/** Les mots communs à toutes les esquisses. */
export const SketchWords = z.strictObject({
  name: shortText(20), names: shortText(20), big: shortText(30),
  games: z.record(z.enum(GAME_TYPES as [GameType, ...GameType[]]), GameWords),
  new_block: shortText(24), remember: shortText(20), chapter: shortText(120), locked: shortText(60), written: shortText(120), lost: shortText(110),
});

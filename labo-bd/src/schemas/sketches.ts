import { z } from "zod";
import { MISTAKES } from "../engine/mistakes.ts";
import { Ast, Stmt } from "./ast.ts";
import { Cue } from "./audio.ts";
import { Id, OpId, PosInt, shortText } from "./common.ts";
import { VerdictPanel } from "./panels.ts";
import { Reveal } from "./reveal.ts";
import { ValidationRules } from "./rules-of-scene.ts";
import { Stage } from "./stage.ts";

const Index = z.number().int().min(0), Value = z.union([z.number(), z.string()]);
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
  z.strictObject({ type: z.literal("piloter"), ...remote, /** Le modèle à écouter avant de jouer, s'il faut le refaire de mémoire. */ film: Ast.optional() }),
  /** Conduire au tour par tour, pendant que quelqu'un d'autre bouge aussi. */
  z.strictObject({ type: z.literal("poursuivre"), ...remote }),
  /** Barrer le bloc de trop : `at` est sa place dans le script de départ. */
  z.strictObject({ type: z.literal("intrus"), at: Index }),
  /** Le script est écrit : on place l'objet `zone` là où il faut. `x`, `y` : une bonne place. */
  /** `along` : l'objet ne glisse que le long d'un axe (une piste). `step` : le cran du glissement. */
  z.strictObject({ type: z.literal("piège"), zone: Id, x: z.number(), y: z.number(), along: z.enum(["x", "y"]).optional(), step: PosInt.default(20) }),
  /** Retrouver le script d'après ses traces au sol, ou d'après un film. */
  z.strictObject({ type: z.literal("détective"), clue: z.enum(["traces", "film"]), scripts: z.array(Ast).length(3), answer: Index.max(2) }),
  /** Régler x et y, puis tirer : chaque tir réussi écrit « aller à x y ». Si la cible bouge (but « meets »), tous les tirs comptent. */
  /** `axis` : on ne vise que le long d'un axe, l'autre coordonnée reste celle du personnage. */
  z.strictObject({ type: z.literal("viser"), step: PosInt.default(20), most: PosInt.optional(), axis: z.enum(["x", "y"]).optional() }),
  /** Un script trop long : on choisit le motif qui se répète, et on le replie dans une boucle. */
  z.strictObject({ type: z.literal("plier") }),
  /** Un motif revient à plusieurs endroits : on en fait un bloc tout neuf, nommé `block`. */
  z.strictObject({ type: z.literal("fabriquer"), block: Id }),
  /** La boîte à rythmes : retrouver à l'oreille le motif de `model`, et le nombre de tours. Le dernier son est le silence. */
  z.strictObject({ type: z.literal("rythmer"), model: Id, beats: PosInt.max(8), seconds: z.number().positive(), sounds: z.array(z.strictObject({ word: shortText(12), cue: Cue.nullable() })).min(2).max(4) }),
  /** La boîte noire : on lui donne des nombres, on lit ce qui sort, et on retrouve son calcul (`steps` opérations) ou son script (parmi `scripts`). `self` : la réponse peut se calculer avec elle-même. */
  z.strictObject({ type: z.literal("interroger"), machine: Ast, steps: PosInt.max(2).optional(), self: z.boolean().optional(), scripts: z.array(Ast).length(3).optional() }),
  /** Le script pose des questions et ne bouge pas : on trouve quoi lui répondre. `answers` : une bonne façon de répondre. */
  z.strictObject({ type: z.literal("crocheter"), answers: z.array(Value), letters: z.boolean().optional() }),
  /** Écrire un script qui repasse exactement sur un dessin en pointillé. */
  z.strictObject({ type: z.literal("dessiner"), pen: Id }),
  /** Une seule case est fausse, et on n'a le droit d'en changer qu'une. */
  z.strictObject({ type: z.literal("dépanner") }),
  /** Le script est écrit, mais des cases sont vides : on y glisse le bon bloc rond, ou on y écrit le nombre. Les blocs ne bougent pas. */
  z.strictObject({ type: z.literal("compléter") }),
  /** Un script en pièces détachées : chaque pièce ne sert qu'une fois, et toutes sont réglées. */
  z.strictObject({ type: z.literal("assembler") }),
  /** Des images de la scène en vrac, à ranger d'après le script. `frames` : après combien de blocs chaque image est prise. */
  z.strictObject({ type: z.literal("ranger"), frames: z.array(Index).min(3).max(6) }),
  /** Faire le travail de l'ordinateur : dire ce que devient chaque boîte, ce qui est vrai, ce qui sera dit. */
  z.strictObject({ type: z.literal("calculer") }),
  /** Montrer du doigt : chaque question se répond en touchant un bloc du script (`at` : les blocs justes). `film` : ce qui s'est passé avant, avec un autre script. */
  z.strictObject({ type: z.literal("repérer"), finds: z.array(z.strictObject({ ask: shortText(110), at: z.array(z.string()).min(1), /** Dit après une erreur : où regarder, jamais la réponse. */ why: shortText(130) })).min(3).max(5), film: Ast.optional() }),
  /** Être le « si … sinon » : envoyer `who` au bon endroit, essai après essai. */
  z.strictObject({ type: z.literal("aiguiller"), who: Id, routes: z.array(Id).min(2).max(3) }),
  /** Relier les messages envoyés aux chapeaux qui les attendent. */
  z.strictObject({ type: z.literal("câbler") }),
  /** Un script contre un adversaire : chaque essai est une manche. */
  z.strictObject({ type: z.literal("duel"), rival: Id }),
  /** Arrêter `who` à la main dans `zone`, de plus en plus vite, puis lui choisir un capteur parmi `scripts`. `speeds` : pas par seconde. */
  z.strictObject({ type: z.literal("stopper"), who: Id, zone: Id, axis: z.enum(["x", "y"]), speeds: z.array(z.number()).min(2).max(4), scripts: z.array(Ast).length(3), answer: Index.max(2) }),
]);
export type SketchGame = z.infer<typeof SketchGame>;
export type GameType = SketchGame["type"];
export const GAME_TYPES = SketchGame.options.map((o) => o.shape.type.value) as GameType[];

/** Une esquisse : un niveau court avant une grande scène. Une petite situation, un geste, et c'est joué. */
/** Une étape d'échauffement : le même décor, avec un but plus petit. Le script se garde d'une étape à l'autre. */
export const Warmup = z.strictObject({ mission: shortText(110), /** Dit quand l'étape est réussie. */ cheer: shortText(130), solution_ast: Ast, validation_rules: ValidationRules, hints: z.array(shortText(190)).min(1).max(3) });
export type Warmup = z.infer<typeof Warmup>;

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
  /** Le résultat du script, juste ou faux, se voit dans la scène avant le verdict. Remplace le raté au hasard et la chute. */
  reveal: Reveal.optional(),
  /** La suite du niveau d'avant : même lieu, et ce qui y a été tracé reste (`stage.inked`). */
  sequel: z.boolean().optional(),
  /** Un niveau en étapes : ces petits buts d'abord, sans le bloc nouveau. La dernière étape, c'est le niveau lui-même. */
  warmups: z.array(Warmup).min(1).max(3).optional(),
  /** Dans un niveau en étapes : les blocs qui n'arrivent qu'à la dernière étape, avec le pouvoir (ses tests, par exemple). */
  late: z.array(OpId).optional(),
  /** Le coup de théâtre juste avant la dernière étape : le script est vidé, et quelqu'un s'en vante. */
  twist: z.strictObject({ who: Id, text: shortText(130), word: shortText(14) }).optional(),
  /** À la dernière étape, des blocs comptés : combien il en reste. La clé est un bloc, ou le nom d'un bloc fabriqué. */
  stock: z.record(z.string(), PosInt).optional(),
  /** Une zone reprend un objet déjà dessiné pour n'importe quelle grande scène (`art`), à la même taille. */
  stage: Stage,
  available_blocks: z.array(OpId).min(1),
  /** Les pièces détachées d'un script à assembler, dans l'ordre où on les voit. */
  kit: z.array(Stmt).optional(),
  starter_ast: Ast,
  solution_ast: Ast,
  /** Calculé à la fabrication du jeu, jamais écrit à la main : les empreintes des erreurs classiques, à la place de la solution. */
  slips: z.strictObject({ known: z.record(z.string(), z.enum(MISTAKES)), bags: z.record(z.string(), z.tuple([z.string(), z.string()])) }).optional(),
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
  /** Blocs des années d'avant, à ne pas réapprendre dans un album. */ basics: z.partialRecord(z.enum(["6e", "5e", "4e", "3e"]), z.array(OpId)), new_block: shortText(24),
  /** Un bloc nouveau arrive comme un pouvoir : son nom de pouvoir, et ce qu'il permet, en une phrase. */
  power: shortText(24), take: shortText(24), powers: z.partialRecord(OpId, z.strictObject({ name: shortText(26), text: shortText(120) })),
  /** La case volée par le Gommeur : ce qu'il dit dans chaque scène, et quand elle est toute redessinée. */ erased: z.strictObject({ title: shortText(30), count: shortText(30), whole: shortText(30), who: Id, beaten: shortText(110), taunts: z.record(z.string(), shortText(110)) }),
  /** Un niveau en étapes. `{i}` et `{n}` : l'étape et leur nombre. */ step: shortText(24), next_step: shortText(24), stolen: shortText(60), /** Ce que fait un bloc tout prêt, dont on ne montre pas la définition. */ gesture: shortText(80), /** Le titre du petit exemple d'une règle du jeu. */ example: shortText(24), remember: shortText(20), locked: shortText(60), written: shortText(120), lost: shortText(110),
  /** Ce que disent les tables de jeu quand on se trompe, ou quand on a fini. */
  slips: z.strictObject({ set: shortText(130), change: shortText(130), test: shortText(130), say: shortText(130), say_box: shortText(130), machine_again: shortText(130), machine_twice: shortText(130), done: shortText(130), strip: shortText(130), tired: shortText(130), lucky: shortText(130),
    /** Contre le hasard : une erreur fait recommencer, et la table dit pourquoi. */ again: shortText(130), twice: shortText(130), first: shortText(60), line: shortText(80), order: shortText(130), sensor: shortText(130), restart: shortText(60), found: shortText(130) }),
});

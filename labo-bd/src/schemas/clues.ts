import { z } from "zod";
import { Id, Pose, shortText } from "./common.ts";

export const CipherSpec = z.discriminatedUnion("type", [
  /** Écrit à l'envers, à lire dans le miroir. */
  z.strictObject({ type: z.literal("mirror") }),
  /** Chaque lettre avance de `shift` rangs dans l'alphabet. */
  z.strictObject({ type: z.literal("caesar"), shift: z.number().int().min(1).max(25) }),
  /** A = 1 + shift, B = 2 + shift… */
  z.strictObject({ type: z.literal("letter_numbers"), shift: z.number().int().min(0).max(25) }),
]);
export type CipherSpec = z.infer<typeof CipherSpec>;

const Hidden = shortText(260), Percent = z.number().min(0).max(100), Point = z.tuple([Percent, Percent]);
/** Rayon d'une roue dentée : petite, moyenne ou grande. */
const CogSize = z.number().int().min(1).max(3);
/** Un élément de la case à comparer. `change` : ce qui est différent dans la case de droite. */
export const CompareItem = z.strictObject({
  /** `cast` : un personnage. `clue` : un objet à fouiller de la même scène. */
  picture: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("cast"), who: Id, costume: shortText(20), pose: Pose }),
    z.strictObject({ type: z.literal("clue"), id: Id }),
  ]),
  /** Centre et hauteur, en centièmes de la case. */
  x: Percent, y: Percent, h: z.number().min(8).max(100),
  change: z.enum(["absent", "retourné", "agrandi", "recoloré", "penché", "déplacé"]).optional(),
});
export type CompareItem = z.infer<typeof CompareItem>;

/** Le geste d'enquête. Le texte révélé n'est lisible qu'après le geste. */
export const Interaction = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("inspect") }),
  z.strictObject({ type: z.literal("flip"), back_text: shortText(260) }),
  /** Encre invisible : on promène la lampe sur l'objet. */
  z.strictObject({ type: z.literal("lamp"), hidden_text: shortText(200) }),
  /** Morceaux à remettre dans l'ordre : `pieces` est donné dans le bon ordre, le jeu les mélange. */
  z.strictObject({ type: z.literal("assemble"), pieces: z.array(shortText(90)).min(3).max(6) }),
  z.strictObject({ type: z.literal("decode"), cipher: CipherSpec, coded: shortText(120), plain: shortText(120) }),

  // Les gestes ci-dessous finissent tous de la même façon : `hidden_text` devient lisible.
  /** Frotter ce qui recouvre le texte. `crayon` : on noircit le papier pour faire ressortir un creux. */
  z.strictObject({ type: z.literal("wipe"), cover: z.enum(["poussière", "buée", "suie", "craie", "givre", "rouille", "café", "crayon", "encre"]), hidden_text: Hidden }),
  /** Régler une radio, une antenne, un émetteur : le texte est brouillé tant qu'on n'est pas sur la bonne fréquence. */
  z.strictObject({ type: z.literal("tune"), min: z.number(), max: z.number(), step: z.number().positive(), target: z.number(), unit: shortText(8), hidden_text: Hidden }),
  /** Photo ou page déchirée : on échange les morceaux jusqu'à reconstituer l'image. */
  z.strictObject({ type: z.literal("jigsaw"), cols: z.number().int().min(2).max(4), rows: z.number().int().min(2).max(3), hidden_text: Hidden }),
  /** Suivre un câble emmêlé jusqu'à la bonne prise. Se tromper emmêle tout autrement. */
  z.strictObject({ type: z.literal("cable"), count: z.number().int().min(3).max(6), hidden_text: Hidden }),
  /** Deux cases presque pareilles : trouver ce qui change. */
  z.strictObject({ type: z.literal("compare"), backdrop: Id, view: z.strictObject({ x: z.number(), y: z.number(), w: z.number() }), items: z.array(CompareItem).min(3).max(10), hidden_text: Hidden }),
  /** Forcer un cadran à l'oreille : à chaque bon nombre, le bruit grossit, puis ça claque. */
  z.strictObject({ type: z.literal("safe"), size: z.number().int().min(10).max(40), stops: z.array(z.number().int().min(0)).min(2).max(4), hidden_text: Hidden }),
  /** Remettre des roues dentées sur leurs axes : `cogs` donne la bonne taille de chacune, `spare` les roues en trop. */
  z.strictObject({ type: z.literal("gears"), cogs: z.array(CogSize).min(2).max(4), spare: z.array(CogSize).max(3), hidden_text: Hidden }),
  /** Promener une loupe pour trouver des mots minuscules. */
  z.strictObject({ type: z.literal("magnify"), spots: z.array(z.strictObject({ x: Percent, y: Percent, text: shortText(40) })).min(2).max(6), hidden_text: Hidden }),
  /** Équilibrer une balance avec des poids. */
  z.strictObject({ type: z.literal("balance"), weights: z.array(z.number().positive()).min(3).max(7), target: z.number().positive(), unit: shortText(14), hidden_text: Hidden }),
  /** Tourner une manivelle. Avec `per_turn`, un compteur montre ce que chaque tour ajoute. */
  z.strictObject({ type: z.literal("crank"), turns: z.number().int().min(2).max(8), start: z.number().optional(), per_turn: z.number().optional(), counter: shortText(20).optional(), hidden_text: Hidden }),
  /** Fouiller le bon tiroir. Les autres contiennent de drôles de choses. */
  z.strictObject({ type: z.literal("drawers"), drawers: z.array(z.strictObject({ label: shortText(16), content: shortText(90) })).min(3).max(8), answer: z.number().int().min(0), hidden_text: Hidden }),
  /** Répéter une suite de sons et de lumières. */
  z.strictObject({ type: z.literal("simon"), pads: z.number().int().min(3).max(5), sequence: z.array(z.number().int().min(0)).min(3).max(7), hidden_text: Hidden }),
  /** Suivre un trajet du doigt, du départ à l'arrivée. */
  z.strictObject({ type: z.literal("trace"), path: z.array(Point).min(2).max(24), hidden_text: Hidden }),
  /** Relier chaque étiquette de gauche à celle de droite qui va avec. */
  z.strictObject({ type: z.literal("match"), pairs: z.array(z.strictObject({ left: shortText(48), right: shortText(48) })).min(2).max(4), hidden_text: Hidden }),
  /** Relier les points dans l'ordre. `labels` : ce qui est écrit à côté de chaque point, sinon 1, 2, 3… */
  z.strictObject({ type: z.literal("dots"), points: z.array(Point).min(4).max(16), labels: z.array(shortText(8)).optional(), closed: z.boolean().optional(), hidden_text: Hidden }),
  /** Taper sur une vieille machine, ou secouer un objet. */
  z.strictObject({ type: z.literal("shake"), hits: z.number().int().min(3).max(9), noise: shortText(14), hidden_text: Hidden }),
  /** Attraper quelque chose qui s'échappe. */
  z.strictObject({ type: z.literal("catch"), what: z.enum(["papier", "pigeon", "mouche"]), times: z.number().int().min(2).max(5), hidden_text: Hidden }),
  /** Cache percé de trous, à tourner sur un carré de lettres. `turn` : quarts de tour qui font apparaître `plain`. */
  z.strictObject({ type: z.literal("grille"), rows: z.array(z.string().regex(/^[A-Z]+$/)).min(4).max(6), holes: z.array(z.tuple([z.number().int().min(0), z.number().int().min(0)])).min(4).max(16), turn: z.number().int().min(1).max(3), plain: shortText(40), hidden_text: Hidden }),
  /** Tableau électrique : chaque interrupteur change aussi ses voisins. Tout doit s'allumer. */
  z.strictObject({ type: z.literal("lights"), start: z.array(z.boolean()).min(3).max(6), hidden_text: Hidden }),
  /** Tuyaux à tourner : l'encre entre à gauche et doit sortir à droite. `rows` montre une solution. */
  z.strictObject({ type: z.literal("pipes"), rows: z.array(z.string().regex(/^[─│┌┐└┘├┤┬┴┼ ]+$/)).min(2).max(4), enter: z.number().int().min(0), exit: z.number().int().min(0), hidden_text: Hidden }),
  /** Compter en marquant chaque chose. */
  z.strictObject({ type: z.literal("tally"), count: z.number().int().min(3).max(9), thing: z.enum(["robot", "nœud", "doigt"]), hidden_text: Hidden }),
]);
export type Interaction = z.infer<typeof Interaction>;
export type GestureType = Interaction["type"];
export const GESTURE_TYPES = Interaction.options.map((o) => o.shape.type.value) as readonly GestureType[];
/** Une sorte de geste, avec ses réglages. */
export type Play<T extends GestureType> = Extract<Interaction, { type: T }>;

export const FactValue = z.union([z.number(), shortText(60), z.array(z.union([z.number(), shortText(60)])).min(1)]);
export type FactValue = z.infer<typeof FactValue>;
/** Ce que l'élève apprend. `evidence` est la phrase de l'indice où on le lit : elle doit s'y trouver mot pour mot. */
export const Fact = z.strictObject({ id: Id, value: FactValue, evidence: shortText(260) });
export type Fact = z.infer<typeof Fact>;

export const EscapeClue = z.strictObject({
  id: Id,
  kind: z.enum(["affiche", "post-it", "objet", "écran", "plan", "carnet", "étiquette", "photo", "page-déchirée", "machine"]),
  name: shortText(40),
  /** Zone à toucher dans la case d'enquête, en pourcentage. */
  hotspot: z.strictObject({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }),
  text: shortText(280),
  interaction: Interaction,
  /** Indices à avoir ouverts avant celui-ci (une clé, une lampe…). */
  requires: z.array(Id).optional(),
  reveals: z.array(Fact),
  /** Fausse piste assumée : elle n'apprend rien d'utile, mais raconte quelque chose. */
  decoy: z.boolean().optional(),
});
export type EscapeClue = z.infer<typeof EscapeClue>;

/** Comment la réponse du verrou se déduit des indices : le validateur refait le raisonnement. */
export const Derivation = z.discriminatedUnion("op", [
  z.strictObject({ op: z.literal("read"), fact: Id }),
  z.strictObject({ op: z.literal("acrostic"), fact: Id }),
  z.strictObject({ op: z.literal("product"), facts: z.array(Id).min(2) }),
  z.strictObject({ op: z.literal("sum"), facts: z.array(Id).min(1) }),
  z.strictObject({ op: z.literal("quotient"), facts: z.array(Id).length(2) }),
  z.strictObject({ op: z.literal("remainder"), facts: z.array(Id).length(2) }),
  z.strictObject({ op: z.literal("concat"), facts: z.array(Id).min(2) }),
  z.strictObject({ op: z.literal("count"), fact: Id }),
  z.strictObject({ op: z.literal("count_greater"), fact: Id, than: Id }),
  z.strictObject({ op: z.literal("count_equal"), fact: Id, to: Id }),
]);
export type Derivation = z.infer<typeof Derivation>;

/** Le verrou qui sépare l'enquête de l'atelier de blocs. */
export const Unlock = z.strictObject({
  lock: z.enum(["word", "number", "choice"]),
  prompt: shortText(200),
  answer: z.union([z.number(), shortText(40)]),
  /** Autres écritures acceptées. Majuscules, accents et espaces ne comptent jamais. */
  accept: z.array(shortText(40)).optional(),
  choices: z.array(shortText(60)).min(2).max(4).optional(),
  derivation: Derivation,
  /** Faits supplémentaires dont l'élève a besoin pour écrire le script. */
  also_needed: z.array(Id),
  wrong: shortText(170),
  /** La règle découverte, qui reste affichée pendant l'atelier de blocs. */
  mission: shortText(240),
});
export type Unlock = z.infer<typeof Unlock>;

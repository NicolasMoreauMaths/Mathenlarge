import { z } from "zod";
import { Id, shortText } from "./common.ts";

export const CipherSpec = z.discriminatedUnion("type", [
  /** Écrit à l'envers, à lire dans le miroir. */
  z.strictObject({ type: z.literal("mirror") }),
  /** Chaque lettre avance de `shift` rangs dans l'alphabet. */
  z.strictObject({ type: z.literal("caesar"), shift: z.number().int().min(1).max(25) }),
  /** A = 1 + shift, B = 2 + shift… */
  z.strictObject({ type: z.literal("letter_numbers"), shift: z.number().int().min(0).max(25) }),
]);
export type CipherSpec = z.infer<typeof CipherSpec>;

/** Le geste d'enquête. Le texte révélé n'est lisible qu'après le geste. */
export const Interaction = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("inspect") }),
  z.strictObject({ type: z.literal("flip"), back_text: shortText(260) }),
  /** Encre invisible : on promène la lampe sur l'objet. */
  z.strictObject({ type: z.literal("lamp"), hidden_text: shortText(200) }),
  /** Morceaux à remettre dans l'ordre : `pieces` est donné dans le bon ordre, le jeu les mélange. */
  z.strictObject({ type: z.literal("assemble"), pieces: z.array(shortText(90)).min(3).max(6) }),
  z.strictObject({ type: z.literal("decode"), cipher: CipherSpec, coded: shortText(120), plain: shortText(120) }),
]);
export type Interaction = z.infer<typeof Interaction>;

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

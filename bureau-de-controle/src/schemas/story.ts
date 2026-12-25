// Le fil rouge : intro, gazette du matin, courrier, rencontres au guichet et
// fins. Le moteur ne connaît que des conditions, des choix et deux compteurs
// (l'objectif, que l'on achète, et le chantier, qui avance à chaque verdict juste).

import { z } from "zod";
import { Id, NonNegInt, PosInt, Text, uniqueList } from "./common.ts";
import { Reply } from "./visitors.ts";

const Flags = uniqueList(Id).default([]);

/** Une condition est remplie quand tout ce qu'elle demande est vrai ; vide, elle l'est toujours. */
const condition = {
  /** choix déjà faits par le joueur (posés par `sets`) */
  needs: Flags,
  unless: Flags,
  /** part de verdicts justes depuis le début, en % */
  min_rate: z.number().min(0).max(100).optional(),
  /** le chantier a-t-il assez de pièces ? */
  project: z.enum(["done", "open"]).optional(),
  /** nombre d'objets de l'objectif déjà achetés */
  min_goal: NonNegInt.optional(),
  max_goal: NonNegInt.optional(),
  /** à la maison : aucune situation en cours et aucune dette (ou l'inverse) */
  serene: z.boolean().optional(),
};
export const Condition = z.strictObject(condition);
export type Condition = z.infer<typeof Condition>;

/** Images que le jeu sait dessiner. */
export const INTRO_PICTURES = ["fallen", "office", "site", "station"] as const;
export const ENDING_PICTURES = ["train", "farewell", "walk", "raft", "lanterns", "rebuild", "round", "office"] as const;

export const Choice = z.strictObject({
  label: Text.max(60),
  /** ce tampon s'imprime sur le document */
  stamp: z.enum(["approve", "reject"]).optional(),
  needs: Flags,
  unless: Flags,
  /** effets, affichés sur le bouton */
  money: z.number().int().default(0),
  pieces: z.number().int().default(0),
  sets: Flags,
  clears: Flags,
  reply: Reply,
  mood: z.enum(["neutral", "happy", "sad", "shocked"]).default("neutral"),
  /** la légende de la photo punaisée au tableau de souvenirs */
  memory: Text.max(110),
});
export type Choice = z.infer<typeof Choice>;

export const Encounter = z.strictObject({
  id: Id,
  /** le titre de la photo souvenir */
  title: Text.max(32),
  day: PosInt,
  /** juste avant la copie n° … ; sans cette ligne, après la dernière copie du jour */
  before: PosInt.optional(),
  /** une seule rencontre par tirage : elle change d'une partie à l'autre */
  draw: Id.optional(),
  /** « cheffe », un visiteur ou une personne de `people` */
  who: Id,
  /** déguisement : un autre nom, d'autres images */
  name: Text.max(30).optional(),
  portrait: Id.optional(),
  says: Reply,
  document: z.strictObject({
    title: Text, lines: z.array(Text).min(1).max(5),
    /** un tampon bizarre, déjà imprimé */
    fake_stamp: Text.max(12).optional(),
  }),
  choices: z.array(Choice).min(1).max(4),
  ...condition,
});
export type Encounter = z.infer<typeof Encounter>;

export const Ending = z.strictObject({ id: Id, title: Text, picture: z.enum(ENDING_PICTURES), text: Text, /** montré tant que la fin n'est pas découverte */ hint: Text, ...condition });
export type Ending = z.infer<typeof Ending>;

export const StoryFile = z.strictObject({
  version: z.literal(1),
  /** {price}, {count}, {target} et {days} sont remplacés à l'affichage */
  intro: z.array(z.strictObject({ picture: z.enum(INTRO_PICTURES), title: Text, text: Text })).min(1),
  /** ce que le joueur économise : à acheter le soir, un par un */
  goal: z.strictObject({ label: Text, item: Text, note: Text, price: PosInt, count: PosInt }),
  /** ce que toute la ville construit : une pièce par verdict juste */
  project: z.strictObject({ label: Text, target: PosInt }),
  /** choix posé d'office quand une fin a déjà été vue dans une autre partie */
  returning: Id.optional(),
  people: z.array(z.strictObject({ id: Id, name: Text.max(30) })),
  /** la une du jour : la première dont la condition est remplie */
  mornings: z.array(z.strictObject({ day: PosInt, headline: Text, text: Text, ...condition })),
  /** brèves tirées au sort, deux par jour */
  briefs: z.array(Text),
  /** signature du courrier */
  letters_from: Text.optional(),
  letters: z.array(z.strictObject({ day: PosInt, text: Text, ...condition })),
  encounters: z.array(Encounter),
  /** la première fin dont la condition est remplie */
  endings: z.array(Ending).min(1),
  /** ce que deviennent les autres : toutes les lignes dont la condition est remplie */
  epilogue: z.array(z.strictObject({ text: Text, ...condition })),
});
export type StoryFile = z.infer<typeof StoryFile>;

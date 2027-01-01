// Le dénouement : le résultat du script, juste ou faux, se voit dans la scène avant le verdict. C'est lui qui fait rire, et lui qui explique l'erreur.
import { z } from "zod";
import { Cue } from "./audio.ts";
import { Id, PosInt, shortText, Text } from "./common.ts";
import { VerdictPanel } from "./panels.ts";

/** Ce que dit le verdict d'un essai raté, selon ce qu'on vient de voir. Sans ligne pour un cas, `verdicts.missed` parle. */
const Endings = z.strictObject({
  /** Rien n'a été annoncé, ou personne n'a bougé. */ none: VerdictPanel, less: VerdictPanel, more: VerdictPanel,
  /** Juste trop court : voir `near`. */ near: VerdictPanel.optional(),
});
/** Quelqu'un ou quelque chose de la scène (par son nom), ou un endroit, en pas. */
const Num = z.number(), Spot = z.union([Id, z.tuple([Num, Num])]), Look = Text.optional();
/** Combien d'objets : un nombre, ce que le personnage a annoncé (`dit`), ce qu'il fallait annoncer (`juste`), la dernière réponse tapée (`réponse`) ou le nombre de tours différents (`tours`). */
const Count = z.union([PosInt, z.enum(["dit", "juste", "réponse", "tours"])]);
/** Ce qu'un corps sait faire. Les poses (`tombe`, `aplati`, `gonfle`...) restent jusqu'à la fin, `debout` les efface. */
export const MOVES = ["saute", "tremble", "secoue", "danse", "tourne", "tombe", "aplati", "gonfle", "énorme", "rapetisse", "tête-en-bas", "penche", "disparaît", "debout", "retourne", "dort", "pompe", "bat"] as const;
/** Un geste de la mise en scène. `prop: "cas"` : l'objet de l'essai en cours (voir `vary`). */
export const Act = z.discriminatedUnion("do", [
  /** Des objets tombent du ciel et s'entassent autour de quelqu'un. Le compteur les compte. */
  z.strictObject({ do: z.literal("pluie"), prop: Id, look: Look, n: Count, /** Combien d'objets pour un. */ per: PosInt.optional(), on: Spot, size: Num.optional(), /** Largeur du tas, en pas. */ wide: PosInt.optional() }),
  /** Des objets volent de quelqu'un vers quelqu'un, et disparaissent à l'arrivée si `gone`. */
  z.strictObject({ do: z.literal("lance"), prop: Id, look: Look, n: Count, from: Spot, to: Spot, size: Num.optional(), gone: z.boolean().optional() }),
  /** Un objet arrive et reste. `ratio` : il est grand comme le résultat annoncé l'est par rapport au bon. */
  z.strictObject({ do: z.literal("pose"), name: Id, prop: Id, look: Look, at: z.tuple([Num, Num]), size: Num.optional(), ratio: z.boolean().optional(), flip: z.boolean().optional(), from: z.enum(["haut", "gauche", "droite", "bas", "rien"]).optional(), behind: z.boolean().optional() }),
  /** Quelqu'un se déplace. */
  z.strictObject({ do: z.literal("va"), who: Id, to: z.tuple([Num, Num]).optional(), by: z.tuple([Num, Num]).optional(), how: z.enum(["marche", "glisse", "fonce", "bond", "vol"]), ms: PosInt.optional(), /** Degrés tournés en route. */ spin: Num.optional() }),
  z.strictObject({ do: z.literal("corps"), who: Id, how: z.enum(MOVES), times: Count.optional() }),
  /** Change d'image : le costume d'un personnage, ou l'autre dessin d'un objet. */
  z.strictObject({ do: z.literal("change"), who: Id, look: Text }),
  z.strictObject({ do: z.literal("mot"), text: shortText(18), style: z.enum(["eclair", "splash", "craquement", "souffle"]), at: Spot, size: PosInt.optional() }),
  z.strictObject({ do: z.literal("choc"), at: Spot }), z.strictObject({ do: z.literal("poussière"), at: Spot }), z.strictObject({ do: z.literal("fête") }),
  z.strictObject({ do: z.literal("son"), cue: Cue }), z.strictObject({ do: z.literal("attend"), ms: PosInt }),
]);
export type Act = z.infer<typeof Act>;
/** Une suite de gestes. Une liste dans la liste : ces gestes-là se font ensemble. */
const Acts = z.array(z.union([Act, z.array(Act).min(2).max(6)])).min(1).max(12);

export const Reveal = z.discriminatedUnion("type", [
  /**
   * La nuée : autant de pigeons que `count` en annonce se posent sur `on`. `real` : ceux du jour. `old` : ceux d'hier, déjà dans la boîte, qui
   * arrivent en bonnet de nuit. Les pigeons du jour qu'on a oubliés vont se plaindre sur la tête de `count`.
   */
  z.strictObject({ type: z.literal("nuée"), count: Id, on: Id, real: PosInt, old: PosInt, /** Le mot du compteur. */ unit: shortText(20), endings: Endings }),
  /** Le montage : autant de roues que `count` en annonce tombent du ciel sur les planches commandées (la réponse à la question), puis `rider` essaie. */
  z.strictObject({ type: z.literal("montage"), count: Id, rider: Id, per: PosInt, unit: shortText(20), endings: Endings }),
  /** Le départ : `train` ferme sa porte et s'en va, avec `who` dedans, devant ou dessus. `near` : à combien de pas du bord de `door` on a le nez dans la porte. */
  z.strictObject({ type: z.literal("départ"), who: Id, train: Id, door: Id, near: PosInt, endings: Endings }),
  /**
   * Le gag : une petite mise en scène écrite dans la banque, une par résultat possible. `of` : ce qu'on regarde chez `by`.
   * `nombre` : le dernier nombre annoncé, comparé au bon (`less`, `more`). `mot` : a-t-il dit `word` quand il fallait ? Oublié : `less` ; dit pour rien : `more` ; bien
   * resté silencieux : `quiet`. `essai` : réussi ou non. `tours` : pour un niveau d'invention, le nombre de tours différents. Sans mise en scène pour un résultat, `wrong`.
   */
  z.strictObject({ type: z.literal("gag"), by: Id, of: z.enum(["nombre", "mot", "essai", "tours"]), word: Text.optional(), unit: shortText(20).optional(), /** L'objet de chaque essai. */ vary: z.record(Id, Id).optional(),
    acts: z.strictObject({ right: Acts, quiet: Acts.optional(), none: Acts.optional(), less: Acts.optional(), more: Acts.optional(), wrong: Acts.optional() }),
    endings: z.strictObject({ none: VerdictPanel.optional(), less: VerdictPanel.optional(), more: VerdictPanel.optional(), wrong: VerdictPanel.optional() }) }),
]);
export type Reveal = z.infer<typeof Reveal>;

// Le dénouement : le résultat du script, juste ou faux, se voit dans la scène avant le verdict. C'est lui qui fait rire, et lui qui explique l'erreur.
import { z } from "zod";
import { Id, PosInt, shortText } from "./common.ts";
import { VerdictPanel } from "./panels.ts";

/** Ce que dit le verdict d'un essai raté, selon ce qu'on vient de voir. Sans ligne pour un cas, `verdicts.missed` parle. */
const Endings = z.strictObject({
  /** Rien n'a été annoncé, ou personne n'a bougé. */ none: VerdictPanel, less: VerdictPanel, more: VerdictPanel,
  /** Juste trop court : voir `near`. */ near: VerdictPanel.optional(),
});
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
]);
export type Reveal = z.infer<typeof Reveal>;

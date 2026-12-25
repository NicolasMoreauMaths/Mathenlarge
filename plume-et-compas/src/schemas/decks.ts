// Les decks de départ : une façon de jouer, ses premières cartes, son objet.
// Un deck se distingue par son STYLE, jamais par un thème de maths : sinon on
// pourrait éviter les thèmes où l'on est moins à l'aise.

import { z } from "zod";
import { Id, PosInt, Text } from "./common.ts";

export const DeckDef = z.strictObject({
  id: Id,
  name: Text,
  /** la façon de jouer, en quelques mots */
  style: Text,
  /** comment on gagne avec ce deck, expliqué à l'élève */
  description: Text,
  /** les façons de jouer de ce deck : chacune a ses cartes (cards.json, style) */
  styles: z.array(z.strictObject({ id: Id, name: Text, text: Text })).default([]),
  icon: Id,
  /** dessin du personnage */
  hero: Id,
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  starting_deck: z.array(z.strictObject({ card: Id, count: PosInt })).min(1),
  starting_relics: z.array(Id),
});
export type DeckDef = z.infer<typeof DeckDef>;

export const DecksFile = z.strictObject({
  version: z.literal(1),
  /** le premier de la liste est le deck proposé par défaut */
  decks: z.array(DeckDef).min(1),
});
export type DecksFile = z.infer<typeof DecksFile>;

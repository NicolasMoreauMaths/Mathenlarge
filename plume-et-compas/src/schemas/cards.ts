import { z } from "zod";
import { CardRarity, CardType, Id, NonNegInt, Text } from "./common.ts";
import { CombatEffect } from "./effects.ts";

export const CARD_KEYWORDS = ["exhaust", "ethereal", "innate", "retain", "unplayable", /** se joue avec toute l'encre restante (son effet spend_energy la dépense) */ "all_energy"] as const;
export const CardKeyword = z.enum(CARD_KEYWORDS);

export const CardTargeting = z.enum(["enemy", "all_enemies", "self", "none"]);

/** Ce qui change quand la carte est améliorée (« mise au propre »). */
export const CardUpgrade = z.strictObject({
  cost: NonNegInt.max(5).optional(),
  effects: z.array(CombatEffect).optional(),
  combo: z.array(CombatEffect).optional(),
  keywords: z.array(CardKeyword).optional(),
});

export const CardDef = z.strictObject({
  id: Id,
  name: Text,
  type: CardType,
  rarity: CardRarity,
  cost: NonNegInt.max(5),
  target: CardTargeting,
  /** Étiquettes pédagogiques : désignent les banques d'exercices tirées quand la carte est jouée. */
  tags: z.array(Id),
  /** Deck auquel la carte est réservée (voir decks.json) ; absent : tous les decks peuvent la trouver. */
  deck: Id.optional(),
  /** façon de jouer à laquelle la carte appartient, parmi celles de son deck (decks.json, styles) */
  style: Id.optional(),
  effects: z.array(CombatEffect),
  /** Effets bonus appliqués seulement en cas de bonne réponse (« Combo Précision »). */
  combo: z.array(CombatEffect).optional(),
  keywords: z.array(CardKeyword).optional(),
  upgrade: CardUpgrade.optional(),
  art: Id,
  flavor: z.string().optional(),
});
export type CardDef = z.infer<typeof CardDef>;

export const CardsFile = z.strictObject({
  version: z.literal(1),
  cards: z.array(CardDef).min(1),
});
export type CardsFile = z.infer<typeof CardsFile>;

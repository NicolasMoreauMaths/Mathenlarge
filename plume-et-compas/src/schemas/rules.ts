// Tous les réglages du jeu (équilibrage, carte d'acte, récompenses, règles du
// « Combo Précision »…). Le moteur lit ces valeurs : il n'en invente aucune.

import { z } from "zod";
import { CardType, Id, IntRange, Level, NonNegInt, PosInt, Text } from "./common.ts";

const weights = <K extends string>(keys: readonly K[]) =>
  z.strictObject(Object.fromEntries(keys.map((k) => [k, NonNegInt])) as Record<K, typeof NonNegInt>)
    .refine((w) => Object.values(w as Record<string, number>).some((n) => n > 0), "au moins un poids doit être > 0");

export const ROOM_TYPES = ["combat", "elite", "event", "campfire", "shop", "boss"] as const;
export const RoomType = z.enum(ROOM_TYPES);
export type RoomType = z.infer<typeof RoomType>;

const cardRarityWeights = weights(["common", "uncommon", "rare"] as const);
/** Les cartes légendaires ne se gagnent que contre un boss : aucun autre tirage n'a de poids pour elles. */
const bossRarityWeights = weights(["common", "uncommon", "rare", "legendary"] as const);

export const Rules = z.strictObject({
  version: z.literal(1),
  title: Text,
  levels: z.array(z.strictObject({ id: Level, label: Text, description: Text })).min(1),
  /** Thèmes pédagogiques : les étiquettes des cartes et les thèmes des banques y font référence. */
  themes: z.array(z.strictObject({ id: Id, label: Text, short: Text, color: z.string().regex(/^#[0-9a-fA-F]{6}$/), icon: Id })).min(1),
  player: z.strictObject({
    max_hp: PosInt,
    energy_per_turn: PosInt,
    hand_size: PosInt,
    max_hand_size: PosInt,
    gold: NonNegInt,
  }),
  quiz: z.strictObject({
    /** types de cartes qui déclenchent une question */
    card_types: z.array(CardType).min(1),
    /** effets dont la valeur est multipliée selon la réponse */
    scaled_effects: z.array(z.enum(["damage", "block", "heal"])).min(1),
    /** paliers du Combo Précision : à partir de `streak` bonnes réponses d'affilée */
    precision: z.array(z.strictObject({ streak: PosInt, multiplier: z.number().min(1), label: Text })).min(1),
    /** Contre-coup : la carte agit quand même, mais affaiblie */
    backlash: z.strictObject({
      multiplier: z.number().min(0).max(1), label: Text,
      /** états dont la carte pose moins de charges après une erreur (même multiplicateur, arrondi au plus proche) */
      statuses: z.array(Id).default([]),
    }),
    /** bonne réponse après avoir lu l'indice */
    hint: z.strictObject({ multiplier: z.number().min(0), keeps_streak: z.boolean(), label: Text }),
    /** nombre d'exercices récents qu'on évite de reproposer */
    recent_window: PosInt,
    /** difficulté des questions selon l'acte et le type de salle */
    difficulty: z.array(z.strictObject({ act: PosInt, normal: IntRange, elite: IntRange, boss: IntRange, event: IntRange })).min(1),
    /** après N erreurs d'affilée, on propose plus facile (jamais bloquant) */
    adaptive: z.strictObject({ ease_after_wrong: PosInt, ease_by: PosInt }),
    /** calculatrice proposée : toujours pour ces étiquettes, et pour ces thèmes dès qu'un calcul de la correction est lourd */
    calculator: z.strictObject({ themes: z.array(Id), tags: z.array(Id), /** étiquettes où déplacer la virgule est justement le travail demandé */ except: z.array(Id) }).default({ themes: [], tags: [], except: [] }),
  }),
  affinity: z.strictObject({ weak_multiplier: z.number().min(1), resist_multiplier: z.number().min(0).max(1) }),
  acts: z.array(z.strictObject({ id: PosInt, name: Text, subtitle: Text, rows: PosInt.min(3), background: Id })).min(1),
  map: z.strictObject({
    lanes: PosInt.min(2).max(7),
    paths: PosInt,
    rooms: weights(["combat", "elite", "event", "campfire", "shop"] as const),
    /** rangées (1 = première) à partir desquelles ces salles peuvent apparaître */
    min_row: z.strictObject({ elite: PosInt, campfire: PosInt, shop: PosInt }),
    /** salles qu'on n'enchaîne pas deux fois de suite sur un même chemin */
    no_repeat: z.array(RoomType),
  }),
  rewards: z.strictObject({
    gold: z.strictObject({ normal: IntRange, elite: IntRange, boss: IntRange }),
    card_choices: PosInt,
    /** parmi les cartes proposées (récompenses, papeterie), combien sont d'office propres au deck choisi */
    own_deck_cards: NonNegInt,
    /** une carte d'une façon de jouer déjà commencée (2 cartes ou plus dans le deck) sort {style_weight} fois plus souvent */
    style_weight: PosInt.default(1),
    card_rarity: z.strictObject({ normal: cardRarityWeights, elite: cardRarityWeights, boss: bossRarityWeights, shop: cardRarityWeights }),
    relic_rarity: weights(["common", "uncommon", "rare"] as const),
    boss_relic_choices: PosInt,
    boss_heal_percent: NonNegInt.max(100),
  }),
  shop: z.strictObject({
    card_slots: PosInt,
    relic_slots: NonNegInt,
    card_prices: z.strictObject({ common: IntRange, uncommon: IntRange, rare: IntRange }),
    relic_prices: z.strictObject({ common: IntRange, uncommon: IntRange, rare: IntRange, shop: IntRange }),
    remove_price: PosInt,
    remove_price_step: NonNegInt,
  }),
  /** objets à usage unique : places, chance d'en trouver après un combat (en %), papeterie */
  supplies: z.strictObject({
    slots: PosInt.max(5),
    drop_percent: z.strictObject({ normal: NonNegInt.max(100), elite: NonNegInt.max(100), boss: NonNegInt.max(100) }),
    rarity: weights(["common", "uncommon", "rare"] as const),
    shop_slots: NonNegInt.max(4),
    /** un objet ne ressort pas parmi les {no_repeat} suivants */
    no_repeat: NonNegInt.default(0),
    prices: z.strictObject({ common: IntRange, uncommon: IntRange, rare: IntRange }),
  }),
  campfire: z.strictObject({ heal_percent: PosInt.max(100) }),
  /** Seuils utilisés par validate-banks. */
  validation: z.strictObject({
    /** nombre minimal d'exercices par (étiquette de carte, niveau) */
    min_per_tag_level: PosInt,
    /** avertissement si une difficulté compte moins d'exercices que cela */
    min_per_difficulty: NonNegInt,
  }),
});
export type Rules = z.infer<typeof Rules>;

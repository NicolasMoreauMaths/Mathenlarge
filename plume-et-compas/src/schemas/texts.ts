// Vocabulaire du jeu : gabarits de phrases pour décrire les effets, libellés
// des types de cartes, des salles, des mots-clés, aide, messages
// d'encouragement. L'interface n'invente aucun texte de jeu : elle assemble
// ces gabarits avec les valeurs lues dans les données.
//
// Gabarits : {n} = valeur ; [singulier|pluriel] s'accorde avec {n} ;
// autres champs selon l'effet : {hits} {to} {status} {card} {pile}.

import { z } from "zod";
import { CARD_RARITIES, CARD_TYPES, Text, TIERS } from "./common.ts";
import { CombatTarget } from "./effects.ts";
import { CARD_KEYWORDS } from "./cards.ts";
import { FIGURE_ASKS } from "./figure.ts";
import { ROOM_TYPES } from "./rules.ts";

const EFFECT_KEYS = ["damage", "block", "status", "status_self", "draw", "energy", "heal", "lose_hp", "gold", "add_card", "cleanse", "exhaust_hand", "spend_energy", "spend_status"] as const;
const RUN_EFFECT_KEYS = [
  "gold_gain", "gold_loss", "heal", "heal_percent", "lose_hp", "max_hp_gain", "max_hp_loss",
  "gain_card", "card_reward", "remove_card", "upgrade_card", "gain_relic", "gain_supply", "copy_card", "gain_card_rarity",
] as const;
const Labelled = z.strictObject({ label: Text, text: Text });
const Phrases = z.record(z.enum(EFFECT_KEYS), Text);
const Targets = z.record(CombatTarget, z.string());

export const Texts = z.strictObject({
  version: z.literal(1),
  tagline: Text,
  intro: Text,
  card_types: z.record(z.enum(CARD_TYPES), Text),
  rarities: z.record(z.enum(CARD_RARITIES), Text),
  /** cartes légendaires : ce qu'elles ont de spécial, et le titre du choix quand un boss en propose une */
  legendary: z.strictObject({ note: Text, offer: Text, offer_text: Text, replay: Text, take_back: Text, taken_back: Text }),
  /** carte améliorée qui coûte moins d'encre ({n} : nouveau coût, {old} : l'ancien) */
  cheaper: Text,
  tiers: z.record(z.enum(TIERS), Text),
  keywords: z.record(z.enum(CARD_KEYWORDS), Labelled),
  /** ce que veut dire « effacer une carte » */
  exhaust_note: Text,
  /** sous une carte agrandie ; {style} : sa façon de jouer */
  card_style: Text,
  rooms: z.record(z.enum(ROOM_TYPES), Labelled),
  intents: z.record(z.enum(["attack", "defend", "buff", "debuff"]), Text),
  affinities: z.strictObject({ weak: Labelled, resist: Labelled }),
  effects: z.strictObject({
    card: Phrases, enemy: Phrases, hits: Text,
    /** ce qui fait grandir une carte ; bonus_note : explication sous la carte ({bonus} {max}) */
    bonus: z.strictObject({ streak: Text, block: Text, status_self: Text, status_target: Text, played: Text, energy: Text, exhausted: Text }),
    bonus_note: Text,
  }),
  targets: z.strictObject({ card: Targets, enemy: Targets }),
  piles: z.record(z.enum(["hand", "draw", "discard"]), Text),
  run_effects: z.record(z.enum(RUN_EFFECT_KEYS), Text),
  /** vocabulaire des rencontres : aperçu des issues d'un choix */
  events: z.strictObject({ correct: Text, wrong: Text, or: Text, nothing: Text, cost: Text, too_poor: Text, question: Text, code: Text }),
  quiz: z.strictObject({
    asks: Text,
    combo: Text,
    correct: z.array(Text).min(1),
    wrong: z.array(Text).min(1),
    hinted: z.array(Text).min(1),
    retry: Text,
    unreadable: Text,
    hint_note: Text,
    /** à la place de hint_note quand une antisèche rend l'indice gratuit */
    hint_free: Text,
    /** énigmes à code */
    code: z.strictObject({ open: Text, wheel: Text, up: Text, down: Text, close: Text, none: Text, left: Text, tries: Text, right: z.array(Text).min(1), wrong: z.array(Text).min(1) }),
    correction: Text,
    expected: Text,
    /** ce que l'élève fait sur le dessin */
    figure: z.record(z.enum(FIGURE_ASKS), Text),
    /** légende du dessin corrigé */
    figure_wrong: Text,
    /** lignes pointillées qui suivent le doigt ou la souris sur un graphique à lire */
    guide: Text, guide_touch: Text,
    /** dessin agrandi (téléphone) */
    zoom: Text, zoom_close: Text,
    calculator: z.strictObject({ title: Text, open: Text, close: Text, note: Text, error: Text, clear: Text, inverse: Text }),
  }),
  campfire: z.strictObject({ title: Text, text: Text, rest: Labelled, revise: Labelled }),
  /** objets à usage unique */
  supplies: z.strictObject({ title: Text, lead: Text, empty: Text, slot: Text, use: Text, aim: Text, drop: Text, later: Text, found: Text, /** au-dessus de l'objet à garder laissé par une élite */ elite: Text, full: Text, full_text: Text, swap: Text, leave: Text }),
  shop: z.strictObject({ title: Text, text: Text, remove: Labelled }),
  ending: z.strictObject({
    victory: Labelled,
    defeat: Labelled,
    /** appréciations du bilan, de la plus exigeante à la moins exigeante (min = taux de réussite minimal, 0 à 1) */
    grades: z.array(z.strictObject({ min: z.number().min(0).max(1), label: Text, text: Text })).min(1),
  }),
  help: z.array(z.strictObject({ title: Text, text: Text, icon: z.string() })).min(1),
});
export type Texts = z.infer<typeof Texts>;

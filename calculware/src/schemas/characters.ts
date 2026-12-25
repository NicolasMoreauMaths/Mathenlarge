import { z } from "zod";
import { Color, Id, Level, PosInt, Text, Theme, shortText } from "./common.ts";

/** Son amitié : ce qu'il aime recevoir, ce qu'il dit, ce qu'il confie et les tenues qu'elle donne. */
const Friend = z.strictObject({
  /** Étagères qu'il aime bien ; le jeu le dit. */
  likes: z.array(Id).min(1).max(3),
  /** Coups de cœur précis : à découvrir, avec un indice dans les confidences. */
  loves: z.array(Id).min(2).max(4),
  /** Ce qu'il répond à un cadeau, selon ses goûts. */
  thanks: z.strictObject({ love: z.array(shortText(64)).min(2), like: z.array(shortText(64)).min(2), plain: z.array(shortText(64)).min(2) }),
  /** Une confidence par niveau d'amitié. */
  secrets: z.array(shortText(150)).min(1),
  /** Ce qu'il dit à un ami à la place de sa devise. */
  greetings: z.array(shortText(64)).min(3),
  /** Tenues : les aplats « from » de ses images changent de couleur. */
  outfits: z.array(z.strictObject({ id: Id, name: shortText(26), level: PosInt, dyes: z.array(z.strictObject({ from: Color, to: Color })).min(1) })).min(1),
});

/** Effets visuels légers, propres à chaque chapitre. Ils habillent le bord de l'écran
 *  et ne touchent jamais à la figure à lire. */
export const GIMMICKS = ["flour_puffs", "deck_sway", "fizzy_bubbles", "speed_lines", "tv_static", "falling_boxes", "candle_dark"] as const;

const words = {
  label: shortText(26),
  description: shortText(120),
  /** Dit quand la règle joue ; « {n} » est rempli par le moteur. Null si elle joue tout le temps. */
  stamp: shortText(40).nullable(),
  /** Dit sur le rideau d'une manche spéciale. */
  announce: shortText(48).nullable(),
};
/** La règle de la maison : ce qui change dans la façon de jouer son chapitre (mode Histoire).
 *  Le contenu reste rapide partout ; c'est elle qui donne à chaque personnage son caractère. */
export const HouseRule = z.discriminatedUnion("type", [
  /** Un geste tout près de la réponse (part de la tolérance) rapporte des points en plus. */
  z.strictObject({ type: z.literal("clean_cut"), within: z.number().gt(0).lt(1), points: PosInt, ...words }),
  /** Les premières erreurs ne coûtent pas de vie. */
  z.strictObject({ type: z.literal("detour"), free: PosInt.max(3), ...words }),
  /** Une manche sur « every » multiplie ses points. */
  z.strictObject({ type: z.literal("golden_round"), every: z.number().int().min(2), mult: z.number().min(1.5).max(5), ...words }),
  /** Ses micro-jeux de calcul enchaînent plusieurs questions (« phases » dans microgames.json). */
  z.strictObject({ type: z.literal("burst"), ...words }),
  /** Une question ratée revient quelques manches plus tard ; la réussir rend la vie perdue. */
  z.strictObject({ type: z.literal("replay"), after: PosInt, ...words }),
  /** Une part du temps restant s'ajoute au chrono du boss. */
  z.strictObject({ type: z.literal("save_time"), ratio: z.number().gt(0).max(1), max_sec: z.number().positive().max(15), ...words }),
  /** Le chrono n'est plus affiché : le décor dit le temps qui reste. Les points montent. */
  z.strictObject({ type: z.literal("hidden_clock"), mult: z.number().min(1).max(3), ...words }),
]);
export type HouseRule = z.infer<typeof HouseRule>;

const Lines = z.array(shortText(64)).min(3, "au moins 3 répliques par situation");

export const Character = z.strictObject({
  id: Id,
  name: shortText(24),
  title: shortText(60),
  archetype_color: Color,
  accent_color: Color,
  motto: shortText(80),
  /** Première classe qui peut ouvrir son chapitre ; ses questions commencent là. */
  from_level: Level.default("6e"),
  theme_tags: z.array(Theme).min(1),
  intro_verb: shortText(16),
  boss_microgame_id: Id,
  bio: Text.max(320),
  reactions: z.strictObject({ streak: Lines, fail_streak: Lines, boss_intro: Lines, win_run: Lines }),
  house_rule: HouseRule,
  friend: Friend,
  gimmick: z.strictObject({ type: z.enum(GIMMICKS), label: shortText(30), description: shortText(140) }),
});
export type Character = z.infer<typeof Character>;
export const CharactersFile = z.strictObject({ characters: z.array(Character).min(5).max(7) });

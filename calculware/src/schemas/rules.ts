import { STYLES } from "../styles/index.ts";
import { z } from "zod";
import { Id, MECHANICS, PosInt, Rarity, RARITIES, shortText } from "./common.ts";

const Sec = z.number().positive();

const ModeRules = z.strictObject({
  label: shortText(30),
  description: shortText(140),
  /** null : autant d'essais que l'on veut. */
  lives: PosInt.nullable(),
  /** Nombre de micro-jeux avant le boss ; null : pas de boss. */
  rounds_before_boss: PosInt.nullable(),
  /** Nombre total de manches ; null : jusqu'à la dernière vie (ou jusqu'au boss). */
  rounds_total: PosInt.nullable(),
  /** Boss perdu : on le rejoue (vrai) ou la partie continue sans lui (faux). */
  boss_retry: z.boolean(),
  /** Vrai : la série ne dépend que de la graine. Réussir ou rater ne change ni les questions, ni la vitesse. */
  same_for_all: z.boolean().default(false),
  speed_up_every: z.number().int().min(4).max(5),
  speed_up_step: z.number().positive().max(0.5),
  max_mult: z.number().min(1).max(2.5),
});

/** Où se pose la question, comment elle arrive, et si elle bouge ensuite. Le jeu, lui, reste toujours visible. */
export const Staging = z.strictObject({
  id: Id,
  /** left, right : à côté du jeu, au-dessus du personnage (sur un écran étroit : en haut, en bas). */
  place: z.enum(["top", "bottom", "left", "right"]),
  /** elevator, pan : c'est tout l'écran qui défile jusqu'à la question. */
  entry: z.enum(["drop", "rise", "from_left", "from_right", "plane", "balloon", "close_up", "flip", "elevator", "pan"]),
  motion: z.enum(["still", "swing", "drift"]),
  /** Secondes ajoutées : le temps de la retrouver. */
  bonus_sec: z.number().min(0).max(2),
});
export type Staging = z.infer<typeof Staging>;

/** Un niveau de difficulté : questions, vitesse de départ, vies, et rythme des farces. */
export const Difficulty = z.strictObject({
  id: Id,
  label: shortText(20),
  description: shortText(110),
  start_mult: z.number().min(1).max(1.5),
  /** S'ajoute à la vitesse maximale du mode. */
  extra_max_mult: z.number().min(0).max(0.5),
  /** Le chrono ne descend jamais sous le temps qu'il faut à la question, multiplié par cette marge. */
  time_margin: z.number().min(1).max(2),
  extra_lives: z.number().int().min(-3).max(0),
  score_mult: z.number().min(1).max(5),
  tokens_mult: z.number().min(1).max(4),
  /** Ce que l'on demande vraiment à l'élève. */
  questions: z.strictObject({
    /** Étiquettes affichées au plus (null : toutes), une de plus à partir de la manche « more_from_round ». */
    max_items: z.number().int().min(3).nullable(),
    more_from_round: PosInt.nullable(),
    /** Bonnes réponses à trouver au plus dans le tas ; null : toutes. */
    max_good: PosInt.nullable(),
    /** Secondes de lecture et de calcul demandées au plus par les étiquettes : au-delà, il y en a moins (jamais moins de trois). */
    max_effort_sec: Sec,
    /** Vrai : certains mini-jeux posent la question à l'envers (« tape les intrus »). */
    reversed: z.boolean(),
    /** Secondes ajoutées pour chaque étiquette à juger. */
    sec_per_item: z.number().min(0).max(2),
    /** Manche à partir de laquelle chaque effort (tier 1, 2, 3) peut sortir. */
    tier_from_round: z.tuple([PosInt, PosInt, PosInt]),
  }),
  /** La question change de place dès la manche « from_round » ; « moving » : elle peut aussi continuer à bouger. */
  stagings: z.strictObject({ from_round: PosInt, moving: z.boolean() }),
  /** Farces : dès la manche « from_round », une manche sur « every », « at_once » à la fois. */
  pranks: z.strictObject({ from_round: PosInt, every: PosInt, at_once: PosInt.max(2), on_boss: z.boolean() }),
});
export type Difficulty = z.infer<typeof Difficulty>;

export const Rules = z.strictObject({
  tempo: z.strictObject({
    start_mult: z.literal(1),
    /** Choix du joueur dans les paramètres : le tempo ne dépassera jamais cette valeur. */
    cap_choices: z.array(z.strictObject({ id: z.string(), label: shortText(40), cap_mult: z.number().min(0.5).nullable() })).min(2),
    /** Carton d'annonce : verbe, personnage, vies. */
    announce_sec: Sec,
    /** Annonce plus longue la première fois qu'on rencontre un micro-jeu (le geste est expliqué). */
    announce_first_sec: Sec,
    curtain_sec: Sec,
    success_sec: Sec,
    speed_up_sec: Sec,
    boss_intro_sec: Sec,
    /** Secondes ajoutées à une question selon son effort (tier 1, 2, 3). */
    tier_bonus_sec: z.tuple([z.number().min(0), z.number().min(0), z.number().min(0)]),
    /** Le tic-tac commence quand il reste ce nombre de secondes. */
    last_seconds: Sec,
  }),
  modes: z.strictObject({ story: ModeRules, mixtape: ModeRules, free: ModeRules, training: ModeRules, relay: ModeRules, daily: ModeRules }),
  /** Du plus doux au plus fou. Chacun s'ouvre quand on a battu le précédent. */
  difficulties: z.array(Difficulty).min(2).max(4),
  /** Difficulté du défi du jour, la même pour tous. */
  daily_difficulty: Id,
  /** Médailles d'un mini-jeu dans l'album : réussites demandées et jetons gagnés. */
  mastery: z.array(z.strictObject({ id: z.enum(["bronze", "argent", "or"]), label: shortText(24), wins: PosInt, tokens: PosInt })).length(3),
  /** Tampons du défi du jour, du plus simple au plus beau : réussites demandées sur la série. */
  stamps: z.array(z.strictObject({ id: Id, label: shortText(16), wins: PosInt })).min(1).max(4),
  /** Tous les défis d'un personnage faits : il passe en or, et ces jetons tombent. */
  gold: z.strictObject({ tokens: PosInt }),
  /** Erreurs pardonnées dans l'enchaînement d'un boss, avant de perdre une vie. */
  boss: z.strictObject({
    errors_allowed: z.number().int().min(0),
    /** Épreuves empruntées aux mini-jeux du personnage, toutes d'un geste différent, avant la question du boss. */
    guests: z.number().int().min(0).max(5),
    /** Part de sa durée habituelle que garde une épreuve empruntée. */
    guest_time: z.number().min(0.5).max(1.2),
    /** …et jamais moins que ces secondes. */
    guest_min_sec: Sec,
  }),
  picker: z.strictObject({
    /** Poids d'une question selon l'écart entre sa classe et celle du joueur (0, 1, 2 ou 3 ans plus tôt). */
    level_weights: z.tuple([Sec, Sec, Sec, Sec]),
    /** Un micro-jeu se retire quand sa question la plus récente a plus de N classes de retard sur le joueur. */
    max_level_gap: z.number().int().min(0).max(3),
    /** Un chapitre garde au moins ce nombre de mini-jeux différents, même faciles. */
    min_variety: PosInt,
  }),
  /** Mises en place de la question. La première est la plus simple : elle sert au tout début. */
  stagings: z.array(Staging).min(4),
  /** Le personnage réagit toutes les N réussites, ou tous les N échecs d'affilée. */
  reactions: z.strictObject({ streak_every: PosInt, fail_streak_every: PosInt }),
  modifiers: z.strictObject({ max_active: PosInt, guides_off_tolerance_mult: z.number().min(1).max(2) }),
  scoring: z.strictObject({ success: PosInt, speed_bonus_max: PosInt, boss: PosInt, streak_bonus_step: PosInt, streak_bonus_max: PosInt }),
  capsules: z.strictObject({
    price_tokens: PosInt,
    tokens_per_success: PosInt,
    tokens_per_boss: PosInt,
    tokens_per_record: PosInt,
    /** Premier essai du défi du jour terminé. */
    tokens_per_daily: PosInt,
    /** Points de collection (doublons) à échanger contre un bibelot manquant, au choix. */
    exchange_points: z.record(Rarity, PosInt),
    /** Garde-fou : nombre moyen de capsules pour finir la collection. */
    max_average_capsules: PosInt,
  }),
  /** L'amitié : points d'un cadeau selon sa rareté, multipliés selon les goûts du personnage. */
  friendship: z.strictObject({
    gift_points: z.record(Rarity, PosInt),
    taste_mult: z.strictObject({ plain: PosInt, like: PosInt, love: PosInt }),
    /** Du premier bonjour au meilleur ami : points à réunir en tout. */
    levels: z.array(z.strictObject({ label: shortText(20), points: PosInt })).min(3).max(6),
    /** Niveau à partir duquel il accueille le joueur en ami. */
    greeting_level: PosInt,
    /** Garde-fou : nombre moyen de capsules pour devenir le meilleur ami de tout le monde. */
    max_average_capsules: PosInt,
  }),
  correction: z.strictObject({
    choices: z.array(z.strictObject({ id: z.string(), label: shortText(40), seconds: Sec.nullable() })).min(2),
    /** Longueur maximale de « answer » + « trap ». */
    max_chars: PosInt,
  }),
  settings_defaults: z.strictObject({
    music_volume: z.number().min(0).max(1),
    sfx_volume: z.number().min(0).max(1),
    muted: z.boolean(),
    tempo_cap: z.string(),
    gimmicks: z.boolean(),
    pranks: z.boolean(),
    correction: z.string(),
    reduced_motion: z.enum(["system", "on", "off"]),
    /** Le style des dessins (src/styles). */
    style: z.enum(STYLES),
    visual_aids: z.boolean(),
    /** Jouer aussi en penchant et en secouant l'appareil. */
    tilt: z.boolean(),
    /** La question « jouer en bougeant le téléphone ? » a déjà été posée. */
    tilt_offered: z.boolean(),
  }),
  /** Temps qu'il faut au joueur : le chrono ne descend jamais en dessous (src/engine/effort.ts). */
  playability: z.strictObject({
    /** Le temps de poser les yeux sur la question. */
    start_sec: z.number().min(0),
    reading_chars_per_sec: z.number().positive(),
    think_sec_by_tier: z.tuple([Sec, Sec, Sec]),
    /** Juger ce qui est écrit : le nombre lui-même, puis ce qui s'ajoute s'il y a un calcul, une puissance, une fraction. */
    label_sec: z.strictObject({ plain: Sec, easy_op: Sec, op: Sec, hard_op: Sec, chain: Sec, power: Sec, fraction: Sec }),
    /** Vitesse la plus basse de ce qui défile tout seul, quand il y a beaucoup à lire. */
    min_flow: z.number().positive().max(1),
    figure_sec: z.number().min(0),
    gesture_sec: z.record(z.enum(MECHANICS), z.strictObject({
      base: Sec, per_step: z.number().min(0),
      /** Vrai : ce geste avance tout seul et suit la vitesse du jeu (on compte alors tout ce qui défile). */
      by_speed: z.boolean(),
      /** Vitesse au-delà de laquelle ce qui bouge tout seul ne monte plus : un œil et un doigt n'accélèrent pas avec la partie. */
      max_flow: z.number().positive().optional(),
    })),
    max_regular_sec: Sec,
    /** Chrono le plus long qu'une question peut demander au tempo maximal : micro-jeu, rafale, boss entier. */
    max_clock_sec: z.strictObject({ regular: Sec, burst: Sec, boss: Sec }),
    /** Rafale : plusieurs questions très courtes dans une manche. */
    max_burst_sec: Sec,
    max_boss_sec: Sec,
    /** Coups au plus pour les jeux où l'on tape N fois. */
    max_taps: PosInt,
    /** Probabilité maximale de réussir au hasard. */
    max_luck: z.number().gt(0).lt(1),
    /** Tolérance minimale pour un doigt, en part de la course du curseur. */
    min_tolerance_ratio: z.number().gt(0).lt(0.5),
    min_presets_regular: PosInt,
    min_presets_boss: PosInt,
  }),
});
export type Rules = z.infer<typeof Rules>;
export { RARITIES };

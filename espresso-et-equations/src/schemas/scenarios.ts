import { z } from "zod";
import { Category, Change, Euros, Id, Level, NonNegInt, PosEuros, PosInt, Share, Text, uniqueList } from "./common.ts";
import { Line } from "./story.ts";

const Hour = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "heure attendue sous la forme 08:30");
/** « 08:30 » → 510 minutes depuis minuit */
export const minutes = (hour: string) => Number(hour.slice(0, 2)) * 60 + Number(hour.slice(3));

const RankRule = z.strictObject({ min_net_profit: z.number(), min_satisfaction_percent: Share, max_waste_percent: Share });

/** Une hausse ou une baisse durable chez les fournisseurs */
export const CostChange = z.strictObject({ day: PosInt, ingredients: z.union([z.literal("all"), uniqueList(Id).min(1)]), percent: Change, title: Text.max(50), text: Text.max(240) });
export type CostChange = z.infer<typeof CostChange>;

/** Ce qui peut rester caché au début : des panneaux, des boutons, des nombres */
export const FEATURES = ["price", "pantry", "news", "forecast", "rates", "break_even", "reputation", "promo", "decor", "shop", "ledger", "team"] as const;
export type Feature = (typeof FEATURES)[number];
/** sold : ventes depuis le début de l'étape (d'un article, si recipe_id) ; day_profit : meilleur bénéfice d'une journée ; day_served_percent : meilleure part de clients servis en une journée */
export const Goal = z.strictObject({ metric: z.enum(["sold", "day_profit", "day_served_percent"]), value: PosInt, recipe_id: Id.optional() });
export const PathStep = z.strictObject({
  id: Id,
  /** l'objectif à lire, « {n} » : le nombre à atteindre */
  title: Text.max(60).refine((t) => t.includes("{n}"), "il manque {n}"),
  goal: Goal,
  /** après ce jour, Tante Odette ouvre l'étape suivante même si l'objectif n'est pas atteint : personne ne reste bloqué */
  latest_day: PosInt,
  /** ce qui s'ouvre le lendemain ; icon : une image de images/objets */
  reward: z.strictObject({ icon: Text, title: Text.max(40), text: Text.max(220), recipes: uniqueList(Id).default([]), features: uniqueList(z.enum(FEATURES)).default([]), customers_percent: PosInt.max(100) }),
});
export type PathStep = z.infer<typeof PathStep>;
/** Le chemin : ce qui est là le premier jour, puis ce qui s'ouvre, objectif après objectif */
export const Path = z.strictObject({
  recipes: uniqueList(Id).min(1), features: uniqueList(z.enum(FEATURES)),
  /** une petite carte attire moins de monde : part de base_customers */
  customers_percent: PosInt.max(100),
  steps: z.array(PathStep).min(1),
});
export type Path = z.infer<typeof Path>;

export const Scenario = z.strictObject({
  /** le prix des objets de déco dans ce café, en pourcentage de decor.json : un grand café demande un plus grand modèle, qui rapporte plus */
  decor_price_percent: PosInt.default(100),
  version: z.literal(1),
  id: Id,
  level: Level,
  level_label: Text.max(20),
  title: Text.max(40),
  subtitle: Text.max(90),
  intro: Text.max(600),
  /** la mission, toujours visible pendant la partie */
  mission: Text.max(200),
  notions: z.array(Text).min(1),

  /** un kiosque : le début de l'histoire du café `leads_to`, à jouer avant d'en recevoir les clés. farewell : le dernier soir ({benefice} et {clients} sont remplacés).
      guide_from : ce kiosque reprend les conseils d'un autre kiosque, sauf ceux qu'il remplace (replaces, dans guide.json) */
  prologue: z.strictObject({ leads_to: Id, guide_from: Id.optional(), welcome: z.array(Line).min(1), welcome_last: Text.max(30), farewell: z.array(Line).min(1), farewell_last: Text.max(30) }).nullable().default(null),
  /** le décor : la grande salle, ou le petit kiosque */
  place: z.enum(["salle", "kiosque"]).default("salle"),
  path: Path.nullable().default(null),
  /** les règles d'avant le chemin : une partie commencée à ce moment-là se termine comme elle a commencé */
  before_path: z.strictObject({ duration_days: PosInt, audit_days: uniqueList(PosInt), ranks: z.strictObject({ S: RankRule, A: RankRule, B: RankRule }) }).nullable().default(null),

  duration_days: PosInt.min(3).max(40),
  starting_cash: PosEuros,
  /** la banque accepte une caisse négative jusqu'à cette somme ; au-delà, c'est la faillite (sauf mode zen) */
  overdraft_limit: Euros,
  starting_reputation: PosInt,
  starting_stock: z.array(z.strictObject({ ingredient_id: Id, packs: PosInt })),
  fixed_costs: z.strictObject({ rent: Euros, energy: Euros, maintenance: Euros }),

  /** clients d'une journée normale, aux prix habituels et avec une réputation neutre */
  base_customers: PosInt,
  /**
   * Élasticité-prix e : si les prix montent de 10 %, l'affluence baisse de e × 10 %.
   * clients = clients normaux × (1 − e × (prix ÷ prix habituel − 1)) : une fonction affine du prix.
   * default agit sur l'affluence (prix moyen), by_category sur le choix entre les articles.
   */
  price_elasticity: z.strictObject({ default: z.number().positive().max(4), by_category: z.partialRecord(Category, z.number().positive().max(4)) }),
  /** les jours d'ouverture, dans l'ordre ; on recommence au début ensuite */
  opening_days: z.array(z.strictObject({ name: Text.max(12), customers_percent: PosInt })).min(1),
  service: z.strictObject({
    /** attente acceptée par les clients à la fin d'un créneau */
    patience_minutes: NonNegInt,
    slots: z.array(z.strictObject({ id: Id, name: Text.max(30), from: Hour, to: Hour, customers_percent: Share })).min(1),
  }),
  /** livraison un jour sur every_days à partir du jour 1 ; daily_ingredients arrivent chaque matin */
  delivery: z.strictObject({ every_days: PosInt.max(7), daily_ingredients: uniqueList(Id) }),

  /** des lots plus petits (ou plus grands) que d'habitude, dans ce scénario seulement */
  packs: z.array(z.strictObject({ ingredient_id: Id, pack_name: Text.max(40), pack_size: PosInt, pack_cost: PosEuros })).default([]),

  recipes: uniqueList(Id).min(1),
  upgrades: uniqueList(Id),
  /** les personnes qu'on peut engager, et leur salaire de base par jour */
  staff: z.array(z.strictObject({ id: Id, wage: PosEuros })).default([]),
  /** les fils de l'histoire qui passent par ce café */
  threads: uniqueList(Id).default([]),
  promotions: z.strictObject({ discounts_percent: uniqueList(PosInt.max(90)).min(1), attraction_percent: PosInt, max_products: PosInt }),
  /** prix psychologique : un prix qui finit par ces centimes semble plus petit et attire un peu plus. null : sans effet */
  psychological_prices: z.strictObject({ endings_cents: uniqueList(PosInt.max(99)).min(1), attraction_percent: PosInt }).nullable(),

  /** hausses et baisses durables, qui s'enchaînent (+20 % puis +10 % ne font pas +30 %) */
  cost_changes: z.array(CostChange),
  events: z.strictObject({
    daily_chance_percent: Share,
    pool: uniqueList(Id),
    scripted: z.array(z.strictObject({ day: PosInt, event_id: Id })),
  }),
  audit_days: uniqueList(PosInt),
  audits: uniqueList(Id),

  /** du plus exigeant au plus simple ; sinon, rang C. min_net_profit : bénéfices des journées, plus les primes d'audit, moins les améliorations achetées */
  ranks: z.strictObject({ S: RankRule, A: RankRule, B: RankRule }),
});
export type Scenario = z.infer<typeof Scenario>;

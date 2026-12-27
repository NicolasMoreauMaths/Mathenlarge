// Les audits : des questions écrites comme des modèles, remplies avec les vraies données de la partie.
import { z } from "zod";
import { Euros, Id, Level, NonNegInt, PosInt, Text } from "./common.ts";

/**
 * Tout ce qu'un audit peut lire dans la partie. Le moteur fournit ces valeurs, l'interface n'en calcule aucune.
 * « Article » et « ingrédient » : ceux que désigne le champ focus de l'audit.
 */
export const FACTS = {
  sold: "nombre d'articles vendus dans la journée",
  revenue: "chiffre d'affaires de la journée",
  avg_margin: "marge moyenne par vente (prix moins ingrédients)",
  fixed_costs: "coûts fixes d'une journée",
  cash: "argent en caisse",
  used_cost: "valeur des ingrédients utilisés dans la journée",
  wasted_cost: "valeur des ingrédients jetés dans la journée",
  customers: "nombre de clients venus dans la journée",
  elasticity: "élasticité-prix du scénario",
  avg_prep_sec: "temps moyen par client pendant le créneau le plus chargé, en secondes (renfort compris)",
  rush_minutes: "durée du créneau le plus chargé, en minutes",
  item_price: "prix de vente de l'article",
  item_cost: "coût des ingrédients de l'article aux prix du jour",
  item_sold: "nombre de ventes de l'article dans la journée",
  ingredient_daily: "quantité d'ingrédient nécessaire en moyenne par jour (3 derniers jours) pour servir tout le monde",
  ingredient_stock: "quantité d'ingrédient en stock",
  ingredient_pack: "quantité contenue dans un lot",
  pack_cost_before: "prix du lot au début du scénario",
  pack_cost_now: "prix du lot aujourd'hui",
  wages: "salaires versés ce soir (0 sans équipe)",
  upgrade_cost: "prix du prochain achat qui attire des clients (0 si tout est acheté)",
  upgrade_daily: "ce que cet achat coûte en plus chaque jour",
  upgrade_customers_percent: "clients en plus grâce à cet achat, en pour cent",
} as const;
export type Fact = keyof typeof FACTS;
export type Facts = Record<Fact, number>;
const FactName = z.enum(Object.keys(FACTS) as [Fact, ...Fact[]]);

/** Les noms qu'un texte d'audit peut citer entre accolades, en plus de ses données */
export const NAMES = ["item_name", "ingredient_name", "pack_name", "ingredient_unit", "upgrade_name"] as const;

/** De quel article ou ingrédient parle la question. to_reorder : parmi les ingrédients qui se gardent au moins 3 jours, celui qui a le plus manqué, ou à défaut celui dont il faut le plus de lots par jour. */
export const FOCUS = ["none", "best_seller", "lowest_margin", "most_wasted", "to_reorder", "biggest_rise"] as const;

/** Les indicateurs surveillés chaque soir */
export const INDICATORS = [
  "margin_rate_percent",     // part de la marge dans le chiffre d'affaires
  "cash_days",               // nombre de jours de coûts fixes que la caisse peut payer
  "waste_percent",           // valeur jetée / valeur utilisée ou jetée
  "stockout_lost_percent",   // clients repartis parce qu'il n'y avait plus rien pour eux
  "queue_lost_percent",      // clients repartis à cause de la file
  "ingredient_rise_percent", // plus forte hausse d'un ingrédient depuis le début
  "profit",                  // bénéfice de la journée
] as const;

export const Audit = z.strictObject({
  id: Id,
  title: Text.max(60),
  notion: Text.max(60),
  min_level: Level,
  /** milestone : jours fixés par le scénario ; indicator : dès que l'indicateur passe la limite */
  trigger: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("milestone") }),
    z.strictObject({ type: z.literal("indicator"), indicator: z.enum(INDICATORS), op: z.enum(["below", "above"]), value: z.number() }),
  ]),
  focus: z.enum(FOCUS),
  /** la question n'est posée que si ces données valent l'un de ces nombres (ex. des pourcentages simples en 6e) */
  only: z.partialRecord(FactName, z.array(z.number()).min(1)).optional(),
  /** valeurs montrées à l'élève, arrondies (decimals -1 : à la dizaine) ; tous les calculs partent de ces valeurs arrondies */
  givens: z.array(z.strictObject({ key: Id, fact: FactName, label: Text.max(70), unit: z.string().max(20), decimals: z.number().int().min(-1).max(2) })).min(1),
  /** nombres choisis par l'audit (une remise de 15 %, 3 jours…) */
  params: z.record(Id, z.number()),
  situation: Text.max(320),
  question: Text.max(240),
  answer: z.strictObject({ calc: Text, unit: z.string().max(20), decimals: NonNegInt.max(2), rounding: z.enum(["nearest", "up", "down"]), tolerance: z.number().min(0) }),
  /** erreurs fréquentes : si l'élève répond cette valeur, on lui répond ce texte */
  mistakes: z.array(z.strictObject({ calc: Text, feedback: Text.max(260) })),
  /** pistes, sans jamais donner la réponse */
  hint: Text.max(240),
  /** {donnee} cite une valeur ; {= calcul | 2} affiche un résultat avec 2 décimales */
  explanation: z.array(Text.max(260)).min(1).max(5),
  /** la calculatrice du comptable est proposée. false : le calcul se fait de tête ou posé (c'est ce que la question fait travailler) */
  calculator: z.boolean(),
  /** mots du lexique utiles à la question */
  terms: z.array(Id),
  reward: z.strictObject({ cash: Euros, reputation: PosInt }),
});
export type Audit = z.infer<typeof Audit>;

export const AuditsFile = z.strictObject({ version: z.literal(1), audits: z.array(Audit).min(1) });

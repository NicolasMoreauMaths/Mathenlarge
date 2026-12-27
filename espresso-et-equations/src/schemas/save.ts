// L'état d'une partie et la sauvegarde. Ces schémas servent aussi à refuser une sauvegarde abîmée.
import { z } from "zod";
import { Cafe } from "./cafe.ts";
import { Id, NonNegInt, PosInt, Share } from "./common.ts";
import { CostChange } from "./scenarios.ts";

const Num = z.number();
const counts = z.record(Id, NonNegInt);

/** Une livraison en réserve. unit_cost : ce qu'a coûté chaque unité (g, mL ou pièce). */
export const Batch = z.strictObject({ ingredient_id: Id, quantity: Num.positive(), delivered_on: PosInt, unit_cost: Num.min(0) });
export type Batch = z.infer<typeof Batch>;

/** Ce que le joueur décide avant d'ouvrir */
export const Decisions = z.strictObject({
  prices: z.record(Id, Num),
  /** articles retirés de la carte aujourd'hui */
  off_menu: z.array(Id),
  discounts: z.array(z.strictObject({ recipe_id: Id, percent: Num })),
  /** nombre de lots commandés */
  orders: counts,
  buy_upgrades: z.array(Id),
  /** l'équipe : qui on engage, qui on forme, qui on laisse partir ce matin */
  hire: z.array(Id).default([]), train: z.array(Id).default([]), leave: z.array(Id).default([]),
  /** les objets de décoration achetés ce matin */
  buy_decor: z.array(Id).default([]),
  /** true : la gérante tient le café, le joueur n'est pas là */
  away: z.boolean().default(false),
});
export type Decisions = z.infer<typeof Decisions>;

/** Le bilan d'une journée : tout ce qu'il faut pour les courbes, l'animation et les audits */
export const DayReport = z.strictObject({
  day: PosInt,
  events: z.array(Id),
  customers: NonNegInt,
  sold: NonNegInt,
  /** clients repartis : rupture de stock, article retiré de la carte, file trop longue */
  lost_stock: NonNegInt,
  lost_menu: NonNegInt,
  lost_queue: NonNegInt,
  slots: z.array(z.strictObject({ id: Id, arrivals: NonNegInt, sold: counts, lost_stock: NonNegInt, lost_menu: NonNegInt, lost_queue: NonNegInt, sec_per_customer: Num })),
  /** price : prix payé, remise comprise ; cost : ingrédients aux prix du jour ; wanted : clients qui le voulaient en premier */
  items: z.record(Id, z.strictObject({ price: Num, cost: Num, sold: NonNegInt, wanted: NonNegInt, on_menu: z.boolean() })),
  /** ingrédients qui ont manqué : nombre de clients concernés */
  missing: counts,
  wasted: z.record(Id, z.strictObject({ quantity: Num, cost: Num })),
  revenue: Num, used_cost: Num, wasted_cost: Num, fixed_costs: Num, fine: Num,
  /** les pourboires (un bonus de la déco), comptés dans le bénéfice */
  tips: Num.default(0),
  /** les salaires, déjà comptés dans fixed_costs */
  wages: Num.default(0),
  /** bénéfice = chiffre d'affaires + pourboires − ingrédients utilisés − ingrédients jetés − coûts fixes − amende */
  profit: Num,
  /** dépenses du matin ; upgrades_cost : travaux, formations et objets de décoration */
  orders_cost: Num, upgrades_cost: Num,
  satisfaction_percent: Share, waste_percent: Share, margin_rate_percent: Num,
  /** mode libre : ce que Tante Odette a ajouté dans la caisse vide */
  rescue: Num.default(0),
  /** le soir, avant l'audit */
  reputation: Num, cash: Num,
});
export type DayReport = z.infer<typeof DayReport>;

const Filled = z.strictObject({
  id: Id, title: z.string(), notion: z.string(), situation: z.string(), question: z.string(), hint: z.string(), explanation: z.array(z.string()),
  givens: z.array(z.strictObject({ label: z.string(), value: z.string(), unit: z.string() })),
  answer: z.strictObject({ value: Num, exact: Num, unit: z.string(), decimals: Num, tolerance: Num }),
  mistakes: z.array(z.strictObject({ value: Num, feedback: z.string() })),
});
export type FilledAudit = z.infer<typeof Filled>;

export const RunState = z.strictObject({
  scenario_id: Id,
  seed: z.string().min(1),
  zen: z.boolean(),
  status: z.enum(["running", "bankrupt", "finished"]),
  /** la journée à préparer ; à la fin, la dernière journée jouée */
  day: PosInt,
  cash: Num,
  reputation: Num,
  stock: z.array(Batch),
  upgrades: z.array(Id),
  /** tous les évènements de la partie, tirés au départ ; le joueur ne voit que ceux qui sont annoncés */
  events: z.array(z.strictObject({ event_id: Id, start: PosInt, end: PosInt })),
  prices: z.record(Id, Num),
  history: z.array(DayReport),
  pending_audit: Filled.nullable(),
  audits: z.array(z.strictObject({ day: PosInt, audit_id: Id, alert: z.boolean(), right: z.boolean().nullable(), cash: Num })),
  staff: z.array(z.strictObject({ id: Id, level: PosInt })).default([]),
  /** les objets de décoration installés, dont le bonus compte dans ce café : recopiés de la sauvegarde (cafe.items) à chaque ouverture, vides au kiosque */
  decor: z.array(Id).default([]),
  /** la fiche de chaque objet installé dans cette partie : ce qu'il a coûté ici (0 s'il était déjà à toi), ses jours de service, ce qu'il a rapporté, et les points de réputation qu'on lui doit */
  decor_log: z.record(Id, z.strictObject({ cost: Num, days: NonNegInt, gain: Num, points: Num })).default({}),
  automation: z.strictObject({ orders: z.boolean(), safety_percent: PosInt }).default({ orders: true, safety_percent: 110 }),
  /** les comptes de la gérante, à vérifier avant de lui rendre les clés */
  accounts: z.strictObject({ from: PosInt, to: PosInt, tries: NonNegInt }).nullable().default(null),
  /** les scènes déjà vécues, dans l'ordre */
  story: z.array(z.strictObject({ scene_id: Id, choice: NonNegInt, day: PosInt, cash: Num })).default([]),
  /** mode libre : le café continue après la fin du scénario */
  free: z.strictObject({
    /** premier jour du mode libre */
    since: PosInt,
    /** les imprévus sont tirés jusqu'à ce jour */
    planned_until: PosInt,
    /** le bénéfice de chaque semaine finie */
    weeks: z.array(Num),
    cost_changes: z.array(CostChange),
  }).nullable().default(null),
  /** le chemin : étapes franchies, premier jour de l'étape en cours ; gift : la dernière a été offerte. null : tout est ouvert (parties d'avant le chemin) */
  path: z.strictObject({ done: NonNegInt, since: PosInt, gift: z.boolean() }).nullable().default(null),
  /** les économies du kiosque, ajoutées à la caisse de départ */
  nest_egg: Num.default(0),
  /** la partie a déjà été comptée dans les succès */
  closed: z.boolean(),
});
export type RunState = z.infer<typeof RunState>;

export const Rank = z.enum(["S", "A", "B", "C"]);
export type Rank = z.infer<typeof Rank>;

/** Ce qui reste d'une partie à l'autre */
export const Profile = z.strictObject({
  achievements: z.array(Id),
  scenarios_finished: NonNegInt, audits_right: NonNegInt, customers_served: NonNegInt,
  audits_right_by_id: counts,
  /** les conseils du guide déjà donnés */
  seen: z.array(Id).default([]),
  /** un kiosque a déjà été fini */
  prologue_done: z.boolean().default(false),
  /** avant que chaque café ait son kiosque : ce que le kiosque du début avait rapporté, pour la caisse du premier café choisi (0 dans une sauvegarde récente) */
  nest_egg: Num.default(0),
  best: z.record(Id, z.strictObject({ rank: Rank, net_profit: Num })),
});
export type Profile = z.infer<typeof Profile>;

export const Settings = z.strictObject({ zen: z.boolean(), speed: z.enum(["instant", "animated"]), volume: Share, muted: z.boolean(), guide: z.boolean().default(true), music: z.boolean().default(true), music_volume: Share.default(45), station: z.string().default(""), /** la vitesse choisie pour la journée animée : elle reste d'un jour à l'autre */ pace: z.union([z.literal(1), z.literal(2), z.literal(4)]).default(1) });
export type Settings = z.infer<typeof Settings>;

export const Save = z.strictObject({
  version: z.literal(1),
  /** 2 : chaque café a son kiosque, plusieurs histoires en cours à la fois, objets de décoration payants. Une sauvegarde sans ce champ (1) est mise à jour au chargement. */
  format: z.number().int().default(1),
  profile: Profile, settings: Settings,
  /** la partie ouverte */
  run: RunState.nullable(),
  /** les autres parties : pour chaque café, son histoire en cours (au kiosque ou au café) et son café du mode libre */
  aside: z.array(RunState).default([]),
  cafe: Cafe.nullable().default(null),
});
export type Save = z.infer<typeof Save>;

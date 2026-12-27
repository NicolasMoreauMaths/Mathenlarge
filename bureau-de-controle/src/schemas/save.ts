// Ce qui est gardé sur l'appareil. Le schéma sert de garde-fou à la relecture :
// une sauvegarde abîmée ou d'une ancienne version est écartée, jamais devinée.

import { z } from "zod";
import { FaultCodeId, Id, Level, NonNegInt, PosInt } from "./common.ts";
import { SOUVENIRS } from "./visitors.ts";

export const Stamp = z.enum(["approve", "reject"]);

/** Geste de l'élève : le tampon, et pour un refus le motif et la ligne surlignée. */
export type StampInput = { stamp: z.infer<typeof Stamp>; reason?: string | null; line_id?: string | null };

export const StampResult = z.strictObject({
  dossier_id: Id,
  fault_code: FaultCodeId,
  stamp: Stamp,
  reason: FaultCodeId.nullable(),
  line_id: Id.nullable(),
  correct: z.boolean(),
  /** null : sans objet (copie juste, copie validée, ou rien d'indiqué) */
  exact_reason: z.boolean().nullable(),
  exact_line: z.boolean().nullable(),
  reward: NonNegInt,
  bonus: NonNegInt,
  fine: NonNegInt,
});
export type StampResult = z.infer<typeof StampResult>;

export const DayState = z.strictObject({
  day: PosInt,
  level: Level,
  /** copies du jour, dans l'ordre */
  pile: z.array(Id).min(1),
  stamped: z.array(StampResult),
  /** null : pas de chrono (mode zen, ou jour sans limite) */
  time_limit_ms: PosInt.nullable(),
  elapsed_ms: z.number().min(0),
  /** argent gagné ou dépensé pendant les rencontres du jour */
  extra: z.number().int().default(0),
}).refine((d) => d.stamped.length <= d.pile.length && d.stamped.every((s, i) => s.dossier_id === d.pile[i]), "tampons et pile en désaccord");
export type DayState = z.infer<typeof DayState>;

/** Le ticket de fin de journée. */
export const DaySummary = z.strictObject({
  day: PosInt,
  total: PosInt,
  treated: NonNegInt,
  /** verdicts justes */
  correct: NonNegInt,
  /** copies fausses bien refusées, puis combien avec le bon motif / la bonne ligne */
  caught: NonNegInt,
  exact_reasons: NonNegInt,
  exact_lines: NonNegInt,
  /** copies justes refusées à tort */
  false_alarms: NonNegInt,
  /** copies fausses refusées à la mauvaise ligne (0 dans les parties d'avant) */
  half: NonNegInt.default(0),
  /** erreurs à revoir : code → nombre de fois où elle est passée inaperçue ou a été mal nommée */
  to_review: z.record(FaultCodeId, PosInt),
  rewards: NonNegInt,
  bonuses: NonNegInt,
  fines: NonNegInt,
  net: z.number().int(),
  timed_out: z.boolean(),
  /** faux quand le jour est rejoué : le solde ne bouge plus */
  counted: z.boolean(),
  balance_before: z.number().int(),
  balance_after: z.number().int(),
  /** argent gagné ou dépensé pendant les rencontres */
  extra: z.number().int().default(0),
});
export type DaySummary = z.infer<typeof DaySummary>;

/** Ce qui dure d'un soir à l'autre à la maison. */
export const HomeState = z.strictObject({
  situations: z.array(Id),
  /** dépense → nombre de soirs de suite sans la payer */
  unpaid: z.record(Id, PosInt),
  debt: NonNegInt,
  /** objets achetés, dans l'ordre ; l'ancienne radio est devenue une photo depuis que chaque guichet a la sienne */
  souvenirs: z.array(z.preprocess((k) => (k === "radio" ? "photo" : k), z.enum(SOUVENIRS))),
  /** objets de l'objectif déjà achetés (voir goal dans story.json) */
  goal: NonNegInt.default(0),
});
export type HomeState = z.infer<typeof HomeState>;
export const newHome = (): HomeState => ({ situations: [], unpaid: {}, debt: 0, souvenirs: [], goal: 0 });

/** Les choix du joueur dans l'histoire. */
export const StoryState = z.strictObject({
  flags: z.array(Id),
  /** rencontres déjà faites */
  met: z.array(Id),
  /** rencontre → numéro du choix fait, pour les photos du tableau (vide dans les parties d'avant) */
  choices: z.record(Id, NonNegInt).default({}),
  /** pièces du chantier gagnées ou perdues par des choix */
  extra: z.number().int(),
  /** nombre de retours en arrière : les copies et les surprises changent à chaque essai */
  tries: NonNegInt,
});
export type StoryState = z.infer<typeof StoryState>;
export const newStory = (): StoryState => ({ flags: [], met: [], choices: {}, extra: 0, tries: 0 });

/** Ce que le joueur décide de payer un soir, en plus de l'obligatoire. */
export type EveningChoice = { expenses: string[]; souvenirs: HomeState["souvenirs"]; /** objets de l'objectif */ goal?: number };

/** Où en était la partie au matin d'un jour, pour pouvoir repartir de là. */
export const Checkpoint = z.strictObject({ day: PosInt, balance: z.number().int(), history: z.array(DaySummary), home: HomeState, story: StoryState });

export const MODES = ["bureau", "zen"] as const;

export const Career = z.strictObject({
  version: z.literal(1),
  /** même graine et même niveau : mêmes copies, sur tous les appareils */
  seed: z.string().min(1).max(40),
  level: Level,
  /** bureau : avec chrono ; zen : sans chrono */
  mode: z.enum(MODES),
  /** inspecteur strict : corrections montrées seulement en fin de journée */
  strict: z.boolean(),
  /** premier jour pas encore terminé */
  next_day: PosInt,
  balance: z.number().int(),
  /** copies déjà vues, de la plus ancienne à la plus récente */
  seen: z.array(Id),
  history: z.array(DaySummary),
  /** journée en cours, pour reprendre après avoir fermé l'onglet */
  current: DayState.nullable(),
  home: HomeState.default(newHome),
  /** jour dont le budget du soir reste à régler */
  evening: PosInt.nullable().default(null),
  story: StoryState.default(newStory),
  checkpoints: z.array(Checkpoint).default([]),
});
export type Career = z.infer<typeof Career>;

/** Ce qui reste d'une partie à l'autre : succès, fins vues, compteurs. */
export const Profile = z.strictObject({
  version: z.literal(1),
  achievements: z.array(Id),
  endings: z.array(Id),
  right: NonNegInt,
  bonuses: NonNegInt,
  /** erreurs trouvées avec le bon motif, par code */
  caught: z.record(FaultCodeId, PosInt),
  streak: NonNegInt,
  best_streak: NonNegInt,
  perfect_days: NonNegInt,
  strict_days: NonNegInt,
});
export type Profile = z.infer<typeof Profile>;
export const newProfile = (): Profile => ({ version: 1, achievements: [], endings: [], right: 0, bonuses: 0, caught: {}, streak: 0, best_streak: 0, perfect_days: 0, strict_days: 0 });

const Percent = z.number().int().min(0).max(100);
export const Settings = z.strictObject({
  version: z.literal(1),
  effects: Percent, music: Percent, muted: z.boolean(), voices: z.boolean(),
  motion: z.boolean(), large_text: z.boolean(),
  /** la radio du poste : numéro de station, et marche ou arrêt */
  station: NonNegInt.default(0), radio: z.boolean().default(true),
});
export type Settings = z.infer<typeof Settings>;
export const newSettings = (): Settings => ({ version: 1, effects: 60, music: 50, muted: false, voices: true, motion: true, large_text: false, station: 0, radio: true });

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
});
export type DaySummary = z.infer<typeof DaySummary>;

/** Ce qui dure d'un soir à l'autre à la maison. */
export const HomeState = z.strictObject({
  situations: z.array(Id),
  /** dépense → nombre de soirs de suite sans la payer */
  unpaid: z.record(Id, PosInt),
  debt: NonNegInt,
  /** objets achetés, dans l'ordre */
  souvenirs: z.array(z.enum(SOUVENIRS)),
});
export type HomeState = z.infer<typeof HomeState>;
export const newHome = (): HomeState => ({ situations: [], unpaid: {}, debt: 0, souvenirs: [] });

/** Ce que le joueur décide de payer un soir, en plus de l'obligatoire. */
export type EveningChoice = { expenses: string[]; souvenirs: HomeState["souvenirs"] };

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
});
export type Career = z.infer<typeof Career>;

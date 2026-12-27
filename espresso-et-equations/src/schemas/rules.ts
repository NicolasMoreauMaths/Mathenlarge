// Les réglages communs aux trois scénarios.
import { z } from "zod";
import { Change, PosEuros, PosInt, Share, Text } from "./common.ts";

export const Rules = z.strictObject({
  version: z.literal(1),
  prices: z.strictObject({
    step: PosEuros,
    /** limites de prix, en pourcentage du prix habituel */
    min_percent: PosInt.max(100),
    max_percent: PosInt.min(100),
  }),
  demand: z.strictObject({
    /** l'affluence ne dépasse jamais ce pourcentage de l'affluence normale, même avec des prix très bas */
    max_percent: PosInt.min(100),
    /** petite part de hasard : ± ce pourcentage chaque jour */
    noise_percent: Share.max(20),
  }),
  reputation: z.strictObject({
    max: PosInt,
    /** à cette réputation, l'affluence est normale */
    neutral: PosInt,
    /** chaque point au-dessus (ou au-dessous) ajoute (ou retire) ce pourcentage de clients */
    customers_percent_per_point: z.number().positive().max(2),
    /** au-dessus de cette satisfaction, la réputation monte ; au-dessous, elle baisse */
    neutral_satisfaction_percent: Share,
    /** points de satisfaction d'écart pour un point de réputation */
    satisfaction_per_point: z.number().positive(),
    max_change_per_day: PosInt,
  }),
  service: z.strictObject({
    /** un client qui ne trouve pas son article en choisit un autre dans ce pourcentage des cas ; sinon, il repart */
    switch_percent: Share,
  }),
  /** la responsable des achats : commande = ventes prévues × ce pourcentage, moins la réserve */
  automation: z.strictObject({ safety_percent: z.strictObject({ min: PosInt, max: PosInt, step: PosInt, default: PosInt }), /** la gérante tient le café au plus tant de jours d'affilée */ manager_days: PosInt.max(10), /** sans le patron, une partie des habitués ne reste pas */ away_customers_percent: z.number().min(-60).max(0) }),
  /** la déco : un objet livré par matin, pour choisir par lequel commencer. Le rang ne compte ce que la déco a rapporté (son prix retiré) que jusqu'à ce pourcentage du bénéfice demandé pour le rang S : il juge la gestion. */
  decor: z.strictObject({ per_day: PosInt, rank_cap_percent: Share }),
  audits: z.strictObject({
    /** au moins tant de jours entre deux alertes, et avant de revoir la même question (les jours d'audit du scénario ont toujours lieu) */
    min_days_between_alerts: PosInt,
    min_days_between_same: PosInt,
    /** réponse juste avant l'arrondi, mais mal arrondie */
    rounding_feedback: Text.max(260),
  }),
  /** après la fin d'un scénario, le café peut rester ouvert, sans date de fin */
  free_mode: z.strictObject({
    /** les imprévus sont tirés par paquets de tant de jours */
    plan_days: PosInt.min(14),
    /** les courbes et les comptes ne gardent que les derniers jours */
    history_days: PosInt.min(14),
    audit_every_days: PosInt,
    /** de temps en temps, un fournisseur change durablement le prix d'un ingrédient */
    prices: z.strictObject({
      every_days: PosInt, percents: z.array(Change).min(2),
      /** le prix reste entre ces deux pourcentages du prix habituel */
      min_percent: PosInt.max(100), max_percent: PosInt.min(100),
      /** {nom} et {p} sont remplacés */
      up: z.strictObject({ title: Text.max(40), text: Text.max(200) }), down: z.strictObject({ title: Text.max(40), text: Text.max(200) }),
    }),
    /** sous le découvert autorisé, le café ne ferme pas : la caisse est remise à cette somme, et la réputation baisse */
    rescue: z.strictObject({ cash: PosEuros, reputation: z.number().int().max(0) }),
  }),
}).refine((r) => r.reputation.neutral <= r.reputation.max, { path: ["reputation", "neutral"], message: "la réputation neutre dépasse le maximum" });
export type Rules = z.infer<typeof Rules>;

// L'histoire : des scènes faites de petites étapes. Le jeu ne connaît que les sortes d'étapes, jamais les textes.
import { z } from "zod";
import { Id, PosInt, shortText, Text } from "./common.ts";

export const VOICES = ["milo", "nour", "ombre"] as const;
/** Une réplique tient dans la bulle : trois lignes au plus. */
const Line = shortText(150);
export const Step = z.union([
  /** Réplique qui attend le joueur. */
  z.strictObject({ qui: z.enum(VOICES), dit: Line, humeur: z.enum(["calme", "surpris"]).optional() }),
  /** Récit, sans personnage, sur l'image assombrie. */
  z.strictObject({ recit: Line }),
  /** Aide de jeu, sans arrêter le mouvement. {saut}, {dash}, {prise} et {corde} deviennent les touches du joueur. */
  z.strictObject({ aide: Line, /** Reste affichée jusqu'à cette colonne du morceau. */ jusqua: z.number().int() }),
  z.strictObject({ lettre: Id }),
  /** Une phrase de la réponse de Milo : il n'y a pas de mauvais choix. */
  z.strictObject({ choix: Id }),
  z.strictObject({ corde: PosInt.max(13) }),
  z.strictObject({ lumiere: z.enum(["loin", "milo", "nour", "tout"]), allumee: z.boolean() }),
  z.strictObject({ ombre: z.enum(["vient", "suit", "part"]) }),
  z.strictObject({ attendre: PosInt.max(240) }),
  z.strictObject({ musique: z.number().int().min(0).max(8) }),
  z.strictObject({ secousse: PosInt.max(40) }),
  z.strictObject({ relire: z.literal(true) }),
  z.strictObject({ lucioles: z.literal(true) }),
  z.strictObject({ fin: z.literal(true) }),
]);
export type Step = z.infer<typeof Step>;
export const Story = z.strictObject({
  scenes: z.record(Id, z.array(Step).min(1)),
  lettres: z.record(Id, z.strictObject({ titre: shortText(40), texte: z.array(shortText(170)).min(1).max(6), carnet: z.array(Id).default([]) })),
  /** Pages du carnet : une phrase et un dessin de carrés construits sur les deux trajets. */
  carnet: z.record(Id, z.strictObject({ titre: shortText(40), mesure: z.tuple([PosInt.max(12), PosInt.max(12)]).optional(), lignes: z.array(shortText(120)).min(1).max(5) })),
  choix: z.record(Id, z.strictObject({ question: shortText(80), phrases: z.array(shortText(90)).length(2) })),
  /** Ce que souffle l'Ombre devant un grand lancer. {a} à droite, {b} en haut, {s} leur somme, {c} la corde. */
  anneaux: z.record(Id, z.strictObject({ ombre: Line.optional(), avant: Line.optional(), court: z.array(Line).min(1), long: z.array(Line).min(1) })),
  mots: z.record(Id, Text),
});
export type Story = z.infer<typeof Story>;

import { z } from "zod";
import { Id, Pose, shortText, Text } from "./common.ts";

/** Celui qui parle : « hero » (le héros choisi) ou un membre du casting. « {hero} » dans un texte devient son nom. */
export const Bubble = z.strictObject({
  kind: z.enum(["speech", "thought", "shout", "whisper", "radio", "caption"]),
  who: Id.optional(),
  text: shortText(170),
}).refine((b) => (b.kind === "caption") === (b.who === undefined), "un cartouche (caption) n'a pas de personnage, une bulle en a toujours un");
export type Bubble = z.infer<typeof Bubble>;

export const Onomatopoeia = z.strictObject({ text: shortText(14), style: z.enum(["splash", "eclair", "metal", "souffle", "craquement"]) });

export const ComicPanel = z.strictObject({
  id: Id,
  backdrop: Id,
  /** Place dans la planche : largeur en sixièmes et inclinaison du cadre. */
  layout: z.strictObject({ span: z.number().int().min(2).max(6), tilt: z.number().min(-3).max(3) }),
  shot: z.enum(["large", "moyen", "gros-plan", "plongée", "contre-plongée"]),
  actors: z.array(z.strictObject({ who: Id, pose: Pose, x: z.number().min(0).max(100), flip: z.boolean().optional(), /** Par défaut : le costume porté au début de la scène, sinon le premier. */ costume: Text.optional() })).max(4),
  bubbles: z.array(Bubble).min(1).max(4),
  onomatopoeia: Onomatopoeia.optional(),
  /** Souvenir ou indice rappelé : la case passe en trame monochrome. */
  flashback: z.boolean().optional(),
});
export type ComicPanel = z.infer<typeof ComicPanel>;

/** La case de fin d'exécution. */
export const VerdictPanel = z.strictObject({ bubbles: z.array(Bubble).min(1).max(3), onomatopoeia: Onomatopoeia });

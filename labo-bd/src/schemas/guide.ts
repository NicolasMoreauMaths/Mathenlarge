import { z } from "zod";
import { Id, Pose, shortText } from "./common.ts";
import { NewWord } from "./arcs.ts";
import { GESTURE_TYPES, type GestureType } from "./clues.ts";

/** Les moments du jeu où un conseil peut apparaître. */
export const TIP_MOMENTS = ["arcs", "comic", "search", "clue", "gesture", "notebook", "lock", "bench", "hand", "slot", "menu", "placed", "run", "fail", "coordinates", "tracks", "boxes", "recall"] as const;
export type TipMoment = (typeof TIP_MOMENTS)[number];
/** Ce qu'un conseil montre du doigt à l'écran. */
export const TIP_TARGETS = ["arc", "next-panel", "clue", "gesture", "notebook", "lock", "toolbox", "script", "spots", "launch", "stage", "hint", "boxes", "slots", "mission", "grid", "verdict"] as const;

/** Un conseil du guide : montré une seule fois, au moment où il sert. Il dit quoi faire et pourquoi. */
export const Tip = z.strictObject({ id: Id, when: z.enum(TIP_MOMENTS), target: z.enum(TIP_TARGETS).optional(), who: Id, pose: Pose, text: shortText(190), /** Ce qui change sur téléphone. */ phone: shortText(190).optional() });
export type Tip = z.infer<typeof Tip>;

/** Ce qu'on dit à l'élève devant chaque sorte de geste. */
export const GestureHelp = z.strictObject({
  todo: shortText(90),
  /** Quand il se trompe. */
  wrong: shortText(90).optional(),
});
export const Guide = z.strictObject({
  gestures: z.strictObject(Object.fromEntries(GESTURE_TYPES.filter((t) => t !== "inspect").map((t) => [t, GestureHelp])) as Record<Exclude<GestureType, "inspect">, typeof GestureHelp>),
  tips: z.array(Tip).min(1),
  /** Mots utiles dans tout le jeu ; ceux des scènes s'y ajoutent quand on les rencontre. */
  words: z.array(NewWord).min(1),
});
export type Guide = z.infer<typeof Guide>;

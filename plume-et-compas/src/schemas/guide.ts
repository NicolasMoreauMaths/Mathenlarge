// Premier combat guidé et conseils de première fois : une bulle à la fois, qui
// montre du doigt un élément de l'écran. Textes et ordre des étapes sont ici ;
// l'interface (ui/guide.ts) sait trouver chaque élément et attendre chaque geste.
//
// Dans un texte : {Touche}/{touche} devient « Clique » sur ordinateur, {n} = dégâts annoncés.

import { z } from "zod";
import { Id, Text } from "./common.ts";

/** Ce que la bulle montre. `card:<id>` : la première carte de ce nom dans la main. */
export const GUIDE_TARGETS = ["enemy", "intent", "energy", "play", "quiz", "hint", "streak", "weak", "hero", "hand", "endturn", "room", "cards", "choices", "wares", "items"] as const;
export type GuideTarget = (typeof GUIDE_TARGETS)[number];
const At = z.union([z.enum(GUIDE_TARGETS), z.string().regex(/^card:[a-z0-9-]+$/, "« card: » suivi de l'identifiant d'une carte")]);

/** Geste attendu pour passer à la suite. Sans `until`, on avance avec le bouton « Compris ». */
export const GUIDE_WAITS = ["selected", "question", "played", "dry", "turn", "never"] as const;
export type GuideWait = (typeof GUIDE_WAITS)[number];

const Step = z.strictObject({ at: At.optional(), text: Text.optional(), until: z.enum(GUIDE_WAITS).optional() })
  .refine((s) => !!s.text === !!s.at && (!!s.text || !!s.until), "une étape montre quelque chose (at + text) ou attend un geste (until)");
export type GuideStep = z.infer<typeof Step>;
const Tip = z.strictObject({ at: At, text: Text });

export const TIP_SCREENS = ["map", "reward", "event", "shop", "campfire", "items"] as const;
export type TipScreen = (typeof TIP_SCREENS)[number];

export const Guide = z.strictObject({
  version: z.literal(1),
  offer: z.strictObject({ title: Text, text: Text, yes: Text, no: Text }),
  fight: z.strictObject({ enemy: Id, move: Id, hp: z.number().int().positive(), hand: z.array(Id).min(1), draw: z.array(Id).min(5), steps: z.array(Step).min(1) }),
  done: z.strictObject({ title: Text, text: Text, ok: Text }),
  /** une seule bulle, la première fois que l'on voit cet écran */
  tips: z.partialRecord(z.enum(TIP_SCREENS), Tip),
  next: Text, skip: Text, replay: Text, brief: Text,
});
export type Guide = z.infer<typeof Guide>;

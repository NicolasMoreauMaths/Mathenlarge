// Les visiteurs du guichet : apparence et répliques. C'est du décor : rien ici
// ne change la correction, et aucune réplique ne doit donner d'indice.

import { z } from "zod";
import { Id, PosInt, Text, uniqueList } from "./common.ts";

const Color = z.string().regex(/^#[0-9a-f]{6}$/, "couleur attendue sous la forme #a1b2c3");
/** La bulle doit tenir sur un téléphone. */
const Line = Text.max(95, "réplique trop longue : 95 caractères au plus");
const Lines = z.array(Line).min(1);

export const Look = z.strictObject({
  head: z.enum(["human", "robot", "cat", "alien"]).default("human"),
  skin: Color,
  hair: z.enum(["none", "short", "spiky", "curly", "afro", "bob", "long", "bun", "braids"]).default("none"),
  hair_color: Color.default("#1f2421"),
  hat: z.enum(["none", "pirate", "witch", "chef", "detective", "knight", "astronaut", "headphones", "cap"]).default("none"),
  hat_color: Color.default("#1f2421"),
  top: z.enum(["plain", "stripes", "shirt", "hoodie", "coat", "jersey", "apron"]).default("plain"),
  top_color: Color,
  accent: Color.default("#f4edd8"),
  extras: uniqueList(z.enum(["glasses", "freckles", "patch", "beard", "moustache", "scarf", "fangs", "wrinkles", "earrings"])).default([]),
});
export type Look = z.infer<typeof Look>;

export const Visitor = z.strictObject({
  id: Id,
  /** un surnom ou un métier, jamais un prénom : un élève pourrait se croire visé */
  name: Text.max(24),
  look: Look,
  arrive: Lines,
  approved: Lines,
  rejected: Lines,
});
export type Visitor = z.infer<typeof Visitor>;

/** Objets que le jeu sait dessiner. */
export const SOUVENIRS = ["mug", "plant", "radio", "globe", "fish"] as const;
export const Souvenir = z.strictObject({ kind: z.enum(SOUVENIRS), label: Text, from: PosInt });
export type Souvenir = z.infer<typeof Souvenir>;

export const VisitorsFile = z.strictObject({
  version: z.literal(1),
  chief: Look,
  visitors: z.array(Visitor).min(2),
  /** réactions à un verdict faux ; jamais montrées avant la correction */
  wronged: Lines,
  missed: Lines,
  /** rendez-vous fixes : tel visiteur, tel jour, à telle place, avec une réplique à lui */
  scripted: z.array(z.strictObject({ day: PosInt, position: PosInt, visitor: Id, arrive: Line })),
  /** cadeaux posés sur le guichet quand le solde atteint `from` */
  souvenirs: z.array(Souvenir),
});
export type VisitorsFile = z.infer<typeof VisitorsFile>;

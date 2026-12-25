// Les visiteurs du guichet : portraits et répliques. C'est du décor : rien ici
// ne change la correction, et aucune réplique ne doit donner d'indice.

import { z } from "zod";
import { Id, PosInt, Text, uniqueList } from "./common.ts";

/** La bulle doit tenir sur un téléphone. */
export const Reply = Text.max(95, "réplique trop longue : 95 caractères au plus");
const Lines = z.array(Reply).min(1);

/** Les stations de la radio du poste (voir src/ui/sound.ts). */
export const MUSICS = ["bossa", "ragtime", "swing", "tango", "funk", "lofi"] as const;

/** Timbre de la petite voix sans paroles. */
export const VOICES = ["human", "robot", "cat", "alien"] as const;
export type Voice = (typeof VOICES)[number];

export const Visitor = z.strictObject({
  id: Id,
  /** un surnom ou un métier, jamais un prénom : un élève pourrait se croire visé */
  name: Text.max(24),
  /** images du personnage : images/<portrait>.webp et images/<portrait>-pied.webp ; par défaut, son identifiant */
  portrait: Id.optional(),
  voice: z.enum(VOICES).default("human"),
  arrive: Lines,
  approved: Lines,
  rejected: Lines,
  /** sa station préférée : quand elle passe, il danse, et le dit */
  loves: z.enum(MUSICS),
  dance: Reply,
});
export type Visitor = z.infer<typeof Visitor>;

/** Objets que le jeu sait montrer : images/deco-<objet>.webp. */
export const SOUVENIRS = ["mug", "plant", "photo", "globe", "fish"] as const;
export const Souvenir = z.strictObject({ kind: z.enum(SOUVENIRS), label: Text, price: PosInt, /** petit mot quand on le touche */ says: Reply });
export type Souvenir = z.infer<typeof Souvenir>;

export const VisitorsFile = z.strictObject({
  version: z.literal(1),
  visitors: z.array(Visitor).min(2),
  /** ce que la cheffe écrit sur ses papiers */
  chief: z.strictObject({ false_alarm: Lines, missed: Lines, wrong_reason: Lines, wrong_line: Lines }),
  /** réactions à un verdict faux ; jamais montrées avant la correction */
  wronged: Lines,
  missed: Lines,
  /** rendez-vous fixes : tel visiteur, tel jour, à telle place, avec une réplique à lui */
  scripted: z.array(z.strictObject({ day: PosInt, position: PosInt, visitor: Id, arrive: Reply })),
  /** objets à acheter le soir, puis posés sur le guichet */
  souvenirs: z.array(Souvenir),
});
export type VisitorsFile = z.infer<typeof VisitorsFile>;

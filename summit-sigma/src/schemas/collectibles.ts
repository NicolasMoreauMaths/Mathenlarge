import { z } from "zod";
import { Id, point, shortText } from "./common.ts";
import { Predicate } from "./maths.ts";

export const Collectible = z.strictObject({
  id: Id,
  /**
   * fraise         détour risqué ; elle n'est gagnée qu'une fois la salle quittée vivant
   * fraise-ailee   elle s'envole au premier dash
   * cristal        ne se laisse prendre que si la condition mathématique est vraie à cet instant
   */
  kind: z.enum(["fraise", "fraise-ailee", "cristal"]),
  name: shortText(32),
  room: Id,
  ...point,
  /** Pour un cristal : condition sur le battement en cours ou sur la charge portée. */
  condition: z.discriminatedUnion("on", [
    z.strictObject({ on: z.literal("count"), when: Predicate }),
    z.strictObject({ on: z.literal("charge"), when: Predicate }),
  ]).nullable(),
  /** Ce que demande le détour (note de conception, jamais affichée). */
  challenge: shortText(170),
  /** Le nombre remarquable noté dans le carnet quand on la rapporte. */
  treasure: z.strictObject({ number: shortText(14), fact: shortText(190) }),
});
export type Collectible = z.infer<typeof Collectible>;
export const CollectiblesFile = z.strictObject({ collectibles: z.array(Collectible).min(6) });

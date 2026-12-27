// Le café à ton goût : les couleurs et les meubles sont gratuits ; les objets s'achètent, et chacun apporte un petit bonus pour toujours. Et la radio.
import { z } from "zod";
import { Id, PosEuros, Text } from "./common.ts";
import { Effect } from "./upgrades.ts";

const Option = z.strictObject({ id: Id, name: Text.max(30) });
/** Un objet : son prix dans le premier café (payé une fois, avec la caisse du café ouvert ; ailleurs, voir decor_price_percent dans le scénario), et le bonus qu'il apporte tant qu'il est installé, dans tous les cafés.
    because : pourquoi cet objet a cet effet, en quelques mots. Avant les prix, un objet était offert (legacy_free) ou donné par un succès (legacy_unlock_id) : ceux qui l'avaient le gardent. */
const Item = Option.extend({ text: Text.max(120), price: PosEuros, effect: Effect, /** les autres bonus, s'il y en a */ more_effects: z.array(Effect).default([]), because: Text.max(90), legacy_free: z.boolean().default(false), legacy_unlock_id: Id.nullable().default(null) });
export type DecorItem = z.infer<typeof Item>;
export const DecorFile = z.strictObject({
  version: z.literal(1),
  name: z.strictObject({ default: Text, max_length: z.number().int().min(5).max(30), ideas: z.array(Text).min(1) }),
  floors: z.array(Option).min(1), walls: z.array(Option).min(1), counters: z.array(Option).min(1), furniture: z.array(Option).min(1),
  items: z.array(Item).min(1),
});
export type Decor = z.infer<typeof DecorFile>;

/** items : les objets installés (leur bonus compte) ; owned : les objets achetés, installés ou rangés */
export const Cafe = z.strictObject({ name: z.string(), floor: Id, walls: Id, counter: Id, furniture: Id, items: z.array(Id), owned: z.array(Id).default([]) });
export type Cafe = z.infer<typeof Cafe>;

export const RadioFile = z.strictObject({
  version: z.literal(1),
  stations: z.array(z.strictObject({ id: Id, name: Text.max(24), style: Text.max(50), frequency: Text.max(10), file: Text, title: Text, author: Text, url: z.url() })).min(1),
});
export type Radio = z.infer<typeof RadioFile>;

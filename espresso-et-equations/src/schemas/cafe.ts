// Le café à ton goût : ce qui ne change rien aux comptes. Et la radio.
import { z } from "zod";
import { Id, Text } from "./common.ts";

const Option = z.strictObject({ id: Id, name: Text.max(30) });
/** unlock_id : le succès qui débloque l'objet ; null : offert */
const Item = Option.extend({ text: Text.max(120), unlock_id: Id.nullable() });
export const DecorFile = z.strictObject({
  version: z.literal(1),
  name: z.strictObject({ default: Text, max_length: z.number().int().min(5).max(30), ideas: z.array(Text).min(1) }),
  floors: z.array(Option).min(1), walls: z.array(Option).min(1), counters: z.array(Option).min(1), furniture: z.array(Option).min(1),
  items: z.array(Item).min(1),
});
export type Decor = z.infer<typeof DecorFile>;

export const Cafe = z.strictObject({ name: z.string(), floor: Id, walls: Id, counter: Id, furniture: Id, items: z.array(Id) });
export type Cafe = z.infer<typeof Cafe>;

export const RadioFile = z.strictObject({
  version: z.literal(1),
  stations: z.array(z.strictObject({ id: Id, name: Text.max(24), style: Text.max(50), frequency: Text.max(10), file: Text, title: Text, author: Text, url: z.url() })).min(1),
});
export type Radio = z.infer<typeof RadioFile>;

import { holds } from "../../maths/predicates.ts";
import type { EntityOf } from "../../schemas/entities.ts";
import type { State, World } from "../types.ts";

export const shardBit = (i: number): number => 1 << i;
export const orbBit = (w: World, i: number): number => 1 << (w.shards.length + i);
export const shardsLeft = (w: World, s: State): number => w.shards.filter((_, i) => !(s.taken & shardBit(i))).length;

/** Une porte à nombre lit la charge portée à cet instant ; une porte à éclats attend le dernier. */
export function isOpen(w: World, s: State, e: EntityOf<"door">): boolean {
  if (e.opens.type === "charge") return holds(e.opens.when, s.charge);
  const all = (1 << w.shards.length) - 1;
  return (s.taken & all) === all;
}

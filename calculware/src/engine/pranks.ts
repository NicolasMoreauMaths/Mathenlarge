// Farces : quand elles tombent, et lesquelles. L'interface les met en scène ; elles ne changent jamais la question.

import type { Content } from "../content/types.ts";
import type { Mechanic } from "../schemas/common.ts";
import type { Microgame } from "../schemas/microgames.ts";
import type { Prank } from "../schemas/pranks.ts";
import type { Difficulty, Staging } from "../schemas/rules.ts";
import { pick, pickWeighted } from "./rng.ts";
import type { Rng } from "./rng.ts";

export const difficultyOf = (content: Content, id: string): Difficulty => {
  const d = content.rules.difficulties.find((x) => x.id === id);
  if (!d) throw new Error(`difficulté inconnue « ${id} »`);
  return d;
};
export const prankOf = (content: Content, id: string): Prank => content.pranks.find((p) => p.id === id)!;

/** Farces de cette manche. Deux farces ensemble ne gênent jamais la même chose, et la dernière ne revient pas tout de suite. */
export function drawPranks(content: Content, rng: Rng, d: Difficulty, mg: Microgame, round: number, last: string[], gestures: Mechanic[] = [mg.mechanic_type]): string[] {
  const { from_round, every, at_once, on_boss } = d.pranks, out: Prank[] = [];
  if (mg.is_boss ? !on_boss : round < from_round || (round - from_round) % every !== 0) return [];
  const open = content.pranks.filter((p) => !gestures.some((g) => p.not_with.includes(g)));
  const fresh = open.filter((p) => !last.includes(p.id));
  while (out.length < (mg.is_boss ? 1 : at_once)) {
    const pool = (fresh.length ? fresh : open).filter((p) => !out.some((q) => layer(q) === layer(p)));
    if (!pool.length) break;
    out.push(pickWeighted(rng, pool, (p) => (p.friends.includes(mg.character_id) ? 2 : 1)));
  }
  return out.map((p) => p.id);
}

/** Où se pose la question cette fois : jamais deux fois de suite la même mise en place, ni la même place. */
export function drawStaging(content: Content, rng: Rng, d: Difficulty, round: number, last: string | null): Staging {
  const all = content.rules.stagings, before = all.find((x) => x.id === last);
  const open = all.filter((x) => x !== before && x.place !== before?.place && (d.stagings.moving || x.motion !== "drift")), drawn = pick(rng, open);
  return round < d.stagings.from_round ? all[0]! : drawn;
}
export const stagingOf = (content: Content, id: string): Staging => content.rules.stagings.find((x) => x.id === id)!;

/** Ce que la farce embête : la consigne, le chrono ou l'écran. */
const layer = (p: Prank): string => (p.type === "melting_prompt" || p.type === "flipped_prompt" ? "prompt" : p.type === "short_fuse" ? "fuse" : "screen");

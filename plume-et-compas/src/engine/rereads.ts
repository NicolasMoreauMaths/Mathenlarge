// Relectures : quelles règles s'appliquent à une partie, et jusqu'où chaque deck est ouvert.
// Les règles elles-mêmes sont dans rereads.json.

import type { Content } from "../content/types.ts";
import type { Tier } from "../schemas/common.ts";
import type { RereadLevel, RereadRule } from "../schemas/rereads.ts";
import type { Tally } from "./progress.ts";

type WithReread = { reread?: number; gentle?: boolean };

/** Les règles en vigueur : toutes celles jusqu'à la relecture choisie. */
export const rereadLevels = (content: Content, reread = 0): RereadLevel[] => content.rereads.levels.slice(0, reread);

function rulesOf<T extends RereadRule["type"]>(run: WithReread, content: Content, type: T): Extract<RereadRule, { type: T }>[] {
  return [...(run.gentle ? content.rereads.gentle.rules : []), ...rereadLevels(content, run.reread).map((l) => l.rule)].filter((r): r is Extract<RereadRule, { type: T }> => r.type === type);
}

/** Un réglage hors combat (prix, repos…) après les règles de la relecture. */
export function rereadStat(run: WithReread, content: Content, stat: string, base: number): number {
  return rulesOf(run, content, "stat").filter((r) => r.stat === stat).reduce((v, r) => (r.op === "add" ? v + r.value : v * r.value), base);
}
/** Ce que les adversaires gagnent au début d'un combat de cette sorte. */
export function rereadFoes(run: WithReread, content: Content, tier: Tier): { hpFactor: number; statuses: { status: string; stacks: number }[] } {
  const percent = rulesOf(run, content, "enemy_hp").filter((r) => r.tiers.includes(tier)).reduce((s, r) => s + r.percent, 0);
  return { hpFactor: 1 + percent / 100, statuses: rulesOf(run, content, "enemy_status").filter((r) => r.tiers.includes(tier)).map(({ status, stacks }) => ({ status, stacks })) };
}
export const rereadStart = (run: WithReread, content: Content) => rulesOf(run, content, "start").flatMap((r) => r.effects);
export const rereadQuiz = (run: WithReread, content: Content, tier: Tier | "event"): number =>
  rulesOf(run, content, "quiz_difficulty").filter((r) => (r.tiers as string[]).includes(tier)).reduce((s, r) => s + r.add, 0);

/** Relecture la plus haute ouverte pour un deck (0 : seulement la première lecture). */
export function rereadOpen(career: Tally, content: Content, deck: string): number {
  // victoires d'avant l'arrivée des relectures, puis d'avant l'arrivée des decks (on jouait alors le premier)
  const known = content.decks.reduce((s, d) => s + (career[`wins@${d.id}`] ?? 0), 0);
  const older = (career[`wins@${deck}`] ?? 0) > 0 || (deck === content.decks[0]!.id && (career.wins ?? 0) > known);
  return Math.min(content.rereads.levels.length, career[`reread@${deck}`] ?? (older ? 1 : 0));
}

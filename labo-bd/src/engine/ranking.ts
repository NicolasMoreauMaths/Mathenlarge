// Le rang d'une scène et d'un arc : on part de 100 points, et chaque perte a un plafond.
import { RANKS, type Arc, type Rank, type Rules } from "../schemas/index.ts";

export interface Performance { failed_attempts: number; hint_cost: number; blocks: number; par: number; wrong_locks: number }
export interface Score {
  points: number;
  rank: Rank;
  /** Points perdus, pour expliquer le rang dans le bilan. */
  losses: { attempts: number; hints: number; blocks: number; lock: number };
}
type Ranking = Pick<Rules, "ranking">;

export const rankOf = ({ ranking }: Ranking, points: number): Rank => ranking.thresholds.find((t) => points >= t.min)?.rank ?? RANKS.at(-1)!;
/** Vrai si `a` vaut mieux que `b`, ou autant avec `orEqual`. */
export const betterRank = (a: Rank, b: Rank, orEqual = false): boolean => RANKS.indexOf(a) < RANKS.indexOf(b) || (orEqual && a === b);

export function scoreScene(rules: Ranking, p: Performance): Score {
  const r = rules.ranking;
  const losses = {
    attempts: Math.min(r.max_attempt_loss, r.failed_attempt * p.failed_attempts),
    hints: p.hint_cost,
    blocks: Math.min(r.max_block_loss, r.extra_block * Math.max(0, p.blocks - p.par)),
    lock: Math.min(r.max_lock_loss, r.wrong_lock * p.wrong_locks),
  };
  const points = Math.max(0, r.start - losses.attempts - losses.hints - losses.blocks - losses.lock);
  return { points, rank: rankOf(rules, points), losses };
}

/** Rang de l'arc : la moyenne de ses scènes, une fois toutes réussies. */
export function scoreArc(rules: Ranking, arc: Arc, points: Readonly<Record<string, number>>): { points: number; rank: Rank } | null {
  const got = arc.scenes.map((s) => points[s.id]);
  if (got.some((x) => x === undefined)) return null;
  const mean = Math.round((got as number[]).reduce((a, b) => a + b, 0) / got.length);
  return { points: mean, rank: rankOf(rules, mean) };
}

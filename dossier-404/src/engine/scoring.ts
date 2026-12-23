// Le rang d'une enquête, à partir des erreurs et des indices.
import type { Rules } from "../schemas/rules.ts";
import type { CaseState, Result } from "../schemas/save.ts";

export type Score = Result & { confrontation_errors: number; accusation_errors: number; reveals: number; penalty: number };

export function score(s: CaseState, { scoring }: Rules): Score {
  const p = scoring.penalties;
  const paid_hints = Object.values(s.hints).reduce((n, used) => n + Math.max(0, used - scoring.free_hints), 0);
  const reveals = Object.values(s.judged).filter((j) => j === "revealed").length;
  const penalty = s.errors.confrontation * p.confrontation_error + s.errors.accusation * p.accusation_error + paid_hints * p.paid_hint + reveals * p.reveal;
  const rank = scoring.ranks.find((r) => r.max_penalty === null || penalty <= r.max_penalty)!.rank;
  return { rank, penalty, reveals, errors: s.errors.confrontation + s.errors.accusation, paid_hints: paid_hints + reveals, confrontation_errors: s.errors.confrontation, accusation_errors: s.errors.accusation };
}

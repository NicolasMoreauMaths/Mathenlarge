// Un coup de tampon : est-il recevable, est-il juste, combien rapporte-t-il ?

import type { StampInput, StampResult } from "../schemas/save.ts";
import type { Directive } from "../schemas/directives.ts";
import type { Dossier } from "../schemas/dossiers.ts";

/** Pourquoi le tampon ne peut pas encore être posé. L'interface choisit les mots. */
export type StampProblem = "reason_missing" | "reason_unknown" | "line_unknown";

/** `codes` : les motifs proposés à l'élève (voir activeCodes). */
export function stampProblem(dossier: Dossier, input: StampInput, directive: Directive, codes: readonly string[]): StampProblem | null {
  if (input.stamp === "approve") return null;
  if (!input.reason && directive.reason_required) return "reason_missing";
  if (input.reason && !codes.includes(input.reason)) return "reason_unknown";
  if (input.line_id && !dossier.lines.some((l) => l.id === input.line_id)) return "line_unknown";
  return null;
}

export function judge(dossier: Dossier, input: StampInput, directive: Directive): StampResult {
  const rejected = input.stamp === "reject";
  const correct = rejected !== dossier.is_valid;
  // en validant, l'élève abandonne le motif et la ligne qu'il avait pu choisir
  const reason = (rejected && input.reason) || null;
  const line_id = (rejected && input.line_id) || null;
  const caught = rejected && !dossier.is_valid;
  const exact_reason = caught && reason ? reason === dossier.fault_code : null;
  const exact_line = caught && line_id ? line_id === dossier.fault_line_id : null;
  return {
    dossier_id: dossier.id,
    fault_code: dossier.fault_code,
    stamp: input.stamp,
    reason,
    line_id,
    correct,
    exact_reason,
    exact_line,
    reward: correct ? directive.reward_per_valid : 0,
    // la prime récompense un diagnostic complet : le bon motif ET la bonne ligne
    bonus: exact_reason && exact_line ? directive.bonus_exact_reason : 0,
    fine: correct ? 0 : directive.penalty_per_error,
  };
}

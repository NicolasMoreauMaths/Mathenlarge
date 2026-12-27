// Un coup de tampon : est-il recevable, est-il juste, combien rapporte-t-il ?

import { VALID_COPY } from "../schemas/common.ts";
import type { StampInput, StampResult } from "../schemas/save.ts";
import type { Directive } from "../schemas/directives.ts";
import type { Dossier } from "../schemas/dossiers.ts";

/** Pourquoi le tampon ne peut pas encore être posé. L'interface choisit les mots. */
export type StampProblem = "reason_missing" | "line_missing" | "reason_unknown" | "line_unknown";

/** `codes` : les motifs proposés à l'élève (voir activeCodes). */
export function stampProblem(dossier: Dossier, input: StampInput, directive: Directive, codes: readonly string[]): StampProblem | null {
  if (input.stamp === "approve") return null;
  if (!input.reason && directive.reason_required) return "reason_missing";
  if (!input.line_id && directive.reason_required) return "line_missing";
  if (input.reason && !codes.includes(input.reason)) return "reason_unknown";
  if (input.line_id && !dossier.lines.some((l) => l.id === input.line_id)) return "line_unknown";
  return null;
}

/** Copie fausse bien refusée, mais sans avoir montré la bonne ligne : la moitié du gain, ni prime ni amende. */
export const isHalf = (r: Pick<StampResult, "correct" | "stamp" | "fault_code">): boolean => !r.correct && r.stamp === "reject" && r.fault_code !== VALID_COPY;

/** Le premier jour : ce que l'élève doit regarder une deuxième fois avant que son refus compte. */
export function secondLook(dossier: Dossier, input: StampInput, directive: Directive): "line" | "reason" | null {
  if (!directive.second_look || input.stamp === "approve") return null;
  if (dossier.is_valid || input.line_id !== dossier.fault_line_id) return "line"; // le même mot dans les deux cas : il ne trahit rien
  return input.reason === dossier.fault_code ? null : "reason";
}

export function judge(dossier: Dossier, input: StampInput, directive: Directive): StampResult {
  const rejected = input.stamp === "reject";
  // en validant, l'élève abandonne le motif et la ligne qu'il avait pu choisir
  const reason = (rejected && input.reason) || null;
  const line_id = (rejected && input.line_id) || null;
  const caught = rejected && !dossier.is_valid;
  const exact_reason = caught && reason ? reason === dossier.fault_code : null;
  const exact_line = caught && line_id ? line_id === dossier.fault_line_id : null;
  // refuser au hasard ne suffit pas : il faut montrer où l'erreur commence (et laquelle, quand le jour le demande)
  const shown = exact_line === true && (exact_reason === true || !directive.second_look);
  const correct = rejected ? caught && shown : dossier.is_valid;
  return {
    dossier_id: dossier.id,
    fault_code: dossier.fault_code,
    stamp: input.stamp,
    reason,
    line_id,
    correct,
    exact_reason,
    exact_line,
    reward: correct ? directive.reward_per_valid : caught ? Math.floor(directive.reward_per_valid / 2) : 0,
    // la prime récompense un diagnostic complet : le bon motif ET la bonne ligne
    bonus: exact_reason && exact_line ? directive.bonus_exact_reason : 0,
    fine: correct || caught ? 0 : directive.penalty_per_error,
  };
}

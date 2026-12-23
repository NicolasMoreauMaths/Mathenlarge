// Le bilan par notion, à la fin d'une enquête : ce qui est solide, et ce qu'il vaut mieux relire.
import type { Rules } from "../schemas/rules.ts";
import type { Investigation } from "./investigation.ts";

export type NotionStatus = "solid" | "practice" | "review" | "unseen";
export type NotionReport = { notion: string; status: NotionStatus; checked: number; total: number };

/** Les points perdus suivent les mêmes règles que le rang : le premier indice et la première valeur fausse ne coûtent rien */
export function notionReport(inv: Investigation, rules: Rules): NotionReport[] {
  const { state } = inv, { scoring: s, notions } = rules;
  return inv.case.notions.map((notion) => {
    const all = [...inv.statements.values()].map((x) => x.statement).filter((x) => x.math_check.notion === notion), checked = all.filter((x) => state.judged[x.id]).length;
    const lost = all.reduce((n, { id }) => n + (state.judged[id] === "revealed" ? s.penalties.reveal : 0) + Math.max(0, (state.wrong_values[id] ?? 0) - s.free_wrong_values) * s.penalties.confrontation_error + Math.max(0, (state.hints[id] ?? 0) - s.free_hints) * s.penalties.paid_hint, 0);
    const status = lost >= notions.review_from ? "review" : lost > 0 ? "practice" : checked ? "solid" : "unseen";
    return { notion, status, checked, total: all.length };
  });
}

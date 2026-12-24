// Remplit un audit avec les données d'une partie : textes, réponse attendue, erreurs fréquentes.
import type { Audit, Facts, NAMES } from "../schemas/index.ts";
import { calculate, french, round } from "./calc.ts";

export type Names = Record<(typeof NAMES)[number], string>;
export type FilledAudit = {
  id: string; title: string; notion: string; situation: string; question: string; hint: string; explanation: string[];
  givens: { label: string; value: string; unit: string }[];
  answer: { value: number; unit: string; decimals: number; tolerance: number };
  mistakes: { value: number; feedback: string }[];
};

/** L'élève a-t-il répondu cette valeur, à un arrondi près ? */
export const looksLike = (typed: number, value: number) =>
  [round(value, 2), round(value, 1), round(value, 0), round(value, 0, "up"), round(value, 0, "down")].includes(typed);

export function fillAudit(audit: Audit, facts: Facts, names: Names): FilledAudit {
  const values: Record<string, number> = { ...audit.params }, shown: Record<string, string> = { ...names };
  for (const [key, value] of Object.entries(audit.params)) shown[key] = french(value, 2);
  // Les calculs partent des valeurs affichées : l'élève doit pouvoir retrouver la réponse avec ce qu'il lit.
  for (const g of audit.givens) { values[g.key] = round(facts[g.fact], g.decimals); shown[g.key] = french(values[g.key]!, g.decimals); }
  const text = (source: string) => source.replace(/\{([^{}]*)\}/g, (_, inside: string) => {
    const m = /^=(.+)\|\s*([0-2])\s*$/.exec(inside);
    if (m) return french(calculate(m[1]!.trim(), values), Number(m[2]));
    if (!Object.hasOwn(shown, inside)) throw new Error(`« {${inside}} » ne correspond à aucune donnée`);
    return shown[inside]!;
  });
  const { calc, unit, decimals, rounding, tolerance } = audit.answer;
  return {
    id: audit.id, title: audit.title, notion: audit.notion, situation: text(audit.situation), question: text(audit.question), hint: text(audit.hint),
    explanation: audit.explanation.map(text),
    givens: audit.givens.map((g) => ({ label: g.label, value: shown[g.key]!, unit: text(g.unit) })),
    answer: { value: round(calculate(calc, values), decimals, rounding), unit, decimals, tolerance },
    mistakes: audit.mistakes.map((m) => ({ value: round(calculate(m.calc, values), 2), feedback: text(m.feedback) })),
  };
}

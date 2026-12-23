// La calculatrice et le convertisseur du brouillon.
import { evaluate } from "../content/expression.ts";
import type { Tools } from "../schemas/rules.ts";

const ALLOWED = ["sqrt", "cos", "sin", "tan"];
const none = () => { throw new Error("pas de lettres ici"); };

/** « 12 ÷ cos(25) » → 13.2405… ; null si le calcul est mal écrit */
export function calculate(text: string): number | null {
  const source = text.toLowerCase().replace(/[\s\u00a0\u202f]+/g, " ").replace(/(\d) (?=\d)/g, "$1").replace(/,/g, ".").replace(/[×x]/g, "*").replace(/[÷:]/g, "/").replace(/[−–]/g, "-")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (e) => "^" + [...e].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("")).replace(/√ ?(\d+(?:\.\d+)?)/g, "sqrt($1)").replace(/√/g, "sqrt").replace(/°/g, "").replace(/(\d|\)) ?π/g, "$1*π").replace(/π/g, "pi");
  try { return Number(evaluate(source, none, ALLOWED).toPrecision(12)); } catch { return null; }
}

export function convert(value: number, family: string, from: string, to: string, tools: Tools): number | null {
  const units = tools.converter.find((c) => c.id === family)?.units, a = units?.find((u) => u.symbol === from), b = units?.find((u) => u.symbol === to);
  return a && b ? Number(((value * a.factor) / b.factor).toPrecision(12)) : null;
}

// Vérification d'une réponse d'élève par rapport à un exercice de la banque.
// Aucune question ici : tout vient de l'exercice passé en paramètre.

import type { Exercise } from "../../schemas/math-bank.ts";
import { equivalent, isExpandedReduced, isFactored, nearlyEqual, tryParse } from "./expr.ts";

export type NumericValue = {
  value: number;
  kind: "integer" | "decimal" | "fraction";
  num?: number;
  den?: number;
};

const NUM = String.raw`\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+`;
const RE_DECIMAL = new RegExp(String.raw`^([-−–+]?)\s*(${NUM})(?:[.,](\d+))?$`);
const RE_FRACTION = new RegExp(String.raw`^([-−–+]?)\s*(${NUM})\s*/\s*([-−–+]?)\s*(${NUM})$`);

function digits(s: string): number {
  return Number(s.replace(/[ \u00a0\u202f]/g, ""));
}
const isMinus = (s: string | undefined) => s === "-" || s === "−" || s === "–";

/** Lit un nombre « simple » : entier, décimal (virgule ou point) ou fraction d'entiers. Pas de calcul. */
export function parseNumeric(input: string | number, unit?: string): NumericValue | null {
  if (typeof input === "number") {
    if (!Number.isFinite(input)) return null;
    return { value: input, kind: Number.isInteger(input) ? "integer" : "decimal" };
  }
  let s = input.trim();
  if (unit && s.toLowerCase().endsWith(unit.toLowerCase())) s = s.slice(0, s.length - unit.length).trim();
  s = s.replace(/\s*(%|°)$/, "");
  const d = RE_DECIMAL.exec(s);
  if (d) {
    const sign = isMinus(d[1]) ? -1 : 1;
    const value = sign * Number(`${digits(d[2]!)}${d[3] ? "." + d[3] : ""}`);
    return { value, kind: d[3] ? "decimal" : "integer" };
  }
  const f = RE_FRACTION.exec(s);
  if (f) {
    const sign = (isMinus(f[1]) ? -1 : 1) * (isMinus(f[3]) ? -1 : 1);
    const num = digits(f[2]!), den = digits(f[4]!);
    if (den === 0) return null;
    return { value: (sign * num) / den, kind: "fraction", num: sign * num, den };
  }
  return null;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function isIrreducible(v: NumericValue): boolean {
  if (v.kind === "integer") return true;
  if (v.kind !== "fraction") return false;
  return v.den! > 1 && gcd(v.num!, v.den!) === 1;
}

export type CheckStatus =
  | "correct"
  | "wrong"
  | "invalid" // écriture illisible : ce n'est pas une erreur de maths
  | "incomplete"; // bonne valeur mais pas sous la forme demandée

export type CheckResult = { status: CheckStatus; detail?: string };

const FORM_MESSAGES: Record<string, string> = {
  irreducible: "La valeur est juste, mais la fraction peut encore être simplifiée.",
  decimal: "La valeur est juste, mais on attend une écriture décimale.",
  integer: "On attend un nombre entier.",
  fraction: "La valeur est juste, mais on attend une fraction.",
  expanded: "C'est égal, mais l'expression n'est pas développée et réduite.",
  factored: "C'est égal, mais l'expression n'est pas factorisée.",
};

function checkNumericForm(v: NumericValue, form: string | undefined): boolean {
  switch (form) {
    case "irreducible": return isIrreducible(v);
    case "decimal": return v.kind !== "fraction";
    case "integer": return v.kind === "integer";
    case "fraction": return v.kind === "fraction" || v.kind === "integer";
    default: return true;
  }
}

/** Normalise un texte de QCM pour comparer deux propositions. */
export function normalizeChoice(s: string): string {
  return s.trim().replace(/\s+/g, " ");
}

/** Réponse donnée sur un dessin : un nom, un nombre ou un couple « x ; y » (chaque nombre à la tolérance près). */
function sameOnFigure(got: string, want: string, tolerance: number): boolean {
  const a = got.split(";").map((x) => parseNumeric(x)), b = want.split(";").map((x) => parseNumeric(x));
  if (a.some((x) => !x) || b.some((x) => !x)) return normalizeChoice(got) === normalizeChoice(want);
  return a.length === b.length && a.every((x, i) => Math.abs(x!.value - b[i]!.value) <= tolerance + 1e-5);
}

/** Cadenas : combien de roues sont déjà sur le bon chiffre ? */
export const goodWheels = (ex: Exercise, input: string): number => [...String(ex.answer)].filter((c, i) => c === input[i]).length;

export function checkAnswer(ex: Exercise, rawInput: string): CheckResult {
  const input = rawInput.trim();
  if (!input) return { status: "invalid", detail: "Réponse vide." };

  if (ex.type === "qcm") {
    return { status: normalizeChoice(input) === normalizeChoice(String(ex.answer)) ? "correct" : "wrong" };
  }

  if (ex.type === "code") return { status: input === String(ex.answer) ? "correct" : "wrong" };

  if (ex.type === "figure") {
    return { status: [ex.answer, ...(ex.accept ?? [])].some((a) => sameOnFigure(input, String(a), ex.tolerance ?? 0)) ? "correct" : "wrong" };
  }

  if (ex.type === "numeric") {
    const got = parseNumeric(input, ex.unit);
    if (!got) return { status: "invalid", detail: "Écris un nombre (ex. 12 ; −3,5 ; 7/4)." };
    const candidates = [ex.answer, ...(ex.accept ?? [])];
    const tol = ex.tolerance ?? 0;
    const ok = candidates.some((c) => {
      const want = parseNumeric(c, ex.unit);
      return !!want && (Math.abs(got.value - want.value) <= tol + 1e-9 || nearlyEqual(got.value, want.value));
    });
    if (!ok) return { status: "wrong" };
    if (!checkNumericForm(got, ex.answer_form)) {
      return { status: "incomplete", detail: FORM_MESSAGES[ex.answer_form!] };
    }
    return { status: "correct" };
  }

  // expression littérale
  const got = tryParse(input);
  if (!got) return { status: "invalid", detail: "Écriture non reconnue : vérifie les parenthèses et les signes." };
  const candidates = [String(ex.answer), ...(ex.accept ?? []).map(String)];
  const ok = candidates.some((c) => {
    const want = tryParse(c);
    return !!want && equivalent(got, want);
  });
  if (!ok) return { status: "wrong" };
  if (ex.answer_form === "expanded" && !isExpandedReduced(got)) return { status: "incomplete", detail: FORM_MESSAGES.expanded };
  if (ex.answer_form === "factored" && !isFactored(got)) return { status: "incomplete", detail: FORM_MESSAGES.factored };
  return { status: "correct" };
}

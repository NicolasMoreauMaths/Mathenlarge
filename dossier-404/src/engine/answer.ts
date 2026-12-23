// La valeur tapée par le joueur : « 35 », « 13,2 m », « 1 h 35 », « 3/4 », « 10² »…
import type { Tools } from "../schemas/rules.ts";

export type Answer = { ok: true; value: number } | { ok: false; why: "unreadable" | "wrong_unit" };

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const NUMBER = "(\\d+(?:[.,]\\d+)?)";
const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** Une durée ou une heure écrite avec plusieurs unités, en secondes */
function clock(text: string): number | null {
  let m = /^(\d{1,2}) ?(?:h|:) ?([0-5]?\d)(?: ?min)?$/.exec(text);
  if (m) return Number(m[1]) * 3600 + Number(m[2]) * 60;
  m = /^(\d+) ?min ?([0-5]?\d)(?: ?s)?$/.exec(text);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}
const SECONDS: Record<string, number> = { heure: 60, min: 60, h: 3600, s: 1 };

export function parseAnswer(text: string, unit: string, tools: Tools): Answer {
  const clean = squash(text).replace(/[−–]/g, "-");
  if (SECONDS[unit]) { const t = clock(clean); if (t != null) return { ok: true, value: t / SECONDS[unit]! }; }
  if (unit === "heure") return { ok: false, why: "unreadable" };
  const m = new RegExp(`^(-?) ?(?:10(?:\\^(\\d+)|([${SUPERSCRIPT}]+))|${NUMBER}(?: ?/ ?${NUMBER})?)(.*)$`).exec(clean.replace(/(\d) (?=\d{3}(?!\d))/g, "$1"));
  if (!m) return { ok: false, why: "unreadable" };
  const [, minus, power, sup, a, b, rest] = m, toNumber = (s: string) => Number(s.replace(",", "."));
  const exponent = power ?? (sup && [...sup].map((c) => SUPERSCRIPT.indexOf(c)).join(""));
  const value = exponent != null ? 10 ** Number(exponent) : b ? toNumber(a!) / toNumber(b) : toNumber(a!);
  const said = squash(rest!);
  if (/^[\d.,/^+*-]/.test(said) || !Number.isFinite(value)) return { ok: false, why: "unreadable" };
  if (said && ![unit, ...(tools.unit_aliases[unit] ?? [])].some((u) => squash(u) === said)) return { ok: false, why: "wrong_unit" };
  return { ok: true, value: minus ? -value : value };
}

/** La valeur tapée est-elle celle d'une erreur connue ? L'élève a pu l'arrondir, ou couper les chiffres en trop. */
export function isLike(value: number, wrong: number): boolean {
  if (isRight(value, wrong)) return true;
  return [10, 100, 1000].some((k) => Math.abs(value * k - Math.round(wrong * k)) < 1e-6 || Math.abs(value * k - Math.trunc(wrong * k)) < 1e-6);
}

/** Un arrondi au rang demandé est accepté, et une valeur plus précise aussi */
export function isRight(value: number, exact: number, decimals?: number): boolean {
  return Math.abs(value - exact) <= (decimals == null ? 1e-6 * Math.max(1, Math.abs(exact)) : 0.5 * 10 ** -decimals + 1e-9);
}

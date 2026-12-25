import type { Ratio } from "../schemas/maths.ts";
import { minus } from "./format.ts";
import { gcd } from "./predicates.ts";

/** Fraction exacte et réduite : aucun arrondi quand on enchaîne les portes. */
export type Frac = { num: number; den: number };
export const reduce = (f: Frac): Frac => { const g = gcd(f.num, f.den); return { num: f.num / g, den: f.den / g }; };
export const times = (p: Frac, q: Frac): Frac => reduce({ num: p.num * q.num, den: p.den * q.den });
export const same = (p: Frac, q: Frac): boolean => p.num * q.den === q.num * p.den;
export const ONE: Frac = { num: 1, den: 1 };

export function ratioValue(r: Ratio): Frac {
  if (r.form === "fraction") return reduce({ num: r.num, den: r.den });
  if (r.form === "decimal") return reduce({ num: r.hundredths, den: 100 });
  return reduce({ num: 100 + r.change, den: 100 });
}
export function ratioLabel(r: Ratio): string {
  if (r.form === "fraction") return r.den === 1 ? `×${r.num}` : `×${r.num}/${r.den}`;
  if (r.form === "decimal") return `×${minus(r.hundredths / 100)}`;
  return `${r.change > 0 ? "+" : "−"}${Math.abs(r.change)} %`;
}

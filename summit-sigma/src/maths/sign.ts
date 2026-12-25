import type { SignExpr } from "../schemas/maths.ts";
import { coef, minus, plus } from "./format.ts";

export function evalExpr(e: SignExpr, x: number): number {
  switch (e.form) {
    case "affine": return e.a * x + e.b;
    case "product": return e.factors.reduce((p, f) => p * (f.a * x + f.b), 1);
    case "canonical": return e.k * (x + e.b) ** 2 + e.c;
    case "quadratic": return (e.a * x + e.b) * x + e.c;
  }
}

/** Valeurs où l'expression change vraiment de signe (une racine double n'en fait pas partie). */
export function signChanges(e: SignExpr): number[] {
  let roots: number[];
  if (e.form === "affine") roots = [-e.b / e.a];
  else if (e.form === "product") roots = e.factors.map((f) => -f.b / f.a);
  else {
    const [a, b, c] = e.form === "quadratic" ? [e.a, e.b, e.c] : [e.k, 2 * e.k * e.b, e.k * e.b * e.b + e.c];
    const d = b * b - 4 * a * c;
    roots = d < 0 ? [] : [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)];
  }
  return [...new Set(roots)].sort((p, q) => p - q).filter((r) => evalExpr(e, r - 1e-6) * evalExpr(e, r + 1e-6) < 0).map((r) => (r === 0 ? 0 : r));
}

const affine = (a: number, b: number, v: string): string => {
  // « 6 − 2x » se lit mieux que « −2x + 6 »
  if (a < 0 && b > 0) return `${b} − ${coef(-a)}${v}`;
  return coef(a) + v + (b ? plus(b) : "");
};
export function exprLabel(e: SignExpr, v: "x" | "y"): string {
  switch (e.form) {
    case "affine": return affine(e.a, e.b, v);
    case "product": return e.factors.map((f) => (f.b === 0 && f.a > 0 ? affine(f.a, 0, v) : `(${affine(f.a, f.b, v)})`)).join("");
    case "canonical": {
      const square = e.b === 0 ? `${v}²` : `(${v}${plus(e.b)})²`;
      return e.k < 0 && e.c > 0 ? `${e.c} − ${coef(-e.k)}${square}` : coef(e.k) + square + (e.c ? plus(e.c) : "");
    }
    case "quadratic": return `${coef(e.a)}${v}²${e.b ? (e.b < 0 ? " − " : " + ") + coef(Math.abs(e.b)) + v : ""}${e.c ? plus(e.c) : ""}`;
  }
}
export { minus };

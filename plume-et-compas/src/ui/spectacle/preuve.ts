// Ce que la bonne réponse permet de montrer : une fraction, un angle ou un
// pourcentage. Pour tout le reste, la carte garde son effet habituel.

import type { Exercise } from "../../schemas/math-bank.ts";

export type Preuve = { t: "fraction"; a: number; b: number } | { t: "angle" | "pourcent"; a: number };
export type Question = Pick<Exercise, "type" | "answer"> & Partial<Pick<Exercise, "unit" | "figure">>;

const entre = (n: number, a: number, b: number): boolean => Number.isInteger(n) && n >= a && n <= b;

export function lire(ex: Question): Preuve | null {
  const r = String(ex.answer).replace(/[$\s\u00a0\u202f]/g, ""), n = Number(r), f = ex.figure;
  // au-delà de 12 parts on ne les compte plus ; au-delà de l'unité, un seul monstre ne suffit pas
  const part = (a: number, b: number): Preuve | null => (entre(b, 2, 12) && entre(a, 1, b) ? { t: "fraction", a, b } : null);
  const q = /^(\d+)\/(\d+)$/.exec(r);
  if (q) return part(Number(q[1]), Number(q[2]));
  if (f?.kind === "parts" && f.ask === "color") return part(n, f.count);
  const d = /^(\d+)°$/.exec(r)?.[1] ?? (ex.unit === "°" || (f?.kind === "angle" && f.ask === "turn") ? r : ""), p = /^(\d+)%$/.exec(r)?.[1] ?? (ex.unit === "%" ? r : "");
  if (d && entre(Number(d), 5, 180)) return { t: "angle", a: Number(d) };
  if (p && entre(Number(p), 1, 100)) return { t: "pourcent", a: Number(p) };
  return null;
}

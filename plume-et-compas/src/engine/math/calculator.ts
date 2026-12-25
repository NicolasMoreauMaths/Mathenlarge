// Calculatrice de collège : lit la suite de touches tapées et donne le résultat.
// Dit aussi quelles questions la proposent. Les angles sont en degrés.

import type { Rules } from "../../schemas/rules.ts";
import type { Exercise } from "../../schemas/math-bank.ts";

const FUNCTIONS: Record<string, (x: number) => number> = {
  "√": Math.sqrt,
  cos: (x) => Math.cos((x * Math.PI) / 180), sin: (x) => Math.sin((x * Math.PI) / 180),
  // tan(90°) n'existe pas : l'ordinateur, lui, donnerait un nombre énorme
  tan: (x) => (Math.abs(Math.cos((x * Math.PI) / 180)) < 1e-12 ? NaN : Math.tan((x * Math.PI) / 180)),
  arccos: (x) => (Math.acos(x) * 180) / Math.PI, arcsin: (x) => (Math.asin(x) * 180) / Math.PI, arctan: (x) => (Math.atan(x) * 180) / Math.PI,
};

/** Valeur de « 3×(2+√(16))² » ; null si l'écriture est incomplète ou le calcul impossible. */
export function calculate(source: string): number | null {
  const t = source.replace(/\s/g, "").match(/\d+(?:,\d*)?|,\d+|arc(?:cos|sin|tan)|cos|sin|tan|./g) ?? [];
  let i = 0;
  const fail = (): never => { throw new Error("illisible"); };
  // une parenthèse oubliée à la fin est refermée d'office, comme sur une vraie calculatrice
  const inside = (): number => { const v = sum(); if (t[i] === ")") i++; else if (i < t.length) fail(); return v; };
  const atom = (): number => {
    const k = t[i++];
    if (k === undefined) return fail();
    if (/^[\d,]/.test(k) && k !== ",") return Number(k.replace(",", "."));
    if (k === "π") return Math.PI;
    if (k === "(") return inside();
    if (k in FUNCTIONS) { if (t[i] !== "(") return fail(); i++; return FUNCTIONS[k]!(inside()); }
    return fail();
  };
  const power = (): number => { let v = atom(); while (t[i] === "²") { v *= v; i++; } return v; };
  const signed = (): number => { if (t[i] === "−") { i++; return -signed(); } return power(); };
  const product = (): number => {
    let v = signed();
    for (;;) {
      const k = t[i];
      if (k === "×") { i++; v *= signed(); }
      else if (k === "÷") { i++; const d = signed(); if (d === 0) fail(); v /= d; }
      // 2π, 3(4+1) : le signe × est sous-entendu
      else if (k !== undefined && (k === "π" || k === "(" || k in FUNCTIONS || /^\d/.test(k))) v *= power();
      else return v;
    }
  };
  const sum = (): number => {
    let v = product();
    for (;;) { const k = t[i]; if (k === "+") { i++; v += product(); } else if (k === "−") { i++; v -= product(); } else return v; }
  };
  try {
    const v = sum();
    return i === t.length && Number.isFinite(v) ? v : null;
  } catch { return null; }
}

/** Le résultat tel qu'il s'affiche : dix chiffres au plus, virgule, espaces entre les milliers. */
export function display(x: number): string {
  if (x !== 0 && (Math.abs(x) >= 1e12 || Math.abs(x) < 1e-8)) { const [a, b] = x.toExponential(6).split("e"); return `${String(Number(a)).replace(".", ",").replace("-", "−")} × 10^${Number(b)}`; }
  const [n, d] = String(Number(x.toPrecision(10))).split(".") as [string, string | undefined];
  return (n.replace(/\B(?=(\d{3})+$)/g, "\u202f") + (d ? `,${d}` : "")).replace("-", "−");
}

const digits = (s: string): number => s.replace(",", "").replace(/^0+|0+$/g, "").length;
const value = (s: string): number => Number(s.replace(",", "."));
/** Les opérations écrites dans la correction : [premier nombre, signe, second nombre]. */
const operations = (ex: Exercise): [string, string, string][] => {
  const text = ex.solution_steps.join(" ; ").replace(/(\d)[ \u202f](?=\d{3})/g, "$1").replace(/\s/g, "");
  return [...text.matchAll(/(\d+(?:,\d+)?)([*×:÷])(\d+(?:,\d+)?)/g)].map((x) => [x[1]!, x[2]!, x[3]!]);
};
/** Un calcul qu'on ne demande pas de faire de tête : deux nombres à plusieurs chiffres, et un résultat qui en a aussi. */
const heavy = ([a, sign, b]: [string, string, string]): boolean => {
  const q = /[*×]/.test(sign) ? value(a) * value(b) : value(a) / value(b);
  return digits(a) >= 2 && digits(b) >= 2 && digits(String(Math.round(q * 1e6) / 1e6)) >= 2;
};

/** La question propose-t-elle la calculatrice ? L'exercice peut le dire lui-même ; sinon on suit rules.json :
 *  toujours pour certaines notions (Pythagore, Thalès…), et ailleurs dès qu'un calcul de la correction est lourd. */
export function needsCalculator(rules: Rules, ex: Exercise): boolean {
  if (ex.calculator !== undefined) return ex.calculator;
  const c = rules.quiz.calculator;
  if (!c.themes.includes(ex.theme) || ex.type === "expression" || ex.type === "code") return false;
  if (operations(ex).some(heavy)) return true;
  if (ex.tags.some((t) => c.except.includes(t))) return false;
  return ex.tags.some((t) => c.tags.includes(t)) && /\d\s*[*×:÷+/^²-]\s*\(?\d|sqrt\(\d|\d²|[*×]\s*(?:cos|sin|tan)\(|arc(?:cos|sin|tan)\(/.test(ex.solution_steps.join(" ; "));
}

// Le petit langage de formules des JSON : règles de validation, bornes, contraintes.
// Pas d'« eval » : on lit, on construit un arbre, on calcule.
//
//   180 - a - b            a / (a + b)            value % m == 0
//   value == max(values)   lookup(points, x)      if(total > 180, 360, 180)
//
// Les comparaisons valent 1 (vrai) ou 0 (faux). « == » tolère l'arrondi des calculs.

import { same } from "./quantity.ts";

export type Node = { x: number; y: number };
export type Value = number | number[] | Node[];
export type Env = Record<string, Value>;

type Ast =
  | { k: "num"; v: number }
  | { k: "var"; name: string }
  | { k: "call"; name: string; args: Ast[] }
  | { k: "bin"; op: string; a: Ast; b: Ast }
  | { k: "neg"; a: Ast };

export class FormulaError extends Error {}

const LEVELS_OF_OPS = [["or"], ["and"], ["==", "!=", "<=", ">=", "<", ">"], ["+", "-"], ["*", "/", "%"]];

export function parseFormula(src: string): Ast {
  const tokens = src.match(/\d+(?:\.\d+)?|[A-Za-z_]\w*|==|!=|<=|>=|[-+*/%()<>,]|\S/g) ?? [];
  let i = 0;
  const level = (n: number): Ast => {
    if (n === LEVELS_OF_OPS.length) return unary();
    let a = level(n + 1);
    while (LEVELS_OF_OPS[n]!.includes(tokens[i] ?? "")) { const op = tokens[i++]!; a = { k: "bin", op, a, b: level(n + 1) }; }
    return a;
  };
  const unary = (): Ast => {
    const t = tokens[i++];
    if (t === undefined) throw new FormulaError(`formule incomplète : « ${src} »`);
    if (t === "-") return { k: "neg", a: unary() };
    if (t === "(") { const a = level(0); if (tokens[i++] !== ")") throw new FormulaError(`parenthèse manquante : « ${src} »`); return a; }
    if (/^\d/.test(t)) return { k: "num", v: Number(t) };
    if (/^[A-Za-z_]/.test(t)) {
      if (tokens[i] !== "(") return { k: "var", name: t };
      i++;
      const args: Ast[] = [];
      while (tokens[i] !== ")") { args.push(level(0)); if (tokens[i] === ",") i++; else if (tokens[i] !== ")") throw new FormulaError(`« , » ou « ) » attendu : « ${src} »`); }
      i++;
      return { k: "call", name: t, args };
    }
    throw new FormulaError(`symbole inattendu « ${t} » dans « ${src} »`);
  };
  const ast = level(0);
  if (i < tokens.length) throw new FormulaError(`symbole inattendu « ${tokens[i]} » dans « ${src} »`);
  return ast;
}

/** Hauteur d'une courbe en ligne brisée à l'abscisse x. */
export function lookup(points: Node[], x: number): number {
  for (let i = 0; i < points.length; i++) {
    const p = points[i]!, q = points[i + 1];
    if (same(p.x, x)) return p.y;
    if (q && p.x < x && x < q.x) return p.y + ((q.y - p.y) * (x - p.x)) / (q.x - p.x);
  }
  throw new FormulaError(`x = ${x} est en dehors de la courbe`);
}

const num = (v: Value | undefined): number => { if (typeof v !== "number") throw new FormulaError("un nombre est attendu ici"); return v; };
const list = (v: Value | undefined): number[] => { if (!Array.isArray(v) || !v.length || typeof v[0] !== "number") throw new FormulaError("une liste de nombres est attendue ici"); return v as number[]; };

const FUNCTIONS: Record<string, (...a: Value[]) => number> = {
  max: (a) => Math.max(...list(a)),
  min: (a) => Math.min(...list(a)),
  abs: (a) => Math.abs(num(a)),
  round: (a) => Math.round(num(a)),
  sqrt: (a) => { if (num(a) < 0) throw new FormulaError("racine d'un nombre négatif"); return Math.sqrt(num(a)); },
  mean: (a) => list(a).reduce((s, x) => s + x, 0) / list(a).length,
  median: (a) => { const v = [...list(a)].sort((p, q) => p - q), m = v.length >> 1; return v.length % 2 ? v[m]! : (v[m - 1]! + v[m]!) / 2; },
  prime: (a) => { const n = num(a); if (!Number.isInteger(n) || n < 2) return 0; for (let d = 2; d * d <= n; d++) if (n % d === 0) return 0; return 1; },
  if: (c, a, b) => (num(c) ? num(a) : num(b)),
  /** Un élément d'une liste, compté à partir de 0. */
  at: (a, i) => { const v = list(a)[num(i)]; if (v === undefined) throw new FormulaError("rang hors de la liste"); return v; },
  lookup: (p, x) => { if (!Array.isArray(p) || typeof p[0] !== "object") throw new FormulaError("lookup attend une courbe"); return lookup(p as Node[], num(x)); },
};

function run(ast: Ast, env: Env): Value {
  switch (ast.k) {
    case "num": return ast.v;
    case "var": { if (!Object.hasOwn(env, ast.name)) throw new FormulaError(`« ${ast.name} » n'est pas un paramètre connu`); return env[ast.name]!; }
    case "neg": return -num(run(ast.a, env));
    case "call": {
      if (!Object.hasOwn(FUNCTIONS, ast.name)) throw new FormulaError(`fonction inconnue « ${ast.name} »`);
      const f = FUNCTIONS[ast.name]!;
      if (f.length !== ast.args.length) throw new FormulaError(`« ${ast.name} » attend ${f.length} valeur(s)`);
      return f(...ast.args.map((a) => run(a, env)));
    }
    case "bin": {
      const a = num(run(ast.a, env)), b = num(run(ast.b, env)), eq = same(a, b);
      switch (ast.op) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": if (b === 0) throw new FormulaError("division par zéro"); return a / b;
        case "%": { if (b === 0) throw new FormulaError("division par zéro"); const r = ((a % b) + Math.abs(b)) % Math.abs(b); return same(r, Math.abs(b)) || same(r, 0) ? 0 : r; }
        case "==": return +eq;
        case "!=": return +!eq;
        case "<": return +(a < b && !eq);
        case ">": return +(a > b && !eq);
        case "<=": return +(a < b || eq);
        case ">=": return +(a > b || eq);
        case "and": return +(!!a && !!b);
        default: return +(!!a || !!b);
      }
    }
  }
}

/** Calcule une formule ; lève FormulaError si elle est illisible, inconnue ou divise par zéro. */
export function evaluate(src: string, env: Env): number {
  const v = num(run(parseFormula(src), env));
  if (!Number.isFinite(v)) throw new FormulaError(`« ${src} » ne donne pas un nombre`);
  return v;
}

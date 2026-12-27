// Analyseur d'expressions mathématiques « en ligne » (ce que tape un élève ou
// un enseignant : 3/4 + 5/6, 2(x+3), -3^2, 1,5 × 10^3, sqrt(49) …).
//
// Ce module ne contient AUCUNE question : il sait seulement lire, évaluer et
// comparer des écritures. Les énoncés et les réponses vivent dans les banques.

export type Node =
  | { k: "num"; v: number; raw: string }
  | { k: "var"; name: string }
  | { k: "pi" }
  | { k: "hole"; raw: string } // « ? » ou « … » : uniquement pour l'affichage ("" : ce qui reste à taper, voir tryParseDraft)
  | { k: "neg"; a: Node }
  | { k: "group"; a: Node; /** parenthèse pas encore refermée (tryParseDraft) */ open?: boolean }
  | { k: "sqrt"; a: Node }
  | { k: "percent"; a: Node }
  | { k: "add" | "sub" | "pow"; a: Node; b: Node }
  | { k: "mul"; a: Node; b: Node; implicit: boolean }
  | { k: "div"; a: Node; b: Node; sym: "/" | "÷" };

export type Relation = { parts: Node[]; ops: string[] };

export class MathSyntaxError extends Error {
  position: number;
  constructor(message: string, position: number) {
    super(message);
    this.name = "MathSyntaxError";
    this.position = position;
  }
}

type Tok = { t: string; v: string; pos: number };

const REL_OPS: Record<string, string> = {
  "=": "=", "<": "<", ">": ">", "<=": "≤", ">=": "≥", "≤": "≤", "≥": "≥",
  "!=": "≠", "≠": "≠", "≈": "≈",
};

function tokenize(src: string, draft = false): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  const s = src;
  while (i < s.length) {
    const c = s[i]!;
    if (/\s/.test(c) || c === "\u00a0" || c === "\u202f") { i++; continue; }
    // nombres : 12 — 3,5 — 3.5 — 1 000 (espaces de milliers)
    const m = /^(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:[.,]\d+)?/.exec(s.slice(i));
    if (m && draft && /^[.,]$/.test(s.slice(i + m[0].length))) m[0] += ","; // « 3, » : la suite arrive
    if (m) {
      toks.push({ t: "num", v: m[0], pos: i });
      i += m[0].length;
      continue;
    }
    const two = s.slice(i, i + 2);
    if (two === "<=" || two === ">=" || two === "!=") { toks.push({ t: "rel", v: REL_OPS[two]!, pos: i }); i += 2; continue; }
    if (c in REL_OPS) { toks.push({ t: "rel", v: REL_OPS[c]!, pos: i }); i++; continue; }
    if (c === "+" ) { toks.push({ t: "+", v: c, pos: i }); i++; continue; }
    if (c === "-" || c === "−" || c === "–") { toks.push({ t: "-", v: "-", pos: i }); i++; continue; }
    if (c === "*" || c === "×" || c === "·" || c === "⋅") { toks.push({ t: "*", v: "×", pos: i }); i++; continue; }
    if (c === "/") { toks.push({ t: "/", v: "/", pos: i }); i++; continue; }
    if (c === "÷" || c === ":") { toks.push({ t: "/", v: "÷", pos: i }); i++; continue; }
    if (c === "^") { toks.push({ t: "^", v: c, pos: i }); i++; continue; }
    if (c === "²") { toks.push({ t: "sup", v: "2", pos: i }); i++; continue; }
    if (c === "³") { toks.push({ t: "sup", v: "3", pos: i }); i++; continue; }
    if (c === "(" || c === ")") { toks.push({ t: c, v: c, pos: i }); i++; continue; }
    if (c === "{") { toks.push({ t: "(", v: "{", pos: i }); i++; continue; }
    if (c === "}") { toks.push({ t: ")", v: "}", pos: i }); i++; continue; }
    if (c === "%") { toks.push({ t: "%", v: c, pos: i }); i++; continue; }
    if (c === "√") { toks.push({ t: "sqrt", v: c, pos: i }); i++; continue; }
    if (c === "π") { toks.push({ t: "pi", v: c, pos: i }); i++; continue; }
    if (c === "?" || c === "…") { toks.push({ t: "hole", v: c, pos: i }); i++; continue; }
    if (s.startsWith("...", i)) { toks.push({ t: "hole", v: "…", pos: i }); i += 3; continue; }
    const word = /^[A-Za-z]+/.exec(s.slice(i));
    if (word) {
      const w = word[0];
      const lower = w.toLowerCase();
      if (lower.startsWith("sqrt")) { toks.push({ t: "sqrt", v: "√", pos: i }); i += 4; continue; }
      if (lower.startsWith("racine")) { toks.push({ t: "sqrt", v: "√", pos: i }); i += 6; continue; }
      if (lower.startsWith("pi")) { toks.push({ t: "pi", v: "π", pos: i }); i += 2; continue; }
      // une lettre = une variable (xy se lit x × y)
      toks.push({ t: "var", v: c, pos: i });
      i++;
      continue;
    }
    throw new MathSyntaxError(`Symbole inattendu « ${c} »`, i);
  }
  return toks;
}

function parseNumber(raw: string): number {
  return Number(raw.replace(/[ \u00a0\u202f]/g, "").replace(",", "."));
}

class Parser {
  private toks: Tok[];
  private p = 0;
  private len: number;
  private draft: boolean;
  constructor(src: string, draft = false) {
    this.draft = draft;
    this.toks = tokenize(src, draft);
    this.len = src.length;
  }
  private peek(): Tok | undefined { return this.toks[this.p]; }
  private next(): Tok | undefined { return this.toks[this.p++]; }
  private fail(msg: string): never {
    throw new MathSyntaxError(msg, this.peek()?.pos ?? this.len);
  }
  atEnd(): boolean { return this.p >= this.toks.length; }

  relation(): Relation {
    const parts = [this.sum()];
    const ops: string[] = [];
    while (this.peek()?.t === "rel") {
      ops.push(this.next()!.v);
      parts.push(this.sum());
    }
    if (!this.atEnd()) this.fail("Écriture incomplète ou symbole en trop");
    return { parts, ops };
  }

  expression(): Node {
    const n = this.sum();
    if (!this.atEnd()) this.fail("Écriture incomplète ou symbole en trop");
    return n;
  }

  private sum(): Node {
    let left = this.product();
    for (;;) {
      const t = this.peek();
      if (t?.t === "+") { this.next(); left = { k: "add", a: left, b: this.product() }; }
      else if (t?.t === "-") { this.next(); left = { k: "sub", a: left, b: this.product() }; }
      else return left;
    }
  }

  private startsAtom(t: Tok | undefined): boolean {
    return !!t && (t.t === "num" || t.t === "var" || t.t === "(" || t.t === "sqrt" || t.t === "pi" || t.t === "hole");
  }

  // Priorités : la barre de fraction « / » lie plus fort que « × » et « : »
  // (comme une fraction écrite à la main) : 2/3 : 4/5 se lit (2/3) ÷ (4/5).
  private product(): Node {
    let left = this.fraction();
    for (;;) {
      const t = this.peek();
      if (t?.t === "*") { this.next(); left = { k: "mul", a: left, b: this.fraction(), implicit: false }; }
      else if (t?.t === "/" && t.v === "÷") { this.next(); left = { k: "div", a: left, b: this.fraction(), sym: "÷" }; }
      else if (t?.t === "/") { this.next(); left = { k: "div", a: left, b: this.unary(), sym: "/" }; } // après un produit sous-entendu : 2x/3
      else if (this.startsAtom(t)) {
        // multiplication sous-entendue : 3x, 2(x+1), (a)(b) — mais pas « 3 4 » ni « x2 »
        if (t!.t === "num") this.fail("Il manque un signe d'opération avant ce nombre");
        left = { k: "mul", a: left, b: this.power(), implicit: true };
      } else return left;
    }
  }

  private fraction(): Node {
    const t = this.peek();
    if (t?.t === "-") { this.next(); return { k: "neg", a: this.fraction() }; }
    if (t?.t === "+") { this.next(); return this.fraction(); }
    let left = this.power();
    for (;;) {
      const s = this.peek();
      if (s?.t === "/" && s.v === "/") { this.next(); left = { k: "div", a: left, b: this.unary(), sym: "/" }; }
      else return left;
    }
  }

  private unary(): Node {
    const t = this.peek();
    if (t?.t === "-") { this.next(); return { k: "neg", a: this.unary() }; }
    if (t?.t === "+") { this.next(); return this.unary(); }
    return this.power();
  }

  private power(): Node {
    let base = this.postfix();
    for (;;) {
      const t = this.peek();
      if (t?.t === "^") {
        this.next();
        base = { k: "pow", a: base, b: this.exponent() };
      } else if (t?.t === "sup") {
        this.next();
        base = { k: "pow", a: base, b: { k: "num", v: Number(t.v), raw: t.v } };
      } else return base;
    }
  }

  private exponent(): Node {
    const t = this.peek();
    if (t?.t === "-") { this.next(); return { k: "neg", a: this.exponent() }; }
    if (t?.t === "+") { this.next(); return this.exponent(); }
    return this.postfix();
  }

  private postfix(): Node {
    let n = this.atom();
    while (this.peek()?.t === "%") { this.next(); n = { k: "percent", a: n }; }
    return n;
  }

  private atom(): Node {
    if (this.draft && this.atEnd()) return { k: "hole", raw: "" };
    const t = this.next();
    if (!t) this.fail("Écriture incomplète");
    switch (t.t) {
      case "num": return { k: "num", v: parseNumber(t.v), raw: t.v };
      case "var": return { k: "var", name: t.v };
      case "pi": return { k: "pi" };
      case "hole": return { k: "hole", raw: t.v };
      case "sqrt": return { k: "sqrt", a: this.atom() };
      case "(": {
        const inner = this.sum();
        if (this.draft && this.atEnd()) return { k: "group", a: inner, open: true };
        if (this.peek()?.t !== ")") this.fail("Il manque une parenthèse fermante");
        this.next();
        return { k: "group", a: inner };
      }
      default:
        this.p--;
        return this.fail(`Symbole inattendu « ${t.v} »`);
    }
  }
}

export function parseExpression(src: string): Node {
  if (!src.trim()) throw new MathSyntaxError("Écriture vide", 0);
  return new Parser(src).expression();
}

export function parseRelation(src: string): Relation {
  if (!src.trim()) throw new MathSyntaxError("Écriture vide", 0);
  return new Parser(src).relation();
}

export function tryParse(src: string): Node | null {
  try { return parseExpression(src); } catch { return null; }
}

/** Lit une écriture en cours de frappe (« 3x + », « 2(x », « 5/ ») pour l'afficher ; jamais pour la vérifier. */
export function tryParseDraft(src: string): Node | null {
  try { return new Parser(src, true).expression(); } catch { return null; }
}

// ── Évaluation ────────────────────────────────────────────────────────────

export function evaluate(n: Node, vars: Record<string, number> = {}): number {
  switch (n.k) {
    case "num": return n.v;
    case "var": return n.name in vars ? vars[n.name]! : NaN;
    case "pi": return Math.PI;
    case "hole": return NaN;
    case "neg": return -evaluate(n.a, vars);
    case "group": return evaluate(n.a, vars);
    case "sqrt": return Math.sqrt(evaluate(n.a, vars));
    case "percent": return evaluate(n.a, vars) / 100;
    case "add": return evaluate(n.a, vars) + evaluate(n.b, vars);
    case "sub": return evaluate(n.a, vars) - evaluate(n.b, vars);
    case "mul": return evaluate(n.a, vars) * evaluate(n.b, vars);
    case "div": return evaluate(n.a, vars) / evaluate(n.b, vars);
    case "pow": return Math.pow(evaluate(n.a, vars), evaluate(n.b, vars));
  }
}

export function variablesOf(n: Node, acc: Set<string> = new Set()): Set<string> {
  switch (n.k) {
    case "var": acc.add(n.name); break;
    case "num": case "pi": case "hole": break;
    case "neg": case "group": case "sqrt": case "percent": variablesOf(n.a, acc); break;
    default: variablesOf(n.a, acc); variablesOf(n.b, acc);
  }
  return acc;
}

export function hasHole(n: Node): boolean {
  switch (n.k) {
    case "hole": return true;
    case "num": case "pi": case "var": return false;
    case "neg": case "group": case "sqrt": case "percent": return hasHole(n.a);
    default: return hasHole(n.a) || hasHole(n.b);
  }
}

export function nearlyEqual(a: number, b: number, eps = 1e-9): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
}

// ── Polynômes (pour comparer deux écritures littérales exactement) ─────────

/** Polynôme : clé de monôme (« x^2*y », « » pour la constante) → coefficient. */
export type Poly = Map<string, number>;

function monoKey(exps: Map<string, number>): string {
  return [...exps.entries()].filter(([, e]) => e !== 0).sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([v, e]) => (e === 1 ? v : `${v}^${e}`)).join("*");
}
function keyToExps(key: string): Map<string, number> {
  const m = new Map<string, number>();
  if (!key) return m;
  for (const part of key.split("*")) {
    const [v, e] = part.split("^");
    m.set(v!, e ? Number(e) : 1);
  }
  return m;
}
function polyClean(p: Poly): Poly {
  for (const [k, c] of p) if (Math.abs(c) < 1e-10) p.delete(k);
  return p;
}
function polyAdd(a: Poly, b: Poly, sign = 1): Poly {
  const r: Poly = new Map(a);
  for (const [k, c] of b) r.set(k, (r.get(k) ?? 0) + sign * c);
  return polyClean(r);
}
function polyMul(a: Poly, b: Poly): Poly {
  const r: Poly = new Map();
  for (const [ka, ca] of a) for (const [kb, cb] of b) {
    const exps = keyToExps(ka);
    for (const [v, e] of keyToExps(kb)) exps.set(v, (exps.get(v) ?? 0) + e);
    const k = monoKey(exps);
    r.set(k, (r.get(k) ?? 0) + ca * cb);
  }
  return polyClean(r);
}
function polyConst(p: Poly): number | null {
  if (p.size === 0) return 0;
  if (p.size === 1 && p.has("")) return p.get("")!;
  return null;
}

/** Convertit en polynôme si possible (sinon null : quotient par une variable, racine d'une variable…). */
export function toPoly(n: Node): Poly | null {
  switch (n.k) {
    case "num": return polyClean(new Map([["", n.v]]));
    case "pi": return new Map([["", Math.PI]]);
    case "var": return new Map([[n.name, 1]]);
    case "hole": return null;
    case "group": return toPoly(n.a);
    case "neg": { const a = toPoly(n.a); return a && polyMul(a, new Map([["", -1]])); }
    case "percent": { const a = toPoly(n.a); return a && polyMul(a, new Map([["", 0.01]])); }
    case "sqrt": {
      const a = toPoly(n.a); const c = a && polyConst(a);
      return c === null || c === undefined || c < 0 ? null : polyClean(new Map([["", Math.sqrt(c)]]));
    }
    case "add": case "sub": {
      const a = toPoly(n.a), b = toPoly(n.b);
      return a && b && polyAdd(a, b, n.k === "add" ? 1 : -1);
    }
    case "mul": { const a = toPoly(n.a), b = toPoly(n.b); return a && b && polyMul(a, b); }
    case "div": {
      const a = toPoly(n.a), b = toPoly(n.b);
      const c = b && polyConst(b);
      if (!a || c === null || c === undefined || c === 0) return null;
      return polyMul(a, new Map([["", 1 / c]]));
    }
    case "pow": {
      const a = toPoly(n.a), b = toPoly(n.b);
      const e = b && polyConst(b);
      if (!a || e === null || e === undefined) return null;
      const ca = polyConst(a);
      if (ca !== null) {
        const v = Math.pow(ca, e);
        return Number.isFinite(v) ? polyClean(new Map([["", v]])) : null;
      }
      if (!Number.isInteger(e) || e < 0 || e > 12) return null;
      let r: Poly = new Map([["", 1]]);
      for (let i = 0; i < e; i++) r = polyMul(r, a);
      return r;
    }
  }
}

function polyEqual(a: Poly, b: Poly): boolean {
  const keys = new Set([...a.keys(), ...b.keys()]);
  for (const k of keys) if (!nearlyEqual(a.get(k) ?? 0, b.get(k) ?? 0, 1e-9)) return false;
  return true;
}

// Points d'essai fixes (déterministes) pour la comparaison numérique de secours.
const SAMPLES = [1.3717, -2.1173, 0.7331, 3.1907, -0.5683, 2.4419, -1.7729, 4.0613];

/** Deux écritures sont-elles égales pour toutes les valeurs des lettres ? */
export function equivalent(a: Node, b: Node): boolean {
  if (hasHole(a) || hasHole(b)) return false;
  const pa = toPoly(a), pb = toPoly(b);
  if (pa && pb) return polyEqual(pa, pb);
  const vars = [...new Set([...variablesOf(a), ...variablesOf(b)])].sort();
  let compared = 0;
  for (let s = 0; s < 6; s++) {
    const env: Record<string, number> = {};
    vars.forEach((v, i) => { env[v] = SAMPLES[(s + i * 3) % SAMPLES.length]! + s * 0.25; });
    const va = evaluate(a, env), vb = evaluate(b, env);
    if (!Number.isFinite(va) && !Number.isFinite(vb)) continue;
    if (!nearlyEqual(va, vb, 1e-7)) return false;
    compared++;
  }
  return compared >= 3;
}

// ── Forme d'une écriture littérale ────────────────────────────────────────

function strip(n: Node): Node {
  while (n.k === "group") n = n.a;
  return n;
}

function containsSum(n: Node): boolean {
  switch (n.k) {
    case "add": case "sub": return true;
    case "num": case "var": case "pi": case "hole": return false;
    case "neg": case "group": case "sqrt": case "percent": return containsSum(n.a);
    default: return containsSum(n.a) || containsSum(n.b);
  }
}

function sumTerms(n: Node, out: Node[] = []): Node[] {
  if (n.k === "add" || n.k === "sub") { sumTerms(n.a, out); sumTerms(n.b, out); }
  else out.push(n);
  return out;
}

/** Un terme est-il un monôme « propre » : un seul coefficient, chaque lettre une seule fois ? */
function isCleanMonomial(term: Node): boolean {
  let numerators = 0, denominators = 0;
  const seen = new Set<string>();
  const visit = (n: Node, inDenominator: boolean): boolean => {
    switch (n.k) {
      case "neg": return visit(n.a, inDenominator);
      case "group": return !containsSum(n.a) && visit(n.a, inDenominator);
      case "num": if (inDenominator) denominators++; else numerators++; return true;
      case "pi": return true;
      case "var":
        if (inDenominator || seen.has(n.name)) return false;
        seen.add(n.name); return true;
      case "mul": return visit(n.a, inDenominator) && visit(n.b, inDenominator);
      case "div": return !inDenominator && visit(n.a, false) && visit(n.b, true);
      case "pow": {
        const base = strip(n.a), exp = strip(n.b);
        if (base.k !== "var" || exp.k !== "num" || !Number.isInteger(exp.v) || exp.v < 2) return false;
        if (inDenominator || seen.has(base.name)) return false;
        seen.add(base.name); return true;
      }
      default: return false;
    }
  };
  return visit(term, false) && numerators <= 1 && denominators <= 1;
}

/** Forme développée ET réduite : une somme de monômes propres, sans termes semblables. */
export function isExpandedReduced(n: Node): boolean {
  const poly = toPoly(n);
  if (!poly) return false;
  const terms = sumTerms(strip(n));
  if (!terms.every(isCleanMonomial)) return false;
  return terms.length === Math.max(1, poly.size);
}

/** Forme factorisée : un produit (ou un carré) dont un facteur au moins contient une somme. */
export function isFactored(n: Node): boolean {
  let top = strip(n);
  while (top.k === "neg") top = strip(top.a);
  if (top.k === "pow") return containsSum(top.a);
  if (top.k !== "mul") return false;
  return containsSum(top);
}

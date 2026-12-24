// Lit une écriture mathématique d'élève et la calcule : « 3/4 », « 7 × 8 », « 25 % de 200 mL »,
// « (−5) + 3 », « 1,2 kg », « 1 h 30 min », « 2³ ». Sert à comparer des étiquettes entre elles
// et à vérifier les corrections. Aucune évaluation de code.
//
// Avec une valeur pour x, lit aussi le calcul littéral : « 2(x + 3) », « x² − 9 ».

export type Quantity = {
  /** Valeur dans l'unité de base de la grandeur (m, g, min, L, m², °). */
  value: number;
  /** Grandeur, ou "" pour un nombre sans unité. */
  dim: string;
  /** Valeur telle qu'elle est écrite, sans convertir l'unité (120 pour « 120 cm »). */
  raw: number;
};

/** unité → [grandeur, facteur vers l'unité de base] */
export const UNITS: Record<string, [string, number]> = {
  km: ["longueur", 1000], hm: ["longueur", 100], dam: ["longueur", 10], m: ["longueur", 1], dm: ["longueur", 0.1], cm: ["longueur", 0.01], mm: ["longueur", 0.001],
  t: ["masse", 1e6], kg: ["masse", 1000], hg: ["masse", 100], dag: ["masse", 10], g: ["masse", 1], mg: ["masse", 0.001],
  h: ["durée", 60], min: ["durée", 1], s: ["durée", 1 / 60],
  L: ["volume", 1], dL: ["volume", 0.1], cL: ["volume", 0.01], mL: ["volume", 0.001], "m³": ["volume", 1000], "dm³": ["volume", 1], "cm³": ["volume", 0.001],
  "km²": ["aire", 1e6], "m²": ["aire", 1], "dm²": ["aire", 0.01], "cm²": ["aire", 0.0001], "mm²": ["aire", 0.000001],
  "km/h": ["vitesse", 1 / 3.6], "m/s": ["vitesse", 1],
  Go: ["données", 1000], Mo: ["données", 1], ko: ["données", 0.001],
  "°C": ["température", 1], "°": ["angle", 1], "€": ["prix", 1],
};
const UNIT_NAMES = Object.keys(UNITS).sort((a, b) => b.length - a.length);

/** Exposants : « 10⁴ », « 10⁻² ». */
const POWERS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

type Token = { t: "num"; v: number } | { t: "pow"; v: number } | { t: "x" } | { t: "unit"; v: string } | { t: "op"; v: string };

const SPACE = /[\s\u00A0\u202F]/;
const LETTER = /\p{L}/u;

function tokenize(text: string): Token[] | null {
  const out: Token[] = [];
  let i = 0;
  while (i < text.length) {
    const rest = text.slice(i);
    if (SPACE.test(rest[0]!)) { i++; continue; }
    // Nombre à la française : « 1 250,5 » (les espaces séparent des groupes de trois chiffres).
    const num = /^(?:\d{1,3}(?:[ \u00A0\u202F]\d{3})+(?!\d)|\d+)(?:,\d+)?/.exec(rest);
    if (num) { out.push({ t: "num", v: Number(num[0].replace(/[ \u00A0\u202F]/g, "").replace(",", ".")) }); i += num[0].length; continue; }
    const unit = UNIT_NAMES.find((u) => rest.startsWith(u) && !(LETTER.test(u.at(-1)!) && LETTER.test(rest[u.length] ?? "")));
    if (unit) { out.push({ t: "unit", v: unit }); i += unit.length; continue; }
    if (/^de(?!\p{L})/u.test(rest)) { out.push({ t: "op", v: "de" }); i += 2; continue; }
    const pow = /^⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/.exec(rest);
    if (pow) { out.push({ t: "pow", v: Number(pow[0].replace("⁻", "-").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => String(POWERS.indexOf(c)))) }); i += pow[0].length; continue; }
    if (/^x(?!\p{L})/u.test(rest)) { out.push({ t: "x" }); i++; continue; }
    const c = rest[0]!;
    if ("+-−×÷/()%√".includes(c)) { out.push({ t: "op", v: c === "−" ? "-" : c }); i++; continue; }
    return null;
  }
  return out;
}

class Unreadable extends Error {}

export function parseQuantity(text: string, x?: number): Quantity | null {
  const tokens = tokenize(text);
  if (!tokens?.length) return null;
  let i = 0;
  const isOp = (...v: string[]) => { const k = tokens[i]; return k?.t === "op" && v.includes(k.v); };
  const plain = (n: number): Quantity => ({ value: n, dim: "", raw: n });

  const sum = (): Quantity => {
    let a = product();
    while (isOp("+", "-")) {
      const sign = (tokens[i++] as { v: string }).v === "+" ? 1 : -1;
      const b = product();
      if (a.dim !== b.dim) throw new Unreadable();
      a = { value: a.value + sign * b.value, dim: a.dim, raw: a.raw + sign * b.raw };
    }
    return a;
  };
  const product = (): Quantity => {
    let a = unary();
    // « 3x », « 2(x + 1) » : le signe × est sous-entendu.
    const hidden = () => x !== undefined && (tokens[i]?.t === "x" || isOp("("));
    while (hidden() || isOp("×", "÷", "/", "de")) {
      if (hidden()) { const b = postfix(); if (a.dim || b.dim) throw new Unreadable(); a = plain(a.value * b.value); continue; }
      const op = (tokens[i++] as { v: string }).v;
      const b = unary();
      if (op === "×" || op === "de") {
        if (a.dim && b.dim) throw new Unreadable();
        a = { value: a.value * b.value, dim: a.dim || b.dim, raw: a.raw * b.raw };
      } else {
        if (b.value === 0) throw new Unreadable();
        if (b.dim && b.dim !== a.dim) throw new Unreadable();
        a = { value: a.value / b.value, dim: b.dim ? "" : a.dim, raw: a.raw / b.raw };
      }
    }
    return a;
  };
  const unary = (): Quantity => {
    if (isOp("-")) { i++; const q = unary(); return { value: -q.value, dim: q.dim, raw: -q.raw }; }
    if (isOp("+")) { i++; return unary(); }
    if (isOp("√")) { i++; const q = postfix(); if (q.dim || q.value < 0) throw new Unreadable(); return plain(Math.sqrt(q.value)); }
    return postfix();
  };
  const postfix = (): Quantity => {
    let q = primary();
    for (;;) {
      if (isOp("%")) { if (q.dim) throw new Unreadable(); i++; q = { value: q.value / 100, dim: "", raw: q.value / 100 }; continue; }
      const k = tokens[i];
      if (k?.t === "pow") { if (q.dim || (q.value === 0 && k.v <= 0)) throw new Unreadable(); i++; q = plain(q.value ** k.v); continue; }
      if (k?.t === "unit") {
        if (q.dim) throw new Unreadable();
        i++;
        const [dim, factor] = UNITS[k.v]!;
        q = { value: q.value * factor, dim, raw: q.raw };
        // Durée en deux morceaux : « 1 h 30 min ».
        if (k.v === "h" && tokens[i]?.t === "num" && tokens[i + 1]?.t === "unit" && (tokens[i + 1] as { v: string }).v === "min") {
          q = { value: q.value + (tokens[i] as { v: number }).v, dim, raw: q.raw + (tokens[i] as { v: number }).v / 60 };
          i += 2;
        }
        continue;
      }
      return q;
    }
  };
  const primary = (): Quantity => {
    const k = tokens[i++];
    if (k?.t === "x" && x !== undefined) return plain(x);
    if (k?.t === "num") {
      // Une fraction « 3/4 » forme un seul nombre, prioritaire sur × et ÷.
      const slash = tokens[i], den = tokens[i + 1];
      if (slash?.t === "op" && slash.v === "/" && den?.t === "num") {
        if (den.v === 0) throw new Unreadable();
        i += 2;
        return plain(k.v / den.v);
      }
      return plain(k.v);
    }
    if (k?.t === "op" && k.v === "(") {
      const q = sum();
      if (!isOp(")")) throw new Unreadable();
      i++;
      return q;
    }
    throw new Unreadable();
  };

  try {
    const q = sum();
    return i === tokens.length && Number.isFinite(q.value) ? q : null;
  } catch (e) {
    if (e instanceof Unreadable) return null;
    throw e;
  }
}

/** Égalité à la précision des calculs près. */
export const same = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** 1250.5 → « 1 250,5 » (espace fine insécable). */
export function formatNumber(n: number): string {
  const [int, dec] = String(Math.round(Math.abs(n) * 1e6) / 1e6).split(".");
  const grouped = int!.length > 3 ? int!.replace(/\B(?=(\d{3})+$)/g, "\u202F") : int!;
  return (n < 0 ? "−" : "") + grouped + (dec ? "," + dec : "");
}

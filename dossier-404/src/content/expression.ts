// Les calculs écrits dans les enquêtes : « 2 * (cartel.largeur + cartel.hauteur) ».
// Nombres, + - * / ^, parenthèses, preuve.valeur, et les fonctions ci-dessous. Rien d'autre n'est exécuté.
export type Value = number | number[];
export type Lookup = (clueId: string, key: string) => Value;

const rad = (d: number) => (d * Math.PI) / 180;
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
function median(l: number[]): number {
  const s = [...l].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Le plus petit diviseur, à part 1 : le nombre lui-même s'il est premier */
function smallestDivisor(n: number): number { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; }
/** Les angles sont en degrés. h(20, 50) est l'heure 20 h 50, en minutes depuis minuit. */
const FUNCTIONS: Record<string, { args?: number; run: (l: number[]) => number }> = {
  h: { args: 2, run: (l) => l[0]! * 60 + l[1]! },
  sqrt: { args: 1, run: (l) => Math.sqrt(l[0]!) },
  cos: { args: 1, run: (l) => Math.cos(rad(l[0]!)) },
  sin: { args: 1, run: (l) => Math.sin(rad(l[0]!)) },
  tan: { args: 1, run: (l) => Math.tan(rad(l[0]!)) },
  mean: { run: mean },
  median: { run: median },
  pgcd: { args: 2, run: (l) => gcd(l[0]!, l[1]!) },
  plus_petit_diviseur: { args: 1, run: (l) => smallestDivisor(l[0]!) },
};

/** Les nombres qui ont un nom */
const CONSTANTS: Record<string, number> = { pi: Math.PI };

const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|([a-z][a-z0-9_]*)(?:\.([a-z][a-z0-9_]*))?|([-+*/^(),]))/y;
type Token = { num?: number; name?: string; key?: string; op?: string };

export function tokenize(source: string): Token[] {
  const out: Token[] = [];
  TOKEN.lastIndex = 0;
  const text = source.trimEnd();
  while (TOKEN.lastIndex < text.length) {
    const at = TOKEN.lastIndex, m = TOKEN.exec(text);
    if (!m) throw new Error(`calcul « ${source} » : « ${text.slice(at).trim()} » n'est pas compris`);
    out.push(m[1] != null ? { num: Number(m[1]) } : m[2] != null ? { name: m[2], key: m[3] } : { op: m[4] });
  }
  return out;
}

export function evaluate(source: string, lookup: Lookup, allowed: readonly string[] = Object.keys(FUNCTIONS)): number {
  const tokens = tokenize(source);
  let i = 0;
  const fail = (why: string): never => { throw new Error(`calcul « ${source} » : ${why}`); };
  const eat = (op: string) => (tokens[i]?.op === op ? (i++, true) : false);
  const expect = (op: string) => { if (!eat(op)) fail(`« ${op} » attendu`); };
  const num = (v: Value): number => (typeof v === "number" ? v : fail("une liste ne s'utilise que dans mean ou median"));

  function sum(): Value {
    let v = product();
    for (;;) {
      if (eat("+")) v = num(v) + num(product());
      else if (eat("-")) v = num(v) - num(product());
      else return v;
    }
  }
  function product(): Value {
    let v = signed();
    for (;;) {
      if (eat("*")) v = num(v) * num(signed());
      else if (eat("/")) { const d = num(signed()); if (d === 0) fail("division par zéro"); v = num(v) / d; }
      else return v;
    }
  }
  function signed(): Value { return eat("-") ? -num(signed()) : power(); }
  function power(): Value { const base = atom(); return eat("^") ? num(base) ** num(signed()) : base; }
  function atom(): Value {
    const t = tokens[i++];
    if (!t) return fail("il est incomplet");
    if (t.num != null) return t.num;
    if (t.op === "(") { const v = sum(); expect(")"); return v; }
    if (t.name && t.key) return lookup(t.name, t.key);
    if (t.name && Object.hasOwn(CONSTANTS, t.name)) return CONSTANTS[t.name]!;
    if (t.name) {
      const f = Object.hasOwn(FUNCTIONS, t.name) && allowed.includes(t.name) ? FUNCTIONS[t.name]! : fail(`fonction « ${t.name} » inconnue`);
      expect("(");
      const args: number[] = [];
      do args.push(...[sum()].flat()); while (eat(","));
      expect(")");
      if (f.args != null && args.length !== f.args) fail(`${t.name} attend ${f.args} nombre(s)`);
      return f.run(args);
    }
    return fail(`« ${t.op} » mal placé`);
  }
  const v = num(sum());
  if (i < tokens.length) fail("il y a quelque chose en trop à la fin");
  if (!Number.isFinite(v)) fail("le résultat n'est pas un nombre");
  return v;
}

/** Les preuves citées dans un calcul */
export const cluesIn = (source: string): string[] => [...new Set(tokenize(source).filter((t) => t.key).map((t) => t.name!))];

/** Les données du suspect, telles qu'elles doivent être écrites dans sa déclaration : « 20 h 50 », « 1,5 », « 60 »… */
export function spokenNumbers(source: string): string[] {
  const USUAL = new Set([1, 2, 60, 100, 180]); // tour d'un rectangle, minutes, pourcentages, angles d'un triangle
  const out: string[] = [], tokens = tokenize(source);
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.name === "h" && !t.key) { out.push(`${tokens[i + 2]!.num} h ${String(tokens[i + 4]!.num).padStart(2, "0")}`); i += 5; }
    else if (t.num === 10 && tokens[i + 1]?.op === "^" && tokens[i + 2]?.num != null) { out.push("10" + [...String(tokens[i + 2]!.num)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("")); i += 2; }
    else if (t.num != null && !USUAL.has(t.num)) out.push(french(t.num));
  }
  return out;
}

/** 1250.5 → « 1 250,5 » */
export function french(n: number): string {
  const [int, dec] = String(Math.abs(n)).split(".");
  return (n < 0 ? "−" : "") + int!.replace(/\B(?=(\d{3})+$)/g, " ") + (dec ? "," + dec : "");
}

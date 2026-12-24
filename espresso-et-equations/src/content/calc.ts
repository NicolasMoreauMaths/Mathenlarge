// Les calculs écrits dans audits.json : « (prix - cout) * ventes ». Nombres, noms, + - * / et parenthèses. Rien d'autre n'est exécuté.
const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|([a-z][a-z0-9_]*)|([-+*/()]))/y;

export function calculate(source: string, values: Readonly<Record<string, number>>): number {
  const fail = (why: string): never => { throw new Error(`calcul « ${source} » : ${why}`); };
  const tokens: (number | string)[] = [], text = source.trimEnd();
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    const at = TOKEN.lastIndex, m = TOKEN.exec(text) ?? fail(`« ${text.slice(at).trim()} » n'est pas compris`);
    if (m[2] != null) tokens.push(Object.hasOwn(values, m[2]) ? values[m[2]]! : fail(`« ${m[2]} » n'existe pas`));
    else tokens.push(m[1] != null ? Number(m[1]) : m[3]!);
  }
  let i = 0;
  const eat = (op: string) => tokens[i] === op && (i++, true);
  function sum(): number {
    let v = product();
    for (;;) { if (eat("+")) v += product(); else if (eat("-")) v -= product(); else return v; }
  }
  function product(): number {
    let v = atom();
    for (;;) { if (eat("*")) v *= atom(); else if (eat("/")) v /= atom() || fail("division par zéro"); else return v; }
  }
  function atom(): number {
    if (eat("-")) return -atom();
    if (eat("(")) { const v = sum(); return eat(")") ? v : fail("une parenthèse n'est pas refermée"); }
    const t = tokens[i++];
    return typeof t === "number" ? t : fail(t == null ? "il est incomplet" : `« ${t} » mal placé`);
  }
  const v = sum();
  if (i < tokens.length) fail("il y a quelque chose en trop à la fin");
  return v;
}

/** Arrondi à `decimals` chiffres ; efface d'abord les poussières de calcul (40.00000001 arrondi au-dessus doit donner 40). */
export function round(value: number, decimals: number, how: "nearest" | "up" | "down" = "nearest"): number {
  const k = 10 ** decimals, scaled = Number((value * k).toFixed(6));
  return Number(((how === "up" ? Math.ceil(scaled) : how === "down" ? Math.floor(scaled) : Math.round(scaled)) / k).toFixed(6)) || 0;
}

/** 1250.5 avec 2 décimales → « 1 250,50 » ; un nombre entier s'écrit sans virgule (« 60 »). */
export function french(value: number, decimals: number): string {
  const [int, dec] = Math.abs(round(value, decimals)).toFixed(Number.isInteger(round(value, decimals)) ? 0 : decimals).split(".");
  return (round(value, decimals) < 0 ? "−" : "") + int!.replace(/\B(?=(\d{3})+$)/g, "\u202f") + (dec ? "," + dec : "");
}

/** Ce que l'élève a tapé : « 1 250,50 », « 12.5 € »… null si ce n'est pas un nombre. */
export function parseFrench(text: string): number | null {
  const clean = text.replace(/[\s\u00a0\u202f€%]/g, "").replace("−", "-").replace(",", ".");
  return /^-?\d+(?:\.\d+)?$/.test(clean) ? Number(clean) : null;
}

// L'écriture mathématique : ce que l'élève tape, les textes écrits « à plat » dans la page d'origine, et les touches utiles à chaque question.
// Aucun affichage ici : on ne fait que fabriquer du LaTeX, ce qui permet de tout vérifier dans les tests.
import type { Brute } from "../moteur/questions.ts";

const nombre = (s: string): string => s.replace(/[ \u00a0\u202f]/g, "\\,").replace(/[.,]/g, "{,}");
export const CURSEUR = "\\htmlClass{curseur}{\\rule[-0.2em]{0.07em}{1.05em}}", VIDE = "\\htmlClass{vide}{\\square}";

// ─── La réponse tapée ───
interface Jeton { t: "nb" | "let" | "mot" | "op" | "exp" | "(" | ")"; s: string; de: number; a: number }
function decouper(s: string): Jeton[] {
  const l: Jeton[] = []; let i = 0; const met = (t: Jeton["t"], n: number) => { l.push({ t, s: s.slice(i, i + n), de: i, a: i + n }); i += n; };
  while (i < s.length) {
    const r = s.slice(i); let m: RegExpMatchArray | null;
    if (/^\s/.test(r)) i++;
    else if ((m = r.match(/^\d+(?:[.,]\d*)?|^[.,]\d+/))) { const v = m[0]!; met("nb", v.length > 1 && /[.,]$/.test(v) && /^\s/.test(r.slice(v.length)) ? v.length - 1 : v.length); }
    else if ((m = r.match(/^[A-Z]+(?![a-zà-ÿ])/))) met("let", m[0]!.length);
    else if ((m = r.match(/^[A-Za-zÀ-ÿ]+/))) { const v = m[0]!; met(v.length === 1 && !/[hgLlm]/.test(v) || /^[xyabn]{2}$/.test(v) ? "let" : "mot", v.length); }
    else if (/^[²³]/.test(r)) met("exp", 1);
    else if ((m = r.match(/^\^[-−]?\d*/))) met("exp", m[0]!.length);
    else if (r[0] === "(" || r[0] === ")") met(r[0], 1);
    else met("op", 1);
  }
  // « 2x3 » tapé pour « 2 × 3 » : un x serré entre deux nombres est un signe fois.
  l.forEach((j, k) => { if (j.s === "x" && l[k - 1] && /nb|exp/.test(l[k - 1]!.t) && l[k + 1]?.t === "nb" && !l[k + 1]!.s.startsWith(",")) j.t = "op"; });
  return l;
}
const SIGNES: Record<string, string> = { "*": "\\times ", "×": "\\times ", x: "\\times ", "÷": "\\div ", ":": ":", "-": "-", "−": "-", "–": "-", "<": "<", ">": ">", "≤": "\\leqslant ", "≥": "\\geqslant ", "%": "\\,\\%", "°": "^{\\circ}", "€": "\\,\\text{€}", ";": "\\,;\\ ", "[": "[", "]": "]", "+": "+", "=": "=", "⊥": "\\perp ", ",": "{,}\\ ", ".": ".", "/": "/" };
/** LaTeX de ce que l'élève a tapé. `curseur` : position du curseur à dessiner, si on veut le voir. */
export function saisieEnLatex(s: string, curseur = -1, tableur = false): string {
  const l = decouper(s); let vu = curseur < 0;
  const avecCurseur = (j: Jeton, rendu: (x: string) => string): string => { if (vu || curseur > j.a || curseur < j.de) return rendu(j.s); vu = true; const k = curseur - j.de, a = j.s.slice(0, k), b = j.s.slice(k); return (a ? rendu(a) : "") + CURSEUR + (b ? rendu(b) : ""); };
  const simple = (j: Jeton): string => {
    if (j.t === "nb") return avecCurseur(j, nombre);
    if (j.t === "mot") return avecCurseur(j, (x) => `\\text{${x}}`);
    if (j.t === "exp") { if (j.s === "²" || j.s === "³") { const c = !vu && curseur === j.a; if (c) vu = true; return `^{${j.s === "²" ? 2 : 3}}${c ? CURSEUR : ""}`; } const d = { ...j, s: j.s.slice(1), de: j.de + 1 }; const c = avecCurseur(d, (x) => x.replace("−", "-")); return `^{${c}${d.s ? "" : VIDE}}`; }
    if (j.t === "op") { const c = !vu && curseur <= j.a, avant = c && curseur <= j.de; if (c) vu = true; const x = tableur && j.s === "*" ? "*" : SIGNES[j.s] ?? `\\text{${j.s.replace(/[\\{}$&#^_~%]/g, "")}}`; return (avant ? CURSEUR : "") + x + (c && !avant ? CURSEUR : ""); }
    return avecCurseur(j, (x) => x);
  };
  /** Fin du groupe entre parenthèses ouvert en k (ou la fin du texte s'il n'est pas refermé). */
  const ferme = (k: number): number => { let n = 0; for (let i = k; i < l.length; i++) { if (l[i]!.t === "(") n++; if (l[i]!.t === ")" && --n === 0) return i; } return l.length; };
  const suite = (de: number, a: number): string => {
    let r = "", i = de;
    while (i < a) {
      // Un bloc collé (3x², BC, un groupe entre parenthèses…) peut être le numérateur d'une fraction.
      let f = i; if (/nb|let|\(/.test(l[i]!.t)) { f = l[i]!.t === "(" ? Math.min(a, ferme(i) + 1) : i + 1; while (f < a && /let|exp|nb/.test(l[f]!.t) && !(l[f]!.t === "nb" && l[f - 1]!.t === "nb")) f++; }
      if (l[f]?.s === "/" && f < a) {
        const seul = l[i]!.t === "(" && f === ferme(i) + 1, haut = f === i ? VIDE : seul ? groupe(i, f - 1) : suite(i, f); const b = l[f]!; let c = ""; if (!vu && curseur <= b.a) { vu = true; c = CURSEUR; }
        let j = f + 1, bas = ""; if (j < a && l[j]!.t === "(") { const z = ferme(j); bas = groupe(j, Math.min(z, a)); j = Math.min(a, z + 1); } else if (j < a && /nb|let/.test(l[j]!.t)) { let z = j + 1; while (z < a && l[z]!.t === "exp") z++; bas = suite(j, z); j = z; }
        r += `\\dfrac{${haut}}{${c}${bas || VIDE}}`; i = j; continue;
      }
      if (f > i + 1 || l[i]!.t === "(") { if (l[i]!.t === "(") { r += simple(l[i]!); i++; } else { while (i < f) r += simple(l[i++]!); } } else r += simple(l[i++]!);

    }
    return r;
  };
  // L'intérieur d'une parenthèse devenue inutile : la barre de fraction regroupe déjà.
  const groupe = (o: number, f: number): string => { let c = ""; if (!vu && curseur <= l[o]!.a) { vu = true; c = CURSEUR; } let r = c + suite(o + 1, Math.min(f, l.length)); if (!vu && l[f] && curseur <= l[f]!.a) { vu = true; r += CURSEUR; } return r || VIDE; };
  const r = suite(0, l.length); return vu ? r : r + CURSEUR;
}
/** Une réponse en toutes lettres (« losange ») s'affiche telle quelle. */
export const enMots = (s: string): boolean => /[a-zà-ÿ]{4,}/i.test(s) && !/[=+*/^]/.test(s);

// ─── Les textes écrits à plat ───
const PROTEGE = /(<code>[\s\S]*?<\/code>|<svg[\s\S]*?<\/svg>|<style[\s\S]*?<\/style>|<table[\s\S]*?<\/table>|\$\$[\s\S]*?\$\$|\$[^$]*\$)/, F1 = "\uE001", F2 = "\uE002", F3 = "\uE003", V = "\uE004", G1 = "\uE005", G2 = "\uE006", H1 = "\uE007", H2 = "\uE008";
const NB = "\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+(?:,\\d+)?|\\d+(?:,\\d+)?", ATOME = `(?:${NB})(?:\\s?%|°)?|${V}[a-z]|[A-Z]{1,3}(?![a-zà-ÿ'’])|${F1}[^${F2}]*${F2}[^${F3}]*${F3}|${H1}[^${H2}]*${H2}|${G1}[^${G2}]*${G2}|²|³|\\^\\d+|[()]`, OPER = "[+−×÷=/≠<>≤≥;]";
const JETON = new RegExp(`(${ATOME})|(${OPER})`, "y");
function convertir(t: string): string {
  if (/\*|SOMME/.test(t)) return t; let r = "", i = 0; const lettre = /[A-Za-zÀ-ÿ]/;
  while (i < t.length) {
    JETON.lastIndex = i; const m = JETON.exec(t); if (!m || (lettre.test(t[i - 1] ?? "") && /[A-Z\d(²³^]/.test(t[i]!))) { r += t[i++]; continue; }
    const l: { s: string; op: boolean; de: number; a: number }[] = []; let k = i;
    for (;;) { let j = k; while (/[ \u00a0]/.test(t[j] ?? "")) j++; JETON.lastIndex = j; const n = JETON.exec(t); if (!n) break; l.push({ s: n[0]!, op: !!n[2], de: j, a: j + n[0]!.length }); k = j + n[0]!.length; }
    // On ne garde pas un signe qui pend au bout, ni une parenthèse sans sa jumelle.
    const solde = () => l.reduce((n, x) => n + (x.s === "(" ? 1 : x.s === ")" ? -1 : 0), 0); while (l.length && (l.at(-1)!.op || l.at(-1)!.s === "(" || (solde() !== 0 && /[()]/.test(l.at(-1)!.s)))) l.pop(); while (l.length && /[×÷/;]/.test(l[0]!.s)) { r += t.slice(i, l[1]?.de ?? l[0]!.a); i = l[1]?.de ?? l[0]!.a; l.shift(); }
    if (!l.length || solde() !== 0) { r += t[i] ?? ""; i++; continue; }
    const fin = l.at(-1)!.a, maths = l.some((x) => x.op || /[\uE001\uE004\uE007²³^]/.test(x.s)) && l.some((x) => !x.op); if (!maths) { r += t.slice(i, fin); i = fin; continue; }
    let L = ""; for (let q = 0; q < l.length; q++) { const x = l[q]!, y = l[q + 1], z = l[q + 2]; if (y?.s === "/" && z && !x.op && !z.op) { L += `\\dfrac{${tex(x.s)}}{${tex(z.s)}}`; q += 2; } else L += tex(x.s); } r += `$${/^[=<>]/.test(L) ? "{}" : ""}${L}$`; i = fin;
  }
  return r.replace(new RegExp(`${V}([a-z])`, "g"), "$$$1$$").replace(new RegExp(`${G1}([^${G2}]*)${G2}`, "g"), "<b>$1</b>");
}
function tex(s: string): string {
  if (s[0] === F1) { const [n, d] = s.slice(1, -1).split(F2); return `\\dfrac{${nombre(n!)}}{${nombre(d!)}}`; } if (s[0] === V) return s[1]!; if (s[0] === H1) return s.slice(1, -1); if (s[0] === G1) return `\\boldsymbol{${s.slice(1, -1).replace("−", "-").replace(/,/g, "{,}")}}`;
  if (s === "²") return "^{2}"; if (s === "³") return "^{3}"; if (s[0] === "^") return `^{${s.slice(1)}}`; if (/^\d/.test(s)) return nombre(s.replace(/\s?%|°/, "")) + (s.includes("%") ? "\\,\\%" : s.includes("°") ? "^{\\circ}" : ""); return SIGNES[s] ?? s;
}
/** À l'affichage : une virgule reste collée au calcul qui la précède, un calcul d'une ou deux lettres au mot qui le précède. */
export const coller = (h: string): string => h.split(/(<[^>]*>)/).map((x, i) => (i % 2 || x.split("$").length % 2 === 0 ? x : x.replace(/\$\$[^$]+\$\$|( ?)\$([^$]+)\$([,.;]?)/g, (m: string, blanc: string | undefined, a: string | undefined, fin: string) => { if (a === undefined) return m; const c = m.trimStart(); return (blanc ? (a.length < 3 ? "\u00a0" : " ") : "") + (fin ? `<span class="colle">${c}</span>` : c); }))).join("");
/** Réécrit en vraies mathématiques un texte de la page : fractions « 3/4 », x en italique, puissances, signes. */
export function mathiser(html: string): string {
  return html.split(PROTEGE).map((p, i) => { if (i % 2) return p;
    p = p.replace(/<span class="frac"><span class="n">([^<]*)<\/span><span class="d">([^<]*)<\/span><\/span>/g, `${F1}$1${F2}$2${F3}`).replace(/<var>([a-z])<\/var>/g, `${V}$1`).replace(/<span class="katex-hat" data-tex="([^"]*)"><\/span>/g, `${H1}$1${H2}`).replace(new RegExp(`((?:${V}[a-z])|[A-Z\\d)])<sup>(\\d+)</sup>`, "g"), "$1^$2").replace(/<b>([−-]?\d[\d ]*(?:,\d+)?)<\/b>/g, `${G1}$1${G2}`);
    return p.split(/(<[^>]*>)/).map((x, k) => (k % 2 ? x : convertir(x))).join(""); }).join("").replace(new RegExp(`${H1}([^${H2}]*)${H2}`, "g"), "$$$1$$").replace(/([a-zà-ÿ]{3}) \$\+(?=[\d ])\s?(\d+)\$(?= [a-zà-ÿ]{3})/g, "$1&nbsp;+ $2").replace(/\$(\d+)\$\s?h\s?\$(\d+)\$/g, '<span class="colle heure">$$$1$$ h $$$2$$</span>');
}

// ─── Les touches utiles ───
export interface Pave { chiffres: boolean; signes: string[] }
const UNITE = /(?<=\d) ?([cmk]?m\^?[23²³]|cm\^?[23²³]?|km\/?h?|cm|km|min|eleves|personnes|€|%|°C?|g)$/;
/** Le pavé propre à une question : les chiffres s'il en faut, et seulement les signes utiles. `null` : la réponse est un mot, il faut les lettres. */
export function touches(q: Brute): Pave | null {
  const net = (r: string) => r.replace(UNITE, "").replace(/²/g, "^2").replace(/³/g, "^3").replace(/\./g, ","), R = (q.rep ?? []).map(net).filter((r) => !/[a-zà-ÿ]{3,}/i.test(r)); if (!R.length || (q.rep ?? []).some((r) => /[a-zà-ÿ]{4,}/i.test(r)) && !R.some((r) => /\d/.test(r))) return null;
  const tout = R.join("␟"), chaque = (x: RegExp) => R.every((r) => x.test(r)), un = (x: RegExp) => x.test(tout), s: string[] = [], tableur = un(/a2/), mets = (...l: string[]) => { for (const x of l) if (!s.includes(x)) s.push(x); };
  if (tableur) mets("=", "A", ...(un(/b2/) ? ["B"] : []), "*", "+"); else {
    // Les lettres : celles des points quand on écrit des longueurs, sinon l'inconnue.
    const points = un(/=/) && un(/[a-z]{2}\^2/) || un(/[a-z]{2}\/|\[[a-z]{2}/), l = [...new Set(R.filter((r) => !R.some((o) => o !== r && !/[a-z]/.test(o)) || points).join("").match(/[a-z]/g) ?? [])].sort(), temps = chaque(/\d[h:]\d/); if (temps) mets("h");
    else if (points) mets(...l.map((x) => x.toUpperCase())); else if (l.length) mets(...l.filter((x) => !(x === "x" && un(/\d\*\d/))));
    if (un(/\//)) mets("/"); if (un(/\^(?!2(?!\d))/)) mets("^"); else if (un(/\^2/) || (/actoris/.test(q.e) && /\^\{?2|<sup>2/.test(q.e)) || (!points && !temps && un(/[a-z]/) && l.includes("x") && !un(/\d\*\d/) && un(/[+-]/) && /éveloppe|implifi|éduire/.test(q.e))) mets(/actoris/.test(q.e) && !q.id.startsWith("5e") ? "( )²" : `${l.find((x) => tout.includes(`${x}^2`)) ?? "x"}²`);
    if (un(/\d\*\d/)) mets("×"); if (points && !un(/\[/) || chaque(/=/)) mets("="); if (!temps && l.length && un(/\d|[+-]/) && !un(/\[/) && !un(/\d\*\d/) && !un(/=/) || un(/\^2\+/)) mets("+");
    if (un(/\[/)) mets("[", "]", "(", ")"); else if (un(/\(/)) mets("(", ")"); if (un(/\d[;,] ?-?\d+[;,]/) || un(/;/)) mets(";"); if (un(/[<>]/)) mets("<", ">", "=");
  }
  return { chiffres: /\d/.test(tout.replace(/\^2/g, "")) || !un(/=/) && un(/[+-]/), signes: s };
}

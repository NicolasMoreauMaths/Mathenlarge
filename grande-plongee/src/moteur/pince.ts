// La pince : découpe une réponse en morceaux à attraper, et y mêle quelques morceaux pièges tirés de l'énoncé.
// Rien d'affiché ici. Un morceau est écrit comme au clavier (« 3x² », « ( ») ; ui/ecriture.ts le met en vraies mathématiques.
import type { Hasard } from "./hasard.ts";
import type { Brute } from "./questions.ts";

export interface Kit { bons: string[]; pieges: string[] }
const carre = (s: string): string => s.replace(/\^2(?!\d)/g, "²").replace(/\^3(?!\d)/g, "³"), OPPOSE: Record<string, string> = { "+": "-", "-": "+" };

export function morceler(q: Brute): Kit | null {
  if (q.qcm || q.modele || !q.rep?.length) return null; const reps = q.rep.map((r) => r.replace(/\s/g, "").replace(/\*|×/g, "x")), r0 = carre(reps[0]!);
  if (/facteurs premiers/i.test(q.e)) return produit(reps);
  if (/^([a-z]{2}\/[a-z]{2}=){2}[a-z]{2}\/[a-z]{2}$/.test(r0)) { const f = r0.toUpperCase().split("="), [a, b, c] = f.map((x) => x.split("/")) as [string[], string[], string[]]; return { bons: [f[0]!, "=", f[1]!, "=", f[2]!], pieges: [`${a[0]}/${b[1]}`, `${b[1]}/${b[0]}`, `${c[0]}/${a[1]}`] }; }
  if (/^[a-z]{2}²=[a-z]{2}²\+[a-z]{2}²$/.test(r0)) { const l = r0.toUpperCase().match(/[A-Z]{2}²|[=+]/g)!; return { bons: l, pieges: [l[0]!.slice(0, 2), l[2]!.slice(0, 2), "×"] }; }
  if (/^[[(][A-Z]{2}[\])]$/.test(r0)) { const p = r0.slice(1, 3), demi = r0[0] === "[" && r0[3] === ")"; return { bons: [r0[0]!, p, r0[3]!], pieges: demi ? ["(", "]", p[1]! + p[0]!] : r0[0] === "[" ? ["(", ")"] : ["[", "]"] }; }
  if (/^\([A-Z]{2}\)⊥\([A-Z]{2}\)$/.test(r0)) { const [a, b] = r0.match(/[A-Z]{2}/g)!; return { bons: [`(${a})`, "⊥", `(${b})`], pieges: [`[${a}]`, `[${b}]`, "="] }; }
  if (/^[\d.,]+(<[\d.,]+){2,}$/.test(r0)) return { bons: r0.replace(/\./g, ",").split(/(<)/), pieges: [">", "="] };
  const s = r0.match(/^(\d+)\+(\d+)\/(\d+)$/); if (s) { const [a, b, c] = s.slice(1).map(Number) as [number, number, number]; return { bons: [String(a), "+", `${b}/${c}`], pieges: [...new Set([String(a + 1), `${b + c}/${c}`, `${c}/${b}`, `${a * c + b}/${c}`])].filter((x) => x !== `${b}/${c}`) }; }
  if (/^\[[a-z]{2}\)$/.test(r0)) { const p = r0.slice(1, 3).toUpperCase(); return { bons: ["[", p, ")"], pieges: ["(", "]", p[1]! + p[0]!] }; }
  const m = r0.match(/^(\d+)x(\d+)$/); if (m && q.juge) { const a = Number(m[1]), b = Number(m[2]); return { bons: [m[1]!, "×", m[2]!], pieges: [...new Set([String(a + 1), String(b + 1), String(b - 1), "+"])].filter((x) => x !== m[1] && x !== m[2]) }; }
  return litteral(q, r0);
}
/** 36 = 2² × 3² : les nombres non premiers sont les pièges. */
function produit(reps: string[]): Kit | null {
  const l = reps.map((r) => carre(r).split("x")).filter((f) => f.length > 1 && f.every((x) => /^\d+[²³]?$/.test(x))).sort((a, b) => a.length - b.length)[0]; if (!l) return null;
  const v = (x: string) => parseInt(x, 10) ** (x.endsWith("²") ? 2 : x.endsWith("³") ? 3 : 1), n = l.map(v), base = l.map((x) => parseInt(x, 10)), p = new Set<string>();
  l.forEach((x, i) => { if (n[i] !== base[i]) { p.add(String(n[i])); if (!l.includes(String(base[i]))) p.add(String(base[i])); } }); for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) p.add(String(base[i]! * base[j]!));
  return { bons: l.flatMap((x, i) => (i ? ["×", x] : [x])), pieges: [...p].filter((x) => !l.includes(x)).slice(0, 4) };
}
function litteral(q: Brute, r: string): Kit | null {
  if (!/^[-+()\da-z²]+$/.test(r) || !/[xyabn]/.test(r) || /[a-z]{3,}|[c-mo-w]/.test(r)) return null;
  const deux = r.match(/^\((\d*[a-z])([-+])(\d+)\)\((\d*[a-z])([-+])(\d+)\)$/);
  if (deux && deux[1] === deux[4] && deux[3] === deux[6] && deux[2] !== deux[5]) { const [, m, , n] = deux, N = Number(n), k = parseInt(m!, 10) || 1, v = m!.slice(-1); return { bons: [`(${m}-${n})`, `(${m}+${n})`], pieges: [`(${m}-${n})`, N > 1 ? `(${m}+${N * N})` : `(${m}+2)`, k > 1 ? `(${k * k}${v}-${n})` : `(${m}-${2 * N})`] }; }
  const bons = r.match(/\)²|[()+-]|\d*[a-z]+²?|\d+/g)!; if (bons.join("") !== r || bons.length < 3 || bons.length > 8) return null;
  // Pièges : d'abord ce qui traîne dans l'énoncé, puis l'autre signe, puis le mauvais exposant.
  const lettres = [...new Set(r.match(/[a-z]/g))].join(""), e = q.e.replace(/<sup>2<\/sup>/g, "²").replace(/<[^>]*>/g, "").replace(/\^\{?2\}?/g, "²").replace(/\\[a-z]+/g, " ").replace(/\s+(?=[a-z]\b)/g, "");
  const vus = [...e.matchAll(new RegExp(`(?<![A-Za-zÀ-ÿ\\d,])(?:\\d*[${lettres}]²?|\\d+)(?![A-Za-zÀ-ÿ\\d,])`, "g"))].map((m) => m[0]!), p: string[] = [], mets = (x: string) => { if (!bons.includes(x) && !p.includes(x)) p.push(x); };
  for (const s of ["+", "-"]) if (!bons.includes(s) && bons.includes(OPPOSE[s]!)) mets(s);
  if (bons.includes(")²")) mets(")"); for (const x of [...new Set(vus)].slice(0, 3)) if (p.length < 3) mets(x);
  for (const x of bons) if (p.length < 3 && /[a-z]/.test(x)) mets(x.endsWith("²") ? x.slice(0, -1) : `${x}²`); for (const x of bons) if (p.length < 3 && /^\d+$/.test(x)) mets(String(Number(x) * 2));
  return { bons, pieges: p.slice(0, 4) };
}
/** Les morceaux mélangés, prêts à flotter autour du sous-marin. */
export function disperser(q: Brute, h: Hasard): string[] { const k = morceler(q)!; return h.melange([...k.bons, ...k.pieges]); }

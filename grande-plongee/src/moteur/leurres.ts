// Les réponses à attraper en jouant : les chiffres emportés par le courant, et les poissons qui portent chacun un nombre.
// Rien d'affiché ici. Les mauvaises valeurs viennent des erreurs habituelles : signe oublié, rang décalé, nombres de l'énoncé mal combinés.
import { estJuste } from "./correction.ts";
import { forme } from "./forme.ts";
import type { Hasard } from "./hasard.ts";
import type { Brute } from "./questions.ts";

/** En 6e, les nombres négatifs ne sont pas encore connus : aucun leurre n'en propose. */
const positif = (q: Brute): boolean => q.id.startsWith("6e");
const NOMBRE = /^-?\d+(?:[.,]\d+)?$/, ecrit = (v: number): string => String(Math.round(v * 1000) / 1000).replace(".", ","), net = (q: Brute): string | undefined => (q.qcm || forme(q) ? undefined : q.rep?.[0]?.replace(/\s|%$/g, "").replace(".", ","));
/** Les signes à attraper un par un pour écrire la réponse. */
export function chiffres(q: Brute): string[] | null { const r = net(q); return r && NOMBRE.test(r) && r.length >= 2 && r.length <= 5 && estJuste(q, r) ? [...r] : null; }
/** Ce que le courant emporte : les signes de la réponse et d'autres, sept en tout, sans dire lesquels servent. */
export function emportes(q: Brute, h: Hasard): string[] {
  const bons = new Set(chiffres(q)!), l = [...bons], autres = h.melange([..."0123456789"].filter((c) => !bons.has(c))); if (!bons.has("-") && h.vrai(.45) && !positif(q)) l.push("-"); if (!bons.has(",") && h.vrai(.35)) l.push(","); while (l.length < 7) l.push(autres.pop()!); return h.melange(l);
}
/** `n` valeurs dont une seule est juste, ou `null` si la réponse n'est pas un nombre ou une fraction. */
export function valeurs(q: Brute, h: Hasard, n = 8): string[] | null {
  const r = net(q); if (!r || !estJuste(q, r)) return null; const p: string[] = [], f = r.match(/^(-?\d+)\/(\d+)$/), val = (s: string): number => { const [a, b] = s.replace(",", ".").split("/"); return Number(a) / Number(b ?? 1); }, V = val(r), vus = new Set([V]);
  const met = (s: string) => { const v = val(s); if (!Number.isFinite(v) || /\/0$|\/1$|\/-/.test(s) || s.length > 7 || vus.has(v) || estJuste(q, s)) return; vus.add(v); p.push(s); };
  if (f) { const a = Number(f[1]), b = Number(f[2]); for (const s of h.melange([`${b}/${Math.abs(a)}`, `${a + 1}/${b}`, `${a}/${b + 1}`, ...(positif(q) ? [] : [`${-a}/${b}`]), `${a + b}/${b}`, `${a}/${b * 2}`, `${a}/${a + b}`, `${a + 2}/${b}`, `${a}/${b + 2}`, `${a - 1}/${b}`, `${a * 2}/${b + 1}`, `${a}/${b + 3}`, `${a + 2}/${b + 1}`, `${a + 1}/${b + 3}`, `${a}/${b + 4}`, `${a + 3}/${b + 2}`])) if (!Number.isInteger(val(s))) met(s); }
  else {
    if (!NOMBRE.test(r)) return null; const pas = r.includes(",") ? 10 ** -r.split(",")[1]!.length : 1, e = [...q.e.replace(/<[^>]*>/g, " ").replace(/\\d?frac\{([^}]*)\}\{([^}]*)\}/g, " $1 $2 ").matchAll(/(?<![\w^])[−-]?\d+(?:[.,]\d+)?/g)].map((m) => Number(m[0]!.replace("−", "-").replace(",", "."))).filter((x) => Math.abs(x) < 1e4), pieges: number[] = [-V, V * 10, V / 10, ...e.slice(0, 3)];
    if (e.length >= 2) pieges.push(e[0]! + e[1]!, e[0]! * e[1]!, e[0]! - e[1]!, e[1]! - e[0]!); const rang = [...r.replace("-", "")]; if (rang.length === 2 && !r.includes(",") && rang[1] !== "0") pieges.push(Number(rang.reverse().join("")) * Math.sign(V || 1));
    const signe = !positif(q) && (V < 0 || /relatif|signe|[−-]\s?\d/i.test(q.t + q.e)), grand = Math.max(10, Math.abs(V) * 10.5), bon = (v: number) => (signe || v >= 0) && Math.abs(v) <= grand && (V !== 0 || Math.abs(v) < 60) && ecrit(v).replace(/^-?\d+,?/, "").length <= Math.max(1, (r.split(",")[1] ?? "").length);
    for (const v of h.melange(pieges.filter(bon)).slice(0, n - 4)) met(ecrit(v)); for (const v of h.melange([1, -1, 2, -2, 10, -10, 5, -5, 3, -3, 4, 6, 7, 8, 9])) if (p.length < n - 1 && bon(V + v * pas)) met(ecrit(V + v * pas));
  }
  return p.length >= n - 1 ? h.melange([r, ...p.slice(0, n - 1)]) : null;
}

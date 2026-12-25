// La correction du jeu : celle de la page de révisions, sauf pour les produits de facteurs premiers, que l'on recalcule vraiment.
// Une question peut aussi avoir son juge, quand trop de réponses conviennent pour les écrire toutes.
// (Le correcteur d'origine refuse « 2² × 3 » tapé avec le signe ×, et accepte « 2 × 3 » pour 36.)
import { isCorrect } from "../contenu/correcteur.js";
import type { Brute } from "./questions.ts";
const premier = (n: number): boolean => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
/** Valeur d'un produit de facteurs premiers bien écrit, sinon `undefined`. */
export function valeurProduit(s: string): number | undefined {
  let v = 1; const l = s.replace(/^.*=/, "").replace(/[\s\u00a0\u202f]/g, "").replace(/²/g, "^2").replace(/³/g, "^3").split(/[x×*·.]/i); for (const f of l) { const m = f.match(/^(\d+)(?:\^(\d))?$/); if (!m || !premier(Number(m[1]))) return; v *= Number(m[1]) ** Number(m[2] ?? 1); } return v;
}
const fraction = (s: string): [number, number] | undefined => { const m = s.replace(/[\s\u00a0\u202f]/g, "").replace(/−/g, "-").match(/^(-?\d+)\/(\d+)$/); return m && Number(m[2]) ? [Number(m[1]), Number(m[2])] : undefined; };
export function estJuste(q: Brute, s: string): boolean {
  if (q.juge) return q.juge(s.trim());
  if (q.dec && /[/:]/.test(s)) return false; // on attend un nombre, pas le calcul recopié (7/2 pour 7 ÷ 2)
  if (/facteurs premiers/i.test(q.e) && q.rep?.length) { const but = valeurProduit(q.rep[0]!); if (but !== undefined) return valeurProduit(s) === but; }
  if (isCorrect(q, s)) return true; const f = q.egales ? fraction(s) : undefined;
  return !!f && !!q.rep?.some((r) => { const g = fraction(r); return g && f[0] * g[1] === g[0] * f[1]; });
}

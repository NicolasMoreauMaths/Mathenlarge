// Comment les nombres et les expressions s'écrivent : dans les énoncés (texte brut), puis à l'écran (mise en page).
import { arrondi, facteursPremiers, pgcd } from "./maths.ts";

/* ── Écriture dans les énoncés et les méthodes ── */

/** Nombre avec une virgule : 2.5 → « 2,5 » */
export function nb(x: number): string { return String(arrondi(x, 6)).replace(".", ","); }
/** Avec un vrai signe moins : −3 */
export function rel(x: number): string { return x < 0 ? "−" + nb(-x) : nb(x); }
/** Entre parenthèses s'il est négatif : (−3) */
export function par(x: number): string { return x < 0 ? "(−" + nb(-x) + ")" : nb(x); }
/** Ce qu'on ajoute à la fin d'une expression : « + 3 », « − 3 », ou rien pour 0 */
export function terme(x: number): string { return x > 0 ? " + " + nb(x) : x < 0 ? " − " + nb(-x) : ""; }
/** 3x − 2, x + 4… */
export function affine(a: number, b: number): string { return (a === 1 ? "x" : rel(a) + "x") + terme(b); }
/** Fraction irréductible : 6/8 → « 3/4 », 6/3 → « 2 » */
export function frac(n: number, d: number): string {
  const g = pgcd(n, d) || 1;
  n /= g; d /= g;
  if (d < 0) { n = -n; d = -d; }
  return d === 1 ? String(n) : n + "/" + d;
}
/** Nom d'un segment, dans l'ordre alphabétique : AB et jamais BA */
export function cote(u: string, v: string): string { return u < v ? u + v : v + u; }
/** Un angle, de sommet b, avec son chapeau */
export function angle(a: string, b: string, c: string): string { return `<span class="ang">${a < c ? a + b + c : c + b + a}</span>`; }
/** Une fraction de lettres, avec sa barre : AB/AM */
export function rapport(a: unknown, b: unknown): string { return `<span class="fr"><span>${a}</span><span class="frb">/</span><span>${b}</span></span>`; }
export function puissance(b: unknown, e: unknown): string { return `${b}<sup>${e}</sup>`; }

/* ── Mise en page à l'écran ── */

const horsBalises = (s: string, f: (texte: string) => string) => s.split(/(<[^>]*>)/).map((t, i) => (i % 2 ? t : f(t))).join("");

/** Signe moins, espaces des grands nombres, fractions avec une vraie barre (sans toucher aux balises) */
export function mettreEnPage(s: string): string {
  return horsBalises(s, (t) => t.replace(/-(?=\d)/g, "−")
    .replace(/\d+(?:,\d+)?/g, (n) => { const [e = "", d] = n.split(","); return (e.length > 3 ? e.replace(/\B(?=(\d{3})+$)/g, "\u202f") : e) + (d ? "," + d : ""); })
    .replace(/(\d+)\/(\d+)/g, (_, a, b) => rapport(a, b)).replace(/(\d+)\^(\d+)/g, (_, a, b) => puissance(a, b)));
}
/** Une ligne de méthode : la même mise en page, sans couper un calcul en fin de ligne */
export function mettreEnPageLigne(s: string): string {
  return horsBalises(mettreEnPage(s), (t) => t.replace(/ ([×÷+−]) (?=[\d(<]|$)/g, "\u00a0$1\u00a0"));
}
/** L'énoncé au tableau : un calcul ou une équation reste sur une seule ligne. Sans phrase autour, tout l'énoncé est insécable. */
export function mettreEnPageEnonce(s: string): string {
  const texte = horsBalises(mettreEnPage(s), (t) => t.replace(/ ([×÷+−=<>≤≥:]) (?!\p{Lu}\p{Ll}|\p{Ll}{2})/gu, "\u00a0$1\u00a0"));
  return /\p{L}{3}/u.test(s.replace(/<[^>]*>/g, "")) ? texte : `<span class="bloc">${texte}</span>`;
}
/** Un énoncé gardé dans une sauvegarde : on n'y laisse que les balises que le jeu écrit lui-même */
export function nettoyer(s: string): string {
  return s.replace(/<[^>]*>?/g, (b) => (/^<(?:sup|\/sup|span|\/span|span class="(?:ang|fr|frb)")>$/.test(b) ? b : ""));
}

/* ── Les réponses attendues ── */

export type Genre = "facto" | "pow" | "sci" | "fac" | "lit" | "frac" | "num";
/** Ce que l'élève doit écrire : un nombre, une fraction, une expression… */
export function genre(a: string): Genre {
  return a.startsWith("facto:") ? "facto" : a.startsWith("pow:") ? "pow" : /^-?\d+(\.\d+)?e-?\d+$/.test(a) ? "sci" : a.includes("(") ? "fac" : a.includes("x") ? "lit" : a.includes("/") ? "frac" : "num";
}
/** La réponse attendue, écrite comme au tableau ; « autre » : « {valeur} (ou {puissance}) » */
export function ecrireReponse(a: string, ouPuissance: (valeur: string, puissance: string) => string): string {
  switch (genre(a)) {
    case "facto": return facteursPremiers(+a.slice(6)).join(" × ");
    case "pow": { const [, b = "", e = ""] = a.split(":"); return ouPuissance(mettreEnPage(String((+b) ** (+e))), puissance(b, e)); }
    case "sci": { const [m = "", e = ""] = a.split("e"); return mettreEnPage(m.replace(".", ",")) + " × " + puissance(10, e.replace("-", "−")); }
    case "fac": case "lit": return a.replace(/([+-])/g, " $1 ").replace(/-/g, "−");
    default: return mettreEnPage(a.replace(".", ","));
  }
}

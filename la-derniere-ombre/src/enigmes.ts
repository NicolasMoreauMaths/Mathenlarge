// Les sept énigmes : tirages au sort et vérifications. Rien d'affiché ici, pour pouvoir tout tester.
export type Hasard = () => number;
export type Symbole = "lune" | "etoile" | "oeil" | "main" | "cle" | "bougie" | "crane";
export type Etape = "classe" | "couloir" | "local" | "hall" | "labo" | "cdi" | "retour" | "symboles" | "fuite";
export const ETAPES: readonly Etape[] = ["classe", "couloir", "local", "hall", "labo", "cdi", "retour", "symboles", "fuite"];

const entier = (h: Hasard, a: number, b: number) => a + Math.floor(h() * (b - a + 1));
const melanger = <T>(h: Hasard, t: readonly T[]): T[] => { const r = [...t]; for (let i = r.length - 1; i > 0; i--) { const j = entier(h, 0, i); [r[i], r[j]] = [r[j]!, r[i]!]; } return r; };
const chiffres = (n: number) => [Math.floor(n / 10), n % 10] as const;

/* ── 1. Le cadenas de la classe : chaque dessin cache un chiffre ; quatre molettes, donc un dessin revient deux fois ── */
export interface Cadenas { lune: number; etoile: number; oeil: number; ordre: Symbole[] }
export function tirerCadenas(h: Hasard): Cadenas { const [lune, etoile, oeil] = melanger(h, [2, 3, 4, 5, 6, 7, 8, 9]) as [number, number, number]; const s = ["lune", "etoile", "oeil"] as const; return { lune, etoile, oeil, ordre: melanger(h, [...s, s[entier(h, 0, 2)]!]) }; }
export const codeCadenas = (c: Cadenas) => c.ordre.map((s) => c[s as "lune" | "etoile" | "oeil"]);

/* ── 2. Le casier : trois papiers, un seul numéro possible ── */
export const CASIERS = Array.from({ length: 36 }, (_, i) => 12 + i);
export const premier = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
interface Regle { famille: string; texte: string; vrai: (n: number) => boolean }
const REGLES: Regle[] = [
  ...[3, 4, 5, 6, 7, 9].map((d): Regle => ({ famille: "divisible", texte: `Il est divisible par ${d}.`, vrai: (n) => n % d === 0 })),
  ...[3, 4, 5, 6, 7, 8, 9, 10, 11].map((s): Regle => ({ famille: "somme", texte: `Si on ajoute ses deux chiffres, on trouve ${s}.`, vrai: (n) => { const [d, u] = chiffres(n); return d + u === s; } })),
  { famille: "ordre", texte: "Son chiffre des dizaines est plus grand que son chiffre des unités.", vrai: (n) => { const [d, u] = chiffres(n); return d > u; } },
  { famille: "ordre", texte: "Son chiffre des unités est plus grand que son chiffre des dizaines.", vrai: (n) => { const [d, u] = chiffres(n); return u > d; } },
  { famille: "parite", texte: "C'est un nombre pair.", vrai: (n) => n % 2 === 0 }, { famille: "parite", texte: "C'est un nombre impair.", vrai: (n) => n % 2 === 1 },
  { famille: "taille", texte: "Il est plus grand que 30.", vrai: (n) => n > 30 }, { famille: "taille", texte: "Il est plus petit que 30.", vrai: (n) => n < 30 },
  { famille: "premier", texte: "C'est un nombre premier : on ne peut le diviser que par 1 et par lui-même.", vrai: premier },
];
export interface Casier { numero: number; indices: string[] }
export const restants = (indices: readonly string[]) => CASIERS.filter((n) => indices.every((t) => REGLES.find((r) => r.texte === t)?.vrai(n)));
export function tirerCasier(h: Hasard): Casier {
  for (;;) {
    const numero = CASIERS[entier(h, 0, CASIERS.length - 1)]!, vraies = melanger(h, REGLES.filter((r) => r.vrai(numero)));
    for (const a of vraies) for (const b of vraies) for (const c of vraies) {
      if (new Set([a.famille, b.famille, c.famille]).size < 3) continue; const t = [a.texte, b.texte, c.texte]; if (restants(t).length !== 1) continue;
      // Chaque papier est utile : sans lui, il reste au moins deux casiers.
      if (t.every((_, i) => restants(t.filter((__, j) => j !== i)).length > 1) && t.every((x) => restants([x]).length >= 4)) return { numero, indices: t };
    }
  }
}

/* ── 3. Les disjoncteurs : quatre interrupteurs, un total exact ── */
export interface Disjoncteurs { valeurs: number[]; cible: number }
export const LEVES = 4;
export function solutions(d: Disjoncteurs): number[][] { const r: number[][] = []; for (let m = 0; m < 1 << d.valeurs.length; m++) { const t = d.valeurs.filter((_, i) => m >> i & 1); if (t.length === LEVES && t.reduce((a, b) => a + b, 0) === d.cible) r.push(t); } return r; }
export function tirerDisjoncteurs(h: Hasard): Disjoncteurs {
  for (;;) {
    const valeurs = melanger(h, Array.from({ length: 17 }, (_, i) => i + 3)).slice(0, 8), choix = melanger(h, valeurs).slice(0, LEVES), d = { valeurs, cible: choix.reduce((a, b) => a + b, 0) }, tri = [...valeurs].sort((a, b) => b - a), pos = choix.map((x) => tri.indexOf(x)).sort((a, b) => a - b);
    if (d.cible % 10 && solutions(d).length === 1 && pos.join() !== "0,1,2,3" && pos.join() !== "4,5,6,7") return d;
  }
}

/* ── 4. L'horloge : la prochaine sonnerie (en minutes depuis minuit, la veille au soir comprise) ── */
export interface Horloge { debut: number; intervalle: number; maintenant: number; prochaine: number }
export function tirerHorloge(h: Hasard): Horloge {
  for (;;) {
    const debut = 21 * 60 + 5 * entier(h, 1, 17), intervalle = [35, 40, 45, 50, 55][entier(h, 0, 4)]!, n = entier(h, 3, 5), avant = debut + n * intervalle, maintenant = avant + entier(h, 6, intervalle - 8), prochaine = avant + intervalle;
    if (maintenant % 5 && maintenant > 24 * 60 + 35 && maintenant < 26 * 60 + 30 && prochaine % 60) return { debut, intervalle, maintenant, prochaine };
  }
}
export const heure = (m: number, sep = " h ") => `${Math.floor(m / 60) % 24}${sep}${String(m % 60).padStart(2, "0")}`;
/** Sur un cadran, on ne voit que douze heures. */
export const cadran = (m: number) => ((m % 720) + 720) % 720;

/* ── 5. Les bidons : obtenir une quantité sans graduation ── */
export interface Bidons { grand: number; petit: number; cible: number }
export const BIDONS: readonly Bidons[] = [{ grand: 5, petit: 3, cible: 4 }, { grand: 7, petit: 5, cible: 4 }, { grand: 7, petit: 3, cible: 5 }, { grand: 8, petit: 5, cible: 6 }];
export type Geste = "remplirG" | "remplirP" | "viderG" | "viderP" | "GversP" | "PversG";
export function geste(b: Bidons, [g, p]: readonly [number, number], a: Geste): [number, number] {
  if (a === "remplirG") return [b.grand, p]; if (a === "remplirP") return [g, b.petit]; if (a === "viderG") return [0, p]; if (a === "viderP") return [g, 0];
  if (a === "GversP") { const q = Math.min(g, b.petit - p); return [g - q, p + q]; } const q = Math.min(p, b.grand - g); return [g + q, p - q];
}
/** Nombre minimal de gestes pour avoir la quantité voulue dans le grand bidon. */
export function minimum(b: Bidons): number {
  const vus = new Set(["0,0"]); let f: [number, number][] = [[0, 0]];
  for (let n = 0; f.length; n++) { if (f.some(([g]) => g === b.cible)) return n; const s: [number, number][] = []; for (const e of f) for (const a of ["remplirG", "remplirP", "viderG", "viderP", "GversP", "PversG"] as const) { const x = geste(b, e, a), k = x.join(); if (!vus.has(k)) { vus.add(k); s.push(x); } } f = s; }
  return Infinity;
}

/* ── 6. Le message du mur : chaque lettre a avancé dans l'alphabet ── */
export const MESSAGE = "NE TE RETOURNE PAS";
export interface Message { rangs: number[]; inscrits: number; absents: number }
export function tirerMessage(h: Hasard): Message { const rangs = [entier(h, 6, 7), entier(h, 5, 7), entier(h, 5, 6)], absents = entier(h, 3, 8); return { rangs, absents, inscrits: rangs.reduce((a, b) => a + b, 0) + absents }; }
export const decaler = (t: string, n: number) => t.replace(/[A-Z]/g, (l) => String.fromCharCode(65 + (((l.charCodeAt(0) - 65 + n) % 26) + 26) % 26));

/* ── 7. Le code de sortie : quatre dessins, quatre calculs ── */
export type Dessin = "main" | "cle" | "bougie" | "crane";
export type Morceau = Symbole | "+" | "−" | "×" | "=" | number;
export interface Sortie { main: number; cle: number; bougie: number; crane: number; ordre: Dessin[]; calculs: Record<Dessin, Morceau[]> }
export function tirerSortie(h: Hasard): Sortie {
  for (;;) {
    const [main, cle, bougie, crane] = melanger(h, [2, 3, 4, 5, 6, 7, 8, 9]) as [number, number, number, number]; if (cle === bougie * 2 || crane * bougie > 72) continue;
    const difference: Morceau[] = bougie > cle ? ["bougie", "−", "cle", "=", bougie - cle] : ["cle", "−", "bougie", "=", cle - bougie];
    return { main, cle, bougie, crane, ordre: melanger(h, ["main", "cle", "bougie", "crane"] as const), calculs: { main: ["main", "+", "main", "=", main * 2], cle: ["cle", "+", "main", "=", cle + main], bougie: difference, crane: ["crane", "×", "bougie", "=", crane * bougie] } };
  }
}
export const codeSortie = (s: Sortie) => s.ordre.map((d) => s[d]);

export interface Tirage { cadenas: Cadenas; casier: Casier; disj: Disjoncteurs; horloge: Horloge; bidons: Bidons; message: Message; sortie: Sortie }
export const tirer = (h: Hasard = Math.random): Tirage => ({ cadenas: tirerCadenas(h), casier: tirerCasier(h), disj: tirerDisjoncteurs(h), horloge: tirerHorloge(h), bidons: BIDONS[entier(h, 0, BIDONS.length - 1)]!, message: tirerMessage(h), sortie: tirerSortie(h) });
/** Une partie gardée abîmée est refusée. */
export function tirageValide(t: unknown): t is Tirage {
  try { const x = t as Tirage; return x.cadenas.ordre.length === 4 && codeCadenas(x.cadenas).every((c) => c >= 0 && c <= 9) && restants(x.casier.indices).join() === String(x.casier.numero) && solutions(x.disj).length === 1 && x.horloge.prochaine > x.horloge.maintenant && minimum(x.bidons) < 12 && x.message.rangs.length === 3 && codeSortie(x.sortie).every((c) => c >= 0 && c <= 9) && Object.values(x.sortie.calculs).every((c) => c.length === 5); } catch { return false; }
}

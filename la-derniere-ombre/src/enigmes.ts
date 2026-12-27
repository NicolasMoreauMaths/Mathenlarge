// Les sept énigmes de La dernière ombre : tirages au sort et vérifications. Rien d'affiché ici, pour pouvoir tout tester.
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

/* ── 3. Le groupe de secours : choisir ce que l'on allume sans dépasser la puissance qu'il donne ──
   Il faut éclairer le couloir et le hall (un seul éclairage suffit par endroit), ouvrir la grande porte et faire marcher l'horloge. */
export interface Eclairage { nom: string; n: number; w: number }
export interface Disjoncteurs { couloir: Eclairage[]; hall: Eclairage[]; porte: number; horloge: number; max: number }
export const puissance = (e: Eclairage) => e.n * e.w;
/** Ce que demande chaque interrupteur, dans l'ordre du tableau : trois éclairages du couloir, la porte, trois éclairages du hall, l'horloge. */
export const demandes = (d: Disjoncteurs) => [...d.couloir.map(puissance), d.porte, ...d.hall.map(puissance), d.horloge];
export const demande = (d: Disjoncteurs, leves: readonly boolean[]) => demandes(d).reduce((s, x, i) => s + (leves[i] ? x : 0), 0);
/** Ce qui manque encore pour avancer. */
export type Besoin = "couloir" | "porte" | "hall" | "horloge";
export const manques = (l: readonly boolean[]): Besoin[] => { const r: Besoin[] = []; if (!l[0] && !l[1] && !l[2]) r.push("couloir"); if (!l[3]) r.push("porte"); if (!l[4] && !l[5] && !l[6]) r.push("hall"); if (!l[7]) r.push("horloge"); return r; };
/** Les façons de tout alimenter sans faire sauter le groupe. */
export function solutions(d: Disjoncteurs): number[][] { const r: number[][] = []; for (let m = 0; m < 256; m++) { const l = Array.from({ length: 8 }, (_, i) => !!(m >> i & 1)); if (!manques(l).length && demande(d, l) <= d.max) r.push(l.flatMap((x, i) => (x ? [i] : []))); } return r; }
export function tirerDisjoncteurs(h: Hasard): Disjoncteurs {
  const W = [25, 30, 40, 50, 60, 75, 80] as const, zone = (): Eclairage[] => { const w = melanger(h, W).slice(0, 3); return ["Néons", "Spots", "Lampes"].map((nom, i) => ({ nom, n: entier(h, 4, 16), w: w[i]! })); };
  for (;;) {
    const d: Disjoncteurs = { couloir: zone(), hall: zone(), porte: 50 * entier(h, 13, 19), horloge: 10 * entier(h, 4, 9), max: 0 }, tri = (z: Eclairage[]) => [...z].sort((a, b) => puissance(a) - puissance(b)), c = tri(d.couloir), g = tri(d.hall);
    if ([...c, ...g].some((e) => puissance(e) < 250 || puissance(e) > 900) || new Set([...c, ...g].map(puissance)).size < 6) continue;
    // Ni « la plus petite ampoule », ni « le moins d'ampoules » ne suffit : il faut faire le calcul.
    if (c[0]!.w === Math.min(...c.map((e) => e.w)) || g[0]!.n === Math.min(...g.map((e) => e.n))) continue;
    const total = puissance(c[0]!) + puissance(g[0]!) + d.porte + d.horloge; d.max = Math.ceil(total / 50) * 50; if (d.max < total + 5) d.max += 50;
    if (Math.min(puissance(c[1]!) - puissance(c[0]!), puissance(g[1]!) - puissance(g[0]!)) >= d.max - total + 20 && solutions(d).length === 1) return d;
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

/* ── 5. La colonne d'eau : combien de litres pour que la lampe, qui flotte, arrive au bord ? ──
   La hauteur part d'un niveau qui n'est pas zéro, puis monte d'autant de centimètres à chaque litre. */
export interface Pompe { parLitre: number; fond: number; bord: number; litres: number; essais: [number, number] }
export const LITRES_MAX = 30;
export const hauteur = (p: Pompe, litres: number) => p.fond + p.parLitre * litres;
export function tirerPompe(h: Hasard): Pompe {
  for (;;) {
    const parLitre = entier(h, 3, 5), fond = 2 * entier(h, 4, 9), litres = entier(h, 13, 22), x = entier(h, 3, 5), essais: [number, number] = [x, x + entier(h, 4, 6)], p = { parLitre, fond, litres, essais, bord: fond + parLitre * litres };
    if (p.bord < 70 || p.bord > 100 || litres === 2 * essais[0] || litres === 2 * essais[1] || litres === essais[0] + essais[1]) continue;
    if (pieges(p).every((f) => Math.abs(f.litres - litres) > .6)) return p;
  }
}
/** Les erreurs que l'on fait souvent, pour pouvoir dire pourquoi c'en est une. */
export type NomPiege = "proportion" | "depart";
export const pieges = (p: Pompe): { nom: NomPiege; litres: number }[] => [...p.essais.map((x) => ({ nom: "proportion" as const, litres: p.bord * x / hauteur(p, x) })), { nom: "depart", litres: p.bord / p.parLitre }];
export const piege = (p: Pompe, litres: number) => pieges(p).find((f) => Math.abs(f.litres - litres) < 1)?.nom ?? null;

/* ── 6. Le message du mur : chaque lettre est devenue un nombre ── rang × fois + absents */
export const MESSAGE = "NE TE RETOURNE PAS";
export interface Message { rangs: number[]; inscrits: number; absents: number; fois: number }
export function tirerMessage(h: Hasard): Message { const rangs = [entier(h, 6, 7), entier(h, 5, 7), entier(h, 5, 6)], fois = entier(h, 3, 5); let absents = entier(h, 4, 8); while (absents === fois) absents = entier(h, 4, 8); return { rangs, absents, fois, inscrits: rangs.reduce((a, b) => a + b, 0) + absents }; }
export const rang = (l: string) => l.charCodeAt(0) - 64;
export const lettre = (r: number) => String.fromCharCode(64 + r);
export const coder = (m: Message, l: string) => rang(l) * m.fois + m.absents;
/** Les nombres écrits sur le mur, mot par mot. */
export const nombres = (m: Message) => MESSAGE.split(" ").map((x) => [...x].map((l) => coder(m, l)));
/** Pourquoi cette lettre est fausse, quand l'erreur est connue. */
export type FauteLettre = "oubli" | "ordre" | "aller" | "compte" | null;
export function faute(m: Message, n: number, r: number): FauteLettre { if (Math.abs(r - n / m.fois) < .9) return "oubli"; if (Math.abs(r - (n / m.fois - m.absents)) < .9) return "ordre"; if (r === (n * m.fois + m.absents - 1) % 26 + 1) return "aller"; const k = n - r * m.fois; return k >= 0 && k <= 12 ? "compte" : null; }

/* ── 7. Le code de sortie : quatre dessins, un calcul différent dans chaque pièce ── */
export type Dessin = "main" | "cle" | "bougie" | "crane";
/** Un morceau de calcul : un dessin, un signe, un nombre, des mots, ou quelque chose écrit en exposant. */
export type Morceau = Symbole | "+" | "−" | "×" | "=" | number | { mot: string } | { exp: Symbole | number };
export interface Sortie { main: number; cle: number; bougie: number; crane: number; ordre: Dessin[]; /** Une ou deux lignes par dessin. */ calculs: Record<Dessin, Morceau[][]> }
export const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : a);
export function tirerSortie(h: Hasard): Sortie {
  for (;;) {
    const base = entier(h, 2, 3), bougie = base === 2 ? entier(h, 4, 9) : entier(h, 3, 5), crane = entier(h, 4, 9), cle = entier(h, 4, 9), main = entier(h, 2, 9); if (new Set([main, cle, bougie, crane]).size < 4) continue;
    const a = entier(h, 4, 7), c = entier(h, 2, a - 2), b = entier(h, 2, 12), d = (a - c) * main + b, p = entier(h, 2, 7), q = entier(h, p + 1, 9), k = entier(h, 6, 19), plus = h() < .5; if (pgcd(p, q) > 1 || crane * q > 90 || !plus && cle * cle - k < 2 || b === d) continue;
    return { main, cle, bougie, crane, ordre: melanger(h, ["main", "cle", "bougie", "crane"] as const), calculs: {
      main: [[a, "×", "main", "+", b], ["=", c, "×", "main", "+", d]], cle: [["cle", { exp: 2 }, plus ? "+" : "−", k, "=", cle * cle + (plus ? k : -k)]], bougie: [[base, { exp: "bougie" }, "=", base ** bougie]],
      crane: [["crane", "=", { mot: "le plus grand nombre" }], [{ mot: "qui divise" }, crane * p, { mot: "et" }, crane * q]],
    } };
  }
}
export const codeSortie = (s: Sortie) => s.ordre.map((d) => s[d]);

export interface Tirage { cadenas: Cadenas; casier: Casier; disj: Disjoncteurs; horloge: Horloge; pompe: Pompe; message: Message; sortie: Sortie }
export const tirer = (h: Hasard = Math.random): Tirage => ({ cadenas: tirerCadenas(h), casier: tirerCasier(h), disj: tirerDisjoncteurs(h), horloge: tirerHorloge(h), pompe: tirerPompe(h), message: tirerMessage(h), sortie: tirerSortie(h) });
/** Chaque énigme d'une partie gardée se vérifie à part. */
const VALIDES: { [K in keyof Tirage]: (x: Tirage[K]) => boolean } = {
  cadenas: (x) => x.ordre.length === 4 && codeCadenas(x).every((c) => c >= 0 && c <= 9), casier: (x) => restants(x.indices).join() === String(x.numero), disj: (x) => x.couloir.length === 3 && x.hall.length === 3 && solutions(x).length === 1, horloge: (x) => x.prochaine > x.maintenant && x.intervalle > 0,
  pompe: (x) => x.essais.length === 2 && x.litres > 0 && hauteur(x, x.litres) === x.bord, message: (x) => x.rangs.length === 3 && x.fois > 1 && x.absents > 0, sortie: (x) => codeSortie(x).length === 4 && codeSortie(x).every((c) => c >= 0 && c <= 9) && Object.values(x.calculs).every((l) => l.length > 0 && l.every(Array.isArray)),
};
const valide = <K extends keyof Tirage>(x: Tirage, k: K): boolean => { try { return VALIDES[k](x[k]); } catch { return false; } };
/** Une partie gardée abîmée est refusée. */
export const tirageValide = (t: unknown): t is Tirage => !!t && typeof t === "object" && (Object.keys(VALIDES) as (keyof Tirage)[]).every((k) => valide(t as Tirage, k));
/** Une partie commencée avant le changement d'une énigme garde tout le reste : seules les énigmes remplacées sont tirées à nouveau. Une partie illisible donne null. */
export function rajeunir(t: unknown, h: Hasard = Math.random): Tirage | null {
  if (!t || typeof t !== "object") return null; const x = t as Tirage; if (!valide(x, "cadenas") || !valide(x, "casier") || !valide(x, "horloge")) return null; const neuf = tirer(h), r = { ...neuf, cadenas: x.cadenas, casier: x.casier, horloge: x.horloge };
  if (valide(x, "disj")) r.disj = x.disj; if (valide(x, "pompe")) r.pompe = x.pompe; if (valide(x, "sortie")) r.sortie = x.sortie; if (valide(x, "message")) r.message = x.message; return r;
}

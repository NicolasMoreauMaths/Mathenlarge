// « Heure de colle » : les énigmes, leurs tirages au sort et leurs vérifications. Rien d'affiché ici, pour pouvoir tout tester.
import type { Hasard } from "../enigmes.ts";
export type Etape = "billet" | "punition" | "cache1" | "trousses" | "cache2" | "sac" | "profs" | "notice" | "cache3" | "duel" | "compter" | "mots" | "dessin" | "fin";
export const ETAPES: readonly Etape[] = ["billet", "punition", "cache1", "trousses", "cache2", "sac", "profs", "notice", "cache3", "duel", "compter", "mots", "dessin", "fin"];

const entier = (h: Hasard, a: number, b: number) => a + Math.floor(h() * (b - a + 1));
export const melanger = <T>(h: Hasard, t: readonly T[]): T[] => { const r = [...t]; for (let i = r.length - 1; i > 0; i--) { const j = entier(h, 0, i); [r[i], r[j]] = [r[j]!, r[i]!]; } return r; };
const parmi = <T>(h: Hasard, t: readonly T[]): T => t[entier(h, 0, t.length - 1)]!;

/* ── 1. La punition : la somme de tous les nombres de 1 à n. n est pair, et la somme a trois chiffres ── */
export const FINS = [16, 18, 20] as const;
export const somme = (n: number) => n * (n + 1) / 2;
export const chiffres = (n: number) => [...String(somme(n))].map(Number);

/* ── 2, 4 et 7. Les cachettes. Il écrit quatre nombres ; à l'élève de trouver la règle, et de compter ses prochains coups de craie ── */
export type NomCache = 1 | 2 | 3;
export type Suite = { g: "double"; a: number; seuil: number } | { g: "moins"; a: number; pas: number; seuil: 0 } | { g: "grandit"; a: number; seuil: number };
/** Le nombre numéro i (0 : le premier). */
export function nombre(s: Suite, i: number): number { return s.g === "double" ? s.a * 2 ** i : s.g === "moins" ? s.a - s.pas * i : s.a + s.a * i * (i + 1) / 2; }
export const debut = (s: Suite) => [0, 1, 2, 3].map((i) => nombre(s, i));
const fini = (s: Suite, x: number) => (s.g === "moins" ? x <= s.seuil : x >= s.seuil);
/** Au combien de nouveaux coups de craie arrive-t-il ? */
export function arrivee(s: Suite): number { let n = 1; while (!fini(s, nombre(s, 3 + n)) && n < 40) n++; return n; }
/** Ce que l'on trouverait en répétant seulement le dernier écart, ou en doublant le dernier nombre : les erreurs attendues. */
export function piege(s: Suite): number | null {
  if (s.g === "moins") return null; const d = debut(s); let x = d[3]!, n = 0; while (x < s.seuil && n < 40) { x = s.g === "double" ? x + d[3]! - d[2]! : x * 2; n++; } return n;
}
/** Cinq cachettes par partie de cache-cache, et les coups de craie qu'il faut pour s'y installer. Quatre sont ouvertes à la fois. */
export const COUTS: Record<NomCache, readonly number[]> = { 1: [1, 2, 4, 5, 3], 2: [1, 2, 3, 5, 4], 3: [1, 2, 4, 6, 3] };
export interface Cache { suite: Suite; /** La cachette fermée : barrée, ou pas encore ouverte. */ fermee: number }
export const ouvertes = (n: NomCache, c: Cache) => COUTS[n].map((_, i) => i).filter((i) => i !== c.fermee);
/** La plus éloignée de celles que l'on peut atteindre avant qu'il arrive. */
export function bonne(n: NomCache, c: Cache): number { const N = arrivee(c.suite); return ouvertes(n, c).filter((i) => COUTS[n][i]! < N).sort((a, b) => COUTS[n][b]! - COUTS[n][a]!)[0] ?? -1; }
export type Issue = "sauf" | "pres" | "loin";
export const issue = (n: NomCache, c: Cache, i: number): Issue => (i === bonne(n, c) ? "sauf" : COUTS[n][i]! >= arrivee(c.suite) ? "loin" : "pres");

const SEUILS = [50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200];
/** Toutes les suites possibles pour une partie de cache-cache. */
export function suites(n: NomCache): Suite[] {
  if (n === 1) return [1, 2, 3, 4, 5].flatMap((a) => SEUILS.map((seuil): Suite => ({ g: "double", a, seuil })));
  if (n === 2) return [6, 7, 8, 9, 11, 12].flatMap((pas) => Array.from({ length: 60 }, (_, i) => 30 + i).filter((a) => (a - 3 * pas) % pas).map((a): Suite => ({ g: "moins", a, pas, seuil: 0 })));
  return [2, 3, 4, 5].flatMap((a) => SEUILS.map((seuil): Suite => ({ g: "grandit", a, seuil })));
}
const claire = (s: Suite) => { const d = debut(s); return s.g === "moins" ? d[3]! > 0 : d[3]! < s.seuil && nombre(s, 3 + arrivee(s)) < 500; };
/** Même avec une règle fausse, l'élève n'a pas trop de nombres à écrire dans son carnet. */
const court = (s: Suite, n: number) => (piege(s) ?? 0) <= n;
/** La première fois, on tombe toujours dans la même forme de piège que dans le scénario. a : le premier nombre de la première cachette, repris à la troisième. */
export function tirerCache(h: Hasard, n: NomCache, a = 3): Cache {
  const N = n === 1 ? 3 : n === 2 ? 4 : 5, l = suites(n).filter((s) => claire(s) && arrivee(s) === N && (n === 1 || n === 2 || s.a === a) && (n !== 1 || s.a > 1) && court(s, 8));
  return { suite: parmi(h, l), fermee: 4 };
}
/** Il t'a vu : la cachette est barrée, une autre s'ouvre, et les nombres changent. La bonne cachette change aussi. */
export function autreCache(h: Hasard, n: NomCache, avant: Cache, barree: number): Cache {
  const juste = bonne(n, avant), l = suites(n).filter((s) => { if (!claire(s) || JSON.stringify(s) === JSON.stringify(avant.suite)) return false; const N = arrivee(s), c = { suite: s, fermee: barree }; if (N < 3 || N > 6) return false; const b = bonne(n, c); return b >= 0 && b !== juste && ouvertes(n, c).some((i) => COUTS[n][i]! >= N); }), brefs = l.filter((s) => court(s, 10));
  return { suite: parmi(h, brefs.length ? brefs : l), fermee: barree };
}

/* ── Ce que l'élève écrit dans son carnet : les nombres suivants, jusqu'à ce qu'il arrive ── */
export const arrive = (s: Suite, x: number | undefined) => x !== undefined && fini(s, x);
/** Le premier de ses nombres que l'élève n'avait pas prévu, ou −1 si tout est juste. */
export const premierFaux = (s: Suite, mes: readonly number[]) => { const n = arrivee(s); for (let i = 0; i < n; i++) if (mes[i] !== nombre(s, 4 + i)) return i; return -1; };

/* ── « 1, 2, 3, soleil » : il compte à voix haute, et il se retourne sur les nombres premiers ── */
export const premier = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
/** Il compte de deux en deux, à partir du nombre impair qui suit celui-ci : jamais premier, et l'on croise de faux amis (9, 21, 39, 51…). S'il comptait un par un, il suffirait d'avancer sur les nombres pairs. */
export const DEPARTS_SOLEIL = [8, 14, 20, 24, 32, 48] as const;
export const premierSoleil = (t: { soleil: number }) => t.soleil + 1; export const suivantSoleil = (n: number, t: { soleil: number }) => (n >= 97 ? premierSoleil(t) : n + 2);
export const departSoleil = (h: Hasard) => parmi(h, DEPARTS_SOLEIL);

/* ── 3. Les neuf trousses : une seule est plus lourde, deux pesées ── */
export type Pesee = -1 | 0 | 1; // -1 : le plateau gauche descend ; 1 : le droit
export const peser = (lourde: number, g: readonly number[], d: readonly number[]): Pesee => (g.length !== d.length ? (g.length > d.length ? -1 : 1) : g.includes(lourde) ? -1 : d.includes(lourde) ? 1 : 0);
/** Les trousses encore possibles après une suite de pesées. */
export const restent = (l: readonly { g: readonly number[]; d: readonly number[]; r: Pesee }[]) => Array.from({ length: 9 }, (_, i) => i).filter((i) => l.every((p) => peser(i, p.g, p.d) === p.r));

/* ── 5. Le sac dans le noir : combien de jetons pour être certain d'avoir une paire ? ── */
export const COULEURS_J = ["rouge", "bleu", "jaune", "vert", "violet"] as const; export type Couleur = (typeof COULEURS_J)[number];
export interface Sac { jetons: { c: Couleur; n: number }[] }
export const assez = (s: Sac) => s.jetons.length + 1;
const sacDe = (h: Hasard, nb: number): Sac => { const n = melanger(h, [5, 6, 7, 8, 9]).slice(0, nb).sort((a, b) => b - a); return { jetons: COULEURS_J.slice(0, nb).map((c, i) => ({ c, n: n[i]! })) }; };
/** Après une erreur, il remplit le sac autrement, avec un autre nombre de couleurs : essayer 2, puis 3, puis 4 ne mène à rien. */
export const autreSac = (h: Hasard, avant: Sac): Sac => sacDe(h, parmi(h, [3, 4, 5].filter((n) => n !== avant.jetons.length)));
/** Ce qui sort du sac : si l'on n'en prend pas assez, on n'a justement pas de chance. */
export function piocher(h: Hasard, s: Sac, n: number): Couleur[] { const c = melanger(h, s.jetons.map((j) => j.c)); return Array.from({ length: n }, (_, i) => c[i % c.length]!); }

/* ── 6. Le nombre secret : il n'en a choisi aucun. Il répond ce qui laisse le plus de possibilités, sans jamais se contredire ── */
export const ESSAIS = 7, MAXI = 100;
export type Reponse = "grand" | "petit" | "juste";
export function repondre(essais: readonly number[]): { r: Reponse[]; bas: number; haut: number } {
  let bas = 1, haut = MAXI; const r: Reponse[] = [];
  for (const x of essais) { if (x < bas) { r.push("grand"); continue; } if (x > haut) { r.push("petit"); continue; } if (bas === haut) { r.push("juste"); continue; } if (haut - x >= x - bas) { r.push("grand"); bas = x + 1; } else { r.push("petit"); haut = x - 1; } } return { r, bas, haut };
}

/** Après sept essais : combien de nombres restaient possibles, et l'essai qui en a éliminé le moins. */
export function bilanEssais(l: readonly number[]): { bas: number; haut: number; pire: number; elimines: number } { const { bas, haut } = repondre(l); let pire = l[0]!, elimines = 1e9; l.forEach((x, i) => { const a = repondre(l.slice(0, i)), b = repondre(l.slice(0, i + 1)), k = a.haut - a.bas - b.haut + b.bas; if (k < elimines) { elimines = k; pire = x; } }); return { bas, haut, pire, elimines }; }

/* ── 8. Le duel des craies : on en prend 1, 2 ou 3, la dernière gagne. Trois manches : avec peu de craies, on voit ce qui fait gagner ── */
export const CRAIES = 21, MANCHES = [6, 11, CRAIES] as const;
/** Son coup : parfait dès qu'il le peut. Sinon il gagne du temps. */
export const coup = (h: Hasard, reste: number) => (reste % 4 ? reste % 4 : Math.min(reste, entier(h, 1, 3)));

/* ── 9. À toi de compter : tomber pile sur 100 au quatrième coup, donc départ + 4 × pas = 100 ── */
export const CENT = 100, COUPS = 4, DEPARTS_COMPTE = [8, 12, 16, 20, 24, 28, 32] as const;
export interface Compte { depart: number }
/** Une partie commencée avant le 27/12/2026 peut partir de 3, 5, 6 ou 7 : on prend le multiple de 4 le plus proche. */
export const departCompte = (c: Compte) => Math.max(4, Math.round(c.depart / 4) * 4);
export const compteDe = (c: Compte, k: number) => Array.from({ length: COUPS + 1 }, (_, i) => departCompte(c) + i * k);
export const reussit = (c: Compte, k: number) => k > 0 && compteDe(c, k).at(-1) === CENT;
export const solutions = (c: Compte) => Array.from({ length: 99 }, (_, i) => i + 1).filter((k) => reussit(c, k));

/* ── 9 bis. Trois mots, dont un seul est faux ── */
export const LIEUX = ["classe", "cantine", "gymnase", "profs", "cdi"] as const; export type NomLieu = (typeof LIEUX)[number];
export type Mot = { g: "ou" | "ni"; a: NomLieu; b: NomLieu } | { g: "pas" | "est"; a: NomLieu };
export const vrai = (m: Mot, l: NomLieu) => (m.g === "ou" ? l === m.a || l === m.b : m.g === "ni" ? l !== m.a && l !== m.b : m.g === "pas" ? l !== m.a : l === m.a);
export const faux = (m: readonly Mot[], l: NomLieu) => m.filter((x) => !vrai(x, l)).length;
/** Il est toujours en B12 : c'est le seul lieu avec exactement un mot faux. Et un lieu va avec les trois mots : c'est le piège. */
export const motsBons = (m: readonly Mot[]) => m.length === 3 && LIEUX.every((l) => (faux(m, l) === 1) === (l === "classe")) && LIEUX.some((l) => faux(m, l) === 0);
const MOTS: Mot[] = [...LIEUX.flatMap((a, i) => LIEUX.slice(i + 1).flatMap((b): Mot[] => [{ g: "ou", a, b }, { g: "ni", a, b }]))];
const memes = (a: Mot, b: Mot) => "b" in a && "b" in b && [a.a, a.b].sort().join() === [b.a, b.b].sort().join();
export const TRIOS: readonly Mot[][] = (() => { const r: Mot[][] = []; for (let i = 0; i < MOTS.length; i++) for (let j = i + 1; j < MOTS.length; j++) for (let k = j + 1; k < MOTS.length; k++) { const t = [MOTS[i]!, MOTS[j]!, MOTS[k]!]; if (motsBons(t) && t.some((m) => m.g === "ni") && t.some((m) => m.g === "ou") && !memes(t[0]!, t[1]!) && !memes(t[0]!, t[2]!) && !memes(t[1]!, t[2]!)) r.push(t); } return r; })();

/* ── Tout tirer, et vérifier une partie gardée ── */
export interface Tirage { fin: number; caches: Record<NomCache, Cache>; lourde: number; sac: Sac; compte: Compte; mots: Mot[]; soleil: number }
export function tirer(h: Hasard = Math.random): Tirage {
  const c1 = tirerCache(h, 1);
  return { fin: parmi(h, FINS), caches: { 1: c1, 2: tirerCache(h, 2), 3: tirerCache(h, 3, c1.suite.a) }, lourde: entier(h, 0, 8), sac: sacDe(h, entier(h, 4, 5)), compte: { depart: parmi(h, DEPARTS_COMPTE) }, mots: melanger(h, parmi(h, TRIOS)), soleil: departSoleil(h) };
}
export function tirageValide(x: unknown): x is Tirage {
  try {
    const t = x as Tirage; const cache = (n: NomCache) => { const c = t.caches[n]; return suites(n).some((s) => JSON.stringify(s) === JSON.stringify(c.suite)) && c.fermee >= 0 && c.fermee < 5 && bonne(n, c) >= 0; };
    return (FINS as readonly number[]).includes(t.fin) && cache(1) && cache(2) && cache(3) && Number.isInteger(t.lourde) && t.lourde >= 0 && t.lourde < 9 && t.sac.jetons.length >= 3 && t.sac.jetons.length <= 5 && t.sac.jetons.every((j) => COULEURS_J.includes(j.c) && j.n >= 2) && solutions(t.compte).length === 1 && motsBons(t.mots) && (DEPARTS_SOLEIL as readonly number[]).includes(t.soleil);
  } catch { return false; }
}

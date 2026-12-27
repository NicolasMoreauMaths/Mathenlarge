// « La chaise vide » : les six énigmes, leurs tirages au sort et leurs vérifications. Rien d'affiché ici, pour pouvoir tout tester.
import type { Hasard } from "../enigmes.ts";
export type Etape = "classe" | "chaise" | "couloir" | "casier" | "cantine" | "plateau" | "gymnase" | "panier" | "cdi" | "epaule" | "micro" | "marche" | "message" | "matin";
export const ETAPES: readonly Etape[] = ["classe", "chaise", "couloir", "casier", "cantine", "plateau", "gymnase", "panier", "cdi", "epaule", "micro", "marche", "message", "matin"];
/** Les cinq gestes : chacun rend des couleurs au collège. Combien sont faits, à cette étape ? */
const GESTES: readonly Etape[] = ["chaise", "couloir", "plateau", "panier", "epaule"];
export const gestesFaits = (e: Etape) => GESTES.filter((g) => ETAPES.indexOf(e) > ETAPES.indexOf(g)).length;

const entier = (h: Hasard, a: number, b: number) => a + Math.floor(h() * (b - a + 1));
const melanger = <T>(h: Hasard, t: readonly T[]): T[] => { const r = [...t]; for (let i = r.length - 1; i > 0; i--) { const j = entier(h, 0, i); [r[i], r[j]] = [r[j]!, r[i]!]; } return r; };
const parmi = <T>(h: Hasard, t: readonly T[]): T => t[entier(h, 0, t.length - 1)]!;

/* ── 1. Le plan de classe : tables 1, 2, 3 devant, 4, 5, 6 derrière ; cinq prénoms, une table vide ── */
export const PRENOMS = ["Inès", "Jade", "Karim", "Lou", "Tom"] as const; export type Prenom = (typeof PRENOMS)[number];
export type Places = Record<Prenom, number>;
export type Regle = { g: "devant" | "cote" | "double"; a: Prenom; b: Prenom } | { g: "pair" | "impair" | "premier" | "second"; a: Prenom };
const rang = (t: number) => (t > 3 ? 1 : 0);
export function respecte(r: Regle, p: Places): boolean {
  const a = p[r.a]; switch (r.g) { case "devant": return p[r.b] === a + 3; case "cote": return Math.abs(a - p[r.b]) === 1 && rang(a) === rang(p[r.b]); case "double": return a === 2 * p[r.b]; case "pair": return a % 2 === 0; case "impair": return a % 2 === 1; case "premier": return a <= 3; case "second": return a > 3; }
}
const de = (n: string) => (/^[AEÉIOUY]/.test(n) ? `d'${n}` : `de ${n}`);
export function phrase(r: Regle): string {
  switch (r.g) { case "devant": return `${r.a} est juste devant ${r.b}.`; case "cote": return `${r.a} est à côté ${de(r.b)}.`; case "double": return `Le numéro de la table ${de(r.a)} est le double de celui ${de(r.b)}.`; case "pair": return `Le numéro de la table ${de(r.a)} est pair.`; case "impair": return `Le numéro de la table ${de(r.a)} est impair.`; case "premier": return `${r.a} est au premier rang.`; case "second": return `${r.a} est au deuxième rang.`; }
}
const TOUTES: Places[] = (() => { const r: Places[] = [], pose = (i: number, p: Partial<Places>, libres: number[]): void => { if (i === 5) { r.push(p as Places); return; } for (const t of libres) pose(i + 1, { ...p, [PRENOMS[i]!]: t }, libres.filter((x) => x !== t)); }; pose(0, {}, [1, 2, 3, 4, 5, 6]); return r; })();
export const placements = (regles: readonly Regle[]) => TOUTES.filter((p) => regles.every((r) => respecte(r, p)));
export interface Plan { places: Places; vide: number; regles: Regle[] }
export function tirerPlan(h: Hasard): Plan {
  const pool: Regle[] = []; for (const a of PRENOMS) { for (const g of ["pair", "impair", "premier", "second"] as const) pool.push({ g, a }); for (const b of PRENOMS) if (a !== b) for (const g of ["devant", "cote", "double"] as const) pool.push({ g, a, b }); }
  for (;;) {
    const places = parmi(h, TOUTES), vraies = melanger(h, pool.filter((r) => respecte(r, places))), voulu = (g: Regle["g"]) => vraies.find((r) => r.g === g), d = voulu("double"), f = voulu("devant"), c = voulu("cote"); if (!d || !f || !c) continue;
    const reste = vraies.filter((r) => r !== d && r !== f && r !== c && r.g !== "double" && !(r.g === "cote" && c.g === "cote" && r.a === c.b && r.b === c.a));
    for (const x of reste) for (const y of reste) {
      if (x === y || (x.g === "cote" && y.g === "cote" && x.a === y.b && x.b === y.a) || (x.g !== "cote" && y.g !== "cote" && x.a === y.a)) continue; const regles = [f, c, d, x, y];
      // Une seule solution, et chaque phrase est utile.
      if (placements(regles).length === 1 && regles.every((_, i) => placements(regles.filter((__, j) => j !== i)).length > 1)) return { places, vide: 21 - Object.values(places).reduce((a, b) => a + b, 0), regles: melanger(h, regles) };
    }
  }
}

/* ── 2. Le cadran du casier : de 0 à 39, on avance, on recule, on avance ── */
export interface Cadran { a: number; b: number; c: number }
export const CRANS = 40;
export const arrets = ({ a, b, c }: Cadran) => { const x = a % CRANS, y = (x - b + CRANS) % CRANS, z = (y + c) % CRANS; return [x, y, z] as const; };
/** On passe toujours sous 0 en reculant, puis après 39 en avançant. */
export function tirerCadran(h: Hasard): Cadran { for (;;) { const a = entier(h, 7, 18), b = a + entier(h, 4, 12), c = entier(h, 7, 19), [x, y, z] = arrets({ a, b, c }); if (y + c > CRANS && new Set([x, y, z]).size === 3 && b % 10 && b !== 20 && z > 0) return { a, b, c }; } }

/* ── 3. La cantine : des tables de 4 ou de 6, tout le monde assis, aucune chaise vide ── */
export interface Cantine { tables: number; eleves: number }
/** Seules les deux salles de 28 sont tirées : l'inconnu dit « 28. Personne n'est oublié. », et le carnet de Noé aussi. Les autres restent lues dans les vieilles parties. */
export const CANTINES: readonly Cantine[] = [{ tables: 6, eleves: 28 }, { tables: 5, eleves: 26 }, { tables: 5, eleves: 28 }, { tables: 6, eleves: 30 }];
/** Nombre de tables de 6 qu'il faut, ou null si c'est impossible. */
export const grandes = ({ tables, eleves }: Cantine) => { const k = (eleves - 4 * tables) / 2; return Number.isInteger(k) && k >= 0 && k <= tables ? k : null; };

/* ── 4. Le tableau des scores : sept traits par chiffre, les deux traits verticaux du haut sont cassés ── */
export const TRAITS: readonly string[] = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];
export const visible = (c: number) => ["a", "c", "d", "e", "g"].filter((t) => TRAITS[c]!.includes(t)).join("");
export const possibles = (c: number) => TRAITS.map((_, n) => n).filter((n) => visible(n) === visible(c));
export interface Score { code: number[] }
export function codes(s: Score): number[] { let r = [0]; for (const c of s.code) r = r.flatMap((x) => possibles(c).map((n) => x * 10 + n)); return r; }
export function tirerScore(h: Hasard): Score {
  for (;;) { const code = [entier(h, 1, 9), entier(h, 0, 9), entier(h, 0, 9), entier(h, 0, 9)], l = codes({ code }), bons = l.filter((n) => n % 3 === 0); if (l.length >= 6 && l.length <= 9 && bons.length === 1 && bons[0] === Number(code.join("")) && new Set(code).size === 4) return { code }; }
}

/* ── 5. Les cinq brouillons : une seule heure donnée, les autres s'en déduisent (minutes depuis minuit) ── */
export type Lettre = "P" | "A" | "R" | "L" | "E"; export const LETTRES: readonly Lettre[] = ["P", "A", "R", "L", "E"];
export interface Soiree { r: number; avant: number; apres: number; melange: Lettre[] }
export const heures = ({ r, avant, apres }: Soiree): Record<Lettre, number> => ({ P: r - avant, A: r - avant / 2, R: r, L: r + apres, E: r + 2 * apres });
export const DEBUT = 20 * 60, FIN = 24 * 60, PAS = 5;
export function tirerSoiree(h: Hasard): Soiree {
  for (;;) { const r = 21 * 60 + 5 * entier(h, 5, 12), avant = parmi(h, [70, 80, 90, 100]), apres = parmi(h, [25, 35, 40]), t = Object.values(heures({ r, avant, apres, melange: [] })), melange = melanger(h, LETTRES); if (t[0]! >= DEBUT + 5 && t[4]! <= FIN - 20 && t.filter((x) => x % 60 === 0).length === 0 && r % 60 + apres > 60 && !melange.join("").startsWith("PA")) return { r, avant, apres, melange }; }
}

/* ── 6. Le micro : trois voyants, la prochaine seconde où ils s'allument ensemble ── */
export type Voyants = [number, number, number];
const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : a); export const ppcm = (t: readonly number[]) => t.reduce((a, b) => a * b / pgcd(a, b), 1);
export const VOYANTS: readonly Voyants[] = [[8, 12, 18], [10, 12, 15], [10, 15, 18], [8, 16, 20], [12, 15, 20], [8, 9, 12]];
/** Le bouton va de 1 à 99 : une seule position convient. */
export const reglages = (t: readonly number[]) => Array.from({ length: 99 }, (_, i) => i + 1).filter((n) => t.every((x) => n % x === 0));

export interface Tirage { plan: Plan; cadran: Cadran; cantine: Cantine; score: Score; soiree: Soiree; micro: Voyants }
export const tirer = (h: Hasard = Math.random): Tirage => ({ plan: tirerPlan(h), cadran: tirerCadran(h), cantine: parmi(h, CANTINES.filter((c) => c.eleves === 28)), score: tirerScore(h), soiree: tirerSoiree(h), micro: [...parmi(h, VOYANTS)] });
/** Une partie gardée abîmée est refusée. */
export function tirageValide(t: unknown): t is Tirage {
  try { const x = t as Tirage, p = placements(x.plan.regles); return p.length === 1 && PRENOMS.every((n) => p[0]![n] === x.plan.places[n]) && x.plan.vide >= 1 && x.plan.vide <= 6 && arrets(x.cadran).every((n) => n >= 0 && n < CRANS) && grandes(x.cantine) !== null && codes(x.score).filter((n) => n % 3 === 0).length === 1 && LETTRES.every((l) => Number.isInteger(heures(x.soiree)[l]) && x.soiree.melange.includes(l)) && reglages(x.micro).length === 1; } catch { return false; }
}

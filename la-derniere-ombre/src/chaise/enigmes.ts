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
export const de = (n: string) => (/^[AEÉIOUY]/.test(n) ? `d'${n}` : `de ${n}`);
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

/* ── 3. La cantine : des tables de 4, 6 ou 8 places. Tout le monde assis, aucune chaise vide, et toutes les carafes servies ── */
export interface Cantine { tables: number; eleves: number; carafes: number }
/** Ce que fait chaque taille de table : ses places, et ses carafes d'eau. */
export const PLACES = [4, 6, 8] as const, CARAFES = [1, 2, 2] as const;
/** Toujours 28 élèves : l'inconnu dit « 28. Personne n'est oublié. », et le carnet de Noé aussi. Sans les carafes, il y aurait plusieurs réponses. */
export const CANTINES: readonly Cantine[] = [{ tables: 5, eleves: 28, carafes: 8 }, { tables: 5, eleves: 28, carafes: 7 }, { tables: 5, eleves: 28, carafes: 9 }, { tables: 6, eleves: 28, carafes: 7 }];
/** Toutes les façons d'asseoir tout le monde : combien de tables de 4, de 6 et de 8. */
export function facons({ tables, eleves }: Pick<Cantine, "tables" | "eleves">): [number, number, number][] { const r: [number, number, number][] = []; for (let c = 0; c <= tables; c++) for (let b = 0; b + c <= tables; b++) { const a = tables - b - c; if (4 * a + 6 * b + 8 * c === eleves) r.push([a, b, c]); } return r; }
export const carafesDe = (f: readonly number[]) => f.reduce((s, n, i) => s + n * CARAFES[i]!, 0);
/** Celles qui servent aussi toutes les carafes : une seule. */
export const bonnesTables = (c: Cantine) => facons(c).filter((f) => carafesDe(f) === c.carafes);

/* ── 4. Le gymnase : trois témoins disent à quelle distance d'eux la clé est tombée. Le terrain, en carreaux de 1 m ── */
export const TERRAIN = { l: 16, h: 11 } as const; export const TEMOINS = ["Aya", "Hugo", "Sacha"] as const;
export type Point = readonly [number, number]; export interface Temoins { cle: Point; ou: readonly [Point, Point, Point] }
export const carre = (a: Point, b: Point) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
export const distances = (t: Temoins) => t.ou.map((p) => Math.sqrt(carre(p, t.cle)));
/** Les croisements du quadrillage qui vont avec les témoins choisis. */
export function endroits(t: Temoins, qui: readonly number[] = [0, 1, 2]): Point[] { const r: Point[] = []; for (let x = 0; x <= TERRAIN.l; x++) for (let y = 0; y <= TERRAIN.h; y++) if (qui.every((i) => carre(t.ou[i]!, [x, y]) === carre(t.ou[i]!, t.cle))) r.push([x, y]); return r; }
export function tirerTemoins(h: Hasard): Temoins {
  const D: readonly (readonly [number, number])[] = [[5, 10], [5, 10], [10, 5], [5, 8], [5, 13], [10, 13]];
  for (;;) {
    const cle: Point = [entier(h, 2, 14), entier(h, 1, 10)], [a, b] = parmi(h, D), autour = (d: number, biais: boolean) => { const r: Point[] = []; for (let x = 1; x < TERRAIN.l; x++) for (let y = 1; y < TERRAIN.h; y++) if (carre([x, y], cle) === d * d && (!biais || (x !== cle[0] && y !== cle[1]))) r.push([x, y]); return r; };
    const A = autour(a, true), B = autour(b, false), C = [3, 4, 5, 6, 7, 10].flatMap((d) => autour(d, false)); if (!A.length || !B.length || !C.length) continue; const t: Temoins = { cle, ou: [parmi(h, A), parmi(h, B), parmi(h, C)] };
    // Deux témoins laissent plusieurs endroits possibles ; à trois, il n'en reste qu'un.
    if ([[0, 1], [0, 2], [1, 2]].every(([i, j]) => carre(t.ou[i!]!, t.ou[j!]!) >= 9) && endroits(t, [0, 1]).length === 2 && endroits(t).length === 1) return t;
  }
}
/** Ce que dit chaque témoin. Le premier donne sa distance, les deux autres la comparent à celle d'avant. */
export function temoignage(t: Temoins, i: number): string {
  const d = distances(t), n = d[i]!; if (!i) return `La clé est tombée à ${n} mètres de moi.`; const m = d[i - 1]!, q = de(TEMOINS[i - 1]!), plus = Math.abs(n - m);
  return `La clé est tombée ${n === m ? "aussi loin de moi que" : n === 2 * m ? "deux fois plus loin de moi que" : m === 2 * n ? "deux fois plus près de moi que" : `${plus} mètre${plus > 1 ? "s" : ""} plus ${n > m ? "loin" : "près"} de moi que`} ${q}.`;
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
/** La première phrase que le plan de l'élève ne respecte pas. */
export const fautive = (t: Plan, p: Places) => t.regles.find((r) => !respecte(r, p)) ?? null;
/** Le bouton va de 1 à 99 : une seule position convient. */
export const reglages = (t: readonly number[]) => Array.from({ length: 99 }, (_, i) => i + 1).filter((n) => t.every((x) => n % x === 0));

export interface Tirage { plan: Plan; cadran: Cadran; cantine: Cantine; temoins: Temoins; soiree: Soiree; micro: Voyants }
export const tirer = (h: Hasard = Math.random): Tirage => ({ plan: tirerPlan(h), cadran: tirerCadran(h), cantine: { ...parmi(h, CANTINES) }, temoins: tirerTemoins(h), soiree: tirerSoiree(h), micro: [...parmi(h, VOYANTS)] });
/** Une partie commencée avant le 27/12/2026 n'a ni carafes ni témoins : on les ajoute, sans toucher au reste. */
export function completer(t: unknown, h: Hasard = Math.random): unknown {
  try { const x = structuredClone(t) as Tirage, c = x.cantine; if (c.carafes === undefined) { if (c.eleves !== 28 || !facons(c).length) x.cantine = { ...CANTINES[0]! }; else c.carafes = carafesDe(facons(c)[0]!); } if (!x.temoins) x.temoins = tirerTemoins(h); return x; } catch { return t; }
}
/** Une partie gardée abîmée est refusée. */
export function tirageValide(t: unknown): t is Tirage {
  try { const x = t as Tirage, p = placements(x.plan.regles); return p.length === 1 && PRENOMS.every((n) => p[0]![n] === x.plan.places[n]) && x.plan.vide >= 1 && x.plan.vide <= 6 && arrets(x.cadran).every((n) => n >= 0 && n < CRANS) && bonnesTables(x.cantine).length === 1 && x.temoins.ou.length === 3 && endroits(x.temoins).length === 1 && LETTRES.every((l) => Number.isInteger(heures(x.soiree)[l]) && x.soiree.melange.includes(l)) && reglages(x.micro).length === 1; } catch { return false; }
}

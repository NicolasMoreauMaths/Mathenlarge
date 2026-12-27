// Le collège de « Heure de colle » : celui de « La chaise vide », plus la salle des profs et la salle de sciences. En mètres ; on avance vers les z négatifs.
import type { Piece, Porte } from "../plan.ts";
import { COUTS } from "./enigmes.ts";
import type { Etape, NomCache, NomLieu } from "./enigmes.ts";
/* L'ordre des pièces est celui de leur construction dans lieu.ts. */
export const PIECES = {
  classe: { x0: -13, x1: -2.4, z0: 6, z1: -4 }, couloir: { x0: -2, x1: 2, z0: 7, z1: -24 }, labo: { x0: -12.4, x1: -2.4, z0: -10.4, z1: -19.6 }, profs: { x0: 2.4, x1: 7, z0: -15.6, z1: -21.6 }, hall: { x0: -7, x1: 7, z0: -24.4, z1: -38 },
  cantine: { x0: -17.4, x1: -7.4, z0: -26, z1: -36.6 }, gymnase: { x0: -37, x1: -17.8, z0: -23, z1: -40 }, reserve: { x0: -24, x1: -19, z0: -19, z1: -22.6 }, cdi: { x0: 7.4, x1: 19.4, z0: -25, z1: -38 },
} as const satisfies Record<string, Piece>;
export type NomPiece = keyof typeof PIECES; export const NOMS = Object.keys(PIECES) as NomPiece[];
export const ou = (x: number, z: number): NomPiece | null => NOMS.find((n) => { const p = PIECES[n]; return x >= p.x0 - .2 && x <= p.x1 + .2 && z <= p.z0 + .2 && z >= p.z1 - .2; }) ?? null;
export const PORTES = {
  classe: { axe: "x", x: -2.2, z: -2.6, demi: .6, genre: "bois" }, labo: { axe: "x", x: -2.2, z: -15.2, demi: .6, genre: "bois" }, profs: { axe: "x", x: 2.2, z: -19, demi: .6, genre: "bois" }, feu: { axe: "z", x: 0, z: -24.2, demi: 1.2, double: true, genre: "fer" }, cantine: { axe: "x", x: -7.2, z: -31.3, demi: .6, genre: "bois" },
  gymnase: { axe: "x", x: -17.6, z: -31.3, demi: .6, genre: "fer" }, reserve: { axe: "z", x: -21.5, z: -22.8, demi: .6, genre: "fer" }, cdi: { axe: "x", x: 7.2, z: -31.3, demi: .6, genre: "bois" }, sortie: { axe: "z", x: 0, z: -38.2, demi: 1.2, double: true, genre: "fer" },
} as const satisfies Record<string, Porte>;
export type NomPorte = keyof typeof PORTES;
export const LIENS: readonly [NomPiece, NomPiece, NomPorte][] = [["classe", "couloir", "classe"], ["couloir", "labo", "labo"], ["couloir", "profs", "profs"], ["couloir", "hall", "feu"], ["hall", "cantine", "cantine"], ["cantine", "gymnase", "gymnase"], ["gymnase", "reserve", "reserve"], ["hall", "cdi", "cdi"]];
export const HAUT_GYM = 6.4;

/* ── Les cachettes ── */
export const DEPART: Record<NomCache, { porte: NomPorte; piece: NomPiece; /** D'où l'on part, et vers où l'on regarde. */ de: readonly [number, number, number]; /** Le trait de craie : on le passe à cette distance de la porte. */ trait: number }> = { 1: { porte: "classe", piece: "classe", de: [-5.6, .45, -1.57], trait: .15 }, 2: { porte: "gymnase", piece: "gymnase", de: [-18.75, -31.5, 2.02], trait: 1.9 }, 3: { porte: "cdi", piece: "cdi", de: [8.1, -31.5, -.62], trait: 1.6 } };
/** p : où l'on se glisse ; oeil : d'où l'on regarde, caché ; vers : ce que l'on voit par la fente ; genre : la forme de la fente. */
export interface Cachette { p: readonly [number, number]; oeil: readonly [number, number, number]; vers: readonly [number, number, number]; genre: "fentes" | "bas" | "bord" | "rond"; /** Son trajet : d'où il vient, où il s'arrête, où il va. */ passe: readonly (readonly [number, number])[] }
export const CACHES: Record<NomCache, readonly Cachette[]> = {
  1: [{ p: [-1.45, -4.1], oeil: [-1.72, 1.45, -4.6], vers: [1.1, 1.3, -1.6], genre: "bord", passe: [[0, -10], [1.1, -1.6], [0, 4]] }, { p: [1.2, -12.2], oeil: [1.78, 1.5, -12.2], vers: [-1.6, 1.4, -12.2], genre: "fentes", passe: [[-.5, -19], [-.9, -12.2], [-.5, -5]] }, { p: [-3.6, -25.3], oeil: [-3.7, .3, -24.75], vers: [-2.2, .75, -29], genre: "bas", passe: [[-.3, -25], [-1.8, -29.6], [-6.4, -31.3]] }, { p: [5, -25.4], oeil: [4.6, 1.2, -25.9], vers: [1.9, 1.3, -29.6], genre: "bas", passe: [[0, -25], [1.75, -29.2], [6.2, -31.6]] }, { p: [-1.2, -18.4], oeil: [-1.5, 1.2, -18.3], vers: [1, 1.25, -14.6], genre: "bas", passe: [[.4, -7], [.5, -14.2], [.9, -19]] }],
  2: [{ p: [-19.4, -28.1], oeil: [-18.35, 1.3, -26.9], vers: [-22.6, 1.3, -29.6], genre: "bord", passe: [[-24, -23.8], [-21.8, -30.3], [-27, -36]] }, { p: [-20.5, -38.4], oeil: [-20.72, .55, -39.35], vers: [-22.4, 1.1, -34], genre: "bas", passe: [[-28, -32], [-21.6, -34.3], [-19, -31.3]] }, { p: [-22.4, -21.6], oeil: [-23.5, 1.12, -21.9], vers: [-20.6, 1.15, -20], genre: "rond", passe: [[-21.5, -23.6], [-20.75, -20.35], [-21.5, -23.6]] }, { p: [-34.7, -25.8], oeil: [-36.2, 1.5, -24.3], vers: [-32.6, 1.3, -28], genre: "fentes", passe: [[-29, -24.5], [-32.8, -28.2], [-29, -33]] }, { p: [-30.6, -36], oeil: [-30.6, .98, -37.35], vers: [-29.8, 1.15, -32], genre: "bas", passe: [[-23, -31], [-29.9, -32.2], [-35, -30]] }],
  3: [{ p: [9.2, -28.2], oeil: [8.45, .44, -27.44], vers: [9.5, .85, -32], genre: "bas", passe: [[7.6, -31.3], [9.4, -31.3], [13, -31.3]] }, { p: [9.3, -36.9], oeil: [9.32, 1.5, -37.6], vers: [8.2, 1.3, -33], genre: "bord", passe: [[7.7, -31.3], [8.1, -33.2], [7.7, -31.3]] }, { p: [16.7, -35.7], oeil: [17.9, .78, -37.1], vers: [14.6, 1.25, -33.4], genre: "rond", passe: [[11.6, -31.3], [14.9, -33.6], [12, -31.3]] }, { p: [-1.2, -21.6], oeil: [-1.78, 1.5, -21.6], vers: [1.7, 1.4, -21.6], genre: "fentes", passe: [[0, -23.8], [.8, -21.6], [.2, -12]] }, { p: [14.1, -29.5], oeil: [13.95, 1.4, -29.9], vers: [11.9, 1.3, -32.6], genre: "bord", passe: [[7.7, -31.3], [12.35, -32.2], [17, -31.4]] }],
};
/** Le chemin de porte en porte, depuis la porte de départ : combien de mètres a-t-on parcourus au moins ? */
export function chemin(n: NomCache, x: number, z: number): number {
  const but = ou(x, z), d0 = PORTES[DEPART[n].porte]; if (!but) return 0; let file: { p: NomPiece; d: number; x: number; z: number }[] = LIENS.filter(([, , q]) => q === DEPART[n].porte).flatMap(([a, b]) => [a, b].map((p) => ({ p, d: 0, x: d0.x, z: d0.z }))); const vus = new Set(file.map((f) => f.p));
  while (file.length) { const f = file.shift()!; if (f.p === but) return f.d + Math.hypot(x - f.x, z - f.z); for (const [a, b, q] of LIENS) { const s = a === f.p ? b : b === f.p ? a : null; if (s && !vus.has(s)) { vus.add(s); const P = PORTES[q]; file.push({ p: s, d: f.d + Math.hypot(P.x - f.x, P.z - f.z), x: P.x, z: P.z }); } } } return 0;
}
/** Combien de coups de craie il a donnés quand on a parcouru cette distance : exactement le nombre du plan en arrivant à chaque cachette, que l'on marche vite ou lentement. */
export function coupsA(n: NomCache, m: number): number {
  const t = [[DEPART[n].trait, 0], ...CACHES[n].map((c, i) => [chemin(n, ...c.p) - .5, COUTS[n][i]!])].sort((a, b) => a[0]! - b[0]!) as [number, number][]; if (m <= t[0]![0]) return 0;
  for (let i = 1; i < t.length; i++) { const [a, x] = t[i - 1]!, [b, y] = t[i]!; if (m <= b) return x + (y - x) * (m - a) / Math.max(.01, b - a); } const [b, y] = t.at(-1)!; return y + (m - b) * .3;
}

/** Où s'écrivent les nombres : x, y, z, cap, largeur, hauteur. En B12, sur le mur ; ailleurs, sur un tableau à roulettes. */
export const ARDOISES: Record<NomCache, readonly [number, number, number, number, number, number]> = { 1: [-2.43, 1.72, 1.5, -Math.PI / 2, 3.5, 1.3], 2: [-22.3, 1.55, -33.9, .98, 2.5, 1.15], 3: [9.75, 1.55, -33.7, -.66, 1.9, 1.1] };
/** « Je te vois ! » s'écrit à deux mètres devant la cachette. */
export const devant = (c: Cachette) => { const dx = c.vers[0] - c.oeil[0], dz = c.vers[2] - c.oeil[2], l = Math.hypot(dx, dz); return { x: c.oeil[0] + dx / l * Math.min(2.1, l), z: c.oeil[2] + dz / l * Math.min(2.1, l), cap: Math.atan2(-dx, -dz) }; };

/* ── Les énigmes et les objets ── */
export const TABLEAU = { x: -8.5, y: 1.6, z: -3.94, l: 5.3, h: 1.5 } as const;
/** La silhouette du dessin, au tableau : son centre, dans le repère du tableau. */
export const DESSIN = { x: -1.98, y: .075, l: .74, h: 1.3 } as const;
export const CLOCHE = [0, 2.3, -35.4] as const, DUEL = [0, .78, -33.1] as const, MURC = [-4.6, 1.62, -37.93] as const, ARMOIRE = [4.7, 1.35, -21.42] as const, COFFRE = [-21.2, .5, -19.55] as const;
/** La salle de sciences : la table du professeur, où est posée la balance, et les trois tables des élèves, avec trois trousses chacune. */
export const BALANCE = [-7.4, .87, -11.9] as const, PAILLASSES = [[-8.4, -14.3], [-8.4, -16.25], [-8.4, -18.2]] as const;
/** L'essai, avant la première partie de cache-cache : sous le bureau de la B12, où M. Malice ne vient pas. */
export const ESSAI: Cachette = { p: [-11.05, -1.6], oeil: [-11.44, .46, -1.9], vers: [-6.5, 1, -2.1], genre: "bas", passe: [] };
export const REPAS = [[-15, -29.8], [-12.4, -29.8], [-9.8, -29.8], [-15, -33.6], [-12.4, -33.6], [-9.8, -33.6]] as const;
export const TABLES = [[-10.6, -.4], [-8.5, -.4], [-6.4, -.4], [-10.6, 1.3], [-8.5, 1.3], [-6.4, 1.3], [-8.5, 3], [-6.4, 3], [-10.6, 3]] as const;
/** Où chercher M. Malice, à la fin. */
export const FOUILLES: Record<NomLieu, readonly [number, number, number]> = { classe: [-10.4, 1.6, -3.9], cantine: [-12.6, 1.1, -26.9], gymnase: [-27.5, 1, -38.3], profs: [5.3, .7, -17.2], cdi: [13.3, 1.4, -31.3] };
export const AUTRES = ["cantine", "gymnase", "profs", "cdi"] as const;

/** La pièce où il faut aller, marquée sur le plan du carnet. */
export const BUTS: Partial<Record<Etape, NomPiece>> = { punition: "classe", trousses: "labo", cache2: "gymnase", sac: "reserve", profs: "profs", notice: "profs", cache3: "cdi", duel: "hall", compter: "hall", dessin: "classe", fin: "classe" };
/** Où l'on reprend, étape par étape : x, z, cap (0 : on regarde vers le fond). */
export const REPRISES: Record<Etape, readonly [number, number, number]> = {
  billet: [-8.5, 3.9, 0], punition: [-8.5, 2.2, 0], cache1: [-5.6, .45, -1.57], trousses: [0, -11.6, 0], cache2: [-3.6, -15.2, -1.57], sac: [-21.5, -24.4, 0], profs: [-20, -31.4, -1.57], notice: [3.4, -19, 0], cache3: [5.4, -30.6, -1.4], duel: [5.6, -31.3, 1.4],
  compter: [0, -31.6, 0], mots: [0, -32.2, 0], dessin: [-9.6, -1.9, 0], fin: [-7, -1.4, -1.2],
};

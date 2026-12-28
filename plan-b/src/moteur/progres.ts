/** La progression : étoiles, missions ouvertes, modules, casse-tête du jour, succès. Aucun affichage. */
import type { Nuit } from "./nuit.ts";
import { CASSES, MISSIONS, QUARTIERS, type Mission } from "./missions.ts";
import { CATALOGUE, HABITANTS, type Habitant, type Ville, nouvelleVille, population } from "./ville.ts";
import type { CasseTete } from "./casse-tete.ts";
import type { Etat, Robot } from "./regles.ts";

export interface Partie {
  v: 1; classe: "" | "4e" | "3e"; etoiles: Record<string, number>; modules: Partial<Record<Robot, string[]>>; vus: string[];
  jours: Record<string, number>; nuit: { record: number; parties: number; cours?: Nuit }; justes: number; essais: number; succes: string[]; equipe: Robot[];
  reglages: { musique: number; effets: number; image: "auto" | "fine" | "legere"; vite: boolean }; compte: Record<string, number>; ville: Ville;
}
export const neuve = (): Partie => ({ v: 1, classe: "", etoiles: {}, modules: {}, vus: [], jours: {}, nuit: { record: 0, parties: 0 }, justes: 0, essais: 0, succes: [], equipe: ["vecto", "miro", "pivo"], reglages: { musique: .5, effets: .8, image: "auto", vite: false }, compte: {}, ville: nouvelleVille() });
/** Relit une partie, même ancienne ou abîmée : ce qui manque prend sa valeur de départ. */
export function relire(t: string | null): Partie {
  const n = neuve(); if (!t) return n;
  try { const l = JSON.parse(t) as Partial<Partie>; if (!l || typeof l !== "object") return n; const bon = <K extends keyof Partie>(k: K): void => { const v = l[k]; if (v !== undefined && v !== null && typeof v === typeof n[k] && Array.isArray(v) === Array.isArray(n[k])) n[k] = (typeof v === "object" && !Array.isArray(v) ? { ...(n[k] as object), ...(v as object) } : v) as Partie[K]; }; (Object.keys(n) as (keyof Partie)[]).forEach(bon); n.v = 1; return n; } catch { return n; }
}

export interface Module { id: string; nom: string; prix: number; texte: string }
export const MODULES: Record<Robot, Module[]> = {
  vecto: [{ id: "saut", nom: "Ressorts", prix: 3, texte: "Vecto saute jusqu'à 5 cases au lieu de 3." }, { id: "choc", nom: "Pare-chocs", prix: 4, texte: "Une machine qui percute quelque chose perd 2 points au lieu de 1. L'autre machine aussi." }, { id: "groupe", nom: "Remorque", prix: 6, texte: "Les machines collées à la cible font la même translation." }],
  miro: [{ id: "portee", nom: "Longue-vue", prix: 3, texte: "Miro vise à 6 cases au lieu de 4." }, { id: "eclat", nom: "Éclats de verre", prix: 5, texte: "La machine perd 1 point en arrivant sur son image." }, { id: "groupe", nom: "Grand miroir", prix: 6, texte: "Les machines collées à la cible passent aussi de l'autre côté de l'axe." }],
  pivo: [{ id: "jambes", nom: "Longues jambes", prix: 3, texte: "Pivo marche jusqu'à 5 cases au lieu de 3." }, { id: "choc", nom: "Élan lourd", prix: 4, texte: "Une machine qui percute quelque chose perd 2 points au lieu de 1. L'autre machine aussi." }, { id: "groupe", nom: "Manège", prix: 6, texte: "Les machines collées à la cible tournent avec elle." }],
  compa: [{ id: "jambes", nom: "Longues jambes", prix: 3, texte: "Compa marche jusqu'à 5 cases au lieu de 3." }, { id: "doux", nom: "Onde douce", prix: 5, texte: "L'onde ne blesse plus les immeubles ni les robots." }, { id: "force", nom: "Onde forte", prix: 6, texte: "L'onde enlève 2 points au lieu de 1." }],
  zoom: [{ id: "portee", nom: "Téléobjectif", prix: 3, texte: "Zoom vise à 6 cases au lieu de 4." }, { id: "negatif", nom: "Rapport négatif", prix: 5, texte: "Ajoute les rapports −1, −2 et −1/2 : l'image passe de l'autre côté de Zoom." }, { id: "eclat", nom: "Surtension", prix: 5, texte: "La machine perd 1 point en arrivant sur son image." }],
  rayo: [{ id: "jambes", nom: "Longues jambes", prix: 3, texte: "Rayo marche jusqu'à 5 cases au lieu de 3." }, { id: "doux", nom: "Rayon sélectif", prix: 5, texte: "Le rayon ne blesse plus les immeubles ni les robots." }, { id: "force", nom: "Rayon fort", prix: 6, texte: "Le rayon enlève 3 points au lieu de 2." }],
};
export const totalEtoiles = (x: Partie): number => MISSIONS.reduce((s, m) => s + (x.etoiles[m.id] ?? 0), 0) + Object.values(x.ville.hab).filter((n) => n === 2).length;
export const MAX_ETOILES = MISSIONS.length * 3 + HABITANTS.length;
/** Les briques : gagnées avec les étoiles et les coups du jour, dépensées dans la ville. Démolir rend tout. */
export const briquesGagnees = (x: Partie): number => MISSIONS.reduce((s, m) => s + (x.etoiles[m.id] ? 3 + x.etoiles[m.id]! : 0), 0) + Object.values(x.jours).reduce((s, n) => s + n, 0) + x.nuit.record;
export const briques = (x: Partie): number => briquesGagnees(x) - x.ville.b.reduce((s, b) => s + (b.h ? 0 : CATALOGUE.find((m) => m.id === b.t)?.prix ?? 0), 0);
/** Les habitants arrivent après la 2e, la 4e, la 6e et la dernière mission de leur quartier. */
export const attendApres = (h: Habitant): Mission => { const l = duQuartier(h.q), i = HABITANTS.filter((k) => k.q === h.q).indexOf(h); return i === 3 ? l.at(-1)! : l[i * 2 + 1]!; };
export const arrives = (x: Partie): Habitant[] => HABITANTS.filter((h) => gagnee(x, attendApres(h).id));
export const enAttente = (x: Partie): Habitant[] => arrives(x).filter((h) => !x.ville.hab[h.id]);
export const depense = (x: Partie): number => (Object.entries(x.modules) as [Robot, string[]][]).reduce((s, [r, l]) => s + l.reduce((t, i) => t + (MODULES[r]?.find((m) => m.id === i)?.prix ?? 0), 0), 0);
export const libres = (x: Partie): number => totalEtoiles(x) - depense(x);
/** Branche ou débranche un module ; faux s'il manque des étoiles. */
export function basculer(x: Partie, r: Robot, id: string): boolean { const l = x.modules[r] ??= [], i = l.indexOf(id), m = MODULES[r].find((k) => k.id === id); if (!m) return false; if (i >= 0) { l.splice(i, 1); return true; } if (libres(x) < m.prix) return false; l.push(id); return true; }

/** La toute première mission : elle ouvre la ville. */
export const PREMIERE = MISSIONS[0]!.id;
export const gagnee = (x: Partie, id: string): boolean => (x.etoiles[id] ?? 0) > 0;
export const duQuartier = (n: number): Mission[] => MISSIONS.filter((m) => m.q === n);
/** Un quartier est fini quand sa dernière mission est gagnée. */
export const quartierFini = (x: Partie, n: number): boolean => gagnee(x, duQuartier(n).at(-1)!.id);
export function quartierOuvert(x: Partie, n: number): boolean { return n === 1 || quartierFini(x, n - 1) || n === 5 && x.classe === "3e" && quartierFini(x, 2); }
/** Une mission s'ouvre après la précédente. Un casse-tête ne bloque jamais la suite. */
export function ouverte(x: Partie, id: string): boolean {
  const m = MISSIONS.find((k) => k.id === id)!, l = duQuartier(m.q), i = l.indexOf(m); if (gagnee(x, id)) return true; if (!quartierOuvert(x, m.q)) return false;
  for (let j = i - 1; j >= 0; j--) { if (gagnee(x, l[j]!.id)) return true; if (l[j]!.genre !== "casse") return false; } return true;
}
export const suivante = (x: Partie): Mission | null => {
  const ordre = x.classe === "3e" ? [1, 2, 5, 6, 3, 4] : [1, 2, 3, 4, 5, 6]; for (const q of ordre) for (const m of duQuartier(q)) if (!gagnee(x, m.id) && ouverte(x, m.id)) return m; return null; };
/** Un robot rejoint l'équipe quand la mission où il se présente est gagnée. */
export const ARRIVEE: Record<Robot, string[]> = { miro: ["m1", "1-3"], vecto: ["1-1"], pivo: ["p1", "2-1"], compa: ["c1", "3-1"], zoom: ["z1", "4-1"], rayo: ["r1", "5-1"] };
export const connus = (x: Partie): Robot[] => (Object.keys(ARRIVEE) as Robot[]).filter((r) => ARRIVEE[r].some((i) => gagnee(x, i)));

export interface Bilan { etoiles: number; lignes: [boolean, string][] }
export function bilan(m: Mission | null, e: Etat, recommence: boolean, pertes = 0): Bilan {
  if (m?.calme) { const c: [boolean, string][] = [[true, "Mission réussie"], [!recommence, "L'immeuble tient debout"], [!recommence && !pertes, pertes ? `${pertes} étage${pertes > 1 ? "s" : ""} perdu${pertes > 1 ? "s" : ""}` : "Aucun étage perdu"]]; return { etoiles: c.filter((x) => x[0]).length, lignes: c }; }
  const unTour = !!m && (m.genre === "casse" || m.objectif?.tours === 1), prevu = e.essais === 0 || e.justes / e.essais >= .75, tout = e.reseau === e.reseauMax;
  const l: [boolean, string][] = [[true, "Mission réussie"], unTour || m?.genre === "tuto" ? [!recommence, "Du premier coup"] : [tout, "Aucun immeuble perdu"], [prevu, e.essais ? `Prévisions justes : ${e.justes} sur ${e.essais}` : "Aucune erreur de prévision"]];
  return { etoiles: l.filter((x) => x[0]).length, lignes: l };
}

/* ── Le coup du jour ── */
const JOUR = 86400000;
export const cleJour = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const reculer = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n, 12);
/** Le même casse-tête pour tous ceux qui connaissent les mêmes robots. Zoom et Rayo n'arrivent qu'une fois rencontrés. */
export function casseDuJour(x: Partie, d: Date): CasseTete | null {
  const n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / JOUR), c = connus(x), va = (k: CasseTete): boolean => k.robots.every((r) => c.includes(r[0]));
  const trois = CASSES.jours3.filter(va), quatre = CASSES.jours4.filter(va), l = trois.length && n % 2 ? trois : quatre.length ? quatre : trois; return l.length ? l[(n * 7) % l.length]! : null;
}
export function serie(x: Partie, d: Date): number { let n = 0, i = x.jours[cleJour(d)] ? 0 : 1; while (x.jours[cleJour(reculer(d, i))]) { n++; i++; } return n; }

/* ── Les succès : chacun rapporte de l'XP sur le site ── */
export interface Succes { id: string; nom: string; texte: string; xp: number; fait: (x: Partie) => boolean }
const fini = (n: number) => (x: Partie): boolean => quartierFini(x, n);
export const SUCCES: Succes[] = [
  { id: "q1", nom: "Place nette", texte: "Libère la Place Blanche.", xp: 15, fait: fini(1) }, { id: "q6", nom: "De l'autre côté de l'eau", texte: "Libère le Canal.", xp: 15, fait: fini(2) }, { id: "q2", nom: "La main verte", texte: "Libère les Jardins.", xp: 15, fait: fini(3) }, { id: "q3", nom: "Marée haute", texte: "Libère les Docks.", xp: 20, fait: fini(4) },
  { id: "q4", nom: "Chef de chantier", texte: "Libère le Grand Chantier.", xp: 20, fait: fini(5) }, { id: "q5", nom: "Un plan qui a appris", texte: "Termine l'histoire.", xp: 30, fait: fini(6) },
  { id: "village", nom: "On se connaît tous", texte: "Atteins 20 habitants dans ta ville.", xp: 10, fait: (x) => population(x.ville) >= 20 }, { id: "ville", nom: "Grand ensemble", texte: "Atteins 90 habitants dans ta ville.", xp: 15, fait: (x) => population(x.ville) >= 90 },
  { id: "voisins", nom: "La bonne adresse", texte: "Trouve du premier coup la maison de 8 habitants.", xp: 15, fait: (x) => Object.values(x.ville.hab).filter((n) => n === 2).length >= 8 },
  { id: "juste", nom: "Vu d'avance", texte: "Réussis 10 prévisions d'affilée.", xp: 15, fait: (x) => (x.compte["suite"] ?? 0) >= 10 },
  { id: "cent", nom: "Œil de lynx", texte: "Réussis 100 prévisions.", xp: 20, fait: (x) => x.justes >= 100 },
  { id: "ami", nom: "Tir ami", texte: "Fais détruire 10 machines par d'autres machines.", xp: 15, fait: (x) => (x.compte["ami"] ?? 0) >= 10 },
  { id: "trou", nom: "Service de nettoyage", texte: "Fais tomber 15 machines dans des trous.", xp: 10, fait: (x) => (x.compte["trou"] ?? 0) >= 15 },
  { id: "double", nom: "D'une pierre trois coups", texte: "Touche 3 machines avec une seule onde ou un seul rayon.", xp: 15, fait: (x) => (x.compte["triple"] ?? 0) >= 1 },
  { id: "planc", nom: "Il y a vingt-six lettres", texte: "Gagne une mission après avoir utilisé le plan C.", xp: 10, fait: (x) => (x.compte["planc"] ?? 0) >= 1 },
  { id: "jour", nom: "Rendez-vous", texte: "Réussis 5 coups du jour.", xp: 15, fait: (x) => Object.keys(x.jours).length >= 5 },
  { id: "nuit", nom: "Nuit blanche", texte: "Tiens 5 quartiers en Nuit blanche.", xp: 20, fait: (x) => x.nuit.record >= 5 },
  { id: "or", nom: "Trois étoiles partout", texte: "Obtiens les 3 étoiles dans tout un quartier.", xp: 20, fait: (x) => QUARTIERS.some((q) => duQuartier(q.n).every((m) => (x.etoiles[m.id] ?? 0) >= 3)) },
];
export function nouveauxSucces(x: Partie): Succes[] { const l = SUCCES.filter((s) => !x.succes.includes(s.id) && s.fait(x)); x.succes.push(...l.map((s) => s.id)); return l; }
export const xpDe = (x: Partie): Record<string, number> => Object.fromEntries(SUCCES.filter((s) => x.succes.includes(s.id)).map((s) => [s.id, s.xp]));

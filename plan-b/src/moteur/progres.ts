/** La progression : chantiers, missions ouvertes, modules, casse-tête du jour, succès. Aucun affichage. */
import type { Nuit } from "./nuit.ts";
import { CASSES, MISSIONS, QUARTIERS, type Mission, avecModules, equipeFixe } from "./missions.ts";
import { CATALOGUE, HABITANTS, type Habitant, SITES, COTE, type Ville, libre, nouvelleVille, population } from "./ville.ts";
import type { CasseTete } from "./casse-tete.ts";
import type { Defi } from "./libre.ts";
import { defiAuHasard } from "./outils.ts";
import type { Etat, Robot } from "./regles.ts";

export type Classe = "6e" | "5e" | "4e" | "3e";
/** Les quartiers à relever, dans l'ordre, pour chaque classe. */
export const PARCOURS: Record<Classe, number[]> = { "6e": [1, 7], "5e": [1, 8, 7], "4e": [1, 2, 8, 4], "3e": [1, 2, 5, 6, 3, 4] };
/** L'ancien parcours des 4e, avec la rotation : une partie qui y est entrée le termine comme prévu. */
const AVANT_4E = [1, 2, 3, 4, 5, 6];
export const parcoursDe = (x: Partie): number[] => (x.classe === "4e" && [3, 5, 6].some((n) => duQuartier(n).some((m) => gagnee(x, m.id))) ? AVANT_4E : PARCOURS[x.classe || "4e"]);
export interface Partie {
  v: 1; classe: "" | Classe; etoiles: Record<string, number>; modules: Partial<Record<Robot, string[]>>; vus: string[];
  jours: Record<string, number>; nuit: { record: number; parties: number; cours?: Nuit }; justes: number; essais: number; succes: string[]; equipe: Robot[];
  reglages: { musique: number; effets: number; image: "auto" | "fine" | "legere"; vite: boolean }; compte: Record<string, number>; /** Les erreurs qui reviennent (memoire.ts), et le jour du dernier service rendu. */ fautes: Record<string, { n: number; e: number; le: string }>; service: string; cite: { v: Ville[]; vus: string[]; rang: number };
}
export const neuve = (): Partie => ({ v: 1, classe: "", etoiles: {}, modules: {}, vus: [], jours: {}, nuit: { record: 0, parties: 0 }, justes: 0, essais: 0, succes: [], equipe: ["vecto", "miro", "pivo"], reglages: { musique: .5, effets: .8, image: "auto", vite: false }, compte: {}, fautes: {}, service: "", cite: { v: QUARTIERS.map((q) => nouvelleVille(q.n)), vus: ["v5"], rang: 0 } });
/** Les quartiers de cette partie : ceux de la classe, et ceux déjà commencés une autre année. */
export const quartiersDe = (x: Partie): number[] => { const l = parcoursDe(x); return [...l, ...QUARTIERS.map((q) => q.n).filter((n) => !l.includes(n) && duQuartier(n).some((m) => gagnee(x, m.id)))]; };
/** Relit une partie, même ancienne ou abîmée : ce qui manque prend sa valeur de départ. */
export function relire(t: string | null): Partie {
  const n = neuve(); if (!t) return n;
  try { const l = JSON.parse(t) as Partial<Partie>; if (!l || typeof l !== "object") return n; const bon = <K extends keyof Partie>(k: K): void => { const v = l[k]; if (v !== undefined && v !== null && typeof v === typeof n[k] && Array.isArray(v) === Array.isArray(n[k])) n[k] = (typeof v === "object" && !Array.isArray(v) ? { ...(n[k] as object), ...(v as object) } : v) as Partie[K]; }; (Object.keys(n) as (keyof Partie)[]).forEach(bon); n.v = 1; if (!Array.isArray(n.cite.v) || n.cite.v.length < 6) n.cite = neuve().cite; for (let q = n.cite.v.length + 1; q <= QUARTIERS.length; q++) n.cite.v.push(nouvelleVille(q)); if (!Array.isArray(n.cite.vus)) n.cite.vus = []; for (const [k, f] of Object.entries(n.fautes)) if (!f || typeof f.n !== "number" || typeof f.e !== "number" || typeof f.le !== "string") delete n.fautes[k];
    // Avant les mini-boss, la Place Blanche se terminait avec « m7 » : elle reste libérée.
    if (!l.cite?.vus?.includes?.("v5") && n.etoiles["m7"]) n.cite.vus.push("f1"); if (!n.cite.vus.includes("v5")) n.cite.vus.push("v5"); degager(n);
    if (briques(n) < 0) n.modules = {}; return n; } catch { return n; }
}

export interface Module { id: string; nom: string; prix: number; texte: string }
export const MODULES: Record<Robot, Module[]> = {
  vecto: [{ id: "saut", nom: "Ressorts", prix: 6, texte: "Vecto saute jusqu'à 5 cases au lieu de 3." }, { id: "choc", nom: "Pare-chocs", prix: 8, texte: "Une machine qui percute quelque chose perd 2 points au lieu de 1. L'autre machine aussi." }, { id: "groupe", nom: "Remorque", prix: 12, texte: "Les machines collées à la cible font la même translation." }],
  miro: [{ id: "portee", nom: "Longue-vue", prix: 6, texte: "Miro vise à 6 cases au lieu de 4." }, { id: "eclat", nom: "Éclats de verre", prix: 10, texte: "La machine perd 1 point en arrivant sur son image." }, { id: "groupe", nom: "Grand miroir", prix: 12, texte: "Les machines collées à la cible passent aussi de l'autre côté de l'axe." }],
  pivo: [{ id: "jambes", nom: "Longues jambes", prix: 6, texte: "Pivo marche jusqu'à 5 cases au lieu de 3." }, { id: "choc", nom: "Élan lourd", prix: 8, texte: "Une machine qui percute quelque chose perd 2 points au lieu de 1. L'autre machine aussi." }, { id: "groupe", nom: "Manège", prix: 12, texte: "Les machines collées à la cible tournent avec elle." }],
  compa: [{ id: "jambes", nom: "Longues jambes", prix: 6, texte: "Compa marche jusqu'à 5 cases au lieu de 3." }, { id: "doux", nom: "Onde douce", prix: 10, texte: "L'onde ne blesse plus les immeubles ni les robots." }, { id: "force", nom: "Onde forte", prix: 12, texte: "L'onde enlève 2 points au lieu de 1." }],
  zoom: [{ id: "portee", nom: "Téléobjectif", prix: 6, texte: "Zoom vise à 6 cases au lieu de 4." }, { id: "negatif", nom: "Rapport négatif", prix: 10, texte: "Ajoute les rapports −1, −2 et −1/2 : l'image passe de l'autre côté de Zoom." }, { id: "eclat", nom: "Surtension", prix: 10, texte: "La machine perd 1 point en arrivant sur son image." }],
  rayo: [{ id: "jambes", nom: "Longues jambes", prix: 6, texte: "Rayo marche jusqu'à 5 cases au lieu de 3." }, { id: "doux", nom: "Rayon sélectif", prix: 10, texte: "Le rayon ne blesse plus les immeubles ni les robots." }, { id: "force", nom: "Rayon fort", prix: 12, texte: "Le rayon enlève 3 points au lieu de 2." }],
};
/** Les étages debout : 1 à 3 par chantier. */
export const etages = (x: Partie, m: string): number => Math.min(3, x.etoiles[m] ?? 0);
export const depense = (x: Partie): number => (Object.entries(x.modules) as [Robot, string[]][]).reduce((s, [r, l]) => s + l.reduce((t, i) => t + (MODULES[r]?.find((m) => m.id === i)?.prix ?? 0), 0), 0);
export const heureux = (x: Partie): number => x.cite.v.reduce((s, v) => s + Object.values(v.hab).filter((n) => n === 2).length, 0);
/** Les briques : une seule monnaie, pour bâtir et pour équiper les robots. Démonter rend tout ; une erreur en casse. */
export const briquesGagnees = (x: Partie): number => MISSIONS.reduce((s, m) => s + (x.etoiles[m.id] ? 3 + etages(x, m.id) : 0), 0) + Object.values(x.jours).reduce((s, n) => s + n, 0) + x.nuit.record + 6 * heureux(x) + (x.compte["services"] ?? 0);
export const briques = (x: Partie): number => briquesGagnees(x) - (x.compte["casse"] ?? 0) - depense(x) - x.cite.v.reduce((t, v) => t + v.b.reduce((s, b) => s + (b.h || b.o ? 0 : CATALOGUE.find((m) => m.id === b.t)?.prix ?? 0), 0), 0);
/** Des briques perdues, jamais plus qu'il n'en reste. Rend le nombre perdu. */
export function casser(x: Partie, n: number): number { const k = Math.max(0, Math.min(n, briques(x))); x.compte["casse"] = (x.compte["casse"] ?? 0) + k; return k; }
/** Combien de chantiers relevés avant l'arrivée de chaque habitant. Sur la première place, on laisse le temps de découvrir. */
const ARRIVENT = (q: number): number[] => (q === 1 ? [2, 5, 6, 7] : [1, 2, 4, 6]);
export const releves = (x: Partie, q: number): number => MISSIONS.filter((m) => m.q === q && gagnee(x, m.id)).length;
export const arrives = (x: Partie): Habitant[] => HABITANTS.filter((h) => releves(x, h.q) >= ARRIVENT(h.q)[HABITANTS.filter((k) => k.q === h.q).indexOf(h)]!);
const logement = (x: Partie, h: Habitant): number => x.cite.v[h.q - 1]!.hab[h.id] ?? 0;
export const sansToit = (x: Partie): Habitant[] => arrives(x).filter((h) => !logement(x, h));
export const enQuete = (x: Partie): Habitant[] => arrives(x).filter((h) => logement(x, h) === 1);
export const gens = (x: Partie): number => x.cite.v.reduce((s, v) => s + population(v), 0) + SITES.reduce((s, k) => s + k.gens * etages(x, k.m), 0);
/** Le bonheur, en pourcentage : une moitié pour le toit, une moitié pour la quête de chacun. */
export const bonheur = (x: Partie): number => { const l = arrives(x); return l.length ? Math.round(l.reduce((s, h) => s + logement(x, h), 0) / (2 * l.length) * 100) : 0; };
/** Des habitants heureux donnent un coup de main : jusqu'à deux plans C de plus par combat. */
export const plansC = (x: Partie): number => 1 + (bonheur(x) >= 50 ? 1 : 0) + (bonheur(x) >= 100 ? 1 : 0);
/** Où les modules d'un robot servent, parmi les missions que cette partie peut rencontrer dans les quartiers ouverts. */
export const utiles = (x: Partie, r: Robot): Mission[] => MISSIONS.filter((m) => avecModules(m) && quartiersDe(x).includes(m.q) && quartierOuvert(x, m.q) && (m.robots?.includes(r) ?? true));
export function basculer(x: Partie, r: Robot, id: string): boolean { const l = x.modules[r] ??= [], i = l.indexOf(id), m = MODULES[r].find((k) => k.id === id); if (!m) return false; if (i >= 0) { l.splice(i, 1); return true; } if (briques(x) < m.prix) return false; l.push(id); return true; }

/** La toute première mission : elle ouvre la ville. */
export const PREMIERE = MISSIONS[0]!.id;
export const gagnee = (x: Partie, id: string): boolean => (x.etoiles[id] ?? 0) > 0;
export const duQuartier = (n: number): Mission[] => MISSIONS.filter((m) => m.q === n);
/** L'histoire : dans chaque quartier, une courte suite imposée. Tout le reste se joue dans l'ordre qu'on veut. */
export const HISTOIRE: Record<number, string[]> = { 1: ["m1", "m2", "1-3", "m4", "m6", "m7", "g1", "b1"], 2: ["1-1", "v3", "m3", "1-5", "g2", "b2", "1-8"], 3: ["p1", "2-1", "2-3", "g3", "b3", "2-7"], 4: ["c1", "3-1", "c2", "3-4", "c3", "3-8"], 5: ["z1", "4-1", "4-4", "g5", "b5", "4-7"], 6: ["r1", "5-1", "5-6", "5-7"], 7: ["x1", "x3", "x4", "x2", "x9"], 8: ["s1", "s2", "s3", "s5", "s6", "s9"] };
/** Les rares missions libres qui en demandent une autre avant. Les autres s'ouvrent avec le quartier. */
const APRES: Record<string, string> = { "m5": "m6", "1-4": "m6", "v5": "v3", "1-6": "m3", "1-7": "1-5", "2-2": "2-1", "2-4": "2-1", "2-5": "2-1", "2-6": "2-1", "3-2": "3-1", "3-3": "3-1", "3-5": "3-1", "3-6": "3-1", "3-7": "3-1", "4-2": "4-1", "4-3": "4-1", "4-5": "4-1", "4-6": "4-1", "5-2": "5-1", "5-3": "5-1", "5-4": "5-1", "5-5": "5-1", "x5": "x1", "x6": "x3", "x7": "x4", "s4": "s3", "s7": "s6", "s8": "s3" };
/** Le chantier à finir avant celui-ci. */
export const avantDe = (m: Mission): string | null => { const l = HISTOIRE[m.q]!, i = l.indexOf(m.id); return i === 0 ? null : i > 0 ? l[i - 1]! : APRES[m.id] ?? l[0]!; };
export const deLHistoire = (m: Mission): boolean => HISTOIRE[m.q]!.includes(m.id);
/** Un quartier est libéré quand son histoire est finie. */
export const quartierFini = (x: Partie, n: number): boolean => gagnee(x, HISTOIRE[n]!.at(-1)!) || x.cite.vus.includes(`f${n}`);
export function quartierOuvert(x: Partie, n: number): boolean {
  if (n > 6 || x.classe !== "3e") { const l = parcoursDe(x), i = l.indexOf(n); return i === 0 || i > 0 && quartierFini(x, l[i - 1]!) || duQuartier(n).some((m) => gagnee(x, m.id)); }
  return n === 1 || quartierFini(x, n - 1) || n === 5 && quartierFini(x, 2) || duQuartier(n).some((m) => gagnee(x, m.id));
}
export function ouverte(x: Partie, id: string): boolean {
  const m = MISSIONS.find((k) => k.id === id)!, l = HISTOIRE[m.q]!, i = l.indexOf(id); if (gagnee(x, id)) return true; if (!quartierOuvert(x, m.q)) return false; if (i === 0) return true;
  if (!gagnee(x, i > 0 ? l[i - 1]! : APRES[id] ?? l[0]!)) return false; const r = equipeFixe(m); return m.genre === "tuto" || (r ? r.every((k) => connus(x).includes(k)) : connus(x).length >= 3);
}
export const suivante = (x: Partie): Mission | null => { for (const q of parcoursDe(x)) if (!quartierFini(x, q) || QUARTIERS[q - 1]!.robot.some((r) => !connus(x).includes(r))) for (const id of HISTOIRE[q]!) if (!gagnee(x, id)) return ouverte(x, id) ? MISSIONS.find((m) => m.id === id)! : null; return null; };
/** Toutes les classes commencent par la même place : quand l'histoire de la sienne est finie, on peut passer à la suivante sans rien refaire. */
export const superieure = (x: Partie): Classe | null => { const n = x.classe === "6e" ? "5e" : x.classe === "5e" ? "4e" : x.classe === "4e" ? "3e" : null; return n && parcoursDe(x).every((q) => quartierFini(x, q)) && !suivante(x) && PARCOURS[n].some((q) => !quartierFini(x, q)) ? n : null; };
export function monterEnClasse(x: Partie): void { const n = superieure(x); if (n) x.classe = n; }
/** Les missions libres qu'on peut jouer tout de suite. */
export const exploration = (x: Partie, q: number): Mission[] => duQuartier(q).filter((m) => (!deLHistoire(m) || quartierFini(x, q)) && !gagnee(x, m.id) && ouverte(x, m.id));
/** Un robot rejoint l'équipe quand la mission où il se présente est gagnée. Avant, on ne le voit nulle part. */
export const ARRIVEE: Record<Robot, string> = { miro: "m1", vecto: "1-1", pivo: "p1", compa: "c1", zoom: "z1", rayo: "r1" };
export const connus = (x: Partie): Robot[] => (Object.keys(ARRIVEE) as Robot[]).filter((r) => gagnee(x, ARRIVEE[r]) || r === "pivo" && gagnee(x, "s1"));
/** La rotation est au programme de 3e : tant qu'on ne l'a pas rencontrée aux Jardins, Pivo ne fait que des demi-tours. */
export const quarts = (x: Partie): boolean => gagnee(x, "p1");
/** En 6e et en 5e, ni translation, ni quart de tour : les défis au hasard restent sur les symétries. */
export const petits = (x: Partie): boolean => x.classe === "6e" || x.classe === "5e";

/* ── Les nouveautés de la ville : une seule à la fois, et jamais deux sans une mission entre elles ── */
export type Nouveaute = "habitants" | "briques" | "projets" | "choix" | "carte" | "garage" | "jour" | "nuit";
const victoires = (x: Partie): number => MISSIONS.filter((m) => gagnee(x, m.id)).length;
export const NOUVEAUTES: [Nouveaute, (x: Partie) => boolean][] = [
  ["carte", (x) => quartierFini(x, 1)], ["habitants", (x) => gagnee(x, "m2")], ["briques", (x) => gagnee(x, "1-3")], ["projets", (x) => gagnee(x, "m4") && enQuete(x).length > 0], ["choix", (x) => gagnee(x, "m6")],
  ["garage", (x) => (gagnee(x, "v3") || gagnee(x, "s2") || gagnee(x, "x1")) && briques(x) >= 6], ["jour", (x) => gagnee(x, "1-5") || gagnee(x, "s6") || gagnee(x, "x2")], ["nuit", (x) => quartierFini(x, 2)],
];
export const acquis = (x: Partie, k: Nouveaute): boolean => x.cite.vus.includes(`d-${k}`);
export function aDecouvrir(x: Partie): Nouveaute | null {
  const k = NOUVEAUTES.find(([n, quand]) => !acquis(x, n) && quand(x))?.[0] ?? null; return k === "carte" || victoires(x) > (x.compte["nouveaute"] ?? 0) ? k : null;
}
export function decouvrir(x: Partie, k: Nouveaute): void { if (!acquis(x, k)) x.cite.vus.push(`d-${k}`); x.compte["nouveaute"] = victoires(x); }
/** Ceux qui attendent quelque chose de l'élève, une fois qu'il sait faire. */
export const demandes = (x: Partie): { toit: Habitant[]; projet: Habitant[] } => ({ toit: acquis(x, "habitants") ? sansToit(x) : [], projet: acquis(x, "projets") ? enQuete(x) : [] });

/** Une partie commencée avant l'arrivée pas à pas : on propose de recommencer, ou de tout garder. */
const VERSION = "v4";
export const ancienne = (x: Partie): boolean => victoires(x) > 0 && !x.cite.vus.includes(VERSION);
export function garder(x: Partie): void { for (const [k, quand] of NOUVEAUTES) if (quand(x) || quartierFini(x, 1) && !["garage", "jour", "nuit"].includes(k)) decouvrir(x, k); x.cite.vus.push(VERSION); }
export function commencer(x: Partie): void { if (!x.cite.vus.includes(VERSION)) x.cite.vus.push(VERSION); }

/** Ce qui reste debout : 3 étages, moins ce que l'élève a laissé détruire. */
export interface Bilan { etages: number; pourquoi: string }
export function bilan(m: Mission | null, e: Etat, recommence: boolean, pertes = 0): Bilan {
  const S = (n: number, s: string): string => `${n} ${s}${n > 1 ? "s" : ""}`;
  if (m?.calme) return { etages: Math.max(1, 3 - pertes), pourquoi: pertes ? `${S(pertes, "étage")} perdu${pertes > 1 ? "s" : ""} en route.` : "Aucun étage perdu." };
  if (!!m && (m.genre === "casse" || m.genre === "tuto" || m.objectif?.tours === 1)) return { etages: recommence ? 2 : 3, pourquoi: recommence ? "Il a fallu t'y reprendre." : "Du premier coup." };
  const n = e.reseauMax - e.reseau; return { etages: n ? n === 1 ? 2 : 1 : 3, pourquoi: n ? `${S(n, "immeuble")} perdu${n > 1 ? "s" : ""} pendant le combat.` : "Aucun immeuble perdu." };
}

/** Un nouveau chantier peut tomber sur une construction de l'élève : elle se décale sur la case libre la plus proche. */
function degager(x: Partie): void {
  x.cite.v.forEach((v, i) => { for (const b of v.b ?? []) { if (!SITES.some((s) => s.q === i + 1 && s.x === b.x && s.y === b.y)) continue; let mieux: { x: number; y: number } | null = null, d = 99; for (let a = -COTE; a <= COTE; a++) for (let c = -COTE; c <= COTE; c++) { const n = Math.abs(a - b.x) + Math.abs(c - b.y); if (n < d && libre(v, { x: a, y: c })) { d = n; mieux = { x: a, y: c }; } } if (mieux) { b.x = mieux.x; b.y = mieux.y; } } });
}

/* ── Le coup du jour ── */
const JOUR = 86400000;
export const cleJour = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const reculer = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n, 12);
/** Le même casse-tête pour tous ceux qui connaissent les mêmes robots. Zoom et Rayo n'arrivent qu'une fois rencontrés. */
export function casseDuJour(x: Partie, d: Date): CasseTete | null {
  if (petits(x)) return null;
  const n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / JOUR), c = connus(x), va = (k: CasseTete): boolean => k.robots.every((r) => c.includes(r[0]) && (r[0] !== "pivo" || quarts(x)));
  const trois = CASSES.jours3.filter(va), quatre = CASSES.jours4.filter(va), l = trois.length && n % 2 ? trois : quatre.length ? quatre : trois; return l.length ? l[(n * 7) % l.length]! : null;
}
/** En 6e et en 5e, le coup du jour se joue sans quadrillage : une symétrie tirée au hasard, la même pour toute la classe. */
export function defiDuJour(x: Partie, d: Date): Defi | null {
  if (!petits(x) || !connus(x).length) return null; const n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / JOUR); return defiAuHasard(n * 37 + 5, x.classe === "5e" && connus(x).includes("pivo") && n % 3 > 0 ? "centre" : "axe");
}
export function serie(x: Partie, d: Date): number { let n = 0, i = x.jours[cleJour(d)] ? 0 : 1; while (x.jours[cleJour(reculer(d, i))]) { n++; i++; } return n; }

/* ── Les succès : chacun rapporte de l'XP sur le site ── */
export interface Succes { id: string; nom: string; texte: string; xp: number; fait: (x: Partie) => boolean }
const fini = (n: number) => (x: Partie): boolean => quartierFini(x, n);
export const SUCCES: Succes[] = [
  { id: "q1", nom: "Place nette", texte: "Libère la Place Blanche.", xp: 15, fait: fini(1) }, { id: "q6", nom: "De l'autre côté de l'eau", texte: "Libère le Canal.", xp: 15, fait: fini(2) }, { id: "q2", nom: "La main verte", texte: "Libère les Jardins.", xp: 15, fait: fini(3) }, { id: "q3", nom: "Marée haute", texte: "Libère les Docks.", xp: 20, fait: fini(4) },
  { id: "q4", nom: "Chef de chantier", texte: "Libère le Grand Chantier.", xp: 20, fait: fini(5) }, { id: "q5", nom: "Un plan qui a appris", texte: "Termine l'histoire.", xp: 30, fait: fini(6) }, { id: "q7", nom: "Éclat de verre", texte: "Libère la Verrerie.", xp: 20, fait: fini(7) }, { id: "q8", nom: "Bon vent", texte: "Libère le Moulin.", xp: 20, fait: fini(8) },
  { id: "boss", nom: "Poids lourd", texte: "Mets un mini-boss hors service.", xp: 15, fait: (x) => MISSIONS.some((m) => m.genre === "boss" && gagnee(x, m.id)) }, { id: "sans", nom: "Page blanche", texte: "Réussis 5 missions sans quadrillage du premier coup.", xp: 20, fait: (x) => MISSIONS.filter((m) => m.genre === "libre" && (x.etoiles[m.id] ?? 0) >= 3).length >= 5 },
  { id: "village", nom: "On se connaît tous", texte: "Atteins 20 habitants dans ta ville.", xp: 10, fait: (x) => gens(x) >= 20 }, { id: "ville", nom: "Grand ensemble", texte: "Atteins 90 habitants dans ta ville.", xp: 15, fait: (x) => gens(x) >= 90 },
  { id: "voisins", nom: "La bonne adresse", texte: "Trouve du premier coup la maison de 8 habitants.", xp: 15, fait: (x) => (x.compte["adresses"] ?? 0) >= 8 },
  { id: "coeurs", nom: "Tout le monde sourit", texte: "Fais la quête de 10 habitants.", xp: 15, fait: (x) => heureux(x) >= 10 },
  { id: "juste", nom: "Vu d'avance", texte: "Réussis 10 prévisions d'affilée.", xp: 15, fait: (x) => (x.compte["suite"] ?? 0) >= 10 },
  { id: "cent", nom: "Œil de lynx", texte: "Réussis 100 prévisions.", xp: 20, fait: (x) => x.justes >= 100 },
  { id: "ami", nom: "Tir ami", texte: "Fais détruire 10 machines par d'autres machines.", xp: 15, fait: (x) => (x.compte["ami"] ?? 0) >= 10 },
  { id: "trou", nom: "Service de nettoyage", texte: "Fais tomber 15 machines dans des trous.", xp: 10, fait: (x) => (x.compte["trou"] ?? 0) >= 15 },
  { id: "double", nom: "D'une pierre trois coups", texte: "Touche 3 machines avec une seule onde ou un seul rayon.", xp: 15, fait: (x) => (x.compte["triple"] ?? 0) >= 1 },
  { id: "planc", nom: "Il y a vingt-six lettres", texte: "Gagne une mission après avoir utilisé le plan C.", xp: 10, fait: (x) => (x.compte["planc"] ?? 0) >= 1 },
  { id: "jour", nom: "Rendez-vous", texte: "Réussis 5 coups du jour.", xp: 15, fait: (x) => Object.keys(x.jours).length >= 5 },
  { id: "nuit", nom: "Nuit blanche", texte: "Tiens 5 quartiers en Nuit blanche.", xp: 20, fait: (x) => x.nuit.record >= 5 },
  { id: "or", nom: "Jusqu'au dernier étage", texte: "Relève tous les chantiers d'un quartier, avec leurs 3 étages.", xp: 20, fait: (x) => QUARTIERS.some((q) => duQuartier(q.n).every((m) => (x.etoiles[m.id] ?? 0) >= 3)) },
];
export function nouveauxSucces(x: Partie): Succes[] { const l = SUCCES.filter((s) => !x.succes.includes(s.id) && s.fait(x)); x.succes.push(...l.map((s) => s.id)); return l; }
export const xpDe = (x: Partie): Record<string, number> => Object.fromEntries(SUCCES.filter((s) => x.succes.includes(s.id)).map((s) => [s.id, s.xp]));

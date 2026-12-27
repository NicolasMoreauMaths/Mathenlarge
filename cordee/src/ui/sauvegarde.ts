// Ce qui est enregistré dans le navigateur de l'élève. Les noms des clés et des
// champs ne doivent jamais changer : des parties sont en cours.
//   cordee-partie-v2 : l'ascension en cours
//   cordee-profil-v1 : réglages, records, rencontres, paquets débloqués, quêtes, succès
import { E, M, R } from "./contexte.ts";
import type { DefiDuJour } from "../engine/passeport.ts";
import type { Partie, Quete } from "../engine/types.ts";

const CLE_PARTIE = "cordee-partie-v2", CLE_PROFIL = "cordee-profil-v1";

function lire<T>(cle: string): T | null { try { return JSON.parse(localStorage.getItem(cle)!) as T; } catch { return null; } }
function ecrire(cle: string, v: unknown): void { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage plein ou interdit */ } }
export function oublierPartie(): void { try { localStorage.removeItem(CLE_PARTIE); } catch { /* idem */ } }

export type Profil = {
  son: boolean; vite?: boolean;
  /** niveaux de volume (rangs dans audio.json) ; absents : ceux du premier lancement */
  volumes?: { musique?: number; bruitages?: number };
  /** toucher le nom d'une cordée explique ce que c'est ; absent : non */
  definitions?: boolean;
  guide: boolean; tuto?: boolean;
  classe: string | null; choix: { difficulte: string; depart: string };
  record: { etape: number; victoires: number; parties: number; meilleure: number };
  combos: Record<string, number>; parfaites?: number;
  vus: string[]; recrutes: string[]; rivaux: Record<string, number>; rivauxVus: string[]; meteos: string[];
  /** paquets dont le déblocage a été annoncé */
  debloques: string[];
  /** « paquet|niveau » → sommet final atteint */
  succes: Record<string, boolean>;
  /** code du défi du jour → meilleur résultat */
  jour: Record<string, DefiDuJour>;
  /** l'« altitude » : mètres gravis, toutes parties confondues */
  xp: number;
  notions: Record<string, { vues: number; justes: number }>;
  /** jours d'affilée avec au moins une quête réussie */
  serie: { jour: string; n: number };
  /** succès obtenus : identifiant → jour */
  trophees: Record<string, string>;
  quetes?: { jour: string; classe: string; liste: Quete[]; trio: boolean }; nbQuetes?: number; trios?: number;
  /** ancien réglage « tous les paquets débloqués », retiré */
  tout?: unknown;
};

function profilDe(p: Partial<Profil>): Profil {
  if (typeof p.son !== "boolean") p.son = true;
  p.vus ||= [];
  p.record ||= { etape: 0, victoires: 0, parties: 0, meilleure: 0 };
  if (typeof p.guide !== "boolean") p.guide = true;
  p.combos ||= {}; p.recrutes ||= []; p.rivaux ||= {}; p.rivauxVus ||= []; p.meteos ||= []; p.debloques ||= []; p.succes ||= {}; p.jour ||= {};
  p.choix ||= { difficulte: R.parDefaut.difficulte, depart: R.parDefaut.paquet };
  delete p.tout;
  if (typeof p.xp !== "number") p.xp = 0;
  p.notions ||= {};
  p.serie ||= { jour: "", n: 0 };
  if (!p.classe || !M.ORDRE_CLASSES.includes(p.classe)) p.classe = null;
  p.trophees ||= {};
  return p as Profil;
}
export const profil = profilDe(lire<Partial<Profil>>(CLE_PROFIL) || {});
export function sauverProfil(): void { ecrire(CLE_PROFIL, profil); }

export function sauver(): void { if (E.run) ecrire(CLE_PARTIE, E.run); }
/** La partie enregistrée, si elle est lisible par cette version du jeu */
export function partieGardee(): Partie | null {
  const s = lire<Partie>(CLE_PARTIE);
  return s && s.v === 2 && s.paquet && s.phase && M.DIFFICULTES[s.difficulte] && M.PAQUETS[s.depart] ? M.migrer(s) : null;
}

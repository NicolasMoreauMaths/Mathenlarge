// Ce que le jeu retient sur l'appareil de l'élève. Les réussites par question sont partagées avec la page « Réviser plusieurs Starters à la fois ».
import type { Connu } from "./plongee.ts";

export type Amelioration = "air" | "aide" | "aimant";
export interface Partie { perles: number; record: number; plongees: number; ameliorations: Record<Amelioration, number>; peintures: string[]; peinture: string; creatures: Record<string, number[]>; gardien: number; starters: Record<string, number[]>; tuto: string[]; pages: number; gardiens: number[]; choix: "jusqua" | "un"; mission?: string; reglages: { son: number; musique: number; image: "auto" | "belle" | "rapide"; doux: boolean }; enCours?: { butin: number; profondeur: number } }
export interface Rangement { getItem(c: string): string | null; setItem(c: string, v: string): void }
const CLE = "plongee_v1", CLE_STARTERS = "starterProgress_v1";
export const PRIX: Record<Amelioration, number[]> = { air: [150, 400], aide: [100, 300], aimant: [120] };
export const PEINTURES: { id: string; nom: string; couleur: string; prix: number }[] = [
  { id: "jaune", nom: "Jaune bouée", couleur: "#ffb400", prix: 0 }, { id: "corail", nom: "Corail", couleur: "#ff5a4f", prix: 60 }, { id: "lagon", nom: "Lagon", couleur: "#19b8b0", prix: 60 },
  { id: "marine", nom: "Bleu marine", couleur: "#2b59c3", prix: 120 }, { id: "algue", nom: "Algue", couleur: "#5da130", prix: 120 }, { id: "nacre", nom: "Nacre", couleur: "#f2e6f5", prix: 250 }, { id: "abysse", nom: "Noir des abysses", couleur: "#2a2f45", prix: 400 },
];
export const neuve = (): Partie => ({ perles: 0, record: 0, plongees: 0, ameliorations: { air: 0, aide: 0, aimant: 0 }, peintures: ["jaune"], peinture: "jaune", creatures: {}, gardien: 0, starters: {}, tuto: [], pages: 0, gardiens: [], choix: "jusqua", reglages: { son: 80, musique: 55, image: "auto", doux: false } });

export class Carnet {
  partie: Partie; connus: Record<string, Connu> = {}; private ou: Rangement | undefined;
  constructor(ou?: Rangement) {
    this.ou = ou; this.partie = neuve();
    try { const p = JSON.parse(ou?.getItem(CLE) ?? "null") as Partial<Partie> | null; if (p) { const n = this.partie; this.partie = { ...n, ...p, ameliorations: { ...n.ameliorations, ...p.ameliorations }, reglages: { ...n.reglages, ...p.reglages } }; } } catch { /* données illisibles : partie neuve */ }
    for (const [id, s] of Object.entries(this.lireStarters().questionStats ?? {})) this.connus[id] = { essais: s.attempts, reussites: s.correct, vu: s.lastSeen ?? 0 };
  }
  private lireStarters(): { questionStats?: Record<string, { attempts: number; correct: number; lastSeen?: number }> } { try { return JSON.parse(this.ou?.getItem(CLE_STARTERS) ?? "null") ?? {}; } catch { return {}; } }
  garder(): void { try { this.ou?.setItem(CLE, JSON.stringify(this.partie)); } catch { /* stockage plein ou interdit : on joue quand même */ } }
  /** Compte une réponse au même endroit que la page de révisions, sans toucher à ses autres données. */
  noter(id: string, juste: boolean, maintenant = Date.now()): void {
    const s = this.lireStarters(), l = (s.questionStats ??= {}), q = (l[id] ??= { attempts: 0, correct: 0 }); q.attempts++; if (juste) q.correct++; q.lastSeen = maintenant;
    this.connus[id] = { essais: q.attempts, reussites: q.correct, vu: maintenant };
    try { this.ou?.setItem(CLE_STARTERS, JSON.stringify(s)); } catch { /* idem */ }
  }
  acheter(a: Amelioration): boolean { const p = PRIX[a][this.partie.ameliorations[a]]; if (p === undefined || p > this.partie.perles) return false; this.partie.perles -= p; this.partie.ameliorations[a]++; this.garder(); return true; }
  peindre(id: string): boolean { const c = PEINTURES.find((x) => x.id === id), p = this.partie; if (!c) return false; if (!p.peintures.includes(id)) { if (c.prix > p.perles) return false; p.perles -= c.prix; p.peintures.push(id); } p.peinture = id; this.garder(); return true; }
}

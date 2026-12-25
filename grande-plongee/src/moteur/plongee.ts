// Une plongée, sans rien d'affiché : quels passages, quel air, quel butin, et ce qui se passe quand on répond.
import { chiffre, entierVise, preparer, type Niveau, type Question } from "./questions.ts";
import { Hasard } from "./hasard.ts";

export type Genre = "coffre" | "creature" | "epave" | "regle" | "bulles" | "gardien";
export interface Rencontre { genre: Genre; questions: Question[]; valeur: number; starter: number; filon: boolean; nouvelle: boolean; reussies: number; rendues: number }
export interface Connu { essais: number; reussites: number; vu: number }
export interface Reglage { niveau: Niveau; starters: number[]; air: number; aides: number; graine: number; connus: Record<string, Connu>; creatures: number[] }
export interface Perdue { question: Question; valeur: number; zone: number }
export interface Verdict { juste: boolean; gagne: number; air: number; finie: boolean; urgence: boolean; decouverte?: number }
export type Phase = "choix" | "rencontre" | "remontee" | "fin";
export interface Zone { nom: string; de: number; a: number; valeur: number }

/** Les vraies zones de l'océan, avec leurs vraies profondeurs. */
export const ZONES: Zone[] = [
  { nom: "Zone du soleil", de: 0, a: 200, valeur: 10 }, { nom: "Zone du crépuscule", de: 200, a: 1000, valeur: 20 },
  { nom: "Zone de minuit", de: 1000, a: 4000, valeur: 35 }, { nom: "Les abysses", de: 4000, a: 6000, valeur: 60 },
];
const POIDS: Record<Genre, number> = { coffre: 1, creature: 1, regle: 1.2, bulles: 1, epave: 1, gardien: 1.5 };
/** Un thème est à retravailler comme sur la page de révisions : au moins 2 essais et moins de 70 % de réussite. */
export function themesFaibles(niveau: Niveau, connus: Record<string, Connu>): Set<string> {
  const m = new Map<string, [number, number]>();
  for (const s of niveau.starters) for (const q of s.questions) { const c = connus[q.id]; if (!c) continue; const x = m.get(q.t) ?? [0, 0]; x[0] += c.essais; x[1] += c.reussites; m.set(q.t, x); }
  return new Set([...m].filter(([, [e, r]]) => e >= 2 && r / e < 0.7).map(([t]) => t));
}

export class Plongee {
  readonly h: Hasard; readonly reglage: Reglage; readonly parZone: number; readonly total: number;
  phase: Phase = "choix"; air: number; aides: number; butin = 0; fait = 0; choix: Rencontre[] = []; rencontre?: Rencontre; etape = 0;
  perdues: Perdue[] = []; retrouvees = 0; trouvees: number[] = []; urgence = false; reussies = 0; repondues = 0; serie = 0;
  private reserve: Question[]; private faibles: Set<string>; private dejaVu = new Set<Genre>();

  constructor(r: Reglage) {
    this.reglage = r; this.h = new Hasard(r.graine); this.air = r.air; this.aides = r.aides; this.faibles = themesFaibles(r.niveau, r.connus);
    const l: { q: Question; p: number }[] = [];
    for (const s of r.niveau.starters) if (r.starters.includes(s.n)) for (const b of s.questions) {
      const c = r.connus[b.id], q = preparer(b, s.n, r.niveau, this.h, !!c && c.essais > 0);
      // D'abord ce qui n'a jamais été vu ou jamais réussi, puis les thèmes fragiles ; un peu de hasard pour que deux plongées diffèrent.
      l.push({ q, p: this.h.suivant() * 2 + (c ? (c.reussites === 0 ? 1.2 : -Math.min(1, c.reussites / 3)) : 1) + (this.faibles.has(b.t) ? 1 : 0) });
    }
    this.reserve = l.sort((a, b) => b.p - a.p).map((x) => x.q);
    const n = this.reserve.length; this.parZone = n >= 28 ? 4 : n >= 19 ? 3 : 2; this.total = this.parZone * 4;
    if (this.total > 0) this.proposer();
  }
  get zone(): number { return Math.min(3, Math.floor(this.fait / this.parZone)); }
  /** Profondeur atteinte, en mètres. */
  get profondeur(): number { return this.profondeurA(this.fait); }
  profondeurA(pas: number): number { const z = Math.min(3, Math.floor(pas / this.parZone)), t = (pas - z * this.parZone) / this.parZone, Z = ZONES[z]!; return Math.round((Z.de + (Z.a - Z.de) * t) / 5) * 5; }
  get dernier(): boolean { return this.fait === this.total - 1; }

  private faire(genre: Genre, questions: Question[]): Rencontre {
    const starter = questions[0]!.starter, filon = questions.some((q) => this.faibles.has(q.t));
    return { genre, questions, starter, filon, valeur: Math.round((ZONES[this.zone]!.valeur * POIDS[genre] * (filon ? 1.5 : 1)) / 5) * 5, reussies: 0, rendues: 0, nouvelle: genre === "creature" && !this.reglage.creatures.includes(starter) && !this.trouvees.includes(starter) };
  }
  /** Prend jusqu'à `n` questions de la réserve qui conviennent, sans les en retirer. */
  private prendre(n: number, sauf: Question[], bon: (q: Question) => boolean = () => true): Question[] { const l = this.reserve.filter((q) => !sauf.includes(q) && bon(q)); return n === 1 && l.length ? [l[Math.min(l.length - 1, this.h.entier(0, 2))]!] : l.slice(0, n); }
  private proposer(): void {
    const reste = this.total - this.fait, large = this.reserve.length - reste * 1;
    if (this.dernier) { const qs = this.prendre(3, []); this.choix = [this.faire("gardien", qs)]; return; }
    const prises: Question[] = [], sortie: Rencontre[] = [];
    // Assez de questions en réserve pour une épave (3 d'un coup) sans vider la suite ni priver le gardien des siennes.
    const epaves = large >= 4 && this.fait % this.parZone === (this.zone % 2 ? 0 : 1);
    if (epaves) { const qs = this.prendre(3, [], (q) => chiffre(q) !== undefined); if (qs.length === 3) { sortie.push(this.faire("epave", qs)); prises.push(...qs); } }
    while (sortie.length < 2) {
      const autre = sortie[0], libre = this.prendre(1, prises, (q) => !autre || q.theme !== autre.questions[0]!.theme)[0] ?? this.prendre(1, prises)[0];
      if (!libre) break;
      prises.push(libre); sortie.push(this.faire(this.genre(libre, autre?.genre), [libre]));
    }
    this.choix = this.h.melange(sortie);
  }
  private genre(q: Question, autre?: Genre): Genre {
    if (q.qcm) return "bulles";
    const connue = this.reglage.creatures.includes(q.starter) || this.trouvees.includes(q.starter);
    const l: [Genre, number][] = [["coffre", 3], ["creature", connue ? 1.2 : 5], ...(entierVise(q) !== undefined ? [["regle", 4] as [Genre, number]] : [])];
    const L = l.map(([g, p]) => [g, (g === autre ? p * 0.25 : p) * (this.dejaVu.has(g) ? 1 : 2)] as const); let t = this.h.suivant() * L.reduce((a, [, p]) => a + p, 0);
    for (const [g, p] of L) if ((t -= p) <= 0) return g;
    return "coffre";
  }
  choisir(i: number): Rencontre {
    if (this.phase !== "choix" || !this.choix[i]) throw new Error("pas de passage ici");
    const r = this.choix[i]!; this.reserve = this.reserve.filter((q) => !r.questions.includes(q)); this.dejaVu.add(r.genre);
    this.rencontre = r; this.etape = 0; this.phase = "rencontre"; return r;
  }
  get question(): Question | undefined { return this.phase === "rencontre" ? this.rencontre?.questions[this.etape] : this.phase === "remontee" ? this.perdues[0]?.question : undefined; }
  /** Vrai si l'entrée dans la zone a rendu une bulle d'air. */
  airRendu = false;
  /** Perle attrapée au passage. */
  ramasser(): void { this.butin++; }
  aider(): boolean { const q = this.question; if (!q?.aide || this.aides <= 0) return false; this.aides--; return true; }

  repondre(juste: boolean): Verdict {
    if (this.phase === "remontee") return this.retrouver(juste);
    const r = this.rencontre!; if (this.phase !== "rencontre") throw new Error("aucune question posée");
    this.repondues++; let gagne = 0;
    if (juste) { this.reussies++; this.serie++; r.reussies++; gagne = r.valeur; this.butin += gagne; }
    else { this.serie = 0; this.air--; this.perdues.push({ question: r.questions[this.etape]!, valeur: r.valeur, zone: this.zone }); }
    this.etape++;
    const v: Verdict = { juste, gagne, air: this.air, finie: this.etape >= r.questions.length, urgence: false };
    if (v.finie) {
      if (r.genre === "creature" && juste && r.nouvelle) { this.trouvees.push(r.starter); v.decouverte = r.starter; }
      // Tout juste dans une épave ou face au gardien : une prime, et une bulle d'air rendue.
      if (r.questions.length > 1 && r.reussies === r.questions.length) { this.butin += r.valeur; v.gagne += r.valeur; }
    }
    if (this.air <= 0) { this.urgence = true; v.urgence = true; v.finie = true; this.butin = Math.ceil(this.butin / 2); this.remonter(); return v; }
    if (v.finie) {
      const avant = this.zone; this.fait++; delete this.rencontre;
      if (this.fait >= this.total) this.remonter();
      else { if (this.zone > avant) { this.airRendu = this.air < this.reglage.air; this.air = Math.min(this.reglage.air, this.air + 1); this.aides++; } this.phase = "choix"; this.proposer(); if (!this.choix.length) this.remonter(); }
      v.air = this.air;
    }
    return v;
  }
  remonter(): void { delete this.rencontre; this.choix = []; this.phase = this.perdues.length ? "remontee" : "fin"; }
  /** À la remontée, plus rien à perdre : une question ratée qui revient rend son trésor si on la réussit. */
  private retrouver(juste: boolean): Verdict {
    const p = this.perdues.shift(); if (!p) throw new Error("rien à retrouver");
    if (juste) { this.butin += p.valeur; this.retrouvees++; }
    if (!this.perdues.length) this.phase = "fin";
    return { juste, gagne: juste ? p.valeur : 0, air: this.air, finie: this.phase === "fin", urgence: false };
  }
}

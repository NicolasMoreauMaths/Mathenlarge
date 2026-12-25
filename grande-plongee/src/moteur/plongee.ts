// Une plongée, sans rien d'affiché : quels passages, quel air, quel butin, et ce qui se passe quand on répond.
import { chiffre, entierVise, preparer, type Niveau, type Question } from "./questions.ts";
import { Hasard } from "./hasard.ts";
import { chiffres, valeurs } from "./leurres.ts";
import { morceler } from "./pince.ts";
import { tirer, type Mission, type Sorte } from "./missions.ts";

export type Genre = "coffre" | "creature" | "epave" | "regle" | "bulles" | "pince" | "courant" | "photo" | "gardien";
export interface Rencontre { genre: Genre; zone: number; questions: Question[]; valeur: number; starter: number; filon: boolean; nouvelle: boolean; reussies: number; rendues: number }
export interface Connu { essais: number; reussites: number; vu: number }
export interface Reglage { niveau: Niveau; starters: number[]; air: number; aides: number; graine: number; connus: Record<string, Connu>; creatures: number[] }
export interface Perdue { question: Question; valeur: number; zone: number }
export interface Verdict { juste: boolean; gagne: number; air: number; finie: boolean; urgence: boolean; decouverte?: number; vaincu?: number }
export type Phase = "choix" | "rencontre" | "remontee" | "fin";
export interface Zone { nom: string; de: number; a: number; valeur: number }

/** Les vraies zones de l'océan, avec leurs vraies profondeurs. */
export const ZONES: Zone[] = [
  { nom: "Zone du soleil", de: 0, a: 200, valeur: 10 }, { nom: "Zone du crépuscule", de: 200, a: 1000, valeur: 20 },
  { nom: "Zone de minuit", de: 1000, a: 4000, valeur: 35 }, { nom: "Les abysses", de: 4000, a: 6000, valeur: 60 },
];
const POIDS: Record<Genre, number> = { coffre: 1, creature: 1, regle: 1.2, bulles: 1, pince: 1.2, courant: 1.2, photo: 1, epave: 1, gardien: 1.5 };
/** Un thème est à retravailler comme sur la page de révisions : au moins 2 essais et moins de 70 % de réussite. */
export function themesFaibles(niveau: Niveau, connus: Record<string, Connu>): Set<string> {
  const m = new Map<string, [number, number]>();
  for (const s of niveau.starters) for (const q of s.questions) { const c = connus[q.id]; if (!c) continue; const x = m.get(q.t) ?? [0, 0]; x[0] += c.essais; x[1] += c.reussites; m.set(q.t, x); }
  return new Set([...m].filter(([, [e, r]]) => e >= 2 && r / e < 0.7).map(([t]) => t));
}

export class Plongee {
  readonly h: Hasard; readonly reglage: Reglage; readonly parZone: number; readonly total: number;
  phase: Phase = "choix"; air: number; aides: number; butin = 0; fait = 0; choix: Rencontre[] = []; rencontre?: Rencontre; etape = 0;
  perdues: Perdue[] = []; retrouvees = 0; trouvees: number[] = []; urgence = false; reussies = 0; repondues = 0; serie = 0; mission?: Mission; missionsReussies: Mission[] = []; vaincus: number[] = []; private aide = false; private donnees: Sorte[] = []; private annonces: Mission[] = [];
  private reserve: Question[]; private faibles: Set<string>; private vus = new Map<Genre, number>(); private dernierGenre?: Genre;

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
  /** Chaque zone se termine par un gardien. */
  estGardien(pas: number): boolean { return pas % this.parZone === this.parZone - 1; }
  /** Une rencontre surprise, sur le chemin : on ne s'arrête pas pour choisir. */
  surprise(pas = this.fait): boolean { return this.parZone >= 3 && pas % this.parZone === 1; }
  private epreuves(pas: number): number { return pas === this.total - 1 ? 3 : this.parZone > 3 ? 2 : 1; }
  /** Nombre de questions à garder pour la suite, après l'étape en cours. */
  private aGarder(): number { let n = 0; for (let i = this.fait + 1; i < this.total; i++) n += this.estGardien(i) ? this.epreuves(i) : 1; return n; }

  private faire(genre: Genre, questions: Question[]): Rencontre {
    const starter = questions[0]!.starter, filon = questions.some((q) => this.faibles.has(q.t));
    return { genre, zone: this.zone, questions, starter, filon, valeur: Math.round((ZONES[this.zone]!.valeur * POIDS[genre] * (filon ? 1.5 : 1)) / 5) * 5, reussies: 0, rendues: 0, nouvelle: genre === "creature" && !this.reglage.creatures.includes(starter) && !this.trouvees.includes(starter) };
  }
  /** Prend jusqu'à `n` questions de la réserve qui conviennent, sans les en retirer. */
  private prendre(n: number, sauf: Question[], bon: (q: Question) => boolean = () => true): Question[] { const l = this.reserve.filter((q) => !sauf.includes(q) && bon(q)); return n === 1 && l.length ? [l[Math.min(l.length - 1, this.h.entier(0, 2))]!] : l.slice(0, n); }
  private proposer(): void {
    if (this.estGardien(this.fait)) { this.choix = [this.faire("gardien", this.prendre(this.epreuves(this.fait), []))]; return; }
    if (this.surprise()) { const q = this.prendre(1, [])[0]; this.choix = q ? [this.faire(this.genre(q), [q])] : []; return; }
    const prises: Question[] = [], sortie: Rencontre[] = [];
    // Assez de questions en réserve pour une épave (3 d'un coup) sans vider la suite ni priver le gardien des siennes.
    const epaves = this.reserve.length - this.aGarder() >= 4 && ((this.fait % this.parZone === 0) === (this.parZone < 4 || this.zone % 2 === 1) || (this.mission?.sorte === "epave" && this.h.vrai()));
    if (epaves) { const qs = this.prendre(3, [], (q) => chiffre(q) !== undefined); if (qs.length === 3) { sortie.push(this.faire("epave", qs)); prises.push(...qs); } }
    while (sortie.length < 2) {
      const autre = sortie[0], libre = this.prendre(1, prises, (q) => !autre || q.theme !== autre.questions[0]!.theme)[0] ?? this.prendre(1, prises)[0];
      if (!libre) break;
      prises.push(libre); sortie.push(this.faire(this.genre(libre, autre?.genre), [libre]));
    }
    this.choix = this.h.melange(sortie);
  }
  private genre(q: Question, autre?: Genre): Genre {
    const connue = this.reglage.creatures.includes(q.starter) || this.trouvees.includes(q.starter);
    if (q.qcm && !q.boutons) return "bulles"; const l: [Genre, number][] = [["coffre", 2], ["creature", connue ? 1.2 : 4]]; if (q.qcm?.length === 4) l.push(["bulles", 2.5]); if (entierVise(q) !== undefined) l.push(["regle", 3]); if (morceler(q)) l.push(["pince", 12]); if (chiffres(q)) l.push(["courant", 6]); if (valeurs(q, new Hasard(1))) l.push(["photo", 4.5]);
    const L = l.map(([g, p]) => [g, (g === autre ? p * 0.25 : p) * (g === this.mission?.sorte ? 2.5 : 1) * (g === this.dernierGenre ? .06 : 1) / (1 + 1.5 * (this.vus.get(g) ?? 0))] as const); let t = this.h.suivant() * L.reduce((a, [, p]) => a + p, 0);
    for (const [g, p] of L) if ((t -= p) <= 0) return g;
    return "coffre";
  }
  choisir(i: number): Rencontre {
    if (this.phase !== "choix" || !this.choix[i]) throw new Error("pas de passage ici");
    const r = this.choix[i]!; this.reserve = this.reserve.filter((q) => !r.questions.includes(q)); this.vus.set(r.genre, (this.vus.get(r.genre) ?? 0) + 1); this.dernierGenre = r.genre;
    this.rencontre = r; this.etape = 0; this.phase = "rencontre"; return r;
  }
  get question(): Question | undefined { return this.phase === "rencontre" ? this.rencontre?.questions[this.etape] : this.phase === "remontee" ? this.perdues[0]?.question : undefined; }
  /** Vrai si l'entrée dans la zone a rendu une bulle d'air. */
  airRendu = false;
  /** Perle attrapée au passage. */
  ramasser(n = 1): void { this.butin += n; for (let i = 0; i < n; i++) this.avancer("perles"); }
  /** Un choc en route fait tomber quelques perles, jamais de l'air. */
  heurter(n = 3): number { const v = Math.min(n, this.butin); this.butin -= v; return v; }
  /** Donne une nouvelle mission s'il n'y en a pas en cours. `derniere` : celle de la plongée d'avant, pour changer. */
  donnerMission(record = 0, derniere?: Sorte): Mission | undefined {
    if (this.mission || this.phase !== "choix") return; const tete = this.reserve.slice(0, 14), themes = new Map<string, number>(); for (const q of tete) if (this.faibles.has(q.t)) themes.set(q.theme, (themes.get(q.theme) ?? 0) + 1); const theme = [...themes].find(([, n]) => n >= 4)?.[0];
    const m = tirer({ zone: this.zone, valeur: ZONES[this.zone]!.valeur, restantes: this.total - this.fait, parZone: this.parZone, pinces: this.reserve.filter((q) => morceler(q)).length, epaves: this.reserve.length - this.aGarder() >= 5, record, butin: this.butin, deja: [...this.donnees, ...(derniere ? [derniere] : [])], ...(theme ? { theme } : {}) }, this.h);
    if (m) { this.mission = m; this.donnees.push(m.sorte); } return m;
  }
  private avancer(s: Sorte, valeur?: number): void { const m = this.mission; if (!m || m.sorte !== s) return; m.fait = Math.min(m.but, valeur ?? m.fait + 1); if (m.fait < m.but) return; m.finie = true; this.butin += m.prime; this.missionsReussies.push(m); this.annonces.push(m); delete this.mission; }
  /** Mission tout juste réussie, à annoncer (une seule fois). */
  annonce(): Mission | undefined { return this.annonces.shift(); }
  aider(): boolean { const q = this.question; if (!q?.aide || this.aides <= 0) return false; this.aides--; this.aide = true; return true; }

  repondre(juste: boolean): Verdict {
    if (this.phase === "remontee") return this.retrouver(juste);
    const r = this.rencontre!; if (this.phase !== "rencontre") throw new Error("aucune question posée");
    this.repondues++; let gagne = 0; const q = r.questions[this.etape]!;
    if (juste) { this.reussies++; this.serie++; r.reussies++; gagne = r.valeur; this.butin += gagne; if (!this.aide) this.avancer("seul"); if (this.mission?.theme === q.theme) this.avancer("theme"); if (r.genre === "creature" || r.genre === "pince") this.avancer(r.genre); }
    else { this.serie = 0; this.air--; this.perdues.push({ question: r.questions[this.etape]!, valeur: r.valeur, zone: this.zone }); }
    this.avancer("serie", this.serie); this.aide = false; this.etape++;
    const v: Verdict = { juste, gagne, air: this.air, finie: this.etape >= r.questions.length, urgence: false };
    if (v.finie) {
      if (r.genre === "creature" && juste && r.nouvelle) { this.trouvees.push(r.starter); v.decouverte = r.starter; }
      // Tout juste dans une épave ou face au gardien : une prime, et une bulle d'air rendue.
      if (r.questions.length > 1 && r.reussies === r.questions.length) { this.butin += r.valeur; v.gagne += r.valeur; }
      if (r.genre === "epave" && r.reussies >= 2) this.avancer("epave");
      if (r.genre === "gardien" && r.reussies * 2 > r.questions.length) { v.vaincu = r.zone; this.vaincus.push(r.zone); this.avancer("gardien"); }
    }
    if (this.air <= 0) { this.urgence = true; v.urgence = true; v.finie = true; this.butin = Math.ceil(this.butin / 2); this.remonter(); return v; }
    if (v.finie) {
      const avant = this.zone; this.fait++; delete this.rencontre;
      if (this.fait >= this.total) this.remonter();
      else { if (this.zone > avant) { this.avancer("zone"); this.airRendu = this.air < this.reglage.air; this.air = Math.min(this.reglage.air, this.air + 1); this.aides++; } this.phase = "choix"; this.proposer(); if (!this.choix.length) this.remonter(); }
      v.air = this.air;
    }
    return v;
  }
  remonter(): void { delete this.rencontre; this.choix = []; this.phase = this.perdues.length ? "remontee" : "fin"; if (this.phase === "fin") this.arriver(); }
  /** Retour à la surface : c'est le moment de compter le butin demandé par la radio. */
  private arriver(): void { const m = this.mission; if (m?.sorte === "butin" && !this.urgence && this.butin >= m.but) this.avancer("butin", m.but); }
  /** À la remontée, plus rien à perdre : une question ratée qui revient rend son trésor si on la réussit. */
  private retrouver(juste: boolean): Verdict {
    const p = this.perdues.shift(); if (!p) throw new Error("rien à retrouver");
    if (juste) { this.butin += p.valeur; this.retrouvees++; }
    if (!this.perdues.length) { this.phase = "fin"; this.arriver(); }
    return { juste, gagne: juste ? p.valeur : 0, air: this.air, finie: this.phase === "fin", urgence: false };
  }
}

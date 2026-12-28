/** Une mission en cours : ce que l'élève touche, ce que le panneau affiche, et le récit des évènements du moteur. */
import { type Frac, type P, cle, coord, egal, frac, fracTexte, lireFrac, manhattan, nb, p } from "../moteur/geo.ts";
import { expliquer, expliquerCompa, expliquerRayo, indice, nomMachine, trajet } from "../moteur/explications.ts";
import { type Action, type Ev, type Etat, type Machine, type Robot, type Unite, MACHINES, ROBOTS, agir, annulerPas, casesRobot, casesVisees, ciblables, copie, dedans, deplacer, donnerElan, finirTour, force, imageDe, kPossibles, lourd, machines, pasDe, portee, robots, sauts, sur, transformation, trouverRobot, unite } from "../moteur/regles.ts";
import { type CasseTete, reussi } from "../moteur/casse-tete.ts";
import type { Partie } from "../moteur/progres.ts";
import { $, bouton, fraction, h, icone, riche } from "./dom.ts";
import { TUTOS, type Etape, type Vue } from "./tutos.ts";
import { achever, axe as tracerAxe, commencer } from "./traces.ts";
import { type Monde, attendre } from "./monde.ts";
import { COULEURS, VERMILLON } from "./palettes.ts";
import type { Sons } from "./sons.ts";

export interface Lancement { nom: string; but: string; etat: Etat; ciel: string; musique: string; tuto?: string; casse?: CasseTete; sorte: string; plansC: number; nuit?: boolean }
export interface Fin { gagne: boolean; etat: Etat; recommence: boolean; planC: boolean; quitte: boolean }
const POUVOIR: Record<Robot, string> = { vecto: "Translation", miro: "Symétrie axiale", pivo: "Rotation", compa: "Onde à distance", zoom: "Homothétie", rayo: "Rayon y = ax + b" };
const PHRASE: Record<Robot, string> = { vecto: "Vecto saute et emmène une machine : même trajet pour les deux.", miro: "L'axe passe par Miro. La machine passe de l'autre côté.", pivo: "Pivo est le centre. La machine tourne autour de lui.", compa: "L'onde touche tout ce qui est exactement à la distance choisie.", zoom: "Zoom est le centre. Les distances sont multipliées par le rapport.", rayo: "Le rayon suit une droite qui passe par Rayo. Il traverse tout." };
const DIT: Record<Machine, string> = { rampant: "Frappe la case juste à côté.", mortier: "Tire en cloche sur une case éloignée, par-dessus tout.", tireur: "Tire tout droit, jusqu'au premier obstacle.", drone: "Frappe deux cases voisines. Il vole : les trous ne l'arrêtent pas.", blinde: "Frappe la case à côté. Son bouclier annule le premier coup de chaque tour.", colosse: "Tire dans deux directions. Impossible à déplacer." };
const S = (n: number, m: string): string => `${n} ${m}${n > 1 ? "s" : ""}`;

export class Jeu {
  e!: Etat; private debut!: Etat; private debutTour!: Etat; private l!: Lancement; private finir!: (f: Fin) => void;
  choisi: Robot | null = null; private cible: number | null = null; private axe: "v" | "h" | "d" | "a" | null = null; private angle: 90 | -90 | 180 | null = null; private k: number | null = null; private vers: P | null = null; private prevu: P | "dehors" | null = null;
  private r2 = ""; private a = ""; private b = ""; private champ: "a" | "b" = "a"; occupe = false; private aide = false; private info: number | null = null; private infoVue = false; private message: { robot: Robot; titre: string; t: string; juste: boolean } | null = null; private note = ""; private suite = 0; private recommence = false; private planC = false; private resteC = 1; private etape = 0; private sur = false; private actions = 0; ouvert = false; private ratee: P | null = null; private couleur: "ok" | "non" | "" = "";
  private monde: Monde; private sons: Sons; private x: Partie; portraits: string; private sauver: () => void; private continuer: (() => void) | null = null;
  constructor(monde: Monde, sons: Sons, x: Partie, portraits: string, sauver: () => void) {
    this.monde = monde; this.sons = sons; this.x = x; this.portraits = portraits; this.sauver = sauver;
    const c = $("#toile"); let d: { x: number; y: number } | null = null;
    c.addEventListener("pointerdown", (v) => { d = { x: v.clientX, y: v.clientY }; }); c.addEventListener("pointerup", (v) => { if (!d || Math.hypot(v.clientX - d.x, v.clientY - d.y) > 18) return; d = null; if (this.actif()) this.toucherEcran(v.clientX, v.clientY); });
    c.addEventListener("pointermove", (v) => { if (v.pointerType === "touch" || !this.actif()) return; const q = this.caseTouchee(v.clientX, v.clientY); this.monde.survoler(q, this.prevoit() ? COULEURS[this.choisi!] : "#12151f"); const o = q && sur(this.e, q); c.style.cursor = q && (this.prevoit() || o && o.genre !== "bat" && o.genre !== "tour") ? "pointer" : ""; this.position(q); });
    c.addEventListener("pointerleave", () => { this.monde.survoler(null); this.position(null); });
    addEventListener("keydown", (v) => this.touche(v));
    $("#fin-tour").onclick = () => void this.principal(); $("#annuler").onclick = () => this.retour(); $("#plan-c").onclick = () => void this.demanderPlanC(); $("#b-indice").onclick = () => this.montrerIndice();
  }
  private actif(): boolean { return this.ouvert && !this.occupe && !this.continuer && !document.querySelector("dialog[open]") && $("#dialogue").hidden === true; }
  private position(q: P | null): void { const d = $("#coord"); d.hidden = !q || this.e.brouillard; if (q) d.textContent = coord(q); }

  jouer(l: Lancement): Promise<Fin> {
    this.l = l; this.debut = copie(l.etat); this.e = copie(l.etat); this.debutTour = copie(l.etat); this.recommence = false; this.planC = false; this.resteC = l.plansC; this.etape = 0; this.actions = 0; this.suite = 0; this.infoVue = false; this.vider(); this.message = null; this.continuer = null; this.ouvert = true; this.occupe = false;
    this.monde.menu(false); this.monde.vitesse = this.x.reglages.vite ? 1.9 : 1.15; $("#jeu").hidden = false; document.body.dataset["tuto"] = l.tuto ? "oui" : ""; this.placer(); this.poser(); this.maj(); return new Promise((ok) => { this.finir = ok; });
  }
  /** Marges de la caméra : le plan se centre dans la place que laisse le panneau. */
  placer(): void { if (!this.ouvert) return; const q = $("#panneau").getBoundingClientRect(), haut = $("#hud").getBoundingClientRect().bottom, cote = q.left > innerWidth * .3; const t = $("#tuto"); t.style.top = cote && innerHeight < 480 ? "" : `${haut + 7}px`; const bas = !cote && !t.hidden ? t.offsetHeight + 8 : 0; this.monde.placer(cote ? { h: haut, d: innerWidth - q.left, b: 6, g: 0 } : { h: haut + bas, d: 0, b: innerHeight - q.top, g: 0 }); }
  private poser(): void { this.monde.installer(this.e, this.l.ciel); this.placer(); }
  quitter(): void { this.ouvert = false; $("#jeu").hidden = true; $("#tuto").hidden = true; this.finir({ gagne: false, etat: this.e, recommence: this.recommence, planC: this.planC, quitte: true }); }
  recommencer(): void { this.recommence = this.recommence || this.actions > 0; this.e = copie(this.debut); this.debutTour = copie(this.debut); this.resteC = this.l.plansC; this.message = null; this.continuer = null; this.etape = 0; this.actions = 0; this.infoVue = false; this.vider(); this.occupe = false; this.poser(); this.maj(); }

  /* ─────────── Choisir, viser, prévoir ─────────── */
  private vider(): void { this.choisi = null; this.cible = null; this.lacher(); this.info = null; }
  private lacher(): void { this.axe = null; this.angle = null; this.k = null; this.vers = null; this.prevu = null; this.r2 = ""; this.a = ""; this.b = ""; this.champ = "a"; this.aide = false; this.note = ""; this.couleur = ""; }
  private get robot(): Unite | null { return this.choisi ? trouverRobot(this.e, this.choisi) ?? null : null; }
  private calcule(): boolean { return this.choisi === "compa" || this.choisi === "rayo"; }
  /** L'action telle qu'elle est réglée ; null s'il manque quelque chose. */
  private action(): Action | null {
    if (this.cible === null || !this.choisi) return null; const c = this.cible;
    switch (this.choisi) {
      case "vecto": return this.vers ? { robot: "vecto", cible: c, vers: this.vers } : null; case "miro": return this.axe ? { robot: "miro", cible: c, axe: this.axe } : null; case "pivo": return this.angle ? { robot: "pivo", cible: c, angle: this.angle } : null; case "zoom": return this.k !== null ? { robot: "zoom", cible: c, k: this.k } : null;
      case "compa": return this.r2 && Number(this.r2) > 0 ? { robot: "compa", r2: Number(this.r2) } : null; case "rayo": { const a = lireFrac(this.a), b = lireFrac(this.b); return a && b ? { robot: "rayo", a, b } : null; }
    }
  }
  private prevoit(): boolean { return this.cible !== null && !this.calcule() && (this.choisi === "vecto" || !!this.action()); }
  private pret(): boolean { return !!this.action() && (this.calcule() || this.prevu !== null) && !this.entre(); }
  /** L'image de Zoom tombe entre deux cases : action impossible. */
  private entre(): boolean { const a = this.action(); if (a?.robot !== "zoom") return false; const i = imageDe(this.e, a)!; return !Number.isInteger(i.x) || !Number.isInteger(i.y); }
  private cachee(u: Unite): boolean { return u.genre === "machine" && !this.monde.estVisible(u.id); }

  /** Un robot est choisi : une machine dont on touche la case passe avant le robot qui la cache en partie. */
  private caseTouchee(x: number, y: number): P | null {
    if (this.prevoit() && (this.choisi !== "vecto" || this.vers)) return this.monde.caseA(x, y, false);
    if (this.robot && !this.robot.agi && this.cible === null) { const sol = this.monde.caseA(x, y, false); if (sol && sur(this.e, sol)?.genre === "machine") return sol; }
    return this.monde.caseA(x, y, true, this.robot?.id);
  }
  private toucherEcran(x: number, y: number): void {
    // En prévision, on vise le sol ; sinon on accepte de toucher le corps d'une unité
    const c = this.caseTouchee(x, y); if (c) this.toucher(c); else if (this.cible === null && this.choisi) { this.vider(); this.maj(); }
  }
  toucher(c: P): void {
    const o = sur(this.e, c), u = this.robot; this.note = ""; this.couleur = "";
    if (o && this.cachee(o)) { this.monde.reveler(o.id); this.sons.fx("bouche"); this.note = `Trouvé : ${nomMachine(o)} en ${coord(c)}.`; this.couleur = "ok"; this.monde.menacer(this.e); this.info = o.id; if (!u || this.cible !== null && !(this.prevoit() && (this.choisi !== "vecto" || this.vers))) return this.maj(); }
    if (this.prevoit()) {
      if (this.choisi === "vecto" && !this.vers) { if (sauts(this.e).some((s) => egal(s, c))) { this.vers = c; this.sons.fx("choix"); } else { this.note = "Vecto ne peut pas atterrir là. Choisis une case orange, libre."; this.couleur = "non"; this.sons.fx("refus"); } return this.maj(); }
      if (this.entre()) return; this.prevu = c; this.sons.fx("fantome"); return this.maj();
    }
    if (o?.genre === "robot") { this.choisir(this.choisi === o.type ? null : o.type as Robot); return; }
    if (u && !u.agi && o?.genre === "machine") { this.viser(o); return; }
    if (o?.genre === "machine" && this.cible === null) { this.info = o.id; this.infoVue = true; this.choisi = null; this.sons.fx("choix"); return this.maj(); }
    if (u && this.cible === null) {
      const k = casesRobot(this.e, u); if (k.get(cle(c))?.length) { void this.marcher(u, c); return; }
      if (this.e.brouillard && !o) { this.note = `Rien en ${coord(c)}.`; this.sons.fx("refus"); return this.maj(); }
      this.choisi = null; this.info = null; return this.maj();
    }
    if (this.e.brouillard && !o) { this.note = `Rien en ${coord(c)}.`; this.sons.fx("refus"); } this.info = null; this.maj();
  }
  choisir(r: Robot | null): void { if (this.occupe || this.continuer) return; this.vider(); if (r && !trouverRobot(this.e, r)) return; this.choisi = r; this.sons.fx(r ? "choix" : "ferme"); this.maj(); }
  private viser(m: Unite): void {
    const u = this.robot!, r = this.choisi!, d = manhattan(u, m), q = portee(this.e, r); let non = "";
    if (lourd(m) && r !== "compa" && r !== "rayo") non = "Le Colosse est trop lourd pour être déplacé. Utilise les autres machines contre lui.";
    else if (d > q) non = `Trop loin : le ${nomMachine(m)} est à ${S(d, "case")}, ${ROBOTS[r].nom} vise à ${q} cases au plus.`; else if (r === "rayo" && m.x === u.x) non = "Une droite verticale ne s'écrit pas y = ax + b. Rayo doit changer de colonne.";
    if (non) { this.note = non; this.couleur = "non"; this.info = m.id; this.infoVue = true; this.sons.fx("refus"); return this.maj(); }
    this.lacher(); this.cible = m.id; this.info = null; this.sons.fx("choix"); this.maj();
  }
  private async marcher(u: Unite, c: P): Promise<void> { const ev = deplacer(this.e, u.id, c); if (!ev.length) return; this.occupe = true; this.sons.fx("pas"); await this.raconter(ev, this.e); this.occupe = false; this.maj(); }
  /** Retour d'un cran : prévision, réglage, cible, déplacement, sélection. */
  retour(): void {
    if (this.occupe || this.continuer || !this.choisi) return; this.sons.fx("ferme"); this.note = "";
    if (this.prevu !== null) this.prevu = null; else if (this.vers) this.vers = null; else if (this.cible !== null) { this.cible = null; this.lacher(); } else { const u = this.robot!; if (u.depart && annulerPas(this.e, u.id)) { this.monde.poser(u.id, u); } else this.choisi = null; } this.maj();
  }
  private montrerIndice(): void { if (this.cible === null || !this.actif()) return; this.aide = true; this.sons.fx("ouvre"); this.maj(); $(".indice").scrollIntoView({ block: "nearest" }); }

  /* ─────────── Agir ─────────── */
  private async principal(): Promise<void> {
    if (this.continuer) { const c = this.continuer; this.continuer = null; c(); return; }
    if (!this.actif()) return; if (this.cible !== null) { if (this.pret()) await this.lancer(); return; }
    const restent = robots(this.e).filter((r) => !r.agi).length; if (restent && !this.sur && machines(this.e).length) { this.sur = true; this.sons.fx("tick"); this.maj(); setTimeout(() => { if (this.sur && this.ouvert) { this.sur = false; this.maj(); } }, 3500); return; }
    await this.terminer();
  }
  private async lancer(): Promise<void> {
    const a = this.action()!, avant = copie(this.e), r = this.choisi!, m = unite(this.e, this.cible!)!, aide = this.aide; let juste = false, t = "", titre = "";
    if (a.robot === "compa") { juste = (m.x - this.robot!.x) ** 2 + (m.y - this.robot!.y) ** 2 === a.r2; if (!juste) t = expliquerCompa(avant, m, a.r2); }
    else if (a.robot === "rayo") { const u = this.robot!, ok = (q: P): boolean => q.y * a.a.d * a.b.d === a.a.n * q.x * a.b.d + a.b.n * a.a.d; juste = ok(u) && ok(m); if (!juste) t = expliquerRayo(avant, m, a.a, a.b); }
    else { const i = imageDe(this.e, a)!, dehors = !dedans(this.e, i); juste = this.prevu === "dehors" ? dehors : !!this.prevu && egal(this.prevu, i); if (!juste) t = expliquer(avant, a, this.prevu === "dehors" ? null : this.prevu); }
    this.actions++; this.occupe = true; this.info = null; this.monde.nettoyerTraces(); this.monde.effacer(); this.monde.fantome(null, null); if (a.robot !== "compa" && a.robot !== "rayo" && this.prevu && this.prevu !== "dehors") this.monde.fantome(m.id, this.prevu, COULEURS[r]); this.maj();
    const elan = this.e.elan, ev = agir(this.e, a, aide ? null : juste); if (aide) { this.e.essais++; if (juste) this.e.justes++; }
    this.x.essais++; if (juste) { this.x.justes++; this.suite++; this.x.compte["suite"] = Math.max(this.x.compte["suite"] ?? 0, this.suite); } else this.suite = 0;
    if (a.robot === "compa" || a.robot === "rayo") { const n = ev.filter((q) => q.t === "degats" && unite(avant, q.id)?.genre === "machine").length; if (n >= 3) this.x.compte["triple"] = 1; }
    achever(this.monde, avant, a, { x: m.x, y: m.y }); await this.raconter(ev, avant, a); this.sons.fx(juste ? "juste" : "faux"); this.monde.fantome(null, null);
    if (this.e.elan > elan) this.sons.fx("elan");
    if (juste) titre = this.e.elan > elan ? "Prévision juste : un Élan gagné !" : "Prévision juste"; else titre = a.robot === "rayo" ? "Le rayon ne part pas sur la cible" : a.robot === "compa" ? "L'onde passe à côté" : "L'image n'était pas là";
    this.sauver(); this.ratee = !juste && this.prevu && this.prevu !== "dehors" ? this.prevu : null; this.cible = null; this.lacher(); const u = trouverRobot(this.e, r); if (u) this.monde.fini(u.id, u.agi);
    this.monde.menacer(this.e); this.message = { robot: r, titre, t, juste }; if (juste) { this.maj(); await attendre(this.e.elan > elan ? 1400 : 850); } else { this.maj(); await new Promise<void>((ok) => { this.continuer = ok; this.maj(); }); }
    this.message = null; this.monde.nettoyerTraces(); this.occupe = false; this.choisi = null; if (this.e.fini) { await this.conclure(); return; } this.maj();
  }
  private async terminer(): Promise<void> {
    this.sur = false; this.vider(); this.occupe = true; this.monde.effacer(); this.monde.menacer(this.e, null, true); this.maj(); this.sons.fx("tour"); const avant = copie(this.e); const ev = finirTour(this.e);
    await this.raconter(ev, avant); if (this.e.fini) { this.occupe = false; await this.conclure(); return; }
    this.monde.ranger(this.e); this.monde.echelleNormale(this.e.unites.map((u) => u.id)); this.monde.voiler(); for (const r of robots(this.e)) this.monde.fini(r.id, false); this.debutTour = copie(this.e); this.occupe = false; this.maj(); this.bandeau(`Tour ${this.e.tour}`);
  }
  private async conclure(): Promise<void> {
    if (this.l.casse && this.e.fini === "gagne" && !reussi(this.l.casse, this.e)) this.e.fini = "perdu";
    const gagne = this.e.fini === "gagne"; this.occupe = true; this.maj(); if (gagne) this.monde.feter(); await attendre(gagne ? 1100 : 700); this.ouvert = false; $("#tuto").hidden = true;
    this.finir({ gagne, etat: this.e, recommence: this.recommence || this.planC, planC: this.planC, quitte: false });
  }
  get planCPossible(): boolean { return this.resteC > 0 && this.debutTour.tour > 1; }
  /** Plan C : on rejoue le tour depuis son début. */
  reprendreTour(): void { this.resteC--; this.planC = true; this.e = copie(this.debutTour); this.message = null; this.continuer = null; this.vider(); this.ouvert = true; this.occupe = false; $("#jeu").hidden = false; this.sons.fx("elan"); this.poser(); this.maj(); this.bandeau("Plan C"); }
  reprendre(): Promise<Fin> { this.reprendreTour(); return new Promise((ok) => { this.finir = ok; }); }
  private async demanderPlanC(): Promise<void> { if (!this.actif()) return; if (this.l.plansC > 9) { this.recommencer(); this.sons.fx("ouvre"); return; } if (this.resteC > 0) this.reprendreTour(); }
  private bandeau(t: string): void { const b = $("#bandeau"); b.textContent = t; b.hidden = false; b.classList.remove("va"); void b.offsetWidth; b.classList.add("va"); setTimeout(() => { b.hidden = true; }, 1300); }

  /* ─────────── Raconter ─────────── */
  private async raconter(ev: Ev[], avant: Etat, a?: Action): Promise<void> {
    const m = this.monde, s = this.sons; let sorties = 0, attaquant = -1; const T = a ? transformation(avant, a) : null; const attente: Promise<void>[] = []; const sorte = a && a.robot !== "compa" && a.robot !== "rayo" ? a.robot : null;
    const bouger = async (q: Extract<Ev, { t: "arrive" | "choc" | "chute" | "cage" }>): Promise<void> => {
      const o = { centre: T!.centre, lin: T!.lin, ...(a?.robot === "pivo" ? { angle: a.angle } : {}), ...(a?.robot === "zoom" ? { k: a.k } : {}) };
      if (q.t === "arrive") return m.transporter(q.id, q.de, q.vers, sorte!, o); if (q.t === "choc") { await m.transporter(q.id, q.de, q.vers, sorte!, { ...o, facteur: .82 }); s.fx("choc"); return m.choc(q.id, q.de, q.vers, q.contre); }
      await m.transporter(q.id, q.de, q.vers, sorte!, o); if (q.t === "chute") { s.fx("chute"); return m.tomber(q.id, q.vers); } s.fx("cage"); m.eclats(m.acteur(q.id)?.g.position.clone().setY(.4) ?? ({} as never), "#5ad1ff", 18); return m.mourir(q.id);
    };
    for (let i = 0; i < ev.length; i++) {
      const q = ev[i]!; if (attente.length && q.t !== "arrive" && q.t !== "choc" && q.t !== "chute" && q.t !== "cage" && !(q.t === "mort" && ev[i - 1]?.t === "chute")) await Promise.all(attente.splice(0));
      switch (q.t) {
        case "pas": { const u = unite(this.e, q.id); if (!avant.unites.some((x) => x.id === q.id && x.genre === "robot") && u && !this.cachee(u)) s.fx("pas", 1.3); await m.marcher(q.id, q.chemin); break; }
        case "transfo": { s.fx({ vecto: "saut", miro: "pli", pivo: "tourne", zoom: a?.robot === "zoom" && Math.abs(a.k) < 1 ? "reduit" : "zoom" }[sorte!]); m.jouer(m.acteur(q.robot), sorte === "vecto" ? "saut" : "action"); if (a?.robot === "vecto") attente.push(m.transporter(q.robot, T!.centre, a.vers, "vecto", { centre: T!.centre, lin: T!.lin })); break; }
        case "arrive": case "choc": case "cage": attente.push(bouger(q)); break;
        case "chute": if (sorte) attente.push(bouger(q)); else { s.fx("chute"); await m.tomber(q.id, q.vers); } if (avant.unites.find((x) => x.id === q.id)?.genre === "machine") this.x.compte["trou"] = (this.x.compte["trou"] ?? 0) + 1; break;
        case "onde": { const u = unite(avant, q.id)!; s.fx("onde"); m.jouer(m.acteur(q.id), "action"); await m.onde(u, q.r2, COULEURS.compa); break; }
        case "rayon": { m.jouer(m.acteur(q.id), "action"); if (q.passe) { s.fx("rayon"); await m.rayonner(q.a.n / q.a.d, q.b.n / q.b.d, COULEURS.rayo); } else await attendre(500); break; }
        case "degats": { const u = avant.unites.find((x) => x.id === q.id) ?? unite(this.e, q.id); s.fx(q.bloque ? "bouclier" : "choc", u?.genre === "robot" ? 1.3 : 1); m.degats(q.id, q.n, q.pv, q.bloque); if (attaquant >= 0) await attendre(160); break; }
        case "mort": { const u = avant.unites.find((x) => x.id === q.id); if (attaquant >= 0 && attaquant !== q.id && u?.genre === "machine") this.x.compte["ami"] = (this.x.compte["ami"] ?? 0) + 1; if (m.acteur(q.id)?.g.visible) { s.fx(u?.genre === "bat" || u?.genre === "tram" ? "effondre" : "boum"); await m.mourir(q.id); } else void m.mourir(q.id); break; }
        case "attaque": { attaquant = q.id; const u = avant.unites.find((x) => x.id === q.id); s.fx(u?.type === "mortier" ? "obus" : "tir"); await m.attaquer(q.id, q.cases, q.ligne, u?.type ?? ""); break; }
        case "bouche": { attaquant = -1; sorties++; s.fx("bouche"); m.secouer(.15); await attendre(200); break; }
        case "sort": { attaquant = -1; const u = unite(this.e, q.id), c = avant.emergences[sorties++]!; const g: Unite = { ...(u ?? { id: q.id, genre: "machine", type: c.type, pv: 1, max: 1, echelle: 1, bouclier: false, bouge: false, agi: false, depart: null, att: null, x: 0, y: 0 }), x: c.x, y: c.y, att: null }; s.fx("sortie"); await m.sortir(g); break; }
        case "tram": attaquant = -1; if (q.chemin.length || q.sorti) { s.fx("tour", .7); await m.rouler(q.id, q.chemin, q.sorti); } if (q.bloque) this.bandeau("Le tram est bloqué !"); break;
        case "effondre": attaquant = -1; s.fx("effondre", .7); await m.effondrer(q.cases); break;
        case "tour": attaquant = -1; m.voiler(); m.echelleNormale(this.e.unites.map((u) => u.id)); await attendre(150); break;
        case "alerte": this.jauges(); break;
      }
    }
    await Promise.all(attente);
  }

  /* ─────────── Affichage ─────────── */
  maj(): void { if (!this.ouvert) return; this.jauges(); this.marques(); this.panneau(); this.pasAPas(); }
  private jauges(): void {
    const e = this.e, o = e.objectif; $("#m-nom").textContent = this.l.nom; $("#m-but").textContent = this.l.but;
    const j = $("#jauges"); j.replaceChildren(); const un = this.l.plansC > 9 && !!o && o.tours === 1;
    j.append(h("span.jauge", { title: "Tours" }, icone("sablier"), un ? "Un seul tour" : `Tour ${e.tour} sur ${o.tours}`));
    if (o.sorte === "cages") j.append(h("span.jauge.bleue", { title: "Machines capturées" }, icone("cadre"), `${e.pris} sur ${o.nombre}`)); const col = e.unites.find((u) => u.type === "colosse"); if (col) j.append(h("span.jauge.rouge", { title: "Colosse" }, icone("crane"), `${col.pv} sur ${col.max}`));
    j.append(h("span.jauge.reseau", { title: "Immeubles qu'on peut encore perdre avant la défaite", "aria-label": `${e.reseau} sur ${e.reseauMax}` }, icone("immeuble"), h("i.pts", {}, ...Array.from({ length: Math.min(8, e.reseauMax) }, (_, i) => h(i < e.reseau ? "i.on" : "i")))));
    if (robots(e).length > 1 && !this.l.casse) j.append(h("span.jauge.elan", { title: "4 prévisions justes donnent un Élan : un robot peut rejouer" }, icone("eclair"), h("i.pts", {}, ...Array.from({ length: 4 }, (_, i) => h(i < e.jauge ? "i.on" : "i"))), e.elan ? h("b", {}, `× ${e.elan}`) : null));
  }
  private marques(): void {
    const e = this.e, m = this.monde, u = this.robot; if (this.occupe && !this.message) { m.effacer(); return; } m.effacer(); if (!this.message) m.nettoyerTraces(); else if (this.ratee) m.marquer([this.ratee], "fantome", "#8a92a3");
    if (e.cages.length) m.marquer(e.cages, "cage", "#1aa7ff"); if (e.emergences.length) m.marquer(e.emergences, "sortie", VERMILLON); const f = e.effondre[0]; if (f?.length && !this.occupe) m.marquer(f, "fissure", "#5b3a2a"); if (this.message) return;
    m.menacer(e, this.info ?? this.cible);
    const v = this.vue(), et = this.etapeActuelle(), ou = et?.ou?.(v); if (ou) m.marquer([ou], "choix", "#ffc21a");
    if (this.info !== null) { const k = unite(e, this.info); if (k) m.marquer([k], "choix", VERMILLON); }
    if (!u) { m.fantome(null, null); return; }
    const c = COULEURS[this.choisi!]; m.marquer([u], "choix", c); if (u.agi) return;
    if (this.cible === null) { m.fantome(null, null); const l = [...casesRobot(e, u).entries()].filter(([, x]) => x.length).map(([k]) => { const [x, y] = k.split(",").map(Number); return p(x!, y!); }); if (l.length) { m.marquer(l, "aller", "#3d7bff"); if (e.brouillard) m.marquer(machines(e).filter((k) => this.cachee(k) && manhattan(k, u) <= pasDe(e, this.choisi!)), "aller", "#3d7bff"); } m.marquer(ciblables(e, this.choisi!).filter((k) => !this.cachee(k)), "cible", VERMILLON); return; }
    const t = unite(e, this.cible); if (!t) return; m.marquer([t], "cible", VERMILLON); if (this.choisi === "vecto" && !this.vers) m.marquer(sauts(e), "saut", "#ff9a1f"); if (this.vers) { m.marquer([this.vers], "choix", c); m.trace(u, this.vers, c, .08); }
    if (this.choisi === "miro" && this.axe) tracerAxe(m, e, u, this.axe); if (this.aide) commencer(m, e, { robot: this.choisi!, ...(this.vers ? { vers: this.vers } : {}), ...(this.axe ? { axe: this.axe } : {}), ...(this.angle ? { angle: this.angle } : {}), ...(this.k !== null ? { k: this.k } : {}) } as Parameters<typeof commencer>[2], t);
    m.fantome(this.prevu && this.prevu !== "dehors" ? t.id : null, this.prevu && this.prevu !== "dehors" ? this.prevu : null, c);
  }
  portrait(r: string): HTMLElement { return h(`span.portrait.p-${r}`, { "aria-hidden": "true" }, h("img", { src: `${this.portraits}${r}.webp`, alt: "", draggable: "false" })); }
  private panneau(): void {
    const e = this.e, u = this.robot, vise = this.cible !== null; const pan = $("#panneau"); pan.classList.toggle("vise", vise && !this.message); pan.classList.toggle("parle", !!this.message);
    $("#equipe").replaceChildren(...["vecto", "miro", "pivo", "compa", "zoom", "rayo"].map((r) => trouverRobot(this.debut, r as Robot)).filter((x): x is Unite => !!x).map((d) => {
      const r = d.type as Robot, x = trouverRobot(e, r); return h(`button.equipier.p-${r}${this.choisi === r ? ".choisi" : ""}${x?.agi ? ".agi" : ""}${x ? "" : ".hs"}`, { type: "button", disabled: !x || this.occupe, onclick: () => this.choisir(this.choisi === r ? null : r), "aria-pressed": String(this.choisi === r) }, this.portrait(r), h("b", {}, ROBOTS[r].nom), h("span.vies", { "aria-label": x ? `${x.pv} points de vie sur ${x.max}` : "en panne" }, ...Array.from({ length: d.max }, (_, i) => h(x && i < x.pv ? "i.on" : "i"))), h("small", {}, !x ? "En panne" : x.agi ? "A joué" : x.bouge ? "A marché" : "Prêt"));
    }));
    const z = $("#action"); z.replaceChildren(); const dire = (...c: Parameters<typeof h>[2][]): void => { z.append(h("p.consigne", {}, ...c)); };
    if (this.message) { const g = this.message; z.append(h(`div.bulle${g.juste ? ".juste" : ".faux"}`, {}, this.portrait(g.robot), h("div", {}, h("h3", {}, g.titre), g.t ? h("p", {}, g.t) : null))); }
    else if (this.occupe) { z.append(h("p.consigne.attente", {}, "…")); if (machines(e).length && !e.brouillard) z.append(this.ordre()); }
    else if (!u) {
      const k = this.info !== null ? unite(e, this.info) : undefined; if (k) z.append(this.fiche(k)); else { if (e.brouillard) z.append(this.radio()); const reste = robots(e).filter((r) => !r.agi).length; dire(reste ? "Choisis un robot, ou touche une machine pour lire ce qu'elle prépare." : e.elan && robots(e).length > 1 ? "Tous les robots ont joué. Tu as un Élan : choisis un robot pour le faire rejouer." : "Tous les robots ont joué. Termine le tour."); }
    } else if (u.agi) { z.append(this.entete(this.choisi!)); if (e.elan > 0 && !this.l.casse) z.append(bouton("large.elan", () => { donnerElan(e, u.id); this.monde.fini(u.id, false); this.sons.fx("elan"); this.maj(); }, icone("eclair"), `Dépenser un Élan : ${ROBOTS[this.choisi!].nom} rejoue`)); else dire(`${ROBOTS[this.choisi!].nom} a déjà joué ce tour-ci.`, robots(e).length > 1 && !this.l.casse ? " 4 prévisions justes donnent un Élan pour rejouer." : ""); }
    else if (!vise) { z.append(this.entete(this.choisi!)); if (e.brouillard) z.append(this.radio()); const marche = casesRobot(e, u).size > 1, c = ciblables(e, this.choisi!).length; dire(marche ? "Touche une case bleue pour marcher. " : e.fige ? "Batterie à plat : il agit depuis sa case. " : "", e.brouillard ? "Touche la case d'une machine pour la repérer, puis vise-la." : c ? "Touche une machine entourée pour la viser." : `Aucune machine à portée (${portee(e, this.choisi!) > 50 ? "partout" : S(portee(e, this.choisi!), "case")}).`); }
    else z.append(this.viseur());
    if (!this.message && !this.occupe && !vise && this.info === null && !e.brouillard && machines(e).length) z.append(this.ordre());
    if (this.note) z.append(h(`p.note${this.couleur ? `.${this.couleur}` : ""}`, { role: "status" }, this.note));
    // Les commandes du bas
    const f = $("#fin-tour") as HTMLButtonElement; f.className = ""; f.disabled = false; if (this.continuer) { f.classList.add("suite"); f.replaceChildren("Compris", icone("suite")); } else if (vise && !this.message) { f.classList.add("lancer"); f.disabled = !this.pret() || this.occupe; f.replaceChildren(icone("jouer"), "Lancer"); }
    else { f.disabled = this.occupe; const n = robots(e).filter((r) => !r.agi).length; f.replaceChildren(this.sur ? `Sûr ? ${n > 1 ? `${n} robots n'ont` : "1 robot n'a"} pas joué` : "Terminer le tour", icone("fin")); if (this.sur) f.classList.add("sur"); else if (!n && !e.elan) f.classList.add("invite"); }
    const an = $("#annuler") as HTMLButtonElement; an.disabled = this.occupe || !this.choisi; an.querySelector("span")!.textContent = this.cible === null && u?.depart && !u.agi ? "Annuler" : "Retour"; const pc = $("#plan-c") as HTMLButtonElement, un = this.l.plansC > 9; pc.disabled = this.occupe || (un ? this.actions === 0 && !robots(e).some((r) => r.bouge) : this.resteC < 1 || this.actions === 0 && cle(p(e.tour, 0)) === cle(p(this.debutTour.tour, 0)) && !robots(e).some((r) => r.agi || r.bouge)); pc.replaceChildren(icone("recommencer"), h("span", {}, un ? "Recommencer" : "Plan C")); pc.title = un ? "Reprendre depuis le début" : "Rejouer ce tour depuis le début (une fois par mission)";
    const ind = $("#b-indice") as HTMLButtonElement; ind.hidden = !vise || !!this.message; ind.disabled = this.aide || this.occupe;
  }
  private entete(r: Robot): HTMLElement { return h("div.entete", {}, h("div", {}, h("h3", {}, ROBOTS[r].nom, h("small", {}, POUVOIR[r])), h("p", {}, PHRASE[r]))); }
  /** Ce que l'attaque annoncée va toucher, en toutes lettres. */
  private vises(k: Unite): string {
    const mot = (x: Unite): string => (x.genre === "bat" ? "un immeuble" : x.genre === "robot" ? ROBOTS[x.type as Robot].nom : x.genre === "tram" ? "le tram" : x.genre === "tour" ? "un réservoir (intact)" : `le ${nomMachine(x)}`);
    return [...new Set(casesVisees(this.e, k).map((x) => sur(this.e, x)).filter((x): x is Unite => !!x && x !== k).map(mot))].join(" et ");
  }
  private fiche(k: Unite): HTMLElement {
    const n = force(k), t = k.type as Machine, rang = machines(this.e).indexOf(k) + 1;
    return h("div.fiche", {}, h("h3", {}, MACHINES[t].nom, h("small", {}, `${S(k.pv, "point")} de vie`)), h("p", {}, DIT[t]), k.att ? h("p", {}, h("b", {}, n ? `Va enlever ${S(n, "point")}` : "Trop petit pour faire mal"), n ? ` : ${this.vises(k) || "personne sur sa trajectoire"}.` : ".", ` Attaque en ${rang === 1 ? "1re" : `${rang}e`} position.`) : h("p", {}, "Ne prépare rien ce tour-ci."));
  }
  /** Sur grand écran : l'ordre des attaques annoncées. Survoler une ligne montre la machine sur le plan. */
  private ordre(): HTMLElement {
    return h("div.ordre", {}, h("h3", {}, "Leurs attaques, dans l'ordre"), h("ol", {}, ...machines(this.e).map((k) => {
      const n = k.att ? force(k) : 0, v = n ? this.vises(k) : "", degats = !!v && v !== "un réservoir (intact)", mal = v.split(" et ").some((x) => !/^le (?!tram)|réservoir|^$/.test(x)); const li = h(`li${mal ? ".mal" : degats ? ".bien" : ""}`, {}, h("b", {}, nomMachine(k), h("i", {}, coord(k))), h("span", {}, degats ? `${mal ? "vise" : "va frapper"} ${v}` : n ? "ne touchera rien" : "ne prépare rien"), h("em", {}, degats ? `−${n}` : ""));
      li.addEventListener("pointerenter", () => this.monde.survoler(p(k.x, k.y), "#ff3b1f")); li.addEventListener("pointerleave", () => this.monde.survoler(null)); return li;
    })));
  }
  private radio(): HTMLElement { return h("div.radio", {}, h("b", {}, icone("radio"), "Radio"), ...machines(this.e).map((k) => h(`span${this.cachee(k) ? "" : ".vu"}`, {}, `${nomMachine(k)} `, h("i", {}, coord(k))))); }
  private viseur(): HTMLElement {
    const r = this.choisi!, t = unite(this.e, this.cible!)!, z = h("div.viseur"); const nom = nomMachine(t); const etape = (s: string): void => { z.append(h("p.consigne", {}, ...riche(s))); };
    const choix = (l: { v: string; actif: boolean; dessin: Node; nom: string; clic: () => void; non?: boolean }[]): void => { z.append(h("div.choix", { role: "group" }, ...l.map((x) => h(`button${x.actif ? ".actif" : ""}`, { type: "button", "aria-pressed": String(x.actif), disabled: x.non, onclick: () => { x.clic(); this.prevu = null; this.sons.fx("clic"); this.maj(); } }, x.dessin, h("span", {}, x.nom))))); };
    if (r === "miro") choix(([["v", "Vertical"], ["h", "Horizontal"], ["d", "Montant"], ["a", "Descendant"]] as const).map(([v, n]) => ({ v, nom: n, actif: this.axe === v, dessin: dessinAxe(v), clic: () => { this.axe = v; } })));
    if (r === "pivo") choix(([[90, "90° antihoraire"], [-90, "90° horaire"], [180, "180°"]] as const).map(([v, n]) => ({ v: String(v), nom: n, actif: this.angle === v, dessin: dessinAngle(v), clic: () => { this.angle = v; } })));
    if (r === "zoom") choix(kPossibles(this.e).map((v) => ({ v: String(v), nom: Math.abs(v) > 1 ? "2 fois plus loin" : Math.abs(v) < 1 ? "2 fois plus près" : "même distance", actif: this.k === v, dessin: h("b.k", {}, v < 0 ? "−" : "", Math.abs(v) === .5 ? fraction("1", "2") : String(Math.abs(v))), clic: () => { this.k = v; } })));
    if (r === "compa") { etape(`Distance entre Compa et le **${nom}** :`); const n = Number(this.r2), q = Math.sqrt(n); z.append(h("div.saisie", {}, h("span.racine", {}, h("i", {}, "√"), h("output.champ.actif", {}, this.r2 || h("em", {}, "?"))), h("span.vaut", {}, n > 0 ? `${Number.isInteger(q) ? "=" : "≈"} ${nb(Math.round(q * 10) / 10)} ${q >= 2 ? "cases" : "case"}` : "")), this.pave([..."1234567890"])); }
    else if (r === "rayo") { etape(`Droite qui passe par Rayo et le **${nom}** :`); const ch = (c: "a" | "b", v: string): HTMLElement => { const f = /^(−?\d+)\/(\d+)$/.exec(v); return h(`button.champ${this.champ === c ? ".actif" : ""}`, { type: "button", "aria-label": c, onclick: () => { this.champ = c; this.maj(); } }, f ? fraction(f[1]!, f[2]!) : v || h("em", {}, c)); }; z.append(h("div.saisie.droite", {}, h("i", {}, "y"), "=", ch("a", this.a), h("i", {}, "x"), "+", ch("b", this.b)), this.pave([..."1234567890", "−", "/"])); }
    else if (r === "vecto" && !this.vers) etape("Sur quelle case **Vecto** atterrit-il ?");
    else if (this.entre()) z.append(h("p.note.non", {}, `L'image du ${nom} tomberait entre deux cases : les écarts avec Zoom doivent être pairs. Déplace Zoom ou change de rapport.`));
    else if (this.action()) { etape(this.prevu === null ? `Où arrive le **${nom}** ? Touche la case de son image.` : this.prevu === "dehors" ? `Tu prévois que le **${nom}** heurte le bord du plan.` : `Tu prévois : le **${nom}** arrive en ${this.e.brouillard ? "cette case" : coord(this.prevu)}.`); z.append(bouton(`dehors${this.prevu === "dehors" ? ".actif" : ""}`, () => { this.prevu = "dehors"; this.sons.fx("fantome"); this.maj(); }, "Son image sort du plan")); }
    else etape(r === "miro" ? "Choisis l'**axe**, qui passe par Miro." : r === "pivo" ? "Choisis l'**angle** et le **sens**." : "Choisis le **rapport**.");
    if (this.aide) z.append(h("p.indice", {}, icone("indice"), h("span", {}, indice(r, { ...(this.axe ? { axe: this.axe } : {}), ...(this.angle ? { angle: this.angle } : {}), ...(this.k !== null ? { k: this.k } : {}) }), " ", h("small", {}, "Avec un indice, la prévision ne remplit pas la jauge d'Élan.")))); return z;
  }
  private pave(l: string[]): HTMLElement { return h("div.pave", { style: `--n:${Math.ceil((l.length + 1) / 2)}` }, ...l.map((c) => h("button", { type: "button", onclick: () => this.taper(c) }, c === "/" ? fraction("▯", "▯") : c, c === "/" ? h("span.vh", {}, "fraction") : null)), h("button.efface", { type: "button", "aria-label": "Effacer", onclick: () => this.taper("<") }, icone("efface"))); }
  private taper(c: string): void {
    const mod = (v: string): string => (c === "<" ? v.slice(0, -1) : c === "−" ? (v.startsWith("−") ? v.slice(1) : `−${v}`) : c === "/" ? (/\d$/.test(v) && !v.includes("/") ? `${v}/` : v) : v.replace(/\D/g, "").length < 3 ? v + c : v);
    this.sons.fx("clic"); if (this.choisi === "compa") { if (/[\d<]/.test(c)) this.r2 = mod(this.r2).replace(/^0/, "").slice(0, 3); } else if (this.choisi === "rayo") this[this.champ] = mod(this[this.champ]); this.maj();
  }
  private touche(v: KeyboardEvent): void {
    if (!this.ouvert || v.ctrlKey || v.metaKey || v.altKey || document.querySelector("dialog[open]") || !$("#dialogue").hidden) return; const k = v.key;
    if (this.continuer && (k === "Enter" || k === " ")) { v.preventDefault(); void this.principal(); return; } if (this.occupe) return;
    if (this.cible !== null && this.calcule()) { if (/^\d$/.test(k)) return this.taper(k); if (k === "-") return this.taper("−"); if (k === "/") { v.preventDefault(); return this.taper("/"); } if (k === "Backspace") { v.preventDefault(); return this.taper("<"); } if (k === "Tab" && this.choisi === "rayo") { v.preventDefault(); this.champ = this.champ === "a" ? "b" : "a"; return this.maj(); } }
    if (k === "Enter") { if (this.cible !== null) { v.preventDefault(); void this.principal(); } } else if (k === "Escape" || k === "Backspace") { if (this.choisi) { v.preventDefault(); v.stopImmediatePropagation(); this.retour(); } } else if (/^[1-3]$/.test(k)) { const l = ["vecto", "miro", "pivo", "compa", "zoom", "rayo"].filter((r) => trouverRobot(this.debut, r as Robot)); const r = l[Number(k) - 1]; if (r) this.choisir(r as Robot); } else if (k === "t" || k === "T") { if (this.cible === null) void this.principal(); } else if (k === "i" || k === "I") this.montrerIndice();
  }

  /* ─────────── Pas à pas ─────────── */
  private vue(): Vue { const u = this.robot; return { choisi: this.choisi, bouge: !!u?.bouge, cible: this.cible !== null, regle: this.choisi === "vecto" ? !!this.vers : !!this.action(), vers: !!this.vers, prevu: this.prevu !== null, agi: this.actions, tour: this.e.tour, info: this.infoVue, saisi: this.calcule() && !!this.action(), seul: (t) => machines(this.e).find((m) => m.type === t) ?? null, robot: (r) => trouverRobot(this.e, r) ?? null }; }
  private etapeActuelle(): Etape | undefined { return this.l.tuto ? TUTOS[this.l.tuto]?.[this.etape] : undefined; }
  private pasAPas(): void {
    const l = this.l.tuto ? TUTOS[this.l.tuto] : undefined, b = $("#tuto"); document.querySelectorAll(".montre").forEach((x) => x.classList.remove("montre")); if (!l) { b.hidden = true; return; } const v = this.vue(); let i = this.etape; while (i < l.length && l[i]!.fini(v)) i++; const change = i !== this.etape; this.etape = i; const et = l[i];
    const cache = !et || !!this.message || this.occupe; const etait = b.hidden; b.hidden = !et; b.classList.toggle("pale", cache); if (et) { b.replaceChildren(h("b", {}, `${i + 1}`), h("p", {}, ...riche(et.t))); if (et.bouton && !cache) document.querySelector(et.bouton)?.classList.add("montre"); } if (etait !== b.hidden) this.placer(); if (change && !this.occupe) this.marques();
  }
}
function dessin(d: string): SVGElement { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 40 40"); s.setAttribute("class", "dessin"); s.setAttribute("aria-hidden", "true"); s.innerHTML = d; return s; }
const dessinAxe = (a: string): SVGElement => dessin(`<path d="${{ v: "M20 4V36", h: "M4 20H36", d: "M7 33 33 7", a: "M7 7 33 33" }[a]}" stroke-width="4"/>${{ v: '<circle cx="10" cy="20" r="4"/><circle cx="30" cy="20" r="4" class="v"/>', h: '<circle cx="20" cy="30" r="4"/><circle cx="20" cy="10" r="4" class="v"/>', d: '<circle cx="12" cy="13" r="4"/><circle cx="27" cy="28" r="4" class="v"/>', a: '<circle cx="28" cy="13" r="4"/><circle cx="13" cy="28" r="4" class="v"/>' }[a]}`);
const dessinAngle = (a: number): SVGElement => dessin(a === 180 ? '<path d="M8 23A12 12 0 0 1 32 23" stroke-width="4"/><path d="M26 19 32 25 38 19" stroke-width="4"/><circle cx="20" cy="24" r="3"/>' : a > 0 ? '<path d="M32 28A18 18 0 0 0 12 11" stroke-width="4"/><path d="M19 5 11 11 18 18" stroke-width="4"/><circle cx="14" cy="29" r="3"/>' : '<path d="M8 28A18 18 0 0 1 28 11" stroke-width="4"/><path d="M21 5 29 11 22 18" stroke-width="4"/><circle cx="26" cy="29" r="3"/>');
export { trajet, fracTexte, frac, type Frac };

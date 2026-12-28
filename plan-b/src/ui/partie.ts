/** Une mission en cours : ce que l'élève touche, ce que le panneau affiche, et le récit des évènements du moteur. */
import { type Frac, type P, cle, coord, egal, frac, fracTexte, lireFrac, manhattan, nb, p } from "../moteur/geo.ts";
import { expliquer, expliquerCompa, expliquerRayo, indice, nomMachine, trajet } from "../moteur/explications.ts";
import { type Action, type Ev, type Etat, type Machine, type Robot, type Unite, MACHINES, ROBOTS, agir, annulerPas, boss, casesRobot, casesVisees, ciblables, copie, dedans, deplacer, donnerElan, finirTour, force, illisible, imageDe, kPossibles, proposer, lourd, machines, pasDe, portee, robots, sauts, sur, transformation, trouverRobot, unite } from "../moteur/regles.ts";
import { type CasseTete, reussi } from "../moteur/casse-tete.ts";
import { MODULES, type Partie } from "../moteur/progres.ts";
import { $, bouton, fraction, h, icone, riche, racine } from "./dom.ts";
import { coupsMinimum } from "../moteur/robot-joueur.ts";
import { GUIDES, TUTOS, type Etape, type Vue } from "./tutos.ts";
import { achever, axe as tracerAxe, commencer, droiteTracee, fleche, reperer, visee } from "./traces.ts";
import { type Monde, attendre } from "./monde.ts";
import { type Faute, fauteGrille } from "../moteur/memoire.ts";
import { type NomCours, COURS } from "./cours.ts";
import { COULEURS, VERMILLON } from "./palettes.ts";
import type { Sons } from "./sons.ts";

/** « A, B et C » */
const liste = (l: string[]): string => l.length > 1 ? `${l.slice(0, -1).join(", ")} et ${l.at(-1)}` : l[0] ?? "";
/** Ce que dit un robot quand la machine n'est pas arrivée où il fallait. */
const MANQUE: Record<Robot, string> = { miro: "Compte les cases entre elle et le miroir. Il en faut autant de l'autre côté, jusqu'à l'arrivée.", vecto: "Elle fait le même chemin que Vecto. Compte d'abord le chemin qu'ELLE doit faire.", pivo: "Elle tourne autour de Pivo, toujours à la même distance. Vérifie le centre, l'angle et le sens.", zoom: "Elle reste alignée avec Zoom. Compte les cases entre Zoom et elle, puis entre Zoom et l'arrivée.", compa: "", rayo: "" };
export const ETAGES = 3;
export interface Lancement { perdu?: () => Promise<void>; nom: string; but: string; etat: Etat; ciel: string; musique: string; tuto?: string; casse?: CasseTete; sorte: string; plansC: number; nuit?: boolean; calme?: boolean; decouverte?: boolean; manche?: number; manches?: number; pose?: boolean; /** Aucun compteur à l'écran. */ sobre?: boolean; /** Le mini-boss : combien de coups il a déjà pris, sur combien. */ boss?: { nom: string; pris: number; total: number } }
const LANCE: Record<Robot, string> = { vecto: "Sauter", miro: "Traverser", pivo: "Tourner", compa: "Envoyer l'onde", zoom: "Zoomer", rayo: "Tirer" };
export interface Fin { gagne: boolean; etat: Etat; recommence: boolean; planC: boolean; quitte: boolean; pertes: number }
const POUVOIR: Record<Robot, string> = { vecto: "Translation", miro: "Symétrie axiale", pivo: "Rotation", compa: "Onde à distance", zoom: "Homothétie", rayo: "Rayon y = ax + b" };
const PHRASE: Record<Robot, string> = { vecto: "Vecto saute et emmène une machine : même trajet pour les deux.", miro: "L'axe passe par Miro. La machine passe de l'autre côté.", pivo: "Pivo est le centre. La machine tourne autour de lui.", compa: "L'onde touche tout ce qui est exactement à la distance choisie.", zoom: "Zoom est le centre. Les distances sont multipliées par le rapport.", rayo: "Le rayon suit une droite qui passe par Rayo. Il traverse tout." };
const DIT: Record<Machine, string> = { rampant: "Frappe la case juste à côté.", mortier: "Tire en cloche sur une case éloignée, par-dessus tout.", tireur: "Tire tout droit, jusqu'au premier obstacle.", drone: "Frappe deux cases voisines. Il vole : les trous ne l'arrêtent pas.", blinde: "Frappe la case à côté. Son bouclier annule le premier coup de chaque tour.", petard: "Explose à la fin du tour, sur les 4 cases autour de lui. Même les autres machines.", colosse: "Tire dans deux directions. Impossible à déplacer." };
/** Les compteurs des missions sans pression : les étages, les petits plans, et le mini-boss. */
export function compteurs(l: { manche?: number; manches?: number; boss?: Lancement["boss"] }, etages: number): HTMLElement[] {
  const pts = (n: number, sur: number): HTMLElement => h("i.pts", {}, ...Array.from({ length: sur }, (_, i) => h(i < n ? "i.on" : "i"))), r: HTMLElement[] = [h(`span.jauge.etages${etages < 2 ? ".alerte" : ""}`, { title: "Étages de l'immeuble encore debout", "aria-label": `${etages} étages debout sur ${ETAGES}` }, icone("immeuble"), pts(etages, ETAGES))];
  if (l.boss) r.push(h("span.jauge.boss", { title: "Ce qu'il peut encore encaisser", "aria-label": `${l.boss.nom} : encore ${l.boss.total - l.boss.pris} coups sur ${l.boss.total}` }, icone("crane"), h("b", {}, l.boss.nom), pts(l.boss.total - l.boss.pris, l.boss.total))); else if ((l.manches ?? 1) > 1) r.push(h("span.jauge.plans", { title: "Petits plans de cette mission", "aria-label": `Plan ${(l.manche ?? 0) + 1} sur ${l.manches}` }, "Plan", pts((l.manche ?? 0) + 1, l.manches!))); return r;
}
export function bandeau(t: string, ms = 1250): void { const b = $("#bandeau"); b.replaceChildren(...t.split("|").map((x, i) => h(i ? "small" : "span", {}, x))); b.hidden = false; b.style.animationDuration = `${ms}ms`; b.classList.remove("va"); void b.offsetWidth; b.classList.add("va"); clearTimeout(Number(b.dataset["t"])); b.dataset["t"] = String(setTimeout(() => { b.hidden = true; }, ms + 50)); }
const S = (n: number, m: string): string => `${n} ${m}${n > 1 ? "s" : ""}`;

export class Jeu {
  e!: Etat; private debut!: Etat; private debutTour!: Etat; private l!: Lancement; private finir!: (f: Fin) => void;
  choisi: Robot | null = null; private cible: number | null = null; private axe: "v" | "h" | "d" | "a" | null = null; private angle: 90 | -90 | 180 | null = null; private k: number | null = null; private vers: P | null = null; private prevu: P | "dehors" | null = null;
  private r2 = ""; private a = ""; private b = ""; private champ: "a" | "b" = "b"; occupe = false; private aide = false; private info: number | null = null; private infoVue = false; private message: { robot: Robot; titre: string; t: string; juste: boolean } | null = null; private note = ""; private suite = 0; private recommence = false; private planC = false; private resteC = 1; private etape = 0; private sur = false; private actions = 0; ouvert = false; private ratee: P | null = null; private couleur: "ok" | "non" | "" = "";
  private glisse: P | null = null; private tire: { de: P; bouge: boolean } | null = null; private apercu: P | null = null; private vues: string[] = [];
  private monde: Monde; private sons: Sons; private x: Partie; portraits: string; private sauver: () => void; private continuer: (() => void) | null = null;
  constructor(monde: Monde, sons: Sons, x: Partie, portraits: string, sauver: () => void) {
    this.monde = monde; this.sons = sons; this.x = x; this.portraits = portraits; this.sauver = sauver;
    const c = $("#toile"); let d: { x: number; y: number } | null = null;
    c.addEventListener("pointerdown", (v) => { d = { x: v.clientX, y: v.clientY }; this.tire = null; if (!this.actif() || !this.peutTirer()) return; const q = this.monde.caseA(v.clientX, v.clientY, true), u = this.robot!, m = this.cible === null ? undefined : unite(this.e, this.cible); if (q && (egal(q, u) || m && egal(q, m))) { this.tire = { de: this.monde.caseA(v.clientX, v.clientY, false) ?? q, bouge: false }; c.setPointerCapture(v.pointerId); } });
    c.addEventListener("pointerup", (v) => { if (this.tire?.bouge && this.promene) { this.tire = null; d = null; if (this.actif()) { this.sons.fx("choix"); this.maj(); } return; } if (this.tire?.bouge) { this.vers = this.glisse ?? this.vers; this.tire = null; this.glisse = null; d = null; if (this.actif()) { this.note = ""; this.sons.fx("choix"); this.maj(); } return; } this.tire = null; if (!d || Math.hypot(v.clientX - d.x, v.clientY - d.y) > 18) return; d = null; if (this.actif()) this.toucherEcran(v.clientX, v.clientY); });
    c.addEventListener("pointercancel", () => { this.tire = null; this.glisse = null; if (this.actif()) this.maj(); });
    c.addEventListener("pointermove", (v) => {
      if (!this.actif()) return; if (this.tire) { const q = this.monde.caseA(v.clientX, v.clientY, false); if (q) this.tirerVers(q); return; }
      if (v.pointerType === "touch") return; const q = this.caseTouchee(v.clientX, v.clientY); this.monde.survoler(q, this.prevoit() ? COULEURS[this.choisi!] : "#12151f"); const o = q && sur(this.e, q); c.style.cursor = q && (this.peutTirer() && this.robot && egal(q, this.robot) ? "grab" : this.prevoit() || o && o.genre !== "bat" && o.genre !== "tour") ? (this.peutTirer() && egal(q!, this.robot!) ? "grab" : "pointer") : ""; this.position(q);
      if (this.l.decouverte && this.choisi === "vecto" && this.cible !== null && !this.vers) { const s = q && sauts(this.e).some((k) => egal(k, q)) ? q : null; if (cle(s ?? p(99, 0)) !== cle(this.apercu ?? p(99, 0))) { this.apercu = s; this.marques(); } }
    });
    c.addEventListener("pointerleave", () => { this.monde.survoler(null); this.position(null); });
    addEventListener("keydown", (v) => this.touche(v));
    $("#fin-tour").onclick = () => void this.principal(); $("#annuler").onclick = () => this.retour(); $("#plan-c").onclick = () => void this.demanderPlanC(); $("#b-indice").onclick = () => this.montrerIndice();
  }
  private actif(): boolean { return this.ouvert && !this.occupe && !this.continuer && !document.querySelector("dialog[open]") && $("#dialogue").hidden === true; }
  /** Vecto s'attrape et se glisse vers sa case d'arrivée. */
  private pas = 0;
  /** Miro, Pivo et Zoom restent déplaçables tant que rien n'est lancé : on place, on règle, dans l'ordre qu'on veut. */
  private get marchable(): boolean { const u = this.robot; return !!u && !u.agi && this.cible !== null && this.choisi !== "vecto" && !this.e.fige && !this.prevoir && this.prevu === null && (!!this.l.calme || (this.calcule() ? !this.a && !this.b && !this.r2 : !this.action())); }
  /** Dans le brouillard, une case bleue ne doit pas trahir une machine cachée : la sienne est bleue aussi. */
  private leurres(u: Unite): void { if (this.e.brouillard) this.monde.marquer(machines(this.e).filter((k) => this.cachee(k) && manhattan(k, u) <= pasDe(this.e, this.choisi!)), "aller", "#3d7bff"); }
  /* Plusieurs machines : une lettre pour chacune, gardée toute la partie. */
  private noms = new Map<number, string>();
  private nommer(): void { const l = machines(this.e).filter((k) => !lourd(k)); if (l.length > 1 || this.noms.size) for (const k of l) if (!this.noms.has(k.id)) this.noms.set(k.id, "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[this.noms.size] ?? ""); }
  private nom(k: Unite): string { const n = this.noms.get(k.id); return n ? `${nomMachine(k)} ${n}` : nomMachine(k); }
  /** Il reste à dire quelle machine partira : le jeu ne choisit jamais à la place de l'élève. */
  private get hesite(): boolean { const u = this.robot; return !!u && !u.agi && this.cible === null && !this.e.ensemble && !this.prevoir && !this.message && ciblables(this.e, this.choisi!).filter((k) => !this.cachee(k)).length > 1; }
  /** La machine à viser se choisit toute seule seulement s'il n'y en a qu'une, ou si elles partent toutes. */
  private autoCibler(): void {
    const u = this.robot; if (!u || u.agi || this.cible !== null || this.prevoir || this.choisi === "vecto" && !this.e.fige && !this.e.ensemble) return; const l = ciblables(this.e, this.choisi!).filter((k) => !this.cachee(k)).sort((a, b) => manhattan(a, u) - manhattan(b, u)); if (l.length === 1 || l.length && this.e.ensemble) { this.cible = l[0]!.id; this.reglerSeul(); }
  }
  private get promene(): boolean { return (!!this.l.decouverte || this.direct) && !this.e.fige && !!this.choisi && this.choisi !== "vecto" && !this.calcule(); }
  private peutTirer(): boolean { if (this.promene) return this.cible !== null || this.hesite; return this.choisi === "vecto" && this.cible !== null && !this.prevoir && (!!this.l.decouverte || !this.vers) && !this.robot?.agi; }
  private tirerVers(q: P): void {
    if (this.promene) { const t = this.tire!, u = this.robot!; if (egal(q, u)) return; if (!deplacer(this.e, u.id, q).length) return; t.bouge = true; this.pas++; this.monde.glisser(u.id, u); this.sons.fx("tick"); this.marques(); this.panneau(); return; }
    const t = this.tire!, u = this.robot!, v = p(u.x + q.x - t.de.x, u.y + q.y - t.de.y); if (!t.bouge && egal(v, u)) return; t.bouge = true; this.apercu = null; const s = sauts(this.e).sort((a, b) => (a.x - v.x) ** 2 + (a.y - v.y) ** 2 - (b.x - v.x) ** 2 - (b.y - v.y) ** 2)[0]; if (!s || egal(v, u)) return; if (this.glisse && egal(this.glisse, s)) return; this.glisse = s; this.sons.fx("tick"); this.marques(); this.panneau();
  }
  private hauteur = 0; private main: HTMLElement | null = null;
  /** Tout premier geste du jeu : une main montre qu'on peut attraper Vecto. */
  private montrerGeste(): void {
    const oui = (this.l.tuto === "vecto" || this.l.tuto === "miroir" && !this.pas) && !this.l.manche && !this.actions && !this.occupe && !this.saut && this.cible !== null, u = this.robot; if (!oui || !u) { this.main?.remove(); this.main = null; return; } if (this.main) return;
    const e = this.main = h("div.main-guide", {}, icone("main")); $("#reperes").append(e); const t0 = performance.now(); this.monde.suivre(e, () => { const t = ((performance.now() - t0) / 2200) % 1, k = t < .15 ? 0 : t < .6 ? (t - .15) / .45 : 1, d = k * k * (3 - 2 * k); e.classList.toggle("lache", t > .72); return this.monde.point(p(u.x + d, u.y - (this.l.tuto === "vecto" ? d : 0)), -.1); });
  }
  private etages = ETAGES; private pertes = 0;
  /** Missions où l'on agit sans question : le choix lui-même est la prise de risque. */
  private get direct(): boolean { return !!this.l.calme && !this.prevoir && !this.calcule(); }
  /** Raté : la machine est libre, elle frappe l'immeuble le plus proche. Vrai s'il s'est effondré. */
  private async riposte(): Promise<boolean> {
    const e = this.e, m = this.monde, k = boss(e) ?? machines(e).sort((a, b) => a.pv - b.pv)[0]; if (!k) return false; const b = e.unites.filter((u) => u.genre === "bat").sort((u, v) => manhattan(u, k) - manhattan(v, k))[0]; if (!b) return false;
    m.effacer(); m.fantome(null, null); m.foule.humeur(String(b.id), "peur"); m.ouvrirCiel(b); await attendre(250); this.sons.fx("obus"); await m.attaquer(k.id, [p(b.x, b.y)], false, "mortier"); this.etages--; this.pertes++; this.jauges();
    if (this.etages > 0) { this.sons.fx("effondre", 1.35); await m.etage(b.id, this.etages / ETAGES); await attendre(250); return false; }
    this.sons.fx("effondre"); m.ralentir(.45, .7); await m.mourir(b.id); await attendre(700); return true;
  }
  /** L'immeuble est tombé : Plan A gagne cette manche, on la rejoue. */
  private async tombe(): Promise<void> { this.recommence = true; this.message = null; this.monde.nettoyerTraces(); if (this.l.perdu) { $("#jeu").hidden = true; await this.l.perdu(); if (!this.ouvert) return; $("#jeu").hidden = false; } this.etages = ETAGES; this.occupe = false; this.recommencer(); this.bandeau("On y retourne"); }
  private get prevoir(): boolean { return this.e.objectif.sorte === "prevoir"; }
  private get saut(): P | null { return this.glisse ?? this.vers ?? this.apercu; }
  private position(q: P | null): void { const d = $("#coord"); d.hidden = !q || this.e.brouillard || !!this.l.calme || this.monde.nu; if (q) d.textContent = coord(q); }

  jouer(l: Lancement): Promise<Fin> {
    this.l = l; this.noms.clear(); this.etages = ETAGES; this.pertes = 0; $("#action").replaceChildren(); this.vues = []; this.debut = copie(l.etat); this.e = copie(l.etat); this.debutTour = copie(l.etat); this.recommence = false; this.planC = false; this.resteC = l.plansC; this.etape = 0; this.actions = 0; this.pas = 0; this.suite = 0; this.infoVue = false; this.vider(); this.message = null; this.continuer = null; this.ouvert = true; this.occupe = false;
    this.monde.menu("plan"); this.monde.vitesse = this.x.reglages.vite ? 1.9 : 1.15; $("#jeu").hidden = false; document.body.dataset["tuto"] = l.tuto ? "oui" : ""; $("#jeu").classList.toggle("calme", !!l.calme); this.placer(); void this.entrer(); return new Promise((ok) => { this.finir = ok; });
  }
  private async entrer(): Promise<void> { if (this.l.pose) { this.l = { ...this.l, pose: false }; this.occupe = true; this.maj(); this.placer(); } else { this.occupe = true; this.poser(); this.maj(); this.sons.fx("tour"); await this.monde.apparaitre(); } this.occupe = false; if (!this.ouvert) return; this.commencerTour(); this.maj(); this.placer(); this.annoncer(); }
  /** Combien de machines, combien de coups : on le dit en grand au début. */
  private get coups(): boolean { return !!this.l.calme && !this.prevoir && this.e.objectif.tours < 20 && machines(this.debut).length > 1; }
  private annoncer(): void { if (!this.coups) return; const n = machines(this.debut).length, k = this.e.objectif.tours; this.bandeau(`${n} machines|${k === 1 ? "1 seul coup" : `${k} coups`}`, 2300); }
  /** Missions calmes : un seul robot, déjà choisi. En lecture d'image, le jeu règle l'action. */
  private commencerTour(): void {
    const l = robots(this.e); if (l.length !== 1 || l[0]!.agi) return; this.choisi = l[0]!.type as Robot; if (this.prevoir) return this.poserQuestion(); this.autoCibler();
  }
  /** Quand il n'y a qu'un réglage permis, il est déjà fait. Sauf en combat : la case touchée ensuite servirait de réponse, alors qu'on veut encore se déplacer. */
  private reglerSeul(): void { if (!this.l.calme && !this.l.decouverte && !this.e.fige) return; const q = this.e.permis; if (this.choisi === "miro" && q?.axes?.length === 1) this.axe = q.axes[0]!; if (this.choisi === "pivo" && q?.angles?.length === 1) this.angle = q.angles[0]! as 90 | -90 | 180; if (this.choisi === "zoom" && q?.k?.length === 1) this.k = q.k[0]!; }
  private poserQuestion(): void {
    let q = proposer(this.e, this.vues); if (!q) { const { justes, essais } = this.e; this.e = copie(this.debut); this.e.justes = justes; this.e.essais = essais; this.e.graine = this.debut.graine + essais * 7 + 1; this.monde.installer(this.e, this.l.ciel); this.placer(); q = proposer(this.e, this.vues); if (!q) return; }
    const a = q.a; if (!("cible" in a)) return; { const m = unite(this.e, a.cible)!; if (q.ou || !this.monde.montree(m.id)) { this.monde.retirer(m.id); void this.monde.sortir(m); this.sons.fx("sortie"); } } this.choisi = a.robot; this.cible = a.cible;
    if (a.robot === "vecto") this.vers = a.vers; else if (a.robot === "miro") this.axe = a.axe; else if (a.robot === "pivo") this.angle = a.angle as 90 | -90 | 180; else if (a.robot === "zoom") this.k = a.k;
  }
  /** Marges de la caméra : le plan se centre dans la place que laisse le panneau. */
  placer(): void { if (!this.ouvert) return; const q = $("#panneau").getBoundingClientRect(), haut = $("#hud").getBoundingClientRect().bottom, cote = q.left > innerWidth * .3; const t = $("#tuto"); t.style.top = cote && innerHeight < 480 ? "" : `${haut + 7}px`; const bas = !cote && !t.hidden ? t.offsetHeight + 8 : 0; this.monde.placer(cote ? { h: haut + (innerHeight >= 480 && !t.hidden && this.noms.size ? t.offsetHeight + 8 : 0), d: innerWidth - q.left, b: innerHeight < 480 && !t.hidden ? t.offsetHeight + 12 : 6, g: 0 } : { h: haut + bas, d: 0, b: innerHeight - q.top, g: 0 }); }
  private poser(): void { this.monde.installer(this.e, this.l.ciel); if (this.e.ensemble) this.monde.souder(machines(this.e).map((k) => k.id)); const gros = boss(this.e); if (gros && this.l.boss?.pris) void this.monde.cogner(gros.id, this.resteBoss(0)); if (this.l.calme && this.etages < ETAGES) for (const b of this.e.unites) if (b.genre === "bat") { void this.monde.etage(b.id, this.etages / ETAGES, true); break; } this.placer(); }
  quitter(): void { this.main?.remove(); this.main = null; this.ouvert = false; $("#jeu").hidden = true; $("#tuto").hidden = true; this.finir({ gagne: false, etat: this.e, recommence: this.recommence, planC: this.planC, quitte: true, pertes: this.pertes }); }
  /** Ce que l'erreur révèle, gardé pour plus tard. */ noter: (k: Faute | null) => void = () => {};
  /** Ouvre une leçon par-dessus la partie. Rend faux si l'élève a quitté. */ cours: ((n: NomCours, ciel: string) => Promise<boolean>) | null = null;
  private async revoir(n: NomCours): Promise<void> {
    if (!this.actif() || !this.cours) return; this.occupe = true; this.sons.fx("ouvre"); const calme = !!this.l.calme, but = [$("#m-nom").textContent, $("#m-but").textContent]; document.body.dataset["tuto"] = ""; if (!await this.cours(n, this.l.ciel)) { this.quitter(); return; } if (!this.ouvert) return;
    document.body.dataset["tuto"] = this.l.tuto ? "oui" : ""; $("#jeu").classList.toggle("calme", calme); [$("#m-nom").textContent, $("#m-but").textContent] = but as [string, string]; this.poser(); this.monde.menacer(this.e); for (const r of robots(this.e)) this.monde.fini(r.id, r.agi); this.occupe = false; this.maj(); this.placer();
  }
  recommencer(): void { this.recommence = this.recommence || this.actions > 0; this.e = copie(this.debut); this.debutTour = copie(this.debut); this.resteC = this.l.plansC; this.message = null; this.continuer = null; this.etape = 0; this.actions = 0; this.infoVue = false; this.vider(); this.occupe = false; this.poser(); this.commencerTour(); this.maj(); }

  /* ─────────── Choisir, viser, prévoir ─────────── */
  private vider(): void { this.choisi = null; this.cible = null; this.lacher(); this.info = null; }
  private lacher(): void { this.glisse = null; this.apercu = null; this.tire = null; this.axe = null; this.angle = null; this.k = null; this.vers = null; this.prevu = null; this.r2 = ""; this.a = ""; this.b = ""; this.champ = "b"; this.aide = false; this.note = ""; this.couleur = ""; }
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
  private prevoit(): boolean { return !this.direct && !this.l.decouverte && this.cible !== null && !this.calcule() && (this.choisi === "vecto" || !!this.action()); }
  /** Un seul réglage permis et pas encore fait (le demi-tour des 5e) : le gros bouton le fait, une fois le robot bien placé. */
  private get placable(): boolean { const q = this.e.permis, r = this.choisi; return this.cible !== null && !this.action() && (r === "miro" ? q?.axes : r === "pivo" ? q?.angles : r === "zoom" ? q?.k : undefined)?.length === 1; }
  /** Ce qui manque avant de lancer : le bouton gris le dit, au lieu de rester muet. */
  private manque(): string | null {
    const r = this.choisi!; if (this.entre()) return null;
    if (!this.action()) return r === "vecto" ? "Choisis où sauter" : r === "miro" ? this.l.calme ? "Choisis le sens" : "Choisis l'axe" : r === "pivo" ? "Choisis l'angle" : r === "zoom" ? "Choisis le rapport" : null;
    return this.pret() ? null : "Touche l'arrivée";
  }
  /** Le bouton principal quand une machine est visée. */
  private boutonLancer(f: HTMLButtonElement, mot: string): void {
    f.classList.add("lancer"); if (this.placable && !this.occupe) { f.classList.add("invite"); f.disabled = false; f.replaceChildren(icone("valider"), "Valider la place"); return; }
    f.disabled = !this.pret() || this.occupe; const x = f.disabled && !this.occupe ? this.manque() : null; if (x) { f.classList.add("attend"); f.replaceChildren(x); } else f.replaceChildren(icone("jouer"), mot);
  }
  private pret(): boolean { return !!this.action() && (this.calcule() || !!this.l.decouverte || this.direct || this.prevu !== null) && !this.entre(); }
  /** L'image de Zoom tombe entre deux cases : action impossible. */
  private entre(): boolean { const a = this.action(); if (a?.robot !== "zoom") return false; const i = imageDe(this.e, a)!; return !Number.isInteger(i.x) || !Number.isInteger(i.y); }
  private cachee(u: Unite): boolean { return u.genre === "machine" && !this.monde.estVisible(u.id); }

  /** Un robot est choisi : une machine dont on touche la case passe avant le robot qui la cache en partie. */
  private caseTouchee(x: number, y: number): P | null {
    if (this.prevoit() && (this.choisi !== "vecto" || this.vers)) return this.monde.caseA(x, y, false);
    if (this.robot && !this.robot.agi && this.cible === null) { const sol = this.monde.caseA(x, y, false); if (sol && sur(this.e, sol)?.genre === "machine") return sol; }
    // Un robot, un immeuble ou le Colosse est grand : s'il cache une case bleue ou orange, c'est elle qu'on vise. Pour changer de robot, on touche ses pieds ou son portrait.
    const vu = this.monde.caseA(x, y, true, this.robot?.id), sol = this.monde.caseA(x, y, false), r = this.robot; if (!vu || !sol || egal(vu, sol) || !r || r.agi) return vu; const o = sur(this.e, vu);
    if (this.choisi === "vecto" && this.cible !== null) return sauts(this.e).some((s) => egal(s, sol)) ? sol : vu; return (o?.genre !== "machine" || lourd(o)) && casesRobot(this.e, r).get(cle(sol))?.length ? sol : vu;
  }
  private toucherEcran(x: number, y: number): void {
    // En prévision, on vise le sol ; sinon on accepte de toucher le corps d'une unité
    const c = this.caseTouchee(x, y); if (c) this.toucher(c); else if (this.cible === null && this.choisi && !this.l.calme) { this.vider(); this.maj(); }
  }
  toucher(c: P): void {
    const o = sur(this.e, c), u = this.robot; this.note = ""; this.couleur = "";
    if (this.direct && !this.l.decouverte && this.choisi === "vecto" && this.cible !== null && !(o?.genre === "machine" && o.id !== this.cible)) { if (sauts(this.e).some((s) => egal(s, c))) { this.vers = c; this.sons.fx("choix"); } else if (o !== u && o?.id !== this.cible) { this.note = "Vecto ne peut pas atterrir là. Choisis une case orange."; this.couleur = "non"; this.sons.fx("refus"); } return this.maj(); }
    if (this.marchable && o?.genre === "machine" && o.id !== this.cible && !this.cachee(o)) { this.viser(o); return; }
    if (this.marchable && !this.l.decouverte) { if (casesRobot(this.e, u!).get(cle(c))?.length) { void this.marcher(u!, c); return; } if (this.l.calme) { if (o !== u && o?.id !== this.cible) this.sons.fx("refus"); return; } }
    if (this.l.decouverte && u && !u.agi && this.cible !== null) {
      if (this.choisi === "vecto") { if (sauts(this.e).some((s) => egal(s, c))) { this.vers = c; this.apercu = null; this.sons.fx("choix"); } else if (o !== u && o?.id !== this.cible) { this.note = "Vecto ne peut pas atterrir là. Choisis une case orange."; this.couleur = "non"; this.sons.fx("refus"); } return this.maj(); }
      if (casesRobot(this.e, u).get(cle(c))?.length) void this.marcher(u, c); return;
    }
    if (o && this.cachee(o)) { this.monde.reveler(o.id); this.sons.fx("bouche"); this.note = `Trouvé : ${this.nom(o)} en ${coord(c)}.`; this.couleur = "ok"; this.monde.menacer(this.e); this.info = o.id; if (!u || this.cible !== null && !(this.prevoit() && (this.choisi !== "vecto" || this.vers))) return this.maj(); }
    if (this.prevoit()) {
      if (this.choisi === "vecto" && !this.vers) { if (sauts(this.e).some((s) => egal(s, c))) { this.vers = c; this.sons.fx("choix"); } else { this.note = "Vecto ne peut pas atterrir là. Choisis une case orange, libre."; this.couleur = "non"; this.sons.fx("refus"); } return this.maj(); }
      if (this.entre()) return; this.prevu = dedans(this.e, c) ? c : "dehors"; this.sons.fx("fantome"); this.maj(); if (this.l.calme) void this.lancer(); return;
    }
    if (o?.genre === "robot" && this.l.calme && robots(this.e).length === 1) return;
    if (o?.genre === "robot") { this.choisir(this.choisi === o.type ? null : o.type as Robot); return; }
    if (u && !u.agi && o?.genre === "machine") { this.viser(o); return; }
    if (o?.genre === "machine" && this.cible === null) { this.info = o.id; this.infoVue = true; this.choisi = null; this.sons.fx("choix"); return this.maj(); }
    if (u && this.cible === null) {
      const k = casesRobot(this.e, u); if (k.get(cle(c))?.length) { void this.marcher(u, c); return; }
      if (this.e.brouillard && !o) { this.note = `Rien en ${coord(c)}.`; this.sons.fx("refus"); return this.maj(); }
      if (this.l.calme) { this.sons.fx("refus"); return; } this.choisi = null; this.info = null; return this.maj();
    }
    if (this.e.brouillard && !o) { this.note = `Rien en ${coord(c)}.`; this.sons.fx("refus"); } this.info = null; this.maj();
  }
  choisir(r: Robot | null): void { if (this.occupe || this.continuer) return; this.vider(); if (r && !trouverRobot(this.e, r)) return; this.choisi = r; this.autoCibler(); this.sons.fx(r ? "choix" : "ferme"); this.maj(); }
  private viser(m: Unite): void {
    if (this.e.ensemble && this.cible !== null) { this.note = "Elles sont soudées : elles partent toutes ensemble."; this.couleur = ""; this.sons.fx("clic"); return this.maj(); }
    const u = this.robot!, r = this.choisi!, d = manhattan(u, m), q = portee(this.e, r); let non = "";
    if (lourd(m) && r !== "compa" && r !== "rayo") non = "Le Colosse est trop lourd pour être déplacé. Utilise les autres machines contre lui.";
    else if (d > q) non = `Trop loin : le ${this.nom(m)} est à ${S(d, "case")}, ${ROBOTS[r].nom} vise à ${q} cases au plus.`; else if (r === "rayo") { const k = illisible(this.e.r, u, m); non = k === "verticale" ? "Une droite verticale ne s'écrit pas y = ax + b. Rayo doit changer de colonne." : k === "pente" ? "D'ici, quand on avance de 1, la droite ne monte pas d'un nombre entier : on ne peut pas lire a. Déplace Rayo." : k === "dehors" ? "D'ici, la droite coupe l'axe vertical trop près du bord, ou en dehors du plan : on ne peut pas la lire. Déplace Rayo." : ""; }
    if (non) { this.note = non; this.couleur = "non"; this.info = m.id; this.infoVue = true; this.sons.fx("refus"); return this.maj(); }
    const { axe, angle, k } = this; this.lacher(); if (this.l.calme) { this.axe = axe; this.angle = angle; this.k = k; } this.cible = m.id; this.reglerSeul(); this.info = null; this.sons.fx("choix"); this.maj();
  }
  private async marcher(u: Unite, c: P): Promise<void> { const ev = deplacer(this.e, u.id, c); if (!ev.length) return; this.pas++; this.occupe = true; this.sons.fx("pas"); await this.raconter(ev, this.e); this.occupe = false; if (this.cible !== null && !ciblables(this.e, this.choisi!).some((m) => m.id === this.cible)) this.cible = null; this.autoCibler(); this.maj(); }
  /** Retour d'un cran : prévision, réglage, cible, déplacement, sélection. */
  retour(): void {
    if (!this.ouvert || this.occupe || this.continuer || !this.choisi || this.prevoir || this.l.decouverte) return; this.sons.fx("ferme"); this.note = "";
    if (this.prevu !== null) this.prevu = null; else if (this.vers) this.vers = null; else if (this.cible !== null) { this.cible = null; this.lacher(); } else { const u = this.robot!; if (u.depart && annulerPas(this.e, u.id)) { this.monde.poser(u.id, u); } else if (!this.l.calme) this.choisi = null; } this.maj();
  }
  private montrerIndice(): void { if (this.cible === null || !this.actif()) return; this.aide = true; this.sons.fx("ouvre"); this.maj(); $(".indice").scrollIntoView({ block: "nearest" }); }

  /* ─────────── Agir ─────────── */
  private async principal(): Promise<void> {
    if (this.continuer) { const c = this.continuer; this.continuer = null; c(); return; }
    if (!this.actif()) return; if (this.cible !== null) { if (this.pret()) await this.lancer(); else if (this.placable) { const q = this.e.permis!; if (this.choisi === "miro") this.axe = q.axes![0]!; else if (this.choisi === "pivo") this.angle = q.angles![0]! as 90 | -90 | 180; else this.k = q.k![0]!; this.prevu = null; this.sons.fx("clic"); this.maj(); } return; }
    const restent = robots(this.e).filter((r) => !r.agi).length; if (restent && !this.sur && machines(this.e).length) { this.sur = true; this.sons.fx("tick"); this.maj(); setTimeout(() => { if (this.sur && this.ouvert) { this.sur = false; this.maj(); } }, 3500); return; }
    await this.terminer();
  }
  private async lancer(): Promise<void> {
    const a = this.action()!, avant = copie(this.e), r = this.choisi!, m = unite(this.e, this.cible!)!, aide = this.aide; let juste = false, t = "", titre = ""; const decouvre = !!this.l.decouverte || this.direct;
    if (a.robot === "compa") { juste = (m.x - this.robot!.x) ** 2 + (m.y - this.robot!.y) ** 2 === a.r2; if (!juste) t = expliquerCompa(avant, m, a.r2); }
    else if (a.robot === "rayo") { const u = this.robot!, ok = (q: P): boolean => q.y * a.a.d * a.b.d === a.a.n * q.x * a.b.d + a.b.n * a.a.d; juste = ok(u) && ok(m); if (!juste) t = expliquerRayo(avant, m, a.a, a.b); }
    else { const i = imageDe(this.e, a)!, dehors = !dedans(this.e, i); juste = this.prevu === "dehors" ? dehors : !!this.prevu && egal(this.prevu, i); if (!juste) t = expliquer(avant, a, this.prevu === "dehors" ? null : this.prevu); }
    if (!juste && !decouvre) this.noter(fauteGrille(avant, a, m, this.prevu === "dehors" ? null : this.prevu)); if (decouvre) juste = true; this.actions++; this.occupe = true; this.info = null; this.glisse = null; this.monde.fantome(null, null, "", "robot"); this.monde.nettoyerTraces(); this.monde.effacer(); this.monde.fantome(null, null); if (a.robot !== "compa" && a.robot !== "rayo" && this.prevu && this.prevu !== "dehors") { if (this.prevoir) this.monde.marquer([this.prevu], "cage", "#1aa7ff"); else this.monde.fantome(m.id, this.prevu, COULEURS[r]); } this.maj();
    const elan = this.e.elan, ev = agir(this.e, a, aide || decouvre ? null : juste); if (aide) { this.e.essais++; if (juste) this.e.justes++; }
    if (!decouvre) this.x.essais++; if (decouvre) { /* on regarde, on ne compte pas */ } else if (juste) { this.x.justes++; this.suite++; this.x.compte["suite"] = Math.max(this.x.compte["suite"] ?? 0, this.suite); } else this.suite = 0;
    if (a.robot === "compa" || a.robot === "rayo") { const n = ev.filter((q) => q.t === "degats" && unite(avant, q.id)?.genre === "machine").length; if (n >= 3) this.x.compte["triple"] = 1; }
    for (const q of this.toutes(avant, a)) achever(this.monde, avant, q.a, { x: q.m.x, y: q.m.y }); this.monde.pencher(m); await this.raconter(ev, avant, a); this.monde.pencher(null); if (!decouvre) this.sons.fx(juste ? "juste" : "faux"); this.monde.fantome(null, null);
    if (this.e.elan > elan) this.sons.fx("elan");
    if (juste) titre = this.e.elan > elan ? "Prévision juste : un Élan gagné !" : "Prévision juste"; else titre = a.robot === "rayo" ? "Le rayon ne part pas sur la cible" : a.robot === "compa" ? "L'onde passe à côté" : "L'image n'était pas là";
    this.sauver(); this.ratee = !juste && this.prevu && this.prevu !== "dehors" ? this.prevu : null; this.cible = null; this.lacher(); const u = trouverRobot(this.e, r); if (u) this.monde.fini(u.id, u.agi);
    this.monde.lier(null); if (this.l.calme) return this.suiteCalme({ robot: r, titre, t, juste }, decouvre, ev, avant, a);
    this.monde.menacer(this.e); this.message = { robot: r, titre, t, juste }; if (juste) { this.maj(); await attendre(this.e.elan > elan ? 1400 : 850); } else { this.maj(); await new Promise<void>((ok) => { this.continuer = ok; this.maj(); }); }
    this.message = null; this.monde.nettoyerTraces(); this.occupe = false; this.choisi = null; if (this.e.fini) { await this.conclure(); return; } this.maj();
  }
  /** Quand les machines sont soudées, la construction se trace pour chacune. */
  private toutes(e: Etat, a: Action): { a: Action; m: Unite }[] { if (!("cible" in a)) { const m = unite(e, this.cible ?? -1) ?? machines(e)[0]!; return [{ a, m }]; } const c = unite(e, a.cible)!; return (e.ensemble ? [c, ...machines(e).filter((m) => m !== c)] : [c]).map((m) => ({ a: { ...a, cible: m.id }, m })); }
  /** Le réglage est fait, même si la machine n'est pas encore choisie. */
  private reglee(): boolean { return this.choisi === "miro" ? !!this.axe : this.choisi === "pivo" ? !!this.angle : this.choisi === "zoom" ? this.k !== null : false; }
  private frappe = false;
  private lire(g: NonNullable<Jeu["message"]>): Promise<void> { this.message = g; return new Promise<void>((ok) => { this.continuer = ok; this.maj(); }).then(() => { this.message = null; }); }
  /** Après une action sans pression : un mot si c'est juste, une explication sinon, et on enchaîne tout seul. */
  private async suiteCalme(g: NonNullable<Jeu["message"]>, decouvre: boolean, ev: Ev[], avant: Etat, a: Action): Promise<void> {
    const i = imageDe(avant, a), m = this.monde, bot = (): number => trouverRobot(this.e, g.robot)?.id ?? -1, cible = "cible" in a ? unite(this.e, a.cible) : undefined, cages = this.e.objectif.sorte === "cages";
    const touche = ev.some((q) => q.t === "mort" || q.t === "chute" || q.t === "cage" || q.t === "degats" && unite(avant, q.id)?.genre === "machine"), boum = this.e.pris > avant.pris, bon = this.e.ensemble ? !machines(this.e).length : this.e.objectif.sorte === "frapper" ? boum : decouvre ? touche : g.juste, casse = this.e.reseau <= 0;
    const gros = boss(this.e); if (bon && gros && boum) await m.cogner(gros.id, this.resteBoss(this.e.pris));
    if (bon) { const c = i && dedans(avant, i) ? i : trouverRobot(this.e, g.robot); if (this.prevoir && cible) { m.effacer(); this.sons.fx("cage"); m.capturer(cible.id); } if (c) m.crier(c, this.prevoir ? "Capturée !" : boum ? "Boum !" : "Et hop !", "#0b8f63"); m.jouer(m.acteur(bot()), "yes"); for (const b of this.e.unites) if (b.genre === "bat") m.foule.humeur(String(b.id), "joie"); this.jauges(); await attendre(950); }
    else if (!cages && !casse) {
      m.jouer(m.acteur(bot()), "no"); if (this.prevoir && cible) m.crier(p(cible.x, cible.y), "Ratée !", "#c4260d"); await attendre(350); if (await this.riposte()) return this.tombe(); this.occupe = true; this.frappe = true;
      if (!g.t || decouvre) g = { ...g, titre: "Elle n'est pas tombée où il fallait", t: this.e.ensemble && machines(this.e).length < machines(avant).length ? "Il fallait les faire tomber toutes en même temps. Cherche un réglage qui va pour chacune." : MANQUE[g.robot] || g.t, juste: false }; else g = { ...g, titre: "Le piège était vide" }; if (a.robot === "compa" || a.robot === "rayo") g.titre = "À côté !"; if (gros && !this.e.ensemble) g.titre = "Tu l'as raté !";
      if (this.prevoir) achever(m, avant, a, { x: avant.unites.find((u) => u.id === cible!.id)!.x, y: avant.unites.find((u) => u.id === cible!.id)!.y }); await this.lire(g);
    }
    m.nettoyerTraces(); this.ratee = null; this.choisi = null; m.miroir(null);
    if (!this.e.fini) finirTour(this.e); if (this.e.fini) { this.occupe = false; await this.conclure(); return; }
    m.ranger(this.e); if (bon && this.prevoir && cible) m.montrer(cible.id, false); for (const r of robots(this.e)) m.fini(r.id, false); this.debutTour = copie(this.e);
    if (!this.prevoir && !cages && coupsMinimum(this.e, Math.min(1 + machines(this.e).length, this.e.objectif.tours - this.e.tour + 1)) === 0) { this.occupe = false; const n = this.recommence; this.recommencer(); this.recommence = n; this.note = "On remet tout en place. L'immeuble, lui, reste abîmé."; const t = this.note; this.maj(); this.note = t; return; }
    this.occupe = false; this.commencerTour(); this.maj();
  }
  private async terminer(): Promise<void> {
    this.sur = false; this.vider(); this.occupe = true; this.monde.effacer(); this.monde.menacer(this.e, null, true); this.maj(); this.sons.fx("tour"); const avant = copie(this.e); const ev = finirTour(this.e);
    await this.raconter(ev, avant); if (this.e.fini) { this.occupe = false; await this.conclure(); return; }
    this.monde.ranger(this.e); this.monde.echelleNormale(this.e.unites.map((u) => u.id)); this.monde.voiler(); for (const r of robots(this.e)) this.monde.fini(r.id, false); this.debutTour = copie(this.e); this.occupe = false; this.commencerTour(); this.maj(); this.bandeau(`Tour ${this.e.tour}`);
  }
  private async conclure(): Promise<void> {
    if (this.l.casse && this.e.fini === "gagne" && !reussi(this.l.casse, this.e)) this.e.fini = "perdu";
    const gagne = this.e.fini === "gagne", deja = this.frappe; this.occupe = true; this.frappe = false;
    if (!gagne && this.l.calme && deja && this.e.reseau > 0) { this.occupe = false; this.recommencer(); this.note = "On remet tout en place. L'immeuble, lui, reste abîmé."; const t = this.note; this.maj(); this.note = t; return; }
    const gros = boss(this.e); if (gagne && gros && this.l.boss) { if (this.e.objectif.sorte !== "frapper") { this.sons.fx("choc"); await this.monde.cogner(gros.id, this.resteBoss(1)); } this.l.boss.pris++; this.jauges(); }
    if (!gagne && this.l.calme) { const r = robots(this.debut)[0]!.type as Robot; if (this.e.reseau <= 0) { await attendre(500); this.pertes += this.etages; return this.tombe(); } if (await this.riposte()) return this.tombe(); await this.lire({ robot: r, titre: "Trop tard !", t: robots(this.e).length ? "Plus de coups, et elle en profite. On remet tout en place, et on cherche un meilleur chemin." : "Aïe. Je suis en panne. On remet tout en place.", juste: false }); this.occupe = false; this.recommencer(); return; }
    this.monde.nettoyerTraces(); this.monde.effacer(); this.maj(); const derniere = (this.l.manche ?? 0) >= (this.l.manches ?? 1) - 1; if (gagne) { this.monde.feter(derniere); if (!derniere) this.sons.fx("etoile"); } await attendre(gagne ? derniere ? 1500 : 900 : 700); this.ouvert = false; $("#tuto").hidden = true;
    this.finir({ gagne, etat: this.e, recommence: this.recommence || this.planC, planC: this.planC, quitte: false, pertes: this.pertes });
  }
  get planCPossible(): boolean { return this.resteC > 0 && this.debutTour.tour > 1; }
  /** Plan C : on rejoue le tour depuis son début. */
  reprendreTour(): void { this.resteC--; this.planC = true; this.e = copie(this.debutTour); this.message = null; this.continuer = null; this.vider(); this.ouvert = true; this.occupe = false; $("#jeu").hidden = false; this.sons.fx("elan"); this.poser(); this.commencerTour(); this.maj(); this.bandeau("Plan C"); }
  reprendre(): Promise<Fin> { this.reprendreTour(); return new Promise((ok) => { this.finir = ok; }); }
  private async demanderPlanC(): Promise<void> { if (!this.actif()) return; if (this.l.plansC > 9) { this.recommencer(); this.sons.fx("ouvre"); return; } if (this.resteC > 0) this.reprendreTour(); }
  private bandeau(t: string, ms = 1250): void { bandeau(t, ms); }
  private resteBoss(n: number): number { const b = this.l.boss; return b ? Math.max(0, 1 - (b.pris + n / (this.e.objectif.sorte === "frapper" ? this.e.objectif.nombre : 1)) / b.total) : .5; }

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
    const e = this.e, o = e.objectif; $("#m-nom").textContent = this.l.nom; $("#m-but").textContent = this.l.but.replace(/ ([:;!?])/g, "\u00a0$1");
    const j = $("#jauges"); j.replaceChildren(); const pts = (n: number, sur: number): HTMLElement => h("i.pts", {}, ...Array.from({ length: sur }, (_, i) => h(i < n ? "i.on" : "i")));
    if (this.l.calme) {
      if (this.l.sobre && this.etages === ETAGES) return; // la toute première mission : rien d'autre que le geste. L'immeuble se montre s'il est touché
      j.append(...compteurs(this.l, this.etages));
      if (o.sorte === "prevoir") j.append(h("span.jauge.justes", { "aria-label": `${e.justes} bonnes réponses sur ${o.nombre}` }, "Capturées", pts(Math.min(e.justes, o.nombre), o.nombre))); else if (o.tours < 20) j.append(h("span.jauge.coups", {}, o.tours === 1 ? "Un seul coup" : `Coup ${Math.min(e.tour, o.tours)} sur ${o.tours}`)); return;
    } const un = this.l.plansC > 9 && !!o && o.tours === 1;
    j.append(h("span.jauge", { title: "Tours" }, icone("sablier"), un ? "Un seul tour" : `Tour ${e.tour} sur ${o.tours}`));
    if (o.sorte === "cages") j.append(h("span.jauge.bleue", { title: "Machines capturées" }, icone("cadre"), `${e.pris} sur ${o.nombre}`)); const col = e.unites.find((u) => u.type === "colosse"); if (col) j.append(h("span.jauge.rouge", { title: "Colosse" }, icone("crane"), `${col.pv} sur ${col.max}`));
    if (e.reseauMax > 1) j.append(h("span.jauge.reseau", { title: "Immeubles qu'on peut encore perdre avant la défaite", "aria-label": `${e.reseau} sur ${e.reseauMax}` }, icone("immeuble"), h("i.pts", {}, ...Array.from({ length: Math.min(8, e.reseauMax) }, (_, i) => h(i < e.reseau ? "i.on" : "i")))));
    if (robots(e).length > 1 && !this.l.casse && o.tours > 1) j.append(h("span.jauge.elan", { title: "4 prévisions justes d'affilée donnent un Élan : un robot peut rejouer" }, icone("eclair"), h("i.pts", {}, ...Array.from({ length: 4 }, (_, i) => h(i < e.jauge ? "i.on" : "i"))), e.elan ? h("b", {}, `× ${e.elan}`) : null));
  }
  private partantes: number[] = [];
  private marques(): void {
    const e = this.e, m = this.monde, u = this.robot; this.nommer(); if (!this.occupe && !this.message) this.partantes = this.cible === null || this.noms.size < 2 ? [] : e.ensemble ? machines(e).map((k) => k.id) : [this.cible]; m.lettrer(this.noms, this.partantes); if (this.occupe && !this.message) { m.effacer(); m.viserBut([]); return; } m.effacer(); if (!(this.choisi === "vecto" && this.cible !== null) && !this.message) m.lier(null); if (!(this.choisi === "miro" && this.axe) && !this.message) m.miroir(null); if (!this.saut || this.choisi !== "vecto" || this.cible === null) m.fantome(null, null, "", "robot"); if (!this.message) m.nettoyerTraces(); else if (this.ratee) m.marquer([this.ratee], "fantome", "#8a92a3");
    if (e.cages.length) m.marquer(e.cages, "cage", "#1aa7ff"); if (e.emergences.length) m.marquer(e.emergences, "sortie", VERMILLON); const f = e.effondre[0]; if (f?.length && !this.occupe) m.marquer(f, "fissure", "#5b3a2a"); m.viserBut(this.message ? [] : this.buts()); if (this.message) return;
    m.menacer(e, this.info ?? this.cible);
    const v = this.vue(), et = this.etapeActuelle(), ou = et?.ou?.(v); if (ou) m.marquer([ou], "choix", "#ffc21a");
    if (this.info !== null) { const k = unite(e, this.info); if (k) m.marquer([k], "choix", VERMILLON); }
    if (!u) { m.fantome(null, null); return; }
    const c = COULEURS[this.choisi!]; m.marquer([u], "choix", c); if (u.agi) return;
    if (this.cible === null) { m.fantome(null, null); const l = [...casesRobot(e, u).entries()].filter(([, x]) => x.length).map(([k]) => { const [x, y] = k.split(",").map(Number); return p(x!, y!); }); if (l.length && !(this.l.calme && e.fige)) { m.marquer(l, "aller", "#3d7bff"); this.leurres(u); } m.marquer(ciblables(e, this.choisi!).filter((k) => !this.cachee(k)), "cible", VERMILLON); if (this.choisi === "miro" && this.axe) { tracerAxe(m, e, u, this.axe); m.miroir(u, this.axe); } return; }
    const t = unite(e, this.cible); if (!t) return; m.marquer(e.ensemble ? machines(e) : [t], "cible", VERMILLON); if (this.marchable && !this.l.decouverte) { m.marquer([...casesRobot(e, u).entries()].filter(([, x]) => x.length).map(([k]) => { const [x, y] = k.split(",").map(Number); return p(x!, y!); }), "aller", "#3d7bff"); this.leurres(u); } if (this.choisi === "vecto") { m.lier(u.id, t.id); if (!this.vers && !this.prevoir || this.l.decouverte) m.marquer(sauts(e), "saut", "#ff9a1f"); const s = this.saut; if (s) { m.marquer([s], "choix", c); fleche(m, u, s, c, .1); m.fantome(u.id, s, c, "robot"); } }
    if (this.choisi === "miro" && this.axe) { tracerAxe(m, e, u, this.axe); m.miroir(u, this.axe); }
    if (this.choisi === "rayo" && !this.message) visee(m, u, t);
    if (this.l.decouverte) { this.montrerImage(u, t); return; }
    if (this.prevoir) { if (this.choisi === "pivo" && this.angle) m.etiquette(`${Math.abs(this.angle)}°`, u, c, 1.5, .5); if (this.choisi === "zoom" && this.k) m.etiquette(`× ${this.k === .5 ? "1/2" : this.k}`, u, c, 1.5, .5); } if (this.aide) commencer(m, e, { robot: this.choisi!, ...(this.vers ? { vers: this.vers } : {}), ...(this.axe ? { axe: this.axe } : {}), ...(this.angle ? { angle: this.angle } : {}), ...(this.k !== null ? { k: this.k } : {}) } as Parameters<typeof commencer>[2], t);
    m.fantome(this.prevu && this.prevu !== "dehors" ? t.id : null, this.prevu && this.prevu !== "dehors" ? this.prevu : null, c);
  }
  /** Ce qu'il faut atteindre ou protéger, montré sur le plateau lui-même. */
  private buts(): { c: P; quoi: "la" | "garde" | "abattre" }[] {
    const e = this.e, o = e.objectif, trous = e.trous.map((c) => ({ c, quoi: "la" as const })), gardes = e.unites.filter((u) => u.genre === "bat").map((u) => ({ c: p(u.x, u.y), quoi: "garde" as const })); if (o.sorte === "prevoir") return []; if (e.cages.length) return e.cages.map((c) => ({ c, quoi: "la" as const }));
    if (o.sorte === "frapper") { const b = boss(e); return b ? [{ c: p(b.x, b.y), quoi: "abattre" }] : []; } if (this.l.calme) return trous; if (o.sorte === "vider") return trous.length && o.tours <= 3 ? trous : []; if (o.sorte === "colosse") return e.unites.filter((u) => u.type === "colosse").map((u) => ({ c: p(u.x, u.y), quoi: "abattre" as const })); if (o.sorte === "tram") return e.voie.length ? [{ c: e.voie.at(-1)!, quoi: "la" }] : []; return e.tour === 1 || o.tours === 1 ? gardes : [];
  }
  /** Découverte : l'image bouge en direct pendant qu'on règle. */
  private montrerImage(u: Unite, t: Unite): void {
    const e = this.e, m = this.monde, r = this.choisi!, c = COULEURS[r];
    if (!this.l.calme || !machines(e).length) return; if (!this.e.fige && r !== "vecto" && this.l.tuto !== "miroir") m.marquer([...casesRobot(e, u).entries()].filter(([, x]) => x.length).map(([k]) => { const [x, y] = k.split(",").map(Number); return p(x!, y!); }), "aller", "#3d7bff");
    if (r === "compa") { commencer(m, e, { robot: r }, t); const dx = Math.abs(t.x - u.x), dy = Math.abs(t.y - u.y); if (dx) m.etiquette(nb(dx), p((u.x + t.x) / 2, u.y)); if (dy) m.etiquette(nb(dy), p(t.x, (u.y + t.y) / 2)); if (Number(this.r2) > 0) m.cercle(u, Math.sqrt(Number(this.r2)), c, .12); return; }
    if (r === "rayo") { const a = lireFrac(this.a), b = lireFrac(this.b); if (b) reperer(m, b); if (a && b) droiteTracee(m, a, b); return; }
    const a = r === "vecto" ? this.saut && { robot: r, cible: t.id, vers: this.saut } as Action : this.action(); if (!a) { m.fantome(null, null); return; } const i = imageDe(e, a)!; if (r === "vecto") fleche(m, t, i, c, .1); else achever(m, e, a, t);
    m.fantome(t.id, Number.isInteger(i.x) && Number.isInteger(i.y) ? i : null, c, "image", { ...(a.robot === "zoom" ? { k: a.k } : {}), opacite: .6 });
  }
  portrait(r: string): HTMLElement { return h(`span.portrait.p-${r}`, { "aria-hidden": "true" }, h("img", { src: `${this.portraits}${r}.webp`, alt: "", draggable: "false" })); }
  private panneau(): void {
    const e = this.e, u = this.robot, vise = this.cible !== null; const pan = $("#panneau"); pan.classList.toggle("vise", vise && !this.message); pan.classList.toggle("parle", !!this.message); if (this.l.calme) return this.panneauCalme();
    $("#equipe").replaceChildren(...["vecto", "miro", "pivo", "compa", "zoom", "rayo"].map((r) => trouverRobot(this.debut, r as Robot)).filter((x): x is Unite => !!x).map((d) => {
      const r = d.type as Robot, x = trouverRobot(e, r); return h(`button.equipier.p-${r}${this.choisi === r ? ".choisi" : ""}${x?.agi ? ".agi" : ""}${x ? "" : ".hs"}`, { type: "button", disabled: !x || this.occupe, onclick: () => this.choisir(this.choisi === r ? null : r), "aria-pressed": String(this.choisi === r) }, this.portrait(r), h("b", {}, ROBOTS[r].nom), h("span.vies", { "aria-label": x ? `${x.pv} points de vie sur ${x.max}` : "en panne" }, ...Array.from({ length: d.max }, (_, i) => h(x && i < x.pv ? "i.on" : "i"))), h("small", {}, !x ? "En panne" : x.agi ? "A joué" : "Prêt"));
    }));
    const z = $("#action"); z.replaceChildren(); const dire = (...c: Parameters<typeof h>[2][]): void => { z.append(h("p.consigne", {}, ...c)); };
    if (this.message) { const g = this.message; z.append(h(`div.bulle${g.juste ? ".juste" : ".faux"}`, {}, this.portrait(g.robot), h("div", {}, h("h3", {}, g.titre), g.t ? h("p", {}, g.t) : null))); }
    else if (this.occupe) { z.append(h("p.consigne.attente", {}, "…")); if (machines(e).length && !e.brouillard) z.append(this.ordre()); }
    else if (!u) {
      const k = this.info !== null ? unite(e, this.info) : undefined; if (k) z.append(this.fiche(k)); else { if (e.brouillard) z.append(this.radio()); const reste = robots(e).filter((r) => !r.agi).length; dire(reste ? "Choisis un robot, ou touche une machine pour lire ce qu'elle prépare." : e.elan && robots(e).length > 1 ? "Tous les robots ont joué. Tu as un Élan : choisis un robot pour le faire rejouer." : "Tous les robots ont joué. Termine le tour."); }
    } else if (u.agi) { z.append(this.entete(this.choisi!)); if (e.elan > 0 && !this.l.casse) z.append(bouton("large.elan", () => { donnerElan(e, u.id); this.monde.fini(u.id, false); this.sons.fx("elan"); this.maj(); }, icone("eclair"), `Dépenser un Élan : ${ROBOTS[this.choisi!].nom} rejoue`)); else dire(`${ROBOTS[this.choisi!].nom} a déjà joué ce tour-ci.`, robots(e).length > 1 && !this.l.casse && e.objectif.tours > 1 ? " 4 prévisions justes donnent un Élan pour rejouer." : ""); }
    else if (!vise) { z.append(this.entete(this.choisi!)); if (e.brouillard) z.append(this.radio()); const marche = casesRobot(e, u).size > 1, c = ciblables(e, this.choisi!).length; if (this.choisi === "rayo" && marche && !c && !this.note) z.append(h("p.note", { role: "status" }, "D'ici, aucune droite ne se lit. Cherche une case d'où la droite monte ou descend d'un nombre entier quand on avance de 1.")); dire(marche ? u.bouge ? "Tu peux encore le déplacer (cases bleues). " : "Touche une case bleue pour marcher. " : e.fige ? "Batterie à plat : il agit depuis sa case. " : "", e.brouillard ? "Touche la case d'une machine pour la repérer, puis vise-la." : c ? "Touche une machine entourée pour la viser." : this.choisi === "rayo" ? "" : `Aucune machine à portée (${portee(e, this.choisi!) > 50 ? "partout" : S(portee(e, this.choisi!), "case")}).`); }
    else z.append(this.viseur());
    if (!this.message && !this.occupe && u && !u.agi) { const q = this.quelle(); if (q) z.querySelector(".entete") ? z.querySelector(".entete")!.after(q) : z.prepend(q); }
    if (!this.message && !this.occupe && !vise && this.info === null && !e.brouillard && machines(e).length) z.append(this.ordre());
    if (this.note) z.append(h(`p.note${this.couleur ? `.${this.couleur}` : ""}`, { role: "status" }, this.note)); if (this.note) z.lastElementChild!.scrollIntoView({ block: "nearest" });
    // Les commandes du bas
    $("#panneau footer").hidden = false; $("#annuler").hidden = $("#plan-c").hidden = false; const f = $("#fin-tour") as HTMLButtonElement; f.className = ""; f.hidden = false; f.disabled = false; if (this.continuer) { f.classList.add("suite"); f.replaceChildren("Compris", icone("suite")); } else if (vise && !this.message) this.boutonLancer(f, "Lancer");
    else { f.disabled = this.occupe; const n = robots(e).filter((r) => !r.agi).length; f.replaceChildren(this.sur ? `Sûr ? ${n > 1 ? `${n} robots n'ont` : "1 robot n'a"} pas joué` : "Terminer le tour", icone("fin")); if (this.sur) f.classList.add("sur"); else if (!n && !e.elan) f.classList.add("invite"); }
    const an = $("#annuler") as HTMLButtonElement; an.disabled = this.occupe || !this.choisi; an.querySelector("span")!.textContent = this.cible === null && u?.depart && !u.agi ? "Annuler" : "Retour"; const pc = $("#plan-c") as HTMLButtonElement, un = this.l.plansC > 9; pc.disabled = this.occupe || (un ? this.actions === 0 && !robots(e).some((r) => r.bouge) : this.resteC < 1 || this.actions === 0 && cle(p(e.tour, 0)) === cle(p(this.debutTour.tour, 0)) && !robots(e).some((r) => r.agi || r.bouge)); pc.replaceChildren(icone("recommencer"), h("span", {}, un ? "Recommencer" : "Plan C")); pc.title = un ? "Reprendre depuis le début" : "Rejouer ce tour depuis le début (une fois par mission)";
    const ind = $("#b-indice") as HTMLButtonElement; ind.hidden = !vise || !!this.message; ind.disabled = this.aide || this.occupe;
  }
  /** Missions sans pression : une seule phrase, le réglage, un gros bouton. */
  private panneauCalme(): void {
    const e = this.e, z = $("#action"), g = this.message, r = this.choisi ?? robots(this.debut)[0]!.type as Robot, vise = this.cible !== null, calc = r === "compa" || r === "rayo"; if (this.occupe && !g && z.children.length) { document.querySelectorAll<HTMLButtonElement>("#action button, #panneau footer button").forEach((b) => { b.disabled = true; }); $("#fin-tour").classList.remove("invite"); return; } z.replaceChildren(); $("#equipe").replaceChildren();
    if (g) z.append(h(`div.bulle${g.juste ? ".juste" : ".faux"}`, {}, this.portrait(g.robot), h("div", {}, h("h3", {}, g.titre), g.t ? h("p", {}, g.t) : null)));
    else { const v = this.vue(), t = this.occupe ? this.l.but : (this.hesite && r !== "vecto" && this.reglee() ? "Ton réglage est prêt. **Quelle machine** veux-tu envoyer ?" : GUIDES[this.l.tuto ?? ""]?.(v)) ?? this.l.but; z.append(h("div.guide", {}, this.portrait(r), h("p", {}, ...riche(t || "…")))); if (this.coups && !this.occupe && e.tour === 1 && !this.note && (e.ensemble || !vise)) z.append(h("p.regle-coups", {}, ...riche(e.ensemble ? `**${liste([...this.noms.values()])}** sont soudées : elles partent **toutes ensemble**. Tu as **un seul coup**.` : `À chaque coup, tu envoies **une seule machine** : celle que tu choisis. Tu as **${e.objectif.tours} coups**.`))); if (!this.occupe && !this.robot?.agi) { const q = this.quelle(); if (q) z.append(q); } if (!this.occupe && (vise || this.hesite && r !== "vecto") && !this.prevoir) { const s = this.viseur(); if (s.children.length) z.append(s); } if (this.note && !this.occupe) z.append(h(`p.note${this.couleur ? `.${this.couleur}` : ""}`, { role: "status" }, this.note)); }
    const f = $("#fin-tour") as HTMLButtonElement, an = $("#annuler") as HTMLButtonElement, pc = $("#plan-c") as HTMLButtonElement, ind = $("#b-indice") as HTMLButtonElement; f.className = ""; f.hidden = false; f.disabled = false;
    if (this.continuer) { f.classList.add("suite"); f.replaceChildren("Compris", icone("suite")); } else if (!this.occupe && vise && !this.prevoir) { this.boutonLancer(f, LANCE[r]); if (!f.disabled) f.classList.add("invite"); } else if (this.hesite && r !== "vecto") { f.classList.add("lancer", "attend"); f.disabled = true; f.replaceChildren("Choisis une machine"); } else f.hidden = true;
    an.hidden = this.marchable || !!this.l.decouverte || this.prevoir || !!this.continuer || this.occupe || !(vise && (this.vers || !e.fige || machines(e).length > 1)); an.disabled = false; an.querySelector("span")!.textContent = "Retour"; pc.hidden = this.prevoir || !!this.continuer; pc.disabled = this.occupe || this.actions === 0 && !robots(e).some((k) => k.x !== trouverRobot(this.debut, k.type as Robot)?.x || k.y !== trouverRobot(this.debut, k.type as Robot)?.y); pc.replaceChildren(icone("recommencer"), h("span", {}, "Recommencer"));
    ind.hidden = !!this.l.decouverte || !vise || !!g || this.occupe || r === "vecto" && !this.vers; ind.disabled = this.aide; $("#panneau footer").hidden = f.hidden && an.hidden && pc.hidden && ind.hidden; const H = $("#panneau").offsetHeight; if (H !== this.hauteur) { this.hauteur = H; this.placer(); } this.montrerGeste();
  }
  /** « Quelle machine ? » : le choix se fait ici ou sur le plan, et se change jusqu'au lancer. */
  private quelle(): HTMLElement | null {
    const l = machines(this.e).filter((k) => this.noms.has(k.id) && !this.cachee(k)); if (l.length < 2 || this.e.ensemble || this.prevoir || this.prevu !== null) return null; const ok = ciblables(this.e, this.choisi!);
    return h(`div.quelle${this.cible === null ? ".vide" : ""}`, { role: "group", "aria-label": "Quelle machine ?" }, h("b", {}, this.cible === null ? "Quelle machine ?" : "Machine visée"), h("div", {}, ...l.map((k) => { const n = this.noms.get(k.id)!, b = h(`button${this.cible === k.id ? ".actif" : ""}${ok.includes(k) ? "" : ".loin"}`, { type: "button", "aria-pressed": String(this.cible === k.id), "aria-label": this.nom(k), onclick: () => { if (this.actif() && this.cible !== k.id) { this.note = ""; this.couleur = ""; this.viser(k); } } }, n); b.addEventListener("pointerenter", () => this.monde.survoler(p(k.x, k.y), "#ff3b1f")); b.addEventListener("pointerleave", () => this.monde.survoler(null)); return b; })));
  }
  private entete(r: Robot): HTMLElement { return h("div.entete", {}, h("div", {}, h("h3", {}, ROBOTS[r].nom, h("small", {}, POUVOIR[r])), h("p", {}, PHRASE[r]), ...(this.e.modules[r] ?? []).map((i) => { const m = MODULES[r].find((k) => k.id === i); return m ? h("p.branche", {}, icone("valider"), h("span", {}, h("b", {}, m.nom), h("i", {}, " : ", m.texte))) : h("p.branche", {}, icone("valider"), h("b", {}, "Blindage")); }))); }
  /** Ce que l'attaque annoncée va toucher, en toutes lettres. */
  private vises(k: Unite): string {
    const mot = (x: Unite): string => (x.genre === "bat" ? "un immeuble" : x.genre === "robot" ? ROBOTS[x.type as Robot].nom : x.genre === "tram" ? "le tram" : x.genre === "tour" ? "un obstacle (intact)" : `le ${this.nom(x)}`);
    return [...new Set(casesVisees(this.e, k).map((x) => sur(this.e, x)).filter((x): x is Unite => !!x && x !== k).map(mot))].join(" et ");
  }
  private fiche(k: Unite): HTMLElement {
    const n = force(k), t = k.type as Machine, rang = machines(this.e).indexOf(k) + 1;
    return h("div.fiche", {}, h("h3", {}, MACHINES[t].nom, h("small", {}, `${S(k.pv, "point")} de vie`)), h("p", {}, DIT[t]), k.att ? h("p", {}, h("b", {}, n ? `Va enlever ${S(n, "point")}` : "Trop petit pour faire mal"), n ? ` : ${this.vises(k) || "personne sur sa trajectoire"}.` : ".", ` Attaque en ${rang === 1 ? "1re" : `${rang}e`} position.`) : h("p", {}, "Ne prépare rien ce tour-ci."));
  }
  /** Sur grand écran : l'ordre des attaques annoncées. Survoler une ligne montre la machine sur le plan. */
  private ordre(): HTMLElement {
    return h("div.ordre", {}, h("h3", {}, "Leurs attaques, dans l'ordre"), h("ol", {}, ...machines(this.e).map((k) => {
      const n = k.att ? force(k) : 0, v = n ? this.vises(k) : "", degats = !!v && v !== "un réservoir (intact)", mal = v.split(" et ").some((x) => !/^le (?!tram)|réservoir|^$/.test(x)); const li = h(`li${mal ? ".mal" : degats ? ".bien" : ""}`, {}, h("b", {}, this.nom(k), this.monde.nu ? null : h("i", {}, coord(k))), h("span", {}, degats ? `${mal ? "vise" : "va frapper"} ${v}` : n ? "ne touchera rien" : "ne prépare rien"), h("em", {}, degats ? `−${n}` : ""));
      li.addEventListener("pointerenter", () => this.monde.survoler(p(k.x, k.y), "#ff3b1f")); li.addEventListener("pointerleave", () => this.monde.survoler(null)); return li;
    })));
  }
  private radio(): HTMLElement { return h("div.radio", {}, h("b", {}, icone("radio"), "Radio"), ...machines(this.e).map((k) => h(`span${this.cachee(k) ? "" : ".vu"}`, {}, `${this.nom(k)} `, h("i", {}, coord(k))))); }
  private viseur(): HTMLElement {
    const r = this.choisi!, t = this.cible === null ? null : unite(this.e, this.cible)!, z = h("div.viseur"); const nom = t ? this.nom(t) : ""; const etape = (s: string): void => { if (!this.l.calme) z.append(h("p.consigne", {}, ...riche(s))); };
    const choix = (l: { v: string; actif: boolean; dessin: Node; nom: string; clic: () => void; non?: boolean }[]): void => { z.append(h(`div.choix${this.cible !== null && !l.some((x) => x.actif) ? ".a-faire" : ""}`, { role: "group" }, ...l.map((x) => h(`button${x.actif ? ".actif" : ""}`, { type: "button", "aria-pressed": String(x.actif), disabled: x.non, onclick: () => { x.clic(); this.prevu = null; this.sons.fx("clic"); this.maj(); } }, x.dessin, h("span", {}, x.nom))))); };
    const q = this.e.permis; if (this.l.calme && (r === "miro" ? q?.axes : r === "pivo" ? q?.angles : r === "zoom" ? q?.k : undefined)?.length === 1) { if (this.entre()) z.append(h("p.note.non", {}, "L'image tomberait entre deux cases. Déplace Zoom.")); return z; }
    if (r === "miro") choix(([["v", "Vertical"], ["h", "Horizontal"], ["d", "Montant"], ["a", "Descendant"]] as const).filter(([v]) => this.e.permis?.axes?.includes(v) ?? true).map(([v, n]) => ({ v, nom: n, actif: this.axe === v, dessin: dessinAxe(v), clic: () => { this.axe = v; } })));
    if (r === "pivo") choix(([[90, "90° antihoraire"], [-90, "90° horaire"], [180, "180°"]] as const).filter(([v]) => this.e.permis?.angles?.includes(v) ?? true).map(([v, n]) => ({ v: String(v), nom: n, actif: this.angle === v, dessin: dessinAngle(v), clic: () => { this.angle = v; } })));
    if (r === "zoom") choix(kPossibles(this.e).map((v) => ({ v: String(v), nom: Math.abs(v) > 1 ? "2 fois plus loin" : Math.abs(v) < 1 ? "2 fois plus près" : "même distance", actif: this.k === v, dessin: h("b.k", {}, v < 0 ? "−" : "", Math.abs(v) === .5 ? fraction("1", "2") : String(Math.abs(v))), clic: () => { this.k = v; } })));
    if (r === "compa") { etape(`Distance entre Compa et le **${nom}** :`); const n = Number(this.r2), q = Math.sqrt(n); z.append(h("div.saisie", {}, racine(h("output.champ.actif", {}, this.r2 || h("em", {}, "?"))), h("span.vaut", {}, n > 0 ? `${Number.isInteger(q) ? "=" : "≈"} ${nb(Math.round(q * 10) / 10)} ${q >= 2 ? "cases" : "case"}` : "")), this.pave([..."1234567890"])); }
    else if (r === "rayo") { etape("Écris l'équation de la droite en pointillé."); const ch = (c: "a" | "b", v: string): HTMLElement => { const f = /^(−?\d+)\/(\d+)$/.exec(v); return h(`button.champ${this.champ === c ? ".actif" : ""}`, { type: "button", "aria-label": c, onclick: () => { this.champ = c; this.maj(); } }, f ? fraction(f[1]!, f[2]!) : v || h("em", {}, c)); }; z.append(h("div.saisie.droite", {}, h("i", {}, "y"), "=", ch("a", this.a), h("i", {}, "x"), "+", ch("b", this.b)), this.pave([..."1234567890", "−"])); }
    else if (r === "vecto" && !this.vers) etape("Sur quelle case **Vecto** atterrit-il ?");
    else if (this.entre()) z.append(h("p.note.non", {}, `L'image du ${nom} tomberait entre deux cases : les écarts avec Zoom doivent être pairs. Déplace Zoom ou change de rapport.`));
    else if (this.l.decouverte || this.direct) { /* l'image se voit déjà, ou le choix suffit */ } else if (this.action()) { etape(this.prevu === null ? `Où arrive le **${nom}** ? Touche la case de son image.` : this.prevu === "dehors" ? `Tu prévois que le **${nom}** heurte le bord du plan.` : `Tu prévois : le **${nom}** arrive en ${this.e.brouillard ? "cette case" : coord(this.prevu)}.`); z.append(bouton(`dehors${this.prevu === "dehors" ? ".actif" : ""}`, () => { this.prevu = "dehors"; this.sons.fx("fantome"); this.maj(); }, "Son image sort du plan")); }
    else etape(r === "miro" ? `Choisis l'**axe**. Il passe par Miro${this.marchable && casesRobot(this.e, this.robot!).size > 1 ? ", que tu peux encore déplacer (cases bleues)" : ""}.` : r === "pivo" ? `${this.e.permis?.angles?.length === 1 ? "Pivo est le **centre** du demi-tour. Place-le bien, puis valide." : "Choisis l'**angle** et le **sens**."}${this.marchable && casesRobot(this.e, this.robot!).size > 1 ? " Tu peux encore déplacer Pivo (cases bleues)." : ""}` : "Choisis le **rapport**.");
    if (this.aide) z.append(h("p.indice", {}, icone("indice"), h("span", {}, indice(r, { ...(this.axe ? { axe: this.axe } : {}), ...(this.angle ? { angle: this.angle } : this.e.permis?.angles?.length === 1 ? { angle: this.e.permis.angles[0]! } : {}), ...(this.k !== null ? { k: this.k } : {}) }), " ", h("small", {}, this.l.calme ? "" : "Avec un indice, la prévision ne remplit pas la jauge d'Élan.")))); if ((this.aide || this.l.decouverte && this.actions > 0) && this.calcule() && this.cours && !this.occupe) { const n: NomCours = r === "compa" ? "pythagore" : "droite"; z.append(h("button.revoir", { type: "button", onclick: () => void this.revoir(n) }, icone("recommencer"), COURS[n].revoir)); } return z;
  }
  private pave(l: string[]): HTMLElement { return h("div.pave", { style: `--n:${Math.ceil((l.length + 1) / 2)}` }, ...l.map((c) => h("button", { type: "button", onclick: () => this.taper(c) }, c === "/" ? fraction("▯", "▯") : c, c === "/" ? h("span.vh", {}, "fraction") : null)), h("button.efface", { type: "button", "aria-label": "Effacer", onclick: () => this.taper("<") }, icone("efface"))); }
  private taper(c: string): void {
    const mod = (v: string): string => (c === "<" ? v.slice(0, -1) : c === "−" ? (v.startsWith("−") ? v.slice(1) : `−${v}`) : c === "/" ? (/\d$/.test(v) && !v.includes("/") ? `${v}/` : v) : v.replace(/\D/g, "").length < 3 ? v + c : v);
    this.sons.fx("clic"); if (this.choisi === "compa") { if (/[\d<]/.test(c)) this.r2 = mod(this.r2).replace(/^0/, "").slice(0, 3); } else if (this.choisi === "rayo") { if (c === "/") return; this[this.champ] = mod(this[this.champ]).replace(/^(−?\d).*/, "$1"); if (this.champ === "b" && /\d$/.test(this.b) && !this.a && c !== "<") this.champ = "a"; } this.maj();
  }
  private touche(v: KeyboardEvent): void {
    if (!this.ouvert || v.ctrlKey || v.metaKey || v.altKey || document.querySelector("dialog[open]") || !$("#dialogue").hidden) return; const k = v.key;
    if (this.continuer && (k === "Enter" || k === " ")) { v.preventDefault(); void this.principal(); return; } if (this.occupe) return;
    if (this.cible !== null && this.calcule()) { if (/^\d$/.test(k)) return this.taper(k); if (k === "-") return this.taper("−"); if (k === "/") { v.preventDefault(); return this.taper("/"); } if (k === "Backspace") { v.preventDefault(); return this.taper("<"); } if (k === "Tab" && this.choisi === "rayo") { v.preventDefault(); this.champ = this.champ === "a" ? "b" : "a"; return this.maj(); } }
    if (k === "Enter") { if (this.cible !== null) { v.preventDefault(); void this.principal(); } } else if (k === "Escape" || k === "Backspace") { if (this.choisi) { v.preventDefault(); v.stopImmediatePropagation(); this.retour(); } } else if (/^[1-3]$/.test(k)) { const l = ["vecto", "miro", "pivo", "compa", "zoom", "rayo"].filter((r) => trouverRobot(this.debut, r as Robot)); const r = l[Number(k) - 1]; if (r) this.choisir(r as Robot); } else if (k === "t" || k === "T") { if (this.cible === null) void this.principal(); } else if (k === "i" || k === "I") this.montrerIndice();
  }

  /* ─────────── Pas à pas ─────────── */
  private vue(): Vue { const u = this.robot; return { choisi: this.choisi, bouge: !!u?.bouge, cible: this.cible !== null, regle: this.choisi === "vecto" ? !!this.vers : !!this.action(), vers: !!this.vers, prevu: this.prevu !== null, agi: this.actions, tour: this.e.tour, info: this.infoVue, saisi: this.calcule() && !!this.action(), essai: this.l.tuto === "miroir" ? this.pas > 0 : this.choisi === "vecto" ? !!this.saut : !!this.action(), portee: !!this.choisi && ciblables(this.e, this.choisi).length > 0, fige: this.e.fige, robotActif: this.choisi, sens: this.angle, k: this.k, libre: !this.e.permis || Object.values(this.e.permis).some((l) => l.length > 1), machine: () => machines(this.e)[0] ?? null, seul: (t) => machines(this.e).find((m) => m.type === t) ?? null, robot: (r) => trouverRobot(this.e, r) ?? null }; }
  private etapeActuelle(): Etape | undefined { return this.l.tuto && !this.l.calme ? TUTOS[this.l.tuto]?.[this.etape] : undefined; }
  private pasAPas(): void {
    const l = this.l.tuto && !this.l.calme ? TUTOS[this.l.tuto] : undefined, b = $("#tuto"); document.querySelectorAll(".montre").forEach((x) => x.classList.remove("montre")); if (!l) { b.hidden = true; return; } const v = this.vue(); let i = this.etape; while (i < l.length && l[i]!.fini(v)) i++; const change = i !== this.etape; this.etape = i; const et = l[i];
    const cache = !et || !!this.message || this.occupe; const etait = b.hidden; b.hidden = !et; b.classList.toggle("pale", cache); if (et) { b.replaceChildren(h("b", {}, `${i + 1}`), h("p", {}, ...riche(et.t))); if (et.bouton && !cache) document.querySelector(et.bouton)?.classList.add("montre"); } if (etait !== b.hidden) this.placer(); if (change && !this.occupe) this.marques();
  }
}
function dessin(d: string): SVGElement { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 40 40"); s.setAttribute("class", "dessin"); s.setAttribute("aria-hidden", "true"); s.innerHTML = d; return s; }
const dessinAxe = (a: string): SVGElement => dessin(`<path d="${{ v: "M20 4V36", h: "M4 20H36", d: "M7 33 33 7", a: "M7 7 33 33" }[a]}" stroke-width="4"/>${{ v: '<circle cx="10" cy="20" r="4"/><circle cx="30" cy="20" r="4" class="v"/>', h: '<circle cx="20" cy="30" r="4"/><circle cx="20" cy="10" r="4" class="v"/>', d: '<circle cx="12" cy="13" r="4"/><circle cx="27" cy="28" r="4" class="v"/>', a: '<circle cx="28" cy="13" r="4"/><circle cx="13" cy="28" r="4" class="v"/>' }[a]}`);
const dessinAngle = (a: number): SVGElement => dessin(a === 180 ? '<path d="M8 23A12 12 0 0 1 32 23" stroke-width="4"/><path d="M26 19 32 25 38 19" stroke-width="4"/><circle cx="20" cy="24" r="3"/>' : a > 0 ? '<path d="M32 28A18 18 0 0 0 12 11" stroke-width="4"/><path d="M19 5 11 11 18 18" stroke-width="4"/><circle cx="14" cy="29" r="3"/>' : '<path d="M8 28A18 18 0 0 1 28 11" stroke-width="4"/><path d="M21 5 29 11 22 18" stroke-width="4"/><circle cx="26" cy="29" r="3"/>');
export { trajet, fracTexte, frac, type Frac };

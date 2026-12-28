/** Une manche sans quadrillage : poser des pièges à l'arrivée, ou régler la transformation. Le plan est lisse, les outils sont ceux du cahier. */
import { type P, moins, p } from "../moteur/geo.ts";
import { type Defi, type Transfo, ROBOT_DE, dir, dist, expliquerLibre, imageT, indiceLibre, juger, lineaire, monterLibre, piedT, reglageInitial, retourner, surPlaque, rayonDe } from "../moteur/libre.ts";
import { type Etat, type Unite, boss, machines } from "../moteur/regles.ts";
import { $, h, icone, riche } from "./dom.ts";
import { type Monde, attendre } from "./monde.ts";
import { COULEURS, VERMILLON } from "./palettes.ts";
import { type Fin, type Jeu, type Lancement, ETAGES, bandeau, compteurs } from "./partie.ts";
import type { Sons } from "./sons.ts";
import { fleche } from "./traces.ts";
const ENCRE = "#12151f", RAD = Math.PI / 180;
const LANCE = { axe: "Traverser", centre: "Tourner", tourne: "Tourner", fleche: "Sauter", rapport: "Zoomer" } as const, SORTE = { axe: "miro", centre: "pivo", tourne: "pivo", fleche: "vecto", rapport: "zoom" } as const;
export type LancementLibre = Pick<Lancement, "nom" | "but" | "ciel" | "manche" | "manches" | "boss" | "perdu"> & { defi: Defi; type?: string; etat: Etat };
const nombre = (k: number): string => (k === .5 ? "1/2" : String(k));
export class Libre {
  ouvert = false; occupe = false; private l!: LancementLibre; private d!: Defi; e!: Etat; private finir!: (f: Fin) => void; private pieges: P[] = []; private reglage!: Transfo; private aide = 0; private etages = ETAGES; private pertes = 0; private rate = 0; private message: { titre: string; t: string } | null = null; private continuer: (() => void) | null = null; private note = "";
  private tire: { quoi: number | "place" | "tour"; dx: number; dy: number; bouge: boolean } | null = null; private touche = 0; private monde: Monde; private sons: Sons; private jeu: Jeu; private sauver: () => void; private juste: (oui: boolean) => void;
  constructor(monde: Monde, sons: Sons, jeu: Jeu, sauver: () => void, juste: (oui: boolean) => void) {
    this.monde = monde; this.sons = sons; this.jeu = jeu; this.sauver = sauver; this.juste = juste; const c = $("#toile");
    c.addEventListener("pointerdown", (v) => { if (!this.actif()) return; const q = monde.sousDoigt(v.clientX, v.clientY); if (q) this.prendre(q, v.pointerType === "touch"); if (this.tire) c.setPointerCapture(v.pointerId); });
    c.addEventListener("pointermove", (v) => { if (!this.ouvert) return; const q = monde.sousDoigt(v.clientX, v.clientY); if (!q) return; if (this.tire) { this.tire.bouge = true; this.glisser(p(q.x + this.tire.dx, q.y + this.tire.dy)); } else if (v.pointerType !== "touch" && this.actif()) c.style.cursor = this.sous(q, .5) !== null ? "grab" : this.d.geste === "poser" && this.dans(q) ? "crosshair" : ""; });
    const lacher = (): void => { if (!this.tire) return; this.tire = null; if (this.actif()) { this.sons.fx("choix"); this.maj(); } }; c.addEventListener("pointerup", lacher); c.addEventListener("pointercancel", lacher);
    addEventListener("keydown", (v) => { if (!this.actif()) return; const k = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>)[v.key]; if (!k) return; v.preventDefault(); if (v.shiftKey && this.reglage.s === "axe") this.tourner((k[0] || k[1]) * 2); else this.decaler(k[0] * .1, k[1] * .1); this.maj(); });
    $("#fin-tour").addEventListener("click", () => { if (!this.ouvert) return; if (this.continuer) { const f = this.continuer; this.continuer = null; f(); return; } if (this.actif() && this.pret()) void this.lancer(); });
    $("#b-indice").addEventListener("click", () => { if (!this.actif() || this.aide > 1) return; this.aide++; this.sons.fx("ouvre"); this.maj(); });
  }
  private actif(): boolean { return this.ouvert && !this.occupe && !this.continuer && !document.querySelector("dialog[open]") && $("#dialogue").hidden === true; }
  private dans(q: P): boolean { return surPlaque(this.d.forme, rayonDe(this.d), q, .25); }
  private pret(): boolean { return this.d.geste === "regler" ? this.touche > 0 : this.pieges.length === this.d.m.length; }

  /* ─────────── Le doigt ─────────── */
  /** Ce qu'on peut attraper à cet endroit. */
  private sous(q: P, r: number): number | "place" | "tour" | null {
    if (this.d.geste === "poser") { let k = -1, m = r; this.pieges.forEach((a, i) => { const x = dist(a, q); if (x < m) { m = x; k = i; } }); return k < 0 ? null : k; }
    const l = this.poignees(), ok = l.map((x) => ({ ...x, n: dist(x.c, q) })).filter((x) => x.n < r).sort((a, b) => a.n - b.n)[0]; return ok?.quoi ?? null;
  }
  private poignees(): { quoi: "place" | "tour"; c: P }[] {
    const t = this.reglage; if (t.s === "fleche") return [{ quoi: "place", c: p(t.c.x + t.v.x, t.c.y + t.v.y) }]; if (t.s === "tourne" && this.d.regle === "angle") return [{ quoi: "tour", c: this.manette() }];
    if (t.s !== "axe") return [{ quoi: "place", c: t.c }]; const u = dir(t.angle), b = (k: number): P => p(t.c.x + u.x * k, t.c.y + u.y * k), l: { quoi: "place" | "tour"; c: P }[] = [{ quoi: "place", c: t.c }]; for (const k of [1.6, -1.6]) l.push({ quoi: "tour", c: b(k) }); return l;
  }
  private manette(): P { const t = this.reglage as Extract<Transfo, { s: "tourne" }>, m = this.d.m[0]!; return imageT({ ...t, c: t.c }, p(t.c.x + (m.x - t.c.x) * 1.4 / dist(m, t.c), t.c.y + (m.y - t.c.y) * 1.4 / dist(m, t.c))); }
  private prendre(q: P, doigt: boolean): void {
    this.note = ""; let k = this.sous(q, doigt ? .75 : .5); if (this.d.geste === "poser") {
      if (k === null) { if (!this.dans(q)) return; if (this.pieges.length < this.d.m.length) { this.pieges.push(q); k = this.pieges.length - 1; this.sons.fx("cage"); } else { const n = this.pieges.map((a, i) => [dist(a, q), i] as const).sort((a, b) => a[0] - b[0])[0]![1]; this.pieges[n] = q; k = n; } this.maj(); }
      const a = this.pieges[k as number]!; this.tire = { quoi: k, dx: a.x - q.x, dy: a.y - q.y, bouge: false }; return;
    }
    if (k === null) { if (this.reglage.s === "tourne" && this.d.regle === "angle") k = "tour"; else if (this.dans(q)) k = "place"; else return; const a = this.poignees().find((x) => x.quoi === k)!.c; this.tire = { quoi: k, dx: 0, dy: 0, bouge: false }; void a; this.glisser(q); return; }
    const a = this.poignees().filter((x) => x.quoi === k).sort((x, y) => dist(x.c, q) - dist(y.c, q))[0]!.c; this.tire = { quoi: k, dx: a.x - q.x, dy: a.y - q.y, bouge: false };
  }
  private glisser(q: P): void {
    const k = this.tire!.quoi, R = rayonDe(this.d); let a = p(Math.max(-R, Math.min(R, q.x)), Math.max(-R, Math.min(R, q.y))); if (typeof k === "number") { if (this.dans(a)) this.pieges[k] = a; }
    else { this.touche++; const t = this.reglage; if (k === "place") { if (!this.dans(a) && t.s !== "fleche") return; if (t.s === "fleche") this.reglage = { ...t, v: moins(a, t.c) }; else this.reglage = { ...t, c: a }; } else { a = moins(q, t.c); const g = Math.atan2(a.y, a.x) / RAD; if (t.s === "axe") this.reglage = { ...t, angle: ((g % 180) + 180) % 180 }; if (t.s === "tourne") { const m = moins(this.d.m[0]!, t.c), z = Math.atan2(m.y, m.x) / RAD; let w = g - z; while (w > 180) w -= 360; while (w < -180) w += 360; this.reglage = { ...t, angle: Math.round(w / 5) * 5 }; } } }
    this.dessiner();
  }
  private tourner(n: number): void { const t = this.reglage; if (t.s === "axe") { this.reglage = { ...t, angle: (t.angle + n + 180) % 180 }; this.touche++; } }
  private decaler(x: number, y: number): void {
    if (this.d.geste === "poser") { if (this.pieges.length < this.d.m.length) this.pieges.push(p(0, 0)); const i = this.pieges.length - 1, a = this.pieges[i]!, q = p(a.x + x, a.y + y); if (this.dans(q)) this.pieges[i] = q; return; }
    this.touche++; const t = this.reglage; if (t.s === "tourne" && this.d.regle) this.reglage = { ...t, angle: t.angle + Math.sign(x + y) * 5 }; else if (t.s === "fleche") this.reglage = { ...t, v: p(t.v.x + x, t.v.y + y) }; else this.reglage = { ...t, c: p(t.c.x + x, t.c.y + y) };
  }

  /* ─────────── Déroulement ─────────── */
  jouer(l: LancementLibre): Promise<Fin> {
    this.l = l; this.d = l.defi; this.etages = ETAGES; this.pertes = 0; this.rate = 0; this.message = null; this.continuer = null; this.ouvert = true; this.occupe = true; $("#jeu").hidden = false; $("#jeu").classList.add("calme"); $("#equipe").replaceChildren(); $("#tuto").hidden = true; $("#coord").hidden = true; document.body.dataset["tuto"] = ""; this.monde.menu("plan"); this.monde.vitesse = 1.15;
    void this.monter(true); return new Promise((ok) => { this.finir = ok; });
  }
  /** (Re)pose le défi. « entree » : le plan est peut-être déjà là, monté pour le dialogue. */
  private async monter(entree: boolean): Promise<void> {
    this.pieges = []; this.aide = 0; this.touche = 0; this.reglage = this.d.geste === "regler" ? reglageInitial(this.d) : this.d.t; this.e = monterLibre(this.d, this.l.type); if (entree) this.e = this.l.etat; else this.monde.installer(this.e, this.l.ciel);
    const g = boss(this.e); if (g && this.l.boss?.pris) void this.monde.cogner(g.id, 1 - this.l.boss.pris / this.l.boss.total); if (!entree && this.etages < ETAGES) { const b = this.e.unites.find((u) => u.genre === "bat"); if (b) void this.monde.etage(b.id, this.etages / ETAGES, true); }
    this.occupe = false; this.maj(); this.placer(); if (entree && this.d.m.length > 1 && this.d.geste === "poser") bandeau(this.d.figure ? "3 sommets|3 pièges à poser" : `${this.d.m.length} machines|${this.d.m.length} pièges à poser`, 2200);
  }
  private robot(): Unite { return this.e.unites.find((u) => u.genre === "robot")!; }
  private lire(titre: string, t: string): Promise<void> { this.message = { titre, t }; return new Promise<void>((ok) => { this.continuer = ok; this.maj(); }).then(() => { this.message = null; }); }
  private async lancer(): Promise<void> {
    const m = this.monde, d = this.d, t = this.reglage, bons = juger(d, t, this.pieges), bon = bons.every(Boolean), l = machines(this.e), g = boss(this.e), bot = this.robot(), k = COULEURS[ROBOT_DE[t.s]]; this.occupe = true; this.maj(); m.effacer(); m.nettoyerTraces(); this.construire(true); for (const n of ["place", "tour0", "tour1"]) m.poignee(n, null);
    m.jouer(m.acteur(bot.id), t.s === "fleche" ? "saut" : "action"); this.sons.fx({ axe: "pli", centre: "tourne", tourne: "tourne", fleche: "saut", rapport: t.s === "rapport" && t.k < 1 ? "reduit" : "zoom" }[t.s]); if (t.s === "fleche") void m.transporter(bot.id, t.c, p(t.c.x + t.v.x, t.c.y + t.v.y), "vecto", { centre: t.c, lin: lineaire(t) });
    await Promise.all(l.map((u, i) => m.transporter(u.id, d.m[i]!, imageT(t, d.m[i]!), SORTE[t.s], { centre: t.c, lin: lineaire(t), ...(t.s === "centre" ? { angle: 180 } : t.s === "tourne" ? { angle: t.angle } : {}), ...(t.s === "rapport" ? { k: t.k } : {}) })));
    if (!this.ouvert) return; this.e.essais++; this.juste(bon); if (bon) this.e.justes++;
    this.figures(bon);
    if (bon) {
      this.sons.fx("juste"); const but = g ? p(g.x, g.y) : null; if (g && but) { if (d.geste === "poser") { this.sons.fx("saut"); await Promise.all(l.map((u, i) => m.transporter(u.id, imageT(t, d.m[i]!), but, "vecto", { centre: t.c, lin: [1, 0, 0, 1], facteur: .98 }))); } this.sons.fx("choc"); for (const u of l) void m.mourir(u.id); await m.cogner(g.id, 1 - ((this.l.boss?.pris ?? 0) + 1) / (this.l.boss?.total ?? 5)); m.crier(but, "Boum !", "#0b8f63"); if (this.l.boss) { this.l.boss.pris++; this.jauges(); } }
      else if (d.geste === "poser") { this.sons.fx("cage"); for (const u of l) m.capturer(u.id); m.crier(imageT(t, d.m[0]!), l.length > 1 ? "Capturées !" : "Capturée !", "#0b8f63"); } else { this.sons.fx("chute"); await Promise.all(l.map((u, i) => m.tomber(u.id, imageT(d.t, d.m[i]!)))); m.crier(imageT(d.t, d.m[0]!), "Et hop !", "#0b8f63"); }
      m.jouer(m.acteur(bot.id), "yes"); const fin = (this.l.manche ?? 0) >= (this.l.manches ?? 1) - 1; await attendre(900); if (g && fin) { this.sons.fx("boum"); await m.mourir(g.id); } m.feter(fin); await attendre(fin ? 1300 : 500); this.fermer(true); return;
    }
    this.sons.fx("faux"); this.rate++; m.jouer(m.acteur(bot.id), "no"); const fautif = bons.indexOf(false), mot = expliquerLibre(d, t, this.pieges); await attendre(500); if (!this.ouvert) return;
    if (await this.riposte(l, g)) { this.message = null; if (this.l.perdu) { $("#jeu").hidden = true; await this.l.perdu(); if (!this.ouvert) return; $("#jeu").hidden = false; } this.etages = ETAGES; this.varier(); await this.monter(false); bandeau("On y retourne"); return; }
    if (d.m.length > 1) m.marquer([d.m[fautif]!], "cible", VERMILLON); await this.lire(d.geste === "poser" ? this.pieges.length > 1 ? "Un piège est resté vide" : "Le piège est resté vide" : "Elle n'est pas arrivée où il fallait", mot); if (!this.ouvert) return;
    const garde = this.reglage; if (d.geste === "poser") this.varier(); await this.monter(false); if (d.geste === "regler") { this.reglage = garde; this.touche = 0; this.note = "Corrige ton réglage."; } else this.note = "Plan A a tout retourné. À toi de le refaire."; this.maj();
  }
  /** Après une erreur, l'arrivée a été montrée : on retourne tout le plan. */
  private varier(): void { this.d = retourner(this.l.defi, this.l.defi.geste === "poser" ? this.rate : 0); }
  private async riposte(l: Unite[], g?: Unite): Promise<boolean> {
    const m = this.monde, b = this.e.unites.find((u) => u.genre === "bat"); if (!b) return false; m.foule.humeur(String(b.id), "peur"); m.ouvrirCiel(b); await attendre(250); this.sons.fx("obus"); await m.attaquer((g ?? l[0]!).id, [p(b.x, b.y)], false, "mortier"); this.etages--; this.pertes++; this.jauges(); if (this.etages > 0) { this.sons.fx("effondre", 1.35); await m.etage(b.id, this.etages / ETAGES); return false; }
    this.sons.fx("effondre"); await m.mourir(b.id); await attendre(700); return true;
  }
  private fermer(gagne: boolean, quitte = false): void { this.ouvert = false; this.tire = null; this.finir({ gagne, etat: this.e, recommence: this.rate > 0, planC: false, quitte, pertes: this.pertes }); }
  quitter(): void { this.continuer = null; $("#jeu").hidden = true; this.fermer(false, true); }
  recommencer(): void { if (this.occupe) return; this.message = null; this.continuer = null; this.note = ""; void this.monter(false); }
  placer(): void { if (!this.ouvert) return; const q = $("#panneau").getBoundingClientRect(), haut = $("#hud").getBoundingClientRect().bottom, cote = q.left > innerWidth * .3; this.monde.placer(cote ? { h: haut, d: innerWidth - q.left, b: 6, g: 0 } : { h: haut, d: 0, b: innerHeight - q.top, g: 0 }); }

  /* ─────────── Affichage ─────────── */
  private jauges(): void { $("#m-nom").textContent = this.l.nom; $("#m-but").textContent = this.l.but.replace(/ ([:;!?])/g, "\u00a0$1"); $("#jauges").replaceChildren(...compteurs(this.l, this.etages)); }
  maj(): void { if (!this.ouvert) return; this.jauges(); this.dessiner(); this.panneau(); }
  private consigne(): string {
    const d = this.d, t = d.t, n = d.m.length, reste = n - this.pieges.length; if (this.aide) return indiceLibre(d, this.aide); if (this.note) return this.note;
    if (d.geste === "poser") { if (!reste) return `${n > 1 ? "Tes pièges sont" : "Ton piège est"} bien ${n > 1 ? "placés" : "placé"} ? Fais-${n > 1 ? "les" : "le"} glisser pour corriger.`; const ou = n > 1 ? this.pieges.length ? `Encore **${reste} piège${reste > 1 ? "s" : ""}**.` : d.figure ? "Pose un piège sur le symétrique de **chaque sommet**." : d.boss ? "Pose un **ressort** à l'arrivée de **chaque machine**." : "Pose un piège à l'arrivée de **chaque machine**." : d.boss ? "**Touche le plan** là où la machine va arriver : le ressort la renverra sur lui." : "**Touche le plan** là où la machine va arriver."; if (this.pieges.length) return ou;
      return { axe: "", centre: "Pivo est le **centre** du demi-tour. ", tourne: t.s === "tourne" ? `**${Math.abs(t.angle)}°**, sens **${t.angle > 0 ? "antihoraire" : "horaire"}**, autour de Pivo. ` : "", fleche: "La machine suit **la même flèche** que Vecto. ", rapport: t.s === "rapport" ? `Centre : Zoom. Rapport : **${nombre(t.k)}**. ` : "" }[t.s] + ou; }
    return { axe: "**Fais glisser Miro** pour déplacer son miroir. **Attrape une boule** pour le tourner.", centre: "**Fais glisser Pivo** jusqu'au centre du demi-tour.", tourne: "**Fais tourner la boule** autour de Pivo pour choisir l'angle et le sens.", fleche: "**Attrape la boule** au bout de la flèche : la machine fera le même saut.", rapport: `**Fais glisser Zoom**. Le rapport est **${t.s === "rapport" ? nombre(t.k) : ""}**.` }[t.s];
  }
  private panneau(): void {
    const z = $("#action"), r = ROBOT_DE[this.d.t.s], g = this.message; $("#panneau").classList.remove("vise"); $("#panneau").classList.toggle("parle", !!g); z.replaceChildren(g ? h("div.bulle.faux", {}, this.jeu.portrait(r), h("div", {}, h("h3", {}, g.titre), h("p", {}, ...riche(g.t)))) : h("div.guide", {}, this.jeu.portrait(r), h("p", {}, ...riche(this.occupe ? { axe: "Elle traverse le **miroir**…", centre: "Un **demi-tour** autour du centre…", tourne: "Elle tourne autour de **Pivo**…", fleche: "Le **même saut** que Vecto…", rapport: "Elle s'éloigne ou se rapproche de **Zoom**…" }[this.d.t.s] : this.consigne()))));
    const f = $<HTMLButtonElement>("#fin-tour"), i = $<HTMLButtonElement>("#b-indice"); f.className = ""; f.hidden = this.occupe && !g; $("#annuler").hidden = $("#plan-c").hidden = true; if (this.continuer) { f.classList.add("suite"); f.disabled = false; f.replaceChildren("Compris", icone("suite")); } else { f.classList.add("lancer"); f.disabled = !this.pret(); if (!f.disabled) f.classList.add("invite"); f.replaceChildren(icone("jouer"), LANCE[this.d.t.s]); }
    i.hidden = !!g || this.occupe; i.disabled = this.aide > 1; $("#panneau footer").hidden = f.hidden && i.hidden; this.placer();
  }
  private figures(bon = false): void { const d = this.d, t = this.reglage; if (d.figure) { this.polygone(d.m, "#8a92a3"); this.polygone(d.m.map((q) => imageT(t, q)), bon ? "#0b8f63" : COULEURS[ROBOT_DE[t.s]]); } }
  private polygone(l: P[], c: string): void { l.forEach((a, i) => { const b = l[(i + 1) % l.length]!; if (l.length > 2 || i === 0) this.monde.trace(a, b, c, .07); }); }
  /** Deux petits traits : ces longueurs sont égales. */
  private code(a: P, b: P, c = ENCRE): void { const L = dist(a, b); if (L < .5) return; const u = p((b.x - a.x) / L, (b.y - a.y) / L), n = p(-u.y, u.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; for (const k of [-.06, .06]) this.monde.trace(p(mx + u.x * k + n.x * .15 + u.x * .06, my + u.y * k + n.y * .15 + u.y * .06), p(mx + u.x * k - n.x * .15 - u.x * .06, my + u.y * k - n.y * .15 - u.y * .06), c, .05); }
  private droit(o: P, u: P, v: P): void { const s = .24, a = p(o.x + u.x * s, o.y + u.y * s), b = p(a.x + v.x * s, a.y + v.y * s), c = p(o.x + v.x * s, o.y + v.y * s); this.monde.trace(a, b, ENCRE, .045); this.monde.trace(b, c, ENCRE, .045); }
  /** La transformation elle-même, puis l'indice, sur la plaque. */
  private dessiner(): void {
    const m = this.monde, t = this.reglage, d = this.d, k = COULEURS[ROBOT_DE[t.s]], bot = this.robot(); m.effacer(); m.nettoyerTraces(); m.viserBut(d.geste === "regler" && !d.boss ? d.m.map((q) => ({ c: imageT(d.t, q), quoi: "la" as const })) : d.boss ? [{ c: p(boss(this.e)!.x, boss(this.e)!.y), quoi: "abattre" as const }] : []);
    if (this.occupe) { if (this.message) { this.construire(true); this.figures(); } return; } this.pieges.forEach((q, i) => m.poignee(`p${i}`, q, d.boss ? "ressort" : "piege", "#1aa7ff")); if (d.geste === "regler") { if (t.s !== "fleche") { m.poser(bot.id, t.c); } this.poignees().forEach((x, i) => { if (x.quoi === "tour" || t.s === "fleche") m.poignee(`tour${i % 2}`, x.c, "boule", k); }); if (t.s !== "fleche" && !(t.s === "tourne")) m.marquer([t.c], "choix", k); }
    if (d.figure) { this.polygone(d.m, VERMILLON); if (this.pieges.length > 1) this.polygone(this.pieges, "#1aa7ff"); }
    this.regle(t, k); if (this.aide && !this.message) this.construire(false);
  }
  private regle(t: Transfo, k: string): void {
    const m = this.monde, d = this.d; if (t.s === "axe") { const l = m.traversee(t.c, t.angle); if (l) m.trace(l[0], l[1], k, .09); m.miroirLibre(t.c, t.angle); }
    if (t.s === "fleche") fleche(m, t.c, p(t.c.x + t.v.x, t.c.y + t.v.y), k, .1); if (t.s === "rapport") m.etiquette(`rapport ${nombre(t.k)}`, p(t.c.x, t.c.y), k, 1.55, .42); if (t.s === "centre" && d.geste === "poser") m.etiquette("180°", t.c, k, 1.6, .42);
    if (t.s === "tourne") { const a = moins(d.m[0]!, t.c), z = Math.atan2(a.y, a.x), w = t.angle * RAD, r = .75; if (d.geste === "poser") { m.etiquette(`${Math.abs(t.angle)}°`, t.c, k, 1.6, .42); this.arc(t.c, r, z, w, k); } else { this.arc(t.c, 1.05, z, w, k); m.trace(t.c, p(t.c.x + Math.cos(z) * 1.4, t.c.y + Math.sin(z) * 1.4), ENCRE, .04); m.trace(t.c, this.manette(), k, .06); m.etiquette(`${Math.abs(t.angle)}°`, t.c, k, 1.6, .42); } }
  }
  private arc(c: P, r: number, de: number, w: number, k: string): void { if (!w) return; this.monde.cercle(c, r, k, .09, Math.min(de, de + w), Math.abs(w)); const f = de + w, b = p(c.x + Math.cos(f) * r, c.y + Math.sin(f) * r), s = Math.sign(w), u = p(-Math.sin(f) * s, Math.cos(f) * s); for (const q of [.5, -.5]) this.monde.trace(b, p(b.x - u.x * .2 + Math.cos(f) * .32 * q, b.y - u.y * .2 + Math.sin(f) * .32 * q), k, .09); }
  /** Les instruments : équerre, compas, rapporteur. « fin » : la correction complète, une fois lancé. */
  private construire(fin: boolean): void {
    const m = this.monde, d = this.d, t = this.reglage, k = COULEURS[ROBOT_DE[t.s]], n = fin ? 3 : this.aide, poser = d.geste === "poser"; if (fin) this.regle(t, k);
    const compas = (c: P, r: number): void => { m.cercle(c, r, "#7e4cff", .05); m.cercle(c, .05, "#7e4cff", .08); }, rapporteur = (c: P, r: number, z: number): void => { m.cercle(c, r, "#7e4cff", .05); for (let i = 0; i < 12; i++) { const a = z + i * Math.PI / 6; m.trace(p(c.x + Math.cos(a) * (r - .12), c.y + Math.sin(a) * (r - .12)), p(c.x + Math.cos(a) * (r + .12), c.y + Math.sin(a) * (r + .12)), "#7e4cff", i ? .05 : .09); } };
    for (const q of d.m) {
      const i = imageT(fin ? t : d.t, q), but = imageT(d.t, q), r = dist(q, t.c);
      if (fin) switch (t.s) {
        case "axe": { const f = piedT(t, q); if (dist(f, q) < .1) break; m.tirets(q, i, ENCRE); this.code(q, f); this.code(f, i); const L = dist(q, f); this.droit(f, dir(t.angle), p((q.x - f.x) / L, (q.y - f.y) / L)); break; }
        case "centre": m.tirets(q, i, ENCRE); this.code(q, t.c); this.code(t.c, i); break;
        case "tourne": m.trace(t.c, q, k, .05); m.trace(t.c, i, k, .05); this.code(t.c, q); this.code(t.c, i); m.cercle(t.c, r, k, .04); break;
        case "fleche": fleche(m, q, i, k, .08); break;
        case "rapport": m.trace(t.c, dist(t.c, i) > r ? i : q, k, .06); break;
      } else if (poser) switch (t.s) {
        case "axe": { const f = piedT(t, q), l = m.traversee(f, t.angle + 90); if (l) m.tirets(l[0], l[1], ENCRE); const L = dist(q, f); if (L > .3) this.droit(f, dir(t.angle), p((q.x - f.x) / L, (q.y - f.y) / L)); if (n > 1 && L > .1) compas(f, L); break; }
        case "centre": { const a = moins(q, t.c), l = m.traversee(t.c, Math.atan2(a.y, a.x) / RAD); if (l) m.tirets(l[0], l[1], ENCRE); if (n > 1) compas(t.c, r); break; }
        case "tourne": { const a = moins(q, t.c); m.tirets(t.c, q, ENCRE); if (n > 1) rapporteur(t.c, r, Math.atan2(a.y, a.x)); else compas(t.c, r); break; }
        case "fleche": { const l = m.traversee(q, Math.atan2(t.v.y, t.v.x) / RAD); if (l) m.tirets(l[0], l[1], ENCRE); if (n > 1) compas(q, Math.hypot(t.v.x, t.v.y)); break; }
        case "rapport": { const a = moins(q, t.c), l = m.traversee(t.c, Math.atan2(a.y, a.x) / RAD); if (l) m.tirets(t.c, l[1], ENCRE); if (n > 1) { if (t.k > 1) for (let j = 1; j < t.k; j++) compas(p(t.c.x + a.x * j, t.c.y + a.y * j), r); else { compas(t.c, r * .62); compas(q, r * .62); } } break; }
      } else switch (t.s) {
        case "axe": case "centre": m.tirets(q, but, ENCRE); if (n > 1) { const L = dist(q, but) * .62; compas(q, L); compas(but, L); } break;
        case "tourne": { const a = moins(q, t.c); m.tirets(t.c, q, ENCRE); m.tirets(t.c, but, ENCRE); if (n > 1) rapporteur(t.c, r, Math.atan2(a.y, a.x)); else compas(t.c, r); break; }
        case "fleche": { m.tirets(q, but, ENCRE); if (n > 1) compas(t.c, dist(q, but)); break; }
        case "rapport": { const a = moins(but, q), l = m.traversee(q, Math.atan2(a.y, a.x) / RAD); if (l) m.tirets(l[0], l[1], ENCRE); if (n > 1) { this.code(q, but); if (t.k > 1) compas(q, dist(q, but)); else compas(but, dist(q, but)); } break; }
      }
    }
  }
}

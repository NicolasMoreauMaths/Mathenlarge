/** Une manche sans quadrillage : poser des pièges à l'arrivée, ou régler la transformation. Le plan est lisse, l'élève construit avec les instruments du cahier. */
import { type P, moins, p } from "../moteur/geo.ts";
import { type Defi, type Transfo, ROBOT_DE, dir, dist, expliquerLibre, imageT, indiceLibre, juger, lineaire, monterLibre, piedT, reglageInitial, retourner, surPlaque, rayonDe } from "../moteur/libre.ts";
import { type Etabli, type Etape, type Outil, type Repere, type Trait, DISQUE, NOMS, aCercle, aDroite, angleDe, boutsMediatrice, donnees, methode, points, prochaine, proche, projete, tourne, trousse } from "../moteur/outils.ts";
import { type Etat, type Unite, boss, machines } from "../moteur/regles.ts";
import { $, h, icone, riche } from "./dom.ts";
import type { Pose } from "./instruments.ts";
import { type Monde, attendre } from "./monde.ts";
import { COULEURS, VERMILLON } from "./palettes.ts";
import { type Fin, type Jeu, type Lancement, ETAGES, bandeau, compteurs } from "./partie.ts";
import type { Sons } from "./sons.ts";
import { fleche } from "./traces.ts";
const ENCRE = "#12151f", RAD = Math.PI / 180;
const LANCE = { axe: "Traverser", centre: "Tourner", tourne: "Tourner", fleche: "Sauter", rapport: "Zoomer" } as const, SORTE = { axe: "miro", centre: "pivo", tourne: "pivo", fleche: "vecto", rapport: "zoom" } as const;
export type LancementLibre = Pick<Lancement, "nom" | "but" | "ciel" | "manche" | "manches" | "boss" | "perdu"> & { defi: Defi; type?: string; etat: Etat };
type Droite = Extract<Trait, { g: "droite" }>;
/** Les méthodes déjà apprises : on ne les explique qu'une fois. */
export interface Savoir { liste(): string[]; apprendre(k: string): void }
const nombre = (k: number): string => (k === .5 ? "1/2" : String(k));
export class Libre {
  ouvert = false; occupe = false; private l!: LancementLibre; private d!: Defi; e!: Etat; private finir!: (f: Fin) => void; private pieges: P[] = []; private reglage!: Transfo; private aide = 0; private etages = ETAGES; private pertes = 0; private rate = 0; private message: { titre: string; t: string; juste?: boolean } | null = null; private continuer: (() => void) | null = null; private note = "";
  private tire: { quoi: number | "place" | "tour"; dx: number; dy: number; bouge: boolean } | null = null; private touche = 0; private monde: Monde; private sons: Sons; private jeu: Jeu; private sauver: () => void; private juste: (oui: boolean) => void; private savoir: Savoir;
  /* L'établi : ce qui est tracé, l'outil en main, et de quoi revenir en arrière. */
  private traits: Trait[] = []; private ouverture = 0; private rap: Etabli["rap"] = null; private passe: (Etabli & { finis: number })[] = []; /** Les premiers traits, qui ont déjà servi à poser un piège : ils pâlissent et n'accrochent plus les outils. */ private finis = 0; private outil: Outil | "main" | null = "main"; private sorties: Outil[] = []; private guide = false; private pose: Pose | null = null; private pret2: Trait | "zero" | null = null; private refus = ""; private accroche = ""; private debut: { q: P; de: Repere | null; ref: Droite | null } | null = null; private trace: { t: Trait; k: number } | null = null; private doigt: HTMLElement | null = null; private etape: Etape | null = null;
  /** La découverte de la médiatrice : une boule tenue par deux élastiques, à rendre égaux trois fois. */
  private elast: { a: P; b: P; noms: [string, string]; q: P; de: P; faits: P[]; trait: number } | null = null; private etire = false;
  constructor(monde: Monde, sons: Sons, jeu: Jeu, sauver: () => void, juste: (oui: boolean) => void, savoir: Savoir) {
    this.monde = monde; this.sons = sons; this.jeu = jeu; this.sauver = sauver; this.juste = juste; this.savoir = savoir; const c = $("#toile");
    c.addEventListener("pointerdown", (v) => { if (!this.actif()) return; const q = monde.sousDoigt(v.clientX, v.clientY); if (q && this.elast) { this.etire = true; c.setPointerCapture(v.pointerId); this.etirer(q); return; } if (q) this.prendre(q, v.pointerType === "touch"); if (this.tire || this.debut) c.setPointerCapture(v.pointerId); });
    c.addEventListener("pointermove", (v) => { if (!this.ouvert) return; const q = monde.sousDoigt(v.clientX, v.clientY); if (!q) return; if (this.elast) { if (this.etire) this.etirer(q); else c.style.cursor = "grab"; return; } if (this.debut) this.viser(q); else if (this.tire) { this.tire.bouge = true; this.glisser(p(q.x + this.tire.dx, q.y + this.tire.dy)); } else if (v.pointerType !== "touch" && this.actif()) c.style.cursor = this.outil !== "main" ? this.outil ? "crosshair" : "" : this.sous(q, .5) !== null ? "grab" : this.d.geste === "poser" && this.dans(q) ? "crosshair" : ""; });
    const lacher = (): void => { if (this.elast) { if (this.etire) { this.etire = false; void this.planter(); } return; } if (this.debut) { void this.valider(); return; } if (!this.tire) return; this.tire = null; if (this.actif()) { this.sons.fx("choix"); if (!this.d.oeil && this.d.geste === "poser" && this.accroche && this.pieges.length < this.d.m.length) this.finis = this.traits.length; this.maj(); } }; c.addEventListener("pointerup", lacher); c.addEventListener("pointercancel", () => { if (this.debut) { this.debut = null; this.ranger(); this.maj(); } else lacher(); });
    addEventListener("keydown", (v) => { if (!this.actif() || this.outil !== "main") return; const k = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>)[v.key]; if (!k) return; v.preventDefault(); this.retenir(); if (v.shiftKey && this.reglage.s === "axe") this.tourner((k[0] || k[1]) * 2); else this.decaler(k[0] * .1, k[1] * .1); this.maj(); });
    $("#fin-tour").addEventListener("click", () => { if (!this.ouvert) return; if (this.continuer) { const f = this.continuer; this.continuer = null; f(); return; } if (this.actif() && this.pret()) void this.lancer(); });
    $("#annuler").addEventListener("click", () => { if (this.actif()) this.annuler(); });
    $("#b-indice").addEventListener("click", () => { if (!this.actif() || this.aide > (this.d.oeil ? 0 : 1)) return; this.aide++; this.sons.fx("ouvre"); this.maj(); });
  }
  private actif(): boolean { return this.ouvert && !this.occupe && !this.trace && !this.continuer && !document.querySelector("dialog[open]") && $("#dialogue").hidden === true; }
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
  /* ─────────── Les instruments ─────────── */
  /** La boule suit le doigt. Quand les deux élastiques sont presque égaux, elle s'aimante. */
  private etirer(q: P): void {
    const e = this.elast!, R = rayonDe(this.d); if (e.trait) return; let a = p(Math.max(-R, Math.min(R, q.x)), Math.max(-R, Math.min(R, q.y))); if (!this.dans(a)) return; this.note = "";
    if (Math.abs(dist(a, e.a) - dist(a, e.b)) < .3) { const L = dist(e.a, e.b), m = p((e.a.x + e.b.x) / 2, (e.a.y + e.b.y) / 2), k = p(-(e.b.y - e.a.y) / L, (e.b.x - e.a.x) / L), h = (a.x - m.x) * k.x + (a.y - m.y) * k.y; a = p(m.x + k.x * h, m.y + k.y * h); }
    const avant = this.egaux(); e.q = a; if (this.egaux() && !avant) this.sons.fx("tick"); this.dessiner(); this.panneau(); this.montrerGeste();
  }
  /** On montre le geste pour la première machine seulement : la suivante, l'élève la fait seul. */
  private get montre(): boolean { return this.guide && (this.d.geste === "regler" || !this.pieges.length); }
  private egaux(): boolean { const e = this.elast!; return Math.abs(dist(e.q, e.a) - dist(e.q, e.b)) < .01; }
  /** On lâche : un repère se plante si c'est égal. Au troisième, la droite apparaît. */
  private async planter(): Promise<void> {
    const e = this.elast!; if (e.trait || this.continuer) return; if (!this.egaux()) { const k = dist(e.q, e.a) > dist(e.q, e.b) ? 0 : 1; this.note = `Pas encore. L'élastique vers **${e.noms[k]}** est plus **long**.`; this.sons.fx("refus"); this.maj(); return; }
    if (e.faits.some((q) => dist(q, e.q) < .8)) { this.note = "Égaux ! Mais tu as déjà un point ici. Cherche **plus loin**."; this.sons.fx("refus"); this.maj(); return; }
    e.faits.push(e.q); this.sons.fx("juste"); this.monde.crier(e.q, "Égaux !", "#0b8f63"); if (e.faits.length < 3) { this.maj(); return; }
    this.monde.poignee("boule", null); this.sons.fx("pli"); await this.monde.anim(.9, (k) => { if (this.elast !== e) return; e.trait = Math.max(.001, k); this.dessiner(); }); if (!this.ouvert || this.elast !== e) return;
    const N = e.noms; this.message = { juste: true, titre: "Tes trois points sont alignés !", t: `Tous les points de cette droite sont **aussi loin** de ${N[0]} que de ${N[1].replace(/^le /, "du ")}. On l'appelle la **médiatrice**. ${this.d.t.s === "axe" ? "C'est exactement la place du **miroir** !" : "Elle passe pile au **milieu** !"}`.replace("que de du ", "que du ") }; await new Promise<void>((ok) => { this.continuer = ok; this.maj(); }); if (!this.ouvert || this.elast !== e) return;
    this.message = null; this.elast = null; this.memoire = e.faits; this.savoir.apprendre("mediatrice"); this.guide = true; this.maj();
  }
  /** Les points trouvés à la main restent là : la règle passera dessus. */
  private memoire: P[] = [];
  private elastiques(q: P, a: P, b: P, op = 1, vif = false): void {
    const m = this.monde, eg = Math.abs(dist(q, a) - dist(q, b)) < .02; for (const k of [a, b]) m.trace(q, k, eg ? "#0b8f63" : k === a ? VERMILLON : "#ff9d00", vif ? .09 : .05, op); if (eg && op > .5) { this.code(q, a, "#0b8f63"); this.code(q, b, "#0b8f63"); }
  }
  private dessinerElastiques(): void {
    const m = this.monde, e = this.elast!; m.miroirLibre(null); for (const q of e.faits) { this.elastiques(q, e.a, e.b, .3); m.cercle(q, .09, "#0b8f63", .18); m.cercle(q, .24, "#ffffff", .05); } if (!e.trait) { this.elastiques(e.q, e.a, e.b, 1, true); m.poignee("boule", e.q, "boule", "#185cff"); }
    else { const c = e.faits[0]!, l = m.traversee(c, Math.atan2(e.b.y - e.a.y, e.b.x - e.a.x) / RAD + 90); if (l) { const o = p((e.a.x + e.b.x) / 2, (e.a.y + e.b.y) / 2); for (const k of l) m.trace(o, p(o.x + (k.x - o.x) * e.trait, o.y + (k.y - o.y) * e.trait), "#0b8f63", .1); } }
    for (const k of [e.a, e.b]) m.cercle(k, .3, k === e.a ? VERMILLON : "#ff9d00", .06);
  }
  private etabli(): Etabli { return { traits: this.vifs(), ouverture: this.ouverture, rap: this.rap, pieges: this.pieges, reglage: this.reglage }; }
  private vifs(): Trait[] { return this.traits.slice(this.finis); }
  private retenir(): void { this.passe.push({ traits: [...this.traits], ouverture: this.ouverture, rap: this.rap, pieges: [...this.pieges], reglage: this.reglage, finis: this.finis }); }
  private annuler(): void { const k = this.passe.pop(); if (!k) return; this.traits = k.traits; this.finis = k.finis; this.ouverture = k.ouverture; this.rap = k.rap; this.pieges = k.pieges; this.reglage = k.reglage; if (!this.passe.length) this.touche = 0; this.note = ""; this.aide = 0; this.sons.fx("ferme"); this.menage(); this.ranger(); this.maj(); }
  /** Retire les pièges qui ne sont plus posés. */
  private menage(): void { for (let i = this.pieges.length; i < this.d.m.length; i++) this.monde.poignee(`p${i}`, null); }
  private choisir(o: Outil | "main"): void { if (!this.actif()) return; this.outil = o; this.note = ""; this.sons.fx("choix"); this.ranger(); this.maj(); }
  /** Laisse en vue l'outil déjà posé : seul le rapporteur attend un second geste. */
  private ranger(): void { this.pose = this.outil === "rapporteur" && this.rap ? { o: "rapporteur", c: this.rap.c, zero: this.rap.zero, repere: tourne(this.rap.c, this.rap.zero, 0, DISQUE) } : null; this.monde.instruments.poser(this.pose); }
  private pts(): Repere[] { return points(this.d, this.outil === "main" ? this.traits : this.vifs()); }
  private debuter(q: P): void {
    this.note = ""; const o = this.outil as Outil | null; if (!o) { this.note = "Choisis d'abord un **outil** dans la trousse."; this.sons.fx("refus"); this.maj(); return; }
    const l = [...donnees(this.d), ...this.vifs()].filter((t): t is Droite => t.g === "droite"); if ((o === "equerre" || o === "parallele") && !l.length) { this.note = "L'équerre se pose **sur une droite**. Il faut d'abord en tracer une."; this.sons.fx("refus"); this.maj(); return; }
    this.debut = { q, de: proche(this.pts(), q, .6), ref: l.sort((a, b) => dist(projete(a, q), q) - dist(projete(b, q), q))[0] ?? null }; this.montrerGeste(); this.accroche = ""; this.pret2 = null; this.viser(q);
  }
  /** L'outil suit le doigt et s'aimante aux points. « pret2 » : ce qu'il tracerait si on lâchait. */
  private viser(q: P): void {
    const { de, ref, q: q0 } = this.debut!, o = this.outil as Outil, l = this.pts(); let a: Repere | null = null, pose: Pose | null = null; this.pret2 = null; this.refus = "";
    switch (o) {
      case "regle": if (!de) { this.refus = "Une droite passe par **deux points**. Pars d'un point."; break; } a = proche(l.filter((k) => dist(k.c, de.c) > .1), q, .6); if (dist(q, de.c) > .25) pose = { o, a: de.c, b: a?.c ?? q }; if (a) this.pret2 = { g: "droite", a: de.c, b: a.c }; else this.refus = "Va jusqu'à un **deuxième point**."; break;
      case "compas": { if (!de) { this.refus = "La pointe du compas se pique **sur un point**."; break; } const n = dist(q, de.c); if (n < .45) { if (this.ouverture) { pose = { o, c: de.c, q: p(de.c.x + this.ouverture, de.c.y) }; this.pret2 = { g: "cercle", c: de.c, r: this.ouverture }; } else { pose = { o, c: de.c, q: p(de.c.x + .5, de.c.y) }; this.refus = "Pique sur le point, puis **écarte** le compas."; } break; } a = proche(l.filter((k) => dist(k.c, de.c) > .1), q, .5); const b = a?.c ?? q; pose = { o, c: de.c, q: b }; this.pret2 = { g: "cercle", c: de.c, r: dist(de.c, b) }; break; }
      case "equerre": case "parallele": {
        const R = ref!, par = o === "parallele", f = projete(R, q), L = dist(R.a, R.b), u = p((R.b.x - R.a.x) / L, (R.b.y - R.a.y) / L), v = p(-u.y, u.x), le = (k: P): number => (par ? (k.x - R.a.x) * v.x + (k.y - R.a.y) * v.y : (k.x - R.a.x) * u.x + (k.y - R.a.y) * u.y), hors = (k: P): number => dist(projete(R, k), k), libres = l.filter((k) => hors(k.c) > .1);
        a = [...(libres.length ? libres : par ? [] : l)].filter((k) => Math.abs(le(k.c) - le(q)) < .4).sort((x, y) => Math.abs(le(x.c) - le(q)) - Math.abs(le(y.c) - le(q)) || dist(x.c, q) - dist(y.c, q))[0] ?? null;
        if (!par) { const pied = a ? projete(R, a.c) : f, h = a && hors(a.c) > .1 ? a.c : p(pied.x + v.x * (le(q) < 0 ? -1 : 1), pied.y + v.y), s = a && hors(a.c) > .1 ? h : p(pied.x + v.x, pied.y + v.y); pose = { o, pied, vers: s }; if (a) this.pret2 = { g: "droite", a: pied, b: s }; else this.refus = "Fais glisser l'équerre jusqu'à ce que son bord passe **par un point**."; break; }
        const h = a ? le(a.c) : le(q), e = projete(R, a?.c ?? q0), k = p(e.x + v.x * h, e.y + v.y * h), pied = p(k.x - u.x * 1.3, k.y - u.y * 1.3), rf = p(e.x - u.x * 1.3, e.y - u.y * 1.3); pose = { o, ref: rf, pied, vers: p(pied.x + u.x, pied.y + u.y) }; if (a) this.pret2 = { g: "droite", a: a.c, b: p(a.c.x + u.x, a.c.y + u.y) }; else this.refus = "Fais glisser l'équerre jusqu'à ce que son bord passe **par un point**."; break; }
      case "rapporteur": {
        if (this.rap && dist(q0, this.rap.c) > .5) { const { c, zero } = this.rap; let w = angleDe(c, zero, q); const n = Math.round(w / 5) * 5; a = l.filter((k) => dist(k.c, c) > .3 && dist(k.c, zero) > .1).find((k) => Math.abs(angleDe(c, zero, k.c) - w) < 4 && dist(k.c, q) < .7) ?? null; w = a ? Math.round(angleDe(c, zero, a.c)) : n; const b = tourne(c, zero, w, DISQUE); pose = { o, c, zero, repere: b }; if (Math.abs(w) > 1) this.pret2 = { g: "droite", a: c, b, demi: true, angle: w }; if (this.accroche !== `w${w}`) { this.accroche = `w${w}`; this.sons.fx("tick"); } this.montrer(pose); return; }
        if (!de) { this.refus = "Le milieu du rapporteur se pose **sur un point**."; break; } a = proche(l.filter((k) => dist(k.c, de.c) > .1), q, .7) ?? (dist(q, de.c) > .5 ? l.filter((k) => dist(k.c, de.c) > .3 && Math.abs(angleDe(de.c, k.c, q)) < 9)[0] ?? null : null); pose = { o, c: de.c, zero: a?.c ?? (dist(q, de.c) > .2 ? q : p(de.c.x + 1, de.c.y)) }; if (a) this.pret2 = "zero"; else this.refus = "Tourne le **zéro** rouge vers un point."; break; }
    }
    const s = a ? `${a.c.x},${a.c.y}` : ""; if (s && s !== this.accroche) this.sons.fx("tick"); this.accroche = s; this.montrer(pose);
  }
  private montrer(q: Pose | null): void { this.pose = q; this.monde.instruments.poser(q); this.dessiner(); }
  /** On lâche : l'outil trace, s'il est bien posé. */
  private async valider(): Promise<void> {
    const t = this.pret2, q = this.pose; this.debut = null; if (!t) { this.note = this.refus; this.sons.fx("refus"); this.ranger(); this.maj(); return; }
    if (t === "zero" && q?.o === "rapporteur") { this.retenir(); this.rap = { c: q.c, zero: q.zero }; this.aide = 0; this.sons.fx("choix"); this.ranger(); this.maj(); return; }
    if (t === "zero") return; const deja = t.g === "cercle" ? aCercle(this.vifs(), t.c, t.r) : !t.demi && this.vifs().some((k) => k.g === "droite" && !k.demi && aDroite([k], t.a, t.b)); if (deja) { if (t.g === "cercle") this.ouverture = t.r; this.note = "C'est **déjà tracé**."; this.ranger(); this.maj(); return; }
    this.retenir(); this.aide = 0; this.trace = { t, k: 0 }; this.panneau(); this.sons.fx("pli"); const I = this.monde.instruments, z = t.g === "cercle" && q?.o === "compas" ? Math.atan2(q.q.y - t.c.y, q.q.x - t.c.x) : 0, l = t.g === "droite" ? this.bouts(t) : null;
    await this.monde.anim(t.g === "cercle" ? .75 : .5, (k) => { if (!this.trace) return; const e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; this.trace.k = e; if (t.g === "cercle") { const w = z + e * Math.PI * 2; I.poser({ o: "compas", c: t.c, q: p(t.c.x + Math.cos(w) * t.r, t.c.y + Math.sin(w) * t.r) }); } else if (l) { I.ecrire(p(l[0].x + (l[1].x - l[0].x) * e, l[0].y + (l[1].y - l[0].y) * e)); if (this.pose) I.poser(this.pose, true); } this.depart = z; this.dessiner(); });
    this.trace = null; if (!this.ouvert) { I.poser(null); return; } this.traits.push(t); if (t.g === "cercle") this.ouverture = t.r; if (t.g === "droite" && t.demi) this.rap = null; this.ranger(); this.maj();
  }
  private depart = 0;
  private bouts(t: Droite): [P, P] | null { const w = Math.atan2(t.b.y - t.a.y, t.b.x - t.a.x) / RAD, l = this.monde.traversee(t.a, w); return l && t.demi ? [t.a, l[1]] : l; }
  /** Les traits de crayon. Les cercles s'arrêtent au bord de la plaque. */
  private crayonner(op = 1): void {
    const m = this.monde, un = (t: Trait, k: number, op: number): void => {
      if (t.g === "droite") { const l = this.bouts(t); if (!l) return; m.trace(l[0], p(l[0].x + (l[1].x - l[0].x) * k, l[0].y + (l[1].y - l[0].y) * k), ENCRE, .045, op); if (t.angle && k === 1 && op > .3) m.etiquette(`${Math.abs(t.angle)}°`, tourne(t.a, t.b, 0, DISQUE * .62), "#ff3b1f", .3, .4); return; }
      const N = 120, z = k < 1 ? this.depart : 0, dans = (i: number): boolean => { const a = z + i * 2 * Math.PI / N; return surPlaque(this.d.forme, rayonDe(this.d), p(t.c.x + Math.cos(a) * t.r, t.c.y + Math.sin(a) * t.r)); }; let i0 = -1; const fin = Math.round(N * k); for (let i = 0; i <= fin; i++) { const ok = i < fin && dans(i); if (ok && i0 < 0) i0 = i; if (!ok && i0 >= 0) { m.cercle(t.c, t.r, "#7e4cff", .05, z + i0 * 2 * Math.PI / N, (i - i0) * 2 * Math.PI / N, op); i0 = -1; } } m.cercle(t.c, .04, "#7e4cff", .08, 0, Math.PI * 2, op);
    }; this.traits.forEach((t, i) => un(t, 1, i < this.finis ? op * .2 : op)); if (this.trace) un(this.trace.t, this.trace.k, op);
  }
  /** Les points où l'on peut piquer, viser ou poser. */
  private reperes(): void {
    const m = this.monde, vif = this.debut?.de?.c; for (const k of points(this.d, this.tire ? this.traits : this.vifs())) { const actif = !!vif && dist(k.c, vif) < .02 || this.accroche === `${k.c.x},${k.c.y}`, c = actif ? "#185cff" : k.quoi === "machine" ? VERMILLON : k.quoi === "croix" ? ENCRE : k.quoi === "cible" ? "#0b8f63" : COULEURS[ROBOT_DE[this.d.t.s]]; if (k.quoi === "croix" && !actif) { m.cercle(k.c, .05, ENCRE, .1); m.cercle(k.c, .16, "#ffffff", .05); } else m.cercle(k.c, actif ? .32 : .2, c, actif ? .08 : .05); if (k.quoi !== "croix") { m.trace(p(k.c.x - .11, k.c.y), p(k.c.x + .11, k.c.y), c, .045, 1, true); m.trace(p(k.c.x, k.c.y - .11), p(k.c.x, k.c.y + .11), c, .045, 1, true); } }
  }
  /** La toute première fois, une main montre le geste de l'étape en cours. */
  private montrerGeste(): void {
    const el = this.elast, k: Etape | null = el ? { outil: "main", de: el.q, a: p(el.q.x + ((el.a.x + el.b.x) / 2 - el.q.x) * .55, el.q.y + ((el.a.y + el.b.y) / 2 - el.q.y) * .55), dit: "" } : this.etape, oui = el ? !el.faits.length && dist(el.q, el.de) < .05 && !this.etire && this.actif() : this.montre && !!k && !this.debut && !this.tire && this.actif() && this.outil === k.outil; if (!oui || !k) { this.doigt?.remove(); this.doigt = null; return; } this.doigt?.remove(); const e = this.doigt = h("div.main-guide", {}, icone("main")); $("#reperes").append(e); const t0 = performance.now(), tap = dist(k.de, k.a) < .1, c = k.outil === "rapporteur" && this.rap ? this.rap.c : null, w = c ? angleDe(c, k.de, k.a) : 0;
    this.monde.suivre(e, () => { const t = ((performance.now() - t0) / 2400) % 1, x = t < .2 ? 0 : t < .68 ? (t - .2) / .48 : 1, d = x * x * (3 - 2 * x); e.classList.toggle("lache", tap ? t > .45 && t < .6 : t > .8); return this.monde.point(c ? tourne(c, k.de, w * d, DISQUE) : p(k.de.x + (k.a.x - k.de.x) * d, k.de.y + (k.a.y - k.de.y) * d), .02); });
  }
  private prendre(q: P, doigt: boolean): void {
    if (this.outil !== "main") { this.debuter(q); return; } this.note = ""; this.aide = 0; this.retenir(); let k = this.sous(q, doigt ? .75 : .5); if (this.d.geste === "poser") {
      if (k === null) { if (!this.dans(q)) { this.passe.pop(); return; } if (this.pieges.length < this.d.m.length) { this.pieges.push(q); k = this.pieges.length - 1; this.sons.fx("cage"); } else { const n = this.pieges.map((a, i) => [dist(a, q), i] as const).sort((a, b) => a[0] - b[0])[0]![1]; this.pieges[n] = q; k = n; } }
      const a = this.pieges[k as number]!; this.tire = { quoi: k, dx: a.x - q.x, dy: a.y - q.y, bouge: false }; this.glisser(a); this.maj(); this.montrerGeste(); return;
    }
    if (k === null) { if (this.reglage.s === "tourne" && this.d.regle === "angle") k = "tour"; else if (this.dans(q)) k = "place"; else { this.passe.pop(); return; } const a = this.poignees().find((x) => x.quoi === k)!.c; this.tire = { quoi: k, dx: 0, dy: 0, bouge: false }; void a; this.glisser(q); return; }
    const a = this.poignees().filter((x) => x.quoi === k).sort((x, y) => dist(x.c, q) - dist(y.c, q))[0]!.c; this.tire = { quoi: k, dx: a.x - q.x, dy: a.y - q.y, bouge: false }; if (k === "place" && !this.d.oeil) this.glisser(a); this.montrerGeste();
  }
  private glisser(q: P): void {
    const k = this.tire!.quoi, R = rayonDe(this.d); let a = p(Math.max(-R, Math.min(R, q.x)), Math.max(-R, Math.min(R, q.y))); if (typeof k === "number") { if (!this.d.oeil) { const z = proche(this.pts().filter((x) => x.quoi !== "centre"), a, .4); this.croise(z); if (z) a = z.c; } if (this.dans(a)) this.pieges[k] = a; }
    else { this.touche++; const t = this.reglage; if (k === "place") { let g: number | null = null; if (t.s === "axe") { const z = this.traits.filter((x): x is Droite => x.g === "droite").sort((x, y) => dist(projete(x, a), a) - dist(projete(y, a), a))[0]; if (z && dist(projete(z, a), a) < .5) { a = projete(z, a); g = ((Math.atan2(z.b.y - z.a.y, z.b.x - z.a.x) / RAD) % 180 + 180) % 180; } this.croise(g === null ? null : { c: p(g, 0), quoi: "croix" }); } else { const z = proche(this.pts().filter((x) => x.quoi === "croix"), a, .45); this.croise(z); if (z) a = z.c; } if (!this.dans(a) && t.s !== "fleche") return; if (t.s === "fleche") this.reglage = { ...t, v: moins(a, t.c) }; else this.reglage = t.s === "axe" && g !== null ? { ...t, c: a, angle: g } : { ...t, c: a }; } else { a = moins(q, t.c); const g = Math.atan2(a.y, a.x) / RAD; if (t.s === "axe") this.reglage = { ...t, angle: ((g % 180) + 180) % 180 }; if (t.s === "tourne") { const m = moins(this.d.m[0]!, t.c), z = Math.atan2(m.y, m.x) / RAD; let w = g - z; while (w > 180) w -= 360; while (w < -180) w += 360; this.reglage = { ...t, angle: Math.round(w / 5) * 5 }; } } }
    this.dessiner();
  }
  /** Un petit clic quand ça s'accroche. */
  private croise(z: Repere | null): void { const s = z ? `${z.c.x},${z.c.y}` : ""; if (s && s !== this.accroche) this.sons.fx("tick"); this.accroche = s; }
  private tourner(n: number): void { const t = this.reglage; if (t.s === "axe") { this.reglage = { ...t, angle: (t.angle + n + 180) % 180 }; this.touche++; } }
  private decaler(x: number, y: number): void {
    if (this.d.geste === "poser") { if (!this.d.oeil) return; if (this.pieges.length < this.d.m.length) this.pieges.push(p(0, 0)); const i = this.pieges.length - 1, a = this.pieges[i]!, q = p(a.x + x, a.y + y); if (this.dans(q)) this.pieges[i] = q; return; }
    this.touche++; const t = this.reglage; if (t.s === "tourne" && this.d.regle) this.reglage = { ...t, angle: t.angle + Math.sign(x + y) * 5 }; else if (t.s === "fleche") this.reglage = { ...t, v: p(t.v.x + x, t.v.y + y) }; else this.reglage = { ...t, c: p(t.c.x + x, t.c.y + y) };
  }

  /* ─────────── Déroulement ─────────── */
  jouer(l: LancementLibre): Promise<Fin> {
    this.l = l; this.d = l.defi; this.etages = ETAGES; this.pertes = 0; this.rate = 0; this.message = null; this.continuer = null; this.ouvert = true; this.occupe = true; $("#jeu").hidden = false; $("#jeu").classList.add("calme"); $("#equipe").replaceChildren(); $("#tuto").hidden = true; $("#coord").hidden = true; document.body.dataset["tuto"] = ""; this.guide = !this.d.oeil && !this.savoir.liste().includes(methode(this.d)); this.sorties = this.d.oeil ? [] : trousse(this.d, this.savoir.liste()); this.monde.aplomb = !this.d.oeil; this.monde.menu("plan"); this.monde.vitesse = 1.15;
    void this.monter(true); return new Promise((ok) => { this.finir = ok; });
  }
  /** (Re)pose le défi. « entree » : le plan est peut-être déjà là, monté pour le dialogue. */
  private async monter(entree: boolean): Promise<void> {
    const v = this.d.geste === "regler" && !entree; if (!v) { this.traits = []; this.finis = 0; this.ouverture = 0; this.rap = null; } this.passe = []; this.trace = null; this.debut = null; this.memoire = []; this.etire = false; this.monde.poignee("boule", null); { const b = !this.d.oeil && !this.savoir.liste().includes("mediatrice") ? boutsMediatrice(this.d) : null, q = b && this.loin(b.a, b.b); this.elast = b && q ? { ...b, q, de: q, faits: [], trait: 0 } : null; } this.outil = this.d.oeil ? "main" : v ? this.outil : null; this.ranger(); this.pieges = []; this.aide = 0; this.touche = 0; this.reglage = this.d.geste === "regler" ? reglageInitial(this.d) : this.d.t; this.e = monterLibre(this.d, this.l.type); if (entree) this.e = this.l.etat; else this.monde.installer(this.e, this.l.ciel);
    const g = boss(this.e); if (g && this.l.boss?.pris) void this.monde.cogner(g.id, 1 - this.l.boss.pris / this.l.boss.total); if (!entree && this.etages < ETAGES) { const b = this.e.unites.find((u) => u.genre === "bat"); if (b) void this.monde.etage(b.id, this.etages / ETAGES, true); }
    this.occupe = false; this.maj(); this.placer(); if (entree && this.d.m.length > 1 && this.d.geste === "poser") bandeau(this.d.figure ? "3 sommets|3 pièges à poser" : `${this.d.m.length} machines|${this.d.m.length} pièges à poser`, 2200);
  }
  /** Où poser la boule au départ : près d'un bout, sur le côté, pour qu'on voie bien l'écart. */
  private loin(a: P, b: P): P { const L = dist(a, b), u = p((b.x - a.x) / L, (b.y - a.y) / L); for (const [k, h] of [[.12, .35], [.12, -.35], [.88, .35], [.88, -.35], [.25, .2]] as const) { const q = p(a.x + (u.x * k - u.y * h) * L, a.y + (u.y * k + u.x * h) * L); if (this.dans(q) && this.d.b.every((z) => dist(z, q) > .9)) return q; } return p(a.x + u.x * .3 * L, a.y + u.y * .3 * L); }
  private robot(): Unite { return this.e.unites.find((u) => u.genre === "robot")!; }
  private lire(titre: string, t: string): Promise<void> { this.message = { titre, t }; return new Promise<void>((ok) => { this.continuer = ok; this.maj(); }).then(() => { this.message = null; }); }
  private async lancer(): Promise<void> {
    const m = this.monde, d = this.d, t = this.reglage, bons = juger(d, t, this.pieges), bon = bons.every(Boolean), l = machines(this.e), g = boss(this.e), bot = this.robot(), k = COULEURS[ROBOT_DE[t.s]]; this.occupe = true; this.outil = this.d.oeil ? "main" : null; this.maj(); m.effacer(); m.nettoyerTraces(); this.crayonner(.35); this.construire(); for (const n of ["place", "tour0", "tour1"]) m.poignee(n, null); m.instruments.poser(null);
    m.jouer(m.acteur(bot.id), t.s === "fleche" ? "saut" : "action"); this.sons.fx({ axe: "pli", centre: "tourne", tourne: "tourne", fleche: "saut", rapport: t.s === "rapport" && t.k < 1 ? "reduit" : "zoom" }[t.s]); if (t.s === "fleche") void m.transporter(bot.id, t.c, p(t.c.x + t.v.x, t.c.y + t.v.y), "vecto", { centre: t.c, lin: lineaire(t) });
    await Promise.all(l.map((u, i) => m.transporter(u.id, d.m[i]!, imageT(t, d.m[i]!), SORTE[t.s], { centre: t.c, lin: lineaire(t), ...(t.s === "centre" ? { angle: 180 } : t.s === "tourne" ? { angle: t.angle } : {}), ...(t.s === "rapport" ? { k: t.k } : {}) })));
    if (!this.ouvert) return; this.e.essais++; this.juste(bon); if (bon) { this.e.justes++; if (!d.oeil) this.savoir.apprendre(methode(d)); }
    this.figures(bon);
    if (bon) {
      this.sons.fx("juste"); const but = g ? p(g.x, g.y) : null; if (g && but) { if (d.geste === "poser") { this.sons.fx("saut"); await Promise.all(l.map((u, i) => m.transporter(u.id, imageT(t, d.m[i]!), but, "vecto", { centre: t.c, lin: [1, 0, 0, 1], facteur: .98 }))); } this.sons.fx("choc"); for (const u of l) void m.mourir(u.id); await m.cogner(g.id, 1 - ((this.l.boss?.pris ?? 0) + 1) / (this.l.boss?.total ?? 5)); m.crier(but, "Boum !", "#0b8f63"); if (this.l.boss) { this.l.boss.pris++; this.jauges(); } }
      else if (d.geste === "poser") { this.sons.fx("cage"); for (const u of l) m.capturer(u.id); m.crier(imageT(t, d.m[0]!), l.length > 1 ? "Capturées !" : "Capturée !", "#0b8f63"); } else { this.sons.fx("chute"); await Promise.all(l.map((u, i) => m.tomber(u.id, imageT(d.t, d.m[i]!)))); m.crier(imageT(d.t, d.m[0]!), "Et hop !", "#0b8f63"); }
      m.jouer(m.acteur(bot.id), "yes"); const fin = (this.l.manche ?? 0) >= (this.l.manches ?? 1) - 1; await attendre(900); if (g && fin) { this.sons.fx("boum"); await m.mourir(g.id); } m.feter(fin); await attendre(fin ? 1300 : 500); this.fermer(true); return;
    }
    this.sons.fx("faux"); this.rate++; m.jouer(m.acteur(bot.id), "no"); const fautif = bons.indexOf(false), mot = expliquerLibre(d, t, this.pieges); await attendre(500); if (!this.ouvert) return;
    if (await this.riposte(l, g)) { this.message = null; if (this.l.perdu) { $("#jeu").hidden = true; await this.l.perdu(); if (!this.ouvert) return; $("#jeu").hidden = false; } this.etages = ETAGES; this.varier(); await this.monter(false); bandeau("On y retourne"); return; }
    if (d.m.length > 1) m.marquer([d.m[fautif]!], "cible", VERMILLON); await this.lire(d.geste === "poser" ? this.pieges.length > 1 ? "Un piège est resté vide" : "Le piège est resté vide" : "Elle n'est pas arrivée où il fallait", mot); if (!this.ouvert) return;
    const garde = this.reglage; if (d.geste === "poser") this.varier(); await this.monter(false); if (d.geste === "regler") { this.reglage = garde; this.touche = 0; this.outil = "main"; this.note = "Tes traits sont encore là. Complète-les, puis corrige."; } else this.note = this.d.oeil ? "Plan A a tout retourné. À toi de le refaire." : "Plan A a tout retourné, et effacé tes traits. Recommence la construction."; this.maj();
  }
  /** Après une erreur, l'arrivée a été montrée : on retourne tout le plan. */
  private varier(): void { this.d = retourner(this.l.defi, this.l.defi.geste === "poser" ? this.rate : 0); }
  private async riposte(l: Unite[], g?: Unite): Promise<boolean> {
    const m = this.monde, b = this.e.unites.find((u) => u.genre === "bat"); if (!b) return false; m.foule.humeur(String(b.id), "peur"); m.ouvrirCiel(b); await attendre(250); this.sons.fx("obus"); await m.attaquer((g ?? l[0]!).id, [p(b.x, b.y)], false, "mortier"); this.etages--; this.pertes++; this.jauges(); if (this.etages > 0) { this.sons.fx("effondre", 1.35); await m.etage(b.id, this.etages / ETAGES); return false; }
    this.sons.fx("effondre"); await m.mourir(b.id); await attendre(700); return true;
  }
  private fermer(gagne: boolean, quitte = false): void { this.ouvert = false; this.tire = null; this.debut = null; this.trace = null; this.elast = null; this.monde.poignee("boule", null); this.doigt?.remove(); this.doigt = null; this.monde.instruments.poser(null); this.monde.aplomb = false; $("#panneau").classList.remove("outille"); this.finir({ gagne, etat: this.e, recommence: this.rate > 0, planC: false, quitte, pertes: this.pertes }); }
  quitter(): void { this.continuer = null; $("#jeu").hidden = true; this.fermer(false, true); }
  recommencer(): void { if (this.occupe || this.trace) return; this.traits = []; this.finis = 0; this.ouverture = 0; this.rap = null; this.outil = null; this.message = null; this.continuer = null; this.note = ""; void this.monter(false); }
  placer(): void { if (!this.ouvert) return; const q = $("#panneau").getBoundingClientRect(), haut = $("#hud").getBoundingClientRect().bottom, cote = q.left > innerWidth * .3; this.monde.placer(cote ? { h: haut, d: innerWidth - q.left, b: 6, g: 0 } : { h: haut, d: 0, b: innerHeight - q.top, g: 0 }); }

  /* ─────────── Affichage ─────────── */
  private jauges(): void { $("#m-nom").textContent = this.l.nom; $("#m-but").textContent = this.l.but.replace(/ ([:;!?])/g, "\u00a0$1"); $("#jauges").replaceChildren(...compteurs(this.l, this.etages)); }
  maj(): void { if (!this.ouvert) return; this.etape = this.d.oeil || this.occupe || this.elast ? null : prochaine(this.d, this.etabli()); this.jauges(); this.dessiner(); this.panneau(); this.montrerGeste(); }
  private consigne(): string {
    const d = this.d, t = d.t, n = d.m.length, reste = n - this.pieges.length; if (this.note) return this.note; if (this.aide) return this.aide > 1 && this.etape ? this.etape.dit : indiceLibre(d); if (!d.oeil && !this.tire) return this.mode();
    if (d.geste === "poser") { if (!reste) return `${n > 1 ? "Tes pièges sont" : "Ton piège est"} bien ${n > 1 ? "placés" : "placé"} ? Fais-${n > 1 ? "les" : "le"} glisser pour corriger.`; const ou = n > 1 ? this.pieges.length ? `Encore **${reste} piège${reste > 1 ? "s" : ""}**.` : d.figure ? "Pose un piège sur le symétrique de **chaque sommet**." : d.boss ? "Pose un **ressort** à l'arrivée de **chaque machine**." : "Pose un piège à l'arrivée de **chaque machine**." : d.boss ? "**Touche le plan** là où la machine va arriver : le ressort la renverra sur lui." : "**Touche le plan** là où la machine va arriver."; if (this.pieges.length) return ou;
      return { axe: "", centre: "Pivo est le **centre** du demi-tour. ", tourne: t.s === "tourne" ? `**${Math.abs(t.angle)}°**, sens **${t.angle > 0 ? "antihoraire" : "horaire"}**, autour de Pivo. ` : "", fleche: "La machine suit **la même flèche** que Vecto. ", rapport: t.s === "rapport" ? `Centre : Zoom. Rapport : **${nombre(t.k)}**. ` : "" }[t.s] + ou; }
    return { axe: "**Fais glisser Miro** pour déplacer son miroir. **Attrape une boule** pour le tourner.", centre: "**Fais glisser Pivo** jusqu'au centre du demi-tour.", tourne: "**Fais tourner la boule** autour de Pivo pour choisir l'angle et le sens.", fleche: "**Attrape la boule** au bout de la flèche : la machine fera le même saut.", rapport: `**Fais glisser Zoom**. Le rapport est **${t.s === "rapport" ? nombre(t.k) : ""}**.` }[t.s];
  }
  /** Ce que dit le panneau quand on construit : la leçon la première fois, le mode d'emploi de l'outil ensuite. */
  private mode(): string {
    if (this.elast) { const e = this.elast, N = e.noms, n = e.faits.length; return n === 0 ? `Deux **élastiques** relient la boule à ${N[0]} et ${N[1].replace(/^le /, "au ").replace(/^la /, "à la ")}. Déplace-la pour qu'ils soient **de la même longueur**.` : n === 1 ? "Bravo ! Il y en a d'autres. Trouve un **deuxième** endroit, plus loin." : "Encore un **troisième**. Regarde où sont les deux premiers…"; }
    const d = this.d, o = this.outil, n = this.pieges.length; if (this.montre && this.etape) return this.etape.dit; if (this.guide && n && this.etape && !o) return "À toi pour la suite : **même méthode**.";
    const but = { axe: "", centre: "", tourne: d.t.s === "tourne" ? `**${Math.abs(d.t.angle)}°**, sens **${d.t.angle > 0 ? "antihoraire" : "horaire"}**. ` : "", fleche: "Même saut que **Vecto**. ", rapport: d.t.s === "rapport" ? `Rapport **${nombre(d.t.k)}**. ` : "" }[d.t.s], cale = d.geste === "poser" && d.t.s === "tourne" || d.t.s === "rapport" ? but : "";
    if (!o) return `${but}${d.geste === "poser" ? d.m.length > 1 ? "Construis l'arrivée de **chaque machine** avec tes outils." : "Construis l'arrivée avec tes **outils**." : d.t.s === "tourne" ? "Mesure l'**angle** avec tes outils." : `Construis la place de ${{ axe: "l'**axe**", centre: "**Pivo**", fleche: "la **pointe**", rapport: "**Zoom**", tourne: "" }[d.t.s]} avec tes outils.`}`;
    if (o === "main") { if (d.geste === "poser") { const l = this.pts(), libre = this.pieges.some((q) => !l.some((k) => dist(k.c, q) < .02)); return libre ? `Ton piège est posé **à l'œil**. C'est risqué : un croisement serait sûr.` : n < d.m.length ? `${n ? `Encore **${d.m.length - n}**. ` : ""}Touche le plan : ${d.boss ? "le ressort" : "le piège"} s'accroche aux **croisements** de tes traits.` : `${n > 1 ? "Tes pièges sont prêts" : "Ton piège est prêt"}. Fais-${n > 1 ? "les" : "le"} glisser pour corriger.`; }
      return { axe: "Fais glisser **Miro** : son miroir s'accroche à la droite que tu as tracée.", centre: "Fais glisser **Pivo** : il s'accroche aux **croisements**.", tourne: "Fais tourner la **boule** : choisis l'angle et le sens.", fleche: "Fais glisser la **pointe** : elle s'accroche aux **croisements**.", rapport: `${but}Fais glisser **Zoom** : il s'accroche aux **croisements**.` }[d.t.s]; }
    return cale + { regle: "Fais glisser la **règle** d'un point à un autre.", equerre: "Pose l'**équerre** sur une droite, puis fais-la glisser jusqu'à un point.", parallele: "Pars d'une droite et fais glisser l'**équerre** jusqu'à un point : elle reste parallèle.", compas: this.ouverture ? "Pique et **écarte**. Ou touche seulement un point : le compas **garde son écart**." : "Pique le **compas** sur un point, puis écarte-le jusqu'à un autre.", rapporteur: this.rap ? "Fais glisser le **repère rouge** jusqu'à l'angle, du bon côté." : "Pose le **rapporteur** sur le centre, et tourne le **zéro** vers la machine." }[o];
  }
  /** La trousse : les vrais outils, et ce qu'on pose à la fin. */
  private trousse(): HTMLElement | null {
    if (this.d.oeil || this.occupe || this.message || this.elast) return null; const v = this.monde.instruments.vignettes(), r = ROBOT_DE[this.d.t.s], k = this.montre && this.etape ? this.etape.outil : null, sorte = this.d.boss ? "ressort" : "piege", b = (o: Outil | "main", nom: string, img: HTMLElement): HTMLElement => h(`button.outil${this.outil === o ? ".pris" : ""}${k === o && this.outil !== o ? ".invite" : ""}${o === "main" ? ".fin" : ""}`, { type: "button", "data-outil": o, "aria-pressed": String(this.outil === o), onclick: () => this.choisir(o) }, img, h("span", {}, nom));
    return h("div.trousse", { role: "group", "aria-label": "Trousse" }, ...this.sorties.map((o) => b(o, NOMS[o], h("img", { src: v[o], alt: "" }))), this.d.geste === "poser" ? b("main", this.d.boss ? "Ressort" : "Piège", h("img", { src: v[sorte], alt: "" })) : b("main", { axe: "Miroir", centre: "Centre", tourne: "Angle", fleche: "Flèche", rapport: "Centre" }[this.d.t.s], this.jeu.portrait(r)));
  }
  private panneau(): void {
    const z = $("#action"), r = ROBOT_DE[this.d.t.s], g = this.message; $("#panneau").classList.remove("vise"); $("#panneau").classList.toggle("parle", !!g); const tr = this.trousse(); $("#panneau").classList.toggle("outille", !!tr); if (this.elast && !g) { const e = this.elast, bar = (nom: string, l: number, c: string): HTMLElement => h("div.longueur", {}, h("span", {}, nom), h("i", {}, h("i", { style: `width:${Math.min(100, l / 6.2 * 100)}%;background:${c}` }))), eg = this.egaux(); z.replaceChildren(h("div.guide", {}, this.jeu.portrait(r), h("p", {}, ...riche(this.note || this.mode()))), h(`div.longueurs${eg ? ".egales" : ""}`, {}, bar(e.noms[0], dist(e.q, e.a), eg ? "#0b8f63" : VERMILLON), bar(e.noms[1], dist(e.q, e.b), eg ? "#0b8f63" : "#ff9d00"))); $("#panneau footer").hidden = true; this.placer(); return; }
    z.replaceChildren(...(tr ? [tr] : []), g ? h(g.juste ? "div.bulle.juste" : "div.bulle.faux", {}, this.jeu.portrait(r), h("div", {}, h("h3", {}, g.titre), h("p", {}, ...riche(g.t)))) : h("div.guide", {}, this.jeu.portrait(r), h("p", {}, ...riche(this.occupe ? { axe: "Elle traverse le **miroir**…", centre: "Un **demi-tour** autour du centre…", tourne: "Elle tourne autour de **Pivo**…", fleche: "Le **même saut** que Vecto…", rapport: "Elle s'éloigne ou se rapproche de **Zoom**…" }[this.d.t.s] : this.consigne()))));
    const f = $<HTMLButtonElement>("#fin-tour"), i = $<HTMLButtonElement>("#b-indice"); f.className = ""; f.hidden = this.occupe && !g; $("#plan-c").hidden = true; const an = $<HTMLButtonElement>("#annuler"); an.hidden = !!this.d.oeil || !!g || this.occupe; an.disabled = !this.passe.length || !!this.trace; an.replaceChildren(icone("annuler"), h("span", {}, "Annuler")); if (this.continuer) { f.classList.add("suite"); f.disabled = false; f.replaceChildren("Compris", icone("suite")); } else { f.classList.add("lancer"); f.disabled = !this.pret() || !!this.trace; if (!f.disabled) f.classList.add("invite"); f.replaceChildren(icone("jouer"), LANCE[this.d.t.s]); }
    i.hidden = !!g || this.occupe || this.guide; i.disabled = this.aide > (this.d.oeil ? 0 : 1); $("#panneau footer").hidden = f.hidden && i.hidden; this.placer();
  }
  private figures(bon = false): void { const d = this.d, t = this.reglage; if (d.figure) { this.polygone(d.m, "#8a92a3"); this.polygone(d.m.map((q) => imageT(t, q)), bon ? "#0b8f63" : COULEURS[ROBOT_DE[t.s]]); } }
  private polygone(l: P[], c: string): void { l.forEach((a, i) => { const b = l[(i + 1) % l.length]!; if (l.length > 2 || i === 0) this.monde.trace(a, b, c, .07); }); }
  /** Deux petits traits : ces longueurs sont égales. */
  private code(a: P, b: P, c = ENCRE): void { const L = dist(a, b); if (L < .5) return; const u = p((b.x - a.x) / L, (b.y - a.y) / L), n = p(-u.y, u.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; for (const k of [-.06, .06]) this.monde.trace(p(mx + u.x * k + n.x * .15 + u.x * .06, my + u.y * k + n.y * .15 + u.y * .06), p(mx + u.x * k - n.x * .15 - u.x * .06, my + u.y * k - n.y * .15 - u.y * .06), c, .05); }
  private droit(o: P, u: P, v: P): void { const s = .24, a = p(o.x + u.x * s, o.y + u.y * s), b = p(a.x + v.x * s, a.y + v.y * s), c = p(o.x + v.x * s, o.y + v.y * s); this.monde.trace(a, b, ENCRE, .045); this.monde.trace(b, c, ENCRE, .045); }
  /** La transformation elle-même, puis l'indice, sur la plaque. */
  private dessiner(): void {
    const m = this.monde, t = this.reglage, d = this.d, k = COULEURS[ROBOT_DE[t.s]], bot = this.robot(); m.effacer(); m.nettoyerTraces(); m.viserBut(d.geste === "regler" && !d.boss ? d.m.map((q) => ({ c: imageT(d.t, q), quoi: "la" as const })) : d.boss ? [{ c: p(boss(this.e)!.x, boss(this.e)!.y), quoi: "abattre" as const }] : []);
    if (this.occupe) { if (this.message) { this.crayonner(.35); this.construire(); this.figures(); } return; } this.pieges.forEach((q, i) => m.poignee(`p${i}`, q, d.boss ? "ressort" : "piege", "#1aa7ff")); if (d.geste === "regler") { if (t.s !== "fleche") { m.poser(bot.id, t.c); } if (this.outil === "main") this.poignees().forEach((x, i) => { if (x.quoi === "tour" || t.s === "fleche") m.poignee(`tour${i % 2}`, x.c, "boule", k); }); if (this.outil !== "main") for (const n of ["tour0", "tour1"]) m.poignee(n, null); if (this.outil === "main" && t.s !== "fleche" && !(t.s === "tourne")) m.marquer([t.c], "choix", k); }
    if (this.elast) { this.dessinerElastiques(); return; }
    if (d.figure) { this.polygone(d.m, VERMILLON); if (this.pieges.length > 1) this.polygone(this.pieges, "#1aa7ff"); }
    this.regle(t, k); if (d.oeil) return; if (d.geste === "regler" || !this.pieges.length) for (const q of this.memoire) { m.cercle(q, .07, "#0b8f63", .14); m.cercle(q, .2, "#ffffff", .04); } const ex = this.etape; if (ex?.egaux && (this.montre || this.aide > 1) && !this.debut) for (const q of [ex.de, ex.a]) this.elastiques(q, ex.egaux[0], ex.egaux[1]); this.crayonner(); if (this.outil && !this.trace) this.reperes(); const q = this.pret2; if (this.debut && q && q !== "zero") { if (q.g === "cercle") m.cercle(q.c, q.r, "#185cff", .035, 0, Math.PI * 2, .6); else { const l = this.bouts(q); if (l) m.trace(l[0], l[1], "#185cff", .035, .6); } if (q.g === "droite" && q.demi) m.etiquette(`${Math.abs(q.angle!)}°`, tourne(q.a, q.b, 0, DISQUE + .85), "#ff3b1f", .5, .62); }
  }
  private regle(t: Transfo, k: string): void {
    const m = this.monde, d = this.d; if (t.s === "axe") { const l = m.traversee(t.c, t.angle); if (l) m.trace(l[0], l[1], k, .09); m.miroirLibre(t.c, t.angle); }
    if (t.s === "fleche") fleche(m, t.c, p(t.c.x + t.v.x, t.c.y + t.v.y), k, .1); if (t.s === "rapport") m.etiquette(`rapport ${nombre(t.k)}`, p(t.c.x, t.c.y), k, 1.55, .42); if (t.s === "centre" && d.geste === "poser") m.etiquette("180°", t.c, k, 1.6, .42);
    if (t.s === "tourne") { const a = moins(d.m[0]!, t.c), z = Math.atan2(a.y, a.x), w = t.angle * RAD, r = .75; if (d.geste === "poser") { m.etiquette(`${Math.abs(t.angle)}°`, t.c, k, 1.6, .42); this.arc(t.c, r, z, w, k); } else { this.arc(t.c, 1.05, z, w, k); m.trace(t.c, p(t.c.x + Math.cos(z) * 1.4, t.c.y + Math.sin(z) * 1.4), ENCRE, .04); m.trace(t.c, this.manette(), k, .06); m.etiquette(`${Math.abs(t.angle)}°`, t.c, k, 1.6, .42); } }
  }
  private arc(c: P, r: number, de: number, w: number, k: string): void { if (!w) return; this.monde.cercle(c, r, k, .09, Math.min(de, de + w), Math.abs(w)); const f = de + w, b = p(c.x + Math.cos(f) * r, c.y + Math.sin(f) * r), s = Math.sign(w), u = p(-Math.sin(f) * s, Math.cos(f) * s); for (const q of [.5, -.5]) this.monde.trace(b, p(b.x - u.x * .2 + Math.cos(f) * .32 * q, b.y - u.y * .2 + Math.sin(f) * .32 * q), k, .09); }
  /** La correction, une fois lancé : le trajet de chaque machine, avec ses codages. */
  private construire(): void {
    const m = this.monde, t = this.reglage, k = COULEURS[ROBOT_DE[t.s]]; this.regle(t, k);
    for (const q of this.d.m) {
      const i = imageT(t, q), r = dist(q, t.c); switch (t.s) {
        case "axe": { const f = piedT(t, q); if (dist(f, q) < .1) break; m.tirets(q, i, ENCRE); this.code(q, f); this.code(f, i); const L = dist(q, f); this.droit(f, dir(t.angle), p((q.x - f.x) / L, (q.y - f.y) / L)); break; }
        case "centre": m.tirets(q, i, ENCRE); this.code(q, t.c); this.code(t.c, i); break;
        case "tourne": m.trace(t.c, q, k, .05); m.trace(t.c, i, k, .05); this.code(t.c, q); this.code(t.c, i); m.cercle(t.c, r, k, .04); break;
        case "fleche": fleche(m, q, i, k, .08); break;
        case "rapport": m.trace(t.c, dist(t.c, i) > r ? i : q, k, .06); break;
      }
    }
  }
}

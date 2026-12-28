/** Les trois leçons qui se manipulent avant de construire : la médiatrice, la translation et l'homothétie. On y découvre l'idée, puis ce que l'outil en garde. */
import { type P, p } from "../moteur/geo.ts";
import { type Defi, dist } from "../moteur/libre.ts";
import { boutsMediatrice, croisements, essaiZoom, essais, ouvertureMax } from "../moteur/outils.ts";
import { h, icone } from "./dom.ts";
import type { Monde } from "./monde.ts";
import { VERMILLON } from "./palettes.ts";
import type { Sons } from "./sons.ts";
import { fleche } from "./traces.ts";
const VERT = "#0b8f63", ORANGE = "#ff9d00", BLEU = "#185cff", VIOLET = "#7e4cff", DEG = 180 / Math.PI;

export interface Cadre { monde: Monde; sons: Sons; d: Defi; dans(q: P): boolean; loin(a: P, b: P): P; code(a: P, b: P, c: string): void; maj(): void; dessiner(): void; /** Une explication à lire, puis « Compris ». */ dire(titre: string, t: string): Promise<void>; vivante(l: Lecon): boolean; finie(l: Lecon): void }
export interface Lecon {
  nom: string; /** Où est la boule. */ q: P; /** Vers où la main la tire, au tout premier geste. */ geste: P | null; note: string; /** Points à garder sur le plan ensuite. */ memoire: P[]; /** Les machines s'effacent pendant l'essai : une chose à regarder à la fois. */ seule: boolean;
  tirer(q: P): void; lacher(): Promise<void>; dessiner(): void; consigne(): string; mesures(): HTMLElement;
}
export type NomLecon = "homothetie" | "translation" | "mediatrice";
export const LECONS: Record<NomLecon, string> = { homothetie: "l'homothétie", translation: "la translation", mediatrice: "la médiatrice" };
/** Les leçons utiles à ce défi, dans l'ordre. */
export function lecons(d: Defi): NomLecon[] { if (d.oeil) return []; const l: NomLecon[] = []; if (d.geste === "poser" && d.t.s === "rapport") l.push("homothetie"); if (d.geste === "poser" && d.t.s === "fleche") l.push("translation"); if (boutsMediatrice(d)) l.push("mediatrice"); return l; }
export const lecon = (n: NomLecon, c: Cadre): Lecon => (n === "mediatrice" ? new Mediatrice(c) : n === "translation" ? new Translation(c) : new Homothetie(c));
const au = (t: string): string => t.replace(/^le /, "au ").replace(/^la /, "à la ").replace(/^(?=[A-Z])/, "à "), du = (t: string): string => t.replace(/^le /, "du ").replace(/^(?=la |[A-Z])/, "de ");

/** 1. Une boule tenue par deux élastiques, à rendre égaux trois fois : les points s'alignent. 2. Deux compas ouverts pareil : leurs croisements restent sur cette droite. */
class Mediatrice implements Lecon {
  nom = "mediatrice"; seule = false; q: P; geste: P | null; note = ""; memoire: P[] = []; private c: Cadre; private a: P; private b: P; private noms: [string, string]; private L: number; private phase: "elastiques" | "compas" = "elastiques"; private trait = 0; private pris = false; private ouverts: number[] = []; private max: number;
  constructor(c: Cadre) {
    const b = boutsMediatrice(c.d)!; this.c = c; this.a = b.a; this.b = b.b; this.noms = b.noms; this.L = dist(b.a, b.b); this.q = c.loin(b.a, b.b); const m = this.milieu; this.geste = p(this.q.x + (m.x - this.q.x) * .55, this.q.y + (m.y - this.q.y) * .55); this.max = ouvertureMax(c.d, b.a, b.b);
  }
  private get milieu(): P { return p((this.a.x + this.b.x) / 2, (this.a.y + this.b.y) / 2); }
  private get egaux(): boolean { return Math.abs(dist(this.q, this.a) - dist(this.q, this.b)) < .01; }
  private get r(): number { return dist(this.q, this.a); }
  private get croix(): P[] { return croisements(this.a, this.b, this.r); }
  tirer(q: P): void {
    if (this.pris) return; const { a, b, L } = this, { sons } = this.c; this.note = ""; this.geste = null;
    if (this.phase === "compas") { const avant = this.croix.length, r = Math.max(.6, Math.min(this.max, dist(q, a))), k = r / L; this.q = p(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k); if (this.croix.length > avant) sons.fx("tick"); return; }
    if (!this.c.dans(q)) return; const avant = this.egaux; this.q = q; if (Math.abs(dist(q, a) - dist(q, b)) < .3) { const m = this.milieu, k = p(-(b.y - a.y) / L, (b.x - a.x) / L), n = (q.x - m.x) * k.x + (q.y - m.y) * k.y; this.q = p(m.x + k.x * n, m.y + k.y * n); } if (this.egaux && !avant) sons.fx("tick");
  }
  async lacher(): Promise<void> { if (!this.pris) await (this.phase === "compas" ? this.ouvrir() : this.planter()); }
  private refuser(t: string): void { this.note = t; this.c.sons.fx("refus"); this.c.maj(); }
  private async planter(): Promise<void> {
    const { c, q } = this; if (!this.egaux) return this.refuser(`Pas encore. L'élastique vers **${this.noms[dist(q, this.a) > dist(q, this.b) ? 0 : 1]}** est plus **long**.`);
    if (this.memoire.some((k) => dist(k, q) < .8)) return this.refuser("Égaux ! Mais tu as déjà un point ici. Cherche **plus loin**.");
    this.memoire.push(q); c.sons.fx("juste"); c.monde.crier(q, "Égaux !", VERT); if (this.memoire.length < 3) return c.maj();
    this.pris = true; c.monde.poignee("boule", null); c.sons.fx("pli"); await c.monde.anim(.9, (k) => { if (c.vivante(this)) { this.trait = Math.max(.001, k); c.dessiner(); } }); if (!c.vivante(this)) return;
    await c.dire("Tes trois points sont alignés !", `Tous les points de cette droite sont **aussi loin** ${du(this.noms[0])} que ${du(this.noms[1])}. On l'appelle la **médiatrice**. ${c.d.t.s === "axe" ? "C'est exactement la place du **miroir** !" : "Elle passe pile au **milieu** !"}`); if (!c.vivante(this)) return;
    this.phase = "compas"; this.pris = false; const k = .3; this.q = p(this.a.x + (this.b.x - this.a.x) * k, this.a.y + (this.b.y - this.a.y) * k); this.geste = this.milieu; c.maj();
  }
  private async ouvrir(): Promise<void> {
    const { c, r } = this, l = this.croix, [u] = this.ouverts; if (l.length < 2) return this.refuser("Trop **peu** ouverts : les deux cercles ne se croisent pas.");
    if (u !== undefined && Math.abs(r - u) < Math.min(.22, (this.max - this.L / 2) * .3)) return this.refuser("C'est la même ouverture que tout à l'heure. **Change-la** pour comparer.");
    this.ouverts.push(r); c.sons.fx("juste"); c.monde.crier(l[0]!, "Sur la droite !", VERT); if (this.ouverts.length < 2) return c.maj();
    this.pris = true; c.monde.poignee("boule", null); c.maj(); await c.dire("Voilà à quoi sert le compas", "Même ouverture des deux côtés, donc **mêmes distances** : les croisements tombent toujours sur la médiatrice. **Deux croisements** suffisent pour la tracer. À toi, avec les vrais outils !"); if (c.vivante(this)) c.finie(this);
  }
  consigne(): string {
    if (this.phase === "compas") return this.ouverts.length ? "Ils se croisent **sur ta droite** ! Change l'ouverture : est-ce que ça marche encore ?" : this.croix.length > 1 ? "Les cercles se croisent. **Lâche** la boule." : "Voici deux **compas ouverts pareil**. Ouvre-les en tirant la boule, jusqu'à ce que les cercles **se croisent**.";
    return [`Deux **élastiques** relient la boule ${au(this.noms[0])} et ${au(this.noms[1])}. Déplace-la pour qu'ils soient **de la même longueur**.`, "Bravo ! Il y en a d'autres. Trouve un **deuxième** endroit, plus loin.", "Encore un **troisième**. Regarde où sont les deux premiers…"][Math.min(2, this.memoire.length)]!;
  }
  mesures(): HTMLElement {
    const cp = this.phase === "compas", eg = cp ? this.croix.length > 1 : this.egaux, bar = (nom: string, l: number, c: string): HTMLElement => h("div.longueur", {}, h("span", {}, nom), h("i", {}, h("i", { style: `width:${Math.min(100, l / 6.2 * 100)}%;background:${c}` })));
    return h(`div.longueurs${eg ? ".egales" : ""}`, {}, bar(cp ? "Compas 1" : this.noms[0], dist(this.q, this.a), cp ? VIOLET : eg ? VERT : VERMILLON), bar(cp ? "Compas 2" : this.noms[1], cp ? this.r : dist(this.q, this.b), cp ? VIOLET : eg ? VERT : ORANGE));
  }
  private elastiques(q: P, op = 1, vif = false): void { const { a, b } = this, m = this.c.monde, eg = Math.abs(dist(q, a) - dist(q, b)) < .02; for (const k of [a, b]) m.trace(q, k, eg ? VERT : k === a ? VERMILLON : ORANGE, vif ? .09 : .05, op); if (eg && op > .5) { this.c.code(q, a, VERT); this.c.code(q, b, VERT); } }
  dessiner(): void {
    const { a, b, c } = this, m = c.monde, cp = this.phase === "compas"; m.miroirLibre(null); for (const q of this.memoire) { if (!cp) this.elastiques(q, .3); m.cercle(q, .09, VERT, .18, 0, Math.PI * 2, cp ? .45 : 1); m.cercle(q, .24, "#ffffff", .05); }
    if (this.trait) { const l = m.traversee(this.memoire[0]!, Math.atan2(b.y - a.y, b.x - a.x) * DEG + 90), o = this.milieu; if (l) for (const k of l) m.trace(o, p(o.x + (k.x - o.x) * this.trait, o.y + (k.y - o.y) * this.trait), VERT, .1, cp ? .4 : 1); } else this.elastiques(this.q, 1, true);
    if (cp) { const rond = (r: number, op: number): void => { for (const o of [a, b]) { const N = 90; let i0 = -1; for (let i = 0; i <= N; i++) { const w = i * 2 * Math.PI / N, ok = i < N && c.dans(p(o.x + Math.cos(w) * r, o.y + Math.sin(w) * r)); if (ok && i0 < 0) i0 = i; if (!ok && i0 >= 0) { m.cercle(o, r, VIOLET, .06, i0 * 2 * Math.PI / N, (i - i0) * 2 * Math.PI / N, op); i0 = -1; } } } };
      for (const r of this.ouverts) { rond(r, .22); for (const q of croisements(a, b, r)) m.cercle(q, .1, VERT, .2); } rond(this.r, 1); m.trace(a, this.q, VIOLET, .06); for (const q of this.croix) { this.elastiques(q); m.cercle(q, .1, VERT, .2); m.cercle(q, .26, "#ffffff", .05); } }
    if (!this.pris) m.poignee("boule", this.q, "boule", BLEU); for (const k of [a, b]) m.cercle(k, .3, k === a ? VERMILLON : ORANGE, .06);
  }
}

/** 1. Recopier la flèche de Vecto ailleurs : direction, sens, longueur. 2. La parallèle et le cercle gardent deux des trois ; il reste à choisir le sens. */
class Translation implements Lecon {
  nom = "translation"; seule = true; q: P; geste: P | null; note = ""; memoire: P[] = []; private c: Cadre; private v: P; private o: P; private lieux: [P, P]; private n = 0; private pris = false; private vu = 1; private copie = false;
  constructor(c: Cadre) {
    const t = c.d.t as Extract<Defi["t"], { s: "fleche" }>; this.c = c; this.v = t.v; this.o = t.c; this.lieux = essais(c.d); const e = this.lieux[0], w = [70, -70, 110, -110, 40, -40].map((g) => { const k = g / DEG, s = .6; return p(e.x + (t.v.x * Math.cos(k) - t.v.y * Math.sin(k)) * s, e.y + (t.v.x * Math.sin(k) + t.v.y * Math.cos(k)) * s); }).find((q) => c.dans(q)) ?? p(e.x + t.v.x * .4, e.y + t.v.y * .4);
    this.q = w; this.geste = p(w.x + (e.x + t.v.x - w.x) * .45, w.y + (e.y + t.v.y - w.y) * .45);
  }
  private get e(): P { return this.lieux[this.n]!; }
  /** Ce qui est juste dans la flèche de l'élève. */
  private get juste(): { direction: boolean; sens: boolean; longueur: boolean } { const { e, q, v } = this, x = q.x - e.x, y = q.y - e.y, l = Math.hypot(x, y) || 1, L = Math.hypot(v.x, v.y), direction = Math.abs(x * v.y - y * v.x) / (l * L) < .01; return { direction, sens: direction && x * v.x + y * v.y > 0, longueur: Math.abs(l - L) < .02 }; }
  tirer(q: P): void {
    if (this.pris) return; const { e, v } = this, L = Math.hypot(v.x, v.y), avant = Object.values(this.juste).filter(Boolean).length; this.note = ""; this.geste = null; if (!this.c.dans(q) || dist(q, e) < .5) return;
    if (this.n) { const z = [1, -1].map((s) => p(e.x + v.x * s, e.y + v.y * s)).find((k) => dist(k, q) < .5); this.q = z ?? q; if (z && avant < 2) this.c.sons.fx("tick"); return; }
    let w = Math.atan2(q.y - e.y, q.x - e.x), l = dist(q, e); const g = Math.atan2(v.y, v.x), k = Math.round((w - g) / Math.PI), ec = w - g - k * Math.PI; if (Math.abs(ec) * DEG < 7) w = g + k * Math.PI; if (Math.abs(l - L) < .22) l = L; this.q = p(e.x + Math.cos(w) * l, e.y + Math.sin(w) * l); if (Object.values(this.juste).filter(Boolean).length > avant) this.c.sons.fx("tick");
  }
  private refuser(t: string): void { this.note = t; this.c.sons.fx("refus"); this.c.maj(); }
  async lacher(): Promise<void> {
    if (this.pris) return; const { c } = this, k = this.juste, L = Math.hypot(this.v.x, this.v.y);
    if (this.n) { if (!k.direction || !k.longueur) return this.refuser("Amène la boule sur un **croisement** de la droite et du cercle."); if (!k.sens) return this.refuser("Même direction, même longueur, mais c'est **le mauvais sens** : Vecto saute de l'autre côté."); }
    else { if (!k.direction) return this.refuser("Ta flèche **penche autrement** que celle de Vecto. Elles doivent être **parallèles**."); if (!k.sens) return this.refuser("Même direction, mais ta flèche part **dans l'autre sens**."); if (!k.longueur) return this.refuser(`Bonne direction, bon sens. Mais ta flèche est trop **${dist(this.q, this.e) > L ? "longue" : "courte"}**.`); }
    this.pris = true; this.copie = true; c.sons.fx("juste"); c.monde.crier(p((this.q.x + this.e.x) / 2, (this.q.y + this.e.y) / 2), this.n ? "Bon sens !" : "Même saut !", VERT); c.monde.poignee("boule", null); c.maj();
    if (this.n) { await c.dire("Tu connais la méthode", "**Parallèle** : la direction. **Compas** : la longueur. Et c'est **toi** qui choisis le bon sens. À toi, avec les vrais outils !"); if (c.vivante(this)) c.finie(this); return; }
    await c.dire("La même flèche, partie d'ailleurs", "Même **direction**, même **sens**, même **longueur** : ce saut s'appelle une **translation**. Tout ce que Vecto fait sauter suit cette flèche."); if (!c.vivante(this)) return;
    this.n = 1; this.copie = false; this.vu = 0; const e = this.e, v = this.v, u = [p(-v.y, v.x), p(v.y, -v.x)].map((z) => p(e.x + z.x * .45, e.y + z.y * .45)).find((z) => c.dans(z)) ?? p(e.x + v.x * .4, e.y + v.y * .4); this.q = u; c.maj(); c.sons.fx("pli"); await c.monde.anim(1.9, (z) => { if (c.vivante(this)) { this.vu = z; c.dessiner(); } }); if (!c.vivante(this)) return; this.pris = false; c.maj();
  }
  consigne(): string { return this.n ? "La droite **parallèle** garde la direction. Le **cercle** garde la longueur. Ils se croisent **deux fois** : amène la boule à la bonne arrivée." : "Vecto saute en suivant sa **flèche bleue**. Refais **le même saut** depuis le rond : tire la boule."; }
  mesures(): HTMLElement { const k = this.juste, un = (nom: string, oui: boolean): HTMLElement => h(`span.temoin${oui ? ".oui" : ""}`, {}, oui ? icone("valider") : h("i"), nom); return h("div.temoins", {}, un("Direction", k.direction), un("Sens", k.sens), un("Longueur", k.longueur)); }
  dessiner(): void {
    const { c, e, v, o } = this, m = c.monde, L = Math.hypot(v.x, v.y), bout = p(o.x + v.x, o.y + v.y), k = this.juste, bon = k.direction && k.sens && k.longueur; fleche(m, o, bout, BLEU, .11);
    if (this.n) { const a = Math.min(1, this.vu * 2), b = Math.max(0, this.vu * 2 - 1), z = p(o.x + (e.x - o.x) * a, o.y + (e.y - o.y) * a), l = m.traversee(e, Math.atan2(v.y, v.x) * DEG); if (a < 1) m.trace(z, p(z.x + v.x, z.y + v.y), "#12151f", .06); else if (l) m.trace(l[0], l[1], "#12151f", .07); if (b) { const N = 90, f = Math.round(N * b), d0 = Math.atan2(v.y, v.x) + .6; for (let i = 0; i < f; i++) { const w = d0 + i * 2 * Math.PI / N; if (c.dans(p(e.x + Math.cos(w) * L, e.y + Math.sin(w) * L))) m.cercle(e, L, VIOLET, .06, w, 2 * Math.PI / N + .004); } } if (b === 1) for (const s of [1, -1]) { const q = p(e.x + v.x * s, e.y + v.y * s); m.cercle(q, .06, "#12151f", .12); m.cercle(q, .22, "#ffffff", .06); } }
    if (this.vu === 1) fleche(m, e, this.q, bon ? VERT : ORANGE, .1); if (this.copie && !this.n) { m.tirets(o, e, VERT); m.tirets(bout, this.q, VERT); } m.cercle(e, .22, bon ? VERT : ORANGE, .08); if (!this.pris) m.poignee("boule", this.q, "boule", BLEU);
  }
}

/** 1. Un point à placer deux fois plus loin de Zoom. 2. Un triangle entier à réduire : distances et longueurs changent ensemble. */
class Homothetie implements Lecon {
  nom = "homothetie"; seule = true; q: P; geste: P | null; note = ""; memoire: P[] = []; private c: Cadre; private o: P; private e: P; private tri: P[]; private n = 0; private pris = false; private vu = 0;
  constructor(c: Cadre) {
    const { e, tri } = essaiZoom(c.d); this.c = c; this.o = c.d.t.c; this.tri = [...tri].sort((a, b) => dist(b, this.o) - dist(a, this.o)); this.e = e; const x = e.x - this.o.x, y = e.y - this.o.y; this.q = [.75, -.75, .5, -.5].map((h) => p(e.x + x * .25 - y * h, e.y + y * .25 + x * h)).find((q) => c.dans(q) && c.d.b.every((z) => dist(z, q) > .8)) ?? p(e.x + x * .4, e.y + y * .4); this.geste = p(this.q.x + (e.x + x - this.q.x) * .5, this.q.y + (e.y + y - this.q.y) * .5);
  }
  private get L(): number { return dist(this.o, this.n ? this.tri[0]! : this.e); }
  /** Le rapport que donne la boule. */
  private get k(): number { return dist(this.o, this.q) / this.L; }
  private get aligne(): boolean { const { o, e, q } = this; return this.n > 0 || Math.abs((e.x - o.x) * (q.y - o.y) - (e.y - o.y) * (q.x - o.x)) < .02 && (e.x - o.x) * (q.x - o.x) + (e.y - o.y) * (q.y - o.y) > 0; }
  private get but(): number { return this.n ? .5 : 2; }
  private get bon(): boolean { return this.aligne && Math.abs(this.k - this.but) < .01; }
  private get texte(): string { return `× ${(Math.round(this.k * 10) / 10).toLocaleString("fr-FR")}`; }
  tirer(q: P): void {
    if (this.pris) return; const { o } = this, avant = this.bon, ref = this.n ? this.tri[0]! : this.e, g = Math.atan2(ref.y - o.y, ref.x - o.x); this.note = ""; this.geste = null; let w = Math.atan2(q.y - o.y, q.x - o.x), k = dist(o, q) / this.L; const ec = Math.atan2(Math.sin(w - g), Math.cos(w - g));
    if (this.n) { k = Math.max(.25, Math.min(1.15, ((q.x - o.x) * Math.cos(g) + (q.y - o.y) * Math.sin(g)) / this.L)); w = g; } else if (Math.abs(ec) * DEG < 6) w = g; if (Math.abs(k - this.but) < (this.n ? .04 : .1)) k = this.but; const z = p(o.x + Math.cos(w) * k * this.L, o.y + Math.sin(w) * k * this.L); if (!this.c.dans(z)) return; this.q = z; if (this.bon && !avant) this.c.sons.fx("tick");
  }
  private refuser(t: string): void { this.note = t; this.c.sons.fx("refus"); this.c.maj(); }
  async lacher(): Promise<void> {
    if (this.pris) return; const { c, o, e, q, k } = this; if (!this.bon) {
      if (this.n) return this.refuser(k > .97 ? "Le triangle n'a pas rétréci. Avec un rapport **1/2**, il doit être deux fois **plus près** de Zoom." : `Ici, tout est multiplié par **${this.texte.slice(2)}**. Il faut la **moitié**.`);
      if ((e.x - o.x) * (q.x - o.x) + (e.y - o.y) * (q.y - o.y) < 0) return this.refuser("Tu es passé **derrière Zoom**. L'arrivée reste du même côté que le départ."); if (!this.aligne) return this.refuser("Ta boule n'est pas **alignée** avec Zoom et le rond orange."); return this.refuser(k > 2.6 ? "Trop loin. Compte la distance **depuis Zoom**, pas depuis le rond." : `Bien aligné. Mais la distance à Zoom est **${this.texte}**, il faut **× 2**.`);
    }
    this.pris = true; c.sons.fx("juste"); c.monde.crier(this.n ? p((this.tri[1]!.x + this.tri[2]!.x + q.x) / 3 + (this.tri[0]!.x - o.x) * .35, (this.tri[1]!.y + this.tri[2]!.y + q.y) / 3 + (this.tri[0]!.y - o.y) * .35) : q, this.n ? "Moitié !" : "Deux fois !", VERT); c.monde.poignee("boule", null); c.maj();
    if (this.n) { await c.dire("Tout est multiplié ensemble", "Distances au centre et longueurs : tout est multiplié par le **rapport**. Plus grand que 1, ça **s'éloigne et grandit**. Plus petit que 1, ça **se rapproche et rétrécit**. C'est une **homothétie**."); if (c.vivante(this)) c.finie(this); return; }
    await c.monde.anim(1.2, (z) => { if (c.vivante(this)) { this.vu = z; c.dessiner(); } }); if (!c.vivante(this)) return; await c.dire("Rapport 2 : deux fois plus loin", "Zoom est le **centre**. De Zoom au rond, il y a **1 écart**. L'arrivée est sur la même ligne, à **2 écarts de Zoom**. On compte toujours depuis le centre."); if (!c.vivante(this)) return;
    this.n = 1; this.q = this.tri[0]!; const z = this.q; this.geste = p(z.x + (o.x - z.x) * .3, z.y + (o.y - z.y) * .3); this.pris = false; c.maj();
  }
  consigne(): string { return this.n ? "Maintenant, tout un **triangle**, avec un rapport **1/2**. Tire la boule vers Zoom et regarde les deux nombres." : "Rapport **2** : l'arrivée est **alignée** avec Zoom et le rond, et **2 fois plus loin** de Zoom. Place la boule."; }
  mesures(): HTMLElement { const un = (nom: string, oui: boolean): HTMLElement => h(`span.temoin${oui ? ".oui" : ""}`, {}, oui ? icone("valider") : h("i"), nom); return h("div.temoins.deux", {}, ...(this.n ? [un(`Distances ${this.texte}`, this.bon), un(`Longueurs ${this.texte}`, this.bon)] : [un("Aligné", this.aligne), un(`Distance ${this.texte}`, Math.abs(this.k - 2) < .01)])); }
  dessiner(): void {
    const { c, o, e, q, k } = this, m = c.monde; m.cercle(o, .34, "#e0408a", .07); if (this.n) {
      const im = this.tri.map((z) => p(o.x + (z.x - o.x) * k, o.y + (z.y - o.y) * k)), tour = (l: P[], x: string, w: number): void => l.forEach((z, i) => m.trace(z, l[(i + 1) % 3]!, x, w)); this.tri.forEach((z, i) => m.tirets(o, k > 1 ? im[i]! : z, "#8a92a3")); tour(this.tri, ORANGE, .06); tour(im, this.bon ? VERT : BLEU, .1); if (this.bon) for (const [i, z] of im.entries()) m.cercle(z, .07, VERT, i ? .1 : .14);
    } else {
      const x = this.vu; if (this.aligne) { m.trace(o, q, "#8a92a3", .045); } else { m.trace(o, e, ORANGE, .05); m.tirets(o, q, BLEU); } m.cercle(e, .22, ORANGE, .08);
      if (x) { const un = (a: P, b: P, z: number, t: string): void => { if (z <= 0) return; m.trace(a, p(a.x + (b.x - a.x) * z, a.y + (b.y - a.y) * z), VERT, .11); if (z >= 1) { c.code(a, b, VERT); m.etiquette(t, p((a.x + b.x) / 2, (a.y + b.y) / 2), VERT, .5, .46); } }; un(o, e, Math.min(1, x * 2), "1"); un(e, q, Math.min(1, x * 2 - 1), "2"); m.cercle(q, .22, VERT, .1); }
    }
    if (!this.pris) m.poignee("boule", q, "boule", BLEU);
  }
}

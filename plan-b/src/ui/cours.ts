/** Trois leçons à manipuler avant les missions : le théorème de Pythagore, puis le côté de l'angle droit (Compa), et la droite y = ax + b (Rayo).
 *  Même modèle que lecons.ts : on tire une boule, on voit les nombres changer, puis on met un mot dessus. */
import { type P, p } from "../moteur/geo.ts";
import { monterPlan } from "../moteur/missions.ts";
import { type Etat, type Robot, type Unite, machines } from "../moteur/regles.ts";
import { surPlaque } from "../moteur/libre.ts";
import { $, fraction, h, icone, riche } from "./dom.ts";
import type { Cadre, Lecon } from "./lecons.ts";
import { type Monde, attendre } from "./monde.ts";
import { COULEURS, VERMILLON } from "./palettes.ts";
import type { Sons } from "./sons.ts";

export type NomCours = "pythagore" | "cote" | "droite";
export const COURS: Record<NomCours, { robot: Robot; revoir: string; nom: string }> = { pythagore: { robot: "compa", revoir: "Revoir la leçon des carrés", nom: "La leçon de Compa" }, cote: { robot: "compa", revoir: "Revoir la leçon du carré qui manque", nom: "Le carré qui manque" }, droite: { robot: "rayo", revoir: "Revoir la leçon de la droite", nom: "La leçon de Rayo" } };
export const coursDe = (tuto?: string): NomCours | null => (tuto === "onde" ? "pythagore" : tuto === "cote" ? "cote" : tuto === "rayon" ? "droite" : null);
type Hote = Omit<Cadre, "d" | "loin" | "code"> & { /** Le robot ou la machine de la leçon, dans la scène. */ qui(genre: "robot" | "machine"): number };
interface Etude extends Lecon { etat(): Etat; /** La boule suit le doigt : prise au début du geste. */ prendre?(q: P): void }

const VERT = "#0b8f63", ORANGE = "#ff9d00", BLEU = "#185cff", VIOLET = "#7e4cff", ENCRE = "#12151f", GRIS = "#8a92a3";
const d = (a: P, b: P): number => Math.hypot(a.x - b.x, a.y - b.y), entre = (a: P, b: P, t: number): P => p(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t), nb = (n: number): string => String(n).replace("-", "−");
const VIDE = Array.from({ length: 7 }, () => ".......");

/** 1. Verser les deux petits carrés dans le grand : 9 + 16 = 25, pile. 2. Déplacer la machine pour obtenir un grand carré de 13 cases : son côté mesure √13. */
class Pythagore implements Etude {
  nom = "pythagore"; seule = false; q: P; geste: P | null; note = ""; memoire: P[] = []; private c: Hote; private n = 0; private pris = false; private leg: [number, number] = [4, 3];
  private readonly u = .6; private readonly A = p(1.2, -.9); /** Où en sont les cases qui volent, de 0 à 1. */ private vol = 0; private fini = false; private onde = false;
  constructor(c: Hote) { this.c = c; this.q = this.centre(0); this.geste = this.grand; }
  etat(): Etat {
    const e = monterPlan({ r: 3, plan: ["......e", ...VIDE.slice(2), "1......"], att: [null], objectif: { sorte: "tenir", tours: 9 }, reseau: 1, calme: true }, ["compa"]); e.lisse = { forme: "carre", rayon: 3.3 };
    for (const u of e.unites) { const z = u.genre === "robot" ? this.A : this.B; u.x = z.x; u.y = z.y; } return e;
  }
  private get B(): P { return p(this.A.x - this.leg[0] * this.u, this.A.y + this.leg[1] * this.u); }
  private get C(): P { return p(this.B.x, this.A.y); }
  /** Le petit carré n° i : 0 sur le côté vertical, 1 sur l'horizontal. */
  private centre(i: number): P { const { C, u, leg: [a, b] } = this; return i ? p(C.x + a * u / 2, C.y - a * u / 2) : p(C.x - b * u / 2, C.y + b * u / 2); }
  private get grand(): P { const { A, B, u, leg: [a, b] } = this; return p((A.x + B.x + b * u) / 2, (A.y + B.y + a * u) / 2); }
  private get somme(): number { return this.leg[0] ** 2 + this.leg[1] ** 2; }
  private dedans(q: P): boolean { return d(q, this.grand) < 2.5 * this.u + .1; }
  tirer(q: P): void {
    if (this.pris) return; this.note = ""; this.geste = null; if (this.n < 2) { if (!this.c.dans(q)) return; const avant = this.dedans(this.q); this.q = q; if (this.dedans(q) && !avant) this.c.sons.fx("tick"); return; }
    const a = Math.max(1, Math.min(4, Math.round((this.A.x - q.x) / this.u))), b = Math.max(1, Math.min(3, Math.round((q.y - this.A.y) / this.u))); if (a !== this.leg[0] || b !== this.leg[1]) { this.leg = [a, b]; this.c.sons.fx("tick"); this.placer(); } this.q = this.B;
  }
  private placer(): void { this.c.monde.poser(this.c.qui("machine"), this.B); }
  private refuser(t: string): void { this.note = t; this.c.sons.fx("refus"); this.c.maj(); }
  async lacher(): Promise<void> {
    const { c } = this, m = c.monde; if (this.pris) return;
    if (this.n < 2) {
      if (!this.dedans(this.q)) { this.q = this.centre(this.n); return this.refuser("Raté, il est revenu à sa place. Lâche-le **dans le grand carré** bleu."); }
      this.pris = true; m.poignee("boule", null); c.maj(); c.sons.fx("pli"); await m.anim(1.3, (t) => { if (c.vivante(this)) { this.vol = t; c.dessiner(); } }); if (!c.vivante(this)) return; this.n++; this.vol = 0; c.sons.fx("juste");
      if (this.n < 2) { m.crier(this.grand, "9 cases !", ORANGE); this.q = this.centre(1); this.pris = false; c.maj(); return; }
      m.crier(this.grand, "Plein, pile !", VERT); c.maj(); await attendre(700); if (!c.vivante(this)) return;
      await c.dire("Les deux petits remplissent le grand", "9 + 16 = **25** cases : pas une de trop. Et 25\u00a0=\u00a05\u00a0×\u00a05, donc le grand côté mesure **5**. Ça marche avec tous les **triangles rectangles** : c'est le **théorème de Pythagore**."); if (!c.vivante(this)) return;
      this.q = this.B; this.geste = p(this.B.x + this.u, this.B.y); this.pris = false; c.maj(); return;
    }
    const s = this.somme; if (s !== 13) return this.refuser(`${this.leg[1]}² + ${this.leg[0]}² = **${s}** : ton grand carré a ${s} cases. Il en faut **13**.`);
    this.pris = true; this.fini = true; c.sons.fx("juste"); m.poignee("boule", null); m.crier(this.grand, "13 cases !", VERT); c.maj();
    await c.dire("Et son côté ?", "Aucun nombre entier fois lui-même ne donne 13. Son côté s'appelle donc **√13**, « racine de 13 » : environ 3,6. Ce grand côté, en face de l'angle droit, c'est l'**hypoténuse**. C'est aussi la **distance** entre Compa et la machine !"); if (!c.vivante(this)) return;
    c.maj(); m.jouer(m.acteur(c.qui("robot")), "action"); c.sons.fx("onde"); await m.onde(this.A, 13 * this.u ** 2, COULEURS.compa); if (!c.vivante(this)) return; this.onde = true; c.sons.fx("boum"); await m.mourir(c.qui("machine")); if (!c.vivante(this)) return;
    await c.dire("L'onde de √13 l'a touchée", "La méthode : compte les cases des **deux petits côtés**, mets chaque nombre **au carré**, et additionne. Écris le total **sous la racine**. À toi !"); if (c.vivante(this)) c.finie(this);
  }
  consigne(): string { return ["Le **grand carré** est vide. Combien de cases contient-il ? Verse dedans le carré **orange**.", "**9** cases, et il reste de la place. Verse aussi le carré **violet**.", "Maintenant, déplace la **machine**. Trouve un grand carré de **13 cases**."][this.n]!; }
  mesures(): HTMLElement {
    const [a, b] = this.leg, t = this.n > 1, k = (c: string, x: string, on = true): HTMLElement => h(`span.carre-n.${c}${on ? "" : ".vide"}`, {}, x);
    return h("div.somme", {}, k("o", t ? `${b}² = ${b * b}` : "9"), h("i", {}, "+"), k("v", t ? `${a}² = ${a * a}` : "16"), h("i", {}, "="), k(this.fini ? "ok" : "b", t ? String(this.somme) : "?"));
  }
  /** Une case carrée, tournée de l'angle « w ». */
  private tuile(q: P, w: number, c: string, op: number): void { const k = this.u * .43, x = Math.cos(w) * k, y = Math.sin(w) * k; this.c.monde.trace(p(q.x - x, q.y - y), p(q.x + x, q.y + y), c, this.u * .86, op); }
  dessiner(): void {
    const { A, B, C, u, c, n } = this, m = c.monde, [a, b] = this.leg, W = Math.atan2(B.y - A.y, B.x - A.x), L = Math.hypot(a, b), i1 = p(Math.cos(W), Math.sin(W)), i2 = p(b / L, a / L);
    const tour = (l: P[], x: string, w = .07): void => l.forEach((z, i) => m.trace(z, l[(i + 1) % l.length]!, x, w)), carre = (z: P, k: number): P[] => [p(z.x - k, z.y - k), p(z.x + k, z.y - k), p(z.x + k, z.y + k), p(z.x - k, z.y + k)];
    const cote = [b, a], tons = [ORANGE, VIOLET], place = (i: number): P => { const r = Math.floor(i / 5), s = i % 5; return p(A.x + (i1.x * (s + .5) + i2.x * (r + .5)) * u, A.y + (i1.y * (s + .5) + i2.y * (r + .5)) * u); };
    for (const j of [0, 1]) {
      const N = cote[j]!, z = this.centre(j), g = N * u / 2, dep = j === n && !this.pris && n < 2 ? p(this.q.x - z.x, this.q.y - z.y) : p(0, 0), parti = n < 2 && j < n || n === 2 && this.pris && !this.fini, base = j === n && this.pris && n < 2 ? p(this.q.x - z.x, this.q.y - z.y) : dep;
      tour(carre(z, g), tons[j]!, .06); for (let i = 0; i < N * N; i++) { const q0 = p(z.x - g + (i % N + .5) * u + base.x, z.y + g - (Math.floor(i / N) + .5) * u + base.y), but = place(j ? 9 + i : i), vole = j === n && this.pris && n < 2; if (parti) this.tuile(but, W, tons[j]!, .85); else if (vole) { const r = N * N, t = Math.max(0, Math.min(1, (this.vol * 1.6 - i / r * .6))), e = t * t * (3 - 2 * t); this.tuile(entre(q0, but, e), W * e, tons[j]!, .85); } else this.tuile(q0, 0, tons[j]!, .8); }
      m.etiquette(n > 1 && !(this.pris && !this.fini) ? String(N * N) : String(N), parti || n < 2 ? j ? p((A.x + C.x) / 2, C.y + .02) : p(C.x, (B.y + C.y) / 2) : z, n < 2 ? ENCRE : tons[j]!, .3, .46);
    }
    const v = (z: P): P => p(z.x + i2.x * L * u, z.y + i2.y * L * u); tour([A, B, v(B), v(A)], this.fini ? VERT : BLEU, .1); tour([A, B, C], ENCRE, .07); const e = .2; m.trace(p(C.x + e, C.y), p(C.x + e, C.y + e), ENCRE, .05); m.trace(p(C.x, C.y + e), p(C.x + e, C.y + e), ENCRE, .05);
    if (n > 1 && !(this.pris && !this.fini)) m.etiquette(this.fini ? "√13" : String(this.somme), this.fini ? entre(A, B, .5) : this.grand, this.fini ? VERT : BLEU, .3, .6);
    if (this.onde) m.cercle(A, Math.sqrt(13) * u, COULEURS.compa, .08);
    if (!this.pris) m.poignee("boule", this.q, "boule", BLEU);
  }
}

/** La même figure, à l'envers : le grand carré est plein, on lui retire le petit. Ce qui reste est le carré du côté qu'on cherche. */
class Cote implements Etude {
  nom = "cote"; seule = false; q: P; geste: P | null; note = ""; memoire: P[] = []; private c: Hote; private pris = false; /** La figure : 0 pour 5 et 3, 1 pour 3 et 2. */ private f = 0; /** Combien de paquets de cases sont déjà rangés. */ private fait = 0; private vol = 0; private fini = false;
  constructor(c: Hote) { this.c = c; this.q = this.grand; this.geste = this.place(0); }
  private get g(): { c: number; a: number; b: number; u: number; C: P } { return this.f ? { c: 3, a: 2, b: Math.sqrt(5), u: .97, C: p(-1, -1.12) } : { c: 5, a: 3, b: 4, u: .6, C: p(-.9, -1.2) }; }
  private get A(): P { const { C, a, u } = this.g; return p(C.x + a * u, C.y); }
  private get B(): P { const { C, b, u } = this.g; return p(C.x, C.y + b * u); }
  private get grand(): P { const { a, b, u } = this.g, { A, B } = this; return p((A.x + B.x + b * u) / 2, (A.y + B.y + a * u) / 2); }
  /** Le centre du carré à remplir : 0 sous le côté connu, 1 contre le côté cherché. */
  private place(i: number): P { const { C, a, b, u } = this.g; return i ? p(C.x - b * u / 2, C.y + b * u / 2) : p(C.x + a * u / 2, C.y - a * u / 2); }
  etat(): Etat {
    const e = monterPlan({ r: 3, plan: ["......e", ...VIDE.slice(2), "1......"], att: [null], objectif: { sorte: "tenir", tours: 9 }, reseau: 1, calme: true }, ["compa"]); e.lisse = { forme: "carre", rayon: 3.3 };
    for (const u of e.unites) { const z = u.genre === "robot" ? this.A : this.B; u.x = z.x; u.y = z.y; } return e;
  }
  private dedans(q: P): boolean { const { a, b, u } = this.g; return d(q, this.place(this.fait)) < (this.fait ? b : a) * u / 2 + .45; }
  tirer(q: P): void { if (this.pris || !this.c.dans(q)) return; this.note = ""; this.geste = null; const avant = this.dedans(this.q); this.q = q; if (this.dedans(q) && !avant) this.c.sons.fx("tick"); }
  private async voler(): Promise<boolean> { const { c } = this; c.monde.poignee("boule", null); c.maj(); c.sons.fx("pli"); await c.monde.anim(1.2, (t) => { if (c.vivante(this)) { this.vol = t; c.dessiner(); } }); if (!c.vivante(this)) return false; this.fait++; this.vol = 0; c.sons.fx("juste"); return true; }
  async lacher(): Promise<void> {
    const { c } = this, m = c.monde; if (this.pris) return; if (!this.dedans(this.q)) { this.q = this.grand; this.note = `Raté, elles sont revenues. Lâche-les dans le carré **${this.fait ? "violet" : "orange"}**.`; c.sons.fx("refus"); c.maj(); return; }
    this.pris = true; if (!await this.voler()) return; const { a, c: L } = this.g;
    if (this.fait < 2) { m.crier(this.place(0), `${a * a} cases !`, ORANGE); this.q = this.grand; if (!this.f) { this.pris = false; c.maj(); return; } c.maj(); await attendre(700); if (!c.vivante(this)) return; this.q = this.place(1); if (!await this.voler()) return; }
    m.crier(this.place(1), `${L * L - a * a} cases !`, VIOLET); c.maj(); await attendre(800); if (!c.vivante(this)) return;
    if (!this.f) {
      await c.dire("Il restait 16 cases", "25 − 9 = **16**, et 16 = 4 × 4 : ce côté mesure **√16**, donc 4. Les deux petits côtés s'appellent les **côtés de l'angle droit**. Pour en trouver un, on **soustrait**."); if (!c.vivante(this)) return;
      this.f = 1; this.fait = 0; this.q = this.grand; this.geste = this.place(0); m.poser(c.qui("robot"), this.A); m.poser(c.qui("machine"), this.B); this.pris = false; c.maj(); return;
    }
    await c.dire("Il restait 5 cases", "9 − 4 = **5**. Aucun nombre entier fois lui-même ne donne 5 : ce côté mesure **√5**, environ 2,2. Il est plus court que l'hypoténuse, qui mesure 3. C'est **toujours** le cas !"); if (!c.vivante(this)) return;
    this.fini = true; c.maj(); m.cable(this.g.C, p(this.B.x, 4.25)); m.jouer(m.acteur(c.qui("robot")), "action"); await attendre(350); await m.larguer(this.B, false); if (!c.vivante(this)) return; c.sons.fx("boum"); await m.mourir(c.qui("machine")); if (!c.vivante(this)) return;
    await c.dire("Lâchée à √5, elle tombe pile", "La méthode : repère l'**hypoténuse**, en face de l'angle droit. Prends son carré, **enlève** le carré du côté connu, et écris le résultat **sous la racine**. À toi !"); if (c.vivante(this)) c.finie(this);
  }
  consigne(): string { return this.f ? "Autre triangle : l'hypoténuse mesure **3**, le côté du bas mesure **2**. Remplis le carré **orange**, et regarde ce qui reste." : this.fait ? "**9** cases sont parties. Mets celles qui restent dans le carré **violet**." : "Cette fois, on connaît l'**hypoténuse**, 5 : son carré est plein. Fais-en glisser des cases dans le carré **orange**."; }
  mesures(): HTMLElement { const { c, a } = this.g, k = (t: string, x: string): HTMLElement => h(`span.carre-n.${t}`, {}, x); return h("div.somme", {}, k("b", this.f ? `${c}² = ${c * c}` : String(c * c)), h("i", {}, "−"), k("o", this.f ? `${a}² = ${a * a}` : this.fait ? String(a * a) : "?"), h("i", {}, "="), k(this.fait > 1 ? "v" : "v.vide", this.fait > 1 ? String(c * c - a * a) : "?")); }
  private tuile(q: P, w: number, c: string, op: number): void { const u = this.g.u, k = u * .43, x = Math.cos(w) * k, y = Math.sin(w) * k; this.c.monde.trace(p(q.x - x, q.y - y), p(q.x + x, q.y + y), c, u * .86, op); }
  dessiner(): void {
    const { A, B, c } = this, m = c.monde, { c: N, a, b, u, C } = this.g, W = Math.atan2(B.y - A.y, B.x - A.x), i1 = p(Math.cos(W), Math.sin(W)), i2 = p(b / N, a / N), tons = [ORANGE, VIOLET], cotes = [a, b];
    const tour = (l: P[], x: string, w = .07): void => l.forEach((z, i) => m.trace(z, l[(i + 1) % l.length]!, x, w)), carre = (z: P, k: number): P[] => [p(z.x - k, z.y - k), p(z.x + k, z.y - k), p(z.x + k, z.y + k), p(z.x - k, z.y + k)];
    for (const j of [0, 1]) tour(carre(this.place(j), cotes[j]! * u / 2), tons[j]!, .06);
    const reste = N * N - a * a; for (let i = 0; i < N * N; i++) {
      const j = i < reste ? 1 : 0, n = j ? i : i - reste, r = Math.floor(i / N), s = i % N, q0 = p(A.x + (i1.x * (s + .5) + i2.x * (r + .5)) * u, A.y + (i1.y * (s + .5) + i2.y * (r + .5)) * u), z = this.place(j), k = cotes[j]!, entier = Number.isInteger(k), but = entier ? p(z.x - k * u / 2 + (n % k + .5) * u, z.y + k * u / 2 - (Math.floor(n / k) + .5) * u) : z;
      if (j < this.fait) { if (entier) this.tuile(but, 0, tons[j]!, .85); continue; } if (j > this.fait) { this.tuile(q0, W, BLEU, .55); continue; }
      const G = this.grand, glisse = !(this.f && this.fait) ? p(this.q.x - G.x, this.q.y - G.y) : p(0, 0), loin = Math.hypot(glisse.x, glisse.y) > .15 || this.pris, de = p(q0.x + glisse.x, q0.y + glisse.y); if (!this.pris) { this.tuile(de, W, loin ? tons[j]! : BLEU, loin ? .8 : .55); continue; }
      const t = Math.max(0, Math.min(1, this.vol * 1.6 - n / (j ? reste : a * a) * .6)), e = t * t * (3 - 2 * t); this.tuile(entre(de, but, e), W * (1 - e), tons[j]!, .85);
    }
    if (this.fait > 1 && this.f) { const z = this.place(1), k = b * u / 2 - .03; m.trace(p(z.x - k, z.y), p(z.x + k, z.y), VIOLET, 2 * k, .8); }
    const v = (z: P): P => p(z.x + i2.x * N * u, z.y + i2.y * N * u), e = .2; tour([A, B, v(B), v(A)], BLEU, .1); tour([A, B, C], ENCRE, .07); m.trace(p(C.x + e, C.y), p(C.x + e, C.y + e), ENCRE, .05); m.trace(p(C.x, C.y + e), p(C.x + e, C.y + e), ENCRE, .05);
    m.etiquette(String(N), entre(A, B, .5), BLEU, .3, .5); m.etiquette(String(a), p((A.x + C.x) / 2, C.y), ENCRE, .3, .46); m.etiquette(this.fait > 1 ? this.f ? "√5" : "4" : "?", p(C.x, (B.y + C.y) / 2), this.fait > 1 ? VERT : VIOLET, .3, .5);
    if (!this.pris) m.poignee("boule", this.q, "boule", BLEU);
  }
}

/** Comme dans la leçon de 3e : b sur l'axe vertical, puis on avance de 1 vers la droite, et on monte ou on descend de a. */
class Droite implements Etude {
  nom = "droite"; seule = true; q: P; geste: P | null = p(0, 1); note = ""; memoire: P[] = []; private c: Hote; private a = 1; private b = 0; private n = 0; private pris = false; private main: "a" | "b" | null = null;
  private readonly R = p(-1, -3); private readonly M = p(2, 3); private readonly buts = [p(1, 3), p(2, 3), p(2, -3)];
  constructor(c: Hote) { this.c = c; this.q = this.boule("b"); }
  etat(): Etat { return monterPlan({ r: 3, plan: [".....e.", ...VIDE.slice(0, 5), "..1...."], att: [null], objectif: { sorte: "tenir", tours: 9 }, reseau: 1, calme: true }, ["rayo"]); }
  private boule(k: "a" | "b"): P { return k === "a" ? p(1, this.a + this.b) : p(0, this.b); }
  private passe(z: P): number { return this.a * z.x + this.b - z.y; }
  prendre(q: P): void { this.main = !this.n ? "b" : this.n < 3 ? "a" : d(q, this.boule("a")) < d(q, this.boule("b")) ? "a" : "b"; }
  tirer(q: P): void {
    if (this.pris || !this.main) return; this.note = ""; this.geste = null; const v = Math.max(-3, Math.min(3, Math.round(q.y))), x = this.a, y = this.b; if (this.main === "a") this.a = v - this.b; else { this.b = v; this.a = Math.max(-3 - v, Math.min(3 - v, this.a)); } if (this.a !== x || this.b !== y) this.c.sons.fx("tick"); this.q = this.boule(this.main);
  }
  private refuser(t: string): void { this.note = t; this.c.sons.fx("refus"); this.c.maj(); }
  async lacher(): Promise<void> {
    const { c, n } = this, m = c.monde; if (this.pris || !this.main) return; this.main = null;
    if (n < 3) { const z = this.buts[n]!, e = this.passe(z); if (e) return this.refuser(`Ta droite passe **${e > 0 ? "au-dessus" : "en dessous"}** du rond. ${n ? e > 0 ? "Fais-la moins monter." : "Fais-la monter davantage." : e > 0 ? "Descends-la." : "Remonte-la."}`); this.pris = true; m.crier(z, "Dedans !", VERT); }
    else { if (this.b !== -1) return this.refuser("Commence par la **boule verte** : pose-la là où le pointillé coupe l'**axe vertical**."); if (this.a !== 2) return this.refuser("La boule verte est bien placée. Pose la **boule bleue** sur le pointillé : elle est déjà avancée de 1."); this.pris = true; }
    c.sons.fx("juste"); m.poignee("boule", null); m.poignee("boule2", null); c.maj();
    if (n === 0) await c.dire("b, c'est la hauteur sur l'axe", "La droite coupe l'axe vertical à la hauteur **2** : b = **2**. Ce nombre s'appelle l'**ordonnée à l'origine**.");
    if (n === 1) await c.dire("a, c'est la montée quand on avance de 1", "Pars de l'axe vertical. **Avance de 1** vers la droite : tu **montes de 2**, donc a = **2**. Ce nombre s'appelle le **coefficient directeur**.");
    if (n === 2) await c.dire("Si on descend, a est négatif", "**Avance de 1** vers la droite : tu **descends de 2**, donc a = **−2**.");
    if (n === 3) {
      m.jouer(m.acteur(c.qui("robot")), "action"); c.sons.fx("rayon"); await m.rayonner(this.a, this.b, COULEURS.rayo); if (!c.vivante(this)) return; c.sons.fx("boum"); await m.mourir(c.qui("machine")); if (!c.vivante(this)) return;
      await c.dire("Toujours dans cet ordre", "**b** : je lis la hauteur sur l'axe vertical, **−1**. **a** : de là, j'avance de 1 et je monte de **2**. La droite est **y\u00a0=\u00a02x\u00a0−\u00a01**. À toi !"); if (c.vivante(this)) c.finie(this); return;
    }
    if (!c.vivante(this)) return; this.n++; this.seule = this.n < 3; if (this.n < 3) { this.b = this.n === 1 ? -1 : 1; this.a = this.n === 1 ? 0 : 1; this.q = this.boule("a"); if (this.n === 1) this.geste = p(1, .2); } else { this.b = 1; this.a = 0; this.q = this.boule("b"); } this.pris = false; c.maj();
  }
  consigne(): string { return ["Fais glisser la **boule verte** le long de l'**axe vertical**. La droite doit passer par le rond orange.", "Cette fois, tire la **boule bleue** : la droite se penche. Vise le rond orange.", "Et pour passer par ce rond-là ? Regarde **a** pendant que tu tires.", "Le rayon doit suivre le **pointillé**. Place d'abord la boule verte, puis la boule bleue."][this.n]!; }
  mesures(): HTMLElement { const k = (v: number, on: boolean, c: string): HTMLElement => h(`output.champ.${c}${on ? "" : ".dort"}`, {}, nb(v)); return h("div.saisie.droite.montre-ab", {}, h("i", {}, "y"), "=", k(this.a, this.n > 0, "ca"), h("i", {}, "x"), "+", k(this.b, !this.n || this.n > 2, "cb")); }
  /** Avancer de 1, puis monter ou descendre. */
  private escalier(vif: boolean): void { const m = this.c.monde, { a, b } = this, k = p(1, b); m.tirets(p(0, b), k, GRIS); if (a) m.trace(k, p(1, a + b), a > 0 ? "#2aa5ff" : VERMILLON, .12); if (vif) { m.etiquette("avance de 1", p(.5, b - (a >= 0 ? .42 : -.42)), GRIS, .3, .38); if (a) m.etiquette(`${a > 0 ? "monte" : "descend"} de ${nb(Math.abs(a))}`, p(1.95, b + a / 2 - (a > 0 ? .25 : -.25)), a > 0 ? BLEU : VERMILLON, .3, .38); } }
  dessiner(): void {
    const { c, n, a, b } = this, m = c.monde, l = m.bornes(a, b), z = this.buts[n]; if (n === 3) { if (!this.pris) { const g = m.bornes(2, -1); if (g) m.tirets(g[0], g[1], GRIS); } for (const k of [this.R, this.M]) m.cercle(k, .42, this.passe(k) ? ORANGE : VERT, .08); }
    if (l) m.trace(l[0], l[1], this.pris ? VERT : COULEURS.rayo, .1); if (z) { m.cercle(z, .26, this.pris ? VERT : ORANGE, .1); m.cercle(z, .07, this.pris ? VERT : ORANGE, .14); }
    if (n) this.escalier(this.pris); m.cercle(p(0, b), .16, VERT, .1); if (this.pris && (!n || n === 3)) m.etiquette(`b = ${nb(b)}`, p(-.75, b + .1), VERT, .3, .42);
    m.poignee("boule", this.pris || !n ? null : this.boule("a"), "boule", BLEU); m.poignee("boule2", this.pris || n % 3 ? null : this.boule("b"), "boule", VERT);
  }
}

export class Cours {
  ouvert = false; occupe = false; private e: Etat | null = null; private l: Etude | null = null; private nom: NomCours = "pythagore"; private ciel = ""; private message: { titre: string; t: string } | null = null; private continuer: (() => void) | null = null; private finir: (fini: boolean) => void = () => {}; private tire = false; private doigt: HTMLElement | null = null;
  private monde: Monde; private sons: Sons; private portrait: (r: string) => HTMLElement;
  constructor(monde: Monde, sons: Sons, portrait: (r: string) => HTMLElement) {
    this.monde = monde; this.sons = sons; this.portrait = portrait; const c = $("#toile"), ou = (v: PointerEvent): P | null => monde.sousDoigt(v.clientX, v.clientY);
    c.addEventListener("pointerdown", (v) => { const q = this.actif() ? ou(v) : null; if (!q) return; this.tire = true; c.setPointerCapture(v.pointerId); this.l!.prendre?.(q); this.suivre(q); });
    c.addEventListener("pointermove", (v) => { if (!this.ouvert) return; c.style.cursor = this.actif() ? "grab" : ""; const q = this.tire ? ou(v) : null; if (q) this.suivre(q); });
    const lacher = (): void => { if (this.ouvert && this.tire) { this.tire = false; void this.l!.lacher(); } }; c.addEventListener("pointerup", lacher); c.addEventListener("pointercancel", lacher);
    $("#fin-tour").addEventListener("click", () => { if (this.ouvert && this.continuer) { const f = this.continuer; this.continuer = null; f(); } });
  }
  private actif(): boolean { return this.ouvert && !this.occupe && !this.continuer && !document.querySelector("dialog[open]") && $("#dialogue").hidden === true; }
  private suivre(q: P): void { this.l!.tirer(q); this.dessiner(); this.panneau(); this.montrer(); }
  /** Rend vrai si la leçon a été suivie jusqu'au bout. */
  async jouer(nom: NomCours, ciel: string): Promise<boolean> {
    this.nom = nom; this.ciel = ciel; this.ouvert = true; this.occupe = true; $("#jeu").hidden = false; $("#jeu").classList.add("calme"); $("#equipe").replaceChildren(); $("#jauges").replaceChildren(); for (const i of ["#tuto", "#coord", "#plan-c", "#annuler", "#b-indice"]) $(i).hidden = true; $("#m-nom").textContent = COURS[nom].nom; $("#m-but").textContent = "Essaie ici, puis ce sera à toi."; $("#panneau").classList.remove("vise", "outille"); this.monde.menu("plan"); this.monde.vitesse = 1.15; this.monde.aplomb = true;
    const fin = new Promise<boolean>((ok) => { this.finir = ok; }); this.monter(); return fin;
  }
  private monter(): void {
    const { monde, sons } = this; this.message = null; this.continuer = null; this.tire = false; const hote: Hote = { monde, sons, qui: (g) => this.e!.unites.find((u) => u.genre === g)!.id, dans: (q) => { const f = this.e?.lisse; return f ? surPlaque(f.forme, f.rayon, q, .1) : Math.abs(q.x) <= 3.4 && Math.abs(q.y) <= 3.4; }, maj: () => this.maj(), dessiner: () => this.dessiner(), vivante: (l) => this.ouvert && this.l === l,
      dire: async (titre, t) => { const l = this.l; this.message = { titre, t }; await new Promise<void>((ok) => { this.continuer = ok; this.maj(); }); if (this.l === l) this.message = null; }, finie: () => this.fermer(true) };
    this.l = this.nom === "pythagore" ? new Pythagore(hote) : this.nom === "cote" ? new Cote(hote) : new Droite(hote); this.e = this.l.etat(); monde.installer(this.e, this.ciel); this.maj(); monde.cadrer(true); this.sons.fx("tour"); const l = this.l; void monde.apparaitre().then(() => { if (this.l === l && this.ouvert) { this.occupe = false; this.maj(); } });
  }
  /** Les modèles dont la leçon a besoin. */
  modeles(nom: NomCours): string[] { return [COURS[nom].robot, "rampant"]; }
  private fermer(fini: boolean): void { this.ouvert = false; this.occupe = false; this.tire = false; this.l = null; this.continuer = null; this.message = null; this.doigt?.remove(); this.doigt = null; for (const k of ["boule", "boule2"]) this.monde.poignee(k, null); this.monde.nettoyerTraces(); this.monde.aplomb = false; $("#panneau").classList.remove("parle"); this.finir(fini); }
  quitter(): void { $("#jeu").hidden = true; this.fermer(false); }
  recommencer(): void { this.occupe = true; this.monter(); }
  placer(): void { if (!this.ouvert) return; const q = $("#panneau").getBoundingClientRect(), haut = $("#hud").getBoundingClientRect().bottom, cote = q.left > innerWidth * .3; this.monde.placer(cote ? { h: haut, d: innerWidth - q.left, b: 6, g: 0 } : { h: haut, d: 0, b: innerHeight - q.top, g: 0 }); }
  private maj(): void { if (!this.ouvert) return; this.dessiner(); this.panneau(); this.montrer(); }
  private dessiner(): void { if (!this.l || !this.e) return; const m = this.monde; m.nettoyerTraces(); for (const u of machines(this.e) as Unite[]) { const a = m.acteur(u.id); if (a) a.g.visible = !this.l.seule; } this.l.dessiner(); }
  private panneau(): void {
    const l = this.l; if (!l) return; const g = this.message, r = COURS[this.nom].robot, f = $<HTMLButtonElement>("#fin-tour"); $("#panneau").classList.toggle("parle", !!g);
    $("#action").replaceChildren(...(g ? [h("div.bulle.juste", {}, this.portrait(r), h("div", {}, h("h3", {}, g.titre), h("p", {}, ...riche(g.t))))] : [h("div.guide", {}, this.portrait(r), h("p", {}, ...riche(l.note || l.consigne()))), l.mesures()]));
    $("#panneau footer").hidden = !this.continuer; f.hidden = !this.continuer; f.disabled = false; f.className = "suite"; f.replaceChildren("Compris", icone("suite")); this.placer();
  }
  /** La main montre le premier geste. */
  private montrer(): void {
    this.doigt?.remove(); this.doigt = null; const l = this.l, a = l?.geste; if (!l || !a || this.tire || !this.actif()) return; const e = this.doigt = h("div.main-guide", {}, icone("main")), de = l.q, t0 = performance.now(); $("#reperes").append(e);
    this.monde.suivre(e, () => { const t = ((performance.now() - t0) / 2400) % 1, x = t < .2 ? 0 : t < .68 ? (t - .2) / .48 : 1, k = entre(de, a, x * x * (3 - 2 * x)); e.classList.toggle("lache", t > .8); return this.monde.point(k, .02); });
  }
}

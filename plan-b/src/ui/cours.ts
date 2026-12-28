/** Deux leçons à manipuler avant les missions sur quadrillage : le théorème de Pythagore (Compa) et la droite y = ax + b (Rayo).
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

export type NomCours = "pythagore" | "droite";
export const COURS: Record<NomCours, { robot: Robot; revoir: string; nom: string }> = { pythagore: { robot: "compa", revoir: "Revoir la leçon des carrés", nom: "La leçon de Compa" }, droite: { robot: "rayo", revoir: "Revoir la leçon de la droite", nom: "La leçon de Rayo" } };
export const coursDe = (tuto?: string): NomCours | null => (tuto === "onde" ? "pythagore" : tuto === "rayon" ? "droite" : null);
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

/** 1. Pencher la droite : a. 2. La faire glisser le long de l'axe vertical : b. 3. Régler les deux pour passer par Rayo et par la machine. */
class Droite implements Etude {
  nom = "droite"; seule = true; q: P; geste: P | null; note = ""; memoire: P[] = []; private c: Hote; private a = 0; private b = -1; private n = 0; private pris = false; private main: "a" | "b" | null = null; private triangle = false;
  private readonly R = p(-2, -2); private readonly M = p(2, 0); private readonly buts = [p(2, 3), p(2, -3), p(1, 3)];
  constructor(c: Hote) { this.c = c; this.q = this.boule("a"); this.geste = p(1, .2); }
  etat(): Etat { return monterPlan({ r: 3, plan: [...VIDE.slice(0, 3), ".....e.", ".......", ".1.....", "......."], att: [null], objectif: { sorte: "tenir", tours: 9 }, reseau: 1, calme: true }, ["rayo"]); }
  private boule(k: "a" | "b"): P { return k === "a" ? p(1, this.a + this.b) : p(0, this.b); }
  private passe(z: P): number { return this.a * z.x + this.b - z.y; }
  prendre(q: P): void { this.main = this.n === 2 ? "b" : this.n < 2 ? "a" : d(q, this.boule("a")) < d(q, this.boule("b")) ? "a" : "b"; }
  tirer(q: P): void {
    if (this.pris || !this.main) return; this.note = ""; this.geste = null; const v = Math.max(-3, Math.min(3, q.y)), x = this.a, y = this.b; if (this.main === "a") this.a = Math.max(-3, Math.min(3, Math.round((v - this.b) * 2) / 2)); else this.b = Math.max(-3, Math.min(3, Math.round(v))); if (this.a !== x || this.b !== y) this.c.sons.fx("tick"); this.q = this.boule(this.main);
  }
  private refuser(t: string): void { this.note = t; this.c.sons.fx("refus"); this.c.maj(); }
  async lacher(): Promise<void> {
    const { c, n } = this, m = c.monde; if (this.pris || !this.main) return; this.main = null; const dit = (e: number, quoi: string): string => `Ta droite passe **${e > 0 ? "au-dessus" : "en dessous"}** ${quoi}.`;
    if (n < 3) { const z = this.buts[n]!, e = this.passe(z); if (e) return this.refuser(`${dit(e, "du rond")} ${n < 2 ? e > 0 ? "Fais-la moins monter." : "Fais-la monter davantage." : ""}`.trim()); this.pris = true; this.triangle = n < 2; m.crier(z, "Dedans !", VERT); }
    else { const r = this.passe(this.R), k = this.passe(this.M); if (r || k) return this.refuser(!r ? `Elle part bien de Rayo. Mais elle passe **${k > 0 ? "au-dessus" : "en dessous"}** de la machine.` : !k ? "Elle touche la machine. Mais elle ne passe pas par **Rayo** : c'est lui qui tire." : "Il faut passer par **Rayo** et par la **machine**. Règle la pente, puis la hauteur."); this.pris = true; }
    c.sons.fx("juste"); m.poignee("boule", null); m.poignee("boule2", null); c.maj();
    if (n === 0) await c.dire("a dit de combien elle monte", "Quand on **avance de 1**, cette droite **monte de 2** : a = **2**. Ce nombre s'appelle le **coefficient directeur**. Plus il est grand, plus la droite est raide.");
    if (n === 1) await c.dire("Un a négatif descend", "Quand on **avance de 1**, elle **descend de 1** : a = **−1**. On lit toujours une droite **de gauche à droite**.");
    if (n === 2) await c.dire("b dit à quelle hauteur elle passe", "La pente n'a pas changé. La droite coupe l'axe vertical à la hauteur **2** : b = **2**. C'est là que x = 0. Ce nombre s'appelle l'**ordonnée à l'origine**.");
    if (n === 3) {
      this.triangle = true; c.dessiner(); m.jouer(m.acteur(c.qui("robot")), "action"); c.sons.fx("rayon"); await m.rayonner(this.a, this.b, COULEURS.rayo); if (!c.vivante(this)) return; c.sons.fx("boum"); await m.mourir(c.qui("machine")); if (!c.vivante(this)) return;
      await c.dire("Comment trouver a sans essayer", "De Rayo à la machine, on **avance de 4** et on **monte de 2**. a = montée ÷ avancée = 2 ÷ 4 = **1/2**. Pour b, suis la droite jusqu'à l'axe vertical : **−1**. À toi d'écrire a et b !"); if (c.vivante(this)) c.finie(this); return;
    }
    if (!c.vivante(this)) return; this.n++; this.triangle = false; this.seule = this.n < 3; if (this.n === 1) { this.a = 1; this.q = this.boule("a"); } if (this.n === 2) { this.a = 1; this.b = 0; this.q = this.boule("b"); this.geste = p(0, 1); } if (this.n === 3) this.q = this.boule("a"); this.pris = false; c.maj();
  }
  consigne(): string { return ["Le nombre **a** penche la droite. Tire la boule vers le haut, pour que la droite passe par le **rond orange**.", "Et pour passer par ce rond-là ? Regarde **a** pendant que tu tires.", "Le nombre **b**, maintenant. Fais glisser la boule verte **le long de l'axe vertical** : la droite doit passer par le rond orange.", "Les deux ensemble : la droite doit passer par **Rayo** et par la **machine**."][this.n]!; }
  mesures(): HTMLElement { const f = (v: number): HTMLElement | string => (Number.isInteger(v) ? nb(v) : fraction(nb(v * 2), "2")), k = (v: number, on: boolean, c: string): HTMLElement => h(`output.champ.${c}${on ? "" : ".dort"}`, {}, f(v)); return h("div.saisie.droite.montre-ab", {}, h("i", {}, "y"), "=", k(this.a, this.n !== 2, "ca"), h("i", {}, "x"), "+", k(this.b, this.n > 1, "cb")); }
  /** L'escalier : on avance, puis on monte ou on descend. */
  private escalier(z: P, x: number, y: number, vif: boolean): void { const m = this.c.monde, k = p(z.x + x, z.y), s = p(z.x + x, z.y + y), t = Number.isInteger(y) ? nb(Math.abs(y)) : `${nb(Math.abs(y) * 2)}/2`; m.tirets(z, k, GRIS); if (y) m.trace(k, s, y > 0 ? BLEU : VERMILLON, .1); if (vif) { m.etiquette(`avance de ${nb(x)}`, p(z.x + x / 2, z.y - (y >= 0 ? .42 : -.42)), GRIS, .3, .38); if (y) m.etiquette(`${y > 0 ? "monte" : "descend"} de ${t}`, p(k.x + .95, z.y + y / 2), y > 0 ? BLEU : VERMILLON, .3, .38); } }
  dessiner(): void {
    const { c, n, a, b } = this, m = c.monde, l = m.bornes(a, b), z = this.buts[n]; if (l) m.trace(l[0], l[1], this.pris ? VERT : COULEURS.rayo, .1); if (z) { m.cercle(z, .26, this.pris ? VERT : ORANGE, .1); m.cercle(z, .07, this.pris ? VERT : ORANGE, .14); }
    if (n < 2) this.escalier(p(0, b), 1, a, this.pris); if (n === 3) { if (this.triangle) this.escalier(this.R, 4, 2, true); else { this.escalier(p(0, b), 1, a, false); for (const k of [this.R, this.M]) m.cercle(k, .42, this.passe(k) ? ORANGE : VERT, .08); } }
    if (n > 1) m.cercle(p(0, b), .16, VERT, .1); if (n === 2 && this.pris) m.etiquette(`b = ${nb(b)}`, p(-.75, b + .1), VERT, .3, .42);
    m.poignee("boule", this.pris || n === 2 ? null : this.boule("a"), "boule", BLEU); m.poignee("boule2", this.pris || n < 2 ? null : this.boule("b"), "boule", VERT);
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
    this.l = this.nom === "pythagore" ? new Pythagore(hote) : new Droite(hote); this.e = this.l.etat(); monde.installer(this.e, this.ciel); this.maj(); monde.cadrer(true); this.sons.fx("tour"); const l = this.l; void monde.apparaitre().then(() => { if (this.l === l && this.ouvert) { this.occupe = false; this.maj(); } });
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

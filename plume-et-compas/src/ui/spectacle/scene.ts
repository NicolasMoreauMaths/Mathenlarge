// La toile des effets : PixiJS par-dessus la page, et des taches d'encre qui
// restent sur le papier, sous les personnages. Rien ne tourne quand rien ne bouge.

import "pixi.js/unsafe-eval";
import { Container, Graphics, Rectangle, Sprite, Texture, WebGLRenderer } from "pixi.js";
import cadres from "../../assets/effets/planche.json";
import planche from "../../assets/effets/planche.webp";

export type Nom = keyof typeof cadres.cadres;
export type Point = { x: number; y: number };
export type Couche = "bas" | "monstres" | "haut" | "lumiere";
type Pose = { x: number; y: number; taille: number; tour?: number; teinte?: number; alpha?: number; couche?: Couche; hauteur?: number };
type Grain = Pose & { vx: number; vy: number; poids?: number; vrille?: number; vie: number; vers?: number; frein?: number; attente?: number; sol?: number; auSol?: (x: number, y: number) => void };
type Vivant = { objet: Container; g: Grain; age: number; base: number; /** hauteur sur largeur */ forme: number };
type Anim = { ms: number; age: number; pas: (t: number) => void; fini: () => void };

export const douce = (t: number): number => 1 - (1 - t) ** 3;
export const lance = (t: number): number => t * t;
export const rebond = (t: number): number => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
export const hasard = (a: number, b: number): number => a + Math.random() * (b - a);
export const parmi = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;

export class Scene {
  readonly rendu: WebGLRenderer;
  /** part des particules réellement montrées : baisse toute seule si l'appareil peine */
  private part = 1;
  /** ce que le réglage du joueur permet au plus */
  plafond = 1;
  get qualite(): number { return Math.min(this.part, this.plafond); }
  /** 1 : vitesse normale ; plus haut : la scène défile plus vite, sans rien sauter */
  vitesse = 1;
  private racine = new Container();
  private couches: Record<Couche, Container>;
  private voile = new Graphics();
  private textures = new Map<string, Texture>();
  private vivants: Vivant[] = [];
  private anims: Anim[] = [];
  private boucle = 0;
  private avant = 0;
  private fige = 0;
  private lenteur = 0;
  private image: HTMLImageElement;
  private sol = document.createElement("canvas");
  private tampons = new Map<string, HTMLCanvasElement>();

  private constructor(rendu: WebGLRenderer, image: HTMLImageElement) {
    this.rendu = rendu;
    this.image = image;
    const c = () => new Container();
    this.couches = { bas: c(), monstres: c(), haut: c(), lumiere: c() };
    this.couches.lumiere.blendMode = "add";
    this.voile.alpha = 0;
    this.voile.tint = 0x0d1030;
    this.racine.addChild(this.voile, this.couches.bas, this.couches.monstres, this.couches.haut, this.couches.lumiere);
    const toile = rendu.canvas as HTMLCanvasElement;
    toile.id = "spectacle";
    toile.setAttribute("aria-hidden", "true");
    document.body.append(toile);
    this.sol.className = "sol-encre";
    const source = Texture.from(image).source;
    for (const [nom, [x, y, l, h]] of Object.entries(cadres.cadres) as [string, [number, number, number, number]][]) this.textures.set(nom, new Texture({ source, frame: new Rectangle(x, y, l, h) }));
    addEventListener("resize", () => this.taille());
    this.taille();
  }

  /** null si l'appareil ne sait pas faire (pas de WebGL) : le jeu garde alors ses effets d'origine. */
  static async creer(): Promise<Scene | null> {
    try {
      const image = new Image();
      image.src = planche;
      const rendu = new WebGLRenderer();
      await Promise.all([
        rendu.init({ width: innerWidth, height: innerHeight, backgroundAlpha: 0, antialias: false, autoDensity: true, resolution: Math.min(devicePixelRatio || 1, 2) }),
        image.decode(),
      ]);
      const s = new Scene(rendu, image);
      s.reveiller(); // premier rendu : les images partent vers la carte graphique avant le combat
      return s;
    } catch { return null; }
  }

  private taille(): void {
    this.rendu.resize(innerWidth, innerHeight);
    this.voile.clear().rect(-60, -60, innerWidth + 120, innerHeight + 120).fill(0xffffff);
  }

  // ── Temps ────────────────────────────────────────────────────────────────

  private reveiller(): void {
    if (this.boucle) return;
    this.avant = performance.now();
    this.boucle = requestAnimationFrame(this.image1);
  }
  private image1 = (t: number): void => {
    const brut = t - this.avant;
    this.avant = t;
    // trois images lentes de suite : moins de particules pour la suite
    this.lenteur = brut > 34 && brut < 400 ? this.lenteur + 1 : Math.max(0, this.lenteur - 0.2);
    if (this.lenteur > 5 && this.part > 0.35) { this.part *= 0.7; this.lenteur = 0; }
    let dt = Math.max(0, Math.min(brut, 50)) * this.vitesse;
    if (this.fige > 0) { this.fige -= dt; dt *= 0.08; }
    for (const a of [...this.anims]) {
      if (!this.anims.includes(a)) continue;
      a.age += dt;
      a.pas(Math.min(1, a.age / a.ms));
      if (a.age >= a.ms) { this.anims.splice(this.anims.indexOf(a), 1); a.fini(); }
    }
    this.avancer(dt / 1000);
    this.rendu.render(this.racine);
    this.boucle = this.anims.length || this.vivants.length ? requestAnimationFrame(this.image1) : 0;
  };
  private avancer(s: number): void {
    // ce qui touche le sol peut lancer d'autres particules : elles rejoignent la suite
    const l = this.vivants;
    this.vivants = [];
    const restent = l.filter((v) => {
      const { g, objet: o } = v;
      if ((g.attente ?? 0) > 0) { g.attente! -= s; if (g.attente! > 0) return true; }
      o.visible = true;
      v.age += s;
      const k = v.age / g.vie;
      if (k >= 1) { o.destroy(); return false; }
      g.vy += (g.poids ?? 0) * s;
      const f = Math.exp(-(g.frein ?? 0) * s);
      g.vx *= f; g.vy *= f;
      o.x += g.vx * s; o.y += g.vy * s; o.rotation += (g.vrille ?? 0) * s;
      if (g.sol !== undefined && o.y > g.sol && g.vy > 0) {
        if (g.auSol) { g.auSol(o.x, g.sol); o.destroy(); return false; }
        o.y = g.sol; g.vy *= -0.38; g.vx *= 0.6; g.vrille = (g.vrille ?? 0) * 0.4;
      }
      const e = v.base * (1 + ((g.vers ?? 1) - 1) * k);
      o.scale.set(e, e * v.forme);
      o.alpha = (g.alpha ?? 1) * Math.min(1, (1 - k) * 3);
      return true;
    });
    this.vivants = [...restent, ...this.vivants];
  }
  /** Joue `pas` de 0 à 1 ; la promesse aboutit toujours, même si l'onglet est caché. */
  anim(ms: number, pas: (t: number) => void): Promise<void> {
    pas(0);
    return new Promise((ok) => {
      const a: Anim = { ms, age: 0, pas, fini: ok };
      this.anims.push(a);
      this.reveiller();
      setTimeout(() => { const i = this.anims.indexOf(a); if (i >= 0) { this.anims.splice(i, 1); pas(1); ok(); } }, ms * 2.5 + 600);
    });
  }
  pause(ms: number): Promise<void> { return this.anim(ms, () => {}); }
  /** Le temps se fige un instant : le coup a du poids. */
  arret(ms: number): void { this.fige = Math.max(this.fige, ms); }
  assombrir(fort: number, ms: number, teinte?: number): Promise<void> {
    if (teinte !== undefined) this.voile.tint = teinte;
    const de = this.voile.alpha;
    return this.anim(ms, (t) => { this.voile.alpha = de + (fort - de) * t; });
  }

  // ── Images ───────────────────────────────────────────────────────────────

  /** Une image de la planche ; `taille` est son plus grand côté à l'écran. */
  poser(nom: Nom | Texture, p: Pose): Sprite {
    const s = new Sprite(typeof nom === "string" ? this.textures.get(nom)! : nom);
    s.anchor.set(0.5);
    s.position.set(p.x, p.y);
    const k = p.taille / Math.max(s.texture.width, s.texture.height);
    s.scale.set(k, k * (p.hauteur ?? 1));
    s.rotation = p.tour ?? 0;
    s.tint = p.teinte ?? 0xffffff;
    s.alpha = p.alpha ?? 1;
    this.couches[p.couche ?? "haut"].addChild(s);
    return s;
  }
  ajouter(o: Container, couche: Couche): void { this.couches[couche].addChild(o); }
  grain(nom: Nom | Texture, g: Grain): void { this.lancer(this.poser(nom, g), g); }
  /** Un objet déjà posé devient une particule. */
  lancer(objet: Container, g: Grain): void {
    objet.visible = !g.attente;
    this.vivants.push({ objet, g, age: 0, base: objet.scale.x, forme: objet.scale.y / objet.scale.x });
    this.reveiller();
  }
  nombre(n: number): number { return Math.max(1, Math.round(n * this.qualite)); }

  // ── Encre sur le papier ──────────────────────────────────────────────────

  /** Après chaque affichage du jeu : le papier taché retrouve sa place, sous les personnages. */
  remonter(combat: HTMLElement | null): void {
    if (!combat) { this.sol.remove(); return; }
    combat.prepend(this.sol);
    const l = combat.clientWidth, h = combat.clientHeight;
    if (this.sol.width === l && this.sol.height === h) return;
    this.sol.width = l; this.sol.height = h;
  }
  essuyer(): void { this.sol.getContext("2d")!.clearRect(0, 0, this.sol.width, this.sol.height); }
  tacher(nom: Nom, x: number, y: number, taille: number, couleur: string, alpha: number, aplati = 0.45): void {
    const p = this.tampon(nom, couleur), k = Math.max(p.width, p.height), r = this.sol.getBoundingClientRect();
    const s = this.sol.getContext("2d")!;
    s.save();
    s.globalAlpha = alpha;
    s.translate(x - r.left, y - r.top);
    s.scale(taille / k, (taille / k) * aplati);
    s.rotate(hasard(0, 6.28));
    s.drawImage(p, -p.width / 2, -p.height / 2);
    s.restore();
  }
  /** Une image de la planche, d'une seule couleur, prête à être tamponnée sur une toile 2D. */
  tampon(nom: Nom, couleur: string): HTMLCanvasElement {
    const cle = nom + couleur;
    let p = this.tampons.get(cle);
    if (!p) {
      const [sx, sy, l, h] = cadres.cadres[nom] as [number, number, number, number], c = (p = document.createElement("canvas")).getContext("2d")!;
      p.width = l; p.height = h;
      c.drawImage(this.image, sx, sy, l, h, 0, 0, l, h);
      c.globalCompositeOperation = "source-in";
      c.fillStyle = couleur;
      c.fillRect(0, 0, l, h);
      this.tampons.set(cle, p);
    }
    return p;
  }
}

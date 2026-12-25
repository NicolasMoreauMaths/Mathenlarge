// Une toile PixiJS posée sur une partie de la page, avec ses particules. Rien n'est dessiné quand il n'y a rien à montrer.
import { Container, ImageSource, Rectangle, Sprite, Texture, WebGLRenderer } from "pixi.js";
import cadres from "./planche.json";
import planche from "./planche.webp";

export const hasard = (a, b) => a + Math.random() * (b - a);
export const parmi = (l) => l[Math.floor(Math.random() * l.length)];
export const borne = (x, a, b) => Math.max(a, Math.min(b, x));

const images = {};
export let FEU = [];
export async function chargerImages() {
  if (FEU.length) return;
  const im = new Image();
  im.src = planche;
  await im.decode();
  const source = new ImageSource({ resource: im });
  for (const [nom, [x, y, l, h]] of Object.entries(cadres)) images[nom] = new Texture({ source, frame: new Rectangle(x, y, l, h) });
  FEU = Object.keys(images).filter((n) => /^feu\d/.test(n)).sort().map((n) => images[n]);
}
export const texture = (nom) => images[nom];

/** La vitesse de la carte graphique : la même mesure sert aux deux toiles (le cube et la piste). */
export const Rythme = {
  part: 1, lenteur: 0, abandon: false, fixe: false,
  /** trop d'images lentes de suite : moins de particules, puis plus du tout si rien n'y fait */
  mesure(ms) {
    if (this.fixe) return;
    this.lenteur = ms > 32 && ms < 400 ? this.lenteur + 1 : Math.max(0, this.lenteur - 0.35);
    if (this.lenteur < 9) return;
    this.lenteur = 0;
    if (this.part > 0.3) this.part *= 0.68; else this.abandon = true;
  },
  nombre(n) { const x = n * this.part; return Math.floor(x) + (Math.random() < x % 1 ? 1 : 0); },
};

export class Scene {
  /** hote : l'élément recouvert ; deborde : de combien la toile dépasse en haut et en bas, en pixels */
  static async creer(hote, avant, deborde = [0, 0]) {
    const s = new Scene();
    s.hote = hote; s.deborde = deborde; s.vives = []; s.reserve = []; s.w = s.h = 0;
    s.rendu = new WebGLRenderer();
    await s.rendu.init({ width: 8, height: 8, backgroundAlpha: 0, antialias: false, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, 2), powerPreference: "high-performance" });
    const t = (s.toile = s.rendu.canvas);
    t.className = "toile-effets";
    t.setAttribute("aria-hidden", "true");
    Object.assign(t.style, { inset: "auto", left: "0", top: -deborde[0] + "px", display: "none" });
    if (deborde[0]) t.style.maskImage = t.style.webkitMaskImage = `linear-gradient(#0000,#000 ${deborde[0]}px,#000 calc(100% - ${deborde[1]}px),#0000)`;
    hote.insertBefore(t, avant);
    s.racine = new Container();
    s.monde = new Container();
    s.monde.position.set(0, deborde[0]);
    s.racine.addChild(s.monde);
    return s;
  }
  calque(parent, melange) { const c = new Container(); if (melange) c.blendMode = melange; parent.addChild(c); return c; }
  /** Suit la taille de la page ; faux si la toile n'est pas visible */
  taille() {
    const w = this.hote.clientWidth, h = this.hote.clientHeight;
    if (!w || !h) return false;
    if (w !== this.w || h !== this.h) { this.w = w; this.h = h; this.rendu.resize(w, h + this.deborde[0] + this.deborde[1]); }
    return true;
  }
  /** Une image seule, à enlever soi-même ; t : son plus grand côté à l'écran */
  poser(calque, nom, x, y, t, teinte = 0xffffff, alpha = 1, tour = 0) {
    const s = this.reserve.pop() || new Sprite();
    s.texture = typeof nom === "string" ? images[nom] : nom;
    s.anchor.set(0.5); s.position.set(x, y); s.rotation = tour; s.tint = teinte; s.alpha = alpha; s.visible = true;
    s.k = 1 / Math.max(s.texture.width, s.texture.height);
    s.scale.set(t * s.k);
    calque.addChild(s);
    return s;
  }
  ranger(s) { s.removeFromParent(); s.anchor.set(0.5); if (this.reserve.length < 900) this.reserve.push(s); else s.destroy(); }
  /**
   * Une particule. x, y, t (taille), vers (taille finale), vie (secondes), vx, vy, poids, frein, tour, vrille, teinte, alpha,
   * attente ; feu : animation de flamme ; file : s'étire dans le sens du mouvement ; papier : tourbillonne comme un confetti ;
   * monte : durée de l'apparition (part de la vie) ; large : largeur sur hauteur
   */
  grain(calque, nom, g) {
    const s = this.poser(calque, nom, g.x, g.y, g.t, g.teinte, 0, g.tour);
    if (g.pied) s.anchor.set(0.5, 0.86);
    if (g.attente) s.visible = false;
    this.vives.push({ s, g: { vx: 0, vy: 0, vers: g.t, alpha: 1, ...g }, age: -(g.attente || 0) });
    return s;
  }
  avancer(dt) {
    let j = 0;
    for (let i = 0; i < this.vives.length; i++) {
      const v = this.vives[i], { s, g } = v;
      v.age += dt;
      if (v.age < 0) { this.vives[j++] = v; continue; }
      const k = v.age / g.vie;
      if (k >= 1) { this.ranger(s); continue; }
      s.visible = true;
      g.vy += (g.poids || 0) * dt;
      if (g.frein) { const f = Math.exp(-g.frein * dt); g.vx *= f; g.vy *= f; }
      s.x += g.vx * dt; s.y += g.vy * dt;
      if (g.vrille) s.rotation += g.vrille * dt;
      const e = g.eclot ? 1 - (1 - k) ** 3 : k, t = (g.t + (g.vers - g.t) * e) * s.k;
      if (g.feu) s.texture = FEU[Math.min(FEU.length - 1, Math.floor(k * FEU.length))];
      if (g.file) { const v2 = Math.hypot(g.vx, g.vy); s.rotation = Math.atan2(g.vy, g.vx) + Math.PI / 2; s.scale.set(t * 1.1, t * (1 + v2 * 0.0035)); }
      else if (g.papier) { const q = Math.cos(v.age * g.papier + g.x); s.scale.set(t, t * (0.15 + 0.85 * Math.abs(q))); s.tint = q > 0 ? g.teinte : g.envers; }
      else s.scale.set(t * (g.large || 1), t);
      s.alpha = g.alpha * Math.min(1, g.monte ? k / g.monte : 1) * Math.min(1, (1 - k) * (g.net ? 6 : 2.2));
      this.vives[j++] = v;
    }
    this.vives.length = j;
  }
  dessiner() { this.toile.style.display = "block"; this.rendu.render(this.racine); }
  cacher() { this.toile.style.display = "none"; }
  detruire() { this.grain = this.poser = () => ({}); this.toile.remove(); try { this.rendu.destroy(); } catch { /* carte graphique déjà perdue */ } }
}

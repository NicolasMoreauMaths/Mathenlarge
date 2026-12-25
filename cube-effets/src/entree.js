// Les effets des combos du Cube. Le jeu (jeu_cube.html) appelle window.CubeEffets ; sans ce fichier, il garde ses effets simples.
//
// Le cube reste dessiné par le jeu. Dès qu'un effet se joue, on en recopie l'image ici : les flammes peuvent alors passer
// derrière lui, et les ondes de choc le déformer pour de vrai.
import { CanvasSource, FillGradient, Sprite, Text, Texture } from "pixi.js";
import { borne, chargerImages, hasard, parmi, Rythme, Scene } from "./scene.js";
import { Verre } from "./verre.js";

const PI = Math.PI;
/** Combo nécessaire pour chaque niveau d'effets (×2, ×3, ×4, puis deux niveaux de plus pour les longues séries) */
const SEUILS = [8, 16, 24, 50, 100];
/** vif : la couleur dominante ; feu : du bord au cœur des flammes ; mot : dégradé des grands mots */
const STYLES = [
  { vif: 0xffe27a, feu: [0xffb648, 0xffffff], mot: ["#fffbe0", "#ffd45a", "#ff9d3c"] },
  { vif: 0x3ec5ff, feu: [0x1f7dff, 0x9fe8ff], mot: ["#ffffff", "#8fe4ff", "#2f9dff"] },
  { vif: 0xffb648, feu: [0xff5a14, 0xff9a24], mot: ["#fffbe0", "#ffc84a", "#ff6a1e"] },
  { vif: 0xff5fa2, feu: [0xff1f5a, 0xff7a1f], mot: ["#fff3d6", "#ff8f5a", "#ff2f7e"] },
  { vif: 0xa67bff, feu: [0x5b2bff, 0x2fa8ff], mot: ["#ffffff", "#9fd8ff", "#8a4dff"] },
  { vif: 0xffd75e, feu: [0xff8a12, 0xffc02e], mot: ["#ffffff", "#ffe98a", "#ffab1f"] },
];
/** Débits par niveau, en particules par seconde */
const FLAMMES = [0, 0, 30, 34, 36, 40], BRAISES = [0, 7, 16, 28, 34, 44], TAILLE_FEU = [0, 0, 0.4, 0.42, 0.45, 0.48];
export const rang = (n) => SEUILS.filter((s) => n >= s).length;
const nombre = (coul) => coul.split(",").reduce((s, x) => s * 256 + (Number(x) & 255), 0);
const css = (c) => (c[0] === "#" ? parseInt(c.slice(1), 16) : nombre(c.replace(/[^\d,]/g, "")));
const clair = (c, k) => [16, 8, 0].reduce((s, b) => s + (Math.round(((c >> b) & 255) + (255 - ((c >> b) & 255)) * k) << b), 0);

class Effets {
  async preparer({ vue, toile, hud, piste, voile, tourne }) {
    Object.assign(this, { vue, tourne, piste, voile, n: 0, niv: 0, dus: { feu: 0, braise: 0 }, mots: [], coins: null, prochaine: 1, dernier: 0, tour: 0 });
    await chargerImages();
    const s = (this.s = await Scene.creer(toile, hud, [54, 96]));
    this.c = { fumee: s.calque(s.monde), feu: s.calque(s.monde), fond: s.calque(s.monde, "add") };
    this.cube = new Sprite();
    s.monde.addChild(this.cube);
    Object.assign(this.c, { devant: s.calque(s.monde), lumiere: s.calque(s.monde, "add") });
    this.c.eclat = s.calque(s.racine, "add"); this.c.mots = s.calque(s.racine);
    this.c.eclat.position.y = this.c.mots.position.y = s.deborde[0];
    this.verre = new Verre(s.rendu.resolution);
    s.toile.addEventListener("webglcontextlost", () => { Rythme.abandon = true; });
    // premier rendu à l'avance : les images partent vers la carte graphique avant le premier combo
    s.taille(); s.grain(this.c.lumiere, "lueur", { x: 0, y: 0, t: 1, vie: 0.01 });
    s.monde.filters = [this.verre.filtre]; s.monde.filterArea = s.rendu.screen; s.rendu.render(s.racine);
    if (s.rendu.gl.getError()) { s.detruire(); throw new Error("programme refusé par la carte graphique"); }
    s.monde.filters = [];
    return this;
  }
  get style() { return STYLES[this.niv]; }
  /** Le centre et le rayon du cube à l'écran */
  get lieu() { const v = this.vue; return { x: v.w / 2, y: v.h / 2, r: Math.min(v.w, v.h) * 0.36 * (v.serre && v.w < 560 ? v.serre : 1) }; }

  // ── Le combo ─────────────────────────────────────────────────────────────

  /** n : le combo en cours. Appelé à chaque changement. */
  combo(n) {
    const avant = this.niv, monte = n > this.n;
    this.n = n; this.niv = rang(n);
    if (this.niv > avant && monte) this.palier(this.niv);
    else if (this.niv < avant) this.eteindre(avant);
  }
  palier(niv) {
    const { x, y, r } = this.lieu, st = STYLES[niv], { s, c } = this, N = (k) => Rythme.nombre(k), fort = 0.7 + niv * 0.14;
    this.verre.onde(x, y + s.deborde[0], r * (0.05 + niv * 0.016), Math.max(s.w, s.h) * 0.75, 0.75);
    if (niv >= 3) setTimeout(() => this.verre.onde(x, y + s.deborde[0], r * 0.05, Math.max(s.w, s.h) * 0.7, 0.7), 170);
    s.grain(c.eclat, "etoile8", { x, y, t: r * 2.2 * fort, vers: r * 5.4 * fort, tour: 0.2, vrille: 0.8, vie: 0.42, teinte: clair(st.vif, 0.5), alpha: 0.6 });
    s.grain(c.fond, "rayons", { x, y, t: r * 2.6, vers: r * 6.2 * fort, vrille: 0.5, vie: 0.7, teinte: st.vif, alpha: 0.6, eclot: true });
    for (let i = 0; i < 1 + Math.min(2, niv); i++) s.grain(c.fond, i ? "onde" : "anneau", { x, y, t: r * 0.8, vers: r * (4.6 + i * 1.6), vie: 0.6 + i * 0.12, attente: i * 0.09, teinte: i ? st.feu[0] : st.vif, alpha: 0.8, eclot: true });
    this.gerbeRonde(x, y, r, N(34 + niv * 16), st.feu.concat(0xffffff), 340 + niv * 90);
    if (niv === 1) this.arcs(5, 0.9);
    if (niv >= 2) for (let i = N(12 + niv * 3); i--;) this.flamme(hasard(1, 1.4), hasard(0, 0.25));
    if (niv >= 3) for (let i = 0; i < 2; i++) this.foudre(0.05 + i * 0.38);
    if (niv >= 4) for (let i = 0; i < 6; i++) setTimeout(() => this.fusee(), 120 + i * 130);
  }
  /** Le combo retombe : les flammes finissent en fumée */
  eteindre(avant) {
    if (avant < 2) return;
    const { s, c } = this, { r } = this.lieu;
    for (let i = Rythme.nombre(6 + avant * 3); i--;) { const p = this.contour(), t = r * hasard(0.4, 0.8); s.grain(c.fumee, parmi(["fumee0", "fumee1"]), { x: p[0], y: p[1], vx: hasard(-25, 25), vy: hasard(-110, -40), t, vers: t * 1.9, vie: hasard(0.8, 1.5), tour: hasard(0, 6), vrille: hasard(-0.8, 0.8), teinte: 0x8d84ad, alpha: 0.34, monte: 0.15 }); }
  }
  /** Combo brisé par une erreur : le cube se fend comme une vitre */
  briser(serie) {
    if (serie < SEUILS[0]) return;
    const { x, y, r } = this.lieu, { s, c } = this;
    this.verre.briser();
    s.grain(c.eclat, "rayons", { x, y, t: r * 2, vers: r * 3.4, vie: 0.22, teinte: 0xcfe6ff, alpha: 0.65 });
    for (let i = Rythme.nombre(26 + Math.min(serie, 40)); i--;) {
      const a = hasard(0, 2 * PI), d = r * hasard(0.1, 0.9), v = hasard(120, 460), t = r * hasard(0.07, 0.24);
      s.grain(c.devant, parmi(["verre0", "verre1"]), { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, poids: 1250, papier: hasard(6, 14), envers: 0xffffff, tour: hasard(0, 6), vrille: hasard(-7, 7), t, vie: hasard(0.7, 1.2), teinte: parmi([0x9cc6ff, 0xd8ebff, 0xffa3b4]), alpha: 0.75 });
    }
  }

  // ── Les coups ────────────────────────────────────────────────────────────

  /** Une tranche vient de tourner : des étincelles partent des cases « src » ([x, y] à l'écran) */
  gerbe(src, o, coul, n, force) {
    if (!src.length) return;
    const { s, c } = this, teinte = nombre(coul);
    for (let i = Rythme.nombre(n * 1.3); i--;) {
      const q = parmi(src), a = Math.atan2(q[1] - o[1], q[0] - o[0]) + hasard(-0.5, 0.5), v = hasard(120, 520) * force;
      s.grain(c.lumiere, "trait", { x: q[0], y: q[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, poids: 520, frein: 1.6, file: true, t: hasard(16, 38) * (0.6 + force * 0.5), vie: hasard(0.3, 0.75), teinte: Math.random() < 0.35 ? 0xffffff : teinte });
    }
    for (let i = Rythme.nombre(n * 0.16); i--;) { const q = parmi(src), t = hasard(20, 56) * (0.6 + force * 0.5); s.grain(c.lumiere, "etoile", { x: q[0], y: q[1], t: t * 0.3, vers: t, tour: hasard(0, 1), vrille: hasard(-3, 3), vie: hasard(0.18, 0.4), attente: hasard(0, 0.1), teinte: clair(teinte, 0.4) }); }
  }
  gerbeRonde(x, y, r, n, teintes, vitesse) {
    const { s, c } = this;
    for (let i = n; i--;) {
      const a = hasard(0, 2 * PI), v = vitesse * hasard(0.35, 1.25);
      s.grain(c.lumiere, i % 5 ? "trait" : "etoile", { x: x + Math.cos(a) * r * 0.7, y: y + Math.sin(a) * r * 0.7, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, poids: 430, frein: 1.7, file: i % 5 > 0, vrille: 3, t: hasard(22, 52), vers: 8, vie: hasard(0.5, 1.1), teinte: parmi(teintes) });
    }
  }
  confetti(n, couleurs) {
    const { s, c } = this, w = s.w, h = s.h;
    for (let i = Rythme.nombre(n); i--;) {
      const teinte = parmi(couleurs), g = Math.random() < 0.5 ? -1 : 1;
      s.grain(c.devant, "papier", { x: w / 2 + hasard(-0.14, 0.14) * w, y: h * 0.46, vx: g * hasard(20, 620), vy: hasard(-820, -240), poids: 720, frein: 1.5, papier: hasard(5, 13), teinte, envers: clair(teinte, 0.45), tour: hasard(0, 6), vrille: hasard(-5, 5), t: hasard(9, 17), vie: hasard(1.5, 2.7), net: true });
    }
  }
  /** Le cube est résolu : un vrai feu d'artifice */
  bouquet() { this.palier(Math.max(3, this.niv)); for (let i = 0; i < 9; i++) setTimeout(() => this.fusee(true), 200 + i * 190); }
  fusee(grosse) {
    const { s, c } = this, st = parmi(STYLES), x = hasard(0.1, 0.9) * s.w, y = hasard(0.08, 0.5) * s.h, r = Math.min(s.w, s.h) * (grosse ? 0.2 : 0.13);
    s.grain(c.fond, "etoile8", { x, y, t: r * 0.6, vers: r * 2.2, vie: 0.35, teinte: st.vif });
    for (let i = Rythme.nombre(grosse ? 34 : 20); i--;) { const a = hasard(0, 2 * PI), v = r * hasard(2, 4.6); s.grain(c.fond, "trait", { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 240, frein: 2.2, file: true, t: hasard(18, 40), vers: 10, vie: hasard(0.6, 1.2), teinte: parmi(st.feu.concat(st.vif)) }); }
  }
  /** Un grand mot frappé sur l'écran */
  mot(txt, coul, taille) {
    if (coul === "#ff6b7d") for (const m of [...this.mots]) this.oterMot(m); // « combo brisé » chasse les félicitations
    const { s, c } = this, m = Math.min(this.vue.w, this.vue.h), px = Math.round(borne(m * 0.135, 24, 74) * taille), rouge = coul === "#ff6b7d", or = coul === "#ffe27a", st = rouge ? null : or ? this.style : STYLES.find((x) => x.vif === css(coul));
    const g = new FillGradient({ type: "linear", start: { x: 0, y: 0 }, end: { x: 0, y: 1 }, textureSpace: "local" }), tons = rouge ? ["#ffd9de", "#ff6b7d", "#c81f45"] : st ? st.mot : ["#ffffff", coul, coul];
    tons.forEach((t, i) => g.addColorStop(i / 2, t));
    const t = new Text({ text: txt, resolution: s.rendu.resolution * 1.5, style: { fontFamily: "DM Sans, system-ui, sans-serif", fontWeight: "800", fontStyle: "italic", fontSize: px, fill: g, stroke: { color: "#0a081a", width: px * 0.17, join: "round" }, padding: px * 0.3 } });
    t.anchor.set(0.5);
    c.mots.addChild(t);
    const fait = { t, g, age: 0, k: Math.min(1, (s.w * 0.8) / Math.max(1, t.width)), px, rouge, tour: hasard(-0.09, 0.09), y: null };
    this.mots.push(fait);
    if (this.mots.length > 3) this.oterMot(this.mots[0]);
    if (!rouge) s.grain(c.eclat, "lueur", { x: s.w / 2, y: Math.max(this.vue.h * 0.2, 84), t: px * 3, vers: px * 8, large: 2, vie: 0.4, teinte: st ? st.vif : css(coul), alpha: 0.5 });
  }
  oterMot(m) { this.mots.splice(this.mots.indexOf(m), 1); m.t.destroy(); m.g.destroy(); }

  // ── Ce qui brûle en continu ──────────────────────────────────────────────

  /** Un point du bord du cube ; haut : plutôt en haut, là où les flammes montent */
  contour(haut) {
    const v = this.vue, { x, y, r } = this.lieu;
    if (!v.proj) return [x, y];
    // une arête prise au hasard parmi les douze, projetée comme le cube l'est à l'écran
    let mieux = null;
    for (let i = 0; i < (haut ? 2 : 1); i++) {
      const a = Math.floor(Math.random() * 3), q = [parmi([-1.5, 1.5]), parmi([-1.5, 1.5]), parmi([-1.5, 1.5])];
      q[a] = hasard(-1.5, 1.5);
      const p = v.proj(q);
      if (!mieux || p[1] < mieux[1]) mieux = p;
    }
    const d = Math.hypot(mieux[0] - x, mieux[1] - y);
    return d > r * 0.45 || !haut ? mieux : [x + (mieux[0] - x) * 1.6, mieux[1]];
  }
  flamme(k = 1, attente = 0) {
    const { s, c } = this, { r } = this.lieu, [x, y] = this.contour(true), st = STYLES[Math.max(2, this.niv)], t = r * 2 * TAILLE_FEU[Math.max(2, this.niv)] * hasard(0.7, 1.25) * k * 1.5, vie = hasard(0.5, 0.85), de = { x, y: y + t * 0.12, vx: hasard(-16, 16), vy: -r * hasard(0.15, 0.5), tour: hasard(-0.14, 0.14), vie, feu: true, pied: true, attente };
    // le bord des flammes garde sa couleur (mélange normal), seul le cœur s'additionne et devient lumineux
    s.grain(c.feu, "feu00", { ...de, t: t * 0.9, vers: t * 1.1, large: 1.35, teinte: st.feu[0], alpha: 0.8 });
    s.grain(c.fond, "feu00", { ...de, t: t * 0.5, vers: t * 0.72, large: 1.2, teinte: st.feu[1], alpha: 0.62 });
  }
  braise() {
    const { s, c } = this, [x, y] = this.contour(false), st = this.style, t = hasard(7, 20);
    s.grain(Math.random() < 0.5 ? c.fond : c.lumiere, Math.random() < 0.3 ? "etincelle" : "lueur", { x, y, vx: hasard(-50, 50), vy: hasard(-190, -60), frein: 0.4, t, vers: t * 0.3, vie: hasard(0.8, 1.7), teinte: parmi([st.vif, ...st.feu]) });
  }
  /** De petits arcs électriques qui courent sur le cube */
  arcs(n, alpha = 0.7) {
    const { s, c } = this, { r } = this.lieu, st = this.style;
    for (let i = Rythme.nombre(n); i--;) { const [x, y] = this.contour(false), t = r * hasard(0.7, 1.3); s.grain(c.lumiere, parmi(["arc0", "arc1", "arc2", "arc3"]), { x, y, t, vers: t * 1.1, tour: hasard(0, 6), vie: hasard(0.1, 0.24), attente: hasard(0, 0.25), teinte: clair(st.vif, 0.35), alpha }); }
  }
  /** Un éclair tombe du ciel et frappe le cube, derrière lui */
  foudre(attente = 0) {
    const { s, c } = this, { x, y, r } = this.lieu, st = this.style, X = x + hasard(-1.5, 1.5) * r, haut = -s.deborde[0], bas = y + hasard(-0.5, 0.3) * r, long = bas - haut;
    for (let i = 0; i < 3; i++) {
      const nom = parmi(["eclair0", "eclair1"]), e = s.grain(c.fond, nom, { x: X + hasard(-6, 6), y: haut + long / 2, t: long * 1.05, vie: 0.13, attente: attente + i * 0.075, teinte: i === 1 ? 0xffffff : clair(st.vif, 0.45), large: parmi([-1, 1]) * hasard(0.8, 1.3), alpha: 1 - i * 0.2 });
      e.rotation = hasard(-0.12, 0.12);
    }
    s.grain(c.fond, "lueur", { x: X, y: bas, t: r * 1.1, vers: r * 1.7, vie: 0.4, attente, teinte: st.vif, alpha: 0.6 });
    setTimeout(() => { if (!this.fini) this.gerbeRonde(X, bas, 10, Rythme.nombre(9), [0xffffff, st.vif], 330); }, attente * 1000);
  }
  /** La traînée de lumière que laissent les coins de la tranche qui tourne */
  trainee() {
    const v = this.vue, A = v.anim;
    if (!A || !v.proj || !this.niv || v.angle == null) { this.coins = null; return; }
    const { s, c } = this, o = v.proj([0, 0, 0])[2], st = this.style, coins = [];
    for (const i of A.l) for (let k = 0; k < 4; k++) {
      const q = [0, 0, 0]; q[A.a] = i; q[(A.a + 1) % 3] = k & 1 ? 1.5 : -1.5; q[(A.a + 2) % 3] = k & 2 ? 1.5 : -1.5;
      coins.push(v.proj(this.tourne(q, A.a, v.angle)));
    }
    const pas = Math.max(1, Math.round(4 * Rythme.part));
    if (this.coins && this.coins.length === coins.length && this.coins.anim === A) coins.forEach((p, i) => {
      const d = this.coins[i], L = Math.hypot(p[0] - d[0], p[1] - d[1]);
      if (L < 0.5) return;
      for (let j = 0; j < pas; j++) { const k = j / pas, t = p[2] * (0.42 + 0.05 * this.niv); s.grain(p[2] >= o ? c.lumiere : c.fond, "lueur", { x: d[0] + (p[0] - d[0]) * k, y: d[1] + (p[1] - d[1]) * k, t, vers: t * 0.15, vie: 0.3, teinte: j % 2 ? st.vif : st.feu[1], alpha: 0.42 }); }
    });
    coins.anim = A;
    this.coins = coins;
  }
  /** À partir de 50 : un anneau d'énergie, puis des étoiles, qui tournent autour du cube */
  orbite(dt) {
    if (this.niv < 4) return;
    const { s, c } = this, { x, y, r } = this.lieu, st = this.style;
    this.tour += dt * 4.2;
    for (let b = 0; b < (this.niv > 4 ? 3 : 2); b++) {
      const a = this.tour + (b * 2 * PI) / (this.niv > 4 ? 3 : 2), R = r * 1.45, px = x + Math.cos(a) * R, py = y + Math.sin(a) * R * 0.36 - Math.cos(a) * R * 0.16, devant = Math.sin(a) > 0;
      if (Rythme.nombre(0.9)) s.grain(devant ? c.lumiere : c.fond, "lueur", { x: px, y: py, t: r * 0.24, vers: r * 0.04, vie: 0.55, teinte: b % 2 ? st.feu[1] : st.vif, alpha: 0.7 });
      if (Math.random() < 0.2) s.grain(devant ? c.lumiere : c.fond, "etoile", { x: px, y: py, t: r * 0.36, vers: r * 0.1, vie: 0.25, vrille: 4, teinte: 0xffffff });
    }
  }

  // ── La piste du mode rythme ──────────────────────────────────────────────

  async ouvrirPiste() {
    if (this.p || this.attendPiste) return;
    this.attendPiste = true;
    const p = await Scene.creer(this.piste, this.voile);
    if (this.fini) { p.detruire(); return; }
    p.toile.addEventListener("webglcontextlost", () => { Rythme.abandon = true; });
    this.cp = { fond: p.calque(p.monde, "add"), lumiere: p.calque(p.monde, "add") };
    this.p = p;
  }
  /** Une flèche réussie, en (x, y) sur la piste ; q : p (parfait), s (super), o (ok) */
  note(x, y, cote, coul, q) {
    if (!this.p) return;
    const { p, cp } = this, f = { p: 1, s: 0.75, o: 0.5 }[q], teinte = nombre(coul);
    p.grain(cp.lumiere, "anneau", { x, y, t: cote * 0.7, vers: cote * (1.3 + f), vie: 0.28, teinte, alpha: 0.85, eclot: true });
    p.grain(cp.lumiere, q === "p" ? "etoile8" : "etoile", { x, y, t: cote * 0.8, vers: cote * (1.2 + 1.3 * f), tour: hasard(0, 1), vrille: 2, vie: 0.24, teinte: clair(teinte, 0.5), alpha: 0.9 });
    for (let i = Rythme.nombre(9 + 15 * f); i--;) { const a = hasard(-PI, 0) + hasard(-0.3, 0.3), v = hasard(90, 430) * (0.5 + f * 0.6); p.grain(cp.lumiere, "trait", { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 720, frein: 1.2, file: true, t: hasard(14, 30), vie: hasard(0.25, 0.55), teinte: Math.random() < 0.3 ? 0xffffff : teinte }); }
  }
  /** Le bas de la piste s'enflamme avec le combo, sous les cases d'arrivée : les flèches restent bien lisibles */
  brulerPiste(dt) {
    const { p, cp } = this, st = this.style, larg = Math.min(p.w - 8, 470), yL = this.ligne || p.h - 60;
    this.dusPiste = (this.dusPiste || 0) + dt * [0, 0, 9, 17, 20, 24][this.niv] * Rythme.part;
    while (this.dusPiste >= 1) {
      this.dusPiste--;
      const x = p.w / 2 + hasard(-0.52, 0.52) * larg, t = (p.h - yL) * hasard(1.1, 1.7);
      for (const [k, teinte] of [[1, st.feu[0]], [0.62, st.feu[1]]]) p.grain(cp.fond, "feu00", { x, y: p.h + 8, vy: -14, t: t * k, vie: 0.6, feu: true, pied: true, large: 1.6, teinte, alpha: 0.55 });
    }
    if (this.niv > 1 && Math.random() < dt * 16 * Rythme.part) { const g = Math.random() < 0.5 ? -1 : 1, t = hasard(6, 15); p.grain(cp.lumiere, "lueur", { x: p.w / 2 + g * larg * hasard(0.46, 0.54), y: p.h, vx: hasard(-12, 12), vy: hasard(-260, -110), t, vers: 2, vie: hasard(0.9, 1.6), teinte: parmi([st.vif, st.feu[1]]) }); }
  }

  // ── À chaque image ───────────────────────────────────────────────────────

  /** t en millisecondes ; rythme : une partie du mode rythme est en cours */
  image(t, rythme) {
    const ms = t - this.dernier, dt = borne(ms / 1000, 0, 0.05), { s, vue, niv } = this;
    this.dernier = t;
    if (rythme && !this.p) this.ouvrirPiste().catch(() => { this.p = null; });
    if (this.p) {
      if (rythme && this.p.taille()) { this.brulerPiste(dt); this.p.avancer(dt); if (this.p.vives.length) this.p.dessiner(); else this.p.cacher(); }
      else { this.p.avancer(9); this.p.cacher(); }
    }
    if (!s.taille()) return;
    const { x, y, r } = this.lieu;
    if (niv) {
      this.dus.feu += dt * FLAMMES[niv] * Rythme.part; while (this.dus.feu >= 1) { this.dus.feu--; this.flamme(); }
      this.dus.braise += dt * BRAISES[niv] * Rythme.part; while (this.dus.braise >= 1) { this.dus.braise--; this.braise(); }
      this.prochaine -= dt;
      if (this.prochaine < 0) { if (niv >= 3) this.foudre(); this.arcs(niv === 1 ? 2 : 1, 0.55); this.prochaine = niv >= 3 ? hasard(0.9, 2.1) : hasard(0.35, 0.9); }
      this.orbite(dt);
    }
    this.trainee();
    s.avancer(dt);
    for (const m of [...this.mots]) {
      const k = (m.age += dt) / (m.rouge ? 0.9 : 1.15), i = this.mots.indexOf(m), haut = Math.max(vue.h * 0.2, 84);
      if (k >= 1) { this.oterMot(m); continue; }
      m.y = m.y == null ? i : m.y + (i - m.y) * Math.min(1, dt * 14);
      const e = 1 + 1.7 * Math.exp(-m.age * 17) - 0.1 * Math.exp(-(((m.age - 0.16) / 0.05) ** 2));
      m.t.scale.set(m.k * e); m.t.rotation = m.tour * (1 + Math.exp(-m.age * 12)) + (m.rouge ? Math.sin(m.age * 60) * 0.05 * Math.exp(-m.age * 7) : 0);
      m.t.position.set(s.w / 2, haut + m.y * m.px * 1.15 * m.k - m.age * 14);
      m.t.alpha = Math.min(1, m.age * 14) * Math.min(1, (1 - k) * 4);
    }
    const deforme = this.verre.avancer(dt, x, y + s.deborde[0], r, niv >= 2 ? 0.5 + 0.25 * niv : 0), actif = deforme || niv > 0 || s.vives.length > 0 || this.mots.length > 0;
    if (actif) {
      this.copierCube();
      if (this.deforme !== deforme) { this.deforme = deforme; s.monde.filters = deforme ? [this.verre.filtre] : []; s.monde.filterArea = deforme ? s.rendu.screen : undefined; }
      if (this.cachee !== true) { this.cachee = true; vue.cv.style.opacity = "0"; }
      s.dessiner();
      Rythme.mesure(ms);
    } else if (this.cachee) { this.cachee = false; vue.cv.style.opacity = ""; s.cacher(); }
    if (Rythme.abandon) this.arreter();
  }
  copierCube() {
    const cv = this.vue.cv, cle = cv.width + "x" + cv.height;
    if (this.cle !== cle) { this.cle = cle; const vieille = this.copie; this.copie = this.cube.texture = new Texture({ source: new CanvasSource({ resource: cv }) }); if (vieille) vieille.destroy(true); }
    this.cube.texture.source.update();
    this.cube.setSize(this.vue.w, this.vue.h);
  }
  /** L'appareil ne suit pas, ou l'élève préfère les effets calmes : on rend la main au jeu, qui a ses effets simples */
  arreter() {
    if (this.fini) return;
    this.fini = true;
    this.vue.cv.style.opacity = "";
    this.s.detruire();
    if (this.p) this.p.detruire();
  }
}

/** null si l'appareil ne sait pas faire (pas de carte graphique utilisable) */
async function creer(o) {
  try {
    if (!o.force) {
      const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      if (!gl) return null;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    Rythme.abandon = false; Rythme.lenteur = 0;
    Rythme.fixe = !!o.force;
    return await new Effets().preparer(o);
  } catch (e) { console.warn("Effets du Cube indisponibles :", e); return null; }
}
window.CubeEffets = { creer };

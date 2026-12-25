// Les effets de la Cordée. Le jeu (cordee/src/ui) les demande par window.EffetsCombos.cordee ; sans ce fichier, il garde ses effets simples.
//
// Deux toiles couvrent l'écran : l'une derrière les cartes (les flammes montent sans cacher les nombres), l'autre devant.
// Le jeu dit où et quand ; ce fichier dit à quoi cela ressemble. Rien ici ne retarde le jeu.
import { clair, css } from "./couleurs.js";
import { borne, chargerImages, hasard, parmi, Rythme, Scene } from "./scene.js";

const PI = Math.PI, ROSE = 0xff8be6;
/** Un style par niveau : la cordée rapporte une part de plus en plus grande de l'objectif (paliers d'effets.json) */
const STYLES = [
  { vif: 0xffd86a, feu: [0xffb648, 0xffffff] },
  { vif: 0xffe08a, feu: [0xffa838, 0xfff0c0] },
  { vif: 0xffb648, feu: [0xff5a14, 0xff9a24] },
  { vif: 0xff5f8a, feu: [0xff1f4a, 0xff7a1f] },
  { vif: 0xa67bff, feu: [0x5b2bff, 0x2fa8ff] },
  { vif: 0xffd75e, feu: [0xff8a12, 0xffc02e] },
];
/** Débits par niveau, en particules par seconde */
const FLAMMES = [0, 0, 30, 44, 50, 56], BRAISES = [0, 8, 15, 24, 30, 38];

class Effets {
  async preparer({ derriere, devant }) {
    Object.assign(this, { niv: 0, cartes: [], feux: [], suite: [], dus: { feu: 0, braise: 0 }, prochaine: 1, rayon: 0, halo: 0, dernier: 0, fini: false });
    await chargerImages();
    const f = (this.f = await Scene.creer(derriere, null)), d = (this.d = await Scene.creer(devant, null));
    this.c = { fumee: f.calque(f.monde), feu: f.calque(f.monde), fond: f.calque(f.monde, "add"), devant: d.calque(d.monde), lumiere: d.calque(d.monde, "add") };
    // premier rendu à l'avance : les images partent vers la carte graphique avant la première cordée
    for (const [s, c] of [[f, this.c.fond], [d, this.c.lumiere]]) {
      s.toile.addEventListener("webglcontextlost", () => { Rythme.abandon = true; });
      s.taille(); s.grain(c, "lueur", { x: 0, y: 0, t: 1, vie: 0.01 }); s.rendu.render(s.racine);
      if (s.rendu.gl.getError()) { f.detruire(); d.detruire(); throw new Error("programme refusé par la carte graphique"); }
    }
    return this;
  }
  get style() { return STYLES[this.niv]; }
  plusTard(attente, f) { this.suite.push([attente, f]); }
  /** Où est un élément de la page, en ce moment */
  lieu(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.width, h: r.height }; }
  /** Le rectangle qui entoure les cartes de la cordée */
  get rangee() {
    const L = this.cartes.filter((el) => el.isConnected).map((el) => this.lieu(el));
    if (!L.length) return { x: this.d.w / 2, y: this.d.h * 0.45, l: 200, h: 120, vide: true };
    const g = Math.min(...L.map((q) => q.x - q.l / 2)), dr = Math.max(...L.map((q) => q.x + q.l / 2));
    return { x: (g + dr) / 2, y: L[0].y, l: dr - g, h: L[0].h };
  }

  // ── La cordée se forme ───────────────────────────────────────────────────

  /** Les cartes s'encordent : un courant passe de l'une à l'autre. double : le deuxième type d'une double cordée */
  encorder(cartes, double = false) {
    const { f, d, c } = this, st = double ? { vif: ROSE, feu: [0xff4fc8, 0xffffff] } : this.style;
    this.cartes = [...cartes];
    this.cartes.forEach((el, i) => this.plusTard(i * 0.075, () => {
      const q = this.lieu(el), suivante = this.cartes[i + 1];
      f.grain(c.fond, "lueur", { x: q.x, y: q.y, t: q.h * 1.4, vers: q.h * 2.6, vie: 0.6, teinte: st.vif, alpha: 0.75, eclot: true });
      f.grain(c.fond, "onde", { x: q.x, y: q.y, t: q.h * 0.8, vers: q.h * 2, vie: 0.45, teinte: st.vif, alpha: 0.4, eclot: true });
      this.jet(d, c.lumiere, q.x, q.y - q.h * 0.42, 7, [st.vif, 0xffffff], 330);
      if (suivante) { const s = this.lieu(suivante); this.arc(q.x, q.y, s.x, s.y, st.vif, 0.8); }
    }));
  }
  /** Un arc électrique tendu entre deux points */
  arc(x0, y0, x1, y1, teinte, alpha = 1, calque = this.c.lumiere) {
    const L = Math.max(30, Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i < 3; i++) {
      const a = { x: (x0 + x1) / 2 + hasard(-3, 3), y: (y0 + y1) / 2 + hasard(-3, 3), t: L * 1.08, tour: Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? PI : 0), vie: 0.15, attente: i * 0.08, teinte: i === 1 ? 0xffffff : clair(teinte, 0.4), alpha: alpha * (1 - i * 0.2) };
      (calque === this.c.lumiere ? this.d : this.f).grain(calque, "foudre", a);
    }
  }
  jet(s, calque, x, y, n, teintes, vitesse, eventail = PI) {
    for (let i = Rythme.nombre(n); i--;) {
      const a = -PI / 2 + hasard(-eventail, eventail), v = vitesse * hasard(0.3, 1.2);
      s.grain(calque, "trait", { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, poids: 620, frein: 1.4, file: true, t: hasard(16, 40), vers: 8, vie: hasard(0.35, 0.8), teinte: parmi(teintes) });
    }
  }

  // ── Les gains ────────────────────────────────────────────────────────────

  /** Une gerbe décrite dans effets.json (nombre, couleurs, vitesse, tailles, ondes) */
  gerbe({ eclat: e, ondes }, x, y, force) {
    const { d, c } = this, teintes = e.couleurs.map(css), n = e.nombre * force;
    for (let i = Rythme.nombre(n * 0.9); i--;) {
      const a = hasard(0, 2 * PI), v = hasard(0.25, 1.15) * e.vitesse * force;
      d.grain(c.lumiere, "trait", { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - e.elan, poids: e.gravite, frein: 1.5, file: true, t: hasard(...e.taille), vers: 6, vie: e.duree * hasard(0.6, 1.2), teinte: parmi(teintes) });
    }
    for (let i = Rythme.nombre(n * 0.3); i--;) { const a = hasard(0, 2 * PI), q = e.vitesse * force * hasard(0.03, 0.2), t = hasard(...e.taille) * 1.5; d.grain(c.lumiere, "etoile", { x: x + Math.cos(a) * q, y: y + Math.sin(a) * q, t: t * 0.3, vers: t, vie: hasard(0.2, 0.45), attente: hasard(0, 0.16), tour: hasard(0, 1), vrille: hasard(-3, 3), teinte: clair(parmi(teintes), 0.4) }); }
    if (e.nombre >= 26) d.grain(c.lumiere, "etoile8", { x, y, t: e.taille[1] * 2, vers: e.taille[1] * 6 * force, vie: 0.38, tour: 0.2, vrille: 1, teinte: clair(teintes[0], 0.5), alpha: 0.8 });
    for (const o of ondes) { const lueur = o.image === "lueur", t = Math.min(o.taille, 190) * force; d.grain(c.lumiere, lueur ? "lueur" : "onde", { x, y, t: t * 0.3, vers: t * 1.35, vie: o.duree * 0.8, teinte: css(o.couleur), alpha: lueur ? 0.5 : 0.45, eclot: true }); }
  }
  /** La traînée d'un point lumineux qui vient d'aller de (x0, y0) à (x1, y1) */
  traine(x0, y0, x1, y1, couleurs, taille) {
    const { d, c } = this, teintes = couleurs.map(css), n = borne(Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (taille * 0.45)), 1, Math.max(2, Math.round(9 * Rythme.part)));
    for (let i = 1; i <= n; i++) { const k = i / n, t = taille * 1.9; d.grain(c.lumiere, "lueur", { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, t, vers: t * 0.12, vie: 0.3, teinte: teintes[0], alpha: 0.6 }); }
    d.grain(c.lumiere, "etoile", { x: x1, y: y1, t: taille * 2.6, vers: taille, tour: hasard(0, 6), vie: 0.09, teinte: clair(teintes[1], 0.5) });
    this.jet(d, c.lumiere, x1, y1, 0.8, teintes, 130);
  }
  /** Un compagnon multiplie le coef : la foudre va de lui jusqu'au calcul */
  foudroyer(x0, y0, x1, y1) {
    const { d, c } = this;
    this.arc(x0, y0, x1, y1, 0xffd23d);
    for (const [x, y] of [[x0, y0], [x1, y1]]) d.grain(c.lumiere, "etoile8", { x, y, t: 50, vers: 190, vie: 0.3, tour: hasard(0, 1), vrille: 2, teinte: 0xfff0b0, alpha: 0.85 });
    this.jet(d, c.lumiere, x1, y1, 16, [0xffd23d, 0xffffff], 520);
  }
  /** Une carte qui ne rapporte rien : elle part en fumée */
  fumer(el, n = 5) {
    const q = this.lieu(el);
    for (let i = Rythme.nombre(n); i--;) { const t = q.l * hasard(0.7, 1.2); this.f.grain(this.c.fumee, parmi(["fumee0", "fumee1"]), { x: q.x + hasard(-0.5, 0.5) * q.l, y: q.y - q.h * hasard(0.2, 0.5), vx: hasard(-20, 20), vy: hasard(-90, -35), t, vers: t * 1.8, vie: hasard(0.8, 1.4), tour: hasard(0, 6), vrille: hasard(-0.8, 0.8), teinte: 0xa79bc4, alpha: 0.4, monte: 0.15 }); }
  }

  // ── Le calcul s'emballe ──────────────────────────────────────────────────

  /** Le niveau atteint par la cordée en cours, de 0 à 5 */
  niveau(n) {
    if (n === this.niv) return;
    const avant = this.niv;
    this.niv = n;
    if (n > avant) this.palier(n);
    else if (avant > 1) for (const el of this.cartes) if (el.isConnected) this.fumer(el, 2);
  }
  palier(n) {
    const { f, d, c } = this, st = STYLES[n], q = this.rangee, R = Math.min(q.h * (1.6 + n * 0.25), 330);
    f.grain(c.fond, "rayons", { x: q.x, y: q.y, t: R * 1.6, vers: R * (3.4 + n * 0.3), vrille: 0.5, vie: 0.75, teinte: st.vif, alpha: 0.6, eclot: true });
    f.grain(c.fond, "onde", { x: q.x, y: q.y, t: R * 0.6, vers: R * 3, vie: 0.6, teinte: st.vif, alpha: 0.4, eclot: true });
    for (const el of this.cartes) { const k = this.lieu(el); this.jet(d, c.lumiere, k.x, k.y - k.h / 2, 5 + n * 2, [st.vif, ...st.feu, 0xffffff], 380 + n * 50, 0.9); }
    if (n >= 2) for (let i = Rythme.nombre(8 + n * 3); i--;) this.flamme(1.15, hasard(0, 0.2));
    if (n >= 3) this.eclair();
    if (n >= 4) for (let i = 0; i < 4; i++) this.plusTard(0.1 + i * 0.13, () => this.fusee());
  }
  /** Une flamme derrière la cordée ; de : l'élément qui brûle, à la place d'une de ses cartes */
  flamme(k = 1, attente = 0, de = null, st = STYLES[Math.max(2, this.niv)]) {
    const { f, c } = this, el = de || parmi(this.cartes);
    if (!el || !el.isConnected) return;
    const q = this.lieu(el), bord = !de && Math.random() < 0.4, t = (de ? Math.max(46, q.h * 1.7) : q.h * (1.05 + this.niv * 0.09)) * hasard(0.75, 1.2) * k, g = Math.random() < 0.5 ? -1 : 1;
    const x = q.x + (bord ? g * q.l * 0.56 : hasard(-0.55, 0.55) * q.l), y = de ? q.y - q.h / 2 - t * 0.24 : bord ? q.y + hasard(-0.1, 0.12) * q.h : q.y - q.h * hasard(0.32, 0.48);
    const p = { x, y, vx: hasard(-14, 14), vy: -t * hasard(0.15, 0.5), tour: hasard(-0.13, 0.13), vie: hasard(0.5, 0.85), feu: true, attente };
    // le bord des flammes garde sa couleur, seul le cœur s'additionne et devient lumineux
    f.grain(c.feu, "feu00", { ...p, t: t * 0.9, vers: t * 1.1, large: 1.35, teinte: st.feu[0], alpha: 0.85 });
    f.grain(c.fond, "feu00", { ...p, t: t * 0.5, vers: t * 0.72, large: 1.3, teinte: st.feu[1], alpha: 0.62 });
  }
  braise() {
    const { f, d, c } = this, st = this.style, q = this.rangee, t = hasard(7, 19), devant = Math.random() < 0.35;
    (devant ? d : f).grain(devant ? c.lumiere : c.fond, Math.random() < 0.3 ? "etincelle" : "lueur", { x: q.x + hasard(-0.6, 0.6) * q.l, y: q.y + hasard(-0.5, 0.5) * q.h, vx: hasard(-40, 40), vy: hasard(-190, -60), frein: 0.4, t, vers: t * 0.3, vie: hasard(0.8, 1.6), teinte: parmi([st.vif, ...st.feu]) });
  }
  /** Un éclair tombe du ciel sur une carte, derrière elle */
  eclair() {
    const el = parmi(this.cartes);
    if (!el || !el.isConnected) return;
    const { f, c } = this, st = this.style, q = this.lieu(el), X = q.x + hasard(-0.4, 0.4) * q.l, bas = q.y - q.h * 0.3, haut = Math.max(-20, bas - 460), L = bas - haut;
    for (let i = 0; i < 3; i++) f.grain(c.fond, parmi(["eclair0", "eclair1"]), { x: X + hasard(-6, 6), y: haut + L / 2, t: L * 1.05, vie: 0.13, attente: i * 0.075, tour: hasard(-0.1, 0.1), teinte: i === 1 ? 0xffffff : clair(st.vif, 0.45), large: parmi([-1, 1]) * hasard(0.8, 1.3), alpha: 1 - i * 0.2 });
    f.grain(c.fond, "lueur", { x: X, y: bas, t: q.h, vers: q.h * 1.7, vie: 0.4, teinte: st.vif, alpha: 0.6 });
    this.jet(this.d, c.lumiere, X, bas, 9, [0xffffff, st.vif], 330);
  }
  fusee() {
    const { f, c } = this, st = parmi(STYLES), { w, h } = f, x = hasard(0.12, 0.88) * w, y = hasard(0.14, 0.5) * h, r = borne(Math.min(w, h) * 0.18, 70, 170);
    f.grain(c.fond, "etoile8", { x, y, t: r * 0.6, vers: r * 2.1, vie: 0.35, teinte: st.vif });
    for (let i = Rythme.nombre(26); i--;) { const a = hasard(0, 2 * PI), v = r * hasard(2, 4.6); f.grain(c.fond, "trait", { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 240, frein: 2.2, file: true, t: hasard(18, 42), vers: 10, vie: hasard(0.6, 1.2), teinte: parmi([...st.feu, st.vif]) }); }
  }

  // ── Le total ─────────────────────────────────────────────────────────────

  /** Points et coef se percutent en (x, y) */
  impact(x, y) {
    const { f, d, c, niv } = this, st = this.style, R = borne(Math.min(d.w, d.h) * 0.3, 110, 260) * (0.75 + niv * 0.13);
    d.grain(c.lumiere, "etoile8", { x, y, t: R * 0.9, vers: R * 3, vie: 0.36, tour: 0.2, vrille: 0.9, teinte: clair(st.vif, 0.5), alpha: 0.7 });
    f.grain(c.fond, "rayons", { x, y, t: R, vers: R * 4.4, vrille: 0.4, vie: 1.1, teinte: st.vif, alpha: 0.7, eclot: true });
    for (let i = 0; i < (niv > 2 ? 2 : 1); i++) f.grain(c.fond, "onde", { x, y, t: R * 0.5, vers: R * (3 + i * 1.6), vie: 0.6 + i * 0.15, attente: i * 0.1, teinte: i ? st.feu[0] : st.vif, alpha: 0.5, eclot: true });
    this.jet(d, c.lumiere, x, y, 16 + niv * 13, [st.vif, ...st.feu, 0xffffff], 520 + niv * 90);
    if (niv >= 2) for (let i = Rythme.nombre(8 + niv * 4); i--;) this.flamme(1.35, hasard(0, 0.25));
    if (niv >= 3) for (let i = 0; i < 2; i++) this.plusTard(0.1 + i * 0.42, () => this.eclair());
    if (niv >= 4) for (let i = 0; i < 4 + (niv - 4) * 4; i++) this.plusTard(0.15 + i * 0.14, () => this.fusee());
  }
  /** Un élément de la page prend feu pendant quelques secondes (la jauge pleine) */
  embraser(el, duree) { this.feux.push({ el, reste: duree, du: 0, st: STYLES[5] }); }

  // ── À chaque image ───────────────────────────────────────────────────────

  /** t en millisecondes ; vrai tant qu'il reste quelque chose à montrer */
  image(t) {
    if (this.fini) return false;
    const ms = t - this.dernier, dt = borne(ms / 1000, 0, 0.05), { f, d, c, niv, dus } = this;
    this.dernier = t;
    if (!f.taille() || !d.taille()) return false;
    const pretes = [];
    this.suite = this.suite.filter((x) => (x[0] -= dt) > 0 || !pretes.push(x[1]));
    for (const faire of pretes) faire();
    if (niv) {
      dus.feu += dt * FLAMMES[niv] * Rythme.part; while (dus.feu >= 1) { dus.feu--; this.flamme(); }
      dus.braise += dt * BRAISES[niv] * Rythme.part; while (dus.braise >= 1) { dus.braise--; this.braise(); }
      if ((this.halo -= dt) < 0) { this.halo = 0.35; const q = this.rangee; f.grain(c.fond, "lueur", { x: q.x, y: q.y, t: q.h * 2.6, vers: q.h * 2.9, large: borne((q.l / q.h) * 0.75, 1, 4), vie: 1.1, monte: 0.45, teinte: this.style.feu[0], alpha: 0.16 + niv * 0.05 }); }
      if (niv >= 3 && (this.prochaine -= dt) < 0) { this.prochaine = hasard(0.9, 1.9); this.eclair(); }
      if (niv >= 3 && (this.rayon -= dt) < 0) { this.rayon = 0.9; const q = this.rangee; f.grain(c.fond, "rayons", { x: q.x, y: q.y, t: q.h * 4, vers: q.h * 5, vrille: 0.3, tour: hasard(0, 6), vie: 1.8, monte: 0.4, teinte: this.style.vif, alpha: 0.22 }); }
    }
    this.feux = this.feux.filter((x) => { x.du += dt * 34 * Rythme.part; while (x.du >= 1) { x.du--; this.flamme(1, 0, x.el, x.st); } return (x.reste -= dt) > 0; });
    f.avancer(dt); d.avancer(dt);
    for (const s of [f, d]) if (s.vives.length) s.dessiner(); else s.cacher();
    const actif = niv > 0 || this.suite.length > 0 || this.feux.length > 0 || f.vives.length + d.vives.length > 0;
    if (actif) Rythme.mesure(ms);
    if (Rythme.abandon) { this.arreter(); return false; }
    return actif;
  }
  /** Tout s'éteint d'un coup : on quitte l'écran de jeu */
  vider() { this.niv = 0; this.cartes = []; this.feux = []; this.suite = []; this.f.avancer(9); this.d.avancer(9); }
  arreter() { if (this.fini) return; this.fini = true; this.f.detruire(); this.d.detruire(); }
}

export const creerCordee = (o) => new Effets().preparer(o);

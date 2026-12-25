import * as THREE from "three";
import { images, objet } from "../monde/modeles.ts";
import { MAIN, borne, doux, v } from "../monde/outils.ts";
import { CADRE, POSES, griser, peindre, traits } from "./dessin.ts";
import type { NomPose } from "./dessin.ts";

const BLANC = "#f6f4ea", GROS = 220, FIN = 560;
const texture = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
/** M. Malice : un dessin à la craie, sans épaisseur. De face, il remplit le couloir ; de profil, il n'est plus qu'un trait. */
export class Malice {
  readonly objet = new THREE.Group(); private plan: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; private trait: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>; private vues = new Map<NomPose, THREE.CanvasTexture[]>(); private nom: NomPose = "debout"; private temps = 0; private image0 = -1; calme = false; /** Il grandit d'un coup quand il bondit. */ elan = 1; private trajet: { p: THREE.Vector3[]; i: number; vite: number; fin?: () => void; pose?: NomPose } | null = null; private vire: { de: number; a: number; t: number; d: number; fin?: () => void } | null = null; private poudre: THREE.Points; private grains: Float32Array; private vie: Float32Array; private miroir = 1; /** Ce qu'il porte : un carton, un sac. */ readonly mains = new THREE.Group(); /** De 1 (debout) à 0 (plié, prêt à glisser sous une porte). */ pli = 1; quand: { pas?: () => void } = {}; private pas = 0;
  constructor() {
    this.plan = new THREE.Mesh(new THREE.PlaneGeometry(CADRE.l, CADRE.h).translate(0, CADRE.h / 2, 0), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, alphaTest: .02, fog: false })); this.trait = new THREE.Mesh(new THREE.BoxGeometry(.014, 2.3, .014).translate(0, 1.15, 0), new THREE.MeshBasicMaterial({ color: 0xf6f4ea, transparent: true, depthWrite: false }));
    const n = 70, g = new THREE.BufferGeometry(); this.grains = new Float32Array(n * 3); this.vie = new Float32Array(n); g.setAttribute("position", new THREE.BufferAttribute(this.grains, 3)); this.poudre = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xf2f0e2, size: .022, transparent: true, opacity: .7, depthWrite: false })); this.poudre.frustumCulled = false; this.plan.renderOrder = 3; this.objet.add(this.plan, this.trait, this.mains); this.objet.visible = false;
  }
  get poussiere(): THREE.Object3D { return this.poudre; } get p(): THREE.Vector3 { return this.objet.position; } get visible(): boolean { return this.objet.visible; } get marche(): boolean { return !!this.trajet; }
  private vue(n: NomPose): THREE.CanvasTexture[] {
    let l = this.vues.get(n); if (!l) { /* De tout près, il faut des traits plus fins. */ const t = traits(POSES[n]), E = n === "pres" ? FIN : GROS; l = [1, 2, 3].map((g) => { const c = document.createElement("canvas"); c.width = Math.round(CADRE.l * E); c.height = Math.round(CADRE.h * E); const k = c.getContext("2d")!; peindre(k, c.width, c.height, t, { e: E, graine: g }); griser(k, c.width, c.height, E === FIN ? 1.3 : .75, g); if (n === "pres") { /* De près, un fond sombre : sinon, le néon brille à travers ses yeux. */ const a = POSES.pres.tete; k.save(); k.globalCompositeOperation = "destination-over"; k.fillStyle = "rgba(20,28,24,.86)"; k.translate(c.width / 2 - Math.sin(a) * .25 * E, c.height - (1.9 + .25 * Math.cos(a)) * E); k.rotate(-a); k.beginPath(); k.ellipse(0, 0, .178 * E, .246 * E, 0, 0, 7); k.fill(); k.restore(); } return texture(c); }); this.vues.set(n, l); } return l;
  }
  /** Dessine d'avance les poses dont on aura besoin, pour que rien ne saute. */
  preparer(l: readonly NomPose[]): void { for (const n of l) this.vue(n); }
  pose(n: NomPose): this { this.nom = n; this.image0 = -1; return this; }
  /** Le milieu de son visage. */ get visage(): THREE.Vector3 { return v(this.p.x, this.p.y + 2.13, this.p.z); }
  poser(x: number, z: number, cap: number, y = 0): this { this.p.set(x, y, z); this.objet.rotation.set(0, cap, 0); this.objet.visible = true; this.trajet = this.vire = null; this.pli = 1; this.miroir = 1; this.plan.material.opacity = 1; return this; }
  vers(q: THREE.Vector3): this { this.objet.rotation.y = Math.atan2(q.x - this.p.x, q.z - this.p.z); return this; }
  partir(): void { this.objet.visible = false; this.trajet = this.vire = null; this.mains.clear(); }
  /** Il marche comme sur une feuille : on le voit de côté, bien à plat. */
  aller(l: readonly (readonly [number, number])[], vite: number, fin?: () => void, pose?: NomPose): this { this.trajet = { p: l.map(([x, z]) => v(x, 0, z)), i: 0, vite, fin, pose }; return this; }
  tourner(a: number, d: number, fin?: () => void): this { let e = a - this.objet.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); this.vire = { de: this.objet.rotation.y, a: this.objet.rotation.y + e, t: 0, d, fin }; return this; }
  image(dt: number, oeil: THREE.Vector3): void {
    const o = this.objet; this.temps += dt; this.poudrer(dt); if (!o.visible) return; const w = this.trajet, r = this.vire;
    if (w) { const b = w.p[w.i]!, d = b.clone().sub(this.p).setY(0), l = d.length(), s = w.vite * dt; if (l > .01) { const a = Math.atan2(d.x, d.z), c = v(oeil.x - this.p.x, 0, oeil.z - this.p.z), g = Math.sign(d.x * c.z - d.z * c.x) || 1; let e = a + g * -Math.PI / 2 - o.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); o.rotation.y += e * Math.min(1, dt * 9); this.miroir = g; } if (l <= s) { this.p.copy(b); if (++w.i >= w.p.length) { this.trajet = null; this.pose("debout"); w.fin?.(); } } else this.p.addScaledVector(d, s / l); if ((this.pas += s) > .8) { this.pas = 0; this.quand.pas?.(); } if (this.trajet) { const k = Math.floor(this.temps * w.vite * 1.15) % 2, n = (w.pose === "carton" ? k ? "carton2" : "carton" : k ? "marche2" : "marche1") as NomPose; if (n !== this.nom) this.pose(n); } }
    if (r) { r.t = Math.min(1, r.t + dt / r.d); o.rotation.y = r.de + (r.a - r.de) * doux(r.t); if (r.t >= 1) { this.vire = null; r.fin?.(); } }
    const i = this.calme ? 0 : Math.floor(this.temps * 5.5) % 3; if (i !== this.image0) { this.image0 = i; this.plan.material.map = this.vue(this.nom)[i]!; this.plan.material.needsUpdate = true; }
    const face = Math.abs(Math.sin(Math.atan2(oeil.x - this.p.x, oeil.z - this.p.z) - o.rotation.y - Math.PI / 2)); this.plan.scale.set(this.miroir, 1, 1); this.trait.material.opacity = borne(1 - face * 5, 0, .95); o.scale.setScalar(this.elan); o.scale.y *= .02 + .98 * this.pli; this.plan.material.color.setScalar(.92);
  }
  /** Un nuage de craie, là où il est passé. */
  souffler(q: THREE.Vector3, n = 70, large = .9): void { for (let i = 0, k = 0; i < this.vie.length && k < n; i++) if (this.vie[i]! <= 0 || n >= 70) { this.vie[i] = .6 + Math.random() * 1.6; this.grains.set([q.x + (Math.random() - .5) * large, q.y + Math.random() * large * 1.4, q.z + (Math.random() - .5) * large], i * 3); k++; } }
  private poudrer(dt: number): void { const g = this.grains, w = this.vie; if (this.objet.visible && Math.random() < dt * (this.trajet ? 26 : 7)) { const a = this.objet.rotation.y, s = (Math.random() - .5) * .8, i = w.findIndex((x) => x <= 0); if (i >= 0) { w[i] = 1.4; g.set([this.p.x + Math.cos(a) * s, .3 + Math.random() * 1.9 * this.pli, this.p.z - Math.sin(a) * s], i * 3); } } for (let i = 0; i < w.length; i++) { w[i]! -= dt; if (w[i]! <= 0) g[i * 3 + 1] = -9; else { g[i * 3 + 1] = Math.max(.01, g[i * 3 + 1]! - dt * .42); g[i * 3]! += Math.sin(this.temps * 2 + i) * dt * .05; } } this.poudre.geometry.getAttribute("position").needsUpdate = true; }
}

interface Ligne { x: number; y: number; l: number; h: number; k: number; vite: number; fin?: () => void; attend: number }
/** De la craie qui écrit toute seule. Le texte est peint d'avance, puis découvert de gauche à droite, avec le bâton de craie au bout. */
export class Ardoise {
  readonly objet = new THREE.Group(); private cache = document.createElement("canvas"); private vue = document.createElement("canvas"); private t: THREE.CanvasTexture; private lignes: Ligne[] = []; private baton = objet("craie", 0, 0, .03, 1.5); readonly l: number; readonly h: number; private e: number; calme = false; quand: { trait?: () => void } = {}; /** Sur un mur clair, une ombre derrière la craie : elle reste lisible. */ ombre = false; private bruit = 0; private temps = 0; readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  constructor(l: number, h: number, e = 230) {
    this.l = l; this.h = h; this.e = e; for (const c of [this.cache, this.vue]) { c.width = Math.round(l * e); c.height = Math.round(h * e); } this.t = texture(this.vue); this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: this.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide })); this.mesh.material.color.setScalar(.9); this.mesh.renderOrder = 2; this.baton.visible = false; this.baton.rotation.set(.9, .2, -.6); this.objet.add(this.mesh, this.baton);
  }
  poser(x: number, y: number, z: number, cap: number): this { this.objet.position.set(x, y, z); this.objet.rotation.y = cap; return this; }
  vider(): this { for (const c of [this.cache, this.vue]) c.getContext("2d")!.clearRect(0, 0, c.width, c.height); this.lignes = []; this.t.needsUpdate = true; this.baton.visible = false; return this; }
  get occupee(): boolean { return this.lignes.length > 0; }
  /** x, y : du haut à gauche, en mètres. taille : hauteur des lettres. Renvoie la largeur écrite. */
  ecrire(t: string, x: number, y: number, taille: number, o: { vite?: number; couleur?: string; milieu?: boolean; large?: number; attend?: number; fin?: () => void; aussitot?: boolean } = {}): number {
    const c = this.cache.getContext("2d")!, e = this.e; let s = taille * e; do c.font = `${s}px ${MAIN}`; while (o.large && c.measureText(t).width > o.large * e && (s *= .96) > 8); const w = c.measureText(t).width, X = (o.milieu ? x * e - w / 2 : x * e), Y = y * e, l = Math.ceil(w + s * .3), h = Math.ceil(s * 1.5), z = document.createElement("canvas"); z.width = Math.max(1, l); z.height = Math.max(1, h);
    const q = z.getContext("2d")!; q.font = c.font; q.fillStyle = o.couleur ?? BLANC; q.textBaseline = "middle"; q.fillText(t, s * .15, h / 2); q.globalAlpha = .35; q.fillText(t, s * .15 + 1.5, h / 2 + 1); q.globalAlpha = 1; griser(q, l, h, .6, t.length); if (this.ombre) { q.globalCompositeOperation = "destination-over"; q.filter = `blur(${s * .09}px)`; q.fillStyle = q.strokeStyle = "rgba(28,20,10,.8)"; q.lineWidth = s * .1; q.strokeText(t, s * .15, h / 2); q.fillText(t, s * .15, h / 2); } c.drawImage(z, X - s * .15, Y - h / 2); const n: Ligne = { x: X - s * .15, y: Y - h / 2, l, h, k: 0, vite: o.vite ?? 1.1, fin: o.fin, attend: o.attend ?? 0 }; if (o.aussitot || this.calme) { this.montrer(n, 1); o.fin?.(); } else this.lignes.push(n); return w / e;
  }
  /** Barrer d'un grand trait. */
  barrer(x: number, y: number, w: number): void { for (const q of [this.cache, this.vue]) { const c = q.getContext("2d")!; c.strokeStyle = BLANC; c.lineWidth = .02 * this.e; c.beginPath(); c.moveTo(x * this.e, y * this.e); c.lineTo((x + w) * this.e, (y - .03) * this.e); c.stroke(); } this.t.needsUpdate = true; }
  private montrer(n: Ligne, k: number): void { const a = Math.floor(n.x + n.l * n.k), b = Math.ceil(n.x + n.l * k), x = Math.max(0, a), l = Math.min(this.vue.width, b) - x, y = Math.max(0, Math.floor(n.y)), h = Math.min(this.vue.height - y, n.h); n.k = k; if (l > 0 && h > 0) this.vue.getContext("2d")!.drawImage(this.cache, x, y, l, h, x, y, l, h); this.t.needsUpdate = true; }
  image(dt: number): void {
    this.temps += dt; const n = this.lignes[0]; if (!n) { this.baton.visible = false; return; } if (n.attend > 0) { n.attend -= dt; return; }
    const e = this.e, k = Math.min(1, n.k + dt * n.vite * e / Math.max(e * .3, n.l)); this.montrer(n, k); this.baton.visible = true; this.baton.position.set((n.x + n.l * k) / e - this.l / 2, this.h / 2 - (n.y + n.h * (.5 + .22 * Math.sin(this.temps * 26))) / e, .03); if ((this.bruit -= dt) < 0) { this.bruit = .16; this.quand.trait?.(); } if (k >= 1) { this.lignes.shift(); n.fin?.(); }
  }
}

/** Ce qui cache l'élève : de la tôle, une planche, un rideau, des ballons. On ne voit dehors que par un trou. */
export class Fente {
  readonly mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); private k = 0; but = 0; private vues = new Map<string, THREE.CanvasTexture>(); private temps = 0; calme = false; oeil: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; private regard = 0; /** L'œil qui se colle à la fente. */ epie = 0;
  constructor() {
    this.mesh.renderOrder = 60; this.mesh.visible = false; const c = document.createElement("canvas"); c.width = 512; c.height = 512; const q = c.getContext("2d")!, r = 238; q.fillStyle = "#f3f1e4"; q.beginPath(); q.ellipse(256, 256, r, r * .82, 0, 0, 7); q.fill(); q.strokeStyle = "rgba(20,30,26,.35)"; q.lineWidth = 3; for (let i = 0; i < 46; i++) { q.beginPath(); q.moveTo(30 + i * 10, 40 + (i * 37) % 60); q.lineTo(i * 10 - 20, 470 - (i * 23) % 60); q.stroke(); } q.fillStyle = "#0b1210"; q.beginPath(); q.arc(256, 262, 92, 0, 7); q.fill(); q.fillStyle = "#f3f1e4"; q.beginPath(); q.arc(290, 226, 24, 0, 7); q.fill(); griser(q, 512, 512, .9);
    this.oeil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, depthTest: false, depthWrite: false, fog: false })); this.oeil.renderOrder = 59; this.oeil.visible = false;
  }
  private vue(g: string): THREE.CanvasTexture {
    const deja = this.vues.get(g); if (deja) return deja; const L = 1280, H = 800, c = document.createElement("canvas"); c.width = L; c.height = H; const q = c.getContext("2d")!, mat = (n: string, teinte: string, k = .5) => { q.fillStyle = q.createPattern(images.get(n)!, "repeat")!; q.fillRect(0, 0, L, H); q.globalCompositeOperation = "multiply"; q.fillStyle = teinte; q.fillRect(0, 0, L, H); q.globalCompositeOperation = "source-over"; q.fillStyle = `rgba(0,0,0,${k})`; q.fillRect(0, 0, L, H); }, trou = (f: () => void, flou: number) => { q.globalCompositeOperation = "destination-out"; q.filter = `blur(${flou}px)`; q.fillStyle = "#000"; f(); q.filter = "none"; q.globalCompositeOperation = "source-over"; };
    if (g === "fentes") { mat("metal", "#1d3a2f", .45); for (let i = 0; i < 4; i++) { const y = 175 + i * 122; q.fillStyle = "rgba(170,200,180,.16)"; q.fillRect(120, y + 74, 1040, 7); trou(() => { q.beginPath(); q.roundRect(118, y, 1044, 74, 26); q.fill(); }, 5); } }
    if (g === "bas") { mat("bois", "#4a2c18", .6); q.fillStyle = "rgba(255,210,150,.1)"; q.fillRect(0, 286, L, 6); trou(() => q.fillRect(-20, 296, L + 40, 420), 9); }
    if (g === "bord") { mat("bois", "#3a2a22", .62); for (let i = 0; i < 9; i++) { q.fillStyle = `rgba(0,0,0,${i % 2 ? .3 : .05})`; q.fillRect(i * 62, 0, 62, H); } trou(() => { q.beginPath(); q.moveTo(590, -20); q.lineTo(L + 20, -20); q.lineTo(L + 20, H + 20); q.lineTo(560, H + 20); q.fill(); }, 8); trou(() => { q.fillStyle = "rgba(0,0,0,0)"; }, 0); }
    if (g === "rond") { q.fillStyle = "#07090a"; q.fillRect(0, 0, L, H); for (const [x, y, r, k] of [[150, 160, 250, "#5a2a16"], [1120, 120, 280, "#57301a"], [90, 640, 280, "#3a2016"], [1180, 680, 290, "#5a2a16"], [640, 860, 250, "#46261a"], [600, -120, 270, "#331c14"]] as const) { const d = q.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); d.addColorStop(0, k); d.addColorStop(1, "#080505"); q.fillStyle = d; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.strokeStyle = "rgba(0,0,0,.6)"; q.lineWidth = 8; q.beginPath(); q.ellipse(x, y, r * .35, r, .4, 0, 7); q.stroke(); } trou(() => { q.beginPath(); q.ellipse(640, 395, 360, 205, 0, 0, 7); q.fill(); }, 14); }
    const t = texture(c); this.vues.set(g, t); return t;
  }
  montrer(g: "fentes" | "bas" | "bord" | "rond" | null): void { this.but = g ? 1 : 0; if (g) { this.mesh.material.map = this.vue(g); this.mesh.material.needsUpdate = true; this.k = Math.max(this.k, .01); } else this.epie = 0; }
  image(dt: number, c: THREE.PerspectiveCamera): void {
    this.temps += dt; this.k = borne(this.k + (this.but ? dt * 1.6 : -dt * 2.4), 0, 1); const m = this.mesh; m.visible = this.k > 0; if (!m.visible) { this.oeil.visible = false; return; } const d = .3, h = 2 * Math.tan(c.fov * Math.PI / 360) * d, w = h * c.aspect, L = Math.max(w, h * 1.6), z = doux(this.k), s = this.calme ? 0 : Math.sin(this.temps * 1.7) * .006; m.position.set(0, h * s + h * .5 * (1 - z), -d); m.scale.set(L * 1.08 + (1 - z) * L * .5, Math.max(h, L / 1.6 * .8) * 1.08 + (1 - z) * h * .5, 1); m.material.opacity = Math.min(1, this.k * 3);
    this.regard += (this.epie - this.regard) * Math.min(1, dt * 14); const o = this.oeil; o.visible = this.regard > .02; if (o.visible) { o.position.set(Math.sin(this.temps * 1.3) * .012, .006, -d - .02); o.scale.setScalar(h * (.3 + .95 * this.regard)); o.material.opacity = Math.min(1, this.regard * 1.6); }
  }
}

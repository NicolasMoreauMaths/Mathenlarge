// Le monde en 3D : le port, le canyon, les rencontres et la remontée. L'interface lui dit quoi montrer ; il rend la main quand c'est fait.
import * as T from "three";
import { CREATURES, type Creature } from "../contenu/creatures.ts";
import { GARDIENS } from "../contenu/gardiens.ts";
import type { Rencontre } from "../moteur/plongee.ts";
import { Hasard } from "../moteur/hasard.ts";
import { Banc, ECART, PAS, route, sol, troncon } from "./canyon.ts";
import { Bulles, ciel, mer, neige, rayons } from "./effets.ts";
import { Ressources, U, ecriteau, grappin, type Bete } from "./ressources.ts";

export interface Cadre { x: number; y: number; l: number; h: number }      // place laissée libre par les panneaux, en pixels
interface Ambiance { brume: string; dens: number; ciel: string; bas: string; hemi: number; soleil: number; caus: number; rais: number; phare: number; neige: number }
const AMB: Ambiance[] = [
  { brume: "#22a7c6", dens: .0125, ciel: "#d8fbff", bas: "#4a90a0", hemi: 1.75, soleil: 2.5, caus: 1, rais: 1, phare: 0, neige: .35 },
  { brume: "#0e5f95", dens: .0165, ciel: "#8fd2f2", bas: "#1b4f7c", hemi: 1.7, soleil: 1.1, caus: .3, rais: .5, phare: 35, neige: .5 },
  { brume: "#0a2550", dens: .02, ciel: "#6d8fd8", bas: "#1c2c66", hemi: 1.25, soleil: .3, caus: 0, rais: 0, phare: 130, neige: .7 },
  { brume: "#030a18", dens: .026, ciel: "#5673a8", bas: "#141a38", hemi: .75, soleil: .1, caus: 0, rais: 0, phare: 190, neige: .85 },
];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t, doux = (t: number) => t * t * (3 - 2 * t), borne = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** Passage des valeurs de lumière aux valeurs d'écran, pour les portraits relus depuis la carte graphique. */
const GAMMA = Uint8Array.from({ length: 256 }, (_, i) => { const v = i / 255; return Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); });
const PORT = new T.Vector3(-900, 0, 0), COLONNE = new T.Vector3(900, 0, 0);
interface Pince { l: T.Mesh[]; but: T.Vector3[]; pris: Set<number>; file: Promise<void>; g: ReturnType<typeof grappin>; cable: T.Mesh; k: number; vers: T.Vector3; ouvert: number; bas: number; px: number }
type Vue = "port" | "suivre" | "choix" | "objet" | "colonne";

export class Monde {
  readonly rendu: T.WebGLRenderer; readonly scene = new T.Scene(); readonly camera = new T.PerspectiveCamera(50, 1, .3, 900); r!: Ressources; vitesse = 1; doux = false;
  onPerle: () => void = () => {}; onSon: (n: string, v?: number) => void = () => {};
  private hemi = new T.HemisphereLight(0xffffff, 0x446688, 2); private soleil = new T.DirectionalLight(0xfff0d0, 2); private spot = new T.SpotLight(0xe8f6ff, 0, 75, .62, .7, 1.2); private proche = new T.PointLight(0xa8e4ff, 0, 26, 1.4); private projo = new T.PointLight(0xffffff, 0, 34, 1.3);
  private sub = new T.Group(); private corps = new T.Group(); private helice!: T.Object3D; private peinture!: T.MeshStandardMaterial;
  private flocons = neige(650); private rais = rayons(); private bulles = new Bulles(); private portG = new T.Group(); private colG = new T.Group(); private canyon = new T.Group(); private scene3 = new T.Group();
  private troncons = new Map<number, T.Group>(); private bancs: Banc[] = []; private betes: { b: Bete; bouge?: (t: number, dt: number) => void }[] = []; private perles: { m: T.Object3D; pris: boolean }[] = []; private eclats: { m: T.Object3D; a: T.Vector3; b: T.Vector3; t: number; d: number }[] = [];
  private vue: Vue = "port"; private s = 6; private x = 0; private y = 1; private dx = 0; private dy = 0; private vx = 0; private pointeur = { x: 0, y: 0, la: false }; touches = new Set<string>(); private pilotable = false;
  private oeil = new T.Vector3(); private cible = new T.Vector3(); private oeilV = new T.Vector3(); private cibleV = new T.Vector3(); private coupe = true; private secousse = 0; private roulis = 0;
  private anims: { t: number; d: number; f: (k: number) => void; fini: () => void }[] = []; private zoneF = 0; private zoneVoulue = 0; private graine = 1; private parZone = 4; private fourches = new Set<number>(); private cadre: Cadre | null = null; private dec = { x: 0, y: 0 }; private L = 1; private H = 1; private temps = 0;
  private lent = 0; private img = 0; private pr = 1; private qualite: "auto" | "belle" | "rapide" = "auto"; private rencontre: { objet: T.Object3D; rayon: number; bete?: Bete; centre: T.Vector3 } | null = null; private pivots: T.Object3D[] = []; private regle: { min: number; max: number; pas: number; h: number; laser: T.Object3D } | null = null; private profil = 0; private loupe = 1; private loupeV = 1; private aimant = 1; private morceaux: { mat: T.SpriteMaterial; v: number }[] = []; private photos = new Map<string, string>(); private ralenti = 1; private pince: Pince | null = null; private phares = 1; private guet!: { g: T.Group; lueur: T.SpriteMaterial; corps: T.Group; v: number }; private sursauts = 0;

  constructor(toile: HTMLCanvasElement) {
    this.rendu = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: "high-performance" }); this.rendu.toneMapping = T.ACESFilmicToneMapping; this.rendu.toneMappingExposure = 1.12;
    this.scene.fog = new T.FogExp2(0x22a7c6, .012); this.scene.background = new T.Color(0x22a7c6); this.soleil.position.set(-20, 60, 10);
    this.scene.add(this.hemi, this.soleil, this.soleil.target, this.flocons, this.rais.groupe, this.bulles.mesh, this.portG, this.colG, this.canyon, this.scene3, this.sub, this.projo);
  }
  async charger(base: string, avance: (p: number) => void): Promise<void> {
    this.r = await Ressources.charger(base, avance); const s = this.r.sousMarin(); this.helice = s.helice; this.peinture = s.peinture; this.corps.add(s.groupe); this.sub.add(this.corps);
    this.spot.position.set(0, .2, -1.2); this.spot.target.position.set(0, -2.6, -16); this.proche.position.set(0, 1.8, -2.5); this.corps.add(this.spot, this.spot.target, this.proche);
    for (const c of [-1, 1]) { const m = new T.SpriteMaterial({ map: this.r.halo, color: "#ffe9b0", transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending }), h = new T.Sprite(m); h.position.set(c * .42, -.05, -1.35); h.scale.setScalar(1.1); this.corps.add(h); this.morceaux.push({ mat: m, v: .7 }); }
    const h = new Hasard(3), g = [this.r.fige("poisson1"), this.r.fige("poisson2"), this.r.fige("poisson3")]; for (let i = 0; i < 4; i++) { const b = new Banc(g[i % 3]!, ["#ffffff", "#fff0c0", "#ffffff", "#a8e8ff"][i]!, 26, h); this.bancs.push(b); this.scene.add(b.mesh); }
    this.batirPort(); this.batirColonne(); this.batirGuet();
  }
  // ─── Écran ───
  taille(l: number, h: number, dpr: number): void { this.L = l; this.H = h; this.pr = this.qualite === "rapide" ? .75 : this.qualite === "belle" ? Math.min(dpr, 2) : Math.min(dpr, 1.6); this.rendu.setPixelRatio(this.pr); this.rendu.setSize(l, h, false); this.camera.aspect = l / h; this.camera.updateProjectionMatrix(); }
  reglerImage(q: "auto" | "belle" | "rapide", dpr: number): void { this.qualite = q; this.taille(this.L, this.H, dpr); }
  cadrer(c: Cadre | null): void { this.cadre = c; }
  viser(x: number, y: number): void { this.pointeur = { x: borne(x, -1, 1), y: borne(y, -1, 1), la: true }; }
  projeter(p: T.Vector3): { x: number; y: number; devant: boolean } { const v = p.clone().project(this.camera); return { x: (v.x + 1) / 2 * this.L, y: (1 - v.y) / 2 * this.H, devant: v.z < 1 }; }
  peindre(c: string): void { this.peinture.color.set(c); }
  reglerAimant(n: number): void { this.aimant = n ? 1.9 : 1; }
  private anim(d: number, f: (k: number) => void = () => {}): Promise<void> { return new Promise((fini) => this.anims.push({ t: 0, d: Math.max(d, .001), f, fini })); }
  attendre(d: number): Promise<void> { return this.anim(d); }

  // ─── Boucle ───
  image(dtReel: number): void {
    const dt = Math.min(dtReel, .06) * this.vitesse; this.temps += dt; U.temps.value = this.temps;
    for (const a of [...this.anims]) { a.t += dt; const k = Math.min(1, a.t / a.d); a.f(k); if (k >= 1) { this.anims.splice(this.anims.indexOf(a), 1); a.fini(); } }
    this.piloter(dt); this.guetter(dt); this.zoneF += (this.zoneVoulue - this.zoneF) * Math.min(1, dt * .9); this.eclairage(); this.placerCamera(dt);
    const k = this.ralenti; for (const { b, bouge } of this.betes) { b.mix.update(dt * k); bouge?.(this.temps, dt); }
    this.helice.rotateY(dt * (6 + Math.abs(this.vx) * 2)); if (this.vue !== "port" && Math.random() < dt * 9) this.bulles.lacher(this.sub.localToWorld(new T.Vector3(0, 0, 1.9)), 1, .3, .12);
    this.bulles.avancer(dt); if (this.vue !== "port" && this.vue !== "colonne") for (const b of this.bancs) { b.mesh.visible = this.zoneF < 2.4; if (b.mesh.visible) b.avancer(this.temps); } else for (const b of this.bancs) b.mesh.visible = false;
    for (const p of this.perles) if (!p.pris) p.m.rotation.y += dt * 2;
    for (const e of [...this.eclats]) { e.t += dt / e.d; const q = Math.min(1, Math.max(0, e.t)); const but = this.sub.position; e.m.position.lerpVectors(e.a, e.b, Math.min(1, q * 2)).lerp(but, doux(Math.max(0, q * 2 - 1))); e.m.scale.setScalar(q < .1 ? q * 10 : 1 - Math.max(0, q - .85) * 5); if (e.t >= 1) { this.scene.remove(e.m); this.eclats.splice(this.eclats.indexOf(e), 1); this.onSon("perle", .35); } }
    this.adapter(dtReel); this.rendu.render(this.scene, this.camera);
  }
  private adapter(dt: number): void { if (this.qualite !== "auto" || this.vitesse !== 1) return; this.lent = this.lent * .97 + dt * .03; if (++this.img % 90) return; const v = this.lent > .03 ? this.pr * .82 : this.lent < .0185 ? Math.min(this.pr * 1.08, Math.min(devicePixelRatio, 1.6)) : this.pr; if (Math.abs(v - this.pr) > .02 && v > .5) { this.pr = v; this.rendu.setPixelRatio(v); this.rendu.setSize(this.L, this.H, false); } }
  private eclairage(): void {
    const z = borne(this.zoneF, 0, 3), i = Math.min(2, Math.floor(z)), k = z - i, a = AMB[i]!, b = AMB[i + 1]!, c = new T.Color(), f = this.scene.fog as T.FogExp2, m = (p: keyof Ambiance) => lerp(a[p] as number, b[p] as number, k), port = this.vue === "port";
    c.set(a.brume).lerp(new T.Color(b.brume), k); if (port) c.set("#f6d3a4"); f.color.copy(c); f.density = port ? .0035 : m("dens"); (this.scene.background as T.Color).copy(c);
    this.hemi.color.set(port ? "#dff3ff" : a.ciel).lerp(new T.Color(port ? "#dff3ff" : b.ciel), k); this.hemi.groundColor.set(port ? "#b98d62" : a.bas).lerp(new T.Color(port ? "#b98d62" : b.bas), k); this.hemi.intensity = port ? 1.5 : m("hemi") * (.22 + .78 * this.phares);
    this.soleil.intensity = port ? 3.4 : m("soleil"); this.soleil.color.set(port ? "#ffd9a0" : "#fff3d8"); const P = port ? PORT : this.sub.position; this.soleil.target.position.copy(P); this.soleil.position.copy(P).add(port ? new T.Vector3(-26, 26, -8) : new T.Vector3(-14, 60, 12)); U.caustique.value = port ? 0 : m("caus") * .8;
    this.rais.force(port ? 0 : m("rais")); this.rais.groupe.position.set(this.camera.position.x * .6, this.camera.position.y, this.camera.position.z); this.spot.intensity = port ? 0 : m("phare") * this.phares; this.proche.intensity = port ? 0 : m("phare") * .1 * this.phares;
    for (const q of this.morceaux) q.mat.opacity = q.v * (port ? .15 : (.35 + z * .2) * this.phares); const u = this.flocons.material.uniforms; this.flocons.visible = !port; u.uForce!.value = m("neige"); (u.uCam!.value as T.Vector3).copy(this.camera.position); u.uPx!.value = this.pr * this.H / 800; u.uMonte!.value = this.vue === "colonne" ? -7 : -.35;
  }
  private piloter(dt: number): void {
    const bob = Math.sin(this.temps * 1.3) * .14, avant = this.dx;
    if (this.pilotable) {
      const t = this.touches, kx = (t.has("droite") ? 1 : 0) - (t.has("gauche") ? 1 : 0), ky = (t.has("haut") ? 1 : 0) - (t.has("bas") ? 1 : 0); if (kx || ky) this.pointeur.la = false;
      if (this.pointeur.la) { this.dx += (this.pointeur.x * 4.4 - this.dx) * Math.min(1, dt * 4.5); this.dy += (this.pointeur.y * 2.6 + .4 - this.dy) * Math.min(1, dt * 4.5); } else { this.dx = borne(this.dx + kx * dt * 9, -4.4, 4.4); this.dy = borne(this.dy + ky * dt * 6, -2.2, 3); }
    } else { this.dx += -this.dx * Math.min(1, dt * 2); this.dy += -this.dy * Math.min(1, dt * 2); }
    this.vx = dt ? (this.dx - avant) / dt : 0;
    if (this.vue === "port") { const o = Math.sin(this.temps * .9 + 1) * .12; this.sub.position.set(PORT.x + this.x, PORT.y + this.y + o, PORT.z + this.s); this.sub.rotation.set(Math.sin(this.temps * .8) * .04, .75, Math.sin(this.temps * .7) * .05); return; }
    if (this.vue === "colonne") { this.sub.position.set(COLONNE.x + this.x, this.y + bob, COLONNE.z); this.sub.rotation.set(.55 + Math.sin(this.temps) * .05, .7, 0); return; }
    this.sub.position.set(this.x + this.dx, route(this.s) + this.y + this.dy + bob, -this.s); this.roulis += (borne(-this.vx * .06, -.5, .5) - this.roulis) * Math.min(1, dt * 5); this.sub.rotation.set(-.08 * (1 - this.profil), -Math.PI / 2 * this.profil + this.roulis * -.6, this.roulis, "YXZ");
    for (const p of this.perles) if (!p.pris && p.m.position.distanceTo(this.sub.position) < 1.9 * this.aimant) { p.pris = true; p.m.visible = false; this.bulles.lacher(p.m.position, 5, 1.2, .12); this.onPerle(); }
  }
  private placerCamera(dt: number): void {
    const S = this.sub.position; let v = 3.2;
    if (this.vue === "suivre") { this.oeilV.set(S.x * .8, S.y + 2.9, S.z + 9.6); this.cibleV.set(S.x * .92, S.y + .4, S.z - 12); v = 6; }
    else if (this.vue === "choix") { const p = this.L / this.H < 1; this.oeilV.set(this.pointeur.la ? this.pointeur.x * .8 : 0, route(this.s) + 4.6, -this.s + (p ? 21 : 12)); this.cibleV.set(0, route(this.s + 30) + 2.2, -this.s - 30); v = 2.4; }
    // Sur un écran étroit, on recule pour garder les deux passages en vue.
    if (this.coupe) { this.oeil.copy(this.oeilV); this.cible.copy(this.cibleV); this.coupe = false; } else { const k = 1 - Math.exp(-dt * v); this.oeil.lerp(this.oeilV, k); this.cible.lerp(this.cibleV, k); }
    this.camera.position.copy(this.oeil);
    if (this.vue !== "port" && this.vue !== "colonne") { const b = sol(this.camera.position.x, -this.camera.position.z) + 1; if (this.camera.position.y < b) this.camera.position.y = b; }
    if (this.secousse > 0) { this.secousse = Math.max(0, this.secousse - dt * 1.6); const q = this.secousse * (this.doux ? .15 : .55); this.camera.position.add(new T.Vector3((Math.random() - .5) * q, (Math.random() - .5) * q, 0)); }
    this.camera.lookAt(this.cible); const c = this.cadre, vx = c ? this.L / 2 - (c.x + c.l / 2) : 0, vy = c ? this.H / 2 - (c.y + c.h / 2) : 0, k = 1 - Math.exp(-dt * 4); this.dec.x += (vx - this.dec.x) * k; this.dec.y += (vy - this.dec.y) * k;
    this.loupe += ((this.vue === "objet" ? this.loupeV : 1) - this.loupe) * k; this.camera.zoom = this.loupe; this.camera.fov = this.vue === "suivre" ? 56 : 50; this.camera.aspect = this.L / this.H; this.camera.setViewOffset(this.L, this.H, this.dec.x, this.dec.y, this.L, this.H);
  }
  /** Distance à laquelle un objet de ce rayon remplit la place libre. */
  private recul(rayon: number): number { const c = this.cadre ?? { x: 0, y: 0, l: this.L, h: this.H }, min = Math.min(c.h, c.l * .95); return rayon * 1.12 / Math.tan(25 * Math.PI / 180) * this.H / Math.max(80, min); }

  // ─── Le port ───
  private batirPort(): void {
    const g = this.portG, r = this.r, p = (n: string, x: number, y: number, z: number, e = 1, ry = 0) => { const o = r.objet(n, e); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }; g.position.copy(PORT); g.add(ciel(), mer());
    p("ile", 13, -.55, -13, 2.6, .4); p("ile", 4, -.62, -17, 1.8, 2.1); p("palmier_a", 18, 0, -15, 1.5, 2); p("palmier_b", 9, 0, -19, 1.45, .5); p("palmier_a", 21, -.1, -10, 1.15, 4); p("palmier_b", 2, 0, -18.5, 1.1, 1);
    p("toit", 13.4, 0, -14, 1.5, .3); p("tonneau", 10.2, 0, -11, 1.1); p("tonneau", 11.4, 0, -10.4, 1, 1); p("caisse", 15.2, 0, -10.8, 1.1, .4); p("coffre", 13.2, 0, -10.6, 1.1, 0); p("bouteille", 9.4, 0, -10.2, 1, 1); p("canon", 17.4, 0, -10, 1, -.6); p("drapeau", 8, 0, -13, 1.3, 1);
    p("ponton", 6.1, -1.4, -7.2, 1, 0); p("ponton", 6.1, -1.4, -2.6, 1, 0); p("tonneau", 7.6, 1.05, -4, .8); p("caisse", 4.9, 1.05, -8, .85, .5); p("barque", 10.6, -.28, -4, 1.3, -.5);
    p("roc_a", -34, -1.4, -52, 2.6, 1); p("roc_c", 40, -1.4, -64, 3.4, 2); p("roc_b", -64, -1.6, -84, 4, .4); p("fantome", -27, -1.2, -64, 1.15, 1.1); p("roche_2", -11, -1.2, -17, 1.5, 1); p("roche_5", -13.4, -1.2, -15, 1.1, 2); p("sable_b", 27, -1.2, -24, 1.5, 1);
    const b = r.bete("dauphin", CREATURES[6]); b.racine.position.set(-16, -3, -26); g.add(b.racine); this.betes.push({ b, bouge: (t) => { const k = (t % 7) / 1.6; b.racine.visible = k < 1 && this.vue === "port"; b.racine.position.set(-20 + k * 13, Math.sin(k * Math.PI) * 4.6 - 1.6, -26); b.racine.rotation.set(0, Math.PI / 2, 0); b.racine.rotateX(-Math.cos(k * Math.PI) * .95); } });
  }
  port(): void {
    this.vider(); this.vue = "port"; this.x = 1.2; this.y = .25; this.s = -1.6; this.dx = this.dy = 0; this.pilotable = false; this.portG.visible = true; this.colG.visible = false; this.canyon.visible = false; this.zoneF = this.zoneVoulue = 0; this.coupe = true; this.projo.intensity = 0; this.cadrerPort(0);
  }
  private cadrerPort(k: number): void { const p = this.L / this.H < 1, e = p ? 1.45 : 1; this.oeilV.set(PORT.x - 7.5 * e + k * 4, 4.4 * e - k * 5.6, 11.5 * e - k * 6); this.cibleV.set(PORT.x + 3.4 - k * 2, 1.4 - k * 2.4, -5.5 + k * 3); }
  /** Le sous-marin s'enfonce, la caméra le suit sous la surface. */
  async plonger(): Promise<void> { this.onSon("eau", .8); this.bulles.lacher(this.sub.position, 40, 2.4, .3); await this.anim(1.9, (k) => { this.y = .25 - doux(k) * 4.6; this.cadrerPort(doux(k)); if (Math.random() < .5) this.bulles.lacher(this.sub.position, 3, 1.6, .25); }); }

  // ─── Le canyon ───
  nouvelle(graine: number, parZone: number): void { this.vider(); this.graine = graine; this.parZone = parZone; this.vue = "suivre"; this.portG.visible = false; this.colG.visible = false; this.canyon.visible = true; this.s = -26; this.x = 0; this.y = 2; this.zoneF = this.zoneVoulue = 0; this.coupe = true; this.fourches = new Set(); this.phares = 1; this.sursauts = 0; this.guet.v = 0; this.preparer(0); }
  private vider(): void { for (const g of this.troncons.values()) { this.canyon.remove(g); (g.userData.jeter as () => void)(); } this.troncons.clear(); this.oter(); this.oterPerles(); }
  private zoneDe(k: number): number { return borne(Math.floor(k / this.parZone), 0, 3); }
  private preparer(k: number): void { for (let i = k - 1; i <= k + 1; i++) if (!this.troncons.has(i)) { const g = troncon(this.r, i, this.zoneDe(i), this.zoneDe(i + 1), this.graine, i < 0 || i % this.parZone !== this.parZone - 1); this.troncons.set(i, g); this.canyon.add(g); } for (const [i, g] of this.troncons) if (i < k - 1) { this.canyon.remove(g); (g.userData.jeter as () => void)(); this.troncons.delete(i); } const h = new Hasard(k * 7 + this.graine); this.bancs.forEach((b, i) => b.centre.set((h.vrai() ? 1 : -1) * (7 + h.suivant() * 9), route(k * PAS + 20 + i * 20) + 5 + h.suivant() * 7, -(k * PAS + 24 + i * 20))); }
  /** Descend jusqu'au prochain embranchement, puis montre ce que cachent les passages. */
  async allerAuChoix(k: number, choix: Rencontre[]): Promise<void> {
    this.preparer(k); this.zoneVoulue = this.zoneDe(k) + (k % this.parZone) / this.parZone * .75; const de = this.s, a = k * PAS + 2; if (this.vue !== "suivre") this.vue = "suivre"; this.oter(false); this.profil = 0;
    choix.forEach((c, i) => { const x = choix.length === 1 ? 0 : i ? ECART : -ECART, s = k * PAS + 37, o = this.apercu(c); o.position.set(x, sol(x, s) + .1, -s); this.pivots.push(o); this.scene3.add(o); });
    if (this.zoneDe(k) >= 2 && k % this.parZone > 0 && new Hasard(this.graine + k * 31).vrai(this.zoneDe(k) === 3 ? .75 : .5)) void this.ombre(); this.pilotable = true; const d = borne((a - de) / 15, 1.2, 3.6), x0 = this.x, y0 = this.y; await this.anim(d, (t) => { this.s = lerp(de, a, doux(t)); this.x = lerp(x0, 0, doux(t)); this.y = lerp(y0, 1.2, doux(t)); }); this.pilotable = false; this.vue = "choix"; await this.anim(.5);
  }
  private apercu(c: Rencontre): T.Object3D {
    const g = new T.Group(), haloM = new T.Sprite(new T.SpriteMaterial({ map: this.r.halo, color: c.filon ? "#ffd34d" : "#9fe9ff", transparent: true, opacity: .3 + .12 * this.zoneF, depthWrite: false, blending: T.AdditiveBlending, fog: false })); haloM.scale.setScalar(8); haloM.position.y = 3; g.add(haloM);
    if (c.genre === "creature" || c.genre === "gardien") { const cr = c.genre === "gardien" ? GARDIENS[c.zone]! : CREATURES[c.starter - 1]!, b = this.r.bete(cr.modele, cr), e = (c.genre === "gardien" ? 5 : 2.3) / b.rayon * b.racine.scale.x; b.racine.scale.setScalar(e); b.racine.position.y = 3.4;
      if (c.nouvelle || c.genre === "gardien") b.corps.traverse((x) => { if (x instanceof T.Mesh) x.material = new T.MeshBasicMaterial({ color: "#04121f" }); });
      g.add(b.racine); this.betes.push({ b, bouge: (t) => { b.racine.rotation.y = .6 + Math.sin(t * .6) * .5; b.racine.position.y = 3.4 + Math.sin(t) * .3; } }); }
    else if (c.genre === "pince") for (const [x, y, e] of [[-1.5, 2.2, 1.1], [1.3, 3, 1.25], [.1, 4.9, .95]] as const) { const o = this.bulle(e); o.position.set(x, y, 0); g.add(o); }
    else { const o = this.r.objet({ coffre: "coffre", epave: "epave", regle: "coffre", bulles: "coffre" }[c.genre as "coffre"], c.genre === "epave" ? .5 : 1.7); o.rotation.y = .5; g.add(o); if (c.genre === "bulles" || c.genre === "regle") o.position.y = 1.6; }
    return g;
  }
  /** Où accrocher l'étiquette d'un passage. */
  ancrePassage(i: number, seul: boolean): T.Vector3 { const k = Math.floor(this.s / PAS), s = k * PAS + 30; return new T.Vector3(seul ? 0 : i ? ECART : -ECART, route(s) + (this.L / this.H < 1 ? 9 : 7), -s); }
  pencher(i: number | null): void { this.pointeur.x = i === null ? 0 : i ? .9 : -.9; this.pivots.forEach((p, j) => p.scale.setScalar(i === j ? 1.18 : 1)); }
  /** Traverse le passage choisi : on pilote pour attraper les perles. */
  async traverser(k: number, i: number, seul: boolean): Promise<void> {
    const c = seul ? 0 : i ? 1 : -1, x = (s: number) => c * ECART * doux(borne((s - k * PAS - 6) / 18, 0, 1)) * (1 - doux(borne((s - k * PAS - 42) / 16, 0, 1))), h = new Hasard(this.graine + k * 17 + i), ph = h.suivant() * 6;
    const m = new T.MeshStandardMaterial({ color: "#ffd7e4", emissive: "#e58fb4", emissiveIntensity: .35, roughness: .15, metalness: .15 }), geo = new T.IcosahedronGeometry(.27, 3); for (let j = 0; j < 11; j++) { const s = k * PAS + 13 + j * 3.6, o = new T.Mesh(geo, m), H = new T.Sprite(new T.SpriteMaterial({ map: this.r.halo, color: "#ffc7de", transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); H.scale.setScalar(1.5); o.add(H); o.position.set(x(s) + Math.sin(j * .55 + ph) * 3.4, Math.max(route(s) + 1.4 + Math.cos(j * .4 + ph) * 1.8, sol(x(s), s) + 1.4), -s); this.scene3.add(o); this.perles.push({ m: o, pris: false }); }
    const suit = this.pivots, dep = suit.map((p) => p.position.clone()); void this.anim(1.7, (t) => suit.forEach((p, j) => { const q = doux(t); p.position.copy(dep[j]!).add(new T.Vector3(0, q * 2, -q * 22)); p.scale.setScalar(Math.max(.001, 1 - q)); }));
    if (this.zoneDe(k) >= 2 && !seul) { const f = new Hasard(this.graine + k * 53), z3 = this.zoneDe(k) === 3; if (z3 && !this.sursauts && !this.doux && (k % this.parZone >= 1 || this.parZone < 3)) void this.sursaut(); else if (f.vrai(z3 ? .8 : .45)) void this.panne(1.2 + f.suivant()); }
    this.vue = "suivre"; this.pointeur.la = false; this.pilotable = true; const de = this.s, a = k * PAS + 57; await this.anim(this.doux ? 5.6 : 4.7, (t) => { const q = t < .15 ? t * t / .3 * 1 : t > .9 ? 1 - (1 - t) * (1 - t) / .2 * 1 : null; this.s = lerp(de, a, q === null ? .075 + (t - .15) * (.95 - .075) / .75 : t < .15 ? q : .95 + (q - .95) * 1); this.x = x(this.s); this.y = 1.2; }); this.pilotable = false;
  }
  private oterPerles(): void { for (const p of this.perles) this.scene3.remove(p.m); this.perles = []; }
  private oter(tout = true): void { for (const p of this.pivots) this.scene3.remove(p); this.pivots = []; const port = this.betes[0]; this.betes = tout || !this.rencontre ? (port ? [port] : []) : this.betes.filter((b) => b === port || b.b === this.rencontre?.bete); if (this.rencontre) { this.scene3.remove(this.rencontre.objet); this.betes = port ? [port] : []; } this.rencontre = null; this.regle = null; this.pince = null; this.projo.intensity = 0; }

  // ─── Les rencontres ───
  private lieu(k: number, haut = 3): T.Vector3 { const s = k * PAS + 71; return new T.Vector3(0, route(s) - 5.2 + haut, -s); }
  private regarder(c: T.Vector3, rayon: number, dir = new T.Vector3(.28, .22, 1)): void { this.vue = "objet"; const v = this.recul(rayon), d = Math.min(v, 23); this.loupeV = d / v; this.cibleV.copy(c); this.oeilV.copy(c).addScaledVector(dir.clone().normalize(), d); }
  recadrer(): void { if (this.pince) this.disposer(); if (this.vue === "objet" && this.rencontre) this.regarder(this.rencontre.centre, this.rencontre.rayon, this.regle || this.pince ? new T.Vector3(0, .02, 1) : undefined); else if (this.vue === "port") this.cadrerPort(0); else if (this.vue === "colonne") this.cadrerColonne(); }
  async montrer(k: number, r: Rencontre): Promise<void> {
    this.oterPerles(); this.oter(); const g = new T.Group(), T3 = T.Vector3; let centre = this.lieu(k), rayon = 4, bete: Bete | undefined; this.scene3.add(g); const s0 = k * PAS + 71, y = (x: number, s: number) => sol(x, s);
    const poser = async (sx: number, sy: number, s = k * PAS + 62) => { const a = this.s, b = this.x, c = this.y; await this.anim(1.1, (t) => { this.s = lerp(a, s, doux(t)); this.x = lerp(b, sx, doux(t)); this.y = lerp(c, sy, doux(t)); }); };
    if (r.genre === "coffre") { const roc = this.r.objet("roche_6", 1.5), co = this.r.objet("coffre", 1.9); roc.position.set(0, y(0, s0) - 1.4, -s0); const h = this.r.piece("roche_6").taille.y * 1.5 - .25; co.position.set(0, roc.position.y + h, -s0); co.rotation.y = .25; g.add(roc, co); g.userData.coffre = co; for (const [n, x, z, e] of [["corail_a", 3.4, -1, 1.2], ["algue_a", -3, 1, 1.3], ["algue_c", 2.6, 2, 1.1], ["corail_e", -3.8, -1.5, 1]] as const) { const o = this.r.objet(n, e); o.position.set(x, y(x, s0 - z), -s0 + z); g.add(o); } centre = co.position.clone().add(new T3(0, .8, 0)); rayon = 3.6; this.rencontre = { objet: g, rayon, centre }; this.regarder(centre, rayon); this.lumiere(centre, "#ffe2a0", 26); await poser(-4.2, 1.6); }
    else if (r.genre === "creature") { const c = CREATURES[r.starter - 1]!; bete = this.r.bete(c.modele, c); const b = bete; rayon = borne(b.rayon * 1.02, 2, 9); centre = this.lieu(k, Math.max(4.4, b.rayon * .55 + 2)); g.add(b.racine); const dep = centre.clone().add(new T3(18, 4, -14)), etat = { k: 0 }; b.racine.position.copy(dep); this.betes.push({ b, bouge: (t) => { if (etat.k >= 1 && !g.userData.fuite) { b.racine.position.set(centre.x + Math.sin(t * .5) * .8, centre.y + Math.sin(t * .9) * .35, centre.z); b.racine.rotation.set(0, -.75 + Math.sin(t * .4) * .3, 0); } } }); this.rencontre = { objet: g, rayon, bete: b, centre }; this.regarder(centre, rayon); this.lumiere(centre, c.lueur ?? "#ffffff", 30); void poser(-rayon - 2.4, 2.4, k * PAS + 60); await this.anim(1.7, (t) => { const q = doux(t); b.racine.position.lerpVectors(dep, centre, q); b.racine.rotation.y = lerp(-1.1, -.75, q); if (t >= 1) etat.k = 1; }); }
    else if (r.genre === "epave") { const e = this.r.objet("epave", 1.25), co = this.r.objet("coffre", 1.5); e.position.set(0, y(0, s0) - .9, -s0 - 2); e.rotation.set(0, .95, .1); co.position.set(-1.6, y(-1.6, s0 - 5) + .1, -s0 + 5); co.rotation.y = .4; g.add(e, co); g.userData.coffre = co; centre = new T3(-.4, y(0, s0) + 3.4, -s0 + 1); rayon = 6.4; this.rencontre = { objet: g, rayon, centre }; this.regarder(centre, rayon); this.lumiere(centre.clone().add(new T3(2, 2, 7)), "#bfe8ff", 60); await poser(-6.6, 3.4, k * PAS + 60); }
    else if (r.genre === "bulles") { centre = this.lieu(k, 6.4); rayon = 5.6; const m = new T.MeshStandardMaterial({ color: "#d4f4ff", emissive: "#4fb9e6", emissiveIntensity: .28, roughness: .04, transparent: true, opacity: .42, depthWrite: false }), l: T.Mesh[] = []; for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.IcosahedronGeometry(2.05, 4), m.clone()), co = this.r.objet("coffre", .62); co.position.y = -1.5; b.add(co); b.position.copy(centre).add(new T3(i % 2 ? 2.9 : -2.9, i < 2 ? 2.35 : -2.35, 0)); b.userData.y = b.position.y; b.scale.setScalar(.01); g.add(b); l.push(b); } g.userData.bulles = l; this.rencontre = { objet: g, rayon, centre }; this.regarder(centre, rayon, new T3(0, .05, 1)); this.lumiere(centre.clone().add(new T3(0, 2, 6)), "#d8f6ff", 40); void poser(0, .2, k * PAS + 57); await this.anim(1.1, (t) => l.forEach((b, i) => b.scale.setScalar(Math.max(.01, doux(borne(t * 1.6 - i * .15, 0, 1)))))); }
    else if (r.genre === "regle") { centre = this.lieu(k, 9.6); rayon = 9.2; this.rencontre = { objet: g, rayon, centre }; this.regarder(centre, rayon, new T3(0, .02, 1)); this.lumiere(centre.clone().add(new T3(-1, 0, 9)), "#ffffff", 70); }
    else if (r.genre === "pince") { centre = this.lieu(k, 8); rayon = 6; this.rencontre = { objet: g, rayon, centre }; this.regarder(centre, rayon, new T3(0, .02, 1)); this.lumiere(centre.clone().add(new T3(0, 1, 8)), "#e6f8ff", 60); }
    else if (r.genre === "gardien" && r.zone < 3) await this.montrerGardien(k, r.zone, g);
    else { centre = this.lieu(k, 6.8); rayon = 6.4; bete = this.r.bete("baudroie"); const b = bete; b.racine.scale.setScalar(1.7); g.add(b.racine); const loin = centre.clone().add(new T3(0, 1, -30)), etat = { z: 1 }; g.userData.etat = etat; b.racine.position.copy(loin); const H = new T.Sprite(new T.SpriteMaterial({ map: this.r.halo, color: "#9ff0ff", transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending, fog: false })); H.scale.setScalar(7); g.add(H); this.betes.push({ b, bouge: (t) => { b.racine.position.set(centre.x + Math.sin(t * .4) * 1, lerp(centre.y, loin.y, etat.z) + Math.sin(t * .8) * .4, lerp(centre.z, loin.z, etat.z)); b.racine.rotation.set(0, -.35 + Math.sin(t * .5) * .16, 0); H.position.copy(b.racine.position).add(new T3(-.9, 2.6, 6.2)); (H.material as T.SpriteMaterial).opacity = .65 + Math.sin(t * 3) * .2; } });
      this.rencontre = { objet: g, rayon, bete: b, centre }; this.regarder(centre, rayon, new T3(.1, .06, 1)); this.onSon("grave", .9); void poser(-6.5, .4, k * PAS + 58); await this.anim(2.6); this.onSon("grogne", .9); this.lumiere(centre.clone().add(new T3(0, 3, 8)), "#9fe8ff", 75); await this.anim(1.5, (t) => { etat.z = 1 - doux(t); }); }
  }
  /** Les gardiens des trois premières zones. `etat.z` : 0 en place, 1 parti ; négatif, il fonce sur le sous-marin. */
  private async montrerGardien(k: number, z: number, g: T.Group): Promise<void> {
    const T3 = T.Vector3, G = GARDIENS[z]!, b = this.r.bete(G.modele, G), taille = [5.6, 6.2, 9.5][z]!, C = this.lieu(k, [4.4, 7, 7.6][z]), rayon = [5.2, 7, 7.4][z]!, etat = { z: 1 }, bas = sol(0, k * PAS + 71); b.racine.scale.multiplyScalar(taille / b.rayon); g.add(b.racine); g.userData.etat = etat; g.userData.gardien = z;
    this.betes.push({ b, bouge: (t) => {
      const q = etat.z, loin = Math.max(0, q), pres = Math.max(0, -q), p = b.racine.position, o = b.racine.rotation;
      if (z === 0) { const pas = loin > .02 && loin < .98 ? Math.abs(Math.sin(t * 14)) * .35 : Math.abs(Math.sin(t * 2.2)) * .12; p.set(C.x + loin * 26, bas + taille * .42 + pas, C.z + pres * 16); o.set(pres * .25, Math.sin(t * .8) * .16, Math.sin(t * 2.2) * .035); }
      else if (z === 1) { const a = t * .62, R = 1 + loin * 2.4; p.set(C.x + Math.cos(a) * 4.6 * R, C.y + Math.sin(t * .7) * .7 + loin * 4, C.z + Math.sin(a) * 4.4 * R - loin * 34 + pres * 22); const cap = Math.atan2(-Math.sin(a) * 5.4, Math.cos(a) * 4.4); o.set(0, pres > .05 ? Math.atan2(-p.x * .2, 1) : cap, pres > .05 ? 0 : -.16); }
      else { p.set(C.x + Math.sin(t * .22) * .8, C.y + Math.sin(t * .5) * .3 + loin * 19, C.z - 3 + pres * 12); o.set(Math.sin(t * .4) * .03, -1.12 + Math.sin(t * .2) * .05, -.06 - loin * .3); }
    } });
    this.rencontre = { objet: g, rayon, bete: b, centre: C }; this.regarder(C, rayon, new T3([.16, .1, -.1][z]!, [.16, .05, .03][z]!, 1)); this.onSon(["lourd", "grave", "souffle"][z]!, .8); void this.anim(1.1).then(() => {}); const a = this.s, x = this.x, y = this.y, s1 = k * PAS + 59; void this.anim(1.1, (t) => { const e = doux(t); this.s = lerp(a, s1, e); this.x = lerp(x, [-6, -7, -7.4][z]!, e); this.y = lerp(y, [1.4, .6, -.6][z]!, e); });
    this.lumiere(C.clone().add(new T3(1, 3, [6, 8, 9][z]!)), ["#fff0cf", "#c9ecff", "#a9c4ff"][z]!, [34, 78, 95][z]!); await this.anim([1.6, 2, 2.6][z]!, (t) => { etat.z = 1 - doux(t); }); if (z === 0) { this.secousse = this.doux ? .1 : .4; this.onSon("lourd", .7); }
  }
  private bulle(e: number): T.Mesh { const b = new T.Mesh(new T.IcosahedronGeometry(1, 4), new T.MeshStandardMaterial({ color: "#d4f4ff", emissive: "#4fb9e6", emissiveIntensity: .3, roughness: .04, transparent: true, opacity: .42, depthWrite: false })); b.scale.setScalar(e); return b; }

  // ─── La pince : des morceaux dans des bulles, que le grappin rapporte au sous-marin ───
  async dresserPince(n: number): Promise<void> {
    const R = this.rencontre!, g = R.objet, l = Array.from({ length: n }, () => { const b = this.bulle(.01); g.add(b); return b; }), gr = grappin(), cable = new T.Mesh(new T.CylinderGeometry(.05, .05, 1, 8), new T.MeshStandardMaterial({ color: "#3d4a50", roughness: .6, metalness: .3, emissive: "#20292e", emissiveIntensity: .7 })); g.add(gr.groupe, cable);
    const q: Pince = { l, but: [], pris: new Set(), file: Promise.resolve(), g: gr, cable, k: 0, vers: new T.Vector3(), ouvert: .55, bas: 0, px: 60 }; this.pince = q; this.disposer(); this.recadrer(); l.forEach((b, i) => b.position.copy(q.but[i]!)); const haut = new T.Vector3(), d = new T.Vector3(), Y = new T.Vector3(0, 1, 0), vide = { racine: new T.Group(), mix: new T.AnimationMixer(new T.Group()), corps: new T.Group(), actions: {}, rayon: 1 } as Bete; let ouv = .55;
    this.betes.push({ b: vide, bouge: (t, dt) => {
      if (this.pince !== q) return; l.forEach((b, i) => { if (b.userData.tenue || !b.visible) return; const a = q.but[i]!; b.position.lerp(d.set(a.x + Math.sin(t * .8 + i * 2) * .1, a.y + Math.sin(t * 1.1 + i * 1.7) * .13, a.z), Math.min(1, dt * 6)); b.scale.setScalar(b.scale.x + (1.08 * (b.userData.vise ? 1.13 : 1) - b.scale.x) * Math.min(1, dt * 7)); });
      haut.copy(this.sub.position).add(d.set(0, 1.35, 0)); const repos = d.set(haut.x, haut.y + .42, haut.z + .3), G = gr.groupe; G.position.lerpVectors(repos.clone(), q.vers, q.k); const dir = G.position.clone().sub(haut), L = Math.max(.01, dir.length()); dir.normalize(); G.quaternion.setFromUnitVectors(Y, dir); G.scale.setScalar(.72 + .25 * q.k); cable.position.copy(haut).addScaledVector(dir, L / 2); cable.quaternion.copy(G.quaternion); cable.scale.set(1, L, 1); ouv += (q.ouvert - ouv) * Math.min(1, dt * 16); gr.ouvrir(ouv);
    } });
    const s0 = this.s, x0 = this.x, y0 = this.y, s1 = -R.centre.z; void this.anim(1.2, (t) => { const e = doux(t); this.s = lerp(s0, s1, e); this.x = lerp(x0, 0, e); this.y = lerp(y0, q.bas - route(s1), e); this.profil = e * .82; }); await this.anim(.9);
  }
  /** Range les bulles en rangées qui remplissent la place libre, au-dessus du sous-marin. */
  private disposer(): void {
    const q = this.pince!, R = this.rencontre!, c = this.cadre ?? { x: 0, y: 0, l: this.L, h: this.H }, l = c.l * .95, n = q.l.length, P = 2.5, BAS = c.h < 270 ? 3.1 : 4.3; let s = 0, col = 3; for (let k = 2; k <= Math.min(n, 6); k++) { const e = Math.min(l / (k * P), c.h / (Math.ceil(n / k) * P + BAS), 74); if (e > s + .5) { s = e; col = k; } }
    const lignes = Math.ceil(n / col), H = lignes * P + BAS, C = R.centre; R.rayon = Math.min(c.h, l) / (2.24 * s); q.px = s * 2.16; q.bas = C.y + H / 2 - lignes * P - 2.95; q.but = q.l.map((_, i) => { const r = Math.floor(i / col), m = r === lignes - 1 ? n - r * col : col, j = i - r * col; return new T.Vector3(C.x + (j - (m - 1) / 2) * P, C.y + H / 2 - P / 2 - r * P, C.z); }); if (this.profil > .8) this.y = q.bas - route(this.s);
  }
  get tailleMorceau(): number { return this.pince?.px ?? 60; }
  ancreMorceau(i: number): T.Vector3 | null { const b = this.pince?.l[i]; return b && b.visible && !b.userData.tenue && !this.pince!.pris.has(i) ? b.position.clone() : null; }
  viserMorceau(i: number | null): void { this.pince?.l.forEach((b, j) => { b.userData.vise = i === j; }); }
  attraper(i: number): void {
    const q = this.pince; if (!q || q.pris.has(i)) return; q.pris.add(i); q.file = q.file.then(async () => {
      if (this.pince !== q) return; const b = q.l[i]!; q.vers.copy(b.position); q.ouvert = 1; this.onSon("bulle1", .5); await this.anim(.2, (t) => { q.vers.copy(b.position); q.k = doux(t) * .82; }); q.ouvert = .1; b.userData.tenue = true; const p = b.position.clone(); this.onSon("bulle2", .6);
      await this.anim(.3, (t) => { q.k = (1 - doux(t)) * .82; b.position.lerpVectors(p, this.sub.position, doux(t) * .92); b.scale.setScalar(1.08 * (1 - .7 * t)); }); b.visible = false; q.ouvert = .55; this.bulles.lacher(this.sub.position.clone().add(new T.Vector3(0, 1, 0)), 6, 1.2, .14); this.onSon("cran", .5); });
  }
  relacher(i: number): void { const q = this.pince; if (!q || !q.pris.has(i)) return; q.file = q.file.then(async () => { const b = q.l[i]!; q.pris.delete(i); b.userData.tenue = false; b.visible = true; b.position.copy(this.sub.position).add(new T.Vector3(0, 1.2, 0)); b.scale.setScalar(.3); this.onSon("bulle3", .4); }); }

  // ─── Les frayeurs des profondeurs ───
  /** Une lanterne qui suit de loin, à partir de la zone de minuit : le gardien des abysses est déjà là. */
  private batirGuet(): void {
    const g = new T.Group(), lueur = new T.SpriteMaterial({ map: this.r.halo, color: "#8fefff", transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false }), s = new T.Sprite(lueur), b = this.r.bete("baudroie"), corps = b.racine; s.scale.setScalar(3.4); corps.traverse((x) => { if (x instanceof T.Mesh) x.material = new T.MeshBasicMaterial({ color: "#0b2c46", fog: false, transparent: true, opacity: 0 }); }); corps.scale.setScalar(1.05); corps.position.set(1.1, -2, -3.4); g.add(s, corps); g.visible = false; this.scene.add(g); this.guet = { g, lueur, corps, v: 0 };
  }
  private guetter(dt: number): void {
    const q = this.guet, z = this.zoneVoulue, eau = this.vue === "suivre" || this.vue === "choix" || this.vue === "objet", gardien = this.rencontre?.objet.userData.etat !== undefined, t = this.temps, cligne = Math.max(0, Math.min(1, Math.sin(t * .31 + this.graine) * 2.2 + .5)); q.v += ((eau && z >= 2 && !gardien && this.phares > .5 ? cligne : 0) - q.v) * Math.min(1, dt * 1.6); q.g.visible = q.v > .02; if (!q.g.visible) return;
    const cote = Math.sin(t * .11 + this.graine) > 0 ? 1 : -1, C = this.camera.position, debout = this.L < this.H, objet = this.vue === "objet",
      // Un coin de l'écran que ni les pancartes ni la fiche ne recouvrent.
      but = new T.Vector3((objet && !debout ? -.82 : cote * (debout ? .5 : .76)) + Math.sin(t * .4) * .06, (debout ? .72 : .5) + Math.sin(t * .6) * .05, .5).unproject(this.camera).sub(C).normalize().multiplyScalar(objet ? 30 : 34).add(C); if (q.v < .1 || q.g.position.distanceTo(but) > 60) q.g.position.copy(but); else q.g.position.lerp(but, Math.min(1, dt * 1.4)); q.lueur.opacity = q.v * (.72 + Math.sin(t * 5) * .14); q.g.rotation.y = -cote * .35; q.corps.visible = z >= 3; const o = q.v * (this.doux ? .35 : .8); q.corps.traverse((x) => { if (x instanceof T.Mesh) (x.material as T.MeshBasicMaterial).opacity = o; });
  }
  /** Les phares faiblissent, s'éteignent, puis reviennent. */
  async panne(noir = 1.4): Promise<void> { if (this.doux) { await this.anim(2.4, (t) => { this.phares = 1 - Math.sin(t * Math.PI) * .45; }); return; } this.onSon("souffle", .8); await this.anim(.7, (t) => { this.phares = Math.sin(t * 57) > -.2 + t * .9 ? 1 - t * .5 : .08; }); this.phares = .03; this.onSon("coeur", .7); await this.anim(noir); await this.anim(.5, (t) => { this.phares = Math.sin(t * 43) > .4 - t ? .4 + t * .6 : .05; }); this.phares = 1; }
  /** Une grande ombre passe devant une lueur. */
  async ombre(): Promise<void> {
    const g = new T.Group(), z3 = this.zoneVoulue >= 3, b = this.r.bete(z3 ? "baudroie" : "requin"), h = new T.Sprite(new T.SpriteMaterial({ map: this.r.halo, color: z3 ? "#2f7fb0" : "#3f7fd0", transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })), m = new T.MeshBasicMaterial({ color: "#01060d", fog: false }), sens = Math.random() < .5 ? 1 : -1; b.corps.traverse((x) => { if (x instanceof T.Mesh) x.material = m; }); b.racine.scale.multiplyScalar(8 / b.rayon); b.racine.rotation.y = sens * Math.PI / 2; h.scale.set(74, 40, 1); g.add(h, b.racine); this.scene.add(g); if (!this.doux) this.onSon("grave", .7);
    await this.anim(this.doux ? 4.2 : 3.1, (t) => { b.mix.update(.016 * this.vitesse); g.position.set(0, route(this.s + 44) + 11, -(this.s + 44)); b.racine.position.set(sens * (t * 76 - 38), Math.sin(t * 5) * 1.2, 5); (h.material as T.SpriteMaterial).opacity = Math.sin(t * Math.PI) * (this.doux ? .35 : .75); }); this.scene.remove(g);
  }
  /** Une seule fois par plongée : le noir, puis le gardien juste devant, qui s'enfuit aussitôt. */
  async sursaut(): Promise<void> {
    this.sursauts++; await this.anim(.9); this.onSon("souffle", .9); await this.anim(.5, (t) => { this.phares = Math.sin(t * 57) > t ? .8 : .06; }); this.phares = .02; this.onSon("coeur", .9); await this.anim(1.1); const b = this.r.bete("baudroie"); b.racine.scale.multiplyScalar(1.55); this.scene.add(b.racine); const a = b.actions.attaque; a?.reset().play(); this.phares = 1; this.onSon("rugit"); this.secousse = 1.3; const L = new T.PointLight(0xbfefff, 260, 40, 1.3); this.scene.add(L);
    await this.anim(1.5, (t) => { b.mix.update(.016 * this.vitesse); const p = t < .22 ? doux(t / .22) : 1, f = doux(borne((t - .5) / .5, 0, 1)); b.racine.position.set(this.sub.position.x * .8 + f * 9, this.sub.position.y + 1.6 + f * 9, this.sub.position.z - lerp(19, 9.5, p) - f * 34); b.racine.rotation.set(0, f * 2.6, 0); L.position.set(this.sub.position.x, this.sub.position.y + 5, this.sub.position.z - 1); L.intensity = 260 * (1 - f); }); this.scene.remove(b.racine, L);
  }
  private lumiere(p: T.Vector3, c: string, f: number): void { this.projo.position.copy(p).add(new T.Vector3(1, 4, 5)); this.projo.color.set(c); this.projo.intensity = f * (1 + this.zoneF * .55) * .6; }
  /** Dresse la règle des profondeurs et met le sous-marin de profil devant elle. */
  async dresserRegle(min: number, max: number, pas: number): Promise<void> {
    const R = this.rencontre!, g = R.objet, C = R.centre, h = 15, e = h / (max - min), bois = new T.MeshLambertMaterial({ color: "#f1e3c0", emissive: "#6b5a35", emissiveIntensity: .35 }), noir = new T.MeshBasicMaterial({ color: "#16323f" }), laiton = new T.MeshStandardMaterial({ color: "#e0a340", metalness: .5, roughness: .35, emissive: "#5a3a10", emissiveIntensity: .5 });
    const boite = (l: number, H: number, p: number, m: T.Material, x: number, y: number, z: number) => { const o = new T.Mesh(new T.BoxGeometry(l, H, p), m); o.position.set(C.x + x, C.y + y, C.z + z); g.add(o); return o; };
    boite(2.5, h + 1.5, .4, bois, 3.6, 0, 0); boite(.22, h + 1.9, .6, laiton, 2.3, 0, 0); boite(.22, h + 1.9, .6, laiton, 4.9, 0, 0); boite(3.1, .35, .75, laiton, 3.6, h / 2 + .95, 0); boite(3.1, .35, .75, laiton, 3.6, -h / 2 - .95, 0);
    for (let v = min; v <= max; v++) { const gros = v % pas === 0, y = (v - min) * e - h / 2; boite(gros ? 1.05 : .55, gros ? .1 : .055, .05, noir, 2.42 + (gros ? .52 : .28), y, .22); if (gros) { const t = ecriteau(String(v).replace("-", "−"), "#fff6d8", 1.25); t.position.set(C.x + 6.4, C.y + y, C.z + .3); g.add(t); } }
    const laser = boite(4.6, .07, .07, new T.MeshBasicMaterial({ color: "#ff5a3c" }), .2, 0, .5); this.regle = { min, max, pas, h, laser }; const k0 = this.s, x0 = this.x, y0 = this.y, s1 = -C.z; await this.anim(1.3, (t) => { const q = doux(t); this.s = lerp(k0, s1, q); this.x = lerp(x0, -3.7, q); this.y = lerp(y0, C.y - route(s1), q); this.profil = q; });
  }
  /** Hauteur du sous-marin sur la règle (nombre entier entre min et max). */
  placerRegle(v: number): void { const q = this.regle, R = this.rencontre; if (!q || !R) return; const y = (v - q.min) / (q.max - q.min) * q.h - q.h / 2; this.y += (R.centre.y + y - route(this.s) - this.y) * .35; q.laser.position.y = R.centre.y + y; }
  /** Nombre visé par un point de l'écran, sur la règle. */
  lireRegle(yPx: number): number { const q = this.regle!, C = this.rencontre!.centre, a = this.projeter(new T.Vector3(C.x, C.y - q.h / 2, C.z)).y, b = this.projeter(new T.Vector3(C.x, C.y + q.h / 2, C.z)).y; return borne(Math.round(q.min + (yPx - a) / (b - a) * (q.max - q.min)), q.min, q.max); }
  ancreBulle(i: number): T.Vector3 | null { const b = (this.rencontre?.objet.userData.bulles as T.Mesh[] | undefined)?.[i]; if (!b?.visible) return null; b.position.y = (b.userData.y as number) + Math.sin(this.temps * 1.1 + i * 1.7) * .18; return b.position.clone().add(new T.Vector3(0, .25, 0)); }
  private jaillir(p: T.Vector3, n: number): void { const m = new T.MeshStandardMaterial({ color: "#fff3f4", emissive: "#ffd9e6", emissiveIntensity: .6, roughness: .2 }), g = new T.IcosahedronGeometry(.17, 2); for (let i = 0; i < n; i++) { const o = new T.Mesh(g, m), a = p.clone(); o.position.copy(a); this.scene.add(o); this.eclats.push({ m: o, a, b: p.clone().add(new T.Vector3((Math.random() - .5) * 5, 1 + Math.random() * 3, (Math.random() - .2) * 3)), t: -i * .05, d: 1.25 }); } }
  private eclair(p: T.Vector3, c: string, taille: number, d = .7): void { const m = new T.SpriteMaterial({ map: this.r.halo, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), s = new T.Sprite(m); s.position.copy(p); this.scene.add(s); void this.anim(d, (k) => { s.scale.setScalar(taille * (.3 + k)); m.opacity = 1 - k; if (k >= 1) this.scene.remove(s); }); }
  /** Ce que fait le monde quand la réponse est juste. `finie` : la rencontre est terminée. */
  async reussir(r: Rencontre, etape: number, finie: boolean, choisie = -1): Promise<void> {
    const R = this.rencontre!, C = R.centre, co = R.objet.userData.coffre as T.Object3D | undefined;
    if (r.genre === "creature") { const b = R.bete!; this.ralenti = 0; this.onSon("photo"); this.eclair(this.sub.position, "#ffffff", 26, .5); this.eclair(C, "#ffffff", R.rayon * 6, .6); this.jaillir(C, 6); await this.anim(1.2); this.ralenti = 1; void b; }
    else if (r.genre === "bulles") { const l = R.objet.userData.bulles as T.Mesh[]; l.forEach((b, i) => { if (i === choisie) { this.bulles.lacher(b.position, 24, 3, .25); this.jaillir(b.position, 9); this.eclair(b.position, "#aef3ff", 10); b.visible = false; } }); this.onSon("bulle3"); await this.anim(1); }
    else if (r.genre === "gardien") { const e = R.objet.userData.etat as { z: number }, L = this.spot.intensity; this.eclair(this.sub.position.clone().add(new T.Vector3(0, 0, -2)), "#fff4c8", 40, .9); this.eclair(C, "#fff4c8", 22, .8); this.onSon("lourd"); void L; if (finie) { this.onSon("rugit", .8); this.jaillir(C, 22); if (R.objet.userData.gardien === 0) this.onSon("cran"); await this.anim(1.8, (t) => { e.z = doux(t) * 1.6; }); this.lumiere(C, "#9fe8ff", 20); } else await this.anim(1, (t) => { e.z = Math.sin(t * Math.PI) * .32; }); }
    else if (r.genre === "epave") { this.onSon("serrure"); if (finie && co) await this.ouvrir(co, 10 + r.reussies * 5); else { this.eclair(C, "#ffe08a", 9); this.bulles.lacher(C, 12, 2.2, .2); await this.anim(.7); } }
    else if (r.genre === "pince") { const S = this.sub.position.clone(); this.eclair(S, "#ffe08a", 13); this.onSon("tresor", .7); this.pince?.l.forEach((b) => { if (b.visible) { this.bulles.lacher(b.position, 7, 1.6, .16); b.visible = false; } }); this.jaillir(S.add(new T.Vector3(0, 2, 0)), 13); await this.anim(1.1); }
    else if (co) await this.ouvrir(co, 13);
    else { this.eclair(new T.Vector3(3.6, 0, 0).add(new T.Vector3(C.x, this.sub.position.y, C.z)), "#7dffb0", 9); this.jaillir(this.sub.position.clone().add(new T.Vector3(5, 0, 1)), 12); await this.anim(1.1); }
    void etape;
  }
  private async ouvrir(co: T.Object3D, n: number): Promise<void> { const y = co.position.y, e = co.scale.x, p = co.position.clone().add(new T.Vector3(0, 1, 0)); this.onSon("ouvre"); await this.anim(.45, (t) => { co.rotation.z = Math.sin(t * 40) * .07; co.scale.setScalar(e * (1 + t * .12)); }); co.rotation.z = 0; this.onSon("tresor", .7); this.eclair(p, "#ffd873", 15, 1.1); this.bulles.lacher(p, 26, 2.6, .24); this.jaillir(p, n); await this.anim(1, (t) => { co.position.y = y + Math.sin(t * Math.PI) * .7; co.scale.setScalar(e * (1.12 - .12 * t)); }); }
  async rater(r: Rencontre, finie: boolean, choisie = -1): Promise<void> {
    const R = this.rencontre!, C = R.centre, co = R.objet.userData.coffre as T.Object3D | undefined; this.bulles.lacher(this.regle ? this.sub.position : C.clone().add(new T.Vector3(-R.rayon * .7, -R.rayon * .6, 1)), 26, 2.2, .2, 3.4); this.onSon("bulles", .8); this.secousse = .55;
    if (r.genre === "creature") { const b = R.bete!, p = b.racine.position.clone(); R.objet.userData.fuite = true; this.bulles.lacher(p, 18, 2, .3); await this.anim(1.3, (t) => { b.racine.position.copy(p).add(new T.Vector3(t * t * 26, t * 5, -t * t * 22)); b.racine.rotation.y = lerp(-.75, 2.3, Math.min(1, t * 3)); }); }
    else if (r.genre === "gardien") { const b = R.bete!, e = R.objet.userData.etat as { z: number }; this.onSon("rugit"); this.secousse = this.doux ? .3 : 1.2; const a = b.actions.attaque; if (a) { a.reset().setLoop(T.LoopOnce, 1).play(); } await this.anim(.9, (t) => { e.z = -Math.sin(t * Math.PI) * (this.doux ? .06 : .2); }); if (finie) await this.anim(1.4, (t) => { e.z = doux(t) * 1.6; }); }
    else if (r.genre === "bulles") { const l = R.objet.userData.bulles as T.Mesh[]; const b = l[choisie]; if (b) { this.bulles.lacher(b.position, 16, 2.6, .2); b.visible = false; } await this.anim(.7); }
    else if (co && finie) { const y = co.position.y; await this.anim(1.1, (t) => { co.position.y = y + doux(t) * 2.2; co.rotation.z = Math.sin(t * 9) * .12; }); void C; }
    else await this.anim(.7);
  }

  // ─── La remontée ───
  private batirColonne(): void {
    const g = this.colG; g.position.copy(COLONNE); const h = new Hasard(12), o = new T.Object3D(), p = this.r.piece("roche_1"), q = this.r.piece("roche_4"); g.userData.murs = [p, q].map((x) => { const m = new T.InstancedMesh(x.morceaux[0]!.geo, x.morceaux[0]!.mat, 34); m.frustumCulled = false; const l = Array.from({ length: 34 }, () => { const a = h.suivant() * 3.6 + Math.PI * .72 - .4; return { x: Math.cos(a) * (26 + h.suivant() * 14), z: -14 - Math.abs(Math.sin(a)) * 24 - h.suivant() * 8, y: h.suivant() * 90, e: 3 + h.suivant() * 4, r: h.suivant() * 6 }; }); g.add(m); return { m, l }; }); void o; g.visible = false;
  }
  private cadrerColonne(): void { const d = this.recul(5.2); this.oeilV.set(COLONNE.x + d * .12, d * .1 + .5, d); this.cibleV.set(COLONNE.x, .3, 0); }
  /** Bascule dans la colonne d'eau ; `trésors` flottent autour du sous-marin en attendant d'être repris. */
  remonter(zone: number, nb: number): void {
    this.vider(); this.vue = "colonne"; this.canyon.visible = this.portG.visible = false; this.colG.visible = true; this.zoneF = this.zoneVoulue = zone; this.x = -2.3; this.y = -.6; this.dx = this.dy = 0; this.profil = 0; this.coupe = true; this.cadrerColonne(); this.soleil.intensity = 1; const murs = this.colG.userData.murs as { m: T.InstancedMesh; l: { x: number; y: number; z: number; e: number; r: number }[] }[], o = new T.Object3D();
    for (let i = 0; i < Math.min(nb, 5); i++) { const co = this.r.objet("coffre", 1.15), b = new T.Mesh(new T.IcosahedronGeometry(1.75, 4), new T.MeshStandardMaterial({ color: "#d4f4ff", emissive: "#4fb9e6", emissiveIntensity: .3, roughness: .05, transparent: true, opacity: .35, depthWrite: false })); co.position.y = -.8; b.add(co); this.scene3.add(b); this.pivots.push(b); }
    const lum = COLONNE.clone().add(new T.Vector3(0, 2, 5)); this.projo.position.copy(lum); this.projo.intensity = 40; this.projo.color.set("#e8f8ff");
    const fausse = { racine: new T.Group(), mix: new T.AnimationMixer(new T.Group()), corps: new T.Group(), actions: {}, rayon: 1 } as Bete; this.betes.push({ b: fausse, bouge: (t, dt) => { for (const { m, l } of murs) { l.forEach((q, i) => { q.y -= dt * 9; if (q.y < -45) q.y += 90; o.position.set(q.x, q.y, q.z); o.rotation.set(0, q.r, 0); o.scale.setScalar(q.e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; } this.pivots.forEach((p, i) => { const k = i, cx = k === 0 ? 2.5 : 4.4 + (k % 2) * 1.2, cy = k === 0 ? .4 : 1.5 - k * 1.9, cz = k === 0 ? .6 : -3 - k; const v = new T.Vector3(COLONNE.x + cx, cy + Math.sin(t * 1.2 + k) * .25, cz); p.position.lerp(v, p.userData.pose ? Math.min(1, dt * 3) : 1); p.userData.pose = true; p.rotation.y = Math.sin(t * .6 + k) * .4; }); if (Math.random() < dt * 14) this.bulles.lacher(new T.Vector3(COLONNE.x + (Math.random() - .5) * 16, 9, -Math.random() * 8), 1, .4, .2, -7); } });
  }
  versSurface(z: number): void { this.zoneVoulue = z; }
  async rendre(juste: boolean): Promise<void> { const p = this.pivots.shift(); if (!p) return; if (juste) { this.onSon("tresor", .7); this.eclair(p.position, "#ffd873", 12); this.bulles.lacher(p.position, 24, 2.6, .22); this.jaillir(p.position, 12); this.scene3.remove(p); await this.anim(1); } else { const a = p.position.clone(); this.scene3.add(p); this.onSon("bulle2"); await this.anim(1.1, (t) => { p.position.copy(a).add(new T.Vector3(t * 2, -t * t * 16, 0)); if (t >= 1) this.scene3.remove(p); }); } }

  gardienPortrait(z: number, connu: boolean): string { return this.cliche(`g${z}${connu}`, GARDIENS[z]!, connu); }
  /** Vieille photo du journal : une créature, une pièce du décor ou le sous-marin. */
  photo(nom: string): string { if (nom === "marin") { const g = this.r.sousMarin().groupe; return this.cliche("p-marin", null, true, g, 1); } if (["crabe", "requin", "baleine", "baudroie"].includes(nom)) return this.cliche(`p-${nom}`, GARDIENS.find((x) => x.modele === nom)!, true); return this.cliche(`p-${nom}`, null, true, this.r.objet(nom), nom === "epave" ? 3 : 2); }
  /** Portrait d'une créature devant l'eau de sa zone, pour le carnet. */
  portrait(n: number, connue: boolean): string {
    return this.cliche(`c${n}${connue}`, CREATURES[n - 1]!, connue);
  }
  private cliche(cle: string, cr: Creature | null, connue: boolean, objet?: T.Group, zone = 1): string {
    const deja = this.photos.get(cle); if (deja) return deja; const c = cr ?? { zone: zone as 0 | 1 | 2 | 3 }, s = new T.Scene(), A = AMB[c.zone]!; let b: Bete; if (cr) b = this.r.bete(cr.modele, cr); else { const B = new T.Box3().setFromObject(objet!), m = B.getCenter(new T.Vector3()), racine = new T.Group(); objet!.position.sub(m); racine.add(objet!); b = { racine, corps: racine, mix: new T.AnimationMixer(racine), actions: {}, rayon: Math.max(...B.getSize(new T.Vector3()).toArray()) / 2 }; } const cam = new T.PerspectiveCamera(30, 4 / 3, .1, 200), fond = new T.Color(c.zone === 3 ? "#0a2145" : A.brume); s.background = connue ? fond.clone().multiplyScalar(c.zone > 1 ? 1.35 : .95) : fond.clone().multiplyScalar(.7); const f = U.caustique.value; U.caustique.value = 0;
    s.add(new T.HemisphereLight("#ffffff", A.brume, 2.2)); const d = new T.DirectionalLight("#fff4dc", 3); d.position.set(3, 6, 5); s.add(d, b.racine); b.mix.update(.4 + cle.length * .37 + (cle.charCodeAt(1) % 9) * .13); if (!connue) b.corps.traverse((x) => { if (x instanceof T.Mesh) x.material = new T.MeshBasicMaterial({ color: fond.clone().multiplyScalar(.32) }); });
    b.racine.rotation.y = -.8; const R = b.rayon; cam.position.set(0, R * .4, R * (cr ? 3.5 : 4.3)); cam.lookAt(0, 0, 0); const L = 360, H = 270, t = new T.WebGLRenderTarget(L, H, { samples: 4 }), px = new Uint8Array(L * H * 4); this.rendu.setRenderTarget(t); this.rendu.render(s, cam); this.rendu.readRenderTargetPixels(t, 0, 0, L, H, px); this.rendu.setRenderTarget(null); t.dispose(); U.caustique.value = f;
    const k = document.createElement("canvas"); k.width = L; k.height = H; const x = k.getContext("2d")!, im = x.createImageData(L, H); for (let y = 0; y < H; y++) for (let i = 0; i < L * 4; i++) im.data[y * L * 4 + i] = i % 4 === 3 ? 255 : GAMMA[px[(H - 1 - y) * L * 4 + i]!]!; x.putImageData(im, 0, 0); const u = k.toDataURL("image/webp", .85); this.photos.set(cle, u); return u;
  }
  get etat() { return { vue: this.vue, s: this.s, x: this.x, zone: this.zoneF, dessins: this.rendu.info.render.calls, triangles: this.rendu.info.render.triangles, pr: this.pr }; }
}
export type { Creature };

import * as THREE from "three";
import { codeCadenas, codeSortie, geste } from "../enigmes.ts";
import type { Geste, Tirage } from "../enigmes.ts";
import { peindreDessin } from "../dessins.ts";
import { Chantier, GRAS, MAIN, POLICE, borne, doux, lueur, toile, v } from "./outils.ts";

/** Un objet que l'on regarde de près. Son repère local fait face à l'élève : x à droite, y en haut, z vers les yeux. */
export abstract class Epreuve {
  readonly groupe = new THREE.Group();
  /** Ce que la caméra doit cadrer : centre local, largeur, hauteur. */
  abstract readonly cadre: { x: number; y: number; l: number; h: number };
  /** Plan local dans lequel on fait glisser. */
  plan = .05; cibles: THREE.Object3D[] = []; quand: { cran?: () => void; geste?: (g: Geste) => void } = {};
  constructor(x: number, y: number, z: number, cap: number) { this.groupe.position.set(x, y, z); this.groupe.rotation.y = cap; }
  abstract installer(t: Tirage): void;
  toucher(_o: THREE.Object3D, _p: THREE.Vector3): void {}
  /** Renvoie vrai si le geste est pris. */
  saisir(_o: THREE.Object3D | null, _p: THREE.Vector3): boolean { return false; }
  tirer(_p: THREE.Vector3): void {}
  lacher(): void {}
  image(_dt: number): void {}
  protected cible(l: number, h: number, x: number, y: number, z: number, d: Record<string, unknown>): THREE.Mesh { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true })); m.position.set(x, y, z); Object.assign(m.userData, d); this.groupe.add(m); this.cibles.push(m); return m; }
  protected plaque(l: number, h: number, x: number, y: number, z: number, lumineux = false): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial | THREE.MeshBasicMaterial> { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), lumineux ? new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }) : new THREE.MeshStandardMaterial({ transparent: true, roughness: .6 })); m.position.set(x, y, z); this.groupe.add(m); return m; }
  protected peindre(m: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial | THREE.MeshBasicMaterial>, L: number, H: number, f: (c: CanvasRenderingContext2D, L: number, H: number) => void): void { m.material.map?.dispose(); m.material.map = toile(L, H, f); m.material.needsUpdate = true; }
}
const fleche = (haut: boolean) => (c: CanvasRenderingContext2D, L: number, H: number) => { c.fillStyle = "#2b1f08"; c.beginPath(); if (haut) { c.moveTo(L / 2, H * .15); c.lineTo(L * .88, H * .8); c.lineTo(L * .12, H * .8); } else { c.moveTo(L / 2, H * .85); c.lineTo(L * .88, H * .2); c.lineTo(L * .12, H * .2); } c.fill(); };

/* ── 1. Le cadenas à trois molettes ── */
export class Cadenas extends Epreuve {
  readonly cadre = { x: 0, y: .27, l: .86, h: 1.32 }; valeurs = [0, 0, 0]; private code = [0, 0, 0]; private molettes: THREE.Mesh[] = []; private dessins: ReturnType<Epreuve["plaque"]>; private anse: THREE.Object3D; private tour = [0, 0, 0]; private depart = { i: -1, y: 0, v: 0, bouge: false }; tombe = 0;
  constructor() {
    super(-2.33, 1.2, -2.6, -Math.PI / 2); const c = new Chantier([]), o = { solide: false }; c.bloc(0, -.2, 0, .5, .36, .12, "jaune", { ...o, r: .03 }); c.bloc(0, -.075, .055, .43, .11, .02, "fonce", { ...o, r: .008 }); for (let i = -9; i <= 9; i++) c.bloc(i * .072, .17 + Math.abs(i) * .006, -.06, .085, i % 2 ? .03 : .055, i % 2 ? .055 : .03, "fer", { ...o, r: .012 }); this.groupe.add(c.finir());
    this.anse = new THREE.Mesh(new THREE.TorusGeometry(.13, .028, 10, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0x9aa3a8, roughness: .35, metalness: .4 })); this.anse.position.set(0, .16, -.01); this.groupe.add(this.anse);
    const t = toile(1000, 90, (k, L, H) => { k.fillStyle = "#e4dcc4"; k.fillRect(0, 0, L, H); for (let i = 0; i < 10; i++) { k.save(); k.translate((i + .5) * 100, H / 2); k.rotate(Math.PI / 2); k.fillStyle = "#15191c"; k.font = `80px ${GRAS}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(String(i), 0, 5); k.restore(); k.fillStyle = "rgba(0,0,0,.4)"; k.fillRect(i * 100 - 1, 0, 3, H); } });
    for (let i = 0; i < 3; i++) { const x = (i - 1) * .14, m = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .105, 40, 1, true).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .5 })); m.position.set(x, -.02, .035); this.groupe.add(m); this.molettes.push(m); for (const s of [1, -1]) { const f = this.plaque(.06, .045, x, -.02 + s * .118, .068, true); this.peindre(f, 64, 48, fleche(s > 0)); this.cible(.13, .1, x, -.02 + s * .115, .12, { i, d: s }); } this.cible(.13, .13, x, -.02, .115, { i, d: 0 }); }
    this.dessins = this.plaque(.4, .139, 0, .415, -.04);
  }
  installer(t: Tirage): void { this.code = codeCadenas(t.cadenas); this.valeurs = [0, 0, 0]; this.tombe = 0; this.groupe.visible = true; this.groupe.position.y = 1.2; this.peindre(this.dessins, 460, 160, (c) => { c.fillStyle = "rgba(20,24,26,.85)"; c.fillRect(0, 0, 460, 160); c.fillStyle = "#f3ead0"; t.cadenas.ordre.forEach((s, i) => peindreDessin(c, s, 40 + i * 140, 30, 100)); }); }
  tourner(i: number, d: number): void { this.valeurs[i] = (this.valeurs[i]! + d + 10) % 10; this.quand.cran?.(); }
  ecrire(i: number, n: number): void { this.valeurs[i] = n; this.quand.cran?.(); }
  override toucher(o: THREE.Object3D): void { if (o.userData.d) this.tourner(o.userData.i as number, o.userData.d as number); }
  override saisir(o: THREE.Object3D | null, p: THREE.Vector3): boolean { if (!o) return false; const i = o.userData.i as number; this.depart = { i, y: p.y, v: this.valeurs[i]!, bouge: false }; return true; }
  override tirer(p: THREE.Vector3): void { const d = this.depart; if (d.i < 0) return; const n = Math.round((p.y - d.y) / .06); if (n) d.bouge = true; const x = (((d.v + n) % 10) + 10) % 10; if (d.bouge && x !== this.valeurs[d.i]) this.ecrire(d.i, x); }
  override lacher(): void { this.depart.i = -1; }
  get juste(): boolean { return this.valeurs.every((x, i) => x === this.code[i]); }
  override image(dt: number): void {
    this.valeurs.forEach((x, i) => { let e = x - this.tour[i]! % 10; e = ((e + 15) % 10) - 5; this.tour[i] = this.tour[i]! + e * Math.min(1, dt * 14); this.molettes[i]!.rotation.x = (this.tour[i]! + .5) * Math.PI / 5; });
    if (this.tombe > 0 && this.groupe.visible) { this.tombe += dt; const k = this.tombe - .5; this.anse.position.y = .16 + borne(this.tombe * .3, 0, .06); if (k > 0) this.groupe.position.y = 1.2 - 5 * k * k; if (this.groupe.position.y < .1) this.groupe.visible = false; } else this.anse.position.y = .16;
  }
}

/* ── 3. Le tableau des disjoncteurs ── */
export class Tableau extends Epreuve {
  readonly cadre = { x: .06, y: .02, l: 1.72, h: 1.3 }; leves = Array<boolean>(8).fill(false); valeurs: number[] = []; attendu = 0; private leviers: THREE.Object3D[] = []; private diodes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = []; private noms: ReturnType<Epreuve["plaque"]>[] = []; private titre: ReturnType<Epreuve["plaque"]>; private grand = new THREE.Group(); abaisse = 0;
  constructor() {
    super(6.24, 1.45, -19, -Math.PI / 2); const c = new Chantier([]), o = { solide: false }; c.bloc(.06, -.63, -.05, 1.66, 1.28, .14, "fer", { ...o, r: .02 }); c.bloc(-.13, -.56, .02, 1.18, .82, .03, "fonce", { ...o, r: .01 }); c.bloc(.67, -.46, .02, .24, .72, .05, "fonce", { ...o, r: .02 }); this.groupe.add(c.finir());
    this.titre = this.plaque(1.5, .28, .06, .46, .03, true);
    for (let i = 0; i < 8; i++) { const x = -.57 + (i % 4) * .29, y = i < 4 ? .06 : -.34; const n = this.plaque(.24, .1, x, y + .145, .04); this.noms.push(n); const k = new Chantier([]); k.bloc(0, -.09, .02, .13, .18, .03, "noir", { ...o, r: .01 }); const b = k.finir(); b.position.set(x, y, .03); this.groupe.add(b); const l = new Chantier([]); l.bloc(0, -.03, 0, .1, .06, .09, "blanc", { ...o, r: .012 }); const g = l.finir(); g.position.set(x, y - .05, .09); this.groupe.add(g); this.leviers.push(g); const d = new THREE.Mesh(new THREE.CircleGeometry(.014, 12), new THREE.MeshBasicMaterial({ color: 0x401512, toneMapped: false })); d.position.set(x + .095, y, .045); this.groupe.add(d); this.diodes.push(d); this.cible(.28, .36, x, y + .03, .15, { i }); }
    { const k = new Chantier([]); k.bloc(0, 0, 0, .05, .34, .05, "fer", { ...o, r: .012 }); k.bloc(0, .3, .01, .2, .08, .08, "rouge", { ...o, r: .03 }); this.grand.add(k.finir()); this.grand.position.set(.67, -.12, .07); this.groupe.add(this.grand); const t = this.plaque(.24, .07, .67, .28, .05); this.peindre(t, 240, 70, (q) => { q.fillStyle = "#c79a2c"; q.fillRect(0, 0, 240, 70); q.fillStyle = "#15191c"; q.font = `36px ${GRAS}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("COURANT", 120, 38); }); this.cible(.3, .8, .67, -.1, .2, { levier: true }); }
  }
  installer(t: Tirage): void {
    this.valeurs = t.disj.valeurs; this.attendu = t.disj.cible; this.leves.fill(false); this.abaisse = 0;
    this.noms.forEach((m, i) => this.peindre(m, 240, 100, (c) => { c.fillStyle = "#d9d3bb"; c.fillRect(0, 0, 240, 100); c.fillStyle = "#15191c"; c.font = `66px ${GRAS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`${this.valeurs[i]} A`, 120, 54); }));
    this.peindre(this.titre, 900, 168, (c) => { c.fillStyle = "#0d1a12"; c.fillRect(0, 0, 900, 168); c.fillStyle = "#6dffa0"; c.textAlign = "center"; c.font = `74px ${POLICE}`; c.fillText(`IL FAUT ${this.attendu} A`, 450, 78); c.font = `44px ${POLICE}`; c.fillText("avec 4 interrupteurs levés", 450, 138); });
  }
  basculer(i: number): void { this.leves[i] = !this.leves[i]; this.quand.cran?.(); }
  override toucher(o: THREE.Object3D): void { if (o.userData.levier) this.valider?.(); else this.basculer(o.userData.i as number); }
  valider: (() => void) | null = null;
  get nombre(): number { return this.leves.filter(Boolean).length; }
  get total(): number { return this.valeurs.reduce((a, x, i) => a + (this.leves[i] ? x : 0), 0); }
  get juste(): boolean { return this.nombre === 4 && this.total === this.attendu; }
  sauter(): void { this.leves.fill(false); this.abaisse = 0; }
  override image(dt: number): void { this.leviers.forEach((l, i) => { const but = this.leves[i] ? 1 : 0, k = l.userData.k = (l.userData.k ?? 0) + (but - (l.userData.k ?? 0)) * Math.min(1, dt * 18); l.position.y = (i < 4 ? .06 : -.34) - .05 + k * .1; l.rotation.x = .45 - k * .9; this.diodes[i]!.material.color.setHex(this.leves[i] ? 0x5dff8a : 0x401512); }); const q = this.grand.userData.k = (this.grand.userData.k ?? 0) + (this.abaisse - (this.grand.userData.k ?? 0)) * Math.min(1, dt * 9); this.grand.rotation.x = .42 + q * 2.3; }
}

/* ── 4. L'horloge du hall ── */
export class Horloge extends Epreuve {
  readonly cadre = { x: 0, y: 0, l: 1.9, h: 1.9 }; minutes = 210; attendu = 0; private grande = new THREE.Group(); private petite = new THREE.Group(); private tient: "grande" | "petite" | null = null; private vue = 210;
  constructor() {
    super(-4.9, 1.72, -37.9, 0); const c = new THREE.Mesh(new THREE.CylinderGeometry(.86, .86, .1, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x22282c, roughness: .5 })); this.groupe.add(c);
    const f = new THREE.Mesh(new THREE.CircleGeometry(.79, 64), new THREE.MeshStandardMaterial({ roughness: .5, emissive: 0xffffff, emissiveIntensity: .14, map: toile(1024, 1024, (k) => { k.fillStyle = "#d9d3bb"; k.fillRect(0, 0, 1024, 1024); const g = k.createRadialGradient(512, 512, 200, 512, 512, 520); g.addColorStop(0, "rgba(90,70,30,0)"); g.addColorStop(1, "rgba(70,50,20,.5)"); k.fillStyle = g; k.fillRect(0, 0, 1024, 1024); k.translate(512, 512); k.fillStyle = k.strokeStyle = "#15191c"; k.textAlign = "center"; k.textBaseline = "middle"; for (let i = 0; i < 60; i++) { k.save(); k.rotate(i * Math.PI / 30); k.fillRect(i % 5 ? -2.500 : -6, -496, i % 5 ? 5 : 12, i % 5 ? 20 : 42); k.restore(); } k.font = `96px ${GRAS}`; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; k.fillText(String(i), Math.sin(a) * 388, -Math.cos(a) * 388 + 6); } k.font = `34px ${POLICE}`; k.fillStyle = "#7d1f1b"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.fillText(String(i * 5).padStart(2, "0"), Math.sin(a) * 296, -Math.cos(a) * 296 + 4); } k.strokeStyle = "rgba(20,20,20,.55)"; k.lineWidth = 3; k.beginPath(); k.moveTo(120, -330); k.lineTo(40, -120); k.lineTo(130, 40); k.lineTo(90, 260); k.moveTo(40, -120); k.lineTo(-150, -40); k.stroke(); }) })); (f.material as THREE.MeshStandardMaterial).emissiveMap = (f.material as THREE.MeshStandardMaterial).map; f.position.z = .052; this.groupe.add(f);
    const aig = (g: THREE.Group, l: number, e: number, z: number, k: string) => { const b = new Chantier([]); b.bloc(0, -.1, 0, e, l + .1, .02, k, { r: .008, solide: false }); g.add(b.finir()); g.position.z = z; this.groupe.add(g); }; aig(this.petite, .4, .06, .075, "noir"); aig(this.grande, .64, .038, .1, "rouge"); const b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .07, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x15191c })); b.position.z = .1; this.groupe.add(b);
    this.cible(1.8, 1.8, 0, 0, .13, {}); this.plan = .13;
  }
  installer(t: Tirage): void { this.attendu = t.horloge.prochaine; this.minutes = 210; this.vue = 210; }
  regler(m: number): void { const n = ((m % 720) + 720) % 720; if (n !== this.minutes) { this.minutes = n; this.quand.cran?.(); } }
  override saisir(_o: THREE.Object3D | null, p: THREE.Vector3): boolean {
    const r = Math.hypot(p.x, p.y), a = Math.atan2(p.x, p.y); if (r > .9 || r < .06) return false; const ec = (b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), g = ec(this.minutes % 60 * Math.PI / 30), h = ec(this.minutes * Math.PI / 360);
    this.tient = r < .46 && h < g ? "petite" : "grande"; this.tirer(p); return true;
  }
  override tirer(p: THREE.Vector3): void {
    if (!this.tient || Math.hypot(p.x, p.y) < .05) return; const a = (Math.atan2(p.x, p.y) + Math.PI * 2) % (Math.PI * 2);
    if (this.tient === "grande") { const m = Math.round(a / (Math.PI / 6)) * 5 % 60; let d = m - this.minutes % 60; if (d > 30) d -= 60; if (d < -30) d += 60; this.regler(this.minutes + d); }
    else { const mn = this.minutes % 60, h = Math.round((a / (Math.PI * 2) * 720 - mn) / 60); this.regler(h * 60 + mn); }
  }
  override lacher(): void { this.tient = null; }
  get juste(): boolean { return this.minutes === this.attendu % 720; }
  override image(dt: number): void { let e = this.minutes - this.vue % 720; e = ((e + 1080) % 720) - 360; this.vue += e * Math.min(1, dt * 14); this.grande.rotation.z = -this.vue * Math.PI / 30; this.petite.rotation.z = -this.vue * Math.PI / 360; }
}

/* ── 5. Les bidons, le robinet, l'évier et la balance ── */
interface Bidon { g: THREE.Group; eau: THREE.Mesh; surface: THREE.Mesh; cap: number; x: number; nom: ReturnType<Epreuve["plaque"]>; vue: number }
const LARGE = .25, LITRE = .062;
export class Paillasse extends Epreuve {
  readonly cadre = { x: -.02, y: .46, l: 2.6, h: 1.36 }; etat: [number, number] = [0, 0]; private b!: Tirage["bidons"]; private bidons: Bidon[] = []; private balance: ReturnType<Epreuve["plaque"]>; private filet: THREE.Mesh; private vitre: THREE.Group; lampe: THREE.Object3D; private anim: { t: number; d: number; qui: number; vers: THREE.Vector3; penche: number; milieu: () => void; fait: boolean; coule: boolean } | null = null; private tient = -1; private main = v(0, 0, 0); poids: number | null = null; ouverte = 0; pesee: ((kg: number) => void) | null = null; private balanceT = "";
  readonly lieux = { robinet: v(-.93, 0, 0), evier: v(-1.02, 0, 0), balance: v(.93, .09, 0) };
  constructor() {
    super(-12.4, .87, -36.12, 0); const c = new Chantier([]), o = { solide: false }; c.bloc(-.98, -.02, 0, .56, .05, .5, "fer", { ...o, r: .015 }); c.bloc(-.98, .005, 0, .46, .03, .4, "noir", { ...o, r: .01 }); c.bloc(-.93, .02, -.32, .07, .86, .07, "fer", { ...o, r: .02 }); c.bloc(-.93, .82, -.16, .06, .06, .36, "fer", { ...o, r: .02 }); c.bloc(-.93, .74, 0, .055, .1, .055, "fer", { ...o, r: .015 }); c.bloc(-.93, .9, -.3, .22, .035, .035, "rouge", { ...o, r: .012 });
    c.bloc(.93, 0, 0, .5, .07, .42, "fonce", { ...o, r: .02 }); c.bloc(.93, .07, -.02, .42, .02, .34, "fer", { ...o, r: .01 }); c.bloc(.93, .62, -.36, .66, .04, .2, "bois2", { ...o, r: .01 }); c.bloc(.93, 1.06, -.36, .66, .04, .2, "bois2", { ...o, r: .01 }); for (const s of [-.32, .32]) c.bloc(.93 + s, .62, -.36, .03, .46, .2, "bois2", { ...o, r: .01 }); this.groupe.add(c.finir());
    this.balance = this.plaque(.3, .055, .93, .035, .216, true); this.afficher("0 kg");
    this.vitre = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(.62, .4, .012), new THREE.MeshStandardMaterial({ color: 0xa8d0d0, transparent: true, opacity: .24, roughness: .1 })); m.position.x = .31; this.vitre.add(m); this.vitre.position.set(.62, .86, -.25); this.groupe.add(this.vitre);
    { const k = new Chantier([]); k.bloc(0, 0, 0, .1, .1, .3, "noir", { ...o, r: .02 }); k.bloc(0, -.01, .16, .13, .12, .06, "violet", { ...o, r: .02 }); this.lampe = k.finir(); this.lampe.rotation.y = 1; this.lampe.position.set(.93, .68, -.36); const h = lueur(0x8a4dff, .7, .5); h.position.y = .06; this.lampe.add(h); this.groupe.add(this.lampe); }
    this.filet = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, 1, 10), new THREE.MeshBasicMaterial({ color: 0x8fd4f5, transparent: true, opacity: .75 })); this.filet.visible = false; this.groupe.add(this.filet);
    for (const [i, x] of [-.3, .22].entries()) {
      const g = new THREE.Group(), eau = new THREE.Mesh(new THREE.BoxGeometry(LARGE - .03, 1, LARGE - .03).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: 0x3aa0d8, emissive: 0x1c5f88, emissiveIntensity: .55, roughness: .2 })), surface = new THREE.Mesh(new THREE.PlaneGeometry(LARGE - .03, LARGE - .03).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xaee6ff })); g.add(eau, surface); g.position.set(x, 0, 0); this.groupe.add(g);
      this.bidons.push({ g, eau, surface, cap: 1, x, nom: this.plaque(.17, .1, 0, 0, 0), vue: 0 }); g.add(this.bidons[i]!.nom); this.cible(.34, .7, x, .3, .2, { bidon: i });
    }
    this.cible(.5, .95, -.95, .45, .16, { lieu: "robinet" }); this.cible(.56, .5, .93, .2, .16, { lieu: "balance" }); this.plan = .1;
  }
  private corps(b: Bidon): void { b.g.getObjectByName("corps")?.removeFromParent(); const c = new THREE.Group(); c.name = "corps"; const h = b.cap * LITRE + .03, m = new THREE.Mesh(new THREE.BoxGeometry(LARGE, h, LARGE).translate(0, h / 2, 0), new THREE.MeshStandardMaterial({ color: 0xdcebe6, transparent: true, opacity: .26, roughness: .25, depthWrite: false })); const k = new Chantier([]), o = { solide: false }; k.bloc(0, 0, 0, LARGE + .01, .015, LARGE + .01, "blanc", { ...o, r: .005 }); for (const s of [-1, 1]) { k.bloc(s * LARGE / 2, h, 0, .014, .016, LARGE + .014, "blanc", { ...o, r: .004 }); k.bloc(0, h, s * LARGE / 2, LARGE + .014, .016, .014, "blanc", { ...o, r: .004 }); } k.bloc(LARGE / 2 + .05, h * .35, 0, .02, h * .45, .03, "blanc", { ...o, r: .008 }); for (const y of [.35, .76]) k.bloc(LARGE / 2 + .025, h * y, 0, .06, .02, .03, "blanc", { ...o, r: .006 }); c.add(m, k.finir()); b.g.add(c); }
  installer(t: Tirage): void {
    this.b = t.bidons; this.etat = [0, 0]; this.anim = null; this.poids = null; this.ouverte = 0; this.lampe.visible = true; this.afficher("0 kg");
    this.bidons.forEach((b, i) => { b.cap = i ? t.bidons.petit : t.bidons.grand; b.vue = 0; b.g.position.set(b.x, 0, 0); b.g.rotation.z = 0; this.corps(b); b.nom.position.set(0, .075, LARGE / 2 + .006); this.peindre(b.nom, 170, 100, (c) => { c.fillStyle = "#e4dcc4"; c.fillRect(0, 0, 170, 100); c.fillStyle = "#15191c"; c.font = `68px ${GRAS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`${b.cap} L`, 85, 54); }); });
  }
  private afficher(t: string, c = "#6dffa0"): void { if (t + c === this.balanceT) return; this.balanceT = t + c; this.peindre(this.balance, 300, 56, (k) => { k.fillStyle = "#0d1a12"; k.fillRect(0, 0, 300, 56); k.fillStyle = c; k.font = `46px ${POLICE}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(t, 150, 32); }); }
  get occupe(): boolean { return !!this.anim; }
  /** Le bidon va faire son geste, puis revient à sa place. */
  faire(g: Geste): void {
    if (this.anim) return; const i = g === "remplirG" || g === "viderG" || g === "GversP" ? 0 : 1, autre = this.bidons[1 - i]!, h = this.bidons[i]!.cap * LITRE, applique = () => { this.etat = geste(this.b, this.etat, g); this.quand.geste?.(g); };
    this.anim = g.startsWith("remplir") ? { t: 0, d: 1.5, qui: i, vers: this.lieux.robinet.clone().setY(.03), penche: 0, milieu: applique, fait: false, coule: true } : { t: 0, d: 1.3, qui: i, vers: g.startsWith("vider") ? this.lieux.evier.clone().setX(-.75).setY(.2) : v(autre.x + (i ? .2 : -.2), autre.cap * LITRE + .12, 0), penche: g.startsWith("vider") || i ? 1.5 : -1.5, milieu: applique, fait: false, coule: false };
    if (h > .4 && !this.anim.coule) this.anim.vers.y += .02;
  }
  peser(i: number): void { if (this.anim) return; const kg = this.etat[i]!; this.anim = { t: 0, d: 1.8, qui: i, vers: this.lieux.balance.clone(), penche: 0, milieu: () => { this.poids = kg; this.afficher(`${kg} kg`, kg === this.b.cible ? "#6dffa0" : "#ff7a5c"); this.pesee?.(kg); }, fait: false, coule: false }; }
  override saisir(o: THREE.Object3D | null, p: THREE.Vector3): boolean { if (this.anim || o?.userData.bidon === undefined) return false; this.tient = o.userData.bidon as number; this.main.copy(p); return true; }
  override tirer(p: THREE.Vector3): void { this.main.copy(p); }
  override lacher(): void {
    const i = this.tient; this.tient = -1; if (i < 0) return; const { x } = this.main, autre = this.bidons[1 - i]!; if (Math.abs(x - this.bidons[i]!.x) < .12) return;
    if (x < -.68) this.faire(this.etat[i] === 0 ? (i ? "remplirP" : "remplirG") : this.main.y > .42 || this.etat[i]! < this.bidons[i]!.cap && this.main.y > .3 ? (i ? "remplirP" : "remplirG") : i ? "viderP" : "viderG"); else if (x > .62) this.peser(i); else if (Math.abs(x - autre.x) < .3) this.faire(i ? "PversG" : "GversP");
  }
  override image(dt: number): void {
    const a = this.anim; this.filet.visible = false;
    if (a) { a.t += dt / a.d; const b = this.bidons[a.qui]!, k = a.t < .3 ? doux(a.t / .3) : a.t > .75 ? 1 - doux((a.t - .75) / .25) : 1, o = v(b.x, 0, 0); b.g.position.lerpVectors(o, a.vers, k); b.g.position.y += Math.sin(Math.min(1, k) * Math.PI) * .12; b.g.rotation.z = a.penche * (a.t > .3 && a.t < .75 ? doux((a.t - .3) / .15) : a.t >= .75 ? k : 0);
      if (a.coule && a.t > .28 && a.t < .74) { this.filet.visible = true; this.filet.scale.y = .72; this.filet.position.set(-.93, .38, 0); } if (a.t > .45 && !a.fait) { a.fait = true; a.milieu(); } if (a.t >= 1) { b.g.position.copy(o); b.g.rotation.z = 0; this.anim = null; if (this.poids !== null) { this.poids = null; if (!this.ouverte) this.afficher("0 kg"); } } }
    else if (this.tient >= 0) { const b = this.bidons[this.tient]!; b.g.position.x += (borne(this.main.x, -1.1, 1.1) - b.g.position.x) * Math.min(1, dt * 18); b.g.position.y += (borne(this.main.y - .15, 0, .6) - b.g.position.y) * Math.min(1, dt * 18); b.g.position.z = .12; } else for (const b of this.bidons) { b.g.position.x += (b.x - b.g.position.x) * Math.min(1, dt * 12); b.g.position.y += -b.g.position.y * Math.min(1, dt * 12); b.g.position.z = 0; }
    this.bidons.forEach((b, i) => { b.vue += (this.etat[i]! - b.vue) * Math.min(1, dt * 7); const y = Math.max(.0001, b.vue * LITRE); b.eau.scale.y = y; b.eau.position.y = .016; b.surface.position.y = y + .017; b.eau.visible = b.surface.visible = b.vue > .04 && Math.abs(b.g.rotation.z) < .9; });
    if (this.ouverte > 0) { this.ouverte = Math.min(1, this.ouverte + dt); this.vitre.rotation.y = -doux(this.ouverte) * 1.9; } else this.vitre.rotation.y = 0;
  }
}

/* ── 6. Le disque à décoder ── */
export class Disque extends Epreuve {
  readonly cadre = { x: 0, y: 0, l: 1.34, h: 1.34 }; cran = 0; private inscrit = 0; private dedans: THREE.Mesh; private vue = 0; private depart: { a: number; c: number } | null = null;
  constructor() {
    super(19.33, 1.55, -33.6, -Math.PI / 2); const anneau = (r0: number, r1: number, fond: string, encre: string, t: number) => new THREE.Mesh(new THREE.CircleGeometry(r1, 72), new THREE.MeshStandardMaterial({ roughness: .55, transparent: true, emissive: 0xffffff, emissiveIntensity: .12, map: toile(1024, 1024, (k) => { k.translate(512, 512); k.fillStyle = fond; k.beginPath(); k.arc(0, 0, 511, 0, 7); k.fill(); k.strokeStyle = encre; k.lineWidth = 4; k.font = `${t}px ${GRAS}`; k.textAlign = "center"; k.textBaseline = "middle"; const m = (r0 + r1) / 2 / r1 * 512; for (let i = 0; i < 26; i++) { k.save(); k.rotate(i * Math.PI / 13); k.fillStyle = encre; k.fillText(String.fromCharCode(65 + i), 0, -m + 4); k.rotate(Math.PI / 26); k.beginPath(); k.moveTo(0, -r0 / r1 * 512); k.lineTo(0, -506); k.stroke(); k.restore(); } }) }));
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(.66, .66, .06, 60).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x22282c, roughness: .5 })); this.groupe.add(socle); const dehors = anneau(.46, .62, "#d9d3bb", "#15191c", 66); dehors.position.z = .034; this.groupe.add(dehors); this.dedans = anneau(.29, .45, "#5a2f86", "#f3ead0", 82); this.dedans.position.z = .05; this.groupe.add(this.dedans);
    const c = new Chantier([]); c.bloc(0, -.05, .055, .1, .1, .05, "jaune", { r: .03, solide: false }); this.groupe.add(c.finir()); const t = this.plaque(.44, .2, 0, .15, .062); this.peindre(t, 440, 200, (k) => { k.textAlign = "center"; k.fillStyle = "#f3ead0"; k.font = `34px ${POLICE}`; k.fillText("dehors : le mur", 220, 70); k.fillText("dedans : la vérité", 220, 120); }); t.position.y = -.17; this.cible(1.3, 1.3, 0, 0, .1, {}); this.plan = .06;
  }
  installer(t: Tirage): void { this.inscrit = t.message.absents; this.cran = 0; this.vue = 0; }
  regler(c: number): void { const n = ((c % 26) + 26) % 26; if (n !== this.cran) { this.cran = n; this.quand.cran?.(); } }
  override saisir(_o: THREE.Object3D | null, p: THREE.Vector3): boolean { if (Math.hypot(p.x, p.y) > .7) return false; this.depart = { a: Math.atan2(p.x, p.y), c: this.cran }; return true; }
  override tirer(p: THREE.Vector3): void { const d = this.depart; if (!d) return; let e = Math.atan2(p.x, p.y) - d.a; e = Math.atan2(Math.sin(e), Math.cos(e)); this.regler(d.c + Math.round(e / (Math.PI / 13))); }
  override lacher(): void { this.depart = null; }
  get juste(): boolean { return this.cran === this.inscrit; }
  override image(dt: number): void { let e = this.cran - this.vue % 26; e = ((e + 39) % 26) - 13; this.vue += e * Math.min(1, dt * 14); this.dedans.rotation.z = -this.vue * Math.PI / 13; }
}

/* ── 7. Le clavier de la grille ── */
export class Clavier extends Epreuve {
  readonly cadre = { x: 0, y: .05, l: .72, h: 1.06 }; saisie = ""; private code = ""; private ecran: ReturnType<Epreuve["plaque"]>; private dessins: ReturnType<Epreuve["plaque"]>; private touches: { m: THREE.Object3D; k: number }[] = []; valider: (() => void) | null = null; private couleur = "#6dffa0";
  constructor() {
    super(1.86, 1.42, -37.93, 0); const c = new Chantier([]); c.bloc(0, -.42, -.03, .56, .94, .1, "fer", { r: .025, solide: false }); this.groupe.add(c.finir()); this.dessins = this.plaque(.5, .15, 0, .42, .03, true); this.ecran = this.plaque(.46, .14, 0, .24, .026, true);
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"].forEach((t, i) => { const x = ((i % 3) - 1) * .155, y = .09 - Math.floor(i / 3) * .135, g = new THREE.Group(), k = new Chantier([]); k.bloc(0, -.055, 0, .135, .11, .04, t === "OK" ? "vert" : t === "C" ? "rouge" : "fonce", { r: .012, solide: false }); g.add(k.finir()); const n = this.plaque(.12, .1, 0, 0, .0205); this.peindre(n, 120, 100, (q) => { q.fillStyle = "#f3ead0"; q.font = `${t.length > 1 ? 50 : 66}px ${GRAS}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(t, 60, 54); }); g.add(n); g.position.set(x, y, .035); this.groupe.add(g); this.touches.push({ m: g, k: 0 }); this.cible(.15, .13, x, y, .08, { t, i }); });
  }
  installer(t: Tirage): void { this.code = codeSortie(t.sortie).join(""); this.saisie = ""; this.ecrire(); this.peindre(this.dessins, 500, 150, (c) => { c.fillStyle = "#0d1a12"; c.fillRect(0, 0, 500, 150); c.fillStyle = "#f3ead0"; t.sortie.ordre.forEach((s, i) => peindreDessin(c, s, 26 + i * 120, 30, 90)); }); }
  private ecrire(): void { this.peindre(this.ecran, 460, 140, (c) => { c.fillStyle = "#0d1a12"; c.fillRect(0, 0, 460, 140); c.fillStyle = this.couleur; c.font = `96px ${POLICE}`; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 0; i < 4; i++) c.fillText(this.saisie[i] ?? "_", 62 + i * 112, 78); }); }
  appuyer(t: string): void { const i = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"].indexOf(t); if (i < 0) return; this.touches[i]!.k = 1; this.couleur = "#6dffa0"; if (t === "OK") { this.valider?.(); return; } if (t === "C") this.saisie = ""; else if (this.saisie.length < 4) this.saisie += t; this.quand.cran?.(); this.ecrire(); }
  effacer(): void { this.saisie = this.saisie.slice(0, -1); this.ecrire(); }
  refuser(): void { this.saisie = ""; this.couleur = "#ff7a5c"; this.ecrire(); }
  override toucher(o: THREE.Object3D): void { this.appuyer(o.userData.t as string); }
  get juste(): boolean { return this.saisie === this.code; }
  override image(dt: number): void { for (const t of this.touches) { t.k = Math.max(0, t.k - dt * 7); t.m.position.z = .035 - .018 * Math.min(1, t.k); } }
}
export { MAIN };

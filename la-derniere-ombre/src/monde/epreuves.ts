import * as THREE from "three";
import { LITRES_MAX, codeCadenas, codeSortie, demande, hauteur, manques, nombres, rang } from "../enigmes.ts";
import type { Besoin, Tirage } from "../enigmes.ts";
import { peindreDessin } from "../dessins.ts";
import { fondre, images, objet } from "./modeles.ts";
import { Chantier, GRAS, MAIN, POLICE, borne, doux, lueur, toile, v } from "./outils.ts";

/** Un objet que l'on regarde de près. Son repère local fait face à l'élève : x à droite, y en haut, z vers les yeux. */
export abstract class Epreuve<S = Tirage> {
  readonly groupe = new THREE.Group();
  /** Ce que la caméra doit cadrer : centre local, largeur, hauteur. */
  abstract readonly cadre: { x: number; y: number; l: number; h: number };
  /** Plan local dans lequel on fait glisser. */
  plan = .05; cibles: THREE.Object3D[] = []; quand: { cran?: () => void } = {};
  constructor(x: number, y: number, z: number, cap: number) { this.groupe.position.set(x, y, z); this.groupe.rotation.y = cap; }
  abstract installer(t: S): void;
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
export const fleche = (sens: number) => (c: CanvasRenderingContext2D, L: number, H: number) => { c.fillStyle = "#f3ead0"; c.beginPath(); c.moveTo(L * (.5 + sens * .4), H / 2); c.lineTo(L * (.5 - sens * .32), H * .08); c.lineTo(L * (.5 - sens * .32), H * .92); c.fill(); };
/** Une étiquette de papier : la vraie texture, puis l'encre. */
export const etiquette = (c: CanvasRenderingContext2D, L: number, H: number, n = "page") => { const i = images.get(n)!, k = .55; c.drawImage(i, i.width * .2, i.height * .2, i.width * k, i.width * k * H / L, 0, 0, L, H); c.strokeStyle = "rgba(60,40,20,.45)"; c.lineWidth = H * .05; c.strokeRect(0, 0, L, H); c.fillStyle = "#1b1812"; c.textAlign = "center"; c.textBaseline = "middle"; };
/** Un afficheur : fond de verre noir, lignes de balayage. */
export const afficheur = (c: CanvasRenderingContext2D, L: number, H: number) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#07120c"); g.addColorStop(1, "#10241a"); c.fillStyle = g; c.fillRect(0, 0, L, H); c.fillStyle = "rgba(120,255,170,.05)"; for (let y = 0; y < H; y += 4) c.fillRect(0, y, L, 1.5); };
export const matiereDe = (o: THREE.Object3D, n: string) => { let r: THREE.MeshStandardMaterial | null = null; o.traverse((x) => { const m = (x as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.name === n) r = m; }); return r as THREE.MeshStandardMaterial | null; };

/* ── 1. Le cadenas à quatre molettes ── */
const PAS_M = .0464, HAUT_M = .1426;
export class Cadenas extends Epreuve {
  readonly cadre = { x: -.03, y: .1, l: .34, h: .4 }; valeurs = [0, 0, 0, 0]; private code = [0, 0, 0, 0]; private molettes: THREE.Object3D[] = []; private bande: ReturnType<Epreuve["plaque"]>; private anse: THREE.Object3D; private corps = new THREE.Group(); private reperes: THREE.Object3D[] = []; private tour = [0, 0, 0, 0]; private depart = { i: -1, x: 0, v: 0, bouge: false }; tombe = 0; /** La molette que commande le clavier. */ choisie = 0; /** Le cadenas pivote pour présenter ses chiffres bien en face. */ face = 0;
  constructor() {
    super(-2.37, 1.12, -2.6, -Math.PI / 2); const chaine = objet("chaine", 0, .345, 0, [.78, 1, 1]); chaine.rotation.z = .02; this.groupe.add(chaine, this.corps); this.corps.add(objet("cadenas_corps")); this.corps.add(this.anse = objet("cadenas_anse"));
    this.bande = this.plaque(.078, .2, -.124, HAUT_M - 1.5 * PAS_M, .128); this.bande.rotation.y = .12; this.corps.add(this.bande);
    for (let i = 0; i < 4; i++) { const y = HAUT_M - i * PAS_M, m = objet("cadenas_molette", 0, y, .0888); this.corps.add(m); this.molettes.push(m); const g = new THREE.Group(); for (const s of [-1, 1]) { const p = this.plaque(.013, .02, s * .067, y, .146, true); this.peindre(p, 26, 40, fleche(s)); g.add(p); this.cible(.07, PAS_M, s * .035, y, .15, { i, d: s }); } this.corps.add(g); this.reperes.push(g); } this.plan = .14;
  }
  installer(t: Tirage): void {
    this.code = codeCadenas(t.cadenas); this.valeurs = [0, 0, 0, 0]; this.tombe = 0; this.choisie = 0; this.groupe.visible = true; this.corps.position.set(0, 0, 0); this.corps.rotation.set(0, 0, 0);
    this.peindre(this.bande, 312, 800, (c, L, H) => { c.drawImage(images.get("note")!, 60, 40, 180, 400, 0, 0, L, H); c.fillStyle = "#1b1812"; const p = PAS_M / .2 * H; t.cadenas.ordre.forEach((s, i) => { const y = H / 2 + (i - 1.5) * p; peindreDessin(c, s, 46, y - 66, 132); c.beginPath(); c.moveTo(L - 30, y); c.lineTo(L - 86, y - 30); c.lineTo(L - 86, y + 30); c.fill(); }); });
  }
  tourner(i: number, d: number): void { this.valeurs[i] = (this.valeurs[i]! + d + 10) % 10; this.choisie = i; this.quand.cran?.(); }
  ecrire(i: number, n: number): void { this.valeurs[i] = n; this.choisie = i; this.quand.cran?.(); }
  override toucher(o: THREE.Object3D): void { this.tourner(o.userData.i as number, o.userData.d as number); }
  override saisir(o: THREE.Object3D | null, p: THREE.Vector3): boolean { if (!o) return false; const i = o.userData.i as number; this.depart = { i, x: p.x, v: this.valeurs[i]!, bouge: false }; this.choisie = i; return true; }
  override tirer(p: THREE.Vector3): void { const d = this.depart; if (d.i < 0) return; const n = Math.round((d.x - p.x) / .026); if (n) d.bouge = true; const x = (((d.v + n) % 10) + 10) % 10; if (d.bouge && x !== this.valeurs[d.i]) this.ecrire(d.i, x); }
  override lacher(): void { this.depart.i = -1; }
  get juste(): boolean { return this.valeurs.every((x, i) => x === this.code[i]); }
  override image(dt: number): void {
    this.valeurs.forEach((x, i) => { let e = x - this.tour[i]! % 10; e = ((e + 15) % 10) - 5; this.tour[i] = this.tour[i]! + e * Math.min(1, dt * 14); this.molettes[i]!.rotation.y = -this.tour[i]! * Math.PI / 5; this.reperes[i]!.visible = i === this.choisie; });
    if (this.tombe > 0 && this.groupe.visible) { this.tombe += dt; const k = this.tombe - .5, c = this.corps; this.anse.position.y = borne(this.tombe * .3, 0, .07); if (k > 0) { c.position.y = -5 * k * k; c.rotation.z = -k * 1.4; c.rotation.x = k; } if (c.position.y < -1.05) this.groupe.visible = false; } else { this.anse.position.y = 0; this.corps.rotation.y += (this.face - this.corps.rotation.y) * Math.min(1, dt * 4); }
  }
}

/* ── 3. Le tableau électrique : huit appareils, et un groupe de secours qui ne peut pas tout ── */
export class Tableau extends Epreuve {
  readonly cadre = { x: .06, y: .02, l: 1.76, h: 1.36 }; leves = Array<boolean>(8).fill(false); private d!: Tirage["disj"]; private leviers: THREE.Object3D[] = []; private diodes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = []; private noms: ReturnType<Epreuve["plaque"]>[] = []; private titre: ReturnType<Epreuve["plaque"]>; private grand = new THREE.Group(); abaisse = 0;
  constructor() {
    super(6.3, 1.45, -19, -Math.PI / 2); this.groupe.add(objet("coffret", .06, .02, 0)); const c = new Chantier([]), o = { solide: false }; for (const s of [-1, 1]) c.bloc(.06, .02 + s * .66 - .02, .03, 1.76, .04, .07, "fer", { ...o, r: .008 }), c.bloc(.06 + s * .86, -.66, .03, .04, 1.36, .07, "fer", { ...o, r: .008 }); c.bloc(.7, -.46, .03, .24, .72, .03, "fonce", { ...o, r: .006 }); this.groupe.add(c.finir());
    this.titre = this.plaque(1.6, .19, .06, .56, .066, true); const fixes: THREE.Object3D[] = [];
    for (const [x, t] of [[-.42, "COULOIR"], [.18, "HALL"]] as const) { const m = this.plaque(.5, .085, x, .395, .05); this.peindre(m, 500, 85, (k, L, H) => { k.fillStyle = "#2f5650"; k.fillRect(0, 0, L, H); k.fillStyle = "#e6dcc3"; k.font = `56px ${GRAS}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(t, L / 2, H * .54); }); }
    for (let i = 0; i < 8; i++) {
      const x = i < 4 ? -.68 : -.08, y = [.235, .03, -.175, -.47][i % 4]!, k = [1, .8, .9] as const; this.noms.push(this.plaque(.4, .175, x + .29, y, .05)); fixes.push(objet("inter_plaque", x, y + .008, .055, k)); const g = objet("inter_bascule", x, y + .004, .055, k); this.groupe.add(g); this.leviers.push(g);
      const d = new THREE.Mesh(new THREE.SphereGeometry(.014, 12, 8), new THREE.MeshBasicMaterial({ color: 0x401512, toneMapped: false })); d.position.set(x + .068, y + .06, .056); this.groupe.add(d); this.diodes.push(d); this.cible(.58, .2, x + .21, y, .16, { i });
    } this.groupe.add(fondre(fixes));
    { this.grand.add(objet("levier")); this.grand.position.set(.7, -.12, .1); this.groupe.add(this.grand); const t = this.plaque(.24, .07, .7, .28, .05); this.peindre(t, 240, 70, (q, L, H) => { etiquette(q, L, H, "note"); q.font = `36px ${GRAS}`; q.fillText("COURANT", 120, 38); }); this.cible(.3, .8, .7, -.1, .24, { levier: true }); }
  }
  installer(t: Tirage): void {
    const d = this.d = t.disj; this.leves.fill(false); this.abaisse = 0; const l = [...d.couloir.map((e) => [e.nom, `${e.n} × ${e.w} W`]), ["Grande porte", `${d.porte} W`], ...d.hall.map((e) => [e.nom, `${e.n} × ${e.w} W`]), ["Horloge", `${d.horloge} W`]];
    this.noms.forEach((m, i) => this.peindre(m, 480, 210, (c, L, H) => { etiquette(c, L, H); c.font = `${i === 3 ? 54 : 60}px ${GRAS}`; c.fillText(l[i]![0]!, L / 2, 62); c.font = `84px ${GRAS}`; c.fillText(l[i]![1]!, L / 2, 148, L * .92); }));
    this.peindre(this.titre, 1280, 152, (c, L, H) => { afficheur(c, L, H); c.fillStyle = "#6dffa0"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `82px ${POLICE}`; c.fillText(`GROUPE DE SECOURS : ${d.max} W AU MAXIMUM`, L / 2, H * .55, L * .94); });
  }
  basculer(i: number): void { this.leves[i] = !this.leves[i]; this.quand.cran?.(); }
  override toucher(o: THREE.Object3D): void { if (o.userData.levier) this.valider?.(); else this.basculer(o.userData.i as number); }
  valider: (() => void) | null = null;
  get nombre(): number { return this.leves.filter(Boolean).length; }
  get total(): number { return demande(this.d, this.leves); }
  get manque(): Besoin[] { return manques(this.leves); }
  /** Deux éclairages allumés au même endroit : l'un des deux ne sert à rien. */
  get double(): boolean { const n = (a: number) => this.leves.slice(a, a + 3).filter(Boolean).length; return n(0) > 1 || n(4) > 1; }
  get juste(): boolean { return !this.manque.length && this.total <= this.d.max; }
  sauter(): void { this.leves.fill(false); this.abaisse = 0; }
  override image(dt: number): void { this.leviers.forEach((l, i) => { const but = this.leves[i] ? 1 : 0, k = l.userData.k = (l.userData.k ?? 0) + (but - (l.userData.k ?? 0)) * Math.min(1, dt * 18); l.scale.y = .8 * (Math.cos(k * Math.PI) || .001); this.diodes[i]!.material.color.setHex(this.leves[i] ? 0x5dff8a : 0x401512); }); const q = this.grand.userData.k = (this.grand.userData.k ?? 0) + (this.abaisse - (this.grand.userData.k ?? 0)) * Math.min(1, dt * 9); this.grand.rotation.x = .42 + q * 2.3; }
}

/* ── 4. L'horloge du hall ── */
export class Horloge extends Epreuve {
  readonly cadre = { x: 0, y: 0, l: 1.9, h: 1.9 }; minutes = 210; attendu = 0; private grande = new THREE.Group(); private petite = new THREE.Group(); private tient: "grande" | "petite" | null = null; private vue = 210;
  constructor() {
    super(-4.9, 1.72, -37.93, 0); const c = objet("horloge_cadre"), m = matiereDe(c, "horloge")!; m.emissive.setHex(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = .1; this.groupe.add(c);
    this.petite.add(objet("horloge_petite")); this.grande.add(objet("horloge_grande")); this.petite.position.z = .035; this.grande.position.z = .05; this.groupe.add(this.petite, this.grande, objet("horloge_axe", 0, 0, .03));
    { const f = new THREE.Mesh(new THREE.CircleGeometry(.77, 48), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .6, map: toile(1024, 1024, (k) => { k.translate(512, 512); k.fillStyle = "rgba(20,20,20,.8)"; for (let i = 0; i < 60; i++) if (i % 5) { k.save(); k.rotate(i * Math.PI / 30); k.fillRect(-2, -494, 4, 15); k.restore(); } k.globalAlpha = .3; k.globalCompositeOperation = "source-over"; k.drawImage(images.get("griffures")!, -330, 60, 380, 210); k.globalAlpha = .5; k.strokeStyle = "#101010"; k.lineWidth = 2.5; k.beginPath(); k.moveTo(120, -500); k.lineTo(60, -250); k.lineTo(150, -90); k.lineTo(110, 160); k.moveTo(60, -250); k.lineTo(-150, -140); k.stroke(); }) })); f.position.z = .052; f.position.z = .048; this.groupe.add(f); }
    this.cible(1.8, 1.8, 0, 0, .13, {}); this.plan = .06;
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

/* ── 5. La colonne d'eau, sa règle, la pompe et la lampe qui flotte ── */
const SOCLE = .06, CM = .01;
export class Colonne extends Epreuve {
  readonly cadre = { x: .16, y: .52, l: 1.66, h: 1.26 }; litres = 0; /** Hauteur de l'eau, en centimètres. */ niveau = 0; vide = false; /** La lampe est en haut, à portée de main. */ arrivee = false; lampe: THREE.Object3D; fini: ((sens: -1 | 0 | 1) => void) | null = null;
  private p!: Tirage["pompe"]; private anim: { t: number; vers: number; sens: -1 | 0 | 1; dit: boolean } | null = null; private eau: THREE.Mesh; private surface: THREE.Mesh; private verre: THREE.Mesh; private col: THREE.Mesh; private galets = new THREE.Group(); private regle: ReturnType<Epreuve["plaque"]>; private fente: ReturnType<Epreuve["plaque"]>; private nappe: THREE.Mesh; private flaque: THREE.Mesh; private etincelles: THREE.Mesh[] = []; private temoin: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; private roue = new THREE.Group(); private bouton: THREE.Mesh; private ecran: ReturnType<Epreuve["plaque"]>; private depart: { a: number; l: number } | null = null; private temps = 0; private X = .3;
  constructor() {
    super(-12.4, .87, -36.12, 0); const X = this.X, c = new Chantier([]), o = { solide: false }; this.groupe.add(objet("robinet", -.98, .02, -.12, 1.25));
    c.bloc(-.42, 0, -.02, .42, .5, .3, "bas", { ...o, r: .02 }); c.bloc(-.42, .5, -.02, .46, .03, .34, "fer", { ...o, r: .01 }); c.bloc(-.42, .02, .135, .34, .02, .01, "fonce", { ...o, r: 0 }); for (const [x, l] of [[-.76, .28], [0, .44]] as const) c.bloc(x, .06, -.02, l, .05, .05, "fonce", { ...o, r: .02 }); c.bloc(X, 0, 0, .34, .05, .34, "fonce", { ...o, r: .015 });
    c.bloc(.84, 0, .06, .34, .045, .09, "blanc", { ...o, r: .012 }); for (let i = 0; i < 3; i++) c.bloc(.74 + i * .1, .045, .06, .055, .006, .055, "fonce", { ...o, r: .002 }); c.bloc(.76, .045, .06, .05, .05, .05, "noir", { ...o, r: .01 }); c.bloc(.96, .06, -.27, .02, .02, .6, "noir", { ...o, r: .005 }); c.bloc(X + .2, .05, -.03, .02, 1.02, .02, "fer", { ...o, r: .004 }); this.groupe.add(c.finir());
    this.temoin = new THREE.Mesh(new THREE.BoxGeometry(.03, .012, .03), new THREE.MeshBasicMaterial({ color: 0xff4a34, toneMapped: false })); this.temoin.position.set(.985, .05, .06); this.groupe.add(this.temoin);
    const bleu = new THREE.MeshStandardMaterial({ color: 0x3aa0d8, emissive: 0x1c5f88, emissiveIntensity: .5, roughness: .15, transparent: true, opacity: .62, depthWrite: false }), rond = (r0: number, r1: number, ouvert = false) => new THREE.CylinderGeometry(r0, r1, 1, 40, 1, ouvert).translate(0, .5, 0);
    this.eau = new THREE.Mesh(rond(.96, .96), bleu); this.eau.renderOrder = 1; this.surface = new THREE.Mesh(new THREE.CircleGeometry(.96, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xaee6ff, transparent: true, opacity: .55, depthWrite: false })); this.surface.renderOrder = 2;
    this.verre = new THREE.Mesh(rond(1, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfe9ec, transparent: true, opacity: .2, roughness: .06, side: THREE.DoubleSide, depthWrite: false })); this.verre.renderOrder = 3; this.col = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 10, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8b9498, roughness: .35, metalness: .7 }));
    this.nappe = new THREE.Mesh(rond(1.05, 1.05, true), new THREE.MeshBasicMaterial({ color: 0x8fd4f5, transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false })); this.nappe.renderOrder = 4; this.flaque = new THREE.Mesh(new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2c6f94, transparent: true, opacity: .55, roughness: .05, depthWrite: false })); this.flaque.position.set(X + .22, .004, .12);
    for (const m of [this.eau, this.surface, this.verre, this.col, this.nappe]) { m.position.set(X, SOCLE, 0); } this.groupe.add(this.eau, this.surface, this.verre, this.col, this.nappe, this.flaque, this.galets); this.galets.position.set(X, SOCLE, 0);
    { const g = new THREE.DodecahedronGeometry(1), m = [0x6a6257, 0x4d4a45, 0x857a69].map((k) => new THREE.MeshStandardMaterial({ color: k, roughness: .9 })); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .07 * Math.sqrt(i / 26), b = new THREE.Mesh(g, m[i % 3]!); b.position.set(Math.cos(a) * r, .008 + (i % 4) * .005, Math.sin(a) * r); b.scale.set(.014, .009, .013); b.rotation.y = a; this.galets.add(b); } }
    this.regle = this.plaque(.13, 1, X + .2, .5, .002); this.fente = this.plaque(.06, .05, X, .1, .1); this.fente.material.transparent = true; this.fente.renderOrder = 5; this.peindre(this.fente, 120, 100, (k) => { k.strokeStyle = "rgba(10,16,18,.9)"; k.lineWidth = 5; k.beginPath(); k.moveTo(4, 40); k.lineTo(34, 52); k.lineTo(56, 40); k.lineTo(84, 58); k.lineTo(116, 46); k.moveTo(56, 40); k.lineTo(64, 14); k.moveTo(84, 58); k.lineTo(78, 92); k.stroke(); });
    this.lampe = objet("lampe", X, .3, 0, 1, 0); this.lampe.rotation.z = Math.PI / 2; const h = lueur(0x8a4dff, .42, .5); this.lampe.add(h); this.groupe.add(this.lampe);
    for (let i = 0; i < 7; i++) { const e = new THREE.Mesh(new THREE.BoxGeometry(.05, .006, .006), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffd27a : 0xff9a3c, toneMapped: false })); e.visible = false; this.groupe.add(e); this.etincelles.push(e); }
    this.ecran = this.plaque(.3, .11, -.42, .41, .136, true); { const t = this.plaque(.34, .05, -.42, .318, .134); this.peindre(t, 680, 100, (k, L, H) => { etiquette(k, L, H, "note"); k.font = `58px ${GRAS}`; k.fillText("LITRES À POMPER", L / 2, H * .54, L * .92); }); }
    { const r = new THREE.Mesh(new THREE.CylinderGeometry(.095, .1, .04, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2a3034, roughness: .5, metalness: .4 })); this.roue.add(r); for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.006, .016, .044), new THREE.MeshStandardMaterial({ color: 0x15191b })); m.position.set(Math.sin(i * Math.PI / 10) * .098, Math.cos(i * Math.PI / 10) * .098, 0); m.rotation.z = -i * Math.PI / 10; this.roue.add(m); } const b = new THREE.Mesh(new THREE.BoxGeometry(.014, .06, .01), new THREE.MeshBasicMaterial({ color: 0xf3ead0, toneMapped: false })); b.position.set(0, .055, .022); this.roue.add(b); this.roue.position.set(-.42, .18, .15); this.groupe.add(this.roue); }
    for (const s of [-1, 1]) { const f = this.plaque(.045, .06, -.42 + s * .155, .18, .14, true); this.peindre(f, 45, 60, fleche(s)); this.cible(.09, .2, -.42 + s * .165, .18, .19, { pas: s }); }
    this.bouton = new THREE.Mesh(new THREE.CylinderGeometry(.035, .038, .03, 28).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc02a20, roughness: .4, emissive: 0x601008 })); this.bouton.position.set(-.42, .045, .15); this.groupe.add(this.bouton); this.cible(.2, .1, -.42, .045, .19, { pompe: true }); this.cible(.24, .24, -.42, .185, .18, { roue: true }); this.plan = .17;
  }
  valider: (() => void) | null = null;
  installer(t: Tirage): void {
    const p = this.p = t.pompe, r = Math.sqrt(1000 / p.parLitre / Math.PI) * CM, H = p.bord * CM; this.litres = 0; this.niveau = p.fond; this.anim = null; this.vide = this.arrivee = false; this.lampe.visible = true; this.nappe.visible = this.flaque.visible = false; this.afficher();
    this.verre.scale.set(r, H, r); this.col.scale.set(r, .1, r); this.col.position.y = SOCLE + H; this.nappe.scale.set(r, H, r); for (const m of [this.eau, this.surface]) m.scale.set(r, 1, r); this.fente.position.set(this.X, SOCLE + p.fond * CM, r + .003); this.galets.scale.setScalar(r / .09);
    const haut = p.bord + 3; this.regle.geometry.dispose(); this.regle.geometry = new THREE.PlaneGeometry(.13, haut * CM); this.regle.position.set(this.X + .2, SOCLE + haut * CM / 2, .012);
    this.peindre(this.regle, 208, haut * 16, (k, L, Ht) => { k.fillStyle = "#e9dfbd"; k.fillRect(0, 0, L, Ht); k.fillStyle = "#1b1812"; k.textBaseline = "middle"; k.textAlign = "right"; for (let c = 0; c <= p.bord; c++) { const y = Ht - c * 16, dix = c % 10 === 0; k.fillRect(0, y - (dix ? 2.5 : 1.2), dix ? 74 : c % 5 ? 30 : 50, dix ? 5 : 2.4); if (dix && c && c < p.bord - 7) { k.font = `78px ${GRAS}`; k.fillText(String(c), L - 6, y + 4); } } k.fillStyle = "#b3261e"; k.fillRect(0, Ht - p.bord * 16 - 5, L, 10); k.font = `84px ${GRAS}`; k.fillText(String(p.bord), L - 6, Ht - p.bord * 16 + 50); });
  }
  private afficher(): void { this.peindre(this.ecran, 390, 143, (k, L, H) => { afficheur(k, L, H); k.fillStyle = "#6dffa0"; k.font = `104px ${POLICE}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(`${this.litres} L`, L / 2, H * .56); }); }
  get occupe(): boolean { return !!this.anim; }
  get bord(): number { return SOCLE + this.p.bord * CM; }
  regler(n: number): void { const x = borne(Math.round(n), 0, LITRES_MAX); if (this.anim || this.arrivee || x === this.litres) return; this.litres = x; this.afficher(); this.quand.cran?.(); }
  /** La pompe envoie les litres d'un seul coup. Le résultat est dit quand l'eau s'arrête. */
  pomper(): void { if (this.anim || this.arrivee || !this.litres) return; const h = hauteur(this.p, this.litres), s = Math.sign(this.litres - this.p.litres) as -1 | 0 | 1; this.anim = { t: 0, vers: Math.min(h, this.p.bord), sens: s, dit: false }; }
  /** La lampe est déjà remontée : quand on reprend une partie. */
  remonter(): void { this.anim = null; this.arrivee = true; this.niveau = this.p.bord; }
  override toucher(o: THREE.Object3D): void { if (o.userData.pas) this.regler(this.litres + (o.userData.pas as number)); else if (o.userData.pompe) this.valider?.(); }
  override saisir(o: THREE.Object3D | null, p: THREE.Vector3): boolean { if (!o?.userData.roue) return false; this.depart = { a: Math.atan2(p.x + .42, p.y - .18), l: this.litres }; return true; }
  override tirer(p: THREE.Vector3): void { const d = this.depart; if (!d) return; let e = Math.atan2(p.x + .42, p.y - .18) - d.a; e = Math.atan2(Math.sin(e), Math.cos(e)); const n = Math.round(e / (Math.PI / 10)); if (n) { this.regler(d.l + n); d.l = borne(d.l + n, 0, LITRES_MAX); d.a += n * Math.PI / 10; } }
  override lacher(): void { this.depart = null; }
  override image(dt: number): void {
    this.temps += dt; const p = this.p, a = this.anim; if (!p) return; this.bouton.position.z = a && a.t < .4 ? .137 : .15; this.roue.rotation.z = -this.litres * Math.PI / 10; let deborde = 0;
    if (a) {
      a.t += dt; const monte = 1.1 + (a.vers - p.fond) / 34; if (a.t < monte) this.niveau = p.fond + (a.vers - p.fond) * doux(a.t / monte); else { this.niveau = a.vers; const q = a.t - monte; if (!a.dit && q > (a.sens > 0 ? .7 : .25)) { a.dit = true; this.fini?.(a.sens); } if (a.sens > 0) deborde = borne(q / .5, 0, 1) * borne((2.6 - q) / .6, 0, 1); if (a.sens === 0) { if (a.dit) { this.arrivee = true; this.anim = null; } } else if (q > 1.6) { this.niveau = Math.max(p.fond, a.vers - (q - 1.6) * 34); if (this.niveau <= p.fond) this.anim = null; } }
    } else if (!this.arrivee) this.niveau += (p.fond - this.niveau) * Math.min(1, dt * 3);
    const y = this.niveau * CM; this.eau.scale.y = y; this.surface.position.y = SOCLE + y + Math.sin(this.temps * 2.3) * .0015; this.lampe.position.y = SOCLE + Math.max(.17, y - .02) + Math.sin(this.temps * 1.9) * .004; this.lampe.rotation.x = Math.sin(this.temps * 1.3) * .05;
    this.nappe.visible = this.flaque.visible = deborde > 0; if (deborde) { const h = p.bord * CM * deborde; this.nappe.scale.y = h; this.nappe.position.y = SOCLE + p.bord * CM - h; this.flaque.scale.set(.42 * deborde, 1, .2 * deborde); } this.temoin.material.color.setHex(deborde > .4 ? 0x2a0f0c : 0xff4a34);
    this.etincelles.forEach((e, i) => { e.visible = deborde > .6; if (e.visible) { const q = (this.temps * 1.7 + i * .37) % 1; e.position.set(.84 + Math.cos(i * 2.1) * q * .22, .06 + q * .24 - q * q * .2, .1 + Math.sin(i * 1.7) * q * .12); e.rotation.z = i * 2.1 + q; e.scale.setScalar(1 - q); } });
  }
}

/* ── 6. La machine à lettres : les nombres du mur, et un clavier où chaque lettre porte son rang ── */
interface Case { n: number; l: string; sure: boolean; m: ReturnType<Epreuve["plaque"]> }
export class Machine extends Epreuve {
  readonly cadre = { x: .02, y: 0, l: 2.04, h: .98 }; cases: Case[] = []; choisie = 0; private touches: { m: THREE.Object3D; k: number }[] = []; private temps = 0;
  constructor() {
    super(19.36, 1.5, -33.6, -Math.PI / 2); const c = new Chantier([]), o = { solide: false }; c.bloc(.02, -.49, -.01, 2.04, .98, .04, "bois2", { ...o, r: .012 }); c.bloc(.02, -.465, .012, 1.99, .93, .02, "fonce", { ...o, r: .008 }); c.bloc(-.41, -.44, .02, 1.12, .88, .02, "noir", { ...o, r: .006 }); this.groupe.add(c.finir());
    for (let i = 0; i < 26; i++) { const l = String.fromCharCode(65 + i), x = .26 + (i % 7) * .113, y = .285 - Math.floor(i / 7) * .19, g = new THREE.Group(); g.add(objet("touche", 0, 0, 0, [1.12, 2.1, 1])); const n = this.plaque(.1, .15, 0, 0, .0155); this.peindre(n, 140, 210, (q, L) => { q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = "#f3ead0"; q.font = `112px ${GRAS}`; q.fillText(l, L / 2, 78); q.fillStyle = "#8fd0bd"; q.font = `66px ${GRAS}`; q.fillText(String(i + 1), L / 2, 170); }); g.add(n); g.position.set(x, y, .04); this.groupe.add(g); this.touches.push({ m: g, k: 0 }); this.cible(.112, .188, x, y, .07, { l }); } this.plan = .05;
  }
  installer(t: Tirage): void {
    for (const c of this.cases) { c.m.material.map?.dispose(); c.m.removeFromParent(); } this.cibles = this.cibles.filter((q) => { if (q.userData.i === undefined) return true; q.removeFromParent(); return false; }); this.cases = []; this.choisie = 0; const [a, b, ...r] = nombres(t.message), lignes: (number | null)[][] = [[...a!, null, ...b!], ...r];
    lignes.forEach((l, j) => l.forEach((n, i) => { if (n === null) return; const x = -.895 + i * .1385, y = .29 - j * .29, m = this.plaque(.13, .27, x, y, .036, true), k = this.cases.length; this.cases.push({ n, l: "", sure: false, m }); this.cible(.138, .288, x, y, .07, { i: k }); })); this.cases.forEach((_, i) => this.dessiner(i));
  }
  private dessiner(i: number): void { const q = this.cases[i]!, moi = i === this.choisie; this.peindre(q.m, 130, 270, (c, L, H) => { afficheur(c, L, H); if (moi) { c.fillStyle = "rgba(255,226,150,.16)"; c.fillRect(0, 0, L, H); } c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = moi ? "#ffe296" : "#c9d6cf"; c.font = `${q.n > 99 ? 54 : 66}px ${GRAS}`; c.fillText(String(q.n), L / 2, 52); c.fillStyle = q.sure ? "#6dffa0" : "#f3ead0"; c.font = `132px ${GRAS}`; c.fillText(q.l || "", L / 2, 178); c.lineWidth = moi ? 9 : 4; c.strokeStyle = moi ? "#ffe296" : "rgba(200,220,210,.3)"; c.strokeRect(3, 3, L - 6, H - 6); if (!q.l) { c.fillStyle = "rgba(243,234,208,.55)"; c.fillRect(L * .24, 226, L * .52, 7); } }); }
  choisir(i: number): void { const n = this.cases.length, a = this.choisie; this.choisie = ((i % n) + n) % n; if (a !== this.choisie) { this.dessiner(a); this.dessiner(this.choisie); } }
  /** La même lettre se pose partout où le mur a écrit le même nombre. */
  poser(l: string): void { const q = this.cases[this.choisie]!, t = l ? this.touches[rang(l) - 1] : undefined; if (t) t.k = 1; if (q.sure) { this.suivante(); return; } this.cases.forEach((c, i) => { if (c.n === q.n) { c.l = l; this.dessiner(i); } }); this.quand.cran?.(); if (l) this.suivante(); }
  private suivante(): void { const n = this.cases.length; for (let k = 1; k <= n; k++) { const i = (this.choisie + k) % n; if (!this.cases[i]!.l) { this.choisir(i); return; } } }
  get complet(): boolean { return this.cases.every((c) => c.l); }
  get trouvees(): number { return new Set(this.cases.filter((c) => c.l).map((c) => c.n)).size; } get total(): number { return new Set(this.cases.map((c) => c.n)).size; }
  /** Garde les bonnes lettres, efface les fausses, et renvoie ces dernières. */
  corriger(bonne: (n: number) => string): { n: number; l: string }[] { const f = new Map<number, string>(); this.cases.forEach((c) => { if (c.l && c.l !== bonne(c.n)) f.set(c.n, c.l); }); this.cases.forEach((c, i) => { if (!c.l) return; if (f.has(c.n)) c.l = ""; else c.sure = true; this.dessiner(i); }); if (f.size) { const i = this.cases.findIndex((c) => !c.l); this.choisir(i); } return [...f].map(([n, l]) => ({ n, l })); }
  override toucher(o: THREE.Object3D): void { if (o.userData.l) this.poser(o.userData.l as string); else if (o.userData.i !== undefined) { this.choisir(o.userData.i as number); this.quand.cran?.(); } }
  override image(dt: number): void { this.temps += dt; for (const t of this.touches) { t.k = Math.max(0, t.k - dt * 7); t.m.position.z = .04 - .012 * Math.min(1, t.k); } }
}

/* ── 7. Le clavier de la grille ── */
const Z_TOUCHE = .034;
export class Clavier extends Epreuve {
  readonly cadre: { x: number; y: number; l: number; h: number } = { x: 0, y: 0, l: .74, h: .92 }; saisie = ""; private code = ""; private ecran: ReturnType<Epreuve["plaque"]>; private dessins: ReturnType<Epreuve["plaque"]>; private touches: { m: THREE.Object3D; k: number }[] = []; valider: (() => void) | null = null; private couleur = "#6dffa0";
  constructor(x = 1.86, y = 1.42, z = -37.97, cap = 0) {
    super(x, y, z, cap); this.groupe.add(objet("clavier", 0, 0, .015)); this.dessins = this.plaque(.44, .13, 0, .285, .028, true); this.ecran = this.plaque(.44, .14, 0, .125, .028, true);
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"].forEach((t, i) => { const mot = t === "C" || t === "OK", x = mot ? .162 : [-.198, -.09, .018][t === "0" ? 1 : i % 3]!, y = t === "C" ? -.045 : t === "OK" || t === "0" ? -.315 : -.045 - Math.floor(i / 3) * .09, g = new THREE.Group(); g.add(objet(mot ? "touche_large" : "touche")); const n = this.plaque(mot ? .12 : .085, .07, 0, 0, .0155); this.peindre(n, mot ? 170 : 120, 100, (q, L) => { q.fillStyle = t === "OK" ? "#7dffab" : t === "C" ? "#ff8f7a" : "#f3ead0"; q.font = `${t.length > 1 ? 62 : 74}px ${GRAS}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(t, L / 2, 54); }); g.add(n); g.position.set(x, y, Z_TOUCHE); this.groupe.add(g); this.touches.push({ m: g, k: 0 }); this.cible(mot ? .135 : .106, .09, x, y, .06, { t, i }); }); this.plan = .03;
  }
  installer(t: Tirage): void { this.preparer(codeSortie(t.sortie).join(""), (c) => t.sortie.ordre.forEach((s, i) => peindreDessin(c, s, 26 + i * 120, 30, 90))); }
  /** Le code attendu, et ce qui est écrit au-dessus des touches. */
  preparer(code: string, bandeau: (c: CanvasRenderingContext2D, L: number, H: number) => void): void { this.code = code; this.saisie = ""; this.ecrire(); this.peindre(this.dessins, 500, 150, (c, L, H) => { afficheur(c, L, H); c.fillStyle = "#f3ead0"; bandeau(c, L, H); }); }
  private ecrire(): void { this.peindre(this.ecran, 460, 140, (c, L, H) => { afficheur(c, L, H); c.fillStyle = this.couleur; c.font = `96px ${POLICE}`; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 0; i < 4; i++) c.fillText(this.saisie[i] ?? "_", 62 + i * 112, 78); }); }
  appuyer(t: string): void { const i = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"].indexOf(t); if (i < 0) return; this.touches[i]!.k = 1; this.couleur = "#6dffa0"; if (t === "OK") { this.valider?.(); return; } if (t === "C") this.saisie = ""; else if (this.saisie.length < 4) this.saisie += t; this.quand.cran?.(); this.ecrire(); }
  effacer(): void { this.saisie = this.saisie.slice(0, -1); this.ecrire(); }
  refuser(): void { this.saisie = ""; this.couleur = "#ff7a5c"; this.ecrire(); }
  override toucher(o: THREE.Object3D): void { this.appuyer(o.userData.t as string); }
  get juste(): boolean { return this.saisie === this.code; }
  override image(dt: number): void { for (const t of this.touches) { t.k = Math.max(0, t.k - dt * 7); t.m.position.z = Z_TOUCHE - .012 * Math.min(1, t.k); } }
}
export { MAIN };

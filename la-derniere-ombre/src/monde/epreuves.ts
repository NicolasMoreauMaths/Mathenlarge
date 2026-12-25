import * as THREE from "three";
import { codeCadenas, codeSortie, geste } from "../enigmes.ts";
import type { Geste, Tirage } from "../enigmes.ts";
import { peindreDessin } from "../dessins.ts";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fondre, images, objet } from "./modeles.ts";
import { Chantier, GRAS, MAIN, POLICE, borne, doux, lueur, toile, v } from "./outils.ts";

/** Un objet que l'on regarde de près. Son repère local fait face à l'élève : x à droite, y en haut, z vers les yeux. */
export abstract class Epreuve<S = Tirage> {
  readonly groupe = new THREE.Group();
  /** Ce que la caméra doit cadrer : centre local, largeur, hauteur. */
  abstract readonly cadre: { x: number; y: number; l: number; h: number };
  /** Plan local dans lequel on fait glisser. */
  plan = .05; cibles: THREE.Object3D[] = []; quand: { cran?: () => void; geste?: (g: Geste) => void } = {};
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

/* ── 3. Le tableau des disjoncteurs ── */
export class Tableau extends Epreuve {
  readonly cadre = { x: .06, y: .02, l: 1.8, h: 1.4 }; leves = Array<boolean>(8).fill(false); valeurs: number[] = []; attendu = 0; private leviers: THREE.Object3D[] = []; private diodes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = []; private noms: ReturnType<Epreuve["plaque"]>[] = []; private titre: ReturnType<Epreuve["plaque"]>; private grand = new THREE.Group(); abaisse = 0;
  constructor() {
    super(6.3, 1.45, -19, -Math.PI / 2); this.groupe.add(objet("coffret", .06, .02, 0)); const c = new Chantier([]), o = { solide: false }; for (const s of [-1, 1]) c.bloc(.06, .02 + s * .66 - .02, .03, 1.76, .04, .07, "fer", { ...o, r: .008 }), c.bloc(.06 + s * .86, -.66, .03, .04, 1.36, .07, "fer", { ...o, r: .008 }); c.bloc(.67, -.46, .03, .24, .72, .03, "fonce", { ...o, r: .006 }); this.groupe.add(c.finir());
    this.titre = this.plaque(1.5, .28, .06, .46, .066, true); const fixes: THREE.Object3D[] = [];
    for (let i = 0; i < 8; i++) {
      const x = -.57 + (i % 4) * .29, y = i < 4 ? .06 : -.38; this.noms.push(this.plaque(.21, .09, x, y + .195, .05)); fixes.push(objet("inter_plaque", x, y, .055, [1.15, 1.15, .9])); const g = objet("inter_bascule", x, y - .005, .055, [1.15, 1.15, .9]); this.groupe.add(g); this.leviers.push(g);
      const d = new THREE.Mesh(new THREE.SphereGeometry(.013, 12, 8), new THREE.MeshBasicMaterial({ color: 0x401512, toneMapped: false })); d.position.set(x + .09, y + .07, .056); this.groupe.add(d); this.diodes.push(d); this.cible(.28, .42, x, y + .03, .16, { i });
    } this.groupe.add(fondre(fixes));
    { this.grand.add(objet("levier")); this.grand.position.set(.67, -.12, .1); this.groupe.add(this.grand); const t = this.plaque(.24, .07, .67, .28, .05); this.peindre(t, 240, 70, (q, L, H) => { etiquette(q, L, H, "note"); q.font = `36px ${GRAS}`; q.fillText("COURANT", 120, 38); }); this.cible(.3, .8, .67, -.1, .24, { levier: true }); }
  }
  installer(t: Tirage): void {
    this.valeurs = t.disj.valeurs; this.attendu = t.disj.cible; this.leves.fill(false); this.abaisse = 0;
    this.noms.forEach((m, i) => this.peindre(m, 240, 100, (c, L, H) => { etiquette(c, L, H); c.font = `66px ${GRAS}`; c.fillText(`${this.valeurs[i]} A`, 120, 54); }));
    this.peindre(this.titre, 900, 168, (c, L, H) => { afficheur(c, L, H); c.fillStyle = "#6dffa0"; c.textAlign = "center"; c.font = `74px ${POLICE}`; c.fillText(`IL FAUT ${this.attendu} A`, 450, 78); c.font = `44px ${POLICE}`; c.fillText("avec 4 interrupteurs levés", 450, 138); });
  }
  basculer(i: number): void { this.leves[i] = !this.leves[i]; this.quand.cran?.(); }
  override toucher(o: THREE.Object3D): void { if (o.userData.levier) this.valider?.(); else this.basculer(o.userData.i as number); }
  valider: (() => void) | null = null;
  get nombre(): number { return this.leves.filter(Boolean).length; }
  get total(): number { return this.valeurs.reduce((a, x, i) => a + (this.leves[i] ? x : 0), 0); }
  get juste(): boolean { return this.nombre === 4 && this.total === this.attendu; }
  sauter(): void { this.leves.fill(false); this.abaisse = 0; }
  override image(dt: number): void { this.leviers.forEach((l, i) => { const but = this.leves[i] ? 1 : 0, k = l.userData.k = (l.userData.k ?? 0) + (but - (l.userData.k ?? 0)) * Math.min(1, dt * 18); l.scale.y = 1.15 * (Math.cos(k * Math.PI) || .001); this.diodes[i]!.material.color.setHex(this.leves[i] ? 0x5dff8a : 0x401512); }); const q = this.grand.userData.k = (this.grand.userData.k ?? 0) + (this.abaisse - (this.grand.userData.k ?? 0)) * Math.min(1, dt * 9); this.grand.rotation.x = .42 + q * 2.3; }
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

/* ── 5. Les bidons, le robinet, l'évier et la balance ── */
interface Bidon { g: THREE.Group; eau: THREE.Object3D; surface: THREE.Mesh; corps: THREE.Object3D; niveau: THREE.Plane; cap: number; x: number; nom: ReturnType<Epreuve["plaque"]>; vue: number }
const LARGE = .25, LITRE = .062;
export class Paillasse extends Epreuve {
  readonly cadre = { x: -.02, y: .46, l: 2.6, h: 1.36 }; etat: [number, number] = [0, 0]; private b!: Tirage["bidons"]; private bidons: Bidon[] = []; private balance: ReturnType<Epreuve["plaque"]>; private filet: THREE.Mesh; private vitre: THREE.Group; lampe: THREE.Object3D; private anim: { t: number; d: number; qui: number; vers: THREE.Vector3; penche: number; milieu: () => void; fait: boolean; coule: boolean } | null = null; private tient = -1; private main = v(0, 0, 0); poids: number | null = null; ouverte = 0; pesee: ((kg: number) => void) | null = null; private balanceT = "";
  readonly lieux = { robinet: v(-.98, 0, .12), evier: v(-1.02, 0, 0), balance: v(.93, .15, -.02) };
  constructor() {
    super(-12.4, .87, -36.12, 0); const c = new Chantier([]), o = { solide: false }; this.groupe.add(objet("robinet", -.98, .02, -.12, 1.25), objet("balance", .93, 0, 0, [1, .9, 1]), objet("armoire", .93, .76, -.36, [.88, .56, .7])); c.bloc(.93, .735, -.36, .7, .03, .3, "fer", { ...o, r: .006 }); this.groupe.add(c.finir());
    this.balance = this.plaque(.2, .073, .93, .066, .262, true); this.balance.rotation.x = -.3; this.afficher("0 kg");
    this.vitre = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(.64, .39, .01), new THREE.MeshStandardMaterial({ color: 0xa8d0d0, transparent: true, opacity: .24, roughness: .1 })); m.position.x = .32; this.vitre.add(m, objet("bidon_bouchon", .6, -.12, .02, [.12, .2, .12])); this.vitre.position.set(.61, .97, -.225); this.groupe.add(this.vitre);
    { this.lampe = objet("lampe", .93, .83, -.34, 1.15, .5); const h = lueur(0x8a4dff, .6, .5); h.position.set(-.14, .02, .04); this.lampe.add(h); this.groupe.add(this.lampe); }
    this.filet = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, 1, 10), new THREE.MeshBasicMaterial({ color: 0x8fd4f5, transparent: true, opacity: .75 })); this.filet.visible = false; this.groupe.add(this.filet);
    for (const [i, x] of [-.3, .22].entries()) {
      const g = new THREE.Group(), eau = objet("bidon"), niveau = new THREE.Plane(v(0, -1, 0), 0), bleu = new THREE.MeshStandardMaterial({ color: 0x3aa0d8, emissive: 0x1c5f88, emissiveIntensity: .5, roughness: .2, clippingPlanes: [niveau], side: THREE.DoubleSide }); eau.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) { m.material = bleu; m.castShadow = false; } });
      const surface = new THREE.Mesh(new RoundedBoxGeometry(LARGE * .9, .002, LARGE * .9, 3, .001), new THREE.MeshBasicMaterial({ color: 0xaee6ff })); g.add(eau, surface); g.position.set(x, 0, 0); this.groupe.add(g); const corps = new THREE.Group(); corps.add(objet("bidon"), objet("bidon_bouchon")); g.add(corps);
      this.bidons.push({ g, eau, surface, corps, niveau, cap: 1, x, nom: this.plaque(.15, .09, 0, 0, 0), vue: 0 }); g.add(this.bidons[i]!.nom); this.cible(.34, .7, x, .3, .2, { bidon: i });
    }
    this.cible(.5, .95, -.95, .45, .16, { lieu: "robinet" }); this.cible(.56, .5, .93, .2, .16, { lieu: "balance" }); this.plan = .1;
  }
  /** La hauteur du plastique, pour que le bidon soit plein juste sous son bouchon. */
  private haut(cap: number): number { return cap * LITRE / .84; }
  installer(t: Tirage): void {
    this.b = t.bidons; this.etat = [0, 0]; this.anim = null; this.poids = null; this.ouverte = 0; this.lampe.visible = true; this.afficher("0 kg");
    this.bidons.forEach((b, i) => { b.cap = i ? t.bidons.petit : t.bidons.grand; b.vue = 0; b.g.position.set(b.x, 0, 0); b.g.rotation.z = 0; { const h = this.haut(b.cap); b.corps.scale.set(LARGE, h, LARGE); b.eau.scale.set(LARGE * .93, h * .97, LARGE * .93); b.eau.position.y = .006; } b.nom.position.set(0, .075, LARGE / 2 + .006); this.peindre(b.nom, 170, 100, (c, L, H) => { etiquette(c, L, H); c.font = `68px ${GRAS}`; c.fillText(`${b.cap} L`, 85, 54); }); });
  }
  private afficher(t: string, c = "#6dffa0"): void { if (t + c === this.balanceT) return; this.balanceT = t + c; this.peindre(this.balance, 230, 84, (k, L, H) => { afficheur(k, L, H); k.fillStyle = c; k.font = `64px ${POLICE}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(t, L / 2, H * .56); }); }
  get occupe(): boolean { return !!this.anim; }
  /** Le bidon va faire son geste, puis revient à sa place. */
  faire(g: Geste): void {
    if (this.anim) return; const i = g === "remplirG" || g === "viderG" || g === "GversP" ? 0 : 1, autre = this.bidons[1 - i]!, h = this.bidons[i]!.cap * LITRE, applique = () => { this.etat = geste(this.b, this.etat, g); this.quand.geste?.(g); };
    this.anim = g.startsWith("remplir") ? { t: 0, d: 1.5, qui: i, vers: this.lieux.robinet.clone().setY(.03), penche: 0, milieu: applique, fait: false, coule: true } : { t: 0, d: 1.3, qui: i, vers: g.startsWith("vider") ? this.lieux.evier.clone().setX(-.75).setY(.2) : v(autre.x + (i ? .2 : -.2), this.haut(autre.cap) + .1, 0), penche: g.startsWith("vider") || i ? 1.5 : -1.5, milieu: applique, fait: false, coule: false };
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
      if (a.coule && a.t > .28 && a.t < .74) { this.filet.visible = true; this.filet.scale.y = .62; this.filet.position.set(-.98, .36, .12); } if (a.t > .45 && !a.fait) { a.fait = true; a.milieu(); } if (a.t >= 1) { b.g.position.copy(o); b.g.rotation.z = 0; this.anim = null; if (this.poids !== null) { this.poids = null; if (!this.ouverte) this.afficher("0 kg"); } } }
    else if (this.tient >= 0) { const b = this.bidons[this.tient]!; b.g.position.x += (borne(this.main.x, -1.1, 1.1) - b.g.position.x) * Math.min(1, dt * 18); b.g.position.y += (borne(this.main.y - .15, 0, .6) - b.g.position.y) * Math.min(1, dt * 18); b.g.position.z = .12; } else for (const b of this.bidons) { b.g.position.x += (b.x - b.g.position.x) * Math.min(1, dt * 12); b.g.position.y += -b.g.position.y * Math.min(1, dt * 12); b.g.position.z = 0; }
    this.bidons.forEach((b, i) => { b.vue += (this.etat[i]! - b.vue) * Math.min(1, dt * 7); const y = b.vue * LITRE + .008; b.surface.position.y = y; b.eau.visible = b.vue > .04; b.surface.visible = b.eau.visible && Math.abs(b.g.rotation.z) < .12; const h = this.haut(b.cap), r = Math.abs(Math.sin(b.g.rotation.z)); b.g.updateWorldMatrix(true, false); b.niveau.constant = b.g.localToWorld(v(0, y * (1 - r) + h * .5 * r * (b.vue / b.cap), 0)).y; });
    if (this.ouverte > 0) { this.ouverte = Math.min(1, this.ouverte + dt); this.vitre.rotation.y = -doux(this.ouverte) * 1.9; } else this.vitre.rotation.y = 0;
  }
}

/* ── 6. Le disque à décoder ── */
export class Disque extends Epreuve {
  readonly cadre = { x: 0, y: 0, l: 1.34, h: 1.34 }; cran = 0; private inscrit = 0; private dedans: THREE.Mesh; private vue = 0; private depart: { a: number; c: number } | null = null;
  constructor() {
    super(19.33, 1.55, -33.6, -Math.PI / 2); const anneau = (r0: number, r1: number, fond: string, teinte: string, encre: string, t: number) => new THREE.Mesh(new THREE.CircleGeometry(r1, 72), new THREE.MeshStandardMaterial({ roughness: .55, transparent: true, emissive: 0xffffff, emissiveIntensity: .12, map: toile(1024, 1024, (k) => { k.translate(512, 512); k.beginPath(); k.arc(0, 0, 511, 0, 7); k.clip(); k.drawImage(images.get(fond)!, -620, -620, 1240, 1240); if (teinte) { k.globalCompositeOperation = "multiply"; k.fillStyle = teinte; k.fillRect(-512, -512, 1024, 1024); k.globalCompositeOperation = "source-over"; } const g = k.createRadialGradient(0, 0, 380, 0, 0, 512); g.addColorStop(0, "rgba(40,25,10,0)"); g.addColorStop(1, "rgba(40,25,10,.45)"); k.fillStyle = g; k.fillRect(-512, -512, 1024, 1024); k.strokeStyle = encre; k.lineWidth = 4; k.font = `${t}px ${GRAS}`; k.textAlign = "center"; k.textBaseline = "middle"; const m = (r0 + r1) / 2 / r1 * 512; for (let i = 0; i < 26; i++) { k.save(); k.rotate(i * Math.PI / 13); k.fillStyle = encre; k.fillText(String.fromCharCode(65 + i), 0, -m + 4); k.rotate(Math.PI / 26); k.beginPath(); k.moveTo(0, -r0 / r1 * 512); k.lineTo(0, -506); k.stroke(); k.restore(); } }) }));
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(.66, .66, .06, 60).rotateX(Math.PI / 2), matiereDe(objet("cadenas_corps"), "laiton")!); this.groupe.add(socle); const dehors = anneau(.46, .62, "page", "", "#1b1812", 66); dehors.position.z = .034; this.groupe.add(dehors); this.dedans = anneau(.29, .45, "carton", "#6a3fa8", "#fff6dc", 82); this.dedans.position.z = .05; this.groupe.add(this.dedans);
    { const b = objet("horloge_axe", 0, 0, .07, [1.5, 1.5, 1]); this.groupe.add(b); } const t = this.plaque(.44, .2, 0, .15, .062); this.peindre(t, 440, 200, (k) => { k.textAlign = "center"; k.fillStyle = "#f3ead0"; k.font = `34px ${POLICE}`; k.fillText("dehors : le mur", 220, 70); k.fillText("dedans : la vérité", 220, 120); }); t.position.y = -.17; this.cible(1.3, 1.3, 0, 0, .1, {}); this.plan = .06;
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

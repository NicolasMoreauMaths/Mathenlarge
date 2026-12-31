import * as THREE from "three";
import { heure } from "../enigmes.ts";
import { Epreuve, afficheur, etiquette, fleche, matiereDe } from "../monde/epreuves.ts";
import { images, objet } from "../monde/modeles.ts";
import { Chantier, GRAS, MAIN, POLICE, borne, lueur, v } from "../monde/outils.ts";
import { CRANS, DEBUT, FIN, LETTRES, PAS, PLACES, PRENOMS, TEMOINS, TERRAIN, arrets, bonnesTables, carafesDe, carre, fautive, heures, phrase, ppcm } from "./enigmes.ts";
import type { Lettre, Places, Point, Prenom, Tirage } from "./enigmes.ts";
import { casierNoe } from "./plan.ts";
import { BROUILLONS, COURTS, ZONES } from "./textes.ts";

type Plaque = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial | THREE.MeshBasicMaterial>; type Toile = CanvasRenderingContext2D;
const VERT = 0x8fe0b8, D = Math.PI / 2;
/** Un fond qui s'éclaire sous une case possible. */
const eclat = (l: number, h: number, c = VERT) => new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));

/* ── 1. Le plan de classe, au tableau ── */
const CX = -1.12, COL = .68, CASE = { l: .5, h: .2 }, place = (t: number) => v(CX + .06 + ((t - 1) % 3 - 1) * COL, t > 3 ? .06 : .33, .02), bac = (i: number) => v(CX + .06 + (i < 3 ? i - 1 : i - 3.5) * COL, i < 3 ? -.27 : -.51, .02);
export class PlanClasse extends Epreuve<Tirage> {
  readonly cadre = { x: CX, y: 0, l: 2.14, h: 1.34 }; private noms: { n: Prenom; m: Plaque; table: number; tenu: boolean }[] = []; private cases: ReturnType<typeof eclat>[] = []; private choix: ReturnType<typeof eclat>; choisi = -1; private juste0: Tirage["plan"]["places"] | null = null; private main = v(0, 0, 0); private tient = -1; private tableau: Plaque; fini = false;
  constructor() {
    super(-8.5, 1.6, -3.93, 0); this.tableau = this.plaque(5.1, 1.32, 0, 0, 0); this.tableau.receiveShadow = true; for (let t = 1; t <= 6; t++) { const e = eclat(CASE.l + .04, CASE.h + .04), p = place(t); e.position.set(p.x, p.y, .012); this.groupe.add(e); this.cases.push(e); this.cible(COL * .96, .25, p.x, p.y, .03, { table: t }); } this.choix = eclat(CASE.l + .1, CASE.h + .1, 0xffd98a); this.groupe.add(this.choix);
    PRENOMS.forEach((n, i) => { const m = this.plaque(CASE.l, CASE.h, 0, 0, .02); this.peindre(m, 400, 160, (c, L, H) => { etiquette(c, L, H, "note"); c.font = `104px ${MAIN}`; c.fillText(n, L / 2, H * .54); }); m.castShadow = true; m.position.copy(bac(i)); this.noms.push({ n, m, table: 0, tenu: false }); const k = this.cible(CASE.l + .1, CASE.h + .03, 0, 0, .05, { nom: i }); m.userData.cible = k; }); this.plan = .06;
  }
  installer(t: Tirage): void {
    this.juste0 = t.plan.places; this.regles = t.plan; this.fini = false; this.choisi = -1; for (const x of this.noms) { x.table = 0; x.tenu = false; } this.noms.forEach((x, i) => x.m.position.copy(bac(i)));
    this.peindre(this.tableau, 1530, 396, (c, L, H) => {
      c.drawImage(images.get("ardoise")!, 0, 0, L, H); c.fillStyle = "rgba(8,16,13,.62)"; c.fillRect(0, 0, L, H); const X = (x: number) => (x / 5.1 + .5) * L, Y = (y: number) => (.5 - y / 1.32) * H; c.strokeStyle = c.fillStyle = "rgba(232,235,223,.88)"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 3; c.font = `30px ${MAIN}`; c.fillText("DEVANT : LE TABLEAU", X(CX + .06), Y(.56)); c.beginPath(); c.moveTo(X(CX - .9), Y(.49)); c.lineTo(X(CX + 1), Y(.49)); c.stroke();
      c.setLineDash([12, 8]); c.lineWidth = 2.5; for (let n = 1; n <= 6; n++) { const p = place(n); c.strokeRect(X(p.x - CASE.l / 2), Y(p.y + CASE.h / 2), CASE.l / 5.1 * L, CASE.h / 1.32 * H); c.font = `46px ${GRAS}`; c.fillText(String(n), X(p.x - CASE.l / 2 - .07), Y(p.y)); } c.setLineDash([]); c.globalAlpha = .5; c.beginPath(); c.moveTo(X(CX - 1), Y(-.12)); c.lineTo(X(CX + 1.08), Y(-.12)); c.stroke(); c.globalAlpha = 1;
      c.textAlign = "left"; c.font = `50px ${MAIN}`; c.fillText("Qui est assis où ?", X(.3), Y(.5)); c.font = `32px ${MAIN}`; t.plan.regles.forEach((r, i) => { const m = phrase(r).split(" "); let l = "", y = .3 - i * .19; for (const q of m) { if (c.measureText(`${l} ${q}`).width > L * .42) { c.fillText(l, X(.36), Y(y)); y -= .1; l = q; } else l += `${l ? " " : ""}${q}`; } c.fillText(l, X(.36), Y(y)); });
    });
  }
  get placees(): number { return this.noms.filter((x) => x.table).length; }
  get juste(): boolean { return this.noms.every((x) => x.table === this.juste0?.[x.n]); }
  private regles!: Tirage["plan"];
  /** La première phrase du tableau que ce placement contredit. */
  get contredite(): string { const r = fautive(this.regles, Object.fromEntries(this.noms.map((x) => [x.n, x.table])) as Places); return r ? phrase(r) : ""; }
  resoudre(): void { for (const x of this.noms) x.table = this.juste0![x.n]; this.fini = true; }
  /** Pose un prénom sur une table ; s'il y en avait un, les deux échangent leur place. table 0 : retour en bas. */
  mettre(i: number, table: number): void { const x = this.noms[i]!, y = this.noms.find((q) => q !== x && q.table === table && table); if (y) y.table = x.table; x.table = table; this.choisi = -1; this.quand.cran?.(); }
  override toucher(o: THREE.Object3D): void { if (this.fini) return; const n = o.userData.nom as number | undefined, t = n !== undefined ? this.noms[n]!.table : o.userData.table as number; if (this.choisi >= 0 && this.choisi !== n && t) { this.mettre(this.choisi, t); return; } this.choisi = n === undefined || this.choisi === n ? -1 : n; this.quand.cran?.(); }
  override saisir(o: THREE.Object3D | null, p: THREE.Vector3): boolean { if (this.fini || o?.userData.nom === undefined) return false; this.tient = o.userData.nom as number; this.main.copy(p); return true; }
  override tirer(p: THREE.Vector3): void { this.main.copy(p); const x = this.noms[this.tient]; if (x && !x.tenu && x.m.position.distanceTo(v(p.x, p.y, x.m.position.z)) > .07) x.tenu = true; }
  private sous(): number { let m = 0, best = .3; for (let t = 1; t <= 6; t++) { const d = Math.hypot(place(t).x - this.main.x, (place(t).y - this.main.y) * 1.3); if (d < best) { best = d; m = t; } } return m; }
  override lacher(): void { const x = this.noms[this.tient], i = this.tient; this.tient = -1; if (!x?.tenu) return; x.tenu = false; const t = this.sous(); if (t) this.mettre(i, t); else if (this.main.y < -.14) this.mettre(i, 0); }
  override image(dt: number): void {
    const sous = this.tient >= 0 && this.noms[this.tient]!.tenu ? this.sous() : 0, actif = this.choisi >= 0 || (this.tient >= 0 && this.noms[this.tient]!.tenu); this.cases.forEach((e, i) => { const b = !actif ? 0 : i + 1 === sous ? .55 : .2; e.material.opacity += (b - e.material.opacity) * Math.min(1, dt * 12); });
    this.noms.forEach((x, i) => { const b = x.tenu ? this.main.clone().setZ(.09) : (x.table ? place(x.table) : bac(i)).setZ(x.tenu ? .09 : .022); x.m.position.lerp(b, Math.min(1, dt * (x.tenu ? 26 : 11))); x.m.rotation.z += ((x.tenu ? -.05 : ((i * 7) % 5 - 2) * .008) - x.m.rotation.z) * Math.min(1, dt * 10); const k = x.m.userData.cible as THREE.Object3D; k.position.set(b.x, b.y, .055); }); this.choix.visible = this.choisi >= 0; if (this.choisi >= 0) { this.choix.material.opacity = .5; this.choix.position.copy(this.noms[this.choisi]!.m.position).setZ(.014); }
  }
}

/* ── 2. Le cadran du casier : l'aiguille suit la molette que l'on règle, une molette par arrêt ── */
export class Cadran extends Epreuve<Tirage> {
  readonly cadre = { x: 0, y: -.02, l: .5, h: .6 }; valeurs = [0, 0, 0]; private code: readonly number[] = [0, 0, 0]; private aiguille = new THREE.Group(); private nombres: Plaque[] = []; private marques: ReturnType<typeof eclat>[] = []; choisie = 0; private depart = { i: -1, y: 0, v: 0, d: 0, t: 0, bouge: false };
  constructor() {
    super(casierNoe.x - .228, 1.3, casierNoe.z, -D); const laiton = matiereDe(objet("cadenas_corps"), "laiton")!, c = new Chantier([]), o = { solide: false, r: .008 }; c.bloc(0, -.3, .008, .42, .56, .016, "fonce", o); c.bloc(0, -.29, .02, .38, .185, .02, "fer", o); this.groupe.add(c.finir()); const socle = new THREE.Mesh(new THREE.CylinderGeometry(.155, .165, .03, 48).rotateX(D), laiton); socle.position.set(0, .08, .02); socle.castShadow = true; this.groupe.add(socle);
    const f = new THREE.Mesh(new THREE.CircleGeometry(.148, 64), new THREE.MeshStandardMaterial({ roughness: .8, metalness: .2 })); f.position.set(0, .08, .0365); f.receiveShadow = true; this.groupe.add(f); this.peindre(f as unknown as Plaque, 512, 512, (k) => { k.fillStyle = "#c9b58c"; k.fillRect(0, 0, 512, 512); k.globalAlpha = .55; k.globalCompositeOperation = "multiply"; k.drawImage(images.get("carton")!, 0, 0, 512, 512); k.globalAlpha = .7; const r = k.createRadialGradient(330, 360, 20, 300, 330, 250); r.addColorStop(0, "#7a3413"); r.addColorStop(1, "rgba(122,52,19,0)"); k.fillStyle = r; k.fillRect(0, 0, 512, 512); k.globalAlpha = 1; k.globalCompositeOperation = "source-over"; k.translate(256, 256); k.fillStyle = "#1b1812"; k.textAlign = "center"; k.textBaseline = "middle"; for (let i = 0; i < CRANS; i++) { k.save(); k.rotate(i * Math.PI * 2 / CRANS); k.fillRect(-2, -250, i % 5 ? 3 : 5, i % 5 ? 18 : 30); if (!(i % 5)) { k.font = `40px ${GRAS}`; k.fillText(String(i), 0, -192); } k.restore(); } });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .04, 28).rotateX(D), laiton); b.position.set(0, .08, .055); b.castShadow = true; this.groupe.add(b); const a = new Chantier([]); a.bloc(0, -.012, .078, .014, .132, .012, "rouge", o); this.aiguille.add(a.finir()); this.aiguille.position.y = .08; this.groupe.add(this.aiguille);
    for (let i = 0; i < 3; i++) { const x = (i - 1) * .118, m = eclat(.112, .13, 0xffd98a); m.position.set(x, -.18, .031); this.groupe.add(m); this.marques.push(m); const n = this.plaque(.09, .072, x, -.18, .034); this.nombres.push(n); { const e = this.plaque(.108, .026, x, -.268, .034, true); this.peindre(e, 324, 78, (k, L, H) => { k.fillStyle = "#f3ead0"; k.font = `58px ${GRAS}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(`${i ? `${i + 1}e` : "1er"} arrêt`, L / 2, H * .54, L); }); } this.cible(.112, .075, x, -.18, .05, { i, d: 0 }); for (const s of [1, -1]) { const p = this.plaque(.044, .028, x, -.18 + s * .054, .034, true); this.peindre(p, 66, 42, (k, L, H) => { k.translate(L / 2, H / 2); k.rotate(-s * D); k.translate(-H / 2, -L / 2); fleche(1)(k, H, L); }); this.cible(.112, .06, x, -.18 + s * .066, .052, { i, d: s }); } } this.plan = .05;
  }
  installer(t: Tirage): void { this.code = arrets(t.cadran); this.valeurs = [0, 0, 0]; this.choisie = 0; this.nombres.forEach((_, i) => this.ecrire(i)); }
  private ecrire(i: number): void { this.peindre(this.nombres[i]!, 180, 144, (c, L, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8d8872"); g.addColorStop(.5, "#f3ead0"); g.addColorStop(1, "#8d8872"); c.fillStyle = g; c.fillRect(0, 0, L, H); c.fillStyle = "#1b1812"; c.font = `96px ${GRAS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(this.valeurs[i]), L / 2, H * .54); }); }
  regler(i: number, n: number): void { const x = ((n % CRANS) + CRANS) % CRANS; this.choisie = i; if (x !== this.valeurs[i]) { this.valeurs[i] = x; this.ecrire(i); } this.quand.cran?.(); }
  tourner(i: number, d: number): void { this.regler(i, this.valeurs[i]! + d); }
  override saisir(o: THREE.Object3D | null, p: THREE.Vector3): boolean { if (!o) return false; const { i, d } = o.userData as { i: number; d: number }; this.depart = { i, y: p.y, v: this.valeurs[i]!, d, t: 0, bouge: false }; this.choisie = i; if (d) this.tourner(i, d); return true; }
  override tirer(p: THREE.Vector3): void { const q = this.depart; if (q.i < 0) return; const n = Math.round((p.y - q.y) / .011); if (Math.abs(n) > 1) { q.bouge = true; q.d = 0; } if (q.bouge && q.v + n !== this.valeurs[q.i]) this.regler(q.i, q.v + n); }
  override lacher(): void { this.depart.i = -1; }
  get juste(): boolean { return this.valeurs.every((x, i) => x === this.code[i]); }
  /** Le premier arrêt faux (0, 1 ou 2), ou -1. */ get faux(): number { return this.valeurs.findIndex((x, i) => x !== this.code[i]); }
  override image(dt: number): void { const q = this.depart; if (q.i >= 0 && q.d && (q.t += dt) > .4) { q.t -= .075; this.tourner(q.i, q.d); } { let e = -this.valeurs[this.choisie]! / CRANS * Math.PI * 2 - this.aiguille.rotation.z; e = Math.atan2(Math.sin(e), Math.cos(e)); this.aiguille.rotation.z += e * Math.min(1, dt * 12); } this.marques.forEach((m, i) => (m.material.opacity = i === this.choisie ? .5 : 0)); }
}

/* ── 3. Le plan de la salle, à la cantine : un levier par table, trois tailles ── */
const MIEL = 0xd98a2c;
export class PlanSalle extends Epreuve<Tirage> {
  readonly cadre = { x: 0, y: 0, l: 2.02, h: 1.42 }; tailles = Array<number>(6).fill(0); nombre = 6; private tables: { g: THREE.Group; bouts: THREE.Object3D[]; milieux: THREE.Object3D[]; carafes: THREE.Object3D[]; levier: THREE.Object3D; mot: Plaque; k: number; aura: ReturnType<typeof eclat> }[] = []; private t!: Tirage; change: ((i: number, taille: number) => void) | null = null;
  constructor() {
    super(-10.6, 1.55, -36.53, 0); const c = new Chantier([]), o = { solide: false, r: .012 }; c.bloc(0, -.72, -.02, 2.08, 1.46, .06, "bois2", o); c.bloc(0, -.66, .012, 1.96, 1.34, .02, "ardoise", o); this.groupe.add(c.finir()); const t = this.plaque(1.8, .13, 0, .575, .03); this.peindre(t, 900, 65, (k, L, H) => { k.fillStyle = "#e8ebdf"; k.font = `52px ${MAIN}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("Combien de places à chaque table ?", L / 2, H / 2); });
    for (let i = 0; i < 6; i++) {
      const x = (i % 3 - 1) * .64, y = i < 3 ? .24 : -.36, g = new THREE.Group(), a = eclat(.6, .56, 0xffcf8a); a.position.z = .026; g.add(a); const b = new Chantier([]); b.bloc(0, .03, .05, .3, .14, .035, "creme", o); g.add(b.finir());
      const rond = (px: number, py: number, r = .038, k = [0x3f7fb5, MIEL, 0x3f8f63][i % 3]!, z = .045) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .03, 24).rotateX(D), new THREE.MeshStandardMaterial({ color: k, roughness: .5 })); q.position.set(px, py, z); q.castShadow = true; g.add(q); return q; };
      for (const s of [-.1, .1]) for (const q of [.225, -.025]) rond(s, q); const bouts = [-1, 1].map((s) => { const q = rond(s * .1, .1); q.userData.s = s; return q; }), milieux = [.225, -.025].map((q) => rond(0, q)), carafes = [-1, 1].map((s) => { const q = rond(s * .045, .1, .026, 0x9fdcff, .09); q.userData.s = s; (q.material as THREE.MeshStandardMaterial).emissive.setHex(0x2b5c78); return q; }), l = objet("inter_bascule", .21, -.165, .04, [1.1, 1.1, .9]);
      g.add(objet("inter_plaque", .21, -.16, .034, [1.1, 1.1, .9]), l); g.position.set(x, y, 0); this.groupe.add(g); const m = this.plaque(.42, .14, x - .06, y - .17, .034, true); this.cible(.62, .58, x, y, .12, { i }); this.tables.push({ g, bouts, milieux, carafes, levier: l, mot: m, k: 0, aura: a });
    } this.plan = .06;
  }
  installer(t: Tirage): void { this.t = t; this.nombre = t.cantine.tables; this.tailles.fill(0); this.tables.forEach((x, i) => { x.g.visible = x.mot.visible = i < this.nombre; this.cibles[i]!.position.z = i < this.nombre ? .12 : -5; this.ecrire(i); this.change?.(i, 0); }); }
  private ecrire(i: number): void { this.peindre(this.tables[i]!.mot, 420, 140, (c, L, H) => { c.fillStyle = "#f3ead0"; c.font = `92px ${GRAS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(PLACES[this.tailles[i]!]), L * .16, H / 2); c.font = `72px ${MAIN}`; c.fillText("places", L * .56, H * .52); }); }
  /** Le levier a trois crans : 4, 6, 8, puis de nouveau 4. */
  basculer(i: number, n = (this.tailles[i]! + 1) % 3): void { if (i >= this.nombre) return; this.tailles[i] = n; this.ecrire(i); this.change?.(i, n); this.quand.cran?.(); }
  resoudre(): void { const [, b, c] = bonnesTables(this.t.cantine)[0]!; for (let i = 0; i < this.nombre; i++) this.basculer(i, i < c ? 2 : i < b + c ? 1 : 0); }
  override toucher(o: THREE.Object3D): void { this.basculer(o.userData.i as number); }
  private get compte(): number[] { return [0, 1, 2].map((n) => this.tailles.slice(0, this.nombre).filter((x) => x === n).length); }
  /** Ce que donnent les tables choisies. */
  get places(): number { return this.compte.reduce((s, n, i) => s + n * PLACES[i]!, 0); } get carafes(): number { return carafesDe(this.compte); } get juste(): boolean { return this.places === this.t.cantine.eleves && this.carafes === this.t.cantine.carafes; }
  override image(dt: number): void { this.tables.forEach((t, i) => { t.k += borne(this.tailles[i]! - t.k, -dt * 5, dt * 5); const a = borne(t.k, 0, 1), b = borne(t.k - 1, 0, 1); for (const q of t.bouts) { q.position.x = (q.userData.s as number) * (.1 + .11 * a); q.visible = a > .02; } for (const q of t.milieux) { q.visible = b > .02; q.scale.setScalar(.3 + .7 * b); } t.carafes.forEach((q, n) => { q.visible = !n || a > .5; q.position.x = a > .5 ? (q.userData.s as number) * .045 : 0; }); t.levier.scale.y = 1.1 * (Math.cos(t.k * D) || .001); t.aura.material.opacity = .08 * t.k; }); }
}

/* ── 4. Le plan du gymnase : trois témoins, un compas, une croix ── */
const CASE_T = .107, TX = -TERRAIN.l * CASE_T / 2, TY = -.565, surPlan = (p: Point) => v(TX + p[0] * CASE_T, TY + p[1] * CASE_T, 0), ENCRE = [0xc8442a, 0x1f66b0, 0x1d7f47] as const;
export const ENCRES = ENCRE.map((k) => `#${k.toString(16).padStart(6, "0")}`);
/** Du plan au vrai sol du gymnase : le haut du plan, c'est le mur où il est accroché. */
export const auSol = ([x, y]: Point) => v(-19 - x, 0, -36.4 + y);
export class Terrain extends Epreuve<Tirage> {
  readonly cadre = { x: 0, y: .02, l: 1.92, h: 1.4 }; rayons = [0, 0, 0]; croix: Point | null = null; choisi = 0; entendus = [false, false, false]; private T!: Tirage["temoins"]; private carte: Plaque; private cercles: THREE.Mesh[] = []; private pions: THREE.Group[] = []; private noms: Plaque[] = []; private rond: ReturnType<typeof eclat>; private marque = new THREE.Group(); private glisse: { i: number; croix: boolean; bouge: boolean } | null = null; private branche: THREE.Mesh;
  constructor() {
    super(-19.4, 1.6, -23.03, Math.PI); const c = new Chantier([]), o = { solide: false, r: .012 }; c.bloc(0, -.73, -.03, 2, 1.5, .05, "bois2", o); this.groupe.add(c.finir()); this.carte = this.plaque(1.92, 1.42, 0, .02, .024); this.carte.receiveShadow = true;
    this.peindre(this.carte, 1536, 1136, (k, L, H) => {
      k.drawImage(images.get("page")!, 0, 0, L, H); const X = (x: number) => (x / 1.92 + .5) * L, Y = (y: number) => (.5 - (y - .02) / 1.42) * H, a = surPlan([0, 0]), b = surPlan([TERRAIN.l, TERRAIN.h]); k.fillStyle = "rgba(210,150,80,.2)"; k.fillRect(X(a.x), Y(b.y), X(b.x) - X(a.x), Y(a.y) - Y(b.y)); k.lineWidth = 2; k.strokeStyle = "rgba(40,50,70,.42)"; k.beginPath();
      for (let x = 0; x <= TERRAIN.l; x++) { const q = X(surPlan([x, 0]).x); k.moveTo(q, Y(a.y)); k.lineTo(q, Y(b.y)); } for (let y = 0; y <= TERRAIN.h; y++) { const q = Y(surPlan([0, y]).y); k.moveTo(X(a.x), q); k.lineTo(X(b.x), q); } k.stroke(); k.strokeStyle = "#26221a"; k.lineWidth = 7; k.strokeRect(X(a.x), Y(b.y), X(b.x) - X(a.x), Y(a.y) - Y(b.y));
      k.fillStyle = "#26221a"; k.textAlign = "center"; k.textBaseline = "middle"; k.font = `64px ${MAIN}`; k.fillText("Le terrain. 1 carreau = 1 mètre", L / 2, 46); k.font = `58px ${MAIN}`; k.fillText("gradins", L / 2, (Y(a.y) + H) / 2); for (const [t, x, s] of [["porte", X(a.x) - 34, -1], ["panier", X(b.x) + 34, 1]] as const) { k.save(); k.translate(x, H / 2); k.rotate(s * D); k.fillText(t, 0, 0); k.restore(); } k.fillStyle = "#26221a"; k.fillRect(X(surPlan([1.9, 0]).x), Y(b.y) - 12, X(surPlan([3.1, 0]).x) - X(surPlan([1.9, 0]).x), 16);
    });
    TEMOINS.forEach((n, i) => {
      const s = 160, g = new THREE.BufferGeometry(), p = new Float32Array(s * 18); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); const l = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: ENCRE[i], side: THREE.DoubleSide, transparent: true, opacity: .95, toneMapped: false })); l.frustumCulled = false; l.position.z = .034; this.groupe.add(l); this.cercles.push(l);
      const q = new THREE.Group(), d = new THREE.Mesh(new THREE.CylinderGeometry(.026, .032, .03, 24).rotateX(D), new THREE.MeshStandardMaterial({ color: ENCRE[i], roughness: .45 })); d.position.z = .04; d.castShadow = true; q.add(d); this.groupe.add(q); this.pions.push(q); const m = this.plaque(.25, .095, 0, 0, .036, true); this.peindre(m, 300, 114, (k, L, H) => { k.fillStyle = "#fbf6e6"; k.beginPath(); k.roundRect(3, 3, L - 6, H - 6, 22); k.fill(); k.strokeStyle = k.fillStyle = ENCRES[i]!; k.lineWidth = 6; k.stroke(); k.textAlign = "center"; k.textBaseline = "middle"; k.font = `84px ${MAIN}`; k.fillText(n, L / 2, H * .54); }); this.noms.push(m); this.cible(.13, .13, 0, 0, .06, { i });
    });
    this.rond = eclat(.13, .13, 0xffb84d); this.rond.geometry = new THREE.RingGeometry(.036, .052, 32) as unknown as THREE.PlaneGeometry; this.rond.material.blending = THREE.NormalBlending; this.groupe.add(this.rond); { const m = new THREE.MeshBasicMaterial({ color: 0x15120d, toneMapped: false }); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(.085, .015), m); b.rotation.z = s * Math.PI / 4; this.marque.add(b); } this.marque.position.z = .05; this.groupe.add(this.marque); this.branche = new THREE.Mesh(new THREE.PlaneGeometry(1, .008), new THREE.MeshBasicMaterial({ color: 0x4d4538, transparent: true, opacity: .8 })); this.branche.position.z = .033; this.groupe.add(this.branche); } this.plan = .04;
  }
  installer(t: Tirage): void { this.T = t.temoins; this.rayons = [0, 0, 0]; this.croix = null; this.choisi = 0; t.temoins.ou.forEach((p, i) => { const a = surPlan(p); this.pions[i]!.position.set(a.x, a.y, 0); this.noms[i]!.position.set(borne(a.x, TX + .1, -TX - .1), a.y + (p[1] > 8 ? -.088 : .088), .045); this.cibles[i]!.position.set(a.x, a.y, .06); this.tracer(i); }); }
  /** Le trait du compas : tout ce qui est à cette distance du témoin. */
  private tracer(i: number): void {
    const p = this.cercles[i]!.geometry.getAttribute("position"), r = this.rayons[i]! * CASE_T, a = surPlan(this.T.ou[i]!), b = surPlan([TERRAIN.l, TERRAIN.h]), s = p.count / 6, pt = (q: number, e: number): [number, number] => { const t = q / s * Math.PI * 2; return [a.x + Math.cos(t) * (r + e), a.y + Math.sin(t) * (r + e)]; };
    for (let k = 0; k < s; k++) { const [x, y] = pt(k + .5, 0), la = r > 0 && x > TX && x < b.x && y > TY && y < b.y, A = pt(k, -.005), B = pt(k + 1.03, -.005), C = pt(k + 1.03, .005), E = pt(k, .005); [A, B, C, A, C, E].forEach((q, n) => p.setXYZ(k * 6 + n, la ? q[0] : 9, la ? q[1] : 9, 0)); } p.needsUpdate = true;
  }
  ouvrirCompas(d: number, i = this.choisi): void { this.choisi = i; const n = borne(this.rayons[i]! + d, 0, 16); if (n !== this.rayons[i]) { this.rayons[i] = n; this.tracer(i); } this.quand.cran?.(); }
  choisir(i: number): void { this.choisi = (i + 3) % 3; this.quand.cran?.(); }
  poserCroix(p: Point): void { const q: Point = [borne(Math.round(p[0]), 0, TERRAIN.l), borne(Math.round(p[1]), 0, TERRAIN.h)]; if (this.croix?.[0] === q[0] && this.croix[1] === q[1]) return; this.croix = q; this.quand.cran?.(); }
  private carreau(p: THREE.Vector3): Point { return [(p.x - TX) / CASE_T, (p.y - TY) / CASE_T]; }
  override saisir(o: THREE.Object3D | null, p: THREE.Vector3): boolean { const i = o?.userData.i as number | undefined, [x, y] = this.carreau(p); if (i !== undefined) { this.glisse = { i, croix: false, bouge: false }; this.choisi = i; return true; } if (x < -.4 || x > TERRAIN.l + .4 || y < -.4 || y > TERRAIN.h + .4) return false; this.glisse = { i: -1, croix: true, bouge: true }; this.poserCroix([x, y]); return true; }
  override tirer(p: THREE.Vector3): void { const g = this.glisse; if (!g) return; const q = this.carreau(p); if (g.croix) { this.poserCroix(q); return; } const r = Math.sqrt(carre(this.T.ou[g.i]!, q)); if (r > .8) g.bouge = true; if (g.bouge) { const n = borne(Math.round(r), 0, 16); if (n !== this.rayons[g.i]) this.ouvrirCompas(n - this.rayons[g.i]!, g.i); } }
  override toucher(o: THREE.Object3D): void { this.choisir(o.userData.i as number); }
  override lacher(): void { this.glisse = null; }
  /** Le premier témoin qui n'est pas d'accord avec la croix, et dans quel sens. */
  get desaccord(): { i: number; trop: "près" | "loin" } | null { const c = this.croix; if (!c) return null; for (let i = 0; i < 3; i++) { const e = carre(this.T.ou[i]!, c) - carre(this.T.ou[i]!, this.T.cle); if (e) return { i, trop: e < 0 ? "près" : "loin" }; } return null; }
  get juste(): boolean { return !!this.croix && !this.desaccord; }
  resoudre(): void { this.croix = this.T.cle; for (let i = 0; i < 3; i++) this.ouvrirCompas(Math.sqrt(carre(this.T.ou[i]!, this.T.cle)) - this.rayons[i]!, i); }
  override image(dt: number): void { const a = surPlan(this.T.ou[this.choisi]!), r = this.rayons[this.choisi]! * CASE_T; this.rond.position.set(a.x, a.y, .03); this.rond.material.opacity = .85; this.marque.visible = !!this.croix; if (this.croix) { const c = surPlan(this.croix); this.marque.position.lerp(c.setZ(.05), Math.min(1, dt * 20)); } this.branche.visible = r > 0; const k = a.x + r > -TX ? -1 : 1; this.branche.scale.x = Math.max(.001, r); this.branche.position.set(a.x + k * r / 2, a.y, .033); }
}

/* ── 5. La frise de la soirée, au CDI ── */
const DEMI = 1.24, xDe = (m: number) => ((m - DEBUT) / (FIN - DEBUT) * 2 - 1) * DEMI, yDe = (i: number) => .4 - i * .255, BANDE = { l: .74, h: .215 };
export class Frise extends Epreuve<Tirage> {
  readonly cadre = { x: 0, y: -.02, l: 3.28, h: 1.72 }; temps: Record<Lettre, number> = { P: DEBUT, A: DEBUT, R: DEBUT, L: DEBUT, E: DEBUT }; ordre: Lettre[] = [...LETTRES]; choisie: Lettre = "P"; private bandes = new Map<Lettre, { m: Plaque; fil: THREE.Mesh; aura: ReturnType<typeof eclat>; cible: THREE.Object3D; x: number; y: number }>(); private bonnes!: Record<Lettre, number>; private fixe = DEBUT; private tient: { l: Lettre; dx: number } | null = null; rangee = false;
  constructor() {
    super(19.33, 1.58, -31.3, -D); const f = this.plaque(3.26, 1.7, 0, -.02, 0); f.receiveShadow = true; this.peindre(f, 1630, 850, (c, L, H) => { c.drawImage(images.get("page")!, 0, 0, L, H); const X = (x: number) => (x / 3.26 + .5) * L, Y = (y: number) => (.5 - (y + .02) / 1.7) * H; c.strokeStyle = "rgba(40,34,24,.28)"; c.lineWidth = 2; for (let m = DEBUT; m <= FIN; m += 30) { c.setLineDash(m % 60 ? [6, 9] : []); c.lineWidth = m % 60 ? 1.5 : 3; c.beginPath(); c.moveTo(X(xDe(m)), Y(.6)); c.lineTo(X(xDe(m)), Y(-.8)); c.stroke(); } c.setLineDash([]); c.strokeStyle = c.fillStyle = "#26221a"; c.lineWidth = 7; c.beginPath(); c.moveTo(X(-DEMI - .1), Y(.6)); c.lineTo(X(DEMI + .1), Y(.6)); c.stroke(); for (let m = DEBUT; m <= FIN; m += 5) { const h = m % 60 ? m % 30 ? m % 15 ? 7 : 12 : 20 : 28; c.lineWidth = m % 30 ? 2 : 4; c.beginPath(); c.moveTo(X(xDe(m)), Y(.6)); c.lineTo(X(xDe(m)), Y(.6) - h); c.stroke(); } c.textAlign = "center"; c.font = `44px ${GRAS}`; for (let m = DEBUT; m <= FIN; m += 60) c.fillText(m === FIN ? "0 h" : `${m / 60} h`, X(xDe(m)), Y(.6) - 42); });
    for (const l of LETTRES) { const m = this.plaque(BANDE.l, BANDE.h, 0, 0, .03), fil = new THREE.Mesh(new THREE.PlaneGeometry(.012, 1), new THREE.MeshBasicMaterial({ color: 0xb3261e })), aura = eclat(BANDE.l + .07, BANDE.h + .06, 0xffb84d); m.castShadow = true; this.groupe.add(fil, aura); this.bandes.set(l, { m, fil, aura, cible: this.cible(BANDE.l + .12, .255, 0, 0, .06, { l }), x: 0, y: 0 }); } this.plan = .05;
  }
  installer(t: Tirage): void { this.bonnes = heures(t.soiree); this.fixe = this.bonnes.R; this.ordre = [...t.soiree.melange]; this.rangee = false; for (const l of LETTRES) this.temps[l] = l === "R" ? this.fixe : DEBUT; this.choisie = this.ordre.find((l) => l !== "R")!; for (const l of LETTRES) { this.ecrire(l); const b = this.bandes.get(l)!; b.x = xDe(this.temps[l]); b.y = yDe(this.ordre.indexOf(l)); } }
  private ecrire(l: Lettre): void { this.peindre(this.bandes.get(l)!.m, 592, 172, (c, L, H) => { etiquette(c, L, H, l === "R" ? "carton" : "note"); c.fillStyle = "#050403"; c.font = `64px ${MAIN}`; c.lineWidth = 2.5; c.strokeStyle = "#050403"; c.strokeText(COURTS[l], L / 2, H * .29); c.fillText(COURTS[l], L / 2, H * .29); c.font = `76px ${GRAS}`; c.fillText(heure(this.temps[l]), L / 2, H * .72); }); }
  regler(l: Lettre, m: number): void { if (this.rangee) return; this.choisie = l; const n = l === "R" ? this.fixe : borne(Math.round(m / PAS) * PAS, DEBUT, FIN); if (n !== this.temps[l]) { this.temps[l] = n; this.ecrire(l); } this.quand.cran?.(); }
  resoudre(): void { for (const l of LETTRES) this.regler(l, this.bonnes[l]); }
  override toucher(o: THREE.Object3D): void { const l = o.userData.l as Lettre; this.regler(l, this.temps[l]); }
  override saisir(o: THREE.Object3D | null, p: THREE.Vector3): boolean { const l = o?.userData.l as Lettre | undefined; if (!l || l === "R" || this.rangee) return false; this.tient = { l, dx: p.x - xDe(this.temps[l]) }; this.choisie = l; return true; }
  override tirer(p: THREE.Vector3): void { const t = this.tient; if (!t) return; const m = DEBUT + ((p.x - t.dx) / DEMI + 1) / 2 * (FIN - DEBUT), n = borne(Math.round(m / PAS) * PAS, DEBUT, FIN); if (n !== this.temps[t.l]) this.regler(t.l, n); }
  override lacher(): void { this.tient = null; }
  get touchees(): boolean { return LETTRES.some((l) => l !== "R" && this.temps[l] !== DEBUT); }
  get juste(): boolean { return LETTRES.every((l) => this.temps[l] === this.bonnes[l]); }
  /** La première bande mal placée. */
  get fausse(): Lettre | null { const t = this.temps; if (t.P !== this.bonnes.P) return "P"; return (["A", "L", "E"] as const).find((l) => t[l] !== this.bonnes[l]) ?? null; }
  /** Une fois juste, les bandes se rangent dans l'ordre de la soirée. */
  ranger(): void { this.rangee = true; this.ordre = [...LETTRES]; }
  override image(dt: number): void { for (const [l, b] of this.bandes) { const e = Math.min(1, dt * (this.tient?.l === l ? 24 : this.rangee ? 3 : 14)); b.x += (xDe(this.temps[l]) - b.x) * e; b.y += (yDe(this.ordre.indexOf(l)) - b.y) * e; const x = borne(b.x, -1.24, 1.24); b.m.position.set(x, b.y, this.tient?.l === l ? .06 : .03); b.fil.position.set(b.x, (.6 + b.y) / 2, .012); b.fil.scale.y = Math.max(.01, .6 - b.y); b.fil.visible = l === "R" || this.temps[l] !== DEBUT; b.aura.position.set(x, b.y, .02); b.aura.material.opacity = l === this.choisie && !this.rangee ? .75 : 0; b.cible.position.set(x, b.y, .06); } }
}

/* ── 5 bis. L'ordinateur du CDI : le mot de passe, puis ce qu'il cache ── */
const TOUCHES = ["A", "B", "E", "I", "L", "M", "N", "O", "P", "R", "S", "T"];
export class Ordinateur extends Epreuve<Tirage> {
  readonly cadre = { x: 0, y: -.07, l: .8, h: .82 }; saisie = ""; ecran: "veille" | "passe" | "groupe" | "brouillons" = "veille"; private vitre: Plaque; private touches: { m: THREE.Object3D; k: number }[] = []; valider: (() => void) | null = null; private t!: Tirage; private halo = lueur(0x9fc8ff, 1.5, 0);
  constructor() {
    super(17.7, 1.26, -25.6, Math.PI); const c = new Chantier([]), o = { solide: false }; c.bloc(0, -.09, -.04, .74, .46, .05, "fonce", { ...o, r: .02 }); c.bloc(0, -.2, -.06, .07, .14, .04, "fonce", o); c.bloc(0, -.2, -.02, .3, .015, .2, "fonce", { ...o, r: .006 }); c.bloc(0, -.47, .06, .74, .25, .03, "fer", { ...o, r: .012 }); this.groupe.add(c.finir()); this.vitre = this.plaque(.68, .4, 0, .145, -.012, true); this.groupe.add(this.halo); this.halo.position.set(0, .14, -.02);
    TOUCHES.forEach((t, i) => { const g = new THREE.Group(), x = (i % 6 - 2.5) * .112, y = i < 6 ? -.285 : -.392; g.add(objet("touche", 0, 0, 0, 1.02)); const n = this.plaque(.085, .07, 0, 0, .0157); this.peindre(n, 120, 100, (q, L) => { q.fillStyle = "#f3ead0"; q.font = `74px ${GRAS}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(t, L / 2, 54); }); g.add(n); g.position.set(x, y, .09); this.groupe.add(g); this.touches.push({ m: g, k: 0 }); this.cible(.11, .105, x, y, .125, { t }); }); this.plan = .1;
  }
  installer(t: Tirage): void { this.t = t; this.saisie = ""; this.montrer("veille"); }
  montrer(e: Ordinateur["ecran"]): void { this.ecran = e; this.dessiner(); }
  private dessiner(): void {
    this.halo.material.opacity = this.ecran === "veille" ? .05 : .22; this.peindre(this.vitre, 1360, 800, (c, L, H) => {
      const f = "Rubik, sans-serif", entete = (t: string, k: string) => { c.fillStyle = "#e9eff3"; c.fillRect(0, 0, L, H); c.fillStyle = k; c.fillRect(0, 0, L, 104); c.fillStyle = "#fff"; c.font = `700 48px ${f}`; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(t, 48, 54); };
      if (this.ecran === "veille") { c.fillStyle = "#0a1016"; c.fillRect(0, 0, L, H); c.fillStyle = "#40525f"; c.font = `500 46px ${f}`; c.textAlign = "center"; c.fillText("Verrouillé", L / 2, H / 2); return; }
      if (this.ecran === "passe") { entete("Mot de passe", "#33434c"); c.fillStyle = "#101a20"; c.font = `400 40px ${f}`; LETTRES.forEach((l, i) => c.fillText(`${heure(heures(this.t.soiree)[l])}   ${BROUILLONS[l]}`, 60, 168 + i * 62)); c.fillStyle = "#5b6f7a"; c.font = `500 40px ${f}`; c.fillText("Un mot de 5 lettres : une lettre par message.", 60, 520); for (let i = 0; i < 5; i++) { const x = L / 2 + (i - 2) * 150; c.fillStyle = "#fff"; c.strokeStyle = this.saisie.length === i ? "#1f9a50" : "#93a5ae"; c.lineWidth = 6; c.beginPath(); c.roundRect(x - 60, 590, 120, 140, 18); c.fill(); c.stroke(); c.fillStyle = "#101a20"; c.font = `700 96px ${f}`; c.textAlign = "center"; c.fillText(this.saisie[i] ?? "", x, 666); } return; }
      if (this.ecran === "groupe") { entete("Groupe de la classe : 3 semaines de moqueries", "#33434c"); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; c.save(); for (let i = 0; i < 4; i++) { const y = 140 + i * 158, l = i === 1 ? 380 : 420 + r() * 420; c.fillStyle = "#cdd8de"; c.beginPath(); c.roundRect(60, y, l, i === 1 ? 118 : 88, 24); c.fill(); if (i === 1) { c.fillStyle = "#9fb0b8"; c.fillRect(84, y + 14, l - 48, 90); c.fillStyle = "#e9eff3"; c.beginPath(); c.moveTo(60 + l / 2 - 18, y + 34); c.lineTo(60 + l / 2 + 28, y + 59); c.lineTo(60 + l / 2 - 18, y + 84); c.fill(); } else for (let k = 0; k < 2; k++) { c.fillStyle = "#9fb0b8"; for (let x = 90; x < l + 10;) { const w = 40 + r() * 90; c.globalAlpha = .5 + r() * .3; c.beginPath(); c.roundRect(x, y + 20 + k * 30, Math.min(w, l + 30 - x), 18, 9); c.fill(); x += w + 16; } c.globalAlpha = 1; } c.fillStyle = "#101a20"; c.font = `700 40px ${f}`; c.textAlign = "right"; c.fillText("Vu par toi", L - 90, y + 52); } c.restore(); return; }
      entete("Messages non envoyés", "#b3261e"); c.fillStyle = "#101a20"; c.font = `700 46px ${f}`; c.fillText("De : toi", 60, 164); c.fillText("À : Noé", 340, 164); c.font = `400 42px ${f}`; LETTRES.forEach((l, i) => { c.fillStyle = "#d9f2e2"; c.beginPath(); c.roundRect(50, 212 + i * 112, L - 100, 92, 22); c.fill(); c.fillStyle = "#101a20"; c.fillText(BROUILLONS[l], 80, 260 + i * 112); });
    });
  }
  appuyer(t: string): void { if (this.ecran !== "passe") return; const i = TOUCHES.indexOf(t); if (i >= 0) this.touches[i]!.k = 1; if (this.saisie.length < 5 && /^[A-Z]$/.test(t)) this.saisie += t; this.dessiner(); this.quand.cran?.(); if (this.saisie.length === 5) this.valider?.(); }
  effacer(): void { this.saisie = this.saisie.slice(0, -1); this.dessiner(); this.quand.cran?.(); } vider(): void { this.saisie = ""; this.dessiner(); }
  override toucher(o: THREE.Object3D): void { this.appuyer(o.userData.t as string); }
  get juste(): boolean { return this.saisie === "PARLE"; }
  override image(dt: number): void { for (const t of this.touches) { t.k = Math.max(0, t.k - dt * 7); t.m.position.z = .09 - .012 * Math.min(1, t.k); } }
}

/* ── 6. Le micro de l'accueil ── */
export class Micro extends Epreuve<Tirage> {
  readonly cadre = { x: 0, y: .02, l: 1.16, h: .84 }; valeur = 1; attendu = 0; private t: number[] = []; private voyants: { m: THREE.MeshBasicMaterial; h: THREE.Sprite; k: number; but: number }[] = []; private noms: Plaque[] = []; private ecran: Plaque; private bouton = new THREE.Group(); private tient: { a: number; v: number } | null = null; private essai: { t: number; n: number; fin: () => void } | null = null; private ecrit = -1; signal: (() => void) | null = null;
  constructor() {
    super(4.45, 1.42, -26.86, Math.PI); const c = new Chantier([]), o = { solide: false, r: .015 }; c.bloc(0, -.36, -.06, 1.16, .72, .1, "fonce", o); c.bloc(0, -.34, -.005, 1.1, .68, .012, "bois2", o); this.groupe.add(c.finir()); this.groupe.add(objet("micro", .47, -.3, .1, 1.25));
    ZONES.forEach((_, i) => { const x = (i - 1) * .3 - .09, m = new THREE.MeshBasicMaterial({ color: 0x2a1c10, toneMapped: false }), b = new THREE.Mesh(new THREE.SphereGeometry(.044, 24, 16), m), h = lueur(0xffb84d, .34, 0); b.position.set(x, .24, .02); h.position.set(x, .24, .07); this.groupe.add(b, h); this.voyants.push({ m, h, k: 0, but: 0 }); this.noms.push(this.plaque(.27, .11, x, .125, .012)); });
    this.ecran = this.plaque(.3, .16, -.25, -.06, .012, true); this.bouton.position.set(.14, -.13, .02); const b = new THREE.Mesh(new THREE.CylinderGeometry(.105, .115, .05, 40).rotateX(D), matiereDe(objet("cadenas_corps"), "laiton")!); b.position.z = .025; b.castShadow = true; this.bouton.add(b); const r = new Chantier([]); r.bloc(0, .035, .055, .012, .06, .012, "rouge", o); this.bouton.add(r.finir()); this.groupe.add(this.bouton); { const g = this.plaque(.32, .32, .14, -.13, .008); this.peindre(g, 420, 420, (k) => { k.translate(210, 210); k.fillStyle = "#f3ead0"; k.font = `26px ${GRAS}`; k.textAlign = "center"; k.textBaseline = "middle"; for (let n = 0; n <= 99; n += 1) { const a = this.angle(n); k.save(); k.rotate(-a); k.fillRect(-1.5, -178, 3, n % 10 ? 8 : 18); k.restore(); if (!(n % 20) || n === 99) k.fillText(String(n || 1), -Math.sin(a) * 197, -Math.cos(a) * 197); } }); } { const p = this.plaque(.3, .08, -.25, -.2, .012); this.peindre(p, 360, 96, (k, L, H) => { k.fillStyle = "#f3ead0"; k.font = `40px ${POLICE}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("secondes", L / 2, H / 2); }); }
    this.cible(.32, .32, .14, -.13, .08, {}); this.plan = .05;
  }
  private angle(n: number): number { return (.5 - n / 99) * Math.PI * 1.66; }
  installer(t: Tirage): void { this.t = t.micro; this.attendu = ppcm(t.micro); this.valeur = 1; this.essai = null; for (const x of this.voyants) x.but = 0; this.noms.forEach((m, i) => this.peindre(m, 324, 132, (c, L, H) => { etiquette(c, L, H); c.font = `38px ${MAIN}`; c.fillText(ZONES[i]!, L / 2, H * .28); c.font = `44px ${GRAS}`; c.fillText(`${t.micro[i]} s`, L / 2, H * .72); })); }
  /** Les trois voyants viennent de s'allumer ensemble : on le voit en arrivant. */
  arriver(): void { for (const x of this.voyants) { x.k = 1; x.but = 0; } }
  allumer(oui: boolean): void { for (const x of this.voyants) x.but = oui ? 1 : 0; }
  regler(n: number): void { if (this.essai) return; const x = borne(Math.round(n), 1, 99); if (x !== this.valeur) { this.valeur = x; for (const q of this.voyants) q.but = 0; this.quand.cran?.(); } }
  get occupe(): boolean { return !!this.essai; } get juste(): boolean { return this.valeur === this.attendu; } /** Les zones éteintes à cette seconde. */ get sourdes(): number[] { return [0, 1, 2].filter((i) => this.valeur % this.t[i]!); } resoudre(): void { this.regler(this.attendu); }
  /** Le temps défile jusqu'au nombre choisi : on voit chaque zone s'allumer à son rythme. */
  essayer(fin: () => void): void { this.essai = { t: 0, n: 0, fin }; }
  override saisir(_o: THREE.Object3D | null, p: THREE.Vector3): boolean { const x = p.x - .14, y = p.y + .13; if (this.essai || Math.hypot(x, y) > .2) return false; this.tient = { a: Math.atan2(x, y), v: this.valeur }; return true; }
  override tirer(p: THREE.Vector3): void { const t = this.tient; if (!t) return; const a = Math.atan2(p.x - .14, p.y + .13); let e = a - t.a; e = Math.atan2(Math.sin(e), Math.cos(e)); const n = Math.round(e / (Math.PI * 1.66) * 99); if (n) { t.a = a; t.v = borne(t.v + e / (Math.PI * 1.66) * 99, 1, 99); this.regler(t.v); } }
  override lacher(): void { this.tient = null; }
  override image(dt: number): void {
    const e = this.essai; if (e) { e.t += dt; const n = Math.min(this.valeur, Math.floor(this.valeur * Math.min(1, e.t / 2.8))); while (e.n < n) { e.n++; let s = false; this.t.forEach((p, i) => { if (e.n % p === 0) { this.voyants[i]!.k = 1; s = true; } }); if (s) this.signal?.(); } if (n === this.valeur && e.t > 2.8) { this.t.forEach((p, i) => (this.voyants[i]!.but = this.valeur % p === 0 ? 1 : 0)); if (e.t > 3.3) { this.essai = null; e.fin(); } } }
    for (const x of this.voyants) { x.k += (x.but - x.k) * Math.min(1, dt * (x.but > x.k ? 14 : 2.6)); x.m.color.setRGB(.17 + 1.2 * x.k, .11 + .75 * x.k, .06 + .26 * x.k); x.h.material.opacity = x.k * .9; } const a = this.angle(this.valeur); this.bouton.rotation.z += (a - this.bouton.rotation.z) * Math.min(1, dt * 16); const m = e ? e.n : this.valeur; if (m !== this.ecrit) { this.ecrit = m; this.peindre(this.ecran, 300, 160, (c, L, H) => { afficheur(c, L, H); c.fillStyle = "#ffcf8a"; c.font = `118px ${POLICE}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(m), L / 2, H * .56); }); }
  }
}

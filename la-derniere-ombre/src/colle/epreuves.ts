import * as THREE from "three";
import { Clavier, Epreuve, etiquette, fleche, matiereDe } from "../monde/epreuves.ts";
import { images, objet } from "../monde/modeles.ts";
import { Chantier, GRAS, MAIN, borne, doux, lueur, toile, v } from "../monde/outils.ts";
import { traits, peindre, griser, POSES } from "./dessin.ts";
import type { P2 } from "./dessin.ts";
import { CENT, CRAIES, ESSAIS, MANCHES, chiffres, compteDe, departCompte, peser, repondre } from "./enigmes.ts";
import type { Compte, Couleur, Pesee, Tirage } from "./enigmes.ts";
import { Ardoise } from "./malice.ts";
import { ARMOIRE, BALANCE, COFFRE, DESSIN, DUEL, MURC, TABLEAU } from "./plan.ts";
import { COMPTE_MUR, etiquetteSac, reponseSecret } from "./textes.ts";

const D = Math.PI / 2, BLANC = "#f6f4ea"; export const TEINTES: Record<Couleur, number> = { rouge: 0xd2362a, bleu: 0x2f6fd0, jaune: 0xf0bd2e, vert: 0x2f9a55, violet: 0x8a4ac0 };
/** Un mot à la craie, sur un petit plan transparent. */
const craie = (t: string, taille: number, l: number, h: number, couleur = BLANC) => toile(Math.round(l * 420), Math.round(h * 420), (c, L, H) => { let s = taille * 420; do c.font = `${s}px ${MAIN}`; while (c.measureText(t).width > L * .96 && (s *= .95) > 6); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = couleur; c.fillText(t, L / 2, H * .54); griser(c, L, H, .6, t.length); });

/* ── Le tableau : la punition, la silhouette, puis le dernier dessin ── */
type Trait = number[];
const PX = 380;
export class Tableau extends Epreuve<Tirage> {
  /** Téléphone debout : on se rapproche de ce qui sert, sinon les aimants sont trop petits et la caméra sort par le mur. */ get cadre(): { x: number; y: number; l: number; h: number } { return innerWidth < innerHeight ? { x: this.etat === "dessin" ? -.7 : .68, y: .03, l: 3.95, h: 1.62 } : { x: 0, y: .03, l: 5.4, h: 1.62 }; } private c = document.createElement("canvas"); private t: THREE.CanvasTexture; readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>; private n = 20; /** « punition » au début ; « trouve » quand il est revenu ; « dessin » pour dessiner. */ etat: "punition" | "efface" | "cache" | "trouve" | "dessin" | "parti" = "punition"; traits: Trait[] = []; private aimants: { g: THREE.Group; n: number; x: number; y: number; bx: number; by: number; paire: number }[] = []; private paires: [number, number][] = []; private sommes: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = []; private tient = -1; private main = v(0, 0, 0); private trace: Trait | null = null; private groupeA = new THREE.Group(); private baton = objet("craie", 1.9, -.735, .1, 1.4); private eponge = objet("eponge", -2.2, -.77, .1); seche: (() => void) | null = null; part = 1;
  constructor() {
    super(TABLEAU.x, TABLEAU.y, TABLEAU.z, 0); this.c.width = Math.round(TABLEAU.l * PX); this.c.height = Math.round(TABLEAU.h * PX); this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4; this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(TABLEAU.l, TABLEAU.h), new THREE.MeshStandardMaterial({ map: this.t, roughness: .85, emissive: 0xffffff, emissiveMap: this.t, emissiveIntensity: .16 })); this.mesh.receiveShadow = true; this.groupe.add(this.mesh, this.groupeA, this.baton, this.eponge); this.baton.rotation.z = D; this.plan = .04;
    for (let n = 1; n <= 20; n++) { const g = new THREE.Group(), k = [0xd2362a, 0x2f6fd0, 0xf0bd2e, 0x2f9a55, 0xe8862a][n % 5]!, b = new THREE.Mesh(new THREE.CylinderGeometry(.095, .102, .035, 28).rotateX(D), new THREE.MeshStandardMaterial({ color: k, roughness: .4 })), d = new THREE.Mesh(new THREE.CircleGeometry(.082, 28), new THREE.MeshStandardMaterial({ roughness: .5, emissive: 0xffffff, emissiveIntensity: .12, map: toile(128, 128, (c) => { c.fillStyle = "#f7f1df"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#1b1812"; c.font = `${n > 9 ? 72 : 84}px ${GRAS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(n), 64, 69); }) })); d.material.emissiveMap = d.material.map; b.position.z = .02; d.position.z = .0385; b.castShadow = true; g.add(b, d); this.groupeA.add(g); this.aimants.push({ g, n, x: 0, y: 0, bx: 0, by: 0, paire: -1 }); }
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.36, .2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.visible = false; this.groupeA.add(m); this.sommes.push(m); } this.cible(TABLEAU.l + .1, TABLEAU.h + .3, 0, -.05, .05, {});
  }
  installer(t: Tirage): void { this.n = t.fin; this.paires = []; const c = t.fin / 2; this.aimants.forEach((a, i) => { a.g.visible = i < t.fin; a.paire = -1; a.bx = -1.12 + (i % c) * 3.6 / (c - 1); a.by = i < c ? .3 : .06; a.x = a.bx; a.y = a.by; a.g.position.set(a.x, a.y, 0); }); this.ranger(); this.poser(this.etat); }
  poser(e: Tableau["etat"], part = 1): void { this.etat = e; this.part = part; this.groupeA.visible = e === "punition"; this.baton.visible = !this.trace; this.dessiner(); }
  /** Le fond, puis ce qui est écrit à ce moment de l'histoire. */
  private dessiner(): void {
    const c = this.c.getContext("2d")!, L = this.c.width, H = this.c.height, X = (x: number) => (x + TABLEAU.l / 2) * PX, Y = (y: number) => (TABLEAU.h / 2 - y) * PX; c.globalAlpha = 1; c.drawImage(images.get("ardoise")!, 0, 0, L, H); c.fillStyle = "rgba(10,28,20,.45)"; c.fillRect(0, 0, L, H);
    const couche = document.createElement("canvas"); couche.width = L; couche.height = H; const q = couche.getContext("2d")!, e = DESSIN.h / 2.72 * PX, ox = X(DESSIN.x), oy = Y(DESSIN.y - DESSIN.h / 2), t = traits(POSES[this.etat === "cache" ? "yeux" : this.etat === "trouve" && this.part >= 1 || this.etat === "dessin" ? "salut" : "debout"]); q.fillStyle = BLANC; q.textBaseline = "middle"; const mot = (s: string, x: number, y: number, k: number, centre = false) => { q.font = `${k * PX}px ${MAIN}`; q.textAlign = centre ? "center" : "left"; q.fillText(s, X(x), Y(y)); };
    if (this.etat === "punition") { c.fillStyle = "rgba(230,232,220,.05)"; c.beginPath(); c.ellipse(ox, Y(0), 170, 270, 0, 0, 7); c.fill(); peindre(c, L, H, t, { e, x: ox, y: oy, vide: true }); mot("Cap de…", DESSIN.x - .52, -.662, .125); mot(`Additionne tous les nombres de 1 à ${this.n}.`, -1.24, .575, .235); q.fillRect(X(-1.24), Y(.43), 3.55 * PX * .95, 3); } else if (this.etat === "efface" || this.etat === "parti") { c.fillStyle = "rgba(230,232,220,.05)"; c.beginPath(); c.ellipse(ox, Y(0), 170, 270, 0, 0, 7); c.fill(); peindre(c, L, H, t, { e, x: ox, y: oy, vide: true }); mot("Cap de me trouver ?", DESSIN.x - .53, -.662, .125); } else { peindre(q, L, H, t, { e, x: ox, y: oy, part: this.part }); if (this.part >= 1) mot("Cap de me trouver ?", DESSIN.x - .53, -.662, .125); }
    q.strokeStyle = BLANC; q.lineCap = q.lineJoin = "round"; for (const s of this.traits) this.tracer(q, s); griser(q, L, H, .8, 3); c.drawImage(couche, 0, 0); this.t.needsUpdate = true;
  }
  /** Les traits de l'élève, en millimètres, comptés depuis le milieu du tableau. */
  private tracer(c: CanvasRenderingContext2D, s: Trait): void { const k = PX / 1000, L = this.c.width / 2, H = this.c.height / 2; c.lineWidth = .017 * PX; c.beginPath(); c.moveTo(L + s[0]! * k, H - s[1]! * k); if (s.length < 4) c.lineTo(L + s[0]! * k + 1, H - s[1]! * k + 1); for (let i = 2; i < s.length; i += 2) c.lineTo(L + s[i]! * k, H - s[i + 1]! * k); c.stroke(); }
  /** Jusqu'où sa main a refait le dessin, dans le souvenir de 15 h 20. Renvoie où est la craie, dans le monde. */
  souvenir(k: number): THREE.Vector3 { this.etat = "trouve"; this.part = k; this.groupeA.visible = false; this.dessiner(); const e = DESSIN.h / 2.72, c = document.createElement("canvas"); c.width = c.height = 1; const b: P2 = peindre(c.getContext("2d")!, 1, 1, traits(POSES.debout), { e: 1, part: k }) ?? [0, 1]; return this.groupe.localToWorld(v(DESSIN.x + b[0] * e, DESSIN.y - DESSIN.h / 2 + b[1] * e, .03)); }
  /* Les aimants vont par deux, pas plus : chaque paire descend, et sa somme s'écrit. */
  private ranger(): void { this.sommes.forEach((m) => (m.visible = false)); this.paires.forEach(([a, b], i) => { const x = -1.02 + (i % 5) * .79, y = i < 5 ? -.24 : -.52; for (const [n, d] of [[a, 0], [b, .205]] as const) { const q = this.aimants[n]!; q.paire = i; q.x = x + d; q.y = y; } const m = this.sommes[i]!; m.material.map?.dispose(); m.material.map = craie(`= ${a + b + 2}`, .15, .36, .2); m.material.needsUpdate = true; m.position.set(x + .47, y, .01); m.visible = true; }); this.aimants.forEach((a) => { if (a.paire < 0) { a.x = a.bx; a.y = a.by; } }); }
  get nbPaires(): number { return this.paires.length; }
  override saisir(_o: THREE.Object3D | null, p: THREE.Vector3): boolean {
    if (this.etat === "dessin") { if (Math.abs(p.x + 2.2) < .14 && p.y < -.7) { this.seche?.(); return true; } if (Math.abs(p.x) > TABLEAU.l / 2 || Math.abs(p.y) > TABLEAU.h / 2) return false; this.trace = [Math.round(p.x * 1000), Math.round(p.y * 1000)]; this.traits.push(this.trace); this.baton.rotation.set(.7, 0, -.5); this.tirer(p); this.quand.cran?.(); return true; }
    if (this.etat !== "punition") return false; let k = -1, d = .13; this.aimants.forEach((a, i) => { if (!a.g.visible) return; const e = Math.hypot(a.x - p.x, a.y - p.y); if (e < d) { d = e; k = i; } }); if (k < 0) return false; this.tient = k; this.main.copy(p); this.quand.cran?.(); return true;
  }
  override tirer(p: THREE.Vector3): void { this.main.copy(p); const s = this.trace; if (!s) return; const x = Math.round(borne(p.x, -TABLEAU.l / 2, TABLEAU.l / 2) * 1000), y = Math.round(borne(p.y, -TABLEAU.h / 2, TABLEAU.h / 2) * 1000), a = s.at(-2)!, b = s.at(-1)!; this.baton.position.set(x / 1000, y / 1000 + .01, .05); if (Math.hypot(x - a, y - b) > 5) { s.push(x, y); const c = this.c.getContext("2d")!; c.strokeStyle = BLANC; c.lineCap = c.lineJoin = "round"; c.globalAlpha = .92; this.tracer(c, [a, b, x, y]); c.globalAlpha = 1; this.t.needsUpdate = true; } }
  override lacher(): void {
    if (this.trace) { this.trace = null; this.baton.position.set(1.9, -.735, .1); this.baton.rotation.set(0, 0, D); this.dessiner(); return; }
    const i = this.tient; this.tient = -1; if (i < 0) return; const a = this.aimants[i]!, { x, y } = this.main; let j = -1, d = .2; this.aimants.forEach((b, k) => { if (k === i || !b.g.visible) return; const e = Math.hypot(b.x - x, b.y - y); if (e < d) { d = e; j = k; } });
    if (a.paire >= 0 && (j < 0 || this.aimants[j]!.paire !== a.paire)) this.separer(a.paire); if (j >= 0 && this.aimants[j]!.paire < 0 && a.paire < 0) { this.paires.push(i < j ? [i, j] : [j, i]); this.quand.cran?.(); } this.ranger();
  }
  private separer(p: number): void { for (const n of this.paires[p]!) this.aimants[n]!.paire = -1; this.paires.splice(p, 1); }
  override image(dt: number): void { this.aimants.forEach((a, i) => { const p = a.g.position, t = i === this.tient; p.x += ((t ? this.main.x : a.x) - p.x) * Math.min(1, dt * (t ? 26 : 11)); p.y += ((t ? this.main.y : a.y) - p.y) * Math.min(1, dt * (t ? 26 : 11)); p.z += ((t ? .06 : 0) - p.z) * Math.min(1, dt * 16); }); }
}

/* ── Le cadenas à trois chiffres ── */
const PAS_M = .0464, HAUT_M = .1426 - .0464;
export class Cadenas3 extends Epreuve<Tirage> {
  readonly cadre = { x: 0, y: .1, l: .34, h: .4 }; valeurs = [0, 0, 0]; private code = [0, 0, 0]; private molettes: THREE.Object3D[] = []; private anse: THREE.Object3D; private corps = new THREE.Group(); private reperes: THREE.Object3D[] = []; private tour = [0, 0, 0]; private depart = { i: -1, x: 0, v: 0, bouge: false }; tombe = 0; choisie = 0;
  constructor() {
    super(-2.37, 1.12, -2.6, -D); this.groupe.add(objet("chaine", 0, .345, 0, [.78, 1, 1]), this.corps); this.corps.add(objet("cadenas_corps")); this.corps.add(this.anse = objet("cadenas_anse")); const c = new Chantier([]); c.bloc(0, HAUT_M + PAS_M - .021, .1, .118, .042, .06, "bois2", { r: .008, solide: false }); this.corps.add(c.finir()); const p = this.plaque(.1, .032, 0, HAUT_M + PAS_M, .1315); this.peindre(p, 300, 96, (q, L, H) => { etiquette(q, L, H, "note"); q.font = `64px ${GRAS}`; q.fillText("B12", L / 2, H * .55); }); this.corps.add(p);
    for (let i = 0; i < 3; i++) { const y = HAUT_M - i * PAS_M, m = objet("cadenas_molette", 0, y, .0888); this.corps.add(m); this.molettes.push(m); const g = new THREE.Group(); for (const s of [-1, 1]) { const f = this.plaque(.013, .02, s * .067, y, .146, true); this.peindre(f, 26, 40, fleche(s)); g.add(f); this.cible(.08, PAS_M, s * .04, y, .15, { i, d: s }); } this.corps.add(g); this.reperes.push(g); } this.plan = .14;
  }
  installer(t: Tirage): void { this.code = chiffres(t.fin); this.valeurs = [0, 0, 0]; this.tombe = this.choisie = 0; this.groupe.visible = true; this.corps.position.set(0, 0, 0); this.corps.rotation.set(0, 0, 0); }
  tourner(i: number, d: number): void { this.ecrire(i, (this.valeurs[i]! + d + 10) % 10); } ecrire(i: number, n: number): void { this.valeurs[i] = n; this.choisie = i; this.quand.cran?.(); }
  override toucher(o: THREE.Object3D): void { this.tourner(o.userData.i as number, o.userData.d as number); }
  override saisir(o: THREE.Object3D | null, p: THREE.Vector3): boolean { if (!o) return false; const i = o.userData.i as number; this.depart = { i, x: p.x, v: this.valeurs[i]!, bouge: false }; this.choisie = i; return true; }
  override tirer(p: THREE.Vector3): void { const d = this.depart; if (d.i < 0) return; const n = Math.round((d.x - p.x) / .026); if (n) d.bouge = true; const x = (((d.v + n) % 10) + 10) % 10; if (d.bouge && x !== this.valeurs[d.i]) this.ecrire(d.i, x); }
  override lacher(): void { this.depart.i = -1; }
  get juste(): boolean { return this.valeurs.every((x, i) => x === this.code[i]); }
  override image(dt: number): void { this.valeurs.forEach((x, i) => { let e = x - this.tour[i]! % 10; e = ((e + 15) % 10) - 5; this.tour[i] = this.tour[i]! + e * Math.min(1, dt * 14); this.molettes[i]!.rotation.y = -this.tour[i]! * Math.PI / 5; this.reperes[i]!.visible = i === this.choisie; }); if (this.tombe > 0) { this.tombe += dt; const k = this.tombe - .5, c = this.corps; this.anse.position.y = borne(this.tombe * .3, 0, .07); if (k > 0) { c.position.y = -5 * k * k; c.rotation.z = -k * 1.4; c.rotation.x = k; } if (c.position.y < -1.05) this.groupe.visible = false; } else this.anse.position.y = 0; }
}

/* ── La balance et les neuf trousses ── */
const BRAS = .235 * 1.9;
export class Balance extends Epreuve<Tirage> {
  readonly cadre = { x: .03, y: .4, l: 2.72, h: 1.14 }; lourde = 0; pesees: { g: number[]; d: number[]; r: Pesee }[] = []; /** « peser », puis « ouvrir ». */ phase: "peser" | "ouvrir" = "peser"; choisie = -1; private lieu: number[] = Array(9).fill(0); private trousses: THREE.Group[] = []; private fleau = new THREE.Group(); private plateaux: THREE.Group[] = []; private tient = -1; private main = v(0, 0, 0); private incline = 0; private vue = 0; private vit = 0; change: (() => void) | null = null; battant = objet("battant"); ouverte = -1; private temps = 0; /** Les trousses déjà ramassées sur les tables des élèves : les autres n'y sont pas encore. */ private la: boolean[] = Array(9).fill(true);
  constructor() {
    super(BALANCE[0], BALANCE[1], BALANCE[2], Math.PI); this.groupe.add(objet("balance_pied", 0, 0, -.1, 1.9)); this.fleau.position.set(0, .435 * 1.9, -.1); this.fleau.add(objet("balance_fleau", 0, 0, 0, 1.9)); this.groupe.add(this.fleau); for (let i = 0; i < 2; i++) { const g = new THREE.Group(); g.add(objet("balance_plateau", 0, 0, 0, 1.9)); this.groupe.add(g); this.plateaux.push(g); }
    for (let i = 0; i < 9; i++) { const g = new THREE.Group(), o = objet("trousse", 0, 0, 0, 1.02); g.add(o); const e = this.plaque(.062, .05, 0, .04, .0425); this.peindre(e, 124, 100, (c, L, H) => { etiquette(c, L, H); c.font = `80px ${GRAS}`; c.fillText(String(i + 1), L / 2, H * .55); }); g.add(e); this.groupe.add(g); this.trousses.push(g); } this.battant.visible = false; this.groupe.add(this.battant); this.cible(2.6, 1.3, 0, .4, .1, {}); this.plan = .12;
  }
  private maison(i: number): THREE.Vector3 { return v((i - 4) * .262, 0, .2); }
  installer(t: Tirage): void { this.lourde = t.lourde; this.remettre(); }
  /** Tout revient à sa place : deux pesées toutes neuves. */
  remettre(): void { this.lieu.fill(0); this.pesees = []; this.phase = "peser"; this.choisie = this.ouverte = -1; this.incline = 0; this.battant.visible = false; this.trousses.forEach((g, i) => { g.position.copy(this.maison(i)); g.visible = this.la[i]!; }); }
  /** Quelles trousses sont déjà sur la table du professeur. */
  montrer(f: (i: number) => boolean): void { this.la = this.la.map((_, i) => f(i)); this.trousses.forEach((g, i) => { g.visible = this.la[i]!; }); }
  get toutes(): boolean { return this.la.every(Boolean); }
  cote(k: number): number[] { return this.lieu.flatMap((x, i) => (x === k ? [i] : [])); }
  get pretes(): boolean { return this.phase === "peser" && this.pesees.length < 2 && (this.cote(1).length > 0 || this.cote(2).length > 0); }
  mettre(i: number, k: number): void { if (k && this.lieu[i] !== k && this.cote(k).length >= 4) k = 0; if (this.lieu[i] !== k) { this.lieu[i] = k; this.incline = 0; } this.quand.cran?.(); this.change?.(); }
  peser(): Pesee { const g = this.cote(1), d = this.cote(2), r = peser(this.lourde, g, d); this.pesees.push({ g, d, r }); this.incline = r; this.vit += .5; this.change?.(); return r; }
  override saisir(_o: THREE.Object3D | null, p: THREE.Vector3): boolean { let k = -1, d = .15; this.trousses.forEach((g, i) => { const e = Math.hypot(g.position.x - p.x, (g.position.y + .035 - p.y) * 1.5); if (e < d) { d = e; k = i; } }); if (k < 0) return false; if (this.phase === "ouvrir") { this.choisie = k; this.quand.cran?.(); this.change?.(); return true; } this.tient = k; this.main.copy(p); return true; }
  override tirer(p: THREE.Vector3): void { this.main.copy(p); }
  override lacher(): void { const i = this.tient; this.tient = -1; if (i < 0) return; const { x, y } = this.main; this.mettre(i, y > .14 && Math.abs(x) > .12 && Math.abs(x) < .95 ? (x < 0 ? 1 : 2) : 0); }
  /** Au clavier : chaque appui envoie la trousse à gauche, à droite, puis sur le comptoir. */
  cycler(i: number): void { if (this.phase === "ouvrir") { this.choisie = i; this.quand.cran?.(); this.change?.(); } else this.mettre(i, (this.lieu[i]! + 1) % 3); }
  ouvrir(bonne: boolean): void { this.ouverte = this.choisie; this.temps = 0; if (bonne) { this.battant.visible = true; this.battant.scale.setScalar(.6); } }
  get place(): THREE.Vector3 { return this.groupe.localToWorld(this.trousses[Math.max(0, this.choisie)]!.position.clone().add(v(0, .12, 0))); }
  override image(dt: number): void {
    this.temps += dt; const a = (this.vue - this.incline * -.2); this.vit += (-a * 38 - this.vit * 3.2) * dt; this.vue += this.vit * dt; this.vue = borne(this.vue, -.26, .26); this.fleau.rotation.z = this.vue; const bouts = [-1, 1].map((s) => v(s * BRAS * Math.cos(this.vue), .435 * 1.9 + s * BRAS * Math.sin(this.vue), -.1)); this.plateaux.forEach((p, i) => { p.position.copy(bouts[i]!); p.rotation.z = -this.vit * .12; });
    this.trousses.forEach((g, i) => { const k = this.lieu[i]!, t = i === this.tient; let b = this.maison(i); if (k) { const j = this.cote(k).indexOf(i), q = bouts[k - 1]!; b = v(q.x + (j % 2 ? .105 : -.105) * (this.cote(k).length === 1 ? 0 : 1), q.y - .245 * 1.9 + Math.floor(j / 2) * .078, -.1 + .02); } if (i === this.choisie) b.y += this.ouverte === i ? .1 : .05; if (t) b = v(this.main.x, Math.max(0, this.main.y - .03), .2); g.position.lerp(b, Math.min(1, dt * (t ? 26 : 9))); g.rotation.z = this.ouverte === i ? Math.sin(this.temps * 24) * .05 * Math.max(0, 1 - this.temps) : 0; });
    if (this.battant.visible) { const p = this.trousses[this.lourde]!.position, k = doux(borne((this.temps - .5) / 1.1, 0, 1)); this.battant.position.set(p.x, p.y + .1 + .42 * k, p.z + .06); this.battant.rotation.y = this.temps; this.battant.scale.setScalar(.25 + .45 * k); }
  }
}

/* ── Le sac de jetons et le coffre ── */
function couvercle(o: THREE.Object3D, y: number): { bas: THREE.Group; haut: THREE.Group } {
  const bas = new THREE.Group(), haut = new THREE.Group(); o.updateMatrixWorld(true); o.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()), n = new THREE.BufferGeometry(), h = new THREE.BufferGeometry(), src = g.getAttribute("position"), q = v(0, 0, 0), oui: number[] = [], non: number[] = []; for (let i = 0; i < src.count; i += 3) { let s = 0; for (let j = 0; j < 3; j++) s += q.fromBufferAttribute(src, i + j).applyMatrix4(m.matrixWorld).y / 3; (s > y ? oui : non).push(i, i + 1, i + 2); }
    for (const [d, l] of [[h, oui], [n, non]] as const) for (const [k, at] of Object.entries(g.attributes)) { const s = at.itemSize, t = new Float32Array(l.length * s); l.forEach((i, r) => { for (let e = 0; e < s; e++) t[r * s + e] = at.getComponent(i, e); }); d.setAttribute(k, new THREE.BufferAttribute(t, s)); } for (const [d, gr] of [[h, haut], [n, bas]] as const) { const r = new THREE.Mesh(d, m.material); r.applyMatrix4(m.matrixWorld); r.castShadow = r.receiveShadow = true; gr.add(r); } }); return { bas, haut };
}
export class SacJetons extends Epreuve<Tirage> {
  readonly cadre = { x: .02, y: .3, l: 1.5, h: .95 }; nb = 0; private max = 14; private jetons: THREE.Object3D[] = []; private mats: THREE.MeshStandardMaterial[] = []; private sac = objet("sacjetons", .4, 0, 0, 1.15); private haut = new THREE.Group(); private corde = objet("corde", -.27, .2, 0, .9); private etiq: ReturnType<Epreuve["plaque"]>; private serre = 0; revele: Couleur[] | null = null; private paire: number[] = []; ouvert = 0; private temps = 0; change: (() => void) | null = null; private noir = lueur(0xfff0c0, .5, 0);
  constructor() {
    super(COFFRE[0], COFFRE[1], COFFRE[2], Math.PI); const { bas, haut } = couvercle(objet("coffre"), .315); bas.position.x = -.27; haut.position.set(0, -.315, .2); this.haut.position.set(-.27, .315, -.2); this.haut.add(haut); this.groupe.add(bas, this.haut, this.sac, this.corde, this.noir); this.corde.visible = false; this.noir.position.set(0, .16, .34);
    this.etiq = this.plaque(.3, .13, .41, .12, .16); for (let i = 0; i < 14; i++) { const o = objet("jeton", 0, 0, 0, 2), x = matiereDe(o, "jeton")!.clone(); o.traverse((m) => { if ((m as THREE.Mesh).isMesh) (m as THREE.Mesh).material = x; }); o.visible = false; this.groupe.add(o); this.jetons.push(o); this.mats.push(x); } this.cible(.44, .52, .4, .2, .2, { sac: true }); this.cible(1.5, .22, 0, -.02, .34, { main: true }); this.plan = .1;
  }
  installer(t: Tirage): void { this.vider(); this.ouvert = 0; this.haut.rotation.x = 0; this.corde.visible = false; this.sac.visible = true; this.peindre(this.etiq, 600, 260, (c, L, H) => { etiquette(c, L, H, "carton"); const l = etiquetteSac(t).split(", "), k = Math.ceil(l.length / 2); c.font = `54px ${MAIN}`; [l.slice(0, k).join(", ") + ",", l.slice(k).join(", ")].forEach((s, i) => { let q = 54; while (c.measureText(s).width > L * .92 && q > 20) c.font = `${--q}px ${MAIN}`; c.fillText(s, L / 2, H * (.33 + i * .36)); }); }); }
  vider(): void { this.nb = 0; this.revele = null; this.paire = []; this.jetons.forEach((j) => { j.visible = false; }); this.teindre(); this.change?.(); }
  /** Le coffre est ouvert, et déjà vidé. */
  vide(): void { this.vider(); this.ouvert = 1; this.temps = 9; this.sac.visible = this.corde.visible = false; }
  prendre(d = 1): void { if (this.revele) return; const n = borne(this.nb + d, 0, this.max); if (n === this.nb) return; if (n > this.nb) { const j = this.jetons[this.nb]!; j.visible = true; j.position.set(.4, .34, .05); } this.nb = n; this.jetons.forEach((j, i) => { if (i >= n) j.visible = false; }); this.serre = 1; this.quand.cran?.(); this.change?.(); }
  private teindre(): void { this.mats.forEach((m, i) => { const c = this.revele?.[i]; m.color.setHex(c ? TEINTES[c] : 0x4a4a48); m.emissive.setHex(c ? TEINTES[c] : 0); m.emissiveIntensity = c ? .25 : 0; }); }
  reveler(l: Couleur[]): void { this.revele = l; const vus = new Map<Couleur, number>(); this.paire = []; l.forEach((c, i) => { const j = vus.get(c); if (j !== undefined && !this.paire.length) this.paire = [j, i]; vus.set(c, i); }); this.teindre(); this.noir.material.opacity = .5; }
  /** Une pièce dans chaque fente : le coffre s'ouvre. */
  deverrouiller(): void { this.ouvert = .001; this.temps = 0; this.corde.visible = true; }
  override toucher(o: THREE.Object3D): void { if (o.userData.sac) this.prendre(1); else if (o.userData.main) this.prendre(-1); }
  override image(dt: number): void {
    this.temps += dt; this.serre = Math.max(0, this.serre - dt * 4); const s = Math.sin(this.serre * Math.PI) * .06; this.sac.scale.set(1.15 * (1 + s), 1.15 * (1 - s), 1.15 * (1 + s)); this.noir.material.opacity = Math.max(0, this.noir.material.opacity - dt * .12);
    this.jetons.forEach((j, i) => { if (!j.visible) return; const n = this.nb, pas = Math.min(.1, 1.15 / Math.max(1, n)), k = this.paire.indexOf(i), b = this.ouvert && k >= 0 ? v(-.27 + (k ? .07 : -.07), .27, .27) : v((i - (n - 1) / 2) * pas, this.revele && k >= 0 ? .05 : .012, .37); j.position.lerp(b, Math.min(1, dt * 8)); j.rotation.x += ((this.ouvert && k >= 0 ? D : .75) - j.rotation.x) * Math.min(1, dt * 8); });
    if (this.ouvert > 0) { this.ouvert = Math.min(1, this.ouvert + dt * (this.temps > .9 ? .9 : 0)); this.haut.rotation.x = -doux(this.ouvert) * 1.45; this.corde.position.y = .2 + doux(this.ouvert) * .26; this.corde.rotation.y = this.temps * .7; }
  }
}

/* ── L'armoire de la salle des profs : le nombre secret ── */
export class Secret extends Clavier {
  override readonly cadre = { x: .56, y: .03, l: 2, h: 1.26 }; essais: number[] = []; readonly vitre = new Ardoise(.92, 1.06, 420); private portes: THREE.Group[] = []; ouvert = 0; readonly cle: THREE.Object3D; readonly registre: THREE.Object3D;
  constructor() {
    super(ARMOIRE[0] - .62, ARMOIRE[1], ARMOIRE[2], 0); const c = new Chantier([]), o = { r: .012, solide: false }, x = 1.02; for (const s of [-.54, .54]) c.bloc(x + s, -.74, .09, .07, 1.46, .34, "bois2", o); c.bloc(x, -.8, .09, 1.2, .09, .38, "bois2", o); c.bloc(x, .67, .09, 1.24, .09, .4, "bois2", o); c.bloc(x, -.74, -.07, 1.06, 1.42, .02, "bois", o); for (const y of [-.58, -.12, .3]) c.bloc(x, y, .07, 1.04, .025, .28, "bois2", o); this.groupe.add(c.finir());
    this.cle = objet("cle", x - .26, -.09, .1, 1.5); this.cle.rotation.set(-.35, .4, 0); this.registre = objet("registre", x + .2, -.09, .08, .82); this.registre.rotation.x = .35; const l = lueur(0xffdf9a, .55, .35); l.position.set(x - .26, -.04, .06); this.groupe.add(this.cle, this.registre, l, objet("bol", x - .3, .325, .06), objet("verre", x + .1, .325, .05), objet("ballon2", x + .28, -.45, .06, .8)); this.quoi = l;
    for (const s of [-1, 1]) { const g = new THREE.Group(), q = new Chantier([]), w = .505; for (const y of [-.74, .62]) q.bloc(-s * w / 2, y, 0, w, .05, .03, "bois", o); for (const e of [.02, w - .02]) q.bloc(-s * e, -.74, 0, .04, 1.41, .03, "bois", o); const f = new THREE.Mesh(new THREE.PlaneGeometry(w - .06, 1.32), new THREE.MeshStandardMaterial({ color: 0x9fb8b0, transparent: true, opacity: .16, roughness: .08, depthWrite: false, side: THREE.DoubleSide })); f.position.set(-s * w / 2, -.04, 0); g.add(q.finir(), f); g.position.set(x + s * .51, 0, .28); this.groupe.add(g); this.portes.push(g); }
    this.vitre.ombre = true; this.vitre.objet.position.set(x, -.02, .305); this.groupe.add(this.vitre.objet);
  }
  private quoi: THREE.Object3D;
  installer(): void { this.remettre(); this.ouvert = 0; this.cle.visible = this.registre.visible = this.quoi.visible = true; this.fermee(); }
  fermee(): void { this.preparer("", (c) => { c.font = `46px ${GRAS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("DE 1 À 100", 250, 80); }); }
  remettre(): void { this.essais = []; this.vitre.vider(); this.refuser(); }
  get nombre(): number { return Number(this.saisie); }
  /** Il répond à la craie, sur la vitre. */
  proposer(x: number, fin: () => void): "grand" | "petit" | "juste" { this.essais.push(x); const n = this.essais.length, r = repondre(this.essais).r.at(-1)!; this.saisie = ""; this.appuyer("C"); this.vitre.ecrire(reponseSecret(r, x), .05, .1 + (n - 1) * .142, .125, { vite: 1.5, large: .82, fin, couleur: r === "juste" ? "#ffe08a" : undefined }); return r; }
  get reste(): number { return ESSAIS - this.essais.length; }
  prendreCle(): void { this.cle.visible = this.quoi.visible = false; }
  override image(dt: number): void { super.image(dt); this.vitre.image(dt); const k = this.portes[0]!.userData.k = (this.portes[0]!.userData.k as number ?? 0) + (this.ouvert - (this.portes[0]!.userData.k as number ?? 0)) * Math.min(1, dt * 3); this.portes.forEach((g, i) => { g.rotation.y = (i ? 1 : -1) * k * 1.9; }); this.vitre.objet.visible = k < .05; }
}

/* ── Le duel des craies ── */
export class Duel extends Epreuve<Tirage> {
  readonly cadre = { x: 0, y: .52, l: 2.45, h: 1.75 }; /** La manche en cours : 0, 1 ou 2. */ manche = 0; /** Ce que l'élève a laissé sur la table après chacun de ses tours. */ laisse: number[] = []; reste = CRAIES; choix = 0; private craies: THREE.Object3D[] = []; private vers: THREE.Vector3[] = []; private qui: (0 | 1 | 2)[] = []; pris = [0, 0]; change: (() => void) | null = null;
  constructor() { super(DUEL[0], DUEL[1], DUEL[2], 0); for (let i = 0; i < CRAIES; i++) { const o = objet("craie", 0, 0, 0, [1.7, 1.7, 1.7]); this.groupe.add(o); this.craies.push(o); this.vers.push(v(0, 0, 0)); this.cible(.106, .34, (i - 10) * .104, .1, .08, { i }); } this.plan = .05; }
  installer(): void { this.remettre(); }
  get total(): number { return MANCHES[this.manche] ?? CRAIES; } /** La première craie de la rangée, qui reste au milieu de la table. */ private get a(): number { return Math.floor((CRAIES - this.total) / 2); }
  remettre(): void { this.reste = this.total; this.laisse = []; this.craies.forEach((o, i) => { o.visible = i < this.total; }); this.choix = 0; this.pris = [0, 0]; this.qui = Array(CRAIES).fill(0); this.placer(); this.change?.(); }
  private placer(): void { this.craies.forEach((_, i) => { const q = this.qui[i]!; if (!q) this.vers[i]!.set((i + this.a - 10) * .104, i >= this.reste - this.choix && i < this.reste ? .1 : 0, .05); }); }
  choisir(n: number): void { this.choix = Math.min(n, this.reste); this.placer(); this.quand.cran?.(); this.change?.(); }
  override toucher(o: THREE.Object3D): void { const i = o.userData.i as number - this.a, n = this.reste - i; if (n >= 1 && n <= 3) this.choisir(n === this.choix ? 0 : n); }
  /** Les craies prises se rangent devant celui qui les a prises. */
  prendre(n: number, qui: 1 | 2): void { for (let k = 0; k < n; k++) { const i = this.reste - 1 - k, j = this.pris[qui - 1]!++; this.qui[i] = qui; this.vers[i]!.set(qui === 1 ? -1 + j * .06 : 1 - j * .06, 0, qui === 1 ? .21 : -.2); } this.reste -= n; if (qui === 1) this.laisse.push(this.reste); this.choix = 0; this.placer(); this.change?.(); }
  override image(dt: number): void { this.craies.forEach((c, i) => { c.position.lerp(this.vers[i]!, Math.min(1, dt * 7)); c.rotation.x += ((this.qui[i] ? -D * .96 : 0) - c.rotation.x) * Math.min(1, dt * 6); if (this.qui[i]) c.position.y = Math.max(.02, c.position.y); }); }
}

/* ── À toi de compter ── */
export class Compteur extends Epreuve<Tirage> {
  readonly cadre = { x: 0, y: 0, l: 4.3, h: 1.6 }; ajout = 10; private c: Compte = { depart: 8 }; readonly mur = new Ardoise(4.2, 1.5, 260); occupe = false; frappe: ((n: number) => void) | null = null;
  constructor() { super(MURC[0], MURC[1], MURC[2], 0); this.mur.ombre = true; this.groupe.add(this.mur.objet); this.cible(4.2, 1.5, 0, 0, .05, {}); }
  installer(t: Tirage): void { this.c = t.compte; this.ajout = 10; this.occupe = false; this.remettre(); }
  remettre(): void { this.mur.vider(); this.occupe = false; this.mur.ecrire(COMPTE_MUR[0], .15, .19, .19, { aussitot: true, large: 3.9 }); this.mur.ecrire(COMPTE_MUR[1], .15, .42, .19, { aussitot: true, large: 3.9 }); this.mur.ecrire(`${departCompte(this.c)}`, .15, .82, .3, { aussitot: true }); }
  regler(n: number): void { this.ajout = borne(Math.round(n), 1, 99); this.quand.cran?.(); }
  /** Les coups de craie, un par un. */
  compter(fin: (n: number) => void): void { this.remettre(); this.occupe = true; const l = compteDe(this.c, this.ajout); let x = .15; const y = .82; x += this.mur.ecrire(`${l[0]}`, x, y, .3, { aussitot: true }) + .02; l.slice(1).forEach((n, i) => { const der = i === l.length - 2; const w = this.mur.ecrire(`, ${n}`, x, y, .3, { vite: 2, attend: .55, couleur: !der ? undefined : n === CENT ? "#ffd98a" : "#ffb3a2", fin: () => { this.frappe?.(i + 1); if (der) { this.occupe = false; fin(n); } } }); x += w + .02; }); }
  override image(dt: number): void { this.mur.image(dt); }
}

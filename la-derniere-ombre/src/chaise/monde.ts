import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Main } from "../monde/main.ts";
import type { Pose } from "../monde/main.ts";
import type { Epreuve } from "../monde/epreuves.ts";
import { AVATARS, images } from "../monde/modeles.ts";
import type { Modeles } from "../monde/modeles.ts";
import { MAIN, POLICE, borne, doux, toile, v } from "../monde/outils.ts";
import type { Tirage } from "./enigmes.ts";
import { Couleurs, preparerCouleurs } from "./couleurs.ts";
import { Cadran, Frise, Micro, Ordinateur, PlanClasse, PlanSalle, Terrain, auSol } from "./epreuves.ts";
import { DIALLO, NOE, Personne, PhotoClasse, Silence, dessinerBD, portrait } from "./gens.ts";
import { batir } from "./lieu.ts";
import type { Lieu } from "./lieu.ts";
import { Lumieres } from "./lumieres.ts";
import { batirMatin } from "./matin.ts";
import { CASIER_NOE, CHUTE, FOULE, LIENS, NOMS, REPAS, SEUL, TABLES, TREUIL, casierNoe, ou } from "./plan.ts";
import type { NomPiece, NomPorte } from "./plan.ts";
import { papier } from "./textes.ts";
import type { NomPapier } from "./textes.ts";

export type NomEpreuve = "plan" | "cadran" | "salle" | "terrain" | "frise" | "ordi" | "micro";
type Feuille = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
const D = Math.PI / 2, CHAUD = 0xffd9a4, FROID = 0xa9bccb, LIEU_DE: Record<NomEpreuve, NomPiece> = { plan: "classe", cadran: "couloir", salle: "cantine", terrain: "gymnase", frise: "cdi", ordi: "cdi", micro: "hall" };
/** Le brouillard : sa couleur et son épaisseur, la nuit, quand le Silence recouvre tout, et le matin. */
const NUIT = new THREE.Color(0x05080a), GRIS = new THREE.Color(0x5d6468), AUBE = new THREE.Color(0xd9c3ac);

export class Monde {
  readonly rendu: THREE.WebGLRenderer; readonly scene = new THREE.Scene(); readonly camera = new THREE.PerspectiveCamera(66, 1, .05, 60); readonly lieu: Lieu; readonly couleurs = new Couleurs(); readonly lum: Lumieres; readonly main: Main; readonly matin: ReturnType<typeof batirMatin>; readonly photo = new PhotoClasse();
  readonly ep: { plan: PlanClasse; cadran: Cadran; salle: PlanSalle; terrain: Terrain; frise: Frise; ordi: Ordinateur; micro: Micro };
  private torche: THREE.SpotLight; private appoint: THREE.PointLight; private ambiance: THREE.HemisphereLight; private rondes: THREE.PointLight[] = []; private temps = 0; private densite = 1.5; private lent = 0; private images = 0; private libre = true; private M: Modeles; private brouillard = new THREE.FogExp2(0x040708, .06); private vise = v(0, 0, -1); private pres = 0; /** L'élève parle à quelqu'un : les lumières baissent pour qu'on voie son visage. */ visage = false; private visageVu = 0; private forceVue = 1; private brumeVue = 0;
  calme = false; luminosite = 1; lampe = true; marche = 0; cible: THREE.Vector3 | null = null; surTelephone: ((p: Pose | null) => void) | null = null;
  /** Lumière restante : elle baisse quand un son s'éteint. */ force = 1; /** Le Silence recouvre tout : de 0 à 1. */ brume = 0; /** Combien de gestes ont déjà éclairci la nuit : de 0 à 1. */ clarte = 0; /** Où l'on est : au collège la nuit, dans la cour au matin, ou devant le bureau. */ decor: "nuit" | "cour" | "bureau" = "nuit"; /** Le jour se lève derrière les vitres. */ jour = 0;
  readonly papiers = {} as Record<NomPapier, THREE.Object3D | undefined>; T!: Tirage; tenu: THREE.Object3D | null = null; imageBD = ""; portraits = { inconnu: "", moi: "", noe: "" };
  readonly muets: Record<"classe" | "couloir" | "cantine" | "gymnase" | "hall", Personne[]> = { classe: [], couloir: [], cantine: [], gymnase: [], hall: [] }; moi!: Personne; noe!: Personne; diallo!: Personne; silence!: Silence; private verrou = { h: "", de: "", t: "", image: "" }; private fond = new Image(); private tete = new Image();
  constructor(cadre: HTMLCanvasElement, M: Modeles) {
    preparerCouleurs(); this.M = M; const r = this.rendu = new THREE.WebGLRenderer({ canvas: cadre, antialias: true, alpha: true, powerPreference: "high-performance" }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.autoClear = false;
    const s = this.scene; s.background = new THREE.Color(0x020304); s.fog = this.brouillard; const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); s.add(this.camera); this.main = new Main(M.main, s.environment);
    this.lieu = batir(M); s.add(this.lieu.groupe); this.matin = batirMatin(M, this.lieu.solides); this.lieu.sources.push(...this.matin.sources); s.add(this.matin.groupe, this.matin.bureau); this.ep = { plan: new PlanClasse(), cadran: new Cadran(), salle: new PlanSalle(), terrain: new Terrain(), frise: new Frise(), ordi: new Ordinateur(), micro: new Micro() }; for (const e of Object.values(this.ep)) s.add(e.groupe);
    s.add(this.ambiance = new THREE.HemisphereLight(0x7f97a8, 0x1c2322, .2)); const t = this.torche = new THREE.SpotLight(0xe8f0ff, 40, 24, .52, 1, 1.35); t.castShadow = true; t.shadow.mapSize.set(1024, 1024); t.shadow.bias = -.0012; t.shadow.normalBias = .02; t.shadow.camera.near = .12; s.add(t, t.target); s.add(this.appoint = new THREE.PointLight(0xb9cbe6, .5, 3.4, 1.4)); for (let i = 0; i < 4; i++) { const p = new THREE.PointLight(0xffffff, 0, 9, 1.4); s.add(p); this.rondes.push(p); } this.lum = new Lumieres(s);
    /* Les papiers à lire */
    const feuille = (n: NomPapier, x: number, y: number, z: number, rx: number, ry: number, rz: number, fond = "page", l = .24, h = .33) => { const m: Feuille = new THREE.Mesh(new THREE.PlaneGeometry(l, h, 4, 5), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .85, alphaTest: .5, emissive: 0xffffff, emissiveIntensity: .1 })), p = m.geometry.getAttribute("position"); for (let i = 0; i < p.count; i++) p.setZ(i, (Math.sin(p.getX(i) * 14 + x) * Math.cos(p.getY(i) * 11 + z) + 1) * .005); m.geometry.computeVertexNormals(); m.position.set(x, y, z); m.rotation.set(rx, ry, rz, "YXZ"); m.receiveShadow = true; m.userData.fond = fond; s.add(m); this.papiers[n] = m; };
    const haut = (n: string) => new THREE.Box3().setFromObject(M.meubles.get(n)!).max.y; feuille("mot", 0, .8, 0, -D, 0, .12, "page", .22, .28); feuille("liste", -12.75, 1.6, -36.585, 0, 0, -.02, "feuille", .5, .62); feuille("gardien", -23, 1.5, -23.015, 0, Math.PI, .04, "note", .46, .42); feuille("brouillons", 16.1, haut("table") + .008, -34.62, -D, 0, .2, "page", .34, .44); feuille("notice", 3.55, 1.068, -26.72, -D, Math.PI, -.12, "page", .26, .36);
    { const p = this.lieu.manivelle; p.position.set(-22.6, .98, -19.16); s.add(p); } this.taille();
  }
  /** Les élèves, Noé, la CPE et le Silence. */
  async preparer(): Promise<void> {
    const noms = [...AVATARS, "female-e"], n = (i: number) => noms[(i * 3 + 1) % noms.length]!, faire = async (i: number) => { const p = new Personne(await this.M.avatar(n(i))); this.scene.add(p.a.objet); return p; }; let i = 0; const m = this.muets;
    for (const [k, l] of [["classe", 1], ["couloir", 2], ["cantine", 12], ["gymnase", 8], ["hall", FOULE.length]] as const) m[k] = await Promise.all(Array.from({ length: l }, () => faire(i++)));
    this.noe = new Personne(await this.M.avatar("male-d"), NOE); this.diallo = new Personne(await this.M.avatar("female-d"), DIALLO); this.noe.eveil = this.diallo.eveil = 1; this.silence = new Silence(await this.M.avatar("male-e")); this.scene.add(this.noe.a.objet, this.diallo.a.objet, this.silence.objet); this.noe.visible = this.diallo.visible = false; await this.photo.prendre(this.rendu, this.couleurs, this.M); this.portraits.noe = await portrait(this.rendu, this.couleurs, this.M, "male-d", NOE, 1, 0xf6c177); this.taille();
  }
  /** Le personnage choisi : à l'accueil, puis au milieu du hall, puis dans la cour. */
  async choisir(k: number): Promise<void> {
    const nom = AVATARS[k]!, p = new Personne(await this.M.avatar(nom)); if (this.moi) this.moi.a.objet.removeFromParent(); this.moi = p; this.scene.add(p.a.objet); this.main.habiller(k); this.portraits.inconnu = await portrait(this.rendu, this.couleurs, this.M, nom, {}, 0, 0x2a3338); this.portraits.moi = await portrait(this.rendu, this.couleurs, this.M, nom, {}, 1, 0x9ed0c4); this.imageBD = await dessinerBD(this.rendu, this.couleurs, this.M, nom); this.taille();
  }
  installer(T: Tirage): void {
    this.T = T; const L = this.lieu; this.ep.salle.change = (i, n) => { L.tables[i]!.taille = n; }; for (const e of Object.values(this.ep)) e.installer(T); L.tables.forEach((t, i) => { const la = i < T.cantine.tables, n = L.solides.indexOf(t.b); t.g.visible = la; if (la && n < 0) L.solides.push(t.b); if (!la && n >= 0) L.solides.splice(n, 1); });
    for (const n of Object.keys(this.papiers) as NomPapier[]) this.ecrire(n); const [x, z] = TABLES[T.plan.vide - 1]!; this.papiers.mot!.position.set(x + .16, .775, z + .12); L.chaises.forEach((c, i) => { c.visible = i !== T.plan.vide - 1; });
  }
  /** Le papier du décor porte son vrai texte. */
  private ecrire(n: NomPapier): void {
    const o = this.papiers[n] as Feuille | undefined; if (!o) return; const p = papier(n, this.T), main = p.genre === "manuscrit", { width: l, height: h } = o.geometry.parameters, d = document.createElement("div"); d.innerHTML = p.html.replaceAll("<br>", "\u2028"); o.material.map?.dispose();
    const t = toile(Math.round(l * 1300), Math.round(h * 1300), (c, L, H) => { c.drawImage(images.get(o.userData.fond as string)!, 0, 0, L, H); c.fillStyle = "rgba(25,20,14,.88)"; const k = L / 320 * (main ? 21 : 16); let y = H * .13; for (const q of d.querySelectorAll("p, li")) { const s = q.className === "gros" ? k * 1.15 : k; c.font = `${s}px ${main ? MAIN : POLICE}`; c.textAlign = "left"; for (const part of (q.textContent ?? "").split("\u2028")) { let g = ""; const pose = () => { c.fillText(g, L * .09, y); if (q.querySelector("s")) c.fillRect(L * .08, y - s * .3, c.measureText(g).width + 12, 3); y += s * 1.2; g = ""; }; for (const m of part.split(" ")) { if (c.measureText(`${g} ${m}`).width > L * .82) pose(); g += `${g ? " " : ""}${m}`; } pose(); } y += s * .45; } });
    o.material.map = o.material.emissiveMap = t; o.material.needsUpdate = true;
  }

  /* ── Le téléphone ── */
  /** La photo de classe devient le fond d'écran : à chaque geste, Noé y est un peu plus là. */
  developper(k: number, sat: number): void { this.photo.developper(k, sat); this.fond.onload = () => this.peindreVerrou(); this.fond.src = this.photo.image; }
  telephone(h: string, m?: { de: string; t: string; image: string }): void { this.verrou = { h, de: m?.de ?? "", t: m?.t ?? "", image: m?.image ?? "" }; if (m) { this.main.notifier(); if (this.tete.src !== m.image) { this.tete.onload = () => this.peindreVerrou(); this.tete.src = m.image; } } this.peindreVerrou(); }
  private peindreVerrou(): void {
    const { h, de, t } = this.verrou, f = "Rubik, sans-serif"; this.main.afficher((c, L, H) => {
      c.fillStyle = "#0a1418"; c.fillRect(0, 0, L, H); if (this.fond.naturalWidth) c.drawImage(this.fond, 0, H * .52, L, L * 600 / 960); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#16242b"); g.addColorStop(.5, "rgba(10,20,24,0)"); c.fillStyle = g; c.fillRect(0, 0, L, H * .52); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `500 100px ${f}`; c.fillText(h, L / 2, 150);
      if (de) { c.fillStyle = "rgba(240,246,248,.94)"; c.beginPath(); c.roundRect(16, 196, L - 32, 112, 24); c.fill(); c.save(); c.beginPath(); c.arc(62, 252, 32, 0, 7); c.clip(); if (this.tete.naturalWidth) c.drawImage(this.tete, 30, 220, 64, 64); c.restore(); c.textAlign = "left"; c.fillStyle = "#101a20"; c.font = `700 27px ${f}`; c.fillText(de, 108, 240); c.font = `400 23px ${f}`; let s = t; while (c.measureText(s).width > L - 150) s = s.slice(0, -2); c.fillText(s === t ? t : `${s.trim()}…`, 108, 276); }
    });
  }

  /* ── Portes, lampes, objets en main ── */
  ouvrir(n: NomPorte, vite = 1.1): void { const p = this.lieu.portes[n]; p.but = 1; p.vite = vite; const i = this.lieu.solides.indexOf(p.b); if (i >= 0) this.lieu.solides.splice(i, 1); }
  fermer(n: NomPorte, vite = 6): void { const p = this.lieu.portes[n]; p.but = 0; p.vite = vite; if (!this.lieu.solides.includes(p.b)) this.lieu.solides.push(p.b); }
  aussitot(): void { for (const p of Object.values(this.lieu.portes)) p.ouverte = p.but; } ouverte(n: NomPorte): boolean { return this.lieu.portes[n].but > 0; }
  allumer(noms: readonly string[], oui: boolean | number, tout = false): void { for (const s of this.lieu.sources) if (noms.includes(s.nom)) { s.but = Number(oui); if (tout) s.vie = s.but; } }
  /** Une pièce sauvée n'a plus la même lumière : du froid au chaud. */
  chauffer(noms: readonly string[], oui = true): void { for (const s of this.lieu.sources) if (noms.includes(s.nom)) { s.c = oui ? CHAUD : FROID; s.halo.material.color.setHex(s.c); if (oui) s.tremble = 0; } }
  /** L'élève porte quelque chose devant lui. */
  porter(o: THREE.Object3D | null, x = 0, y = -.36, z = -.62): void { this.tenu = o; if (!o) return; this.camera.add(o); o.position.set(x, y, z); o.rotation.set(0, 0, 0); }
  /** Pose les élèves de chaque salle comme au début. */
  placerMuets(): void {
    const { classe, couloir, cantine, gymnase, hall } = this.muets, p = (q: Personne | undefined, x: number, z: number, cap: number, g = "idle", y = 0) => { if (!q) return; q.fige = true; q.regard = null; q.eveil = 0; q.poser(x, z, cap, y).geste(g); };
    p(classe[0], CHUTE[0] + 1.5, CHUTE[1] - .1, D); p(couloir[0], 1.05, casierNoe.z + 1.25, .35); p(couloir[1], .95, casierNoe.z - 1.35, Math.PI - .3); cantine.forEach((q, i) => { const [x, z] = REPAS[i >> 1]!; p(q, x + (i % 2 ? .38 : -.38), z + .62, Math.PI, "sit", ASSIS + .47); q.visible = (i >> 1) < (this.T?.cantine.tables ?? 6); });
    gymnase.forEach((q, i) => { const r = i % 3; p(q, -33 + i * 1.55, -38.25 - r * .62 - .02, 0, "sit", ASSIS + .42 * (r + 1)); }); this.temoins.forEach((q, i) => { const s = auSol(this.T.temoins.ou[i]!), c = auSol(this.T.temoins.cle); p(q, s.x, s.z, Math.atan2(s.x - c.x, s.z - c.z) + (i - 1) * .5); }); hall.forEach((q, i) => { const [x, z] = FOULE[i]!; p(q, x, z, Math.PI + ((i * 7) % 5 - 2) * .09); });
  }

  /* ── Gros plans ── */
  cadrer(e: Epreuve<never>, libre: { g: number; h: number; d: number; b: number }): { p: THREE.Vector3; q: THREE.Quaternion; fov: number } {
    const W = innerWidth, H = innerHeight, fov = W < H ? 66 : 52, th = Math.tan(fov * Math.PI / 360), tl = th * W / H, fl = (libre.d - libre.g) / W, fh = (libre.b - libre.h) / H, d = Math.max(e.cadre.l * 1.06 / (2 * tl * fl), e.cadre.h * 1.06 / (2 * th * fh)), x = e.cadre.x - ((libre.g + libre.d) / W - 1) * d * tl, y = e.cadre.y + ((libre.h + libre.b) / H - 1) * d * th; e.groupe.updateMatrixWorld(true); return { p: v(x, y, d).applyMatrix4(e.groupe.matrixWorld), q: e.groupe.getWorldQuaternion(new THREE.Quaternion()), fov };
  }
  private rayon = new THREE.Raycaster();
  viser(e: Epreuve<never>, x: number, y: number): { o: THREE.Object3D | null; p: THREE.Vector3 } { this.rayon.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), this.camera); const i = this.rayon.intersectObjects(e.cibles, false)[0], q = new THREE.Plane().setFromNormalAndCoplanarPoint(v(0, 0, 1).applyQuaternion(e.groupe.quaternion), v(0, 0, e.plan).applyMatrix4(e.groupe.matrixWorld)), p = v(0, 0, 0); this.rayon.ray.intersectPlane(q, p); return { o: i?.object ?? null, p: e.groupe.worldToLocal(p) }; }

  taille(): void { this.rendu.setPixelRatio(Math.min(devicePixelRatio, this.densite)); this.rendu.setSize(innerWidth, innerHeight, false); this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); this.main.taille(innerWidth, innerHeight); }
  private ombres(n: number): void { for (const o of [this.torche.shadow, this.lum.cle.shadow]) if (o.mapSize.x !== n) { o.mapSize.set(n, n); o.map?.dispose(); o.map = null; } }
  qualite(q: "auto" | "fine" | "legere"): void { this.libre = q === "auto"; this.densite = q === "fine" ? 2 : q === "legere" ? .8 : 1.5; this.ombres(q === "legere" ? 512 : 1024); this.images = this.lent = 0; this.taille(); }
  /** Si l'appareil peine, on réduit la finesse de l'image, puis les ombres. */
  private adapter(dt: number): void { if (document.hidden || !this.libre) return; this.images++; this.lent += dt; if (this.images < 90) return; const m = this.lent / this.images; this.images = this.lent = 0; if (m > .03 && this.densite > .8) { this.densite = this.densite > 1.2 ? 1 : .75; this.taille(); } else if (m > .036) this.ombres(512); }
  /** Une lampe fatiguée : elle faiblit de temps en temps, jamais plus de deux fois par seconde. */
  private vacille(k: number, t: number, i: number): number { if (!k || this.calme) return 1; const x = Math.sin(t * 1.1 + i * 2.3) + Math.sin(t * 2.63 + i); return x > 1.25 ? .18 : x < -1.6 ? .5 : 1; }
  private montrerPieces(): Set<NomPiece> {
    const c = this.camera.position, ici = ou(c.x, c.z), nuit = this.decor === "nuit", vues = new Set<NomPiece>(ici && nuit ? [ici] : []); let n = -1; while (n !== vues.size) { n = vues.size; for (const [a, b, p] of LIENS) if (vues.has(a) !== vues.has(b) && this.lieu.portes[p].ouverte > .01) { vues.add(a); vues.add(b); } } if (ici || !nuit) this.lieu.zones.forEach((z, i) => { z.g.visible = vues.has(NOMS[i]!); });
    this.lieu.groupe.visible = nuit; for (const [k, e] of Object.entries(this.ep) as [NomEpreuve, Epreuve<never>][]) e.groupe.visible = nuit && vues.has(LIEU_DE[k]); const s = (o: THREE.Object3D | undefined, p: NomPiece) => { if (o) o.visible = nuit && vues.has(p) && !o.userData.pris; }; s(this.papiers.mot, "classe"); s(this.papiers.liste, "cantine"); s(this.papiers.gardien, "gymnase"); s(this.papiers.brouillons, "cdi"); s(this.papiers.notice, "hall"); if (this.lieu.manivelle.parent !== this.camera) this.lieu.manivelle.visible = nuit && (vues.has("reserve") || vues.has("gymnase")); return vues;
  }

  image(dt: number): void {
    this.temps += dt; this.adapter(dt); const t = this.temps, c = this.camera, L = this.lieu, nuit = this.decor === "nuit", dehors = this.decor === "cour"; c.updateMatrixWorld(); const d = v(0, 0, 0); c.getWorldDirection(d); const vers = this.cible ? this.cible.clone().sub(c.position).normalize() : d, ecart = this.cible ? this.cible.distanceTo(c.position) : 3, vite = Math.min(1, dt * 1.6); this.pres += ((this.cible ? 1 : 0) - this.pres) * Math.min(1, dt * 5); this.vise.lerp(vers, Math.min(1, dt * 11)).normalize(); if (dt > 1) this.vise.copy(vers);
    this.forceVue += (this.force - this.forceVue) * vite; this.brumeVue += (this.brume - this.brumeVue) * vite; this.visageVu += ((this.visage ? 1 : 0) - this.visageVu) * Math.min(1, dt * 4); const f = this.forceVue, b = this.brumeVue, k = this.clarte, C = this.couleurs; C.image(dt); let sat = C.generale; for (const o of C.ondes) if (o.p.distanceTo(c.position) < o.r * .9) sat = Math.max(sat, 1);
    this.rendu.toneMappingExposure = 1.15 * this.luminosite * (nuit ? .8 + .2 * f + .12 * k + .25 * this.jour : dehors ? .92 : 1.05); this.ambiance.intensity = nuit ? (.17 + .3 * k + .5 * this.jour) * (.55 + .45 * f) + b * 1.1 : dehors ? 1.15 : .75; this.ambiance.color.setHex(nuit ? k > .7 ? 0xc8b8a4 : 0x7f97a8 : dehors ? 0xcfe2ff : 0xfff0dc); this.ambiance.groundColor.setHex(nuit ? 0x1c2322 : 0x9a8468); this.scene.environmentIntensity = nuit ? .03 + .06 * k + .12 * this.jour : dehors ? .38 : .26;
    this.brouillard.color.copy(nuit ? NUIT : AUBE).lerp(GRIS, b); if (nuit && this.jour) this.brouillard.color.lerp(AUBE, this.jour * .16); this.brouillard.density = nuit ? .058 - .024 * k + (1 - f) * .03 + b * .5 : .006; (this.scene.background as THREE.Color).copy(this.brouillard.color).multiplyScalar(nuit ? .5 + .5 * b : 1);
    const q = this.torche, dr = v(1, 0, 0).applyQuaternion(c.quaternion), bas = v(0, 1, 0).applyQuaternion(c.quaternion), lt = this.lampe && nuit ? 1 : 0; q.position.copy(c.position).addScaledVector(dr, .2).addScaledVector(bas, -.16); q.target.position.copy(q.position).addScaledVector(this.vise, 6).addScaledVector(dr, -.25); q.angle = .56 + .14 * this.pres; q.intensity = lt * (40 - 16 * k) * (.5 + .5 * f) * (1 - this.pres * (1 - borne(.085 * ecart ** 1.35, .05, .5))) * (1 - .55 * b) * (1 - .8 * this.visageVu); this.appoint.position.copy(c.position).addScaledVector(d, .5); this.appoint.intensity = nuit ? .5 : 0;
    const vues = this.montrerPieces(), tri: { i: number; k: number; d: number }[] = []; L.sources.forEach((s, i) => { s.vie += (s.but - s.vie) * Math.min(1, dt * 3.5); const e = s.vie * this.vacille(s.tremble, t, i) * (.35 + .65 * f) * (nuit === (s.nom !== "bureau") && !dehors ? 1 : 0); s.halo.material.opacity = .42 * e; s.halo.visible = e > .02; if (s.tube) s.tube.material.color.setHex(s.c).multiplyScalar(.09 + .91 * e); if (e > .02) tri.push({ i, k: e, d: s.p.distanceTo(c.position) + (vues.has(ou(s.p.x, s.p.z)!) || !nuit ? 0 : 30) }); }); tri.sort((x, y) => x.d - y.d);
    this.rondes.forEach((r, n) => { const x = tri[n]; if (!x) { r.intensity = 0; return; } const s = L.sources[x.i]!, e = borne(((tri[4]?.d ?? 99) - x.d) / 2, 0, 1); r.position.copy(s.p); r.color.setHex(s.c); r.distance = s.portee; r.intensity = s.force * x.k * e; });
    this.lum.pluie = nuit && !this.jour ? this.pluie : 0; this.lum.jour = nuit ? this.jour : 1; this.lum.visible = nuit; const h = this.rendu.domElement.height; this.lum.image(dt, c, h, { p: q.position, d: this.vise, k: lt * (1 - this.pres) }, nuit ? (.45 + .55 * f) * (1 - .75 * this.visageVu) : 0, nuit ? sat : 1);
    for (const p of Object.values(L.portes)) { p.ouverte = p.but > p.ouverte ? Math.min(p.but, p.ouverte + dt * p.vite) : Math.max(p.but, p.ouverte - dt * p.vite); for (const x of p.battants) x.pivot.rotation.y = x.sens * doux(p.ouverte) * 1.62; } L.image(dt); for (const x of L.casiers) if (x.ouvert !== x.but) { x.ouvert += borne(x.but - x.ouvert, -dt * 5, dt * 1.6); x.pivot.rotation.y = (x.pivot.position.x < 0 ? 1 : -1) * D - doux(x.ouvert) * 1.9; }
    const gens = this.muets; for (const n of ["classe", "couloir", "cantine", "gymnase", "hall"] as const) { const la = nuit ? vues.has(n) : dehors && n === "hall"; for (const p of gens[n]) { if (la) p.image(dt); else p.a.objet.visible = false; } } this.moi?.image(dt); this.noe?.image(dt); this.diallo?.image(dt); this.silence?.image(dt, c.position); if (this.silence && !nuit) this.silence.objet.visible = false;
    for (const e of Object.values(this.ep)) if (e.groupe.visible) e.image(dt); const pose = this.main.image(dt, this.marche, 1); this.matin.groupe.visible = dehors; this.matin.bureau.visible = this.decor === "bureau"; C.viser(c, this.rendu.domElement.width, h, nuit ? null : 1.1); this.rendu.clear(); this.rendu.render(this.scene, c); if (this.main.visible || this.main.k > 0) { C.viser(this.main.camera, 1, 1, Math.max(.45, C.generale)); this.rendu.clearDepth(); this.rendu.render(this.main.scene, this.main.camera); } this.surTelephone?.(pose);
  }
  /** Les trois élèves debout sur le terrain. */
  get temoins(): Personne[] { return this.muets.gymnase.slice(5, 8); }
  /** La pluie sur les vitres : elle s'arrête quand on ne l'entend plus. */
  pluie = 1;
  get casier() { return this.lieu.casiers[CASIER_NOE]!; } get solo(): THREE.Vector3 { return v(SEUL[0], .8, SEUL[1]); } get treuil(): THREE.Vector3 { return v(...TREUIL); }
}
/** Hauteur à retrancher pour qu'un élève soit posé sur son siège. */
const ASSIS = -.5;

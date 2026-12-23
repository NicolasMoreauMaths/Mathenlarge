import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { Tirage } from "../enigmes.ts";
import { heure } from "../enigmes.ts";
import { peindreCalcul } from "../dessins.ts";
import { CASIERS } from "../enigmes.ts";
import { CASIER, PIECES, PORTES, ou, placeCasier } from "../plan.ts";
import type { NomPiece, NomPorte } from "../plan.ts";
import type { NomPapier } from "../textes.ts";
import { batirCour } from "./cour.ts";
import { Craie } from "./craie.ts";
import { Encre } from "./encre.ts";
import { Cadenas, Clavier, Disque, Epreuve, Horloge, Paillasse, Tableau } from "./epreuves.ts";
import { batir } from "./lieu.ts";
import { Main } from "./main.ts";
import type { Pose } from "./main.ts";
import { images, objet, texture } from "./modeles.ts";
import { papier } from "../textes.ts";
import type { Lieu } from "./lieu.ts";
import type { Avatar, Modeles } from "./modeles.ts";
import { Ombre, cache } from "./ombre.ts";
import { Chantier, MAIN, POLICE, borne, doux, lueur, toile, v } from "./outils.ts";

export type NomEpreuve = "cadenas" | "disj" | "horloge" | "bidons" | "disque" | "clavier";
/** Quelles pièces se voient l'une l'autre, et par quelle porte. */
const LIENS: readonly [NomPiece, NomPiece, NomPorte | null][] = [["classe", "couloir", null], ["couloir", "local", "local"], ["couloir", "hall", "feu"], ["hall", "labo", "labo"], ["hall", "cdi", "cdi"], ["hall", "passage", null], ["passage", "coude", null], ["coude", "fond", null]];

export class Monde {
  readonly rendu: THREE.WebGLRenderer; readonly scene = new THREE.Scene(); readonly camera = new THREE.PerspectiveCamera(66, 1, .05, 60); readonly lieu: Lieu; readonly encre = new Encre(); ombre!: Ombre; readonly ep: Record<NomEpreuve, Epreuve> & { cadenas: Cadenas; disj: Tableau; horloge: Horloge; bidons: Paillasse; disque: Disque; clavier: Clavier };
  private torche: THREE.SpotLight; private appoint: THREE.PointLight; private ambiance: THREE.HemisphereLight; private rondes: THREE.PointLight[] = []; private temps = 0; private densite = 1.5; private lent = 0; private images = 0; private libre = true; private M: Modeles;
  calme = false; luminosite = 1; lampe = true; violette = false; private uv = 0; private vise = new THREE.Vector3(0, 0, -1); /** Noir complet pendant quelques instants. */ coupure = 0; /** Alarme : tout passe au rouge. */ alarme = false; jour = false; /** En gros plan, la lampe vise l'objet et baisse, pour ne pas l'éblouir. */ cible: THREE.Vector3 | null = null; private pres = 0;
  readonly papiers: Partial<Record<NomPapier, THREE.Object3D>> = {}; readonly oscar = new THREE.Group(); private tableauNoir: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>; readonly main: Main; /** Vitesse de marche, pour balancer la main. */ marche = 0; /** Où placer la page du téléphone à chaque image. */ surTelephone: ((p: Pose | null) => void) | null = null; private verrou: { h: string; de: string; t: string } = { h: "", de: "", t: "" }; private fondTel = new Image(); private lina!: Avatar; private regard = new THREE.Group(); readonly craie: Craie; readonly cour: ReturnType<typeof batirCour>; T!: Tirage; private photo = ""; readonly cle: THREE.Object3D; vueOscar = 0;
  constructor(cadre: HTMLCanvasElement, M: Modeles) {
    this.M = M; const r = this.rendu = new THREE.WebGLRenderer({ canvas: cadre, antialias: true, alpha: true, powerPreference: "high-performance" }); r.localClippingEnabled = true; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping;
    const s = this.scene; s.background = new THREE.Color(0x020304); s.fog = new THREE.FogExp2(0x040708, .062); const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); s.add(this.camera); this.main = new Main(M.main, s.environment); r.autoClear = false;
    this.lieu = batir(M); this.craie = new Craie(this.lieu.casiers); s.add(this.lieu.groupe, this.encre.groupe); this.ep = { cadenas: new Cadenas(), disj: new Tableau(), horloge: new Horloge(), bidons: new Paillasse(), disque: new Disque(), clavier: new Clavier() }; for (const e of Object.values(this.ep)) s.add(e.groupe);
    s.add(this.ambiance = new THREE.HemisphereLight(0x7f97a8, 0x1c2322, .2)); const t = this.torche = new THREE.SpotLight(0xe8f0ff, 40, 24, .52, 1, 1.35); t.castShadow = true; t.shadow.mapSize.set(1024, 1024); t.shadow.bias = -.0012; t.shadow.normalBias = .02; t.shadow.camera.near = .12; s.add(t, t.target); s.add(this.appoint = new THREE.PointLight(0xb9cbe6, .5, 3.4, 1.4)); for (let i = 0; i < 3; i++) { const p = new THREE.PointLight(0xffffff, 0, 9, 1.4); s.add(p); this.rondes.push(p); }
    /* Le tableau noir de la classe */
    this.tableauNoir = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 1.32) as THREE.BufferGeometry, new THREE.MeshStandardMaterial({ roughness: .75 })); this.tableauNoir.position.set(-8.5, 1.6, -3.93); this.tableauNoir.receiveShadow = true; s.add(this.tableauNoir);
    /* Les papiers à ramasser */
    const D = Math.PI / 2, feuille = (n: NomPapier, x: number, y: number, z: number, rx: number, ry: number, rz: number, fond = "page", l = .24, h = .33) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h, 4, 5), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .85, alphaTest: .5, emissive: 0xffffff, emissiveIntensity: .1 })), p = m.geometry.getAttribute("position"); for (let i = 0; i < p.count; i++) p.setZ(i, (Math.sin(p.getX(i) * 14 + x) * Math.cos(p.getY(i) * 11 + z) + 1) * .005); m.geometry.computeVertexNormals(); m.position.set(x, y, z); m.rotation.set(rx, ry, rz, "YXZ"); m.receiveShadow = true; m.userData.fond = fond; s.add(m); this.papiers[n] = m; return m; };
    const sur = (nom: string) => { const m = M.meubles.get(nom)!; return new THREE.Box3().setFromObject(m).max.y; }; // hauteur du dessus d'un meuble
    feuille("ligne", -11.55, sur("desk") + .006, -2.15, -D, 0, .3, "note", .3, .25); feuille("note1", 1.925, 1.52, 3.62, 0, -D, .06); feuille("note2", .55, .006, -8.3, -D, 0, .7); feuille("note3", .5, 1.62, -24.1, 0, 0, -.05); feuille("carnet", 4.35, 1.072, -26.62, -D, 0, .2, "carton", .34, .28); feuille("registre", 18.6, sur("desk") + .006, -26.02, -D, -D, .15, "feuille", .42, .35);
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.24, .86), new THREE.MeshStandardMaterial({ roughness: .6, emissive: 0xffffff, emissiveIntensity: .06 })); m.position.set(19.375, 1.75, -26.6); m.rotation.y = -D; s.add(m); this.papiers.photo = m; const c = new Chantier([]); c.bloc(19.39, 1.27, -26.6, .03, .96, 1.34, "bois2", { r: .01, solide: false }); s.add(c.finir()); }
    { this.cle = new THREE.Group(); const k = objet("cle"); k.rotation.set(D, 0, -D, "ZXY"); this.cle.add(k); const h = lueur(0xffd070, .5, .4); this.cle.add(h); this.cle.visible = false; s.add(this.cle); }
    /* Oscar, le squelette du labo */
    { const q = M.squelette, b = new THREE.Box3().setFromObject(q), k = 1.78 / (b.max.y - b.min.y); q.scale.multiplyScalar(k); q.position.y = -b.min.y * k; this.oscar.add(q); this.oscar.position.set(-8.4, 0, -28.8); s.add(this.oscar); }
    s.add((this.cour = batirCour(M)).groupe); this.taille();
  }
  async preparer(): Promise<void> { const a = await this.M.avatar("male-e"); this.ombre = new Ombre(a); this.scene.add(this.ombre.objet); this.lina = await this.M.avatar("female-e"); this.lina.objet.visible = false; this.scene.add(this.lina.objet); const oeil = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false }); for (const s of [-1, 1]) { const y = new THREE.Mesh(new THREE.CircleGeometry(.023, 20), oeil), h = lueur(0xdfe8ff, .16, .5); y.position.x = h.position.x = s * .073; h.position.z = .004; this.regard.add(y, h); } this.regard.visible = false; this.scene.add(this.regard); }
  installer(T: Tirage): void {
    this.T = T; for (const e of Object.values(this.ep)) e.installer(T); this.encre.installer(T); this.ecrireTableau(false); this.ecrirePapiers(); this.telephone(heure(T.horloge.maintenant, ":")); void this.photoClasse(T.message.rangs); for (const c of this.lieu.casiers) c.ouvert = c.but = 0; const q = placeCasier(CASIERS.indexOf(T.casier.numero)); this.cle.position.set(q.x + q.cote * .1, 1.05, q.z); this.cle.rotation.y = q.cote * Math.PI / 2; this.cle.visible = true; this.chaises(false); this.oscar.position.set(-8.4, 0, -28.8); this.vueOscar = 0;
  }
  private poserToile(m: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial | THREE.MeshBasicMaterial>, t: THREE.CanvasTexture): void { m.material.map?.dispose(); m.material.map = t; if ("emissiveMap" in m.material) m.material.emissiveMap = t; m.material.needsUpdate = true; }
  ecrireTableau(retard: boolean): void {
    const c0 = this.T.cadenas; this.poserToile(this.tableauNoir, toile(1530, 396, (c, L, H) => { c.drawImage(images.get("ardoise")!, 0, 0, L, H); c.fillStyle = "rgba(8,16,13,.62)"; c.fillRect(0, 0, L, H);
      c.fillStyle = retard ? "#d8574a" : "#e8ebdf"; if (retard) { c.font = `190px ${MAIN}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TU ES EN RETARD", L / 2, H / 2); return; } peindreCalcul(c, ["lune", "+", "lune", "+", "lune", "=", 3 * c0.lune], L * .33, H * .3, 100, MAIN); peindreCalcul(c, ["lune", "+", "etoile", "+", "etoile", "=", c0.lune + 2 * c0.etoile], L * .33, H * .7, 100, MAIN); c.fillStyle = "rgba(232,235,223,.7)"; c.font = `42px ${MAIN}`; c.textAlign = "center"; c.fillText("Un dessin = un chiffre.", L * .8, H * .32); c.fillText("Toujours le même.", L * .8, H * .45); c.fillText("La 3e ligne est", L * .8, H * .68); c.fillText("sur mon bureau.", L * .8, H * .81); }));
  }
  /** Au retour, toutes les chaises regardent la place de l'élève. */
  chaises(tournees: boolean): void { for (const q of this.lieu.chaises) { q.userData.p ??= q.position.clone(); const p = q.userData.p as THREE.Vector3; q.position.copy(p); q.rotation.y = 0; if (tournees) { q.rotation.y = Math.atan2(p.x + 7.2, p.z - 4.6) + Math.PI * 0; q.position.z += .12; } } }
  /** Les papiers du décor portent leur vrai texte, à la main ou à la machine. */
  private ecrirePapiers(): void {
    for (const [n, o] of Object.entries(this.papiers) as [NomPapier, THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>][]) {
      const fond = o.userData.fond as string | undefined; if (!fond) continue; const p = papier(n, this.T), main = p.genre === "manuscrit", { width: l, height: h } = o.geometry.parameters, d = document.createElement("div"); d.innerHTML = p.html;
      this.poserToile(o, toile(Math.round(l * 1300), Math.round(h * 1300), (c, L, H) => { c.drawImage(images.get(fond)!, 0, 0, L, H); c.fillStyle = "rgba(25,20,14,.88)"; const t = main ? 30 : 21; let y = H * .15; for (const q of d.querySelectorAll("p")) { const gros = q.className === "gros", s = gros ? t * 1.2 : t; c.font = `${s}px ${main ? MAIN : POLICE}`; if (q.querySelector("svg")) { peindreCalcul(c, ["etoile", "×", "oeil", "=", this.T.cadenas.etoile * this.T.cadenas.oeil], L / 2, y + 14, 56, MAIN); y += 74; continue; } let ligne = ""; const pose = () => { c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(ligne, L * .1, y); y += s * 1.18; ligne = ""; }; for (const m of (q.textContent ?? "").split(" ")) { if (c.measureText(`${ligne} ${m}`).width > L * .8) pose(); ligne += `${ligne ? " " : ""}${m}`; } pose(); y += s * .45; } }));
    }
  }
  telephone(h: string, message?: { de: string; t: string }): void { this.verrou = { h, de: message?.de ?? "", t: message?.t ?? "" }; if (message) this.main.notifier(); this.peindreVerrou(); }
  private peindreVerrou(): void {
    const { h, de, t } = this.verrou, f = "Rubik, sans-serif"; this.main.afficher((c, L, H) => {
      if (this.fondTel.naturalWidth) c.drawImage(this.fondTel, 0, 0, L, H); else { c.fillStyle = "#0a1418"; c.fillRect(0, 0, L, H); } const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(4,8,12,.72)"); g.addColorStop(.45, "rgba(4,8,12,.2)"); g.addColorStop(1, "rgba(4,8,12,.6)"); c.fillStyle = g; c.fillRect(0, 0, L, H);
      c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `500 100px ${f}`; c.fillText(h, L / 2, 150); c.font = `500 25px ${f}`; c.fillStyle = "#ff9c88"; c.fillText("Batterie 3 %", L / 2, 194);
      if (de) { c.fillStyle = "rgba(240,246,248,.94)"; c.beginPath(); c.roundRect(16, 236, L - 32, 112, 24); c.fill(); c.save(); c.beginPath(); c.arc(62, 292, 32, 0, 7); c.clip(); if (this.imageLina.naturalWidth) c.drawImage(this.imageLina, 30, 260, 64, 64); c.restore(); c.textAlign = "left"; c.fillStyle = "#101a20"; c.font = `700 27px ${f}`; c.fillText(de, 108, 280); c.font = `400 23px ${f}`; let s = t; while (c.measureText(s).width > L - 150) s = s.slice(0, -2); c.fillText(s === t ? t : `${s.trim()}…`, 108, 316); }
    });
  }
  private imageLina = new Image(); get portraitLina(): string { return this.imageLina.src; } get fondEcran(): string { return this.fondTel.src; }
  /** Le fond d'écran : l'élève et Lina dans le couloir, un jour de classe. À chaque étape, quelqu'un s'approche derrière eux. */
  photographier(eleve: Avatar | null, k: number): void {
    const c = this.camera, r = this.rendu, o = this.ombre, L = this.lieu, garde = { p: c.position.clone(), q: c.quaternion.clone(), f: c.fov, a: c.aspect, op: o.p.clone(), or: o.objet.rotation.y, ov: o.visible, ev: eleve?.objet.visible, ep: eleve?.objet.position.clone(), er: eleve?.objet.rotation.y, t: this.torche.intensity, i: this.ambiance.intensity, h: this.ambiance.color.getHex(), e: this.scene.environmentIntensity, x: r.toneMappingExposure, ap: this.appoint.position.clone(), ai: this.appoint.intensity, r: this.rondes.map((x) => x.intensity), fog: this.scene.fog, zones: L.zones.map((z) => z.g.visible), g: L.groupe.visible, sc: o.objet.scale.x };
    this.scene.fog = new THREE.FogExp2(0x2a3336, .05); this.torche.intensity = 0; this.ambiance.color.setHex(0xe8eef0); this.ambiance.intensity = 1.5; this.scene.environmentIntensity = .35; r.toneMappingExposure = 1.05; this.appoint.position.set(.3, 1.9, -8.2); this.appoint.intensity = 4; for (const x of this.rondes) x.intensity = 0; L.groupe.visible = true; L.zones.forEach((z, i) => { z.g.visible = Object.keys(PIECES)[i] === "couloir"; });
    const faire = (w: number, h: number) => this.cliche(w, h), l = this.lina.objet; l.visible = true; l.position.set(-.36, 0, -10); l.rotation.y = .22; this.lina.bouger(.01); if (eleve) { eleve.objet.visible = true; eleve.objet.position.set(.38, 0, -10.05); eleve.objet.rotation.y = -.2; eleve.bouger(.01); } for (const x of L.casiers) x.pivot.updateMatrixWorld();
    o.objet.scale.setScalar(1); o.poser(.12, -23 + 11.6 * k, 0); o.image(.001); c.position.set(0, 1.62, -7.1); c.lookAt(0, 1.22, -10); c.fov = 46; this.fondTel.onload = () => this.peindreVerrou(); this.fondTel.src = faire(390, 744);
    { // La photo de profil de Lina : à chaque étape un peu plus sombre, puis deux yeux blancs, puis ce n'est plus elle.
      const ombre = k > .8, noir = Math.max(0, 1 - k * 1.35), yeux = borne((k - .45) * 5, 0, 1); if (eleve) eleve.objet.visible = false; o.objet.visible = ombre; l.visible = !ombre; r.toneMappingExposure = ombre ? .5 : .1 + .95 * noir ** 1.3; const t = this.lina.os("head").getWorldPosition(new THREE.Vector3());
      if (ombre) { o.objet.scale.setScalar(.62); o.poser(t.x, t.z - .1, .2); o.sourit(true); o.image(.001); const q = o.tete(); c.position.set(q.x + .25, q.y + .02, q.z + 1.35); c.lookAt(q.x, q.y - .06, q.z); } else { c.position.set(t.x + .25, t.y + .16, t.z + 1.45); c.lookAt(t.x, t.y + .12, t.z); } c.fov = 24; this.regard.visible = yeux > 0 && !ombre; this.regard.position.set(t.x + .05, t.y + .15, t.z + .235); this.regard.rotation.y = .22; this.regard.scale.setScalar(.2 + .8 * yeux); this.imageLina.src = faire(128, 128); this.regard.visible = false; o.sourit(false);
    }
    l.visible = false; if (eleve) { eleve.objet.visible = garde.ev!; eleve.objet.position.copy(garde.ep!); eleve.objet.rotation.y = garde.er!; } o.objet.scale.setScalar(garde.sc); o.p.copy(garde.op); o.objet.rotation.y = garde.or; o.visible = o.objet.visible = garde.ov; this.scene.fog = garde.fog; this.torche.intensity = garde.t; this.ambiance.intensity = garde.i; this.ambiance.color.setHex(garde.h); this.scene.environmentIntensity = garde.e; r.toneMappingExposure = garde.x; this.appoint.position.copy(garde.ap); this.appoint.intensity = garde.ai; this.rondes.forEach((x, i) => (x.intensity = garde.r[i]!)); L.zones.forEach((z, i) => (z.g.visible = garde.zones[i]!)); L.groupe.visible = garde.g; c.position.copy(garde.p); c.quaternion.copy(garde.q); c.fov = garde.f; this.taille();
  }
  private cliche(w: number, h: number): string { const r = this.rendu, c = this.camera; r.setPixelRatio(1); r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); c.updateMatrixWorld(); r.clear(); r.render(this.scene, c); const t = document.createElement("canvas"); t.width = w; t.height = h; t.getContext("2d")!.drawImage(r.domElement, 0, 0); return t.toDataURL("image/jpeg", .82); }
  /** La photo que Lina envoie : l'élève de dos, à l'instant même, dans la pièce où il se trouve. Quelqu'un se tient à côté et regarde l'objectif. */
  photoDeDos(eleve: Avatar, p: THREE.Vector3, d: THREE.Vector3): string {
    const c = this.camera, o = this.ombre, a = eleve.objet, garde = { p: c.position.clone(), q: c.quaternion.clone(), f: c.fov, op: o.p.clone(), or: o.objet.rotation.y, ov: o.visible, sc: o.objet.scale.x, ev: a.visible, ep: a.position.clone(), er: a.rotation.y, i: this.appoint.intensity, ap: this.appoint.position.clone(), ad: this.appoint.distance, u: this.uv, t: this.torche.color.clone() }, S = this.lieu.solides, tete = v(p.x, 1.35, p.z), cap = Math.atan2(d.x, d.z);
    let mieux = 0, ou = v(0, 0, 0); for (const e of [0, .45, -.45, .9, -.9]) for (let l = 2.9; l > mieux + .2; l -= .2) { const q = v(p.x - Math.sin(cap + e) * l, 1.85, p.z - Math.cos(cap + e) * l); if (!cache(tete, q, S) && !cache(tete, v(p.x - Math.sin(cap + e) * (l + .25), 1.85, p.z - Math.cos(cap + e) * (l + .25)), S)) { mieux = l; ou = q; break; } } if (!mieux) ou = v(p.x - Math.sin(cap), 1.9, p.z - Math.cos(cap));
    a.visible = true; a.position.set(p.x, 0, p.z); a.rotation.y = cap; eleve.bouger(.01); const vers = v(p.x - ou.x, 0, p.z - ou.z).normalize(), cote = [1, -1].find((s) => !cache(tete, v(p.x - vers.z * s * 1.05 + vers.x * .5, 1.35, p.z + vers.x * s * 1.05 + vers.z * .5), S)) ?? 1; o.objet.scale.setScalar(1); o.poser(p.x - vers.z * cote * .8 + vers.x * .45, p.z + vers.x * cote * .8 + vers.z * .45); o.regarder(ou); o.image(.001);
    c.position.copy(ou); c.lookAt(p.x - vers.z * cote * .3, 1.32, p.z + vers.x * cote * .3); c.fov = 58; this.appoint.position.copy(ou); this.appoint.distance = 9; this.appoint.intensity = 9; this.torche.color.setRGB(.91, .94, 1); const image = this.cliche(480, 360);
    a.visible = garde.ev; a.position.copy(garde.ep); a.rotation.y = garde.er; o.objet.scale.setScalar(garde.sc); o.p.copy(garde.op); o.objet.rotation.y = garde.or; o.visible = o.objet.visible = garde.ov; this.appoint.intensity = garde.i; this.appoint.distance = garde.ad; this.appoint.position.copy(garde.ap); this.torche.color.copy(garde.t); c.position.copy(garde.p); c.quaternion.copy(garde.q); c.fov = garde.f; this.taille(); return image;
  }
  /** La photo de 1987 : trois rangées à compter, et une ombre de trop. Elle est vraiment prise, avec les personnages du jeu ; même image sur le mur et dans le téléphone. */
  private async photoClasse(rangs: readonly number[]): Promise<void> {
    const T = this.T, noms = ["female-e", "male-e", "female-f", "male-a", "female-b", "male-f"], n = rangs.reduce((x, y) => x + y, 0), gens = await Promise.all(Array.from({ length: n + 1 }, (_, i) => this.M.avatar(i === n ? "male-e" : noms[(i * 5 + (i >> 2)) % noms.length]!))); if (T !== this.T) return;
    let g = 7; const h = () => (g = (g * 16807) % 2147483647) / 2147483647, s = new THREE.Scene(), c = new THREE.PerspectiveCamera(20, 10 / 7, 1, 60), r = this.rendu, aJeter: THREE.Material[] = [], x0 = -.5; s.add(new THREE.HemisphereLight(0xffffff, 0x4a4640, 1.5)); const flash = new THREE.DirectionalLight(0xffffff, 2.2); flash.position.set(-2, 5, 12); s.add(flash);
    const fond = new THREE.MeshStandardMaterial({ map: texture("mur"), color: 0x9b978c, roughness: 1 }), bois = new THREE.MeshStandardMaterial({ map: texture("bois"), color: 0x77736a }); aJeter.push(fond, bois); const mur = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), fond); mur.position.set(0, 2.6, -3.4); s.add(mur); let i = 0;
    rangs.forEach((m, k) => { const y = (2 - k) * .86, z = (k - 2) * 1.05, banc = new THREE.Mesh(new THREE.BoxGeometry(7.4, .16, .8), bois); banc.position.set(x0, y - .09, z); s.add(banc); for (let j = 0; j < m; j++) { const a = gens[i++]!; a.faire("idle", 0); a.bouger(.05 + h() * 2); a.objet.position.set(x0 + 7.1 * ((j + .5) / m - .5), y + (h() - .5) * .08, z); a.objet.scale.set(h() > .5 ? .9 : .84, .88, .88); a.objet.rotation.y = (h() - .5) * .3; const t = .5 + h() * .75; a.objet.traverse((o) => { const q = o as THREE.Mesh; if (q.isMesh) { const w = (q.material as THREE.MeshStandardMaterial).clone(); w.color.multiplyScalar(t); q.material = w; aJeter.push(w); } }); s.add(a.objet); } });
    const o = new Ombre(gens[n]!); o.calme = true; o.poser(3.86, -2.7, -.12); o.objet.scale.setScalar(1.32); o.image(.001); s.add(o.objet); c.position.set(0, 2.05, 17.2); c.lookAt(0, 1.6, 0); const e = r.toneMappingExposure; r.toneMappingExposure = 1; r.setPixelRatio(1); r.setSize(1000, 700, false); r.clear(); r.render(s, c); r.toneMappingExposure = e;
    const t = toile(1000, 700, (q, L, H) => {
      q.drawImage(r.domElement, 0, 0, L, H); const d = q.getImageData(0, 0, L, H), p = d.data; for (let j = 0; j < p.length; j += 4) { const y = (p[j]! * .3 + p[j + 1]! * .59 + p[j + 2]! * .11) * .92 + (h() - .5) * 16; p[j] = y * 1.02 + 14; p[j + 1] = y * .95 + 9; p[j + 2] = y * .8 + 2; } q.putImageData(d, 0, 0);
      const v0 = q.createRadialGradient(L / 2, H / 2, H * .45, L / 2, H / 2, H * .9); v0.addColorStop(0, "rgba(30,20,8,0)"); v0.addColorStop(1, "rgba(30,20,8,.62)"); q.fillStyle = v0; q.fillRect(0, 0, L, H); q.drawImage(images.get("page")!, L * .32, H * .895, L * .3, H * .085); q.fillStyle = "#1b1914"; q.font = `${H * .048}px ${POLICE}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("3e B, 1987", L * .47, H * .94); q.strokeStyle = "#ded5ba"; q.lineWidth = 16; q.strokeRect(0, 0, L, H);
    });
    this.taille(); for (const m of aJeter) m.dispose(); this.photo = (t.image as HTMLCanvasElement).toDataURL("image/jpeg", .86); this.poserToile(this.papiers.photo as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>, t);
  }
  get imagePhoto(): string { return this.photo; }

  /* ── Portes, casiers, lampes ── */
  ouvrir(n: NomPorte, vite = 1.1): void { const p = this.lieu.portes[n]; p.but = 1; p.vite = vite; const i = this.lieu.solides.indexOf(p.b); if (i >= 0) this.lieu.solides.splice(i, 1); }
  fermer(n: NomPorte, vite = 6): void { const p = this.lieu.portes[n]; p.but = 0; p.vite = vite; if (!this.lieu.solides.includes(p.b)) this.lieu.solides.push(p.b); }
  aussitot(): void { for (const p of Object.values(this.lieu.portes)) p.ouverte = p.but; }
  ouverte(n: NomPorte): boolean { return this.lieu.portes[n].but > 0; }
  allumer(noms: readonly string[], oui: boolean, tout = false): void { for (const s of this.lieu.sources) if (noms.includes(s.nom)) { s.but = oui ? 1 : 0; if (tout) s.vie = s.but; } }
  /** Le casier que l'on regarde : 0 à 35, ou −1. */
  casierVise(p: THREE.Vector3, d: THREE.Vector3): number {
    const cote = d.x < 0 ? 1 : -1, x = cote > 0 ? -2 + CASIER.p : 2 - CASIER.p, t = (x - p.x) / d.x; if (!(t > 0) || t > 2.6) return -1; const z = p.z + d.z * t, y = p.y + d.y * t; if (y < .1 || y > 2.1) return -1; const i = Math.round(((cote > 0 ? CASIER.gauche : CASIER.droite) - z) / CASIER.pas); return i < 0 || i > 17 ? -1 : cote > 0 ? i : i + 18;
  }

  /* ── Gros plans ── */
  /** Où mettre la caméra pour que l'objet remplisse la partie libre de l'écran. */
  cadrer(e: Epreuve, libre: { g: number; h: number; d: number; b: number }): { p: THREE.Vector3; q: THREE.Quaternion; fov: number } {
    const W = innerWidth, H = innerHeight, fov = W < H ? 66 : 52, th = Math.tan(fov * Math.PI / 360), tl = th * W / H, fl = (libre.d - libre.g) / W, fh = (libre.b - libre.h) / H, d = Math.max(e.cadre.l * 1.06 / (2 * tl * fl), e.cadre.h * 1.06 / (2 * th * fh)), x = e.cadre.x - ((libre.g + libre.d) / W - 1) * d * tl, y = e.cadre.y + ((libre.h + libre.b) / H - 1) * d * th;
    if (e instanceof Cadenas) e.face = Math.atan2(x, d); e.groupe.updateMatrixWorld(true); return { p: new THREE.Vector3(x, y, d).applyMatrix4(e.groupe.matrixWorld), q: e.groupe.quaternion.clone(), fov };
  }
  private rayon = new THREE.Raycaster();
  viser(e: Epreuve, x: number, y: number): { o: THREE.Object3D | null; p: THREE.Vector3 } {
    this.rayon.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), this.camera); const i = this.rayon.intersectObjects(e.cibles, false)[0], q = new THREE.Plane().setFromNormalAndCoplanarPoint(v(0, 0, 1).applyQuaternion(e.groupe.quaternion), v(0, 0, e.plan).applyMatrix4(e.groupe.matrixWorld)), p = new THREE.Vector3(); this.rayon.ray.intersectPlane(q, p); return { o: i?.object ?? null, p: e.groupe.worldToLocal(p) };
  }

  taille(): void { this.rendu.setPixelRatio(Math.min(devicePixelRatio, this.densite)); this.rendu.setSize(innerWidth, innerHeight, false); this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); this.main.taille(innerWidth, innerHeight); }
  qualite(q: "auto" | "fine" | "legere"): void { this.libre = q === "auto"; this.densite = q === "fine" ? 2 : q === "legere" ? .8 : 1.5; const n = q === "legere" ? 512 : 1024, o = this.torche.shadow; if (o.mapSize.x !== n) { o.mapSize.set(n, n); o.map?.dispose(); o.map = null; } this.images = this.lent = 0; this.taille(); }
  /** Si l'appareil peine, on réduit la finesse de l'image, puis les ombres de la lampe. */
  private adapter(dt: number): void { if (document.hidden || !this.libre) return; this.images++; this.lent += dt; if (this.images < 90) return; const m = this.lent / this.images; this.images = this.lent = 0; if (m > .03 && this.densite > .8) { this.densite = this.densite > 1.2 ? 1 : .75; this.taille(); } else if (m > .036 && this.torche.shadow.mapSize.x > 512) { this.torche.shadow.mapSize.set(512, 512); this.torche.shadow.map?.dispose(); this.torche.shadow.map = null; } }
  /** Une lampe fatiguée : elle faiblit de temps en temps, jamais plus de deux fois par seconde. */
  private vacille(k: number, t: number, i: number): number { if (!k || this.calme) return 1; if (k === 3) return .45 + .55 * (.5 + .5 * Math.sin(t * 5 + i)); if (k === 2) return .8 + .2 * Math.sin(t * 6.3 + Math.sin(t * 2.7) * 2); const x = Math.sin(t * 1.1 + i * 2.3) + Math.sin(t * 2.63 + i); return x > 1.25 ? .18 : x < -1.6 ? .5 : 1; }
  private montrerPieces(): void { const c = this.camera.position, ici = ou(c.x, c.z); if (!ici) return; const vues = new Set<NomPiece>([ici]); let n = 0; while (n !== vues.size) { n = vues.size; for (const [a, b, p] of LIENS) if (vues.has(a) !== vues.has(b) && (!p || this.lieu.portes[p].ouverte > .01)) { vues.add(a); vues.add(b); } } const noms = Object.keys(PIECES) as NomPiece[]; this.lieu.zones.forEach((z, i) => { z.g.visible = vues.has(noms[i]!); }); this.oscar.visible = this.ep.bidons.groupe.visible = vues.has("labo"); this.ep.disque.groupe.visible = vues.has("cdi"); this.ep.disj.groupe.visible = vues.has("local"); this.ep.horloge.groupe.visible = this.ep.clavier.groupe.visible = vues.has("hall"); }

  image(dt: number): void {
    this.temps += dt; this.adapter(dt); const t = this.temps, c = this.camera, L = this.lieu; c.updateMatrixWorld(); const d = new THREE.Vector3(); c.getWorldDirection(d); this.coupure = Math.max(0, this.coupure - dt); const noir = this.coupure > 0 ? .02 : 1; const vers = this.cible ? this.cible.clone().sub(c.position).normalize() : d, ecart = this.cible ? this.cible.distanceTo(c.position) : 3; this.pres += ((this.cible ? 1 : 0) - this.pres) * Math.min(1, dt * 5); this.vise.lerp(vers, Math.min(1, dt * 11)).normalize(); if (dt > 1) this.vise.copy(vers);
    this.rendu.toneMappingExposure = 1.15 * this.luminosite * (this.jour ? .95 : 1); this.ambiance.intensity = this.jour ? .42 : .2 * noir; this.ambiance.color.setHex(this.jour ? 0xbfc8ff : 0x7f97a8); this.scene.environmentIntensity = this.jour ? .16 : .035 * noir;
    this.uv += ((this.violette ? 1 : 0) - this.uv) * Math.min(1, dt * 9); const q = this.torche, dr = v(1, 0, 0).applyQuaternion(c.quaternion), bas = v(0, 1, 0).applyQuaternion(c.quaternion); q.position.copy(c.position).addScaledVector(dr, .2).addScaledVector(bas, -.16); q.target.position.copy(q.position).addScaledVector(this.vise, 6).addScaledVector(dr, -.25); q.color.setRGB(.91 - .5 * this.uv, .94 - .72 * this.uv, 1); q.angle = .56 - .06 * this.uv + .14 * this.pres; q.intensity = (this.lampe ? 1 : 0) * noir * (44 - 8 * this.uv) * (1 - this.pres * (1 - borne(.085 * ecart ** 1.35, .05, .5))) * (this.jour ? 0 : 1);
    this.appoint.position.copy(c.position).addScaledVector(d, .5); this.appoint.intensity = .55 * noir * (this.jour ? 0 : 1); this.encre.image(q.position, this.vise, this.uv * noir * (this.lampe ? 1 : 0));
    this.montrerPieces(); const tri: { i: number; k: number; d: number }[] = []; L.sources.forEach((s, i) => { s.vie += (s.but - s.vie) * Math.min(1, dt * 3.5); const k = s.vie * this.vacille(s.tremble, t, i) * noir; s.halo.material.opacity = .42 * k; s.halo.visible = k > .02; if (s.tube) s.tube.material.color.setHex(s.c).multiplyScalar(.09 + .91 * k); if (k > .02) tri.push({ i, k, d: s.p.distanceTo(c.position) - (s.nom.startsWith("f") ? 2 : 0) }); }); tri.sort((a, b) => a.d - b.d);
    this.rondes.forEach((r, n) => { const x = tri[n]; if (!x || this.jour) { r.intensity = 0; return; } const s = L.sources[x.i]!, e = borne(((tri[3]?.d ?? 99) - x.d) / 2, 0, 1); r.position.copy(s.p); r.color.setHex(this.alarme ? 0xff3b2a : s.c); r.distance = s.portee; r.intensity = s.force * x.k * e; });
    L.tele.material.color.setHex(0x9fb8c8).multiplyScalar(this.calme ? .7 : .45 + .5 * Math.abs(Math.sin(t * 2.9) * Math.sin(t * 1.3)));
    for (const p of Object.values(L.portes)) { p.ouverte = p.but > p.ouverte ? Math.min(p.but, p.ouverte + dt * p.vite) : Math.max(p.but, p.ouverte - dt * p.vite); for (const b of p.battants) b.pivot.rotation.y = b.sens * doux(p.ouverte) * 1.62; }
    this.craie.image(dt); for (const k of L.casiers) if (k.ouvert !== k.but) { k.ouvert += borne(k.but - k.ouvert, -dt * 5, dt * 4); k.pivot.children.forEach(() => {}); k.pivot.rotation.y = (k.pivot.position.x < 0 ? 1 : -1) * Math.PI / 2 - doux(k.ouvert) * 1.9; }
    { const tete = this.M.squelette.getObjectByName("head"); if (tete && this.oscar.visible) { const o = this.oscar.position, a = Math.atan2(c.position.x - o.x, c.position.z - o.z); this.oscar.rotation.y = a - borne(this.vueOscar, 0, 0); } }
    for (const e of Object.values(this.ep)) e.image(dt); this.ombre?.image(dt); const pose = this.main.image(dt, this.marche, noir); this.rendu.clear(); this.rendu.render(this.scene, c); if (this.main.visible || this.main.k > 0) { this.rendu.clearDepth(); this.rendu.render(this.main.scene, this.main.camera); } this.surTelephone?.(pose);
  }
  avatarPour(nom: string): Promise<Avatar> { return this.M.avatar(nom); }
}
export { PORTES };

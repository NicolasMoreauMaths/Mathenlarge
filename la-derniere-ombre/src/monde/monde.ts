import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { CARREAU, fr } from "../maths.ts";
import type { Figure } from "../maths.ts";
import { DEMI, ECRAN, GRILLE_X, PORTE, ROUE, SORTIE, VITRE, Z, boite } from "../plan.ts";
import type { Boite } from "../plan.ts";
import { batir } from "./lieu.ts";
import type { Lieu } from "./lieu.ts";
import type { Avatar, Modeles } from "./modeles.ts";
import { Labo } from "./labo.ts";
import { BLANC, RAS, contour, decalage, decalageInverse, sommet, sommets } from "./ombres.ts";
import type { Sommets } from "./ombres.ts";
import { Chantier, POLICE, borne, doux, etiquette, invisible, jeter, lueur, peindre, plastique, tendre, toile, trait, v } from "./outils.ts";

export class Monde {
  readonly rendu: THREE.WebGLRenderer; readonly scene = new THREE.Scene(); readonly camera = new THREE.PerspectiveCamera(58, 1, .08, 70); readonly lieu: Lieu;
  readonly torche: THREE.SpotLight; readonly projecteur: THREE.SpotLight; private appoint: THREE.PointLight; private ambiance: THREE.HemisphereLight; private rondes: THREE.PointLight[] = [];
  douce = false; calme = false; private temps = 0; private densite = 1.5; private lent = 0; private images = 0; private modeles: Modeles;
  /** 0 : tout est allumé dans le décor ; 1 : on ne voit plus que la lampe de l'énigme. */
  obscurite = 0; private obs = 0;

  // Énigme 1
  readonly lapin: THREE.Group; private lapinForme: THREE.Object3D; private lapinS!: Sommets; readonly lapinBoite: Boite; private lampe1: THREE.Group; readonly lampeBoite: Boite; private battants: THREE.Mesh[] = []; readonly porteBoite: Boite; private contour: THREE.Mesh; private contourM: THREE.ShaderMaterial; private cible: THREE.WebGLRenderTarget; private ouverture = 0; ouvrir1 = false; f1!: Figure;
  // Énigme 2 : le labo photo
  readonly labo: Labo;
  // Énigme 3
  readonly chat = new THREE.Group(); private chatForme: THREE.Object3D; private chatS!: Sommets; private mixeur: THREE.AnimationMixer; private marche: THREE.AnimationAction; private lampe2: THREE.Group; private grille: THREE.Group; private roue: THREE.Group; private compteur: THREE.Mesh; private compteurT = ""; private ecran: THREE.Mesh; private ecranC: CanvasRenderingContext2D; f2!: Figure; yeux: THREE.Group;
  // Fin
  private porteS: THREE.Object3D; readonly sortieBoite: Boite; ouvrirS = 0; private dehors: THREE.Mesh; private passante: THREE.Mesh | null = null; private tPassante = -1; troisieme: Avatar | null = null;
  /** Mesures écrites dans le décor : mètre ruban, lettres, rayons. */
  readonly traces = new THREE.Group(); private nomme = new Map<string, THREE.Object3D>();

  constructor(cadre: HTMLCanvasElement, M: Modeles) {
    this.modeles = M; const r = this.rendu = new THREE.WebGLRenderer({ canvas: cadre, antialias: true, powerPreference: "high-performance" }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.25;
    const s = this.scene; s.background = new THREE.Color(0x0b0a1c); s.fog = new THREE.FogExp2(0x0f0d26, .03); const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); s.add(this.traces);
    this.lieu = batir(M); s.add(this.lieu.groupe);

    /* Lumières : une torche, une lampe d'énigme, un appoint sur l'avatar, et trois lampes qui suivent l'élève */
    s.add(this.ambiance = new THREE.HemisphereLight(0x8d97ff, 0x3a2a66, .6));
    const spot = (c: number, angle: number, carte: number) => { const l = new THREE.SpotLight(c, 0, 0, angle, .45, 1.2); l.castShadow = true; l.shadow.mapSize.set(carte, carte); l.shadow.camera.near = .12; l.shadow.camera.far = 24; l.shadow.bias = -.0008; l.shadow.normalBias = .012; s.add(l, l.target); return l; };
    this.torche = spot(0xfff1d0, .56, 1024); this.torche.distance = 17; this.projecteur = spot(0xffe6ae, .62, 2048); this.projecteur.decay = .35; this.projecteur.shadow.radius = 2; this.projecteur.penumbra = .25; this.projecteur.shadow.camera.near = .06;
    s.add(this.appoint = new THREE.PointLight(0xffe9d2, 2.6, 5, 1.4)); for (let i = 0; i < 3; i++) { const p = new THREE.PointLight(0xffffff, 0, 9, 1.3); s.add(p); this.rondes.push(p); }

    /* ── Énigme 1 : la lampe, le lapin, la grande porte ── */
    this.lampe1 = this.fabriquerLampe(); this.lapin = new THREE.Group(); this.lapinForme = M.lapin; this.lapin.add(this.lapinForme); s.add(this.lapin); this.lapinBoite = boite(0, 0, 0, .7, .8, .5); this.lampeBoite = boite(0, 0, 0, .5, .35, .5); this.porteBoite = boite(0, 0, Z.porte - .2, PORTE.demi * 2, PORTE.haut, .4); this.lieu.solides.push(this.lapinBoite, this.lampeBoite, this.porteBoite);
    const drap = new THREE.MeshStandardMaterial({ color: 0xf6ecd6, roughness: .85 }); for (const c of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(PORTE.demi, PORTE.haut, .3), drap); b.position.set(c * PORTE.demi / 2, PORTE.haut / 2, Z.porte - .15); b.receiveShadow = true; s.add(b); this.battants.push(b); }
    const ecranNoir = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), invisible); ecranNoir.position.set(0, 2, Z.porte - .42); ecranNoir.castShadow = true; this.battants[0]!.userData.cache = ecranNoir; s.add(ecranNoir);
    this.cible = new THREE.WebGLRenderTarget(1024, 912);
    this.contourM = contour(this.cible.texture, 1.12);
    this.contour = new THREE.Mesh(new THREE.PlaneGeometry(PORTE.demi * 2, PORTE.haut), this.contourM); this.contour.position.set(0, PORTE.haut / 2, Z.porte + .012); s.add(this.contour);

    this.labo = new Labo(M, this.lieu.solides); s.add(this.labo.groupe);

    /* ── Énigme 3 : la créature, la vitre, la grille, l'écran ── */
    this.lampe2 = this.fabriquerLampe(); this.chatForme = M.chat; this.chat.add(this.chatForme); s.add(this.chat); this.mixeur = new THREE.AnimationMixer(this.chatForme); this.marche = this.mixeur.clipAction(M.chatGestes.find((g) => g.name === "walk")!);
    const vitre = new THREE.PlaneGeometry(VITRE.x1 - VITRE.x0, VITRE.haut), n = vitre.getAttribute("normal"); for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0, -1); // éclairée par derrière, vue de devant : du verre dépoli
    const verre = new THREE.Mesh(vitre, new THREE.MeshLambertMaterial({ color: 0xe9f4ff, emissive: 0x16223a, emissiveIntensity: .55 })); verre.position.set((VITRE.x0 + VITRE.x1) / 2, VITRE.haut / 2, Z.vitre - .02); verre.receiveShadow = true; s.add(verre);
    const barrage = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), invisible); barrage.position.set(0, 2.5, Z.vitre + .03); barrage.castShadow = true; s.add(barrage);
    { const c = new Chantier([]); for (let i = 0; i < 7; i++) c.bloc(GRILLE_X.x0 + .13 + i * .28, 0, 0, .07, GRILLE_X.haut, .07, "gris", { r: .02 }); for (const y of [0, .8, 1.6, 2.4]) c.bloc((GRILLE_X.x0 + GRILLE_X.x1) / 2, y, 0, GRILLE_X.x1 - GRILLE_X.x0, .09, .1, y ? "gris" : "rouge", { r: .02 }); this.grille = c.finir(); this.grille.position.z = Z.vitre - .15; s.add(this.grille); }
    this.roue = new THREE.Group(); { const t = new THREE.Mesh(peindre(new THREE.TorusGeometry(.34, .055, 10, 28), "rouge"), plastique); this.roue.add(t); const c = new Chantier([]); for (let i = 0; i < 3; i++) c.geo(peindre(new THREE.BoxGeometry(.64, .06, .05).rotateZ(i * Math.PI / 3), "creme")); this.roue.add(c.finir()); this.roue.position.set(ROUE.x, 1.38, ROUE.z + .1); this.roue.rotation.x = -.5; s.add(this.roue); }
    this.compteur = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .46), new THREE.MeshBasicMaterial({ toneMapped: false })); this.compteur.position.set((GRILLE_X.x0 + GRILLE_X.x1) / 2, GRILLE_X.haut + .58, Z.vitre + .03); s.add(this.compteur);
    const e = document.createElement("canvas"); e.width = 1024; e.height = 700; this.ecranC = e.getContext("2d")!; const te = new THREE.CanvasTexture(e); te.colorSpace = THREE.SRGBColorSpace; te.anisotropy = 4; this.ecran = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .752), new THREE.MeshBasicMaterial({ map: te, toneMapped: false })); this.ecran.rotation.y = Math.PI / 2; this.ecran.position.set(ECRAN.x - .03, ECRAN.y + .1, ECRAN.z); s.add(this.ecran); const he = lueur(0x59d8ff, 2.2, .22); he.position.set(ECRAN.x + .2, ECRAN.y + .1, ECRAN.z); s.add(he);
    this.yeux = new THREE.Group(); for (const c of [-1, 1]) { const o = new THREE.Mesh(new THREE.CircleGeometry(.032, 16), new THREE.MeshBasicMaterial({ color: 0xffd23d, fog: false, toneMapped: false })), h = lueur(0xffb52a, .26, .6); o.position.x = h.position.x = c * .075; this.yeux.add(o, h); } this.yeux.visible = false; s.add(this.yeux);

    /* ── La sortie ── */
    { const c = new Chantier([]); c.bloc(0, 0, 0, .18, SORTIE.haut, SORTIE.demi * 2, "vert", { r: .04 }); c.bloc(-.08, 1.05, -.8, .1, .5, .12, "jaune", { r: .03 }); for (const y of [.5, 1.9]) c.bloc(-.06, y, 0, .1, .1, SORTIE.demi * 1.9, "blanc", { r: .03 }); this.porteS = c.finir(); this.porteS.position.set(SORTIE.x + .16, 0, SORTIE.z); s.add(this.porteS); this.sortieBoite = boite(SORTIE.x + .2, 0, SORTIE.z, .4, SORTIE.haut, SORTIE.demi * 2); this.lieu.solides.push(this.sortieBoite); }
    this.dehors = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map: toile(64, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#3a4f9e"); g.addColorStop(.62, "#ffc98a"); g.addColorStop(1, "#fff3d8"); c.fillStyle = g; c.fillRect(0, 0, 64, 256); }), fog: false })); this.dehors.rotation.y = -Math.PI / 2; this.dehors.position.set(SORTIE.x + 2.6, 2.4, SORTIE.z); this.dehors.visible = false; s.add(this.dehors);
    this.taille();
  }
  private fabriquerLampe(): THREE.Group {
    const c = new Chantier([]); c.bloc(0, 0, .26, .42, .1, .34, "fonce", { r: .03, ombre: false }); c.bloc(0, .1, .3, .3, .2, .2, "jaune", { r: .05, ombre: false }); c.geo(peindre(new THREE.CylinderGeometry(.13, .1, .1, 18).rotateX(Math.PI / 2).translate(0, .17, .17), "rouge"), "plat"); const g = c.finir();
    const b = new THREE.Mesh(new THREE.CircleGeometry(.1, 20), new THREE.MeshBasicMaterial({ color: 0x5b532f, toneMapped: false })); b.rotation.y = Math.PI; b.position.set(0, .17, .115); b.name = "ampoule"; const h = lueur(0xffdf8a, 1.5, .8); h.position.set(0, .15, .05); h.name = "halo"; h.visible = false; g.add(b, h); this.scene.add(g); return g;
  }
  private allumee(l: THREE.Group, oui: boolean): void { (l.getObjectByName("ampoule") as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material.color.setHex(oui ? 0xfff2c0 : 0x5b532f); l.getObjectByName("halo")!.visible = oui; }

  /* ── Énigme 1 ── */
  get zLampe(): number { return Z.porte + this.f1.AB; }
  installerLapin(f: Figure): void {
    this.f1 = f; this.lapin.position.set(0, 0, 0); const o = this.lapinForme; o.scale.setScalar(1); o.scale.setScalar(f.MN / sommet(sommets(o))); this.lapinS = sommets(o); // agrandi pour mesurer exactement MN, oreilles comprises
    const z = this.zLampe; this.lampe1.position.set(0, 0, z); Object.assign(this.lampeBoite, boite(0, 0, z + .28, .5, .35, .45)); this.ouvrir1 = false; this.ouverture = 0; this.porteBoite.y0 = 0; this.contour.visible = true; this.contourM.uniforms.c!.value.setHex(0x00b4ff); this.contourM.uniforms.k!.value = 1;
    // La silhouette attendue : exactement l'ombre du lapin, vue depuis la lampe, quand il est bien placé
    this.placerLapin(f.AM); const sc = new THREE.Scene(), k = this.lapin.clone(true); k.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.material = BLANC; }); sc.add(k); const cam = new THREE.PerspectiveCamera(), n = .1, q = n / f.AB; cam.position.set(0, RAS, z); cam.updateMatrixWorld(true); cam.projectionMatrix.makePerspective(-PORTE.demi * q, PORTE.demi * q, (PORTE.haut - RAS) * q, -RAS * q, n, 20); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const tm = this.rendu.toneMapping; this.rendu.toneMapping = THREE.NoToneMapping; this.rendu.setRenderTarget(this.cible); this.rendu.setClearColor(0, 1); this.rendu.clear(); this.rendu.render(sc, cam); this.rendu.setRenderTarget(null); this.rendu.toneMapping = tm;
  }
  /** Pose le lapin à la distance AM de la lampe. */
  placerLapin(am: number): void { const z = this.zLampe - am - decalage(this.lapinS, this.f1.MN, am, this.f1.AB); this.lapin.position.set(0, 0, z); const b = new THREE.Box3().setFromObject(this.lapin); Object.assign(this.lapinBoite, { x0: b.min.x, x1: b.max.x, y0: 0, y1: b.max.y, z0: b.min.z, z1: b.max.z }); }
  /** Hauteur réelle de l'ombre dans le décor, sommet par sommet : sert à vérifier que l'image dit la même chose que le calcul. */
  mesurerOmbre(e: "lapin" | "grille"): number { const l = e === "lapin", o = l ? this.lapin : this.chat, zl = l ? this.zLampe : Z.vitre - this.f2.AB, s = sommets(o), D = l ? this.f1.AB : this.f2.AB; let m = 0; for (let i = 0; i < s.length; i += 2) m = Math.max(m, RAS + (s[i]! - RAS) * D / Math.abs(s[i + 1]! - zl)); return m; }
  allumer1(force: number): void { this.eclairer(v(0, RAS, this.zLampe), v(0, 1.5, Z.porte), .5, force); this.allumee(this.lampe1, force > .05); }
  silhouette(couleur: number, k: number): void { this.contourM.uniforms.c!.value.setHex(couleur); this.contourM.uniforms.k!.value = k; }

  /* ── Énigme 2 : le labo photo ── */
  installerLabo(f: Figure): void { this.labo.installer(f, this.rendu); }
  /** Les lampes du labo éclairent Oscar ; la lumière qui passe par le trou fait l'image. */
  allumerLabo(force: number): void { const z = this.labo.zTrou + this.labo.ab; this.eclairer(v(-1.7, 2.9, z - 2.3), v(0, 1.85, z), .5, force * .8); this.labo.force = force; }
  rayonsLabo(c: number): void { const { A, B, C, M, N } = this.labo.points, g = new THREE.Group(); g.add(trait(C, N, c, .022, true), trait(B, M, c, .016, true), trait(B, C, 0xff6b6b, .035, true), trait(M, N, 0x5dffa0, .035, true)); this.tracer("rayons", g); void A; }

  /** Des tirages en noir et blanc, pincés sur les deux fils du labo. */
  accrocher(photos: HTMLCanvasElement[]): void {
    const g = new THREE.PlaneGeometry(.52, .68).translate(0, -.34, 0), place = (i: number, x: number, z: number, cap: number) => { const p = photos[i]!, t = toile(208, 272, (c, l, h) => { c.fillStyle = "#f3efe4"; c.fillRect(0, 0, l, h); c.filter = "grayscale(1) contrast(1.15)"; c.drawImage(p, 14, 14, l - 28, h - 52); c.filter = "none"; c.fillStyle = "rgba(120,80,40,.14)"; c.fillRect(14, 14, l - 28, h - 52); }), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: .55, side: THREE.DoubleSide })); m.position.set(x, 2.6, z); m.rotation.set(0, cap, 0); m.rotateZ(((i * 7) % 5 - 2) * .025); this.labo.groupe.add(m); };
    [0, 4, 1, 2].forEach((i, k) => place(i, 5.69, -47.5 - k * 1.1, -Math.PI / 2)); [3, 0, 4, 1, 5].forEach((i, k) => place(i, -5.69, -48.6 - k * 1.15, Math.PI / 2));
  }

  /* ── Énigme 3 ── */
  installerChat(f: Figure): void {
    this.f2 = f; const c = this.chatForme; this.marche.stop(); this.chat.position.set(0, 0, 0); this.chat.rotation.set(0, 0, 0); c.scale.setScalar(1); c.position.set(0, 0, 0); c.rotation.y = Math.PI; c.scale.setScalar(f.MN / sommet(sommets(c))); this.chatS = sommets(c);
    const z = Z.vitre - f.AB; this.lampe2.rotation.y = Math.PI; this.lampe2.position.set(VITRE.lampe, 0, z); this.chat.position.set(VITRE.lampe, 0, z + f.AM - decalageInverse(this.chatS, f.MN, f.AM, f.AB)); this.chat.visible = true; this.yeux.visible = false; this.dessinerEcran(f);
  }
  allumer2(force: number): void { this.eclairer(v(VITRE.lampe, RAS, Z.vitre - this.f2.AB), v(VITRE.lampe, 1.45, Z.vitre), .52, force); this.allumee(this.lampe2, force > .05); }
  /** La créature se balance de gauche à droite : son ombre bouge, mais sa hauteur ne change pas. */
  balancer(): void { this.chat.position.x = VITRE.lampe + (this.calme ? 0 : Math.sin(this.temps * .9) * .035); }
  leverGrille(h: number): void {
    this.grille.position.y = h; this.roue.children.forEach((c) => (c.rotation.z = -h * 7)); const t = `${fr(h, 2)} m`; if (t === this.compteurT) return; this.compteurT = t; const m = this.compteur.material as THREE.MeshBasicMaterial; m.map?.dispose(); m.map = toile(384, 118, (c, l, H) => { c.fillStyle = "#171a2b"; c.fillRect(0, 0, l, H); c.strokeStyle = "#ffc928"; c.lineWidth = 8; c.strokeRect(6, 6, l - 12, H - 12); c.fillStyle = "#ffc928"; c.font = `72px ${POLICE}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, l / 2, H / 2 + 5); }); m.needsUpdate = true;
  }
  private dessinerEcran(f: Figure): void {
    const c = this.ecranC, u = 54, n = 16, x0 = 80, y0 = 170, lignes = 6, X = (d: number) => x0 + d / CARREAU * u, Y = y0 + 3 * u; c.fillStyle = "#06131c"; c.fillRect(0, 0, 1024, 700);
    c.strokeStyle = "rgba(110,220,255,.42)"; c.lineWidth = 2; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(x0 + i * u, y0); c.lineTo(x0 + i * u, y0 + lignes * u); c.stroke(); } for (let j = 0; j <= lignes; j++) { c.beginPath(); c.moveTo(x0, y0 + j * u); c.lineTo(x0 + n * u, y0 + j * u); c.stroke(); }
    c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = "#8fe9ff"; c.font = `44px ${POLICE}`; c.fillText("RÉSERVE, vue de dessus", x0, 62); c.font = `34px ${POLICE}`; c.fillStyle = "#ffc928"; c.fillText("1 carreau = 0,5 m", x0, 118);
    c.strokeStyle = "#e9f4ff"; c.lineWidth = 12; c.beginPath(); c.moveTo(X(f.AB), y0 - 6); c.lineTo(X(f.AB), y0 + lignes * u + 6); c.stroke(); c.setLineDash([10, 9]); c.lineWidth = 4; c.strokeStyle = "#ffc928"; c.beginPath(); c.moveTo(X(0), Y); c.lineTo(X(f.AB), Y); c.stroke(); c.setLineDash([]);
    const rond = (x: number, r: number, k: string) => { c.fillStyle = k; c.beginPath(); c.arc(x, Y, r, 0, 7); c.fill(); }; rond(X(0), 17, "#ffc928"); rond(X(f.AM), 34, "rgba(255,70,70,.28)"); rond(X(f.AM), 15, "#ff4d4d");
    c.font = `34px ${POLICE}`; c.textAlign = "left"; c.fillStyle = "#ffc928"; c.fillText("lampe", X(0) - 26, Y + 62); c.fillStyle = "#ff8080"; c.fillText("???", X(f.AM) - 22, Y - 58); c.fillStyle = "#e9f4ff"; c.textAlign = "center"; c.fillText("vitre", X(f.AB), y0 + lignes * u + 36); c.textAlign = "left"; c.fillStyle = "#6bff93"; c.fillText("Badge de sortie repéré : sur ???", x0, 642);
    ((this.ecran.material as THREE.MeshBasicMaterial).map as THREE.CanvasTexture).needsUpdate = true;
  }
  marcheChat(oui: boolean): void { if (oui) this.marche.play(); else this.marche.stop(); }
  /** Le chat, sorti de la réserve, avec le badge du gardien autour du cou. */
  badge(): void { if (this.chat.getObjectByName("badge")) return; const c = new Chantier([]); c.bloc(0, -.11, 0, .16, .2, .03, "vert", { r: .02 }); c.bloc(0, -.05, .012, .1, .05, .02, "blanc", { r: 0 }); const b = c.finir(); b.name = "badge"; const k = this.f2.MN; b.scale.setScalar(k * 1.1); b.position.set(0, k * .36, -k * .72); b.rotation.y = Math.PI; this.chat.add(b); }

  /* ── Sorties et ombres ── */
  soleil(force: number): void { this.eclairer(v(SORTIE.x + 6, .06, SORTIE.z), v(-DEMI.salle, 1.7, SORTIE.z - .6), .34, force); this.dehors.visible = this.ouvrirS > .02; }
  /** Une lumière douce sur le chat quand il sort. */
  lumiereDouce(p: THREE.Vector3, vers: THREE.Vector3): void { this.eclairer(p, vers, .6, .55); }
  private eclairer(p: THREE.Vector3, vers: THREE.Vector3, angle: number, force: number): void { const l = this.projecteur; l.position.copy(p); l.target.position.copy(vers); l.angle = angle; l.intensity = force * 9; l.shadow.autoUpdate = force > .001; }
  /** Une silhouette traverse le hall, au loin. Rien ne surgit : elle passe. */
  async preparerOmbres(): Promise<void> {
    const a = await this.modeles.avatar("male-e"); a.faire("walk", 0); a.bouger(.22); a.objet.scale.set(.9, 1.5, .9); a.objet.rotation.y = -Math.PI / 2; a.objet.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.material = BLANC; }); const sc = new THREE.Scene(); sc.add(a.objet); const c = new THREE.OrthographicCamera(-1.1, 1.1, 2.75, 0, .1, 10), t = new THREE.WebGLRenderTarget(256, 320); c.position.set(0, 0, 5); this.rendu.setRenderTarget(t); this.rendu.setClearColor(0, 1); this.rendu.clear(); this.rendu.render(sc, c); this.rendu.setRenderTarget(null);
    this.passante = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.75), new THREE.MeshBasicMaterial({ color: 0x040309, alphaMap: t.texture, transparent: true, opacity: .95, fog: false })); this.passante.position.set(3.4, 1.375, Z.hall - 2.2); this.passante.visible = false; this.scene.add(this.passante);
    const o = this.troisieme = await this.modeles.avatar("male-e"); o.objet.scale.set(.95, 1.32, .95); o.objet.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.material = invisible; m.receiveShadow = false; } }); o.objet.visible = false; this.scene.add(o.objet);
  }
  passage(): void { if (this.tPassante < 0) this.tPassante = 0; }
  oublierPassage(): void { this.tPassante = -1; if (this.passante) this.passante.visible = false; }

  /* ── Mesures écrites dans le décor ── */
  tracer(nom: string, o: THREE.Object3D): void { this.effacer(nom); o.name = nom; this.nomme.set(nom, o); this.traces.add(o); }
  effacer(...noms: string[]): void { for (const n of noms.length ? noms : [...this.nomme.keys()]) { const o = this.nomme.get(n); if (o) { jeter(o); this.nomme.delete(n); } } }
  /** Un mètre ruban de a à b, avec sa longueur. */
  metre(nom: string, a: THREE.Vector3, b: THREE.Vector3, texte: string, decale: THREE.Vector3, couleur = 0xffd21f, k = 1): void { const g = new THREE.Group(), m = trait(a, a.clone().lerp(b, Math.max(.001, k)), couleur, .045); g.add(m); if (texte) { const t = etiquette(texte, { fond: "#ffd21f", encre: "#1b1d33", taille: .4 }); t.position.copy(a).add(b).multiplyScalar(.5).add(decale); g.add(t); } this.tracer(nom, g); }
  lettre(nom: string, p: THREE.Vector3): void { const t = etiquette(nom, { taille: .42 }); t.position.copy(p); this.tracer("l" + nom, t); }
  /** Le trajet de la lumière, une fois la lampe allumée. */
  rayons(am: number, haut: number, c: number): void { const a = v(0, RAS, this.zLampe), g = new THREE.Group(); g.add(trait(a, v(0, haut, Z.porte + .03), c, .025, true), trait(v(0, 0, this.zLampe - am), v(0, this.f1.MN, this.zLampe - am), 0xffffff, .03, true), trait(v(0, 0, Z.porte + .03), v(0, haut, Z.porte + .03), c, .035, true)); this.tracer("rayons", g); }
  allonger(o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3): void { tendre(o, a, b); }

  /* ── Chaque image ── */
  taille(): void { const l = innerWidth, h = innerHeight; this.rendu.setPixelRatio(Math.min(devicePixelRatio, this.densite)); this.rendu.setSize(l, h, false); this.camera.aspect = l / h; this.camera.updateProjectionMatrix(); }
  /** Finesse de l'image choisie dans les réglages. */
  qualite(q: "auto" | "fine" | "legere"): void { this.libre = q === "auto"; this.densite = q === "fine" ? 2 : q === "legere" ? .8 : 1.5; const n = q === "legere" ? 512 : 1024, o = this.torche.shadow; if (o.mapSize.x !== n) { o.mapSize.set(n, n); o.map?.dispose(); o.map = null; } this.images = this.lent = 0; this.taille(); }
  private libre = true;
  /** Si l'appareil peine, on réduit la finesse de l'image, puis les ombres de la torche. */
  private adapter(dt: number): void { if (document.hidden || !this.libre) return; this.images++; this.lent += dt; if (this.images < 90) return; const m = this.lent / this.images; this.images = this.lent = 0; if (m > .03 && this.densite > .8) { this.densite = this.densite > 1.2 ? 1 : .75; this.taille(); } else if (m > .036 && this.torche.shadow.mapSize.x > 512) { this.torche.shadow.mapSize.set(512, 512); this.torche.shadow.map?.dispose(); this.torche.shadow.map = null; } }
  image(dt: number, p: THREE.Vector3, regard: THREE.Vector3, torche: boolean): void {
    this.temps += dt; this.adapter(dt); const t = this.temps, L = this.lieu, k = this.obs += (this.obscurite - this.obs) * Math.min(1, dt * 4), jour = this.douce ? 2.1 : 1;
    this.ambiance.intensity = .62 * jour * (1 - .72 * k); this.scene.environmentIntensity = .1 * jour * (1 - .6 * k); this.appoint.intensity = 2.4 * (1 - .8 * k); this.appoint.position.set(p.x - regard.x * .9, p.y + 1.9, p.z - regard.z * .9 + .01);
    this.torche.intensity += ((torche ? 30 * (1 - k) : 0) - this.torche.intensity) * Math.min(1, dt * 7); this.torche.position.set(p.x + regard.x * .55, p.y + 1.1, p.z + regard.z * .55); this.torche.target.position.set(p.x + regard.x * 6, p.y + .75 + regard.y * 5, p.z + regard.z * 6);
    const tri = L.sources.map((s) => ({ s, d: s.p.distanceTo(p) })).sort((a, b) => a.d - b.d); // les lampes les plus proches
    for (const { s } of tri) s.halo && (s.halo.material.opacity = .5 * this.vacille(s.tremble ?? 0, t) * (1 - .8 * k));
    this.rondes.forEach((r, i) => { const { s, d } = tri[i]!; const e = borne((tri[3]!.d - d) / 2.5, 0, 1); r.position.copy(s.p); r.color.setHex(s.c); r.distance = s.portee; r.intensity = s.force * e * this.vacille(s.tremble ?? 0, t) * (1 - .92 * k) * (this.douce ? 1.35 : 1); });
    for (const z of L.zones) z.g.visible = p.z < z.z0 + 17 && p.z > z.z1 - 19;
    for (const b of L.blocs) if (b.va) { const x = b.x + Math.sin(t * .8) * b.va; b.m.position.x = x; b.s.x0 = x - b.l / 2; b.s.x1 = x + b.l / 2; } L.etoiles.forEach((e, i) => { e.rotation.y = t * 1.6 + i; e.position.y = e.userData.y ??= e.position.y; e.position.y += Math.sin(t * 2 + i) * .05; });
    if (this.ouvrir1 && this.ouverture < 1) { this.ouverture = Math.min(1, this.ouverture + dt / 2.6); if (this.ouverture > .55) this.porteBoite.y0 = 99; } const o = doux(this.ouverture); this.battants.forEach((b, i) => { b.position.x = (i ? 1 : -1) * (PORTE.demi / 2 + o * PORTE.demi * .985); b.position.z = Z.porte - .15 - Math.min(1, o * 12) * .28; }); this.contour.visible = !this.ouvrir1; (this.battants[0]!.userData.cache as THREE.Mesh).castShadow = !this.ouvrir1; this.contourM.uniforms.h!.value = this.calme ? 0 : t;
    this.porteS.position.z = SORTIE.z + doux(this.ouvrirS) * SORTIE.demi * 2.05; this.sortieBoite.y0 = this.ouvrirS > .9 ? 99 : 0; this.mixeur.update(dt);
    if (this.passante && this.tPassante >= 0) { this.tPassante += dt; const q = this.tPassante / 3.6; this.passante.visible = q < 1; this.passante.position.x = 3.6 - q * 7.2; this.passante.position.y = 1.375 + Math.abs(Math.sin(this.tPassante * 5)) * .05; }
    this.labo.image(dt, this.camera, p, this.rendu, this.scene, [this.traces], this.calme ? 0 : t);
    this.rendu.render(this.scene, this.camera);
  }
  /** Les lampes fatiguées baissent et remontent doucement : jamais d'éclair ni de clignotement rapide. */
  private vacille(g: number, t: number): number { return !g || this.calme || this.douce ? 1 : .72 + .28 * Math.sin(t * 1.7 + g * 2) * Math.sin(t * .63 + g); }
}

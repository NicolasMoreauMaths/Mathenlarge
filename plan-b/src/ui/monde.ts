/** La scène 3D : le plan, la ville autour, les robots, les machines, et toutes les animations. Ne connaît pas les règles : elle montre ce que le moteur raconte. */
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clone as cloner } from "three/examples/jsm/utils/SkeletonUtils.js";
import { type Lin, type P, appliquer, carre, cle, p, plus } from "../moteur/geo.ts";
import { type Etat, type Machine, type Robot, type Unite, casesVisees, force } from "../moteur/regles.ts";
import { CIELS, COULEURS, type Ciel, VERMILLON } from "./palettes.ts";

const MODELE: Record<Robot, [string, number]> = { vecto: ["mike", 1.02], miro: ["leela", 1.0], pivo: ["george", 1.28], compa: ["stan", 1.25], zoom: ["leela", 1.2], rayo: ["george", 1.28] };
const TAILLE: Record<Machine, number> = { rampant: .74, mortier: .95, tireur: .98, drone: .82, blinde: .74, colosse: 1.75 };
const FICHIER: Record<Machine, string> = { rampant: "rampant", mortier: "mortier", tireur: "tireur", drone: "drone", blinde: "blinde", colosse: "tireur" };
const MATIERES: Record<string, string> = { "Orange plastic": VERMILLON, "Metal grid": "#eef0f5", "Black rubber": "#1d2029", Eye: "#ffffff", Body: VERMILLON, BodyDark: "#a3200d" };
export const attendre = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const doux = (t: number): number => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), sortie = (t: number): number => 1 - (1 - t) ** 3;
export const pos = (a: P, h = 0): T.Vector3 => new T.Vector3(a.x, h, -a.y);
export type Marque = "aller" | "saut" | "cible" | "fantome" | "fissure" | "cage" | "sortie" | "choix";

interface Acteur { id: number; g: T.Group; corps: T.Object3D; mix: T.AnimationMixer | null; clips: Record<string, T.AnimationAction>; joue: string; genre: string; type: string; barre: T.Sprite | null; pv: number; max: number; bouclier: T.Mesh | null; h: number; echelle: number }

export class Monde {
  rendu: T.WebGLRenderer; scene = new T.Scene(); camera = new T.PerspectiveCamera(26, 1, .5, 90); vitesse = 1; auto = true; qualite: 0 | 1 | 2 = 2;
  private horloge = new T.Clock(); private glb: Record<string, { scene: T.Group; animations: T.AnimationClip[] }> = {}; private textures: Record<string, T.Texture> = {}; private ville: Record<string, T.BufferGeometry> = {};
  private acteurs = new Map<number, Acteur>(); private plan = new T.Group(); private decor = new T.Group(); private marques = new T.Group(); private menaces = new T.Group(); private traces = new T.Group(); private effets = new T.Group();
  private taches = new Set<(dt: number) => boolean>(); private soleil = new T.DirectionalLight(); private ambiance = new T.HemisphereLight(); private ciel: Ciel = CIELS["matin"]!; private r = 3; private dalles: T.InstancedMesh | null = null; private indexDalle = new Map<string, number>();
  private marges = { h: 0, d: 0, b: 0, g: 0 }; private secousse = 0; private base = new T.Vector3(); private regard = new T.Vector3(); private balade = false; private mesures: number[] = []; private brouillard = false; private visibles = new Set<number>(); private matVille: { mat: T.MeshLambertMaterial; u: Record<string, { value: T.Color | number }> }[] = [];
  private geoRond = new T.CircleGeometry(.5, 32); private pointe = new T.Vector2(); private rayon = new T.Raycaster(); private survolee: T.Mesh | null = null; onImage: ((dt: number) => void) | null = null;

  private canvas: HTMLCanvasElement;
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.rendu = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); this.rendu.outputColorSpace = T.SRGBColorSpace; this.rendu.shadowMap.enabled = true; this.rendu.shadowMap.type = T.PCFSoftShadowMap;
    this.scene.add(this.soleil, this.soleil.target, this.ambiance, this.plan, this.decor, this.marques, this.menaces, this.traces, this.effets); this.soleil.castShadow = true; this.soleil.shadow.bias = -.0006; this.soleil.shadow.normalBias = .03;
    addEventListener("resize", () => this.cadrer()); this.regler(this.qualite);
    this.rendu.setAnimationLoop(() => this.image());
  }
  regler(q: 0 | 1 | 2): void {
    this.qualite = q; this.rendu.setPixelRatio(Math.min(devicePixelRatio, q === 2 ? 2 : q === 1 ? 1.4 : 1)); this.soleil.shadow.mapSize.setScalar(q === 2 ? 2048 : 1024); this.soleil.shadow.map?.dispose(); this.soleil.shadow.map = null; this.soleil.castShadow = q > 0; this.cadrer();
  }

  /* ─────────── Chargement ─────────── */
  async charger(racine: string, avance: (part: number) => void): Promise<void> {
    const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tl = new T.TextureLoader(); const noms = ["mike", "leela", "george", "stan", "rampant", "mortier", "tireur", "drone", "blinde", "ville"], tex = Object.keys(COULEURS); let n = 0; const fait = (): void => avance(++n / (noms.length + tex.length));
    await Promise.all([...noms.map(async (f) => { const g = await l.loadAsync(`${racine}modeles/${f}.glb`); if (f === "ville") g.scene.traverse((o) => { if ((o as T.Mesh).isMesh) { const m = o as T.Mesh, geo = m.geometry; m.updateWorldMatrix(true, false); for (const n of ["position", "normal"]) { const q = geo.getAttribute(n), v = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i++) { v[i * 3] = q.getX(i); v[i * 3 + 1] = q.getY(i); v[i * 3 + 2] = q.getZ(i); } geo.setAttribute(n, new T.BufferAttribute(v, 3)); } geo.applyMatrix4(m.matrixWorld); this.ville[m.name || m.parent!.name] = geo; } }); else this.glb[f] = g; fait(); }),
      ...tex.map(async (f) => { const t = await tl.loadAsync(`${racine}modeles/${f}.webp`); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; this.textures[f] = t; fait(); })]);
  }
  get etiquettesVille(): string[] { return Object.keys(this.ville); }

  /** Matière de la ville : chaque sommet dit s'il est mur, détail, vitre ou accent ; les couleurs viennent du ciel. */
  private matiereVille(c: { mur: string; detail: string; verre: string; accent: string; lueur: number }): T.MeshLambertMaterial {
    const u = { uMur: { value: new T.Color(c.mur) }, uDetail: { value: new T.Color(c.detail) }, uVerre: { value: new T.Color(c.verre) }, uAccent: { value: new T.Color(c.accent) }, uLueur: { value: c.lueur } };
    const m = new T.MeshLambertMaterial({ vertexColors: true, flatShading: false });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uMur,uDetail,uVerre,uAccent; uniform float uLueur;")
        .replace("#include <color_fragment>", "float vitre=vColor.g; float acc=vColor.b; vec3 cv=mix(uDetail,uMur,smoothstep(.62,.9,vColor.r)); cv=mix(cv,uVerre*(.72+.28*vColor.r),vitre); cv=mix(cv,uAccent,acc); diffuseColor.rgb=cv;")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=uVerre*vitre*uLueur;");
    };
    m.customProgramCacheKey = () => "ville"; this.matVille.push({ mat: m, u }); return m;
  }

  /* ─────────── Mise en place ─────────── */
  installer(e: Etat, ciel: string): void {
    this.taches.clear(); this.vider(this.plan); this.vider(this.decor); this.vider(this.marques); this.vider(this.menaces); this.vider(this.traces); this.vider(this.effets); this.acteurs.clear(); this.matVille = []; this.survolee = null; this.secousse = 0; this.balade = false;
    const c = this.ciel = CIELS[ciel]!; this.r = e.r; this.brouillard = e.brouillard; this.visibles.clear();
    this.fondCiel(c); this.scene.fog = new T.Fog(c.bas, 26, 58);
    this.soleil.color.set(c.soleil); this.soleil.intensity = c.force; this.soleil.position.set(...c.angle).multiplyScalar(1.6); this.soleil.target.position.set(0, 0, 0); const s = this.soleil.shadow.camera, q = e.r + 3.5; s.left = s.bottom = -q; s.right = s.top = q; s.near = 1; s.far = 40; s.updateProjectionMatrix();
    this.ambiance.color.set(c.ambiance); this.ambiance.groundColor.set(c.sol); this.ambiance.intensity = c.ambiant;
    this.dessinerPlan(e); this.dessinerVille(e.r);
    for (const u of e.unites) this.ajouter(u);
    this.cadrer();
  }
  private vider(g: T.Group): void { for (const o of [...g.children]) { g.remove(o); o.traverse((x) => { const m = x as T.Mesh; if (m.isMesh || (x as T.Sprite).isSprite) { const mat = m.material as T.MeshBasicMaterial; if (m.userData["jetable"]) { m.geometry?.dispose(); mat.map?.dispose(); mat.dispose(); } } }); } }
  private fondCiel(c: Ciel): void { const k = document.createElement("canvas"); k.width = 4; k.height = 256; const x = k.getContext("2d")!, g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, c.haut); g.addColorStop(.62, c.bas); g.addColorStop(1, c.parvis); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; (this.scene.background as T.Texture | null)?.dispose?.(); this.scene.background = t; }

  private dessinerPlan(e: Etat): void {
    const c = this.ciel, r = e.r, n = 2 * r + 1; const forme = new T.Shape(), a = .47, k = .07; forme.moveTo(-a + k, -a); forme.lineTo(a - k, -a); forme.quadraticCurveTo(a, -a, a, -a + k); forme.lineTo(a, a - k); forme.quadraticCurveTo(a, a, a - k, a); forme.lineTo(-a + k, a); forme.quadraticCurveTo(-a, a, -a, a - k); forme.lineTo(-a, -a + k); forme.quadraticCurveTo(-a, -a, -a + k, -a);
    const geo = new T.ExtrudeGeometry(forme, { depth: .5, bevelEnabled: true, bevelSize: .015, bevelThickness: .02, bevelSegments: 1, curveSegments: 3 }); geo.rotateX(-Math.PI / 2); geo.translate(0, -.52, 0);
    const d = this.dalles = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: "#ffffff", roughness: .85 }), n * n); d.receiveShadow = true; d.castShadow = false; const m = new T.Matrix4(), teinte = new T.Color(c.dalle), t2 = teinte.clone().lerp(new T.Color(c.joint), .16); let i = 0; this.indexDalle.clear();
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const trou = e.trous.some((t) => t.x === x && t.y === y); m.makeScale(1, 1, 1).setPosition(x, trou ? -30 : 0, -y); d.setMatrixAt(i, m); d.setColorAt(i, (x + y) % 2 ? teinte : t2); this.indexDalle.set(`${x},${y}`, i); i++; }
    this.plan.add(d);
    const socle = new T.Mesh(new T.BoxGeometry(n + .5, .5, n + .5), new T.MeshStandardMaterial({ color: c.joint, roughness: 1 })); socle.position.y = -.86; socle.receiveShadow = true; this.plan.add(socle);
    const fond = new T.Mesh(new T.PlaneGeometry(n, n), new T.MeshBasicMaterial({ color: new T.Color(c.trait).lerp(new T.Color(c.sombre ? "#05071c" : "#20263a"), .75) })); fond.rotation.x = -Math.PI / 2; fond.position.y = -.6; this.plan.add(fond);
    const bord = (w: number, h: number, x: number, z: number): void => { const b = new T.Mesh(new T.BoxGeometry(w, .56, h), new T.MeshStandardMaterial({ color: c.dalle, roughness: .9 })); b.position.set(x, -.33, z); b.receiveShadow = true; b.castShadow = true; this.plan.add(b); }; const q = n / 2 + .1; bord(n + .4, .16, 0, -q); bord(n + .4, .16, 0, q); bord(.16, n + .4, -q, 0); bord(.16, n + .4, q, 0);
    // Les axes, puis les graduations sur les bords
    const trait = new T.MeshBasicMaterial({ color: c.trait, transparent: true, opacity: c.sombre ? .7 : .82, depthWrite: false }); const barre = (w: number, h: number, x: number, z: number): void => { const b = new T.Mesh(new T.PlaneGeometry(w, h), trait); b.rotation.x = -Math.PI / 2; b.position.set(x, .012, z); b.renderOrder = 1; this.plan.add(b); };
    barre(n, .035, 0, 0); barre(.035, n, 0, 0); for (let v = -r; v <= r; v++) if (v) { barre(.028, .16, v, 0); barre(.16, .028, 0, v); }
    const fleche = (x: number, z: number, rot: number): void => { const f = new T.Mesh(new T.CircleGeometry(.11, 3), trait); f.rotation.set(-Math.PI / 2, 0, rot); f.position.set(x, .013, z); this.plan.add(f); }; fleche(r + .42, 0, 0); fleche(0, -r - .42, Math.PI / 2);
    for (let v = -r; v <= r; v++) { const t = String(v).replace("-", "−"); this.plan.add(this.texteSol(t, v, r + .92, .44, c.trait), this.texteSol(t, -r - .92, -v, .44, c.trait)); }
    this.plan.add(this.texteSol("x", r + .95, 0, .5, VERMILLON, true), this.texteSol("y", 0, -r - .95, .5, VERMILLON, true));
    for (const v of e.voie) { const g = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: c.trait, transparent: true, opacity: .13, depthWrite: false })); g.rotation.x = -Math.PI / 2; g.position.copy(pos(v, .009)); this.plan.add(g); }
    e.voie.forEach((v, j) => { const s = e.voie[j + 1] ?? plus(v, p(1, 0)), h = s.y === v.y; for (const o of [-.17, .17]) { const g = new T.Mesh(new T.BoxGeometry(h ? 1 : .05, .05, h ? .05 : 1), new T.MeshStandardMaterial({ color: "#7a8294", roughness: .5, metalness: .3 })); g.position.set((v.x + s.x) / 2 + (h ? 0 : o), .03, -(v.y + s.y) / 2 + (h ? o : 0)); g.receiveShadow = true; this.plan.add(g); } });
  }
  texteSol(t: string, x: number, z: number, taille: number, couleur: string, gras = false): T.Mesh {
    const m = new T.Mesh(new T.PlaneGeometry(taille * 1.4, taille), new T.MeshBasicMaterial({ map: this.imageTexte(t, couleur, gras), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); m.renderOrder = 3; m.userData["jetable"] = true; return m;
  }
  private imageTexte(t: string, couleur: string, gras = false, fond = ""): T.CanvasTexture {
    const k = document.createElement("canvas"); k.width = 180; k.height = 128; const x = k.getContext("2d")!; if (fond) { x.fillStyle = fond; x.beginPath(); x.roundRect(6, 10, 168, 108, 34); x.fill(); } x.fillStyle = couleur; x.font = `${gras ? 800 : 650} ${t.length > 4 ? 52 : 78}px Unbounded, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 90, 68); const tx = new T.CanvasTexture(k); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; return tx;
  }
  private dessinerVille(r: number): void {
    const c = this.ciel, mat = this.matiereVille(c); const parvis = new T.Mesh(new T.PlaneGeometry(160, 160), new T.MeshLambertMaterial({ color: c.parvis })); parvis.rotation.x = -Math.PI / 2; parvis.position.y = -1.05; parvis.receiveShadow = true; this.decor.add(parvis);
    const g = { graine: 11 }; const h = (): number => { g.graine = (g.graine * 16807) % 2147483647; return g.graine / 2147483647; }; const lots: Record<string, T.Matrix4[]> = {}; const o = new T.Object3D();
    const poser = (nom: string, x: number, z: number, s: number): void => { if (!this.ville[nom]) return; o.position.set(x, -1.05, z); o.rotation.y = Math.floor(h() * 4) * Math.PI / 2; o.scale.setScalar(s); o.updateMatrix(); (lots[nom] ??= []).push(o.matrix.clone()); };
    const hautes = Object.keys(this.ville).filter((n) => n.startsWith("tour-")), basses = Object.keys(this.ville).filter((n) => n.startsWith("immeuble-")), loin = Object.keys(this.ville).filter((n) => n.startsWith("loin-")); const un = (l: string[]): string => l[Math.floor(h() * l.length)]!;
    // Au fond : de plus en plus haut ; sur les côtés : bas, pour ne jamais cacher le plan ; devant : des toits, loin sous le regard
    for (let i = -7; i <= 7; i++) { poser(un(basses), i * 2.35 + h() * .4, -r - 3.6 - h() * .5, 1.35 + h() * .5); poser(h() < .55 ? un(hautes) : un(basses), i * 2.6 + h(), -r - 6.8 - h(), 1.5 + h() * .7); poser(un(hautes), i * 3.1 + h() * 1.4, -r - 10.5 - h() * 1.5, 1.8 + h() * .9); poser(un(loin), i * 4 + h() * 2, -r - 16 - h() * 3, 3.6 + h() * 2.4); poser(un(loin), i * 5 + h() * 2, -r - 24 - h() * 4, 5 + h() * 3); }
    for (const cote of [-1, 1]) for (let j = 0; j < 9; j++) { poser(un(basses), cote * (r + 3.1 + h() * .2), -r - 1 + j * 1.75, .95 + h() * .2); poser(un(basses), cote * (r + 5.3 + h() * .3), -r - 1 + j * 1.9, 1.1 + h() * .35); poser(un(basses), cote * (r + 7.7 + h() * .5), -r - 1.6 + j * 2.1, 1.2 + h() * .5); poser(h() < .4 && j < 4 ? un(hautes) : un(basses), cote * (r + 10 + h() * 1.5), -r - 2 + j * 2.8, 1.4 + h() * .6); poser(un(loin), cote * (r + 15 + h() * 3), -r - 4 + j * 3.6, 3 + h() * 1.6); }
    for (let i = -5; i <= 5; i++) { poser(un(basses), i * 2.1 + h() * .3, r + 3.6 + h() * .3, .8 + h() * .2); poser(un(basses), i * 2.2 + h() * .4, r + 5.9 + h() * .4, .9 + h() * .2); poser(un(basses), i * 2.3 + h() * .4, r + 8.3, 1); }
    for (const [nom, l] of Object.entries(lots)) { const m = new T.InstancedMesh(this.ville[nom]!, mat, l.length); l.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; this.decor.add(m); }
  }

  /* ─────────── Acteurs ─────────── */
  ajouter(u: Unite): Acteur {
    const g = new T.Group(); g.position.copy(pos(u)); let corps: T.Object3D, mix: T.AnimationMixer | null = null, h = 1; const clips: Record<string, T.AnimationAction> = {}; const c = this.ciel;
    if (u.genre === "robot" || u.genre === "machine") {
      const rob = u.genre === "robot", f = rob ? MODELE[u.type as Robot][0] : FICHIER[u.type as Machine], src = this.glb[f]!; h = rob ? MODELE[u.type as Robot][1] : TAILLE[u.type as Machine];
      corps = cloner(src.scene); const mat = rob ? new T.MeshStandardMaterial({ map: this.textures[u.type]!, roughness: .55, emissive: "#ffffff", emissiveMap: this.textures[u.type]!, emissiveIntensity: c.sombre ? .28 : .1 }) : null;
      corps.traverse((o) => { const m = o as T.Mesh; if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; if (mat) m.material = mat; else { const nom = (m.material as T.Material).name, col = u.type === "colosse" && nom === "Metal grid" ? "#ffc21a" : MATIERES[nom] ?? "#888"; m.material = new T.MeshStandardMaterial({ color: col, roughness: .45, emissive: col, emissiveIntensity: c.sombre ? .3 : .12 }); } });
      mix = new T.AnimationMixer(corps); for (const a of src.animations) clips[a.name.toLowerCase()] = mix.clipAction(a); const repos = clips["idle"]; repos?.play(); mix.update(Math.random() * 2);
      corps.updateMatrixWorld(true); const b = new T.Box3().setFromObject(corps, true), z = b.getSize(new T.Vector3()); const k = h / Math.max(z.y, Math.max(z.x, z.z) * (rob ? .82 : 1)); const w = new T.Group(); corps.scale.multiplyScalar(k); corps.position.set(-(b.min.x + b.max.x) / 2 * k, -b.min.y * k + (u.type === "drone" ? .45 : 0), -(b.min.z + b.max.z) / 2 * k); w.add(corps); h = z.y * k + (u.type === "drone" ? .45 : 0); corps = w;
      const col = rob ? COULEURS[u.type as Robot] : VERMILLON; const rond = new T.Mesh(rob ? new T.RingGeometry(.36, .45, 40) : new T.RingGeometry(.4, .44, 40), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: rob ? 1 : .55, depthWrite: false })); rond.rotation.x = -Math.PI / 2; rond.position.y = .016; rond.renderOrder = 2; g.add(rond);
      const ombre = new T.Mesh(this.geoRond, new T.MeshBasicMaterial({ color: "#0a1024", transparent: true, opacity: .16, depthWrite: false })); ombre.rotation.x = -Math.PI / 2; ombre.position.y = .014; ombre.scale.setScalar(.8); g.add(ombre);
    } else {
      const noms: Record<string, [string, number]> = { tram: ["tram", .95] }; let nom = noms[u.genre]?.[0]; const liste = ["immeuble-a", "immeuble-c", "immeuble-d", "immeuble-g", "immeuble-h", "immeuble-b"]; nom ??= u.genre === "tour" ? "water-tower" : liste[(u.x * 7 + u.y * 3 + 70) % liste.length]!;
      const geo = this.ville[nom]!; geo.computeBoundingBox(); const b = geo.boundingBox!, z = b.getSize(new T.Vector3()); const nuit = !!c.sombre; h = u.genre === "tram" ? .62 : u.genre === "tour" ? 1.15 : 1.12; const k = Math.min(h / z.y, (u.genre === "tram" ? .95 : .8) / Math.max(z.x, u.genre === "tram" ? z.z : z.z));
      const mat = this.matiereVille(u.genre === "bat" ? { mur: nuit ? "#fff0c4" : "#fffaf0", detail: "#ffc21a", verre: nuit ? "#ff9d2e" : "#3d6fd6", accent: "#ff8a1f", lueur: nuit ? .7 : c.lueur * .5 } : u.genre === "tram" ? { mur: "#ffffff", detail: "#ffc21a", verre: "#2b3a66", accent: "#ffc21a", lueur: 0 } : { mur: "#aab2c2", detail: "#6f788c", verre: "#7f8aa3", accent: "#8c95a8", lueur: 0 });
      const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.scale.setScalar(k); m.position.set(-(b.min.x + b.max.x) / 2 * k, -b.min.y * k, -(b.min.z + b.max.z) / 2 * k); corps = new T.Group(); corps.add(m); h = z.y * k; if (u.genre === "bat") corps.rotation.y = 0;
      if (u.genre === "bat") { const s = new T.Mesh(new T.PlaneGeometry(.94, .94), new T.MeshBasicMaterial({ color: "#ffc21a", transparent: true, opacity: .55, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = .013; s.renderOrder = 1; g.add(s); }
    }
    g.add(corps); let bouclier: T.Mesh | null = null;
    if (u.type === "blinde") { bouclier = new T.Mesh(new T.SphereGeometry(.52, 20, 14), new T.MeshBasicMaterial({ color: "#5ad1ff", transparent: true, opacity: .26, depthWrite: false })); bouclier.position.y = .36; bouclier.visible = u.bouclier; g.add(bouclier); }
    const a: Acteur = { id: u.id, g, corps, mix, clips, joue: "idle", genre: u.genre, type: u.type, barre: null, pv: u.pv, max: u.max, bouclier, h, echelle: 1 }; this.acteurs.set(u.id, a); this.plan.add(g);
    if (u.genre === "robot" || u.genre === "machine" || u.genre === "tram") this.barre(a); if (u.att) this.tourner(a, u.att.v[0]!); if (this.brouillard && u.genre === "machine") g.visible = false; return a;
  }
  acteur(id: number): Acteur | undefined { return this.acteurs.get(id); }
  private barre(a: Acteur): void {
    if (a.barre) { a.g.remove(a.barre); (a.barre.material as T.SpriteMaterial).map?.dispose(); a.barre = null; } if (a.pv <= 0) return;
    const n = a.max, k = document.createElement("canvas"); k.width = 256; k.height = 56; const x = k.getContext("2d")!, w = Math.min(36, 236 / n), L = n * w + 12, x0 = (256 - L) / 2; x.fillStyle = "#12151f"; x.beginPath(); x.roundRect(x0, 6, L, 42, 14); x.fill();
    for (let i = 0; i < n; i++) { x.fillStyle = i < a.pv ? (a.genre === "machine" ? "#ff5a3c" : a.genre === "tram" ? "#ffc21a" : "#5cf0a0") : "#3a4052"; x.beginPath(); x.roundRect(x0 + 6 + i * w + 2.5, 14, w - 5, 26, 7); x.fill(); }
    const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(1.05, .23, 1); s.position.y = a.h * a.echelle + .2; s.renderOrder = 20; a.g.add(s); a.barre = s;
  }
  private tourner(a: Acteur, v: P): void { if (v.x || v.y) a.corps.rotation.y = Math.atan2(v.x, -v.y); }
  jouer(a: Acteur | undefined, nom: string, boucle = false): number {
    if (!a?.mix) return 0; const alias: Record<string, string[]> = { marche: ["run", "move"], repos: ["idle"], action: ["shoot", "attack"], poing: ["punch", "attack"], mort: ["death", "die1"], aie: ["hitrecieve_1"], oui: ["yes"], non: ["no"], danse: ["dance"], salut: ["hello"], saut: ["jump"] };
    const c = (alias[nom] ?? [nom]).map((x) => a.clips[x]).find(Boolean); if (!c) return 0; const avant = a.clips[a.joue]; a.joue = c.getClip().name.toLowerCase(); if (avant === c && boucle) return 0; c.reset(); c.setLoop(boucle || nom === "repos" ? T.LoopRepeat : T.LoopOnce, Infinity); c.clampWhenFinished = true; c.timeScale = nom === "marche" ? 1.4 : 1; c.fadeIn(.12).play(); if (avant && avant !== c) avant.fadeOut(.12); return c.getClip().duration;
  }
  private apres(a: Acteur | undefined, s: number): void { void this.anim(s, () => {}).then(() => { if (a && this.acteurs.has(a.id)) this.jouer(a, "repos", true); }); }

  /* ─────────── Images et caméra ─────────── */
  anim(duree: number, f: (t: number) => void): Promise<void> { return new Promise((ok) => { let t = 0; f(0); this.taches.add((dt) => { t += dt * this.vitesse / Math.max(.001, duree); f(Math.min(1, t)); if (t >= 1) { ok(); return true; } return false; }); }); }
  private image(): void {
    const dt = Math.min(.05, this.horloge.getDelta()); for (const f of [...this.taches]) if (f(dt)) this.taches.delete(f); for (const a of this.acteurs.values()) if (a.g.visible) a.mix?.update(dt * this.vitesse); this.onImage?.(dt);
    const t = performance.now() / 1000; for (const o of this.marques.children) { const m = o as T.Mesh; if (m.userData["pulse"]) (m.material as T.MeshBasicMaterial).opacity = m.userData["pulse"] * (.72 + .28 * Math.sin(t * 4 + m.position.x)); } for (const o of this.menaces.children) { const m = o as T.Mesh; if (m.userData["pulse"]) (m.material as T.MeshBasicMaterial).opacity = m.userData["pulse"] * (.8 + .2 * Math.sin(t * 5)); }
    for (const a of this.acteurs.values()) if (a.type === "drone") a.corps.position.y = Math.sin(t * 2.2 + a.id) * .05;
    this.camera.position.copy(this.base); if (this.balade) { this.camera.position.x += Math.sin(t * .12) * 5; this.camera.position.y += Math.sin(t * .09) * .8; } if (this.secousse > .001) { this.camera.position.x += (Math.random() - .5) * this.secousse; this.camera.position.y += (Math.random() - .5) * this.secousse; this.secousse *= .88; } this.camera.lookAt(this.regard); this.rendu.render(this.scene, this.camera);
    // Appareil lent : on allège tout seul, une marche à la fois
    if (dt > 0 && !document.hidden) { this.mesures.push(dt); if (this.mesures.length >= 90) { const m = this.mesures.sort((x, y) => x - y)[45]!; this.mesures = []; if (this.auto && m > .034 && this.qualite > 0) this.regler((this.qualite - 1) as 0 | 1); } }
  }
  placer(m: Partial<{ h: number; d: number; b: number; g: number }>): void { Object.assign(this.marges, m); this.cadrer(); }
  menu(oui: boolean): void { this.balade = oui; this.cadrer(); }
  /** Place la caméra pour que tout le plan tienne dans la partie libre de l'écran. */
  cadrer(): void {
    const W = innerWidth, H = innerHeight, m = this.marges; this.rendu.setSize(W, H, false); this.canvas.style.width = "100%"; this.canvas.style.height = "100%"; const c = this.camera; c.clearViewOffset(); c.aspect = W / H; c.updateProjectionMatrix();
    const libreL = Math.max(120, W - m.g - m.d), libreH = Math.max(120, H - m.h - m.b), portrait = libreL < libreH; const pente = portrait ? 1.02 : .9; const dir = new T.Vector3(0, Math.sin(pente), Math.cos(pente)), R = this.r; if (this.balade) { dir.set(.3, .2, 1).normalize(); this.regard.set(portrait ? 0 : -.6, portrait ? 1.2 : .9, 0); const d = portrait ? 19 : 15; this.base.copy(this.regard).addScaledVector(dir, d); this.brume(d); c.setViewOffset(W, H, 0, portrait ? H * .02 : H * .1, W, H); c.updateProjectionMatrix(); return; }
    const coins = [[-R - 1.15, 0, R + 1.25], [R + 1.15, 0, R + 1.25], [-R - .7, 1.1, -R - .5], [R + .7, 1.1, -R - .5]].map(([x, y, z]) => new T.Vector3(x, y, z)); this.regard.set(0, 0, 0); let lo = 6, hi = 60; const v = new T.Vector3(); let boite = { x0: 0, x1: 0, y0: 0, y1: 0 };
    for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; c.position.copy(dir).multiplyScalar(d); c.lookAt(0, 0, 0); c.updateMatrixWorld(true); boite = { x0: 9, x1: -9, y0: 9, y1: -9 }; for (const k of coins) { v.copy(k).project(c); boite.x0 = Math.min(boite.x0, v.x); boite.x1 = Math.max(boite.x1, v.x); boite.y0 = Math.min(boite.y0, v.y); boite.y1 = Math.max(boite.y1, v.y); } if ((boite.x1 - boite.x0) / 2 * W > libreL * .97 || (boite.y1 - boite.y0) / 2 * H > libreH * .97) lo = d; else hi = d; }
    this.base.copy(dir).multiplyScalar(hi); this.brume(hi); const cx = (boite.x0 + boite.x1) / 2 * W / 2, cy = -(boite.y0 + boite.y1) / 2 * H / 2; c.setViewOffset(W, H, cx - (m.g + libreL / 2 - W / 2), cy - (m.h + libreH / 2 - H / 2), W, H); c.updateProjectionMatrix();
  }
  private brume(d: number): void { const f = this.scene.fog as T.Fog | null; if (f) { f.near = d + 5; f.far = d + 34; } }
  /** Case sous le doigt. « corps » : on accepte aussi de toucher le corps d'une unité. */
  caseA(x: number, y: number, corps = true, sauf = -1): P | null {
    this.pointe.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); this.rayon.setFromCamera(this.pointe, this.camera);
    if (corps) { let pres = 1e9, qui: Acteur | null = null; const b = new T.Box3(), t = new T.Vector3(); for (const a of this.acteurs.values()) { if (!a.g.visible || a.genre === "bat" || a.genre === "tour" || a.id === sauf) continue; const q = a.g.position; b.min.set(q.x - .34, 0, q.z - .3); b.max.set(q.x + .34, a.h * a.echelle * .7, q.z + .3); const i = this.rayon.ray.intersectBox(b, t); if (i) { const d = i.distanceTo(this.camera.position); if (d < pres) { pres = d; qui = a; } } } if (qui) return p(Math.round(qui.g.position.x), Math.round(-qui.g.position.z)); }
    const pl = this.rayon.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3()); if (!pl) return null; const c = p(Math.round(pl.x) || 0, Math.round(-pl.z) || 0); return Math.abs(c.x) <= this.r && Math.abs(c.y) <= this.r ? c : null;
  }
  ecran(a: P, h = 0): { x: number; y: number } { const v = pos(a, h).project(this.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }

  /* ─────────── Marques au sol ─────────── */
  effacer(...quoi: Marque[]): void { for (const o of [...this.marques.children]) if (!quoi.length || quoi.includes(o.userData["marque"])) { this.marques.remove(o); } }
  private static motifs: Record<string, T.CanvasTexture> = {};
  private motif(nom: string, dessin: (x: CanvasRenderingContext2D) => void): T.CanvasTexture { return Monde.motifs[nom] ??= (() => { const k = document.createElement("canvas"); k.width = k.height = 128; dessin(k.getContext("2d")!); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })(); }
  marquer(cases: P[], quoi: Marque, couleur = "#185cff"): void {
    const motif = quoi === "sortie" ? this.motif("sortie", (x) => { x.strokeStyle = "#fff"; x.lineWidth = 9; x.setLineDash([20, 14]); x.beginPath(); x.arc(64, 64, 46, 0, 7); x.stroke(); x.setLineDash([]); x.lineWidth = 11; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(44, 70); x.lineTo(64, 48); x.lineTo(84, 70); x.stroke(); })
      : quoi === "fissure" ? this.motif("fissure", (x) => { x.strokeStyle = "#fff"; x.lineWidth = 6; x.lineJoin = "round"; for (const l of [[10, 30, 40, 44, 52, 70, 84, 78, 118, 100], [52, 70, 44, 98, 60, 120], [84, 78, 92, 44, 78, 8], [40, 44, 30, 10]]) { x.beginPath(); for (let i = 0; i < l.length; i += 2) x.lineTo(l[i]!, l[i + 1]!); x.stroke(); } })
      : quoi === "cage" ? this.motif("cage", (x) => { x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.roundRect(8, 8, 112, 112, 20); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 9; for (const [a, b] of [[14, 14], [114, 14], [114, 114], [14, 114]] as const) { const sx = a < 64 ? 1 : -1, sy = b < 64 ? 1 : -1; x.beginPath(); x.moveTo(a + sx * 30, b); x.lineTo(a, b); x.lineTo(a, b + sy * 30); x.stroke(); } x.beginPath(); x.arc(64, 64, 14, 0, 7); x.stroke(); })
      : quoi === "aller" || quoi === "saut" ? this.motif("aller", (x) => { x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.roundRect(10, 10, 108, 108, 20); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 6; x.stroke(); }) : this.motif("cadre", (x) => { x.strokeStyle = "#fff"; x.lineWidth = 11; x.beginPath(); x.roundRect(9, 9, 110, 110, 22); x.stroke(); x.fillStyle = "rgba(255,255,255,.22)"; x.fill(); });
    const op = quoi === "aller" ? .5 : quoi === "saut" ? .6 : quoi === "fissure" ? .75 : 1;
    for (const c of cases) { const m = new T.Mesh(new T.PlaneGeometry(.98, .98), new T.MeshBasicMaterial({ map: motif, color: couleur, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.copy(pos(c, .02)); m.renderOrder = 4; m.userData["marque"] = quoi; m.userData["case"] = c; if (quoi !== "aller" && quoi !== "fissure") m.userData["pulse"] = op; this.marques.add(m); }
  }
  survoler(c: P | null, couleur = "#12151f"): void { if (!this.survolee) { this.survolee = new T.Mesh(new T.RingGeometry(.6, .66, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: couleur, transparent: true, opacity: .55, depthWrite: false })); this.survolee.rotation.x = -Math.PI / 2; this.survolee.renderOrder = 5; this.plan.add(this.survolee); } this.survolee.visible = !!c; if (c) { this.survolee.position.copy(pos(c, .024)); (this.survolee.material as T.MeshBasicMaterial).color.set(couleur); } }
  /** Le fantôme : l'image prévue par l'élève. */
  fantome(id: number | null, c: P | null, couleur = "#12151f"): void {
    for (const o of [...this.effets.children]) if (o.userData["fantome"]) this.effets.remove(o); this.effacer("fantome"); if (!c) return; this.marquer([c], "fantome", couleur); const a = id === null ? undefined : this.acteurs.get(id); if (!a || !a.g.visible) return;
    const f = cloner(a.corps); f.traverse((o) => { const m = o as T.Mesh; if (m.isMesh) { m.material = new T.MeshBasicMaterial({ color: couleur, transparent: true, opacity: .34, depthWrite: false }); m.castShadow = false; } }); const g = new T.Group(); g.add(f); g.position.copy(pos(c)); g.userData["fantome"] = true; this.effets.add(g);
  }
  /** Attaques annoncées : cases visées, dégâts et trajectoire. */
  menacer(e: Etat, vedette: number | null = null, cachees = false): void {
    this.vider(this.menaces); this.menaces.clear(); if (cachees) return; const total = new Map<string, { c: P; n: number; f: boolean }>();
    for (const m of e.unites) { if (m.genre !== "machine" || !m.att) continue; if (e.brouillard && !this.visibles.has(m.id)) continue; const fort = vedette === m.id, n = force(m), cases = casesVisees(e, m);
      const vise = m.att.mode === "ligne" ? m.att.v.map((v) => { const l = cases.filter((c) => Math.sign(c.x - m.x) === Math.sign(v.x) && Math.sign(c.y - m.y) === Math.sign(v.y)); return l.at(-1); }).filter((c): c is P => !!c) : cases;
      for (const c of vise) { this.menaces.add(this.ruban(m, c, fort ? .13 : .07, VERMILLON, fort ? 1 : .6, m.type === "mortier")); }
      for (const c of m.att.mode === "ligne" ? cases : vise) { const k = cle(c), o = total.get(k), bout = vise.includes(c); if (!bout && m.att.mode === "ligne") continue; if (o) { o.n += n; o.f ||= fort; } else total.set(k, { c, n, f: fort }); } }
    const h = this.motif("danger", (x) => { x.save(); x.beginPath(); x.roundRect(6, 6, 116, 116, 18); x.clip(); x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(0, 0, 128, 128); x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = 9; for (let i = -128; i < 128; i += 26) { x.beginPath(); x.moveTo(i, 128); x.lineTo(i + 128, 0); x.stroke(); } x.restore(); x.strokeStyle = "#fff"; x.lineWidth = 8; x.beginPath(); x.roundRect(8, 8, 112, 112, 18); x.stroke(); });
    for (const { c, n } of total.values()) { const m = new T.Mesh(new T.PlaneGeometry(.98, .98), new T.MeshBasicMaterial({ map: h, color: VERMILLON, transparent: true, opacity: .9, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.copy(pos(c, .018)); m.renderOrder = 3; m.userData["pulse"] = .9; this.menaces.add(m); const s = new T.Sprite(new T.SpriteMaterial({ map: this.imageTexte(n ? `−${n}` : "0", "#fff", true, n ? VERMILLON : "#7a8294"), depthTest: false, transparent: true })); s.scale.set(.46, .33, 1); s.position.copy(pos(c, .12)).add(new T.Vector3(.3, 0, .36)); s.renderOrder = 19; s.userData["jetable"] = true; this.menaces.add(s); }
  }
  /** Bande posée au sol (ou arc en l'air) entre deux points du plan. */
  private ruban(a: P, b: P, large: number, couleur: string, op: number, arc = false, h = .03): T.Mesh {
    const A = pos(a, h), B = pos(b, h), L = A.distanceTo(B), n = arc ? 18 : 1, haut = arc ? Math.min(1.5, .45 + L * .28) : 0, v: number[] = [], id: number[] = []; const d = B.clone().sub(A).normalize(), t = new T.Vector3(-d.z, 0, d.x).multiplyScalar(large / 2);
    for (let i = 0; i <= n; i++) { const k = i / n, q = A.clone().lerp(B, k); q.y += Math.sin(k * Math.PI) * haut; v.push(q.x - t.x, q.y, q.z - t.z, q.x + t.x, q.y, q.z + t.z); if (i < n) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setIndex(id); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: couleur, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false })); m.renderOrder = 6; m.userData["jetable"] = true; return m;
  }

  /* ─────────── Traces de construction (les maths en couleur) ─────────── */
  nettoyerTraces(): void { this.vider(this.traces); }
  trace(a: P, b: P, couleur: string, large = .06, op = 1): void { this.traces.add(this.ruban(a, b, large, couleur, op, false, .05)); }
  tirets(a: P, b: P, couleur: string): void { const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round(L / .26)); for (let i = 0; i < n; i++) { const t = (i + .2) / n, u = (i + .75) / n; this.trace(p(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t), p(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u), couleur, .055); } }
  etiquette(t: string, c: P, couleur = "#12151f", h = .5): void { const s = new T.Sprite(new T.SpriteMaterial({ map: this.imageLongue(t, couleur), depthTest: false, transparent: true })); const w = (s.material.map!.image as HTMLCanvasElement).width / 128; s.scale.set(.52 * w, .52, 1); s.position.copy(pos(c, h)); s.renderOrder = 30; s.userData["jetable"] = true; this.traces.add(s); }
  private imageLongue(t: string, fond: string): T.CanvasTexture { const k = document.createElement("canvas"), x = k.getContext("2d")!; const police = "750 62px Unbounded, sans-serif"; x.font = police; k.width = Math.ceil(x.measureText(t).width) + 64; k.height = 128; x.font = police; x.fillStyle = fond; x.beginPath(); x.roundRect(4, 16, k.width - 8, 96, 30); x.fill(); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, k.width / 2, 67); const c = new T.CanvasTexture(k); c.colorSpace = T.SRGBColorSpace; return c; }
  cercle(c: P, r: number, couleur: string, large = .07, de = 0, a = Math.PI * 2): T.Mesh { const g = new T.RingGeometry(Math.max(.001, r - large / 2), r + large / 2, 96, 1, de, a), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: couleur, transparent: true, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.copy(pos(c, .055)); m.renderOrder = 7; m.userData["jetable"] = true; this.traces.add(m); return m; }
  /** Droite y = ax + b coupée au bord du plan. */
  bornes(a: number, b: number): [P, P] | null { const R = this.r + .5, l: P[] = []; for (const x of [-R, R]) { const y = a * x + b; if (Math.abs(y) <= R + 1e-9) l.push(p(x, y)); } if (a) for (const y of [-R, R]) { const x = (y - b) / a; if (Math.abs(x) < R) l.push(p(x, y)); } return l.length >= 2 ? [l[0]!, l[1]!] : null; }

  /* ─────────── Animations racontées par le moteur ─────────── */
  async marcher(id: number, chemin: P[]): Promise<void> { const a = this.acteurs.get(id); if (!a || !chemin.length) return; this.jouer(a, "marche", true); const cache = !a.g.visible; for (const c of chemin) { const de = a.g.position.clone(), vers = pos(c); if (cache) { a.g.position.copy(vers); continue; } a.corps.rotation.y = Math.atan2(vers.x - de.x, vers.z - de.z); await this.anim(a.genre === "robot" ? .16 : .13, (t) => a.g.position.lerpVectors(de, vers, t)); } this.jouer(a, "repos", true); }
  regarder(id: number, v: P): void { const a = this.acteurs.get(id); if (a) this.tourner(a, v); }
  poser(id: number, c: P): void { this.acteurs.get(id)?.g.position.copy(pos(c)); }
  /** Déplace une machine de « de » vers « vers » selon la transformation : glisse, se plie, tourne ou s'agrandit. */
  async transporter(id: number, de: P, vers: P, sorte: "vecto" | "miro" | "pivo" | "zoom", o: { centre: P; lin: Lin; angle?: number; axe?: [P, P]; k?: number; facteur?: number }): Promise<void> {
    const a = this.acteurs.get(id); if (!a) return; const f = o.facteur ?? 1, y0 = a.corps.rotation.y, face = p(Math.sin(y0), -Math.cos(y0)), v = appliquer(o.lin, face), y1 = Math.atan2(v.x, -v.y); const e0 = a.echelle, e1 = o.k ? Math.abs(o.k) : e0;
    const A = pos(de), B = pos(vers); let dy = y1 - y0; if (sorte === "pivo") dy = (o.angle ?? 0) * Math.PI / 180; else { while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; }
    const D = A.distanceTo(B), C = pos(o.centre), dep = A.clone().sub(C); if (this.brouillard) a.g.visible = this.visibles.has(id);
    await this.anim((sorte === "pivo" ? .95 : sorte === "miro" ? .85 : .65) * f, (t) => {
      const k = doux(t) * f; if (sorte === "miro") { const m = A.clone().lerp(B, .5), th = Math.PI * k; a.g.position.set(m.x + (A.x - m.x) * Math.cos(th), Math.sin(th) * Math.max(.7, D / 2), m.z + (A.z - m.z) * Math.cos(th)); const ax = new T.Vector3(A.z - B.z, 0, B.x - A.x).normalize(); if (D) a.corps.quaternion.setFromAxisAngle(ax, th * 2).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), y0 + dy * k)); else a.corps.rotation.y = y0 + dy * k; }
      else if (sorte === "pivo") { const th = dy * k; a.g.position.copy(dep).applyAxisAngle(new T.Vector3(0, 1, 0), th).add(C); a.g.position.y = Math.sin(Math.min(1, k) * Math.PI) * .45; a.corps.rotation.y = y0 + th; }
      else { a.g.position.lerpVectors(A, B, k); a.g.position.y = Math.sin(Math.min(1, k) * Math.PI) * .6; a.corps.rotation.y = y0 + dy * k; const s = e0 + (e1 - e0) * k; a.corps.scale.setScalar(s === e0 ? a.echelle : this.taille(s)); }
    });
    a.corps.rotation.set(0, sorte === "pivo" ? y0 + dy : y1, 0); if (f === 1) { a.g.position.copy(B); a.echelle = this.taille(e1); a.corps.scale.setScalar(a.echelle); this.barre(a); this.poussiere(vers, "#ffffff", 6); this.secouer(.05); }
  }
  /** Taille affichée : l'agrandissement est amorti pour rester lisible sur une case. */
  private taille(k: number): number { return k > 1 ? 1.45 : k < 1 ? .62 : 1; }
  echelleNormale(ids: number[]): void { for (const id of ids) { const a = this.acteurs.get(id); if (a && a.echelle !== 1) { const s = a.echelle; a.echelle = 1; void this.anim(.3, (t) => a.corps.scale.setScalar(s + (1 - s) * t)).then(() => this.barre(a)); } } }
  async choc(id: number, de: P, vers: P, contre: number): Promise<void> { const a = this.acteurs.get(id), b = this.acteurs.get(contre); if (!a) return; this.secouer(.22); this.eclats(a.g.position.clone().setY(.5), VERMILLON, 14); if (b) { const q = b.g.position.clone(), d = pos(vers).sub(pos(de)).normalize().multiplyScalar(.18); void this.anim(.25, (t) => b.g.position.copy(q).addScaledVector(d, Math.sin(t * Math.PI))); } const ici = a.g.position.clone(); a.corps.rotation.x = 0; a.corps.rotation.z = 0; await this.anim(.4, (t) => { a.g.position.lerpVectors(ici, pos(de), sortie(t)); a.g.position.y = Math.sin(t * Math.PI) * .5; }); a.g.position.copy(pos(de)); }
  async tomber(id: number, c: P): Promise<void> { const a = this.acteurs.get(id); if (!a) return; if (a.barre) a.barre.visible = false; a.g.visible = true; a.g.position.copy(pos(c)); await this.anim(.55, (t) => { a.g.position.y = -t * t * 4; a.corps.rotation.x = t * 1.6; a.g.scale.setScalar(1 - t * .5); }); a.g.visible = false; this.poussiere(c, "#20263a", 8); }
  degats(id: number, n: number, pv: number, bloque = false): void {
    const a = this.acteurs.get(id); if (!a) return; if (this.brouillard) this.reveler(id); if (bloque) { if (a.bouclier) { const b = a.bouclier; void this.anim(.35, (t) => { b.scale.setScalar(1 + t * .7); (b.material as T.MeshBasicMaterial).opacity = .5 * (1 - t); }).then(() => { b.visible = false; b.scale.setScalar(1); (b.material as T.MeshBasicMaterial).opacity = .26; }); } return; }
    a.pv = pv; this.barre(a); this.eclats(a.g.position.clone().setY(a.h * .6), a.genre === "bat" ? "#ffc21a" : a.genre === "machine" ? VERMILLON : "#ffffff", 8); this.flotter(`−${n}`, a.g.position.clone().setY(a.h + .25), a.genre === "machine" ? "#12151f" : VERMILLON); if (pv > 0) this.apres(a, this.jouer(a, "aie") || .3); const q = a.corps.position.clone(); void this.anim(.28, (t) => a.corps.position.set(q.x + Math.sin(t * 40) * .06 * (1 - t), q.y, q.z));
  }
  private flotter(t: string, v: T.Vector3, fond: string): void { const s = new T.Sprite(new T.SpriteMaterial({ map: this.imageTexte(t, "#fff", true, fond), depthTest: false, transparent: true })); s.scale.set(.75, .53, 1); s.position.copy(v); s.renderOrder = 40; this.effets.add(s); void this.anim(1, (k) => { s.position.y = v.y + sortie(k) * .7; s.material.opacity = k < .6 ? 1 : 1 - (k - .6) / .4; }).then(() => { this.effets.remove(s); s.material.map?.dispose(); s.material.dispose(); }); }
  async mourir(id: number): Promise<void> {
    const a = this.acteurs.get(id); if (!a) return; this.acteurs.delete(id); if (a.barre) a.barre.visible = false;
    if (a.g.visible && a.g.position.y > -1) { if (a.genre === "bat" || a.genre === "tram") { this.secouer(.3); this.eclats(a.g.position.clone().setY(.5), "#ffc21a", 26); this.poussiere(p(a.g.position.x, -a.g.position.z), "#d8dce6", 14); await this.anim(.7, (t) => { a.corps.position.y = -t * t * a.h * 1.1; a.corps.rotation.z = Math.sin(t * 22) * .05; }); this.gravats(a.g.position); } else { this.jouer(a, "mort"); this.eclats(a.g.position.clone().setY(.4), a.genre === "machine" ? VERMILLON : "#ffffff", 20); this.secouer(.12); await this.anim(.5, () => {}); await this.anim(.25, (t) => a.g.scale.setScalar(1 - t)); } }
    this.plan.remove(a.g);
  }
  private gravats(v: T.Vector3): void { for (let i = 0; i < 7; i++) { const s = .1 + Math.random() * .16, m = new T.Mesh(new T.BoxGeometry(s, s, s), new T.MeshStandardMaterial({ color: i % 3 ? "#cfd5e0" : "#ffc21a", roughness: 1 })); m.position.set(v.x + (Math.random() - .5) * .6, s / 2, v.z + (Math.random() - .5) * .6); m.rotation.set(Math.random(), Math.random() * 3, Math.random()); m.castShadow = true; this.plan.add(m); } }
  secouer(n: number): void { this.secousse = Math.max(this.secousse, n); }
  eclats(v: T.Vector3, couleur: string, n: number): void { const g = new T.BoxGeometry(.08, .08, .08), m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: couleur, transparent: true }), n), d = Array.from({ length: n }, () => ({ v: new T.Vector3((Math.random() - .5) * 4, 1.5 + Math.random() * 3, (Math.random() - .5) * 4), r: Math.random() * 6 })), o = new T.Object3D(); m.frustumCulled = false; this.effets.add(m); void this.anim(.7, (t) => { d.forEach((k, i) => { const s = t * .7; o.position.set(v.x + k.v.x * s, Math.max(.05, v.y + k.v.y * s - 6 * s * s), v.z + k.v.z * s); o.rotation.set(k.r + t * 6, k.r, t * 5); o.scale.setScalar(1 - t); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }).then(() => { this.effets.remove(m); g.dispose(); }); }
  poussiere(c: P, couleur: string, n: number): void { const m = new T.InstancedMesh(new T.SphereGeometry(.13, 8, 6), new T.MeshBasicMaterial({ color: couleur, transparent: true, opacity: .8 }), n), o = new T.Object3D(); m.frustumCulled = false; this.effets.add(m); void this.anim(.5, (t) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = .25 + sortie(t) * .45; o.position.set(c.x + Math.cos(a) * r, .08 + t * .15, -c.y + Math.sin(a) * r); o.scale.setScalar((1 - t) * 1.1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }).then(() => { this.effets.remove(m); }); }
  async onde(c: P, r2: number, couleur: string): Promise<void> { const R = Math.sqrt(r2); const m = this.cercle(c, 1, couleur, .1); await this.anim(.7, (t) => { const s = Math.max(.01, R * sortie(t)); m.scale.set(s, s, 1); }); this.traces.remove(m); this.cercle(c, R, couleur, .1); this.secouer(.1); }
  async rayonner(a: number, b: number, couleur: string): Promise<void> { const l = this.bornes(a, b); if (!l) return; const A = pos(l[0], .42), B = pos(l[1], .42), L = A.distanceTo(B); const faire = (r: number, c: string, o: number): T.Mesh => { const m = new T.Mesh(new T.CylinderGeometry(r, r, L, 10, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: o < 1 ? T.NormalBlending : T.NormalBlending })); m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.renderOrder = 12; this.effets.add(m); return m; }; const c1 = faire(.16, couleur, .55), c2 = faire(.06, "#ffffff", .999); this.trace(l[0], l[1], couleur, .06); this.secouer(.16); await this.anim(.55, (t) => { const s = t < .15 ? t / .15 : 1 - (t - .15) / .85 * .95; c1.scale.set(s * 1.4, 1, s * 1.4); c2.scale.set(s, 1, s); }); this.effets.remove(c1, c2); }
  async attaquer(id: number, cases: P[], ligne: boolean, type: string): Promise<void> {
    const a = this.acteurs.get(id); if (!a) return; if (this.brouillard) this.reveler(id); const d = this.jouer(a, "action"); const de = a.g.position.clone(); de.y = a.h * .55; const but = cases.at(-1);
    if (!but) { await this.anim(.35, () => {}); this.apres(a, Math.max(.1, d - .35)); return; }
    if (ligne) { const bouts = cases.filter((c, i) => { const s = cases[i + 1]; return !s || Math.sign(s.x - -(-de.x)) !== Math.sign(c.x - de.x) || Math.sign(s.y + de.z) !== Math.sign(c.y + de.z); }); await Promise.all(bouts.map(async (c) => { const o = new T.Mesh(new T.SphereGeometry(.13, 10, 8), new T.MeshBasicMaterial({ color: "#ffd9d0" })), v = pos(c, .45); this.effets.add(o); await this.anim(.12 + de.distanceTo(v) * .045, (t) => o.position.lerpVectors(de, v, t)); this.effets.remove(o); this.eclats(v, VERMILLON, 8); })); }
    else if (type === "mortier") await Promise.all(cases.map(async (c) => { const o = new T.Mesh(new T.SphereGeometry(.15, 10, 8), new T.MeshBasicMaterial({ color: "#1d2029" })), v = pos(c, .1); this.effets.add(o); await this.anim(.6, (t) => { o.position.lerpVectors(de, v, t); o.position.y += Math.sin(t * Math.PI) * 1.8; }); this.effets.remove(o); this.eclats(v, VERMILLON, 12); }));
    else { const v = pos(cases[0]!), q = a.g.position.clone(), m = v.clone().sub(q).multiplyScalar(.45); await this.anim(.4, (t) => { const k = t < .35 ? -t * .5 : Math.sin((t - .35) / .65 * Math.PI); a.g.position.set(q.x + m.x * k, 0, q.z + m.z * k); }); a.g.position.copy(q); for (const c of cases) this.eclats(pos(c, .3), VERMILLON, 6); }
    this.secouer(.1); this.apres(a, Math.max(.1, d - .5));
  }
  async sortir(u: Unite): Promise<void> { const a = this.ajouter(u); this.poussiere(u, "#cfd5e0", 12); if (!a.g.visible) return; this.secouer(.1); await this.anim(.5, (t) => { a.g.position.y = -1.3 * (1 - sortie(t)); }); }
  async rouler(id: number, chemin: P[], sorti: boolean): Promise<void> { const a = this.acteurs.get(id); if (!a) return; const l = sorti ? [...chemin, p(this.r + 3, chemin.at(-1)?.y ?? Math.round(-a.g.position.z))] : chemin; for (const c of l) { const de = a.g.position.clone(), v = pos(c); a.corps.rotation.y = Math.atan2(v.x - de.x, v.z - de.z); await this.anim(.32 * Math.max(1, de.distanceTo(v)), (t) => a.g.position.lerpVectors(de, v, t)); } if (sorti) { this.acteurs.delete(id); this.plan.remove(a.g); } }
  async effondrer(cases: P[]): Promise<void> { this.effacer("fissure"); const d = this.dalles; if (!d) return; this.secouer(.35); const m = new T.Matrix4(), ids = cases.map((c) => this.indexDalle.get(cle(c))!); await this.anim(.8, (t) => { ids.forEach((i, k) => { const c = cases[k]!; m.makeRotationFromEuler(new T.Euler(t * (k % 2 ? .5 : -.4), 0, t * (k % 3 - 1) * .5)).setPosition(c.x, -t * t * (5 + k % 3), -c.y); d.setMatrixAt(i, m); }); d.instanceMatrix.needsUpdate = true; }); ids.forEach((i) => { m.makeTranslation(0, -30, 0); d.setMatrixAt(i, m); }); d.instanceMatrix.needsUpdate = true; }
  reveler(id: number): void { const a = this.acteurs.get(id); if (!a) return; this.visibles.add(id); a.g.visible = true; }
  /** La brume retombe : les machines redeviennent invisibles. */
  voiler(): void { if (!this.brouillard) return; this.visibles.clear(); for (const a of this.acteurs.values()) if (a.genre === "machine") a.g.visible = false; }
  estVisible(id: number): boolean { return !this.brouillard || this.visibles.has(id); }
  bouclier(id: number, oui: boolean): void { const a = this.acteurs.get(id); if (a?.bouclier) { a.bouclier.visible = oui; (a.bouclier.material as T.MeshBasicMaterial).opacity = .26; a.bouclier.scale.setScalar(1); } }
  /** Un robot grisé a fini son tour. */
  fini(id: number, oui: boolean): void { const a = this.acteurs.get(id); a?.corps.traverse((o) => { const m = (o as T.Mesh).material as T.MeshStandardMaterial | undefined; if (m?.emissiveMap) { m.color.set(oui ? "#8d93a3" : "#ffffff"); m.emissiveIntensity = oui ? .02 : this.ciel.sombre ? .28 : .1; } }); }
  /** Remet chacun à sa place exacte après une suite d'animations. */
  ranger(e: Etat): void { for (const u of e.unites) { const a = this.acteurs.get(u.id); if (!a) { this.ajouter(u); continue; } a.g.position.copy(pos(u)); if (u.att?.v[0]) this.tourner(a, u.att.v[0]); if (a.pv !== u.pv) { a.pv = u.pv; this.barre(a); } } }
  hors(): boolean { return this.taches.size > 0; }
  feter(): void { for (const a of this.acteurs.values()) if (a.genre === "robot") this.jouer(a, "danse", true); }
  /** Une photo d'un robot ou d'une machine seul, sur fond transparent (affiches, portraits). */
  photo(u: Unite, w: number, h: number, buste: boolean): string { const garde = [...this.scene.children]; const fond = this.scene.background, fog = this.scene.fog; garde.forEach((o) => { if ((o as T.Group).isGroup) o.visible = false; }); this.scene.background = null; this.scene.fog = null; const a = this.ajouter(u); this.plan.remove(a.g); const g = new T.Group(); g.add(a.corps); this.scene.add(g); a.corps.rotation.y = -.45; const c = new T.PerspectiveCamera(20, w / h, .1, 30); const y = buste ? a.h * .74 : a.h * .52; c.position.set(0, y + .25, buste ? 1.85 * a.h : 4 * a.h); c.lookAt(0, y, 0); const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(w, h, false); r.outputColorSpace = T.SRGBColorSpace; r.render(this.scene, c); const s = r.domElement.toDataURL("image/png"); r.dispose(); this.scene.remove(g); this.acteurs.delete(u.id); garde.forEach((o) => { o.visible = true; }); this.scene.background = fond; this.scene.fog = fog; return s; }
}
export { carre };

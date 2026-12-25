// Chargement des modèles, matières communes et petits outils de rendu.
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneOs } from "three/examples/jsm/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Creature, Modele } from "../contenu/creatures.ts";

/** Valeurs partagées par toutes les matières : le temps et la force des reflets de lumière au sol. */
export const U = { temps: { value: 0 }, caustique: { value: 1 }, nage: { value: 0 } };
export interface Piece { morceaux: { geo: T.BufferGeometry; mat: T.Material }[]; taille: T.Vector3 }
export interface Bete { racine: T.Group; corps: T.Object3D; mix: T.AnimationMixer; actions: Record<string, T.AnimationAction>; rayon: number }

const CAUSTIQUE = /* glsl */`
float gpC(vec2 p, float t){ mat2 m = mat2(1.6,1.2,-1.2,1.6); float a = 0.0; vec2 q = p; for(int i=0;i<3;i++){ q += vec2(cos(t*.6+q.y*1.3), sin(t*.5+q.x*1.2))*.45; a += abs(sin(q.x)+cos(q.y)); q = m*q*.55+3.1; } return pow(clamp(1.35 - a*.3, 0.0, 1.0), 4.0); }`;
/** Ajoute les reflets mouvants de la surface (près du soleil) à une matière. */
export function eclairer<M extends T.Material>(m: M, force = 1): M {
  m.onBeforeCompile = (s) => {
    s.uniforms.uTemps = U.temps; s.uniforms.uCaus = U.caustique;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMonde; varying float vHaut;").replace("#include <fog_vertex>", `#include <fog_vertex>
      vec4 gpM = vec4(transformed,1.0);
      #ifdef USE_INSTANCING
        gpM = instanceMatrix * gpM;
      #endif
      gpM = modelMatrix * gpM; vMonde = gpM.xyz; vHaut = 1.0;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vMonde; uniform float uTemps; uniform float uCaus;${CAUSTIQUE}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * gpC(vMonde.xz*.55 + vMonde.y*.25, uTemps) * uCaus * ${force.toFixed(2)};`);
  };
  m.customProgramCacheKey = () => `eau${force}`; return m;
}
/** Une matière mate et légère à partir de celle du fichier. */
function matte(m: T.Material, force = 1): T.MeshLambertMaterial {
  const s = m as T.MeshStandardMaterial, l = new T.MeshLambertMaterial({ name: s.name, color: s.color?.clone() ?? new T.Color("#fff"), map: s.map ?? null, vertexColors: s.vertexColors, side: s.side });
  if (l.map) { l.map.colorSpace = T.SRGBColorSpace; l.map.anisotropy = 4; } return eclairer(l, force);
}
export class Ressources {
  private betes = new Map<string, { objet: T.Object3D; clips: T.AnimationClip[] }>(); private pieces = new Map<string, Piece>(); private communes = new Map<string, T.Material>(); private marin!: T.Object3D; halo!: T.Texture;
  static async charger(base: string, avance: (p: number) => void): Promise<Ressources> {
    const r = new Ressources(), l = new GLTFLoader(), incluses = (globalThis as { __RES?: Record<string, string> }).__RES; let n = 0;
    const [betes, decor, marin] = await Promise.all(["betes", "decor", "marin"].map(async (f) => { const g = await l.loadAsync(incluses?.[`modeles/${f}.glb`] ?? `${base}modeles/${f}.glb`); avance(++n / 3); return g; }));
    for (const o of betes!.scene.children) r.betes.set(o.name, { objet: o, clips: betes!.animations.filter((a) => a.name.startsWith(`${o.name}.`)) });
    for (const o of decor!.scene.children) r.pieces.set(o.name, r.aplatir(o));
    r.marin = marin!.scene.children[0]!; r.halo = halo(); return r;
  }
  private aplatir(o: T.Object3D): Piece {
    o.updateMatrixWorld(true); const m = new Map<T.Material, T.BufferGeometry[]>(), b = new T.Box3();
    o.traverse((x) => { if (!(x instanceof T.Mesh)) return; const g = new T.BufferGeometry(), s = x.geometry as T.BufferGeometry;
      for (const a of ["position", "normal", "uv"]) if (s.attributes[a]) { const q = s.attributes[a]!, f = new Float32Array(q.count * q.itemSize); for (let i = 0; i < q.count; i++) for (let k = 0; k < q.itemSize; k++) f[i * q.itemSize + k] = q.getComponent(i, k); g.setAttribute(a, new T.BufferAttribute(f, q.itemSize)); }
      if (s.index) g.setIndex([...s.index.array]); g.applyMatrix4(x.matrixWorld); const k = x.material as T.Material; m.set(k, [...(m.get(k) ?? []), g]); });
    const morceaux = [...m].map(([mat, l]) => { const geo = l.length > 1 ? mergeGeometries(l)! : l[0]!; geo.computeBoundingBox(); b.union(geo.boundingBox!); let c = this.communes.get(mat.name); if (!c) this.communes.set(mat.name, (c = matte(mat, .9))); return { geo, mat: c }; });
    return { morceaux, taille: b.getSize(new T.Vector3()) };
  }
  piece(nom: string): Piece { const p = this.pieces.get(nom); if (!p) throw new Error(`pièce ${nom}`); return p; }
  private dore?: T.Material;
  /** Un exemplaire seul d'une pièce du décor. Les coffres ont des ferrures dorées. */
  objet(nom: string, echelle = 1): T.Group {
    const g = new T.Group(); for (const m of this.piece(nom).morceaux) { let mat = m.mat; if (nom === "coffre") { if (!this.dore) { const d = eclairer((m.mat as T.MeshLambertMaterial).clone(), .3); (d as T.MeshLambertMaterial).color.set("#ffc46a"); this.dore = d; } mat = this.dore; } g.add(new T.Mesh(m.geo, mat)); } g.scale.setScalar(echelle); return g; }
  sousMarin(): { groupe: T.Group; helice: T.Object3D; peinture: T.MeshStandardMaterial } {
    const groupe = new T.Group(), o = this.marin.clone(true); let helice: T.Object3D = o, peinture!: T.MeshStandardMaterial; o.rotation.y = -Math.PI / 2; groupe.add(o);
    o.traverse((x) => { if (x.name === "helice") helice = x; if (!(x instanceof T.Mesh)) return; const s = x.material as T.MeshStandardMaterial;
      if (s.name === "Glass") x.material = new T.MeshStandardMaterial({ color: "#a8ecff", emissive: "#4fc8f0", emissiveIntensity: .7, roughness: .1 });
      else if (s.name === "Lights") x.material = new T.MeshStandardMaterial({ color: "#fff6d8", emissive: "#fff0b8", emissiveIntensity: 1.6 });
      else { const n = eclairer(new T.MeshStandardMaterial({ color: s.name === "Sub" ? "#ffb400" : "#c98a35", roughness: .42, metalness: s.name === "Sub" ? .05 : .6 }), .35); x.material = n; if (s.name === "Sub") peinture = n; } });
    garnir(groupe, peinture); return { groupe, helice, peinture };
  }
  bete(modele: Modele, c?: Creature): Bete {
    const s = this.betes.get(modele)!, corps = cloneOs(s.objet), racine = new T.Group(), dedans = new T.Group(); corps.position.set(0, 0, 0); dedans.add(corps); racine.add(dedans); if (modele === "ange") dedans.rotation.y = -Math.PI / 2;
    const vus = new Map<string, T.Material>(); let i = 0;
    corps.traverse((x) => { if (!(x instanceof T.Mesh)) return; x.frustumCulled = false; const o = x.material as T.MeshStandardMaterial; let m = vus.get(o.name) as T.MeshLambertMaterial | undefined;
      if (!m) { m = matte(o, .3); const t = c?.teintes[i]; if (t) m.color.set(t); if (c?.lueur) { m.emissive.set(c.lueur); m.emissiveIntensity = i === 0 ? .28 : .5; } if (/Light/.test(o.name) && !/Angler/.test(o.name)) { m.emissive.set("#bff4ff"); m.emissiveIntensity = 2.2; } vus.set(o.name, m); i++; } x.material = m; });
    const mix = new T.AnimationMixer(corps), actions: Record<string, T.AnimationAction> = {}; for (const a of s.clips) actions[a.name.split(".")[1]!] = mix.clipAction(a); actions.nage?.play();
    racine.updateMatrixWorld(true); const b = new T.Box3().setFromObject(corps), rayon = Math.max(...b.getSize(new T.Vector3()).toArray()) / 2, k = c?.taille ?? 1; const m = b.getCenter(new T.Vector3()); dedans.position.sub(m); racine.scale.setScalar(k);
    return { racine, corps, mix, actions, rayon: rayon * k };
  }
  /** Un poisson figé, pour les bancs (des dizaines d'exemplaires d'un coup). */
  fige(modele: Modele): T.BufferGeometry {
    const o = this.betes.get(modele)!.objet; o.updateMatrixWorld(true); const l: T.BufferGeometry[] = [];
    o.traverse((x) => { if (!(x instanceof T.Mesh)) return; const s = x.geometry as T.BufferGeometry, q = s.attributes.position!, f = new Float32Array(q.count * 3), v = new T.Vector3(), c = new Float32Array(q.count * 3), k = (x.material as T.MeshStandardMaterial).color;
      for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); if (x instanceof T.SkinnedMesh) x.applyBoneTransform(i, v); v.applyMatrix4(x.matrixWorld); f.set([v.x, v.y, v.z], i * 3); c.set([k.r, k.g, k.b], i * 3); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(f, 3)); g.setAttribute("color", new T.BufferAttribute(c, 3)); if (s.index) g.setIndex([...s.index.array]); l.push(g.toNonIndexed()); });
    const g = mergeGeometries(l)!; g.computeBoundingBox(); const m = g.boundingBox!.getCenter(new T.Vector3()); g.translate(-m.x, -m.y, -m.z); g.computeVertexNormals(); return g;
  }
}
/** Le grappin de la pince : un moyeu en laiton et trois doigts articulés, tournés vers +y. `ouvrir(k)` : 0 fermé, 1 grand ouvert. */
export function grappin(): { groupe: T.Group; ouvrir(k: number): void } {
  const g = new T.Group(), l = eclairer(new T.MeshStandardMaterial({ color: "#d79a3f", roughness: .32, metalness: .55, emissive: "#4a2c08", emissiveIntensity: .5 }), .35), n = eclairer(new T.MeshStandardMaterial({ color: "#56666f", roughness: .45, metalness: .45, emissive: "#1c2830", emissiveIntensity: .6 }), .35), doigts: T.Group[] = [];
  const met = (o: T.Object3D, geo: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0, rx = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.rotation.x = rx; o.add(q); };
  met(g, new T.CylinderGeometry(.26, .16, .34, 20), l); met(g, new T.TorusGeometry(.25, .055, 8, 24), n, 0, .15, 0, Math.PI / 2); met(g, new T.CylinderGeometry(.09, .12, .3, 14), n, 0, -.28);
  const courbe = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(.36, .16, 0), new T.Vector3(.58, .58, 0), new T.Vector3(.44, 1.02, 0), new T.Vector3(.2, 1.24, 0)]);
  for (let i = 0; i < 3; i++) { const tour = new T.Group(), d = new T.Group(); tour.rotation.y = i / 3 * Math.PI * 2; d.position.set(.2, .14, 0); met(d, new T.TubeGeometry(courbe, 18, .075, 8), l); met(d, new T.SphereGeometry(.12, 12, 8), n); met(d, new T.SphereGeometry(.105, 12, 8), n, .5, .42); met(d, new T.ConeGeometry(.1, .3, 10), n, .15, 1.3, 0); tour.add(d); g.add(tour); doigts.push(d); }
  return { groupe: g, ouvrir: (k) => { for (const d of doigts) d.rotation.z = -.62 * k + .1; } };
}
/** Complète le sous-marin : tourelle, périscope, hublots, cerclages, dérive et rivets, calés sur les dimensions de la coque. */
function garnir(g: T.Group, peinture: T.Material): void {
  g.updateMatrixWorld(true); const c = g.getObjectByName("coque")!, b = new T.Box3().setFromObject(c), t = b.getSize(new T.Vector3()), m = b.getCenter(new T.Vector3()), l = eclairer(new T.MeshStandardMaterial({ color: "#c98a35", roughness: .35, metalness: .55 }), .35), v = new T.MeshStandardMaterial({ color: "#a8ecff", emissive: "#4fc8f0", emissiveIntensity: .8, roughness: .1 }), n = new T.MeshStandardMaterial({ color: "#3b4a52", roughness: .6, metalness: .3 });
  // Rayon de la coque à un endroit donné : on lance un rayon vers elle plutôt que de le deviner.
  const vise = new T.Raycaster(), touche = (o: T.Vector3, d: T.Vector3): T.Vector3 => { vise.set(o, d); return vise.intersectObject(c, true)[0]?.point ?? o.clone().addScaledVector(d, .4); }, X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0);
  const met = (geo: T.BufferGeometry, mat: T.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  const haut = touche(new T.Vector3(m.x, b.max.y + 3, m.z - t.z * .06), Y.clone().negate()), h = haut.y;
  met(new T.CylinderGeometry(.33, .4, .5, 20), peinture, m.x, h + .16, haut.z); met(new T.TorusGeometry(.345, .05, 8, 24), l, m.x, h + .42, haut.z, Math.PI / 2); met(new T.SphereGeometry(.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), l, m.x, h + .4, haut.z); met(new T.TorusGeometry(.14, .03, 6, 16), n, m.x, h + .72, haut.z, Math.PI / 2);
  met(new T.CylinderGeometry(.055, .055, .85, 10), l, m.x + .16, h + .75, haut.z + .42); met(new T.CylinderGeometry(.085, .085, .32, 12), l, m.x + .16, h + 1.18, haut.z + .34, Math.PI / 2); met(new T.CircleGeometry(.065, 14), v, m.x + .16, h + 1.18, haut.z + .175, 0, Math.PI);
  for (const s of [-1, 1]) for (const k of [-.24, .02, .26]) { const p = touche(new T.Vector3(m.x + s * 4, m.y + t.y * .1, m.z + k * t.z), X.clone().multiplyScalar(-s)); met(new T.TorusGeometry(.17, .045, 8, 22), l, p.x, p.y, p.z, 0, Math.PI / 2); met(new T.CircleGeometry(.16, 20), v, p.x + s * .012, p.y, p.z, 0, s * Math.PI / 2); }
  const ar = b.max.z, y = m.y + t.y * .1; for (const [q, w] of [[0, 1], [Math.PI / 2, .8], [-Math.PI / 2, .8]] as const) { const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(.75, 0); f.lineTo(.85, .7 * w); f.lineTo(.45, .7 * w); f.closePath(); const o = new T.Mesh(new T.ExtrudeGeometry(f, { depth: .07, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 2 }), peinture), pi = new T.Group(); o.rotation.y = -Math.PI / 2; o.position.set(.035, .42, -.75); pi.add(o); pi.rotation.z = q; pi.position.set(m.x, y, ar + .05); g.add(pi); }
  const rivet = new T.SphereGeometry(.032, 8, 6); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; met(rivet, l, m.x + Math.cos(a) * .37, h + .06, haut.z + Math.sin(a) * .37); }
}
function halo(): T.Texture { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); }
export const bruit2 = (x: number, y: number): number => { const h = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
/** Écriture tournée vers la caméra (nombres de la règle, étiquettes dans le monde). */
export function ecriteau(t: string, couleur = "#fff", taille = 1): T.Sprite {
  const c = document.createElement("canvas"), x = c.getContext("2d")!; x.font = "700 84px 'DM Sans', sans-serif"; c.width = Math.ceil(x.measureText(t).width) + 40; c.height = 116; x.font = "700 84px 'DM Sans', sans-serif"; x.textBaseline = "middle"; x.lineWidth = 14; x.strokeStyle = "rgba(4,20,32,.85)"; x.lineJoin = "round"; x.strokeText(t, 20, 62); x.fillStyle = couleur; x.fillText(t, 20, 62);
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: m, transparent: true, depthWrite: false, fog: false })); s.scale.set(taille * c.width / c.height, taille, 1); return s;
}

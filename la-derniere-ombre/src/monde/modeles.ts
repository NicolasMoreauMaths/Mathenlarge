import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { COUCHES, garnir, salir } from "./outils.ts";

declare const __RES__: string;
/** Dans la version « un seul fichier », tout est déjà dans la page. */
const incluses = (window as unknown as { __RES?: Record<string, string> }).__RES;
export const ressource = (nom: string) => incluses?.[nom] ?? __RES__ + nom;
export async function octets(nom: string): Promise<ArrayBuffer> {
  const i = incluses?.[nom]; if (i) { const b = atob(i.slice(i.indexOf(",") + 1)), t = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) t[k] = b.charCodeAt(k); return t.buffer; }
  const r = await fetch(__RES__ + nom); if (!r.ok) throw new Error(nom); return r.arrayBuffer();
}
const lecteur = new GLTFLoader(), lire = async (n: string) => lecteur.parseAsync(await octets(`modeles/${n}.glb`), "");

/** Les images d'habillage : papiers, matières, coups de pinceau. */
export const images = new Map<string, HTMLImageElement>(); const PAPIERS = ["page", "feuille", "note", "carton", "ardoise", "trait-large", "trait-carre", "tache", "griffures", "craie"] as const;
async function image(n: string): Promise<void> { const i = new Image(); i.src = ressource(`habillage/${n}.webp`); await i.decode(); images.set(n, i); }
export function texture(n: string): THREE.Texture { const t = new THREE.Texture(images.get(n)!); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; }
/** Les objets d'énigme et le décor, tirés de modèles libres (atelier/objets.py). Chacun arrive dans son propre groupe, que l'on place et tourne à volonté. */
const objets = new Map<string, THREE.Object3D>();
export function objet(nom: string, x = 0, y = 0, z = 0, k: number | readonly [number, number, number] = 1, cap = 0): THREE.Group { const o = objets.get(nom); if (!o) throw new Error(`objet ${nom}`); const g = new THREE.Group(); g.add(o.clone()); g.position.set(x, y, z); if (typeof k === "number") g.scale.setScalar(k); else g.scale.set(...k); g.rotation.y = cap; return g; }
/** Fond des objets immobiles en un seul maillage par matière. */
export function fondre(tas: readonly THREE.Object3D[]): THREE.Group {
  const r = new THREE.Group(), par = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const o of tas) { o.updateMatrixWorld(true); o.traverse((y) => { const x = y as THREE.Mesh; if (!x.isMesh) return; const g = new THREE.BufferGeometry(); for (const n of ["position", "normal", "uv"]) { const a = x.geometry.getAttribute(n), t = n === "uv" ? 2 : 3, d = new Float32Array(x.geometry.getAttribute("position").count * t); if (a) for (let i = 0; i < a.count; i++) for (let j = 0; j < t; j++) d[i * t + j] = a.getComponent(i, j); g.setAttribute(n, new THREE.BufferAttribute(d, t)); } g.setIndex([...x.geometry.index!.array]); g.applyMatrix4(x.matrixWorld); const m = x.material as THREE.Material, l = par.get(m); if (l) l.push(g); else par.set(m, [g]); }); }
  for (const [m, l] of par) { const x = new THREE.Mesh(mergeGeometries(l), m); x.castShadow = !m.transparent; x.receiveShadow = true; r.add(x); } return r;
}

export const AVATARS = ["female-f", "male-a", "female-b", "male-f", "female-a", "male-e", "female-c"] as const;
export type NomAvatar = (typeof AVATARS)[number];

/** Un personnage : modèle arrondi de Kenney, remis aux proportions d'un avatar de jeu en blocs (petite tête, torse carré, longues jambes). */
export class Avatar {
  readonly objet = new THREE.Group(); readonly corps: THREE.Object3D; private mixeur: THREE.AnimationMixer; private gestes = new Map<string, THREE.AnimationAction>(); private actuel = ""; private bras: [THREE.Object3D, THREE.Quaternion, number][];
  constructor(modele: THREE.Object3D, gestes: THREE.AnimationClip[]) {
    this.corps = modele; const os = (n: string) => modele.getObjectByName(n)!, T = [1.15, 1.45, .95] as const;
    for (const l of ["leg-left", "leg-right"]) os(l).scale.set(1.08, 1.9, 1); os("torso").scale.set(...T); os("head").scale.set(.66 / T[0], .66 / T[1], .66 / T[2]);
    modele.scale.setScalar(1.55); modele.position.y = .16 * 1.55; this.objet.add(modele);
    modele.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const s = m.material as THREE.MeshStandardMaterial; s.roughness = .5; });
    this.mixeur = new THREE.AnimationMixer(modele); for (const g of gestes) { const a = this.mixeur.clipAction(g); this.gestes.set(g.name, a); }
    this.bras = ([["arm-left", -.42], ["arm-right", .42]] as const).map(([n, a]) => [os(n), os(n).quaternion.clone(), a]); this.faire("idle", 0);
  }
  faire(nom: string, fondu = .16, vitesse = 1): void {
    const a = this.gestes.get(nom); if (!a) return; a.timeScale = vitesse; if (nom === this.actuel) return;
    const avant = this.gestes.get(this.actuel); a.reset().play(); if (avant && fondu) a.crossFadeFrom(avant, fondu, false); else avant?.stop(); this.actuel = nom;
  }
  os(n: string): THREE.Object3D { return this.corps.getObjectByName(n)!; }
  /** Les gestes d'origine écartent les bras : on les ramène le long du corps, comme sur un avatar en blocs. Le mixeur ne réécrit pas un os dont
   *  la pose ne change pas (« sit ») : sans revenir d'abord à sa valeur, la correction s'ajouterait à chaque image et les bras tourneraient sans fin. */
  bouger(dt: number): void { for (const [o, q] of this.bras) o.quaternion.copy(q); this.mixeur.update(dt); const serrer = ["idle", "walk", "sprint", "sit"].includes(this.actuel); for (const [o, q, a] of this.bras) { q.copy(o.quaternion); if (serrer) o.rotateZ(a); } }
}

export class Modeles {
  meubles = new Map<string, THREE.Mesh>(); squelette!: THREE.Object3D; /** La main de l'élève, son téléphone, sa manche. */ main!: THREE.Object3D; private gestes: THREE.AnimationClip[] = []; private avatars = new Map<string, Promise<THREE.Object3D>>();
  /** « plus » : les objets et les gestes de la deuxième histoire ; « colle » : ceux de la troisième en plus. */
  async charger(avance: (k: number) => void, plus: boolean | "colle" = false): Promise<void> {
    let n = 0; const suivi = <T>(p: Promise<T>) => p.then((x) => { avance(++n / 6); return x; });
    const [m, g, q, b, k] = await Promise.all([suivi(lire("meubles")), suivi(lire("gestes")), suivi(lire("squelette")), suivi(lire("objets")), suivi(lire("main")), suivi(Promise.all([...PAPIERS, ...COUCHES.filter(Boolean)].map(image)))]);
    const [b2, g2, b3] = plus ? await Promise.all([lire("objets2"), lire("gestes2"), plus === "colle" ? lire("objets3") : null]) : [null, null, null]; garnir(images); this.main = k.scene; const vus = new Set<THREE.Material>();
    for (const o of [...b.scene.children, ...(b2?.scene.children ?? []), ...(b3?.scene.children ?? [])]) { objets.set(o.name, o); o.traverse((y) => { const x = y as THREE.Mesh; if (!x.isMesh) return; const a = x.material as THREE.MeshStandardMaterial; x.castShadow = !a.transparent; x.receiveShadow = true; if (vus.has(a)) return; vus.add(a); if (a.transparent) a.depthWrite = false; else salir(a, a.name === "horloge" ? .3 : .5); }); }
    for (const o of [...m.scene.children]) { const x = o as THREE.Mesh; x.castShadow = x.receiveShadow = true; this.meubles.set(x.name, x); }
    // Le squelette du kit est orangé : on lui rend une couleur d'os.
    this.squelette = q.scene; this.squelette.traverse((o) => { const x = o as THREE.Mesh; if (!x.isMesh) return; x.castShadow = x.receiveShadow = true; const a = x.material as THREE.MeshStandardMaterial; a.roughness = .55; a.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\nfloat os=dot(diffuseColor.rgb,vec3(.36,.5,.14));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.95,.82)*min(1.,os*1.75),.88);"); }; });
    // Les jambes sont plus longues que dans le modèle : on garde les rotations, pas les changements de taille.
    this.gestes = [...g.animations, ...(g2?.animations ?? [])]; for (const a of this.gestes) a.tracks = a.tracks.filter((t) => !t.name.endsWith(".scale"));
  }
  async avatar(nom: string): Promise<Avatar> {
    let p = this.avatars.get(nom); if (!p) this.avatars.set(nom, (p = lire(`avatar-${nom}`).then((g) => g.scene)));
    const { clone } = await import("three/addons/utils/SkeletonUtils.js"); return new Avatar(clone(await p), this.gestes);
  }
  meuble(nom: string, x: number, y: number, z: number, cap = 0, k = 1): THREE.Mesh { const m = this.meubles.get(nom)!.clone(); m.scale.multiplyScalar(k); m.position.multiplyScalar(k).applyAxisAngle(new THREE.Vector3(0, 1, 0), cap).add(new THREE.Vector3(x, y, z)); m.rotation.y = cap; return m; }
}

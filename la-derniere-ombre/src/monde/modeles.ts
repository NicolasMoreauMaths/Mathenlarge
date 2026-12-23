import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

declare const __RES__: string;
/** Dans la version « un seul fichier », tout est déjà dans la page. */
const incluses = (window as unknown as { __RES?: Record<string, string> }).__RES;
export const ressource = (nom: string) => incluses?.[nom] ?? __RES__ + nom;
export async function octets(nom: string): Promise<ArrayBuffer> {
  const i = incluses?.[nom]; if (i) { const b = atob(i.slice(i.indexOf(",") + 1)), t = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) t[k] = b.charCodeAt(k); return t.buffer; }
  const r = await fetch(__RES__ + nom); if (!r.ok) throw new Error(nom); return r.arrayBuffer();
}
const lecteur = new GLTFLoader(), lire = async (n: string) => lecteur.parseAsync(await octets(`modeles/${n}.glb`), "");

export const AVATARS = ["female-f", "male-a", "female-b", "male-f", "female-a", "male-e", "female-c", "robot", "female-e", "zombie"] as const;
export type NomAvatar = (typeof AVATARS)[number];

/** Un personnage : modèle arrondi de Kenney, remis aux proportions d'un avatar de jeu en blocs (petite tête, torse carré, longues jambes). */
export class Avatar {
  readonly objet = new THREE.Group(); readonly corps: THREE.Object3D; private mixeur: THREE.AnimationMixer; private gestes = new Map<string, THREE.AnimationAction>(); private actuel = "";
  constructor(modele: THREE.Object3D, gestes: THREE.AnimationClip[]) {
    this.corps = modele; const os = (n: string) => modele.getObjectByName(n)!, T = [1.15, 1.45, .95] as const;
    for (const l of ["leg-left", "leg-right"]) os(l).scale.set(1.08, 1.9, 1); os("torso").scale.set(...T); os("head").scale.set(.66 / T[0], .66 / T[1], .66 / T[2]);
    modele.scale.setScalar(1.55); modele.position.y = .16 * 1.55; this.objet.add(modele);
    modele.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const s = m.material as THREE.MeshStandardMaterial; s.roughness = .5; });
    this.mixeur = new THREE.AnimationMixer(modele); for (const g of gestes) { const a = this.mixeur.clipAction(g); if (["jump", "pick-up", "emote-yes"].includes(g.name)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } this.gestes.set(g.name, a); }
    this.faire("idle", 0);
  }
  faire(nom: string, fondu = .16, vitesse = 1): void {
    const a = this.gestes.get(nom); if (!a) return; a.timeScale = vitesse; if (nom === this.actuel) return;
    const avant = this.gestes.get(this.actuel); a.reset().play(); if (avant && fondu) a.crossFadeFrom(avant, fondu, false); else avant?.stop(); this.actuel = nom;
  }
  os(n: string): THREE.Object3D { return this.corps.getObjectByName(n)!; }
  /** Les gestes d'origine écartent les bras : on les ramène le long du corps, comme sur un avatar en blocs. */
  bouger(dt: number): void { this.mixeur.update(dt); if (["idle", "walk", "sprint"].includes(this.actuel)) { this.os("arm-left").rotateZ(-.42); this.os("arm-right").rotateZ(.42); } }
}

export class Modeles {
  meubles = new Map<string, THREE.Mesh>(); chat!: THREE.Object3D; lapin!: THREE.Object3D; squelette!: THREE.Object3D; chatGestes: THREE.AnimationClip[] = []; private gestes: THREE.AnimationClip[] = []; private avatars = new Map<string, Promise<THREE.Object3D>>();
  async charger(avance: (k: number) => void): Promise<void> {
    let n = 0; const suivi = <T>(p: Promise<T>) => p.then((x) => { avance(++n / 5); return x; });
    const [m, c, l, g, q] = await Promise.all([suivi(lire("meubles")), suivi(lire("chat")), suivi(lire("lapin")), suivi(lire("gestes")), suivi(lire("squelette"))]);
    for (const o of [...m.scene.children]) { const x = o as THREE.Mesh; x.castShadow = x.receiveShadow = true; this.meubles.set(x.name, x); }
    this.chat = c.scene; this.lapin = l.scene; this.chatGestes = c.animations; for (const b of [this.chat, this.lapin]) b.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) { x.castShadow = x.receiveShadow = true; (x.material as THREE.MeshStandardMaterial).roughness = .5; } });
    // Le squelette du kit est orangé : on lui rend une couleur d'os.
    this.squelette = q.scene; this.squelette.traverse((o) => { const x = o as THREE.Mesh; if (!x.isMesh) return; x.castShadow = x.receiveShadow = true; const a = x.material as THREE.MeshStandardMaterial; a.roughness = .55; a.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\nfloat os=dot(diffuseColor.rgb,vec3(.36,.5,.14));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.95,.82)*min(1.,os*1.75),.88);"); }; });
    // Les jambes sont plus longues que dans le modèle : on garde les rotations, pas les changements de taille.
    this.gestes = g.animations; for (const a of this.gestes) a.tracks = a.tracks.filter((t) => !t.name.endsWith(".scale"));
  }
  async avatar(nom: string): Promise<Avatar> {
    let p = this.avatars.get(nom); if (!p) this.avatars.set(nom, (p = lire(`avatar-${nom}`).then((g) => g.scene)));
    const { clone } = await import("three/addons/utils/SkeletonUtils.js"); return new Avatar(clone(await p), this.gestes);
  }
  meuble(nom: string, x: number, y: number, z: number, cap = 0, k = 1): THREE.Mesh { const m = this.meubles.get(nom)!.clone(); m.scale.multiplyScalar(k); m.position.multiplyScalar(k).applyAxisAngle(new THREE.Vector3(0, 1, 0), cap).add(new THREE.Vector3(x, y, z)); m.rotation.y = cap; return m; }
}

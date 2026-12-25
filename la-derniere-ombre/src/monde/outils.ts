import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { boite } from "../plan.ts";
import type { Boite } from "../plan.ts";

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const borne = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const doux = (t: number) => { t = borne(t, 0, 1); return t * t * (3 - 2 * t); };

/** Les couleurs du collège, la nuit : des verts et des gris fanés, quelques rouges. */
export const COULEURS: Record<string, number> = {
  mur: 0x8b9a8e, bas: 0x2f5650, bande: 0x9c8640, plinthe: 0x171d1e, sol: 0x5d6263, sol2: 0x474d50, plafond: 0x4b5252, casier: 0x3d6480, casier2: 0x35566f, bois: 0x7d5230, porte: 0xa8875c, bois2: 0x553620, fer: 0x5a646b, fonce: 0x22282c, noir: 0x0c0e11, blanc: 0xd8dcd2, creme: 0xcfc3a2, rouge: 0xa32a24, vert: 0x2d7a4c, jaune: 0xc79a2c, bleu: 0x35608f, violet: 0x5a3f8a, orange: 0xb5622b, ardoise: 0x1c332b, eau: 0x4fb7e8, verre: 0x9fc4c8,
};
/** Salit les murs : taches, coulures et poussière calculées d'après la position. */
const SALE = `
float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float br(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/** Les vraies matières (mur, métal, bois, plafond, sol), empilées dans une seule texture : tout le décor se dessine d'un coup. */
export const COUCHES = ["", "mur", "metal", "bois", "plafond", "sol"] as const; const PAS = [[1, 1], [6, 3.1], [1.5, 1.5], [1.1, 1.1], [1, 1], [1.2, 1.2]] as const, grain: { value: THREE.DataArrayTexture | null } = { value: null };
const MATIERE: Record<string, number> = { mur: 1, bas: 1, bande: 1, blanc: 1, plinthe: 2, casier: 2, casier2: 2, fer: 2, fonce: 2, noir: 2, rouge: 2, bleu: 2, bois: 3, porte: 3, bois2: 3, plafond: 4, sol: 5 };
export function garnir(images: Map<string, HTMLImageElement>): void {
  const N = 512, t = new Uint8Array(N * N * 4 * COUCHES.length).fill(204), e = document.createElement("canvas"); e.width = e.height = N; const c = e.getContext("2d", { willReadFrequently: true })!;
  COUCHES.forEach((n, i) => { if (!n) return; c.drawImage(images.get(n)!, 0, 0, N, N); t.set(c.getImageData(0, 0, N, N).data, i * N * N * 4); });
  const a = new THREE.DataArrayTexture(t, N, N, COUCHES.length); a.format = THREE.RGBAFormat; a.wrapS = a.wrapT = THREE.RepeatWrapping; a.minFilter = THREE.LinearMipmapLinearFilter; a.magFilter = THREE.LinearFilter; a.generateMipmaps = true; a.anisotropy = 4; a.needsUpdate = true; grain.value = a;
}
/** Donne à chaque face sa matière et sa place dans l'image, à l'échelle du décor. */
export function habiller(g: THREE.BufferGeometry, c: string): THREE.BufferGeometry {
  const p = g.getAttribute("position"), q = g.getAttribute("normal"), n = p.count, k = MATIERE[c.split(":")[0]!] ?? 0, u = new Float32Array(n * 2), l = new Float32Array(n).fill(k), [pu, pv] = PAS[k]!;
  for (let i = 0; i < n; i++) { const a = Math.abs(q.getX(i)), b = Math.abs(q.getY(i)), d = Math.abs(q.getZ(i)); u[i * 2] = (a > b && a > d ? p.getZ(i) : p.getX(i)) / pu; u[i * 2 + 1] = -(b > a && b > d ? p.getZ(i) : p.getY(i)) / pv; }
  g.setAttribute("aUv", new THREE.BufferAttribute(u, 2)); g.setAttribute("aCouche", new THREE.BufferAttribute(l, 1)); return g;
}
export function salir<T extends THREE.MeshStandardMaterial>(m: T, k: number, matieres = false): T {
  m.onBeforeCompile = (h) => {
    if (matieres) { h.uniforms.grain = grain; h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aUv;attribute float aCouche;varying vec3 vGrain;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGrain=vec3(aUv,aCouche);"); h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nuniform highp sampler2DArray grain;varying vec3 vGrain;").replace("#include <color_fragment>", "#include <color_fragment>\nvec3 gr=texture(grain,vec3(vGrain.xy,floor(vGrain.z+.5))).rgb;diffuseColor.rgb*=gr*1.25;"); }
    h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSale;").replace("#include <project_vertex>", `#include <project_vertex>
vec4 qs=vec4(transformed,1.);
#ifdef USE_INSTANCING
qs=instanceMatrix*qs;
#endif
vSale=(modelMatrix*qs).xyz;`);
    h.fragmentShader = h.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vSale;${SALE}`).replace("#include <color_fragment>", `#include <color_fragment>
float ta=br(vSale*1.3)*.6+br(vSale*4.1)*.4,co=br(vec3(vSale.x*5.,vSale.y*.55,vSale.z*5.)),po=br(vSale*23.);
diffuseColor.rgb*=1.-${k.toFixed(2)}*(smoothstep(.42,.8,ta)*.75+smoothstep(.55,.85,co)*.5+po*.22);`).replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+(ta-.5)*.5${matieres ? "+(.8-gr.r)*.5" : ""},.2,1.);`);
  }; m.customProgramCacheKey = () => `sale${k}${matieres}`; return m;
}
export const plastique = salir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 }), .55, true);
export const neon = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
/** Ne se voit pas, mais arrête la lumière. */
export const invisible = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });

export function peindre(g: THREE.BufferGeometry, c: number | string): THREE.BufferGeometry {
  const k = new THREE.Color(typeof c === "string" ? COULEURS[c]! : c), n = g.getAttribute("position").count, t = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(t, i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(t, 3)); return g;
}
const TENON = new THREE.CylinderGeometry(.15, .15, .06, 14, 1).translate(0, .03, 0); // le petit rond des briques
interface Options { r?: number; tenons?: boolean; solide?: boolean; neon?: boolean; ombre?: boolean; tourne?: number }

/** Assemble des blocs, puis les fond en quelques maillages : beaucoup de détails, peu de travail pour le téléphone. */
export class Chantier {
  readonly groupe = new THREE.Group(); private tas = new Map<string, THREE.BufferGeometry[]>(); private tenons: { m: THREE.Matrix4; c: THREE.Color }[] = [];
  private solides: Boite[];
  constructor(solides: Boite[]) { this.solides = solides; }
  geo(g: THREE.BufferGeometry, cle = "ombre"): void { const x = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(x.attributes)) if (!["position", "normal", "color", "aUv", "aCouche"].includes(a)) x.deleteAttribute(a); if (!x.getAttribute("aUv")) habiller(x, ""); const t = this.tas.get(cle); if (t) t.push(x); else this.tas.set(cle, [x]); }
  /** Un bloc posé en y, centré en x et z. */
  bloc(x: number, y: number, z: number, l: number, h: number, p: number, c: string, o: Options = {}): void {
    const r = o.r ?? .05, g = r > 0 ? new RoundedBoxGeometry(l, h, p, 2, Math.min(r, l / 2.01, h / 2.01, p / 2.01)) : new THREE.BoxGeometry(l, h, p, 1, 1, Math.ceil(p / 2.5)); if (o.tourne) g.rotateY(o.tourne);
    this.geo(habiller(peindre(g.translate(x, y + h / 2, z), c), c), o.neon ? "neon" : o.ombre === false ? "plat" : "ombre"); if (o.solide !== false) this.solides.push(boite(x, y, z, l, h, p)); if (o.tenons) this.semer(x, y + h, z, l, p, c);
  }
  semer(x: number, y: number, z: number, l: number, p: number, c: string): void {
    const nx = Math.max(1, Math.floor(l / .5)), nz = Math.max(1, Math.floor(p / .5)), k = new THREE.Color(COULEURS[c]!); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) this.tenons.push({ m: new THREE.Matrix4().makeTranslation(x + (i - (nx - 1) / 2) * .5, y, z + (j - (nz - 1) / 2) * .5), c: k });
  }
  finir(): THREE.Group {
    for (const [cle, t] of this.tas) { const m = new THREE.Mesh(mergeGeometries(t), cle === "neon" ? neon : plastique); m.castShadow = cle === "ombre"; m.receiveShadow = cle !== "neon"; this.groupe.add(m); }
    if (this.tenons.length) { const m = new THREE.InstancedMesh(TENON, salir(new THREE.MeshStandardMaterial({ roughness: .55 }), .5), this.tenons.length); this.tenons.forEach((t, i) => { m.setMatrixAt(i, t.m); m.setColorAt(i, t.c); }); m.receiveShadow = true; m.name = "tenons"; this.groupe.add(m); }
    return this.groupe;
  }
}

/* ── Écriture dans le décor ── */
export const POLICE = '"Special Elite", "Courier New", monospace', MAIN = '"Caveat Brush", cursive', GRAS = '"Archivo Black", Archivo, sans-serif';
export function toile(l: number, h: number, dessin: (c: CanvasRenderingContext2D, l: number, h: number) => void): THREE.CanvasTexture {
  const e = document.createElement("canvas"); e.width = l; e.height = h; dessin(e.getContext("2d")!, l, h); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function jeter(o: THREE.Object3D): void { o.removeFromParent(); o.traverse((x) => { const m = x as THREE.Mesh; if (x instanceof THREE.Sprite) { x.material.map?.dispose(); x.material.dispose(); } else if (m.isMesh) m.geometry.dispose(); }); }
let halo: THREE.Texture | null = null;
/** Un halo doux autour des lampes. */
export function lueur(c: number, taille: number, force = .7): THREE.Sprite {
  halo ??= toile(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,255,255,.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: force })); s.scale.setScalar(taille); return s;
}

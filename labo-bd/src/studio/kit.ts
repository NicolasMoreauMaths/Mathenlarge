// Charge et place les modèles libres (Kenney, Quaternius : licence CC0). Unités : le mètre. Un objet posé a ses pieds en y = 0.
import * as THREE from "three";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MTLLoader } from "three/addons/loaders/MTLLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { GLOW } from "./ink.ts";

export type Index = Record<string, Record<string, string>>;
export const kitIndex: { packs: Index } = { packs: {} };
export interface Model { root: THREE.Object3D; clips: THREE.AnimationClip[] }
const models = new Map<string, Promise<Model>>();

async function read(url: string): Promise<Model> {
  const ext = url.split(".").pop()!.toLowerCase(), dir = url.slice(0, url.lastIndexOf("/") + 1);
  if (ext === "glb" || ext === "gltf") { const g = await new GLTFLoader().loadAsync(url); return { root: g.scene, clips: g.animations }; }
  if (ext === "fbx") { const o = await new FBXLoader().loadAsync(url); return { root: o, clips: o.animations }; }
  const mtl = await new MTLLoader().setPath(dir).loadAsync(decodeURIComponent(url.slice(dir.length)).replace(/\.obj$/i, ".mtl")).catch(() => null);
  const loader = new OBJLoader(); if (mtl) {
    mtl.preload(); loader.setMaterials(mtl);
    // Les fichiers de Quaternius rangent des couleurs linéaires là où le format attend du sRGB : sans ça, tout est trop sombre.
    if (url.includes("/low")) for (const m of Object.values(mtl.materials)) (m as THREE.MeshPhongMaterial).color.convertLinearToSRGB();
  }
  return { root: await loader.loadAsync(url), clips: [] };
}
/** `nom` : « paquet/modèle ». Rend toujours une copie. */
export async function load(name: string): Promise<Model> {
  const [pack, item] = name.split("/") as [string, string], url = kitIndex.packs[pack]?.[item];
  if (!url) throw new Error(`Modèle inconnu : ${name}`);
  if (!models.has(name)) models.set(name, read(url));
  const m = await models.get(name)!;
  return { root: cloneSkinned(m.root), clips: m.clips };
}

export const box = (o: THREE.Object3D): THREE.Box3 => { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o, true); };
export interface Put { x?: number; y?: number; z?: number; ry?: number; rx?: number; rz?: number; /** Une seule dimension suffit : le reste suit. */ h?: number; w?: number; d?: number; stretch?: [number, number, number]; paint?: string | Paint; glow?: number }
/** Repeint les matières : par nom, ou par couleur d'origine (« #a1b2c3 »), ou toutes (« * »). */
export type Paint = Record<string, string>;

const grades = new Map<string, THREE.Texture>();
/** Teinte une palette de couleurs en gardant ses clairs et ses foncés. */
function tinted(map: THREE.Texture, color: string): THREE.Texture {
  const key = map.uuid + color; if (grades.has(key)) return grades.get(key)!;
  const img = map.image as ImageBitmap, c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const g = c.getContext("2d")!; g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), t = new THREE.Color(color), p = new THREE.Color(), hsl = { h: 0, s: 0, l: 0 };
  for (let i = 0; i < d.data.length; i += 4) {
    p.setRGB(d.data[i]! / 255, d.data[i + 1]! / 255, d.data[i + 2]! / 255).getHSL(hsl); const l = hsl.l * 1.55;
    p.setRGB(t.r, t.g, t.b); p.convertLinearToSRGB(); if (l < 1) p.multiplyScalar(l); else p.lerp(new THREE.Color(1, 1, 1), Math.min(1, (l - 1) * 0.9));
    d.data[i] = p.r * 255; d.data[i + 1] = p.g * 255; d.data[i + 2] = p.b * 255;
  }
  g.putImageData(d, 0, 0); const out = new THREE.CanvasTexture(c); out.flipY = map.flipY; out.colorSpace = map.colorSpace; out.wrapS = map.wrapS; out.wrapT = map.wrapT; out.minFilter = out.magFilter = THREE.NearestFilter; out.generateMipmaps = false;
  grades.set(key, out); return out;
}
export function repaint(o: THREE.Object3D, paint: string | Paint): void {
  const rules = typeof paint === "string" ? { "*": paint } : paint;
  o.traverse((x) => {
    const m = x as THREE.Mesh; if (!m.isMesh) return;
    const one = (mat: THREE.Material) => {
      const s = (mat as THREE.MeshStandardMaterial).clone(), hex = "#" + (s.color?.getHexString() ?? ""), c = rules[s.name] ?? rules[hex] ?? rules["*"];
      if (c) { if (s.map) s.map = tinted(s.map, c); else s.color.set(c); }
      return s;
    };
    m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material);
  });
}
export const lightUp = (o: THREE.Object3D, glow: number, only?: string): void => o.traverse((x) => {
  const m = x as THREE.Mesh; if (!m.isMesh) return;
  const one = (mat: THREE.Material) => { if (only && mat.name !== only) return mat; const s = mat.clone(); s.userData = { [GLOW]: glow }; return s; };
  m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material);
});

export function place(o: THREE.Object3D, p: Put): THREE.Object3D {
  const b = box(o), s = b.getSize(new THREE.Vector3()), k = p.h ? p.h / s.y : p.w ? p.w / s.x : p.d ? p.d / s.z : 1, holder = new THREE.Group();
  o.position.sub(new THREE.Vector3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2));
  holder.add(o); holder.scale.set(k * (p.stretch?.[0] ?? 1), k * (p.stretch?.[1] ?? 1), k * (p.stretch?.[2] ?? 1));
  const out = new THREE.Group(); out.add(holder);
  out.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); out.rotation.set(p.rx ?? 0, THREE.MathUtils.degToRad(p.ry ?? 0), p.rz ?? 0, "YXZ");
  if (p.paint) repaint(out, p.paint);
  if (p.glow) lightUp(out, p.glow);
  out.traverse((x) => { x.castShadow = x.receiveShadow = true; });
  return out;
}

export const flat = (color: string, glow = 0): THREE.MeshStandardMaterial => { const m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide }); if (glow) m.userData[GLOW] = glow; return m; };
const solid = (g: THREE.BufferGeometry, color: string, glow = 0) => { const m = new THREE.Mesh(g, flat(color, glow)); m.castShadow = !glow; m.receiveShadow = true; return m; };
export const block = (w: number, h: number, d: number, color: string, at: [number, number, number], glow = 0) => { const m = solid(new THREE.BoxGeometry(w, h, d), color, glow); m.position.set(at[0], at[1] + h / 2, at[2]); return m; };
export const tube = (r: number, h: number, color: string, at: [number, number, number], glow = 0, r2 = r) => { const m = solid(new THREE.CylinderGeometry(r2, r, h, 28), color, glow); m.position.set(at[0], at[1] + h / 2, at[2]); return m; };
export const ball = (r: number, color: string, at: [number, number, number], glow = 0) => { const m = solid(new THREE.SphereGeometry(r, 32, 20), color, glow); m.position.set(...at); return m; };
/** Panneau peint : `draw` dessine sur une toile, posée à plat. */
export function sheet(w: number, h: number, at: [number, number, number], draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, o: { ry?: number; rx?: number; glow?: number; res?: number; cut?: boolean } = {}): THREE.Mesh {
  const c = document.createElement("canvas"), res = o.res ?? 220; c.width = Math.round(w * res); c.height = Math.round(h * res); draw(c.getContext("2d")!, c.width, c.height);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, transparent: !!o.cut }); if (o.glow) mat.userData[GLOW] = o.glow;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...at); m.rotation.set(o.rx ?? 0, THREE.MathUtils.degToRad(o.ry ?? 0), 0, "YXZ"); m.receiveShadow = true; m.castShadow = !o.glow;
  return m;
}

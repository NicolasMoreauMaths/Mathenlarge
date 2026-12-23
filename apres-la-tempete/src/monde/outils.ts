import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Hasard reproductible : le décor est le même à chaque visite. */
export function graine(n: number): () => number {
  let a = n >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const P = (() => { const h = graine(7), p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [p[i], p[j]] = [p[j]!, p[i]!]; } return [...p, ...p]; })();
const coin = (x: number, y: number, z: number) => P[P[P[x & 255]! + (y & 255)]! + (z & 255)]! / 255;
const doux = (t: number) => t * t * (3 - 2 * t);
const mel = (a: number, b: number, t: number) => a + (b - a) * t;
/** Bruit de valeur en 3D, entre 0 et 1. */
export function bruit(x: number, y: number, z = 0): number {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = doux(x - X), v = doux(y - Y), w = doux(z - Z);
  const face = (k: number) => mel(mel(coin(X, Y, k), coin(X + 1, Y, k), u), mel(coin(X, Y + 1, k), coin(X + 1, Y + 1, k), u), v);
  return mel(face(Z), face(Z + 1), w);
}
export function relief(x: number, y: number, z = 0, n = 4): number {
  let s = 0, a = .5, t = 0;
  for (let i = 0; i < n; i++) { s += a * bruit(x, y, z); t += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 5.3; z = z * 2.03 + 9.7; }
  return s / t;
}
export const pas = (a: number, b: number, x: number) => doux(Math.min(1, Math.max(0, (x - a) / (b - a))));

/** Texture de bruit qui se raccorde : R et G = grandes taches, B = fin, A = très fin. */
export function textureBruit(): THREE.DataTexture {
  const n = 256, d = new Uint8Array(n * n * 4), h = graine(3);
  const couche = (cases: number, octaves: number) => {
    const s = new Float32Array(n * n); let amp = 1, tot = 0;
    for (let o = 0; o < octaves; o++) {
      const c = cases << o, g = Float32Array.from({ length: c * c }, () => h());
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const fx = x / n * c, fy = y / n * c, X = Math.floor(fx), Y = Math.floor(fy), u = doux(fx - X), v = doux(fy - Y), X1 = (X + 1) % c, Y1 = (Y + 1) % c;
        s[y * n + x]! += amp * mel(mel(g[Y * c + X]!, g[Y * c + X1]!, u), mel(g[Y1 * c + X]!, g[Y1 * c + X1]!, u), v);
      }
      tot += amp; amp *= .55;
    }
    let min = 9, max = -9; for (const v of s) { const w = v / tot; if (w < min) min = w; if (w > max) max = w; }
    return s.map((v) => (v / tot - min) / (max - min));
  };
  const c = [couche(4, 5), couche(4, 5), couche(16, 4), couche(48, 2)];
  for (let i = 0; i < n * n; i++) for (let k = 0; k < 4; k++) d[i * 4 + k] = c[k]![i]! * 255;
  const t = new THREE.DataTexture(d, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/** Remplace les UV par des mètres : chaque triangle est projeté sur sa face dominante. */
export function uvMetres(g: THREE.BufferGeometry, metres: number, decalage = 0): THREE.BufferGeometry {
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = (g.index ? g.toNonIndexed() : g), pos = p.attributes.position!, uv = new Float32Array(pos.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
    n.copy(b).sub(a).cross(c.clone().sub(a)); const x = Math.abs(n.x), y = Math.abs(n.y), z = Math.abs(n.z);
    [a, b, c].forEach((v, k) => {
      const [s, t] = y >= x && y >= z ? [v.x, -v.z] : x >= z ? [n.x > 0 ? -v.z : v.z, v.y] : [n.z > 0 ? v.x : -v.x, v.y];
      uv[(i + k) * 2] = s / metres + decalage; uv[(i + k) * 2 + 1] = t / metres + decalage * .7;
    });
  }
  p.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return p;
}
export const boite = (l: number, h: number, p: number, metres: number, decalage = 0) => uvMetres(new THREE.BoxGeometry(l, h, p), metres, decalage);

export function maille(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, ombre = true): THREE.Mesh {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = ombre; o.receiveShadow = true; return o;
}
/** Cylindre tendu entre deux points. */
export function tige(a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, cotes = 8): THREE.Mesh {
  const o = maille(new THREE.CylinderGeometry(r, r, a.distanceTo(b), cotes), m);
  o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return o;
}
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Regroupe les pièces immobiles qui partagent une matière : bien moins de travail pour la carte graphique. */
export function souder(groupe: THREE.Object3D, sauf: THREE.Object3D[] = []): void {
  groupe.updateMatrixWorld(true); const inv = groupe.matrixWorld.clone().invert(), lots = new Map<string, { m: THREE.Material; o: THREE.Mesh[] }>();
  const voir = (o: THREE.Object3D): void => {
    if (sauf.includes(o)) return; const p = o as THREE.Mesh;
    if (p.isMesh && !(o as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(p.material) && p.visible && !p.renderOrder && p.frustumCulled) { const c = `${(p.material as THREE.Material).uuid}${p.castShadow}${p.receiveShadow}`, l = lots.get(c) ?? { m: p.material as THREE.Material, o: [] }; l.o.push(p); lots.set(c, l); }
    o.children.forEach(voir);
  };
  voir(groupe);
  for (const { m, o } of lots.values()) {
    if (o.length < 2) continue;
    const g = mergeGeometries(o.map((p) => { const q = p.geometry.index ? p.geometry.toNonIndexed() : p.geometry.clone(); for (const n of Object.keys(q.attributes)) if (!["position", "normal", "uv", "ao"].includes(n)) q.deleteAttribute(n); q.applyMatrix4(inv.clone().multiply(p.matrixWorld)); return q; }));
    const s = new THREE.Mesh(g, m); s.castShadow = o[0]!.castShadow; s.receiveShadow = o[0]!.receiveShadow; for (const p of o) { p.removeFromParent(); p.geometry.dispose(); } groupe.add(s);
  }
}

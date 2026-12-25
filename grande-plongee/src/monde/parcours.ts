// Le trajet du sous-marin : la place vraiment libre entre les rochers, et ce que l'on croise en route (perles, anneaux, mines, éboulis).
import * as T from "three";
import { PAS, route, sol } from "./canyon.ts";
import { eclairer } from "./ressources.ts";

export type Trajet = "perles" | "anneaux" | "mines" | "guide" | "spirale" | "eboulis";
/** Points des rochers et des objets du décor, rangés par mètre de trajet : x, y, x, y… */
export type Solides = Map<number, number[]>;
/** Demi-largeurs et hauteurs libres autour du trajet, mètre par mètre. */
export interface Couloir { s0: number; n: number; g: Float32Array; d: Float32Array; b: Float32Array; h: Float32Array }
const LARGE = 6.5, HAUT = 4.4, COQUE = 1.6;

/** Mesure le couloir libre le long de `voie`, à partir de la géométrie réelle. Le sous-marin n'en sort jamais. */
export function mesurer(s0: number, s1: number, voie: (s: number) => number, solides: (k: number) => Solides | undefined): Couloir {
  const n = Math.ceil(s1 - s0) + 1, brut = { g: new Float32Array(n).fill(LARGE), d: new Float32Array(n).fill(LARGE), b: new Float32Array(n).fill(-1.2), h: new Float32Array(n).fill(HAUT) };
  for (let i = 0; i < n; i++) {
    const s = Math.floor(s0 + i), x = voie(s0 + i), r = route(s0 + i), P = solides(Math.floor(s / PAS))?.get(s) ?? []; let mieux = -1;
    // Sous une arche, on préfère descendre un peu et garder de la place sur les côtés, ou l'inverse : on garde la forme la plus ample.
    for (const w of [5.5, 4.5, 3.5, 2.4]) {
      let b = -1.2, h = HAUT, g = LARGE, d = LARGE; for (let q = -2; q <= 2; q++) b = Math.max(b, sol(x + q, s0 + i) - r + COQUE);
      for (let j = 0; j < P.length; j += 2) if (Math.abs(P[j]! - x) < w) { const y = P[j + 1]! - r; if (y > 2.75) h = Math.min(h, y - COQUE); else if (y < -.6) b = Math.max(b, y + COQUE); }
      if (h - b < 1.2) h = Math.max(h, b + .4); for (let j = 0; j < P.length; j += 2) { const y = P[j + 1]! - r; if (y < b - COQUE * .85 || y > h + COQUE * .85) continue; const e = P[j]! - x; if (e >= 0) d = Math.min(d, e - COQUE); else g = Math.min(g, -e - COQUE); }
      for (let q = 1; q <= LARGE + COQUE; q += .5) { if (sol(x + q, s0 + i) - r > b - COQUE * .7) d = Math.min(d, q - COQUE); if (sol(x - q, s0 + i) - r > b - COQUE * .7) g = Math.min(g, q - COQUE); }
      g = Math.max(0, g); d = Math.max(0, d); const note = Math.min(g, 4) + Math.min(d, 4) + Math.min(h - b, 3.6); if (note > mieux) { mieux = note; brut.g[i] = g; brut.d[i] = d; brut.b[i] = Math.min(b, .8); brut.h[i] = Math.max(1.3, h); }
    }
  }
  // Le resserrement commence avant l'obstacle et finit après : le sous-marin glisse le long, sans à-coup.
  const lisse = (l: Float32Array, pire: (a: number, b: number) => number): Float32Array => { const m = l.map((_, i) => { let v = l[i]!; for (let j = -4; j <= 4; j++) v = pire(v, l[Math.min(n - 1, Math.max(0, i + j))]!); return v; }); return m.map((_, i) => { let v = 0; for (let j = -4; j <= 4; j++) v += m[Math.min(n - 1, Math.max(0, i + j))]!; return v / 9; }); };
  return { s0, n, g: lisse(brut.g, Math.min), d: lisse(brut.d, Math.min), b: lisse(brut.b, Math.max), h: lisse(brut.h, Math.min) };
}
export function lire(c: Couloir | null, s: number): { g: number; d: number; b: number; h: number } {
  if (!c) return { g: 5, d: 5, b: -1, h: 3.6 }; const t = Math.min(c.n - 1.001, Math.max(0, s - c.s0)), i = Math.floor(t), k = t - i, v = (l: Float32Array) => l[i]! + (l[i + 1]! - l[i]!) * k; return { g: v(c.g), d: v(c.d), b: v(c.b), h: v(c.h) };
}

// ─── Ce que l'on croise ───
const cache = new Map<string, T.BufferGeometry | T.Material>(), une = <X extends T.BufferGeometry | T.Material>(n: string, f: () => X): X => { let x = cache.get(n); if (!x) cache.set(n, (x = f())); return x as X; };
export function perle(halo: T.Texture, grosse = false): T.Object3D {
  const o = new T.Mesh(une(grosse ? "g2" : "g1", () => new T.IcosahedronGeometry(grosse ? .62 : .29, 4)), une(grosse ? "m2" : "m1", () => new T.MeshStandardMaterial(grosse ? { color: "#ffe9ad", emissive: "#e0952a", emissiveIntensity: .5, roughness: .12, metalness: .3 } : { color: "#ffd7e4", emissive: "#e58fb4", emissiveIntensity: .4, roughness: .15, metalness: .15 }))), H = new T.Sprite(une(grosse ? "h2" : "h1", () => new T.SpriteMaterial({ map: halo, color: grosse ? "#ffd873" : "#ffc7de", transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending }))); H.scale.setScalar(grosse ? 3.4 : 1.6); o.add(H); return o;
}
/** Un anneau de courant : on le traverse, il pousse. */
export function anneau(halo: T.Texture): T.Group {
  const g = new T.Group(), l = une("an1", () => new T.MeshStandardMaterial({ color: "#ffcf5e", emissive: "#e08a1c", emissiveIntensity: .75, roughness: .3, metalness: .5 })), e = une("an2", () => new T.MeshBasicMaterial({ color: "#9ff4ff", transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false })), v = une("an3", () => new T.MeshBasicMaterial({ map: halo, color: "#7fe6ff", transparent: true, opacity: .22, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  g.add(new T.Mesh(une("ag1", () => new T.TorusGeometry(2.35, .17, 12, 56)), l), new T.Mesh(une("ag2", () => new T.TorusGeometry(2.05, .06, 8, 56)), e), new T.Mesh(une("ag3", () => new T.CircleGeometry(2.3, 40)), v));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = new T.Mesh(une("ag4", () => new T.SphereGeometry(.2, 12, 10)), l); b.position.set(Math.cos(a) * 2.35, Math.sin(a) * 2.35, .12); g.add(b); } return g;
}
/** Une vieille mine marine : coque rivetée, cornes, voyant rouge et chaîne. */
export function mine(halo: T.Texture): T.Group {
  const g = new T.Group(), f = une("mi1", () => eclairer(new T.MeshStandardMaterial({ color: "#5d4a44", roughness: .62, metalness: .45, emissive: "#1d1412", emissiveIntensity: .8 }), .35)), c = une("mi2", () => new T.MeshStandardMaterial({ color: "#b5562c", roughness: .5, metalness: .4, emissive: "#4d1c0a", emissiveIntensity: .7 })), r = une("mi3", () => new T.MeshBasicMaterial({ color: "#ff5236", fog: false }));
  const met = (geo: T.BufferGeometry, m: T.Material, p: T.Vector3, dir?: T.Vector3) => { const o = new T.Mesh(geo, m); o.position.copy(p); if (dir) o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); g.add(o); return o; }, O = new T.Vector3();
  met(une("mg1", () => new T.SphereGeometry(1, 32, 22)), f, O); met(une("mg2", () => new T.TorusGeometry(1.01, .075, 8, 44)), c, O).rotation.x = Math.PI / 2;
  for (const [y, n, z] of [[.93, 1, 0], [.45, 6, 0], [-.45, 6, .52], [0, 6, .26]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + z, R = Math.sqrt(Math.max(0, 1 - y * y)), d = new T.Vector3(Math.cos(a) * R, y, Math.sin(a) * R).normalize(); met(une("mg3", () => new T.CylinderGeometry(.085, .15, .34, 12)), c, d.clone().multiplyScalar(1.12), d); met(une("mg4", () => new T.SphereGeometry(.095, 10, 8)), r, d.clone().multiplyScalar(1.31)); }
  for (let i = 0; i < 9; i++) { const o = met(une("mg5", () => new T.TorusGeometry(.13, .042, 6, 14)), f, new T.Vector3(0, -1.2 - i * .23, 0)); o.rotation.y = (i % 2) * Math.PI / 2; o.scale.y = 1.35; }
  const h = new T.Sprite(new T.SpriteMaterial({ map: halo, color: "#ff4a2c", transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending, fog: false })); h.scale.setScalar(4.6); g.add(h); g.userData.halo = h.material; return g;
}
/** Traits de vitesse autour de la caméra. */
export class Traits {
  readonly mesh: T.InstancedMesh; private p: T.Vector3[]; private o = new T.Object3D(); private m: T.MeshBasicMaterial; private force = 0;
  constructor(n = 46) { this.m = new T.MeshBasicMaterial({ color: "#cff4ff", transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false }); this.mesh = new T.InstancedMesh(new T.BoxGeometry(.028, .028, 1), this.m, n); this.mesh.frustumCulled = false; this.p = Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = 5 + (i * 37 % 70) / 10; return new T.Vector3(Math.cos(a) * r, Math.sin(a) * r * .8, -(i * 53 % 60)); }); }
  avancer(cam: T.Vector3, v: number, voulu: number, dt: number): void { this.force += (voulu - this.force) * Math.min(1, dt * 5); this.m.opacity = this.force * .4; this.mesh.visible = this.force > .02; if (!this.mesh.visible) return; this.p.forEach((q, i) => { q.z += v * dt; if (q.z > 2) q.z -= 60; this.o.position.copy(cam).add(q); this.o.scale.set(1, 1, 1.5 + this.force * 5); this.o.updateMatrix(); this.mesh.setMatrixAt(i, this.o.matrix); }); this.mesh.instanceMatrix.needsUpdate = true; }
}

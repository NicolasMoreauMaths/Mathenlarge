/** Les habitants : les personnages « Mini Characters » de Kenney. Ils attendent, tremblent, sautent de joie ou se promènent.
 *  Un maillage par silhouette, et des bras et des jambes que la carte graphique balance elle-même : une foule entière coûte seize dessins. */
import * as T from "three";
export type Humeur = "repos" | "peur" | "joie" | "marche" | "fuite";
export interface Pion { x: number; z: number; but: [number, number][]; humeur: Humeur; rot: number; phase: number; couleur: string; type: string; rang: number; taille: number; attente: number; lieu: string; vif: number }
const HABITS = ["#ff8a3d", "#2f6df6", "#e0338a", "#12a06a", "#a14bff", "#1693c9", "#ffb400", "#ff5a86", "#f3f4f8", "#444c60"];
/** Les silhouettes croisées dans la rue. */
export const PASSANTS = ["female-a", "female-b", "female-c", "female-d", "female-e", "female-f", "male-a", "male-b", "male-d", "male-e", "male-f", "male-g", "worker", "fauteuil"];
const MAX = 240, PLACES = 56, ECHELLE = .46;
/** Les articulations, communes à tous (relevées par atelier/habitants.mjs). */
const POSE = `
attribute float aOs; attribute float aHabit; attribute vec3 iPose;
void plier(inout vec3 v, const bool point) {
  if (aOs < .5) return; vec3 pv = vec3(0.); float ax = 0., az = 0.;
  if (aOs < 1.5) { pv = vec3(.0836, .1762, -.0288); ax = iPose.x; } else if (aOs < 2.5) { pv = vec3(-.0836, .1762, -.0288); ax = -iPose.x; }
  else if (aOs < 3.5) { pv = vec3(.0999, .2878, -.0173); ax = -iPose.y; az = iPose.z; } else if (aOs < 4.5) { pv = vec3(-.0999, .2878, -.0173); ax = iPose.y; az = -iPose.z; } else return;
  if (point) v -= pv; float c = cos(az), s = sin(az); v.xy = vec2(c * v.x - s * v.y, s * v.x + c * v.y); c = cos(ax); s = sin(ax); v.yz = vec2(c * v.y - s * v.z, s * v.y + c * v.z); if (point) v += pv;
}
`;
const animer = (m: T.Material, couleur: boolean): void => { m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>${POSE}`).replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nplier(objectNormal, false);").replace("#include <begin_vertex>", "#include <begin_vertex>\nplier(transformed, true);"); if (couleur) s.vertexShader = s.vertexShader.replace("#include <color_vertex>", "vColor = vec4(1.); float clair = dot(color.rgb, vec3(.3, .59, .11)); vColor.rgb = mix(color.rgb, instanceColor.rgb * clamp(.35 + clair * 1.5, .3, 1.15), aHabit);"); }; };
/** Le quatrième canal dit l'os du sommet, et s'il porte un vêtement à recolorer. */
function habiller(g: T.BufferGeometry): T.BufferGeometry {
  const c = g.getAttribute("color"), n = c.count, os = new Float32Array(n), ha = new Float32Array(n), rgb = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = Math.round(c.getW(i) * 15); os[i] = k % 8; ha[i] = k > 7 ? 1 : 0; rgb.set([c.getX(i), c.getY(i), c.getZ(i)], i * 3); }
  g.setAttribute("color", new T.BufferAttribute(rgb, 3)); g.setAttribute("aOs", new T.BufferAttribute(os, 1)); g.setAttribute("aHabit", new T.BufferAttribute(ha, 1)); return g;
}
export class Foule {
  groupe = new T.Group(); pions: Pion[] = []; private o = new T.Object3D(); private c = new T.Color(); choisir: ((q: Pion) => [number, number][] | null) | null = null;
  private corps = new Map<string, { m: T.InstancedMesh; pose: T.InstancedBufferAttribute; n: number }>(); private mat = new T.MeshLambertMaterial({ vertexColors: true }); private ombre = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  constructor() { animer(this.mat, true); animer(this.ombre, false); }
  /** Les modèles sont arrivés. */
  recevoir(l: Record<string, T.BufferGeometry>): void {
    for (const [nom, g] of Object.entries(l)) { const geo = habiller(g), pose = new T.InstancedBufferAttribute(new Float32Array(PLACES * 3), 3), m = new T.InstancedMesh(geo, this.mat, PLACES); geo.setAttribute("iPose", pose); m.setColorAt(0, this.c.set("#fff")); m.customDepthMaterial = this.ombre; m.frustumCulled = false; m.castShadow = true; m.count = 0; this.groupe.add(m); this.corps.set(nom, { m, pose, n: 0 }); }
    for (const q of this.pions) if (!this.corps.has(q.type)) q.type = "male-a"; this.teindre();
  }
  /** Un seul personnage, à part : pour son portrait. */
  modele(type: string, couleur: string): T.Object3D | null { const k = this.corps.get(type); if (!k) return null; const g = k.m.geometry.clone(), m = new T.InstancedMesh(g, this.mat, 1); g.setAttribute("iPose", new T.InstancedBufferAttribute(new Float32Array(3), 3)); m.setMatrixAt(0, new T.Matrix4()); m.setColorAt(0, this.c.set(couleur)); return m; }
  vider(): void { this.pions = []; for (const k of this.corps.values()) k.m.count = k.n = 0; }
  ajouter(x: number, z: number, lieu = "", couleur = "", taille = 1, type = ""): Pion { const h = Math.random; let t = type || PASSANTS[Math.floor(h() * PASSANTS.length)]!; if (this.pions.filter((q) => q.type === t).length >= PLACES) t = PASSANTS.find((k) => this.pions.filter((q) => q.type === k).length < PLACES) ?? t; const q: Pion = { x, z, but: [], humeur: "repos", rot: (h() - .5) * 2.4, phase: h() * 6, couleur: couleur || HABITS[Math.floor(h() * HABITS.length)]!, type: t, rang: 0, taille, attente: h() * 4, lieu, vif: .75 + h() * .5 }; if (this.pions.length < MAX) { this.pions.push(q); this.teindre(); } return q; }
  private teindre(): void { for (const k of this.corps.values()) k.n = 0; for (const q of this.pions) { const k = this.corps.get(q.type); if (!k) continue; q.rang = k.n++; if (q.rang < PLACES) k.m.setColorAt(q.rang, this.c.set(q.couleur)); } for (const k of this.corps.values()) { k.m.count = Math.min(PLACES, k.n); if (k.m.instanceColor) k.m.instanceColor.needsUpdate = true; } }
  humeur(lieu: string, h: Humeur): void { for (const q of this.pions) if (q.lieu === lieu && q.humeur !== "fuite") q.humeur = h; }
  retirer(lieu: string): void { this.pions = this.pions.filter((q) => q.lieu !== lieu); this.teindre(); }
  fuir(lieu: string, loin: number): void { for (const q of this.pions) if (q.lieu === lieu) { q.humeur = "fuite"; q.but = [[q.x + (q.x < 0 ? -1 : 1) * .3, q.z + .3], [Math.sign(q.x || 1) * (loin + 2), q.z + (Math.random() - .5) * 3]]; } }
  maj(dt: number, t: number): void {
    if (!this.pions.length) return; let parti = false;
    for (const q of this.pions) {
      let y = 0, pench = 0, dx = 0, jambe = 0, bras = 0, leve = 0; const p = t * q.vif + q.phase;
      if (q.but.length && (q.humeur === "marche" || q.humeur === "fuite")) { const [bx, bz] = q.but[0]!, vx = bx - q.x, vz = bz - q.z, d = Math.hypot(vx, vz), v = (q.humeur === "fuite" ? 2.6 : .55 * q.vif) * dt; if (d <= v) { q.x = bx; q.z = bz; q.but.shift(); if (!q.but.length) { if (q.humeur === "fuite") { parti = true; q.vif = -1; } else { q.humeur = "repos"; q.attente = 1 + Math.random() * 5; } } } else { q.x += vx / d * v; q.z += vz / d * v; q.rot = Math.atan2(vx, vz); } const w = Math.sin(p * (q.humeur === "fuite" ? 16 : 9)); jambe = w * (q.humeur === "fuite" ? 1 : .7); bras = jambe * .9; if (q.humeur === "fuite") leve = 2.2; y = Math.abs(w) * .02; pench = w * .05; }
      else if (q.humeur === "peur") { dx = Math.sin(t * 34 + q.phase) * .012; y = Math.max(0, Math.sin(p * 7)) * .03; pench = Math.sin(t * 27 + q.phase) * .04; leve = 2.35 + Math.sin(t * 22 + q.phase) * .15; }
      else if (q.humeur === "joie") { const w = Math.sin(p * 6.5); y = Math.abs(w) * .2; q.rot += dt * 1.6; pench = w * .08; leve = 2 + Math.abs(w) * .7; jambe = w * .35; }
      else { pench = Math.sin(p * 1.1) * .025; leve = .06 + Math.sin(p * 1.6) * .06; const salut = (t * .11 * q.vif + q.phase) % 1; if (salut < .12) leve = 0; if (this.choisir && (q.attente -= dt) < 0) { const b = this.choisir(q); q.attente = 2 + Math.random() * 5; if (b?.length) { q.but = b; q.humeur = "marche"; } } }
      const k = this.corps.get(q.type); if (!k || q.rang >= PLACES) continue; if (q.type === "fauteuil") { y *= .3; pench *= .3; }
      const s = Math.max(0, q.taille) * ECHELLE; this.o.position.set(q.x + dx, y, q.z); this.o.rotation.set(0, q.rot, pench); this.o.scale.setScalar(s); this.o.updateMatrix(); k.m.setMatrixAt(q.rang, this.o.matrix); k.pose.setXYZ(q.rang, jambe, bras, leve);
    }
    for (const k of this.corps.values()) if (k.n) k.m.instanceMatrix.needsUpdate = k.pose.needsUpdate = true; if (parti) { this.pions = this.pions.filter((q) => q.vif >= 0); this.teindre(); }
  }
}

/** Les habitants, en pions de jeu de société : ils attendent, tremblent, sautent de joie ou se promènent. Deux maillages pour tout le monde. */
import * as T from "three";
export type Humeur = "repos" | "peur" | "joie" | "marche" | "fuite";
export interface Pion { x: number; z: number; but: [number, number][]; humeur: Humeur; rot: number; phase: number; couleur: string; peau: string; taille: number; attente: number; lieu: string; vif: number }
const HABITS = ["#ff8a3d", "#2f6df6", "#e0338a", "#12a06a", "#a14bff", "#1693c9", "#ffb400", "#ff5a86", "#f3f4f8", "#444c60"], PEAUX = ["#f6cfae", "#e2a77c", "#b97a50", "#8a5636", "#ffe0c4"];
const MAX = 150;
export class Foule {
  groupe = new T.Group(); pions: Pion[] = []; private corps: T.InstancedMesh; private tetes: T.InstancedMesh; private o = new T.Object3D(); private c = new T.Color(); choisir: ((q: Pion) => [number, number][] | null) | null = null;
  constructor() {
    const profil = [[0, 0], [.075, 0], [.08, .02], [.062, .05], [.045, .1], [.036, .15], [.05, .165], [0, .172]].map(([x, y]) => new T.Vector2(x, y));
    this.corps = new T.InstancedMesh(new T.LatheGeometry(profil, 12), new T.MeshLambertMaterial({ color: "#fff" }), MAX); this.tetes = new T.InstancedMesh(new T.SphereGeometry(.056, 12, 10), new T.MeshLambertMaterial({ color: "#fff" }), MAX);
    for (const m of [this.corps, this.tetes]) { m.frustumCulled = false; m.castShadow = true; m.count = 0; this.groupe.add(m); }
  }
  vider(): void { this.pions = []; this.corps.count = this.tetes.count = 0; }
  ajouter(x: number, z: number, lieu = "", couleur = "", taille = 1): Pion { const h = Math.random; const q: Pion = { x, z, but: [], humeur: "repos", rot: h() * 6, phase: h() * 6, couleur: couleur || HABITS[Math.floor(h() * HABITS.length)]!, peau: PEAUX[Math.floor(h() * PEAUX.length)]!, taille, attente: h() * 4, lieu, vif: .75 + h() * .5 }; if (this.pions.length < MAX) { this.pions.push(q); this.teindre(); } return q; }
  private teindre(): void { this.corps.count = this.tetes.count = this.pions.length; this.pions.forEach((q, i) => { this.corps.setColorAt(i, this.c.set(q.couleur)); this.tetes.setColorAt(i, this.c.set(q.peau)); }); for (const m of [this.corps, this.tetes]) if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  humeur(lieu: string, h: Humeur): void { for (const q of this.pions) if (q.lieu === lieu && q.humeur !== "fuite") q.humeur = h; }
  fuir(lieu: string, loin: number): void { for (const q of this.pions) if (q.lieu === lieu) { q.humeur = "fuite"; q.but = [[q.x + (q.x < 0 ? -1 : 1) * .3, q.z + .3], [Math.sign(q.x || 1) * (loin + 2), q.z + (Math.random() - .5) * 3]]; } }
  maj(dt: number, t: number): void {
    if (!this.pions.length) return; let parti = false;
    this.pions.forEach((q, i) => {
      let y = 0, pench = 0, dx = 0; const p = t * q.vif + q.phase;
      if (q.but.length && (q.humeur === "marche" || q.humeur === "fuite")) { const [bx, bz] = q.but[0]!, vx = bx - q.x, vz = bz - q.z, d = Math.hypot(vx, vz), v = (q.humeur === "fuite" ? 2.6 : .55 * q.vif) * dt; if (d <= v) { q.x = bx; q.z = bz; q.but.shift(); if (!q.but.length) { if (q.humeur === "fuite") { parti = true; q.vif = -1; } else { q.humeur = "repos"; q.attente = 1 + Math.random() * 5; } } } else { q.x += vx / d * v; q.z += vz / d * v; q.rot = Math.atan2(vx, vz); } y = Math.abs(Math.sin(p * (q.humeur === "fuite" ? 16 : 9))) * .05; pench = Math.sin(p * (q.humeur === "fuite" ? 16 : 9)) * .16; }
      else if (q.humeur === "peur") { dx = Math.sin(t * 34 + q.phase) * .012; y = Math.max(0, Math.sin(p * 7)) * .03; pench = Math.sin(t * 27 + q.phase) * .08; }
      else if (q.humeur === "joie") { y = Math.abs(Math.sin(p * 6.5)) * .2; q.rot += dt * 3; pench = Math.sin(p * 6.5) * .12; }
      else { y = Math.max(0, Math.sin(p * 1.6)) * .012; pench = Math.sin(p * 1.1) * .04; if (this.choisir && (q.attente -= dt) < 0) { const b = this.choisir(q); q.attente = 2 + Math.random() * 5; if (b?.length) { q.but = b; q.humeur = "marche"; } } }
      const s = Math.max(0, q.taille); this.o.position.set(q.x + dx, y, q.z); this.o.rotation.set(0, q.rot, pench); this.o.scale.set(s, s * (1 + y * .9), s); this.o.updateMatrix(); this.corps.setMatrixAt(i, this.o.matrix); this.o.translateY(.205 * s); this.o.updateMatrix(); this.tetes.setMatrixAt(i, this.o.matrix);
    });
    this.corps.instanceMatrix.needsUpdate = this.tetes.instanceMatrix.needsUpdate = true; if (parti) { this.pions = this.pions.filter((q) => q.vif >= 0); this.teindre(); }
  }
}

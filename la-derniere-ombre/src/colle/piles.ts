// Des piles que M. Malice laisse sur le chemin des cachettes : si l'on en touche une, elle vacille.
import * as THREE from "three";
import { objet } from "../monde/modeles.ts";
import { borne } from "../monde/outils.ts";
import type { NomCache } from "./enigmes.ts";

export type NomPile = "livres" | "assiettes" | "cartons";
/** x, z, et ce qui est empilé. Toujours assez de place à côté pour passer. */
export const PILES: Record<NomCache | "soleil", readonly (readonly [number, number, NomPile])[]> = {
  1: [[.7, -7.4, "livres"], [-.75, -14.8, "cartons"], [.75, -20.4, "assiettes"], [2.3, -26.6, "cartons"]],
  2: [[-20.4, -30, "cartons"], [-20.6, -35.4, "livres"], [-21.3, -26.4, "assiettes"], [-26.5, -28.4, "livres"], [-26, -34.4, "cartons"]],
  3: [[9, -30.1, "livres"], [8.7, -34.9, "assiettes"], [12.6, -33.4, "livres"], [3.6, -28.6, "cartons"], [15.6, -31.6, "livres"]],
  soleil: [[-2.6, -27.8, "assiettes"], [-4.6, -30.3, "cartons"], [-1.2, -30.4, "livres"]],
};
/** À cette distance du centre, l'épaule ou le pied la touche. */
export const TOUCHE = .46;
interface Morceau { o: THREE.Object3D; y: number; x: number; v: THREE.Vector3; r: number }
export class Pile {
  readonly g = new THREE.Group(); etat: "debout" | "vacille" | "tombee" = "debout"; private l: Morceau[] = []; private t = 0; private sens = 0; readonly x: number; readonly z: number; readonly nom: NomPile;
  constructor(x: number, z: number, nom: NomPile, carton: () => THREE.Object3D) {
    this.x = x; this.z = z; this.nom = nom; this.g.position.set(x, 0, z); this.g.rotation.y = (x * 7 + z * 3) % 6.28;
    const mettre = (o: THREE.Object3D, dx = 0, dz = 0) => { const b = new THREE.Box3().setFromObject(o), h = b.max.y - b.min.y, dessous = this.l.filter((m) => Math.hypot(m.x - dx, m.o.position.z - dz) < .3).reduce((a, m) => Math.max(a, m.y + m.r), 0); o.position.set(dx, dessous - b.min.y, dz); this.g.add(o); this.l.push({ o, x: dx, y: dessous, v: new THREE.Vector3(), r: h }); };
    if (nom === "livres") for (let i = 0; i < 9; i++) { const o = new THREE.Group(), m = LIVRE(i); m.rotation.y = Math.sin(i * 2.7) * .35; o.add(m); mettre(o, Math.sin(i * 1.9) * .02, Math.cos(i * 2.3) * .02); }
    else if (nom === "assiettes") { for (let i = 0; i < 12; i++) mettre(objet("assiette_vide", 0, 0, 0, 1.15), Math.sin(i * 1.3) * .012, Math.cos(i * 1.7) * .012); mettre(objet("verre", 0, 0, 0, 1.3)); mettre(objet("pomme", 0, 0, 0, 1.2)); }
    else { for (const [i, k] of [[0, .62], [1, .52], [2, .43], [3, .34]] as const) { const o = carton(), e = new THREE.Group(); o.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { const n = (m.material as THREE.MeshStandardMaterial).clone(); n.color.multiplyScalar(.62); m.material = n; } }); o.scale.multiplyScalar(k); const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); o.position.x -= c.x; o.position.z -= c.z; e.rotation.y = i * 1.1; e.add(o); mettre(e, Math.sin(i * 2) * .03, 0); } mettre(objet("verre", 0, 0, 0, .8)); }
    this.g.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  }
  heurter(cap: number): void { this.etat = "vacille"; this.t = 0; this.sens = cap - this.g.rotation.y; }
  retenir(): void { this.etat = "debout"; }
  tomber(): void { this.etat = "tombee"; this.t = 0; this.l.forEach((m, i) => { const a = this.sens + (Math.random() - .5) * 1.4; m.v.set(-Math.sin(a) * (.4 + i * .16), .4 + i * .05, -Math.cos(a) * (.4 + i * .16)); }); }
  image(dt: number): void {
    this.t += dt; if (this.etat === "tombee") { if (this.t > 3) return; for (const m of this.l) { m.v.y -= 9.8 * dt; m.o.position.addScaledVector(m.v, dt); m.o.rotation.x += m.v.z * dt * 4; m.o.rotation.z -= m.v.x * dt * 4; if (m.o.position.y < .03) { m.o.position.y = .03; m.v.y *= -.28; m.v.x *= .7; m.v.z *= .7; } } return; }
    const k = this.etat === "vacille" ? borne(this.t * 2, .3, 1) * .16 : 0, a = Math.sin(this.t * 9) * k; this.g.rotation.x += (a - this.g.rotation.x) * Math.min(1, dt * 12); this.g.rotation.z += (a * .6 - this.g.rotation.z) * Math.min(1, dt * 12); this.l.forEach((m, i) => { m.o.position.x += (m.x + a * i * .035 - m.o.position.x) * Math.min(1, dt * 14); });
  }
}
const TONS = [0x8c2f2a, 0x24407a, 0x2f5650, 0xb98a3a, 0x5b3a63, 0x7a5836]; let geo: THREE.BufferGeometry | null = null, pages: THREE.BufferGeometry | null = null;
/** Un gros livre à plat : une couverture, et la tranche des pages. */
function LIVRE(i: number): THREE.Object3D { geo ??= new THREE.BoxGeometry(.3, .012, .22); pages ??= new THREE.BoxGeometry(.285, .05, .2); const g = new THREE.Group(), c = new THREE.MeshStandardMaterial({ color: TONS[i % TONS.length]!, roughness: .75 }), p = new THREE.MeshStandardMaterial({ color: 0xe6dcc0, roughness: .95 }), dos = new THREE.Mesh(geo, c), dessus = new THREE.Mesh(geo, c), t = new THREE.Mesh(pages, p), arc = new THREE.Mesh(new THREE.BoxGeometry(.3, .074, .014), c); dos.position.y = .006; t.position.set(0, .037, .004); dessus.position.y = .068; arc.position.set(0, .037, -.106); g.add(dos, t, dessus, arc); return g; }

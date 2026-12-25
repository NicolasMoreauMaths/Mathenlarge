import * as THREE from "three";
import type { Avatar, Modeles } from "./modeles.ts";
import { Chantier, v } from "./outils.ts";

export const COUR = { x: 0, z: -140 } as const;
/** La cour, à l'aube, pour la fin : tout a une ombre, sauf l'élève. */
export function batirCour(M: Modeles): { groupe: THREE.Group; fenetre: THREE.Vector3; soleil: THREE.DirectionalLight } {
  const c = new Chantier([]), g = c.groupe, o = { solide: false }, { x: X, z: Z } = COUR; g.position.set(X, 0, Z);
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x9c948c, roughness: .95 })); s.receiveShadow = true; g.add(s); }
  c.bloc(0, 0, 9, 34, 7.4, 1, "mur", { ...o, r: 0 }); c.bloc(0, 0, 8.46, 34, 1.1, .1, "bas", { ...o, r: 0 }); c.bloc(0, 7.4, 9, 34.6, .4, 1.5, "fonce", { ...o, r: .05 }); c.bloc(0, 3.6, 8.44, 34, .2, .14, "blanc", { ...o, r: .02 });
  for (const y of [1.5, 4.5]) for (let i = -5; i <= 5; i++) { const x = i * 3; if (!i && y < 2) continue; c.bloc(x, y, 8.47, 1.8, 1.7, .1, "blanc", { ...o, r: .02 }); c.bloc(x, y + .1, 8.41, 1.6, 1.5, .06, i === 1 && y > 2 ? "creme" : "noir", { ...o, r: 0 }); c.bloc(x, y + .1, 8.36, .06, 1.5, .05, "blanc", { ...o, r: 0 }); } c.bloc(0, 0, 8.44, 2.4, 2.5, .12, "fonce", { ...o, r: .02 });
  for (const s of [-1, 1]) { c.bloc(s * 5.5, 0, -1, .14, 3.4, .14, "fonce", { ...o, r: .03 }); c.bloc(s * 5.5, 3.3, -1, .5, .14, .3, "fonce", { ...o, r: .04 }); } for (let i = -12; i <= 12; i++) if (Math.abs(i) > 1) c.bloc(i * .8, 0, -9, .07, 2.4, .07, "fonce", { ...o, r: .02 }); for (const y of [.3, 2.1]) for (const s of [-1, 1]) c.bloc(s * 5.7, y, -9, 8.6, .08, .06, "fonce", { ...o, r: .02 });
  for (const [x, z] of [[-4, 3], [6.4, 4], [-8, -3]] as const) { c.bloc(x, 0, z, .34, 2.2, .34, "bois2", { ...o, r: .05 }); c.bloc(x, 2, z, 1.8, 1.1, 1.8, "vert", { ...o, r: .16, tenons: true }); c.bloc(x + .1, 3.1, z, 1.2, .8, 1.2, "vert", { ...o, r: .14, tenons: true }); }
  c.finir(); g.add(M.meuble("bench", 3, 0, 1.4, 0), M.meuble("trashcan", 4.6, 0, 1.4), M.meuble("bench", -3, 0, -3, 0));
  const soleil = new THREE.DirectionalLight(0xffb27a, 5.5); soleil.position.set(13, 5.4, -7.5); soleil.castShadow = true; const s = soleil.shadow; s.mapSize.set(2048, 2048); s.bias = -.0006; s.normalBias = .03; Object.assign(s.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 60 }); g.add(soleil, soleil.target); soleil.target.position.set(0, 0, 2); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.5).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0xffdf9e })); m.position.set(3, 5.35, 8.375); g.add(m); } g.visible = false;
  return { groupe: g, fenetre: v(3 + X, 4.6, 8.24 + Z), soleil };
}
/** Sans ombre portée : c'est elle qui est restée dedans. */
export const sansOmbre = (a: Avatar) => a.objet.traverse((x) => { (x as THREE.Mesh).castShadow = false; });

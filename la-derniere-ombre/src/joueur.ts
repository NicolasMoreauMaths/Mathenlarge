import * as THREE from "three";
import { OEIL, boite } from "./plan.ts";
import type { Boite } from "./plan.ts";
import { borne } from "./monde/outils.ts";

const LARGEUR = .44, MARCHE = 2.7, COURSE = 4.5;
const touche = (a: Boite, b: Boite) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0 && a.z0 < b.z1 && a.z1 > b.z0;

/** L'élève, en première personne : on marche, on court, on bute sur les murs et les meubles. */
export class Joueur {
  readonly p = new THREE.Vector3(); readonly v = new THREE.Vector3(); cap = 0; haut = 0; distance = 0; regarde = 0; calme = false; quand: { pas?: (course: boolean) => void } = {}; private pas = 0; private phase = 0; private solides: Boite[]; private tremble = 0;
  constructor(solides: Boite[]) { this.solides = solides; }
  placer(x: number, z: number, cap = 0): void { this.p.set(x, 0, z); this.v.set(0, 0, 0); this.cap = cap; this.haut = 0; }
  private libre(x: number, z: number): boolean { const b = boite(x, .1, z, LARGEUR, 1.6, LARGEUR); return !this.solides.some((s) => touche(b, s)); }
  /** Petits pas de calcul : on ne traverse rien, même sur un appareil lent. */
  bouger(dt: number, ix: number, iz: number, course: boolean): void {
    const n = Math.max(1, Math.ceil(dt / .02)), q = dt / n, f = Math.hypot(ix, iz), vit = (course ? COURSE : MARCHE) * Math.min(1, f), a = this.cap + Math.atan2(-ix, iz), vx = f > .08 ? -Math.sin(a) * vit : 0, vz = f > .08 ? -Math.cos(a) * vit : 0;
    for (let i = 0; i < n; i++) { const k = Math.min(1, q * 11); this.v.x += (vx - this.v.x) * k; this.v.z += (vz - this.v.z) * k; const coince = !this.libre(this.p.x, this.p.z), x = this.p.x + this.v.x * q; if (coince || this.libre(x, this.p.z)) this.p.x = x; else this.v.x = 0; const z = this.p.z + this.v.z * q; if (coince || this.libre(this.p.x, z)) this.p.z = z; else this.v.z = 0; }
    const s = Math.hypot(this.v.x, this.v.z); this.distance += s * dt; this.phase += s * dt * 4.1; if (s > .5 && (this.pas += s * dt) > (course ? 1.05 : .78)) { this.pas = 0; this.quand.pas?.(s > 3.4); }
  }
  tourner(dx: number, dy: number): void { this.cap -= dx; this.haut = borne(this.haut - dy, -1.35, 1.35); this.regarde += Math.abs(dx) + Math.abs(dy); }
  secouer(k: number): void { this.tremble = this.calme ? 0 : k; }
  devant(): THREE.Vector3 { return new THREE.Vector3(-Math.sin(this.cap) * Math.cos(this.haut), Math.sin(this.haut), -Math.cos(this.cap) * Math.cos(this.haut)); }
  camera(c: THREE.PerspectiveCamera, dt: number): void {
    const s = this.calme ? 0 : borne(Math.hypot(this.v.x, this.v.z) / MARCHE, 0, 1.4); this.tremble = Math.max(0, this.tremble - dt * 1.4); const t = this.tremble * this.tremble * .05;
    c.position.set(this.p.x + Math.cos(this.cap) * Math.sin(this.phase * .5) * .022 * s, OEIL + Math.sin(this.phase) * .026 * s, this.p.z - Math.sin(this.cap) * Math.sin(this.phase * .5) * .022 * s); c.rotation.set(this.haut + (Math.random() - .5) * t, this.cap + (Math.random() - .5) * t, Math.sin(this.phase * .5) * .004 * s, "YXZ");
  }
}

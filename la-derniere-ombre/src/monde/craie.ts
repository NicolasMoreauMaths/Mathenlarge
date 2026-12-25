import * as THREE from "three";
import type { Lieu } from "./lieu.ts";
import { objet, texture } from "./modeles.ts";
import { borne } from "./outils.ts";

/** Les deux traits de la croix, sur la porte d'un casier : départ, arrivée (repère de la porte), en mètres. */
const TRAITS = [[.055, .53, .385, .04], [.39, .52, .05, .05]] as const, GROS = .1, DUREE = .46;
interface Croix { m: THREE.Mesh<THREE.BufferGeometry>; k: number; oui: boolean }

/** Les croix à la craie : elles se tracent trait par trait, le bâton suit le geste, et la croix reste collée à la porte. */
export class Craie {
  private croix: Croix[]; private baton = objet("craie"); private main = -1; /** Sans animation (mouvements réduits). */ calme = false;
  constructor(casiers: Lieu["casiers"]) {
    const map = texture("craie"), craie = new THREE.MeshStandardMaterial({ map, color: 0x7d0a06, emissive: 0x2a0402, emissiveMap: map, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    this.croix = casiers.map(({ pivot }) => {
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(24), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(24).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(16), 2)); g.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7]);
      const m = new THREE.Mesh(g as THREE.BufferGeometry, craie); m.position.z = .027; m.visible = false; m.frustumCulled = false; m.receiveShadow = true; pivot.add(m); return { m, k: 0, oui: false };
    });
    this.baton.visible = false; this.baton.rotation.set(1.05, 0, -.5);
  }
  poser(i: number, oui: boolean): void { const c = this.croix[i]!; c.oui = oui; c.m.visible = true; if (oui && !this.calme) { this.main = i; c.m.parent!.add(this.baton); } }
  /** Remet toutes les croix d'un coup, au début ou à la reprise d'une partie. */
  tout(liste: readonly number[]): void { this.croix.forEach((c, i) => { c.oui = liste.includes(i); c.k = c.oui ? 1 : 0; c.m.visible = c.oui; this.tracer(c); }); this.main = -1; this.baton.visible = false; }
  private tracer(c: Croix): void {
    const p = c.m.geometry.getAttribute("position"), u = c.m.geometry.getAttribute("uv"); TRAITS.forEach(([x0, y0, x1, y1], s) => {
      const k = borne(c.k * 2.2 - s * 1.2, 0, 1), l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * GROS / 2, ny = (x1 - x0) / l * GROS / 2, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, n = s * 4, v = s ? 0 : .5;
      p.setXY(n, x0 - nx, y0 - ny); p.setXY(n + 1, x - nx, y - ny); p.setXY(n + 2, x0 + nx, y0 + ny); p.setXY(n + 3, x + nx, y + ny); u.setXY(n, 0, v); u.setXY(n + 1, k, v); u.setXY(n + 2, 0, v + .5); u.setXY(n + 3, k, v + .5);
      if (this.croix[this.main] === c && c.oui && (s ? c.k > .5 : c.k <= .5)) { const t = s ? k : Math.max(k, 0); this.baton.position.set(x0 + (x1 - x0) * t + .012, y0 + (y1 - y0) * t + .012, .05); }
    }); p.needsUpdate = u.needsUpdate = true;
  }
  image(dt: number): void {
    this.croix.forEach((c, i) => {
      const b = c.oui ? 1 : 0; if (c.k === b) return; c.k = this.calme ? b : borne(c.k + (c.oui ? dt / DUREE : -dt / .16), 0, 1); this.tracer(c); if (i === this.main) this.baton.visible = c.oui && c.k < 1; if (!c.k) c.m.visible = false;
    });
  }
}

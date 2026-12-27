import * as THREE from "three";
import type { Boite } from "../plan.ts";
import type { Avatar } from "./modeles.ts";
import { lueur, v } from "./outils.ts";

/** Y a-t-il un mur, un meuble ou une porte entre deux points ? */
export function cache(a: THREE.Vector3, b: THREE.Vector3, solides: readonly Boite[]): boolean {
  const d = b.clone().sub(a);
  for (const s of solides) {
    let t0 = 0, t1 = 1, ok = true; for (const [k, m, n] of [["x", s.x0, s.x1], ["y", s.y0, s.y1], ["z", s.z0, s.z1]] as const) { if (Math.abs(d[k]) < 1e-6) { if (a[k] < m || a[k] > n) { ok = false; break; } continue; } let p = (m - a[k]) / d[k], q = (n - a[k]) / d[k]; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) { ok = false; break; } }
    if (ok) return true;
  }
  return false;
}
/** L'Ombre : une silhouette trop grande, aux bras trop longs, avec deux yeux blancs. */
export class Ombre {
  readonly objet = new THREE.Group(); private a: Avatar; private yeux = new THREE.Group(); private sourire: THREE.Mesh; private penche = 0; visible = false; private temps = 0; private matiere: THREE.MeshBasicMaterial; private oeil: THREE.MeshBasicMaterial; assise = false; calme = false;
  constructor(a: Avatar) {
    this.a = a; a.objet.scale.set(.92, 1.62, .92); this.objet.add(a.objet); this.objet.visible = false;
    this.matiere = new THREE.MeshBasicMaterial({ color: 0x020203, fog: false }); this.matiere.onBeforeCompile = (h) => { h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vN;varying vec3 vV;").replace("#include <begin_vertex>", "#include <begin_vertex>\nmat3 nm=mat3(modelViewMatrix);\n#ifdef USE_SKINNING\nmat4 sb=bindMatrixInverse*(getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w)*bindMatrix;nm=nm*mat3(sb);\n#endif\nvN=normalize(nm*normal);").replace("#include <project_vertex>", "#include <project_vertex>\nvV=normalize(-mvPosition.xyz);"); h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vN;varying vec3 vV;").replace("#include <color_fragment>", "#include <color_fragment>\nfloat bo=pow(1.-abs(dot(normalize(vN),normalize(vV))),3.);diffuseColor.rgb+=vec3(.055,.06,.085)*bo;"); };
    a.objet.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.material = this.matiere; m.castShadow = true; m.receiveShadow = false; } });
    for (const b of ["arm-left", "arm-right"]) a.os(b).scale.set(1.2, .62, .62);
    const oeil = this.oeil = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false }); for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.CircleGeometry(.03, 20), oeil), h = lueur(0xdfe8ff, .26, .5); o.scale.y = 1.35; o.position.x = h.position.x = s * .085; h.position.z = .004; this.yeux.add(o, h); }
    const f = new THREE.Shape(); f.moveTo(-.15, .03); f.quadraticCurveTo(0, -.1, .15, .03); f.quadraticCurveTo(0, -.05, -.15, .03); this.sourire = new THREE.Mesh(new THREE.ShapeGeometry(f), oeil); this.sourire.position.y = -.12; this.sourire.visible = false; this.yeux.add(this.sourire); this.objet.add(this.yeux); a.faire("idle", 0, .5);
  }
  get p(): THREE.Vector3 { return this.objet.position; }
  /** Hauteur des yeux, dans le monde. */
  tete(): THREE.Vector3 { return this.yeux.getWorldPosition(new THREE.Vector3()); }
  poser(x: number, z: number, cap?: number): void { this.objet.position.set(x, this.assise ? -.62 : 0, z); if (cap !== undefined) this.objet.rotation.y = cap; this.objet.visible = this.visible = true; this.sourire.visible = false; this.montrerYeux(true); this.marcher(0); this.placerYeux(); }
  /** Hauteur des yeux au-dessus des pieds. */
  get grandeur(): number { return this.yeux.position.y * this.objet.scale.y; }
  partir(): void { this.objet.visible = this.visible = false; this.assise = false; }
  regarder(q: THREE.Vector3): void { this.objet.rotation.y = Math.atan2(q.x - this.p.x, q.z - this.p.z); }
  marcher(vit: number): void { this.a.faire(vit > 3 ? "sprint" : vit > .1 ? "walk" : "idle", .15, vit > .1 ? Math.max(.6, vit / 3) : .4); }
  /** Avec les effets d'écran, des yeux plus clairs que le blanc : c'est ce qui les fait déborder. */
  briller(k: number): void { this.oeil.color.setScalar(k); }
  montrerYeux(oui: boolean): void { this.yeux.visible = oui; }
  /** Ne garder que ce qui dépasse d'une hauteur (le bord d'une fenêtre). */
  couper(y: number | null): void { this.matiere.clippingPlanes = y === null ? null : [new THREE.Plane(v(0, 1, 0), -y)]; this.matiere.needsUpdate = true; }
  /** On ne la voit plus : il ne reste que son ombre, au sol. */
  silhouette(oui: boolean): void { this.matiere.colorWrite = this.matiere.depthWrite = !oui; this.matiere.needsUpdate = true; this.seule = oui; if (oui) this.montrerYeux(false); }
  private seule = false;
  sourit(oui: boolean): void { this.sourire.visible = oui; }
  /** L'élève la voit-il ? Dans le champ, et rien devant. */
  vue(c: THREE.PerspectiveCamera, solides: readonly Boite[], marge = 1): boolean {
    if (!this.visible) return false; const t = this.tete().sub(v(0, .35, 0)), d = t.clone().sub(c.position), l = d.length(); if (l > 26) return false; const f = new THREE.Vector3(); c.getWorldDirection(f); const demi = Math.atan(Math.tan(c.fov * Math.PI / 360) * Math.max(1, c.aspect)); if (f.angleTo(d) > demi * marge) return false; return !cache(c.position, t, solides);
  }
  image(dt: number): void {
    if (!this.visible) return; this.temps += dt; this.a.bouger(dt); const t = this.temps, o = this.a.os("head"); this.penche += ((Math.sin(t * .4) > .5 ? .5 : 0) - this.penche) * Math.min(1, dt * 1.5); o.rotateZ(this.penche * .8); o.updateWorldMatrix(true, false);
    this.placerYeux(); this.yeux.rotation.z = this.penche * .8; const clin = !this.calme && !this.sourire.visible && Math.sin(t * .9) > .985 ? .1 : 1; this.yeux.scale.y = clin;
  }
  private placerYeux(): void { const o = this.a.os("head"); this.objet.updateMatrixWorld(true); const q = new THREE.Vector3(0, .165, .0).applyMatrix4(o.matrixWorld); this.objet.worldToLocal(q); this.yeux.position.set(q.x, q.y, q.z + .2); }
}

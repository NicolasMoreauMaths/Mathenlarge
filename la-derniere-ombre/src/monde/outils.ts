import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { boite } from "../plan.ts";
import type { Boite } from "../plan.ts";

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const borne = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const doux = (t: number) => { t = borne(t, 0, 1); return t * t * (3 - 2 * t); };

/** Les plastiques du jeu : peu de couleurs, bien franches. */
export const COULEURS: Record<string, number> = {
  rouge: 0xe8413c, orange: 0xff8a2b, jaune: 0xffc928, vert: 0x35b558, turquoise: 0x1fb5a8, bleu: 0x2f7df0, violet: 0x8a4df0, rose: 0xf565a8,
  mur: 0x7d8fd0, bas: 0x2f8f9e, plinthe: 0x28305e, sol: 0x5b5aa6, sol2: 0x6a68b8, dalle: 0x8a86cf, plafond: 0x3c4378, creme: 0xfff0cf, blanc: 0xf4f6ff, gris: 0x8d95ad, fonce: 0x343a55, noir: 0x171a2b, bois: 0xd18a4a,
};
export const plastique = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: 0 });
export const neon = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
/** Ne se voit pas, mais arrête la lumière. */
export const invisible = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });

export function peindre(g: THREE.BufferGeometry, c: number | string): THREE.BufferGeometry {
  const k = new THREE.Color(typeof c === "string" ? COULEURS[c]! : c), n = g.getAttribute("position").count, t = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(t, i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(t, 3)); return g;
}
const TENON = new THREE.CylinderGeometry(.15, .15, .06, 14, 1).translate(0, .03, 0); // le petit rond des briques
interface Options { r?: number; tenons?: boolean; solide?: boolean; neon?: boolean; ombre?: boolean; tourne?: number }

/** Assemble des blocs, puis les fond en quelques maillages : beaucoup de détails, peu de travail pour le téléphone. */
export class Chantier {
  readonly groupe = new THREE.Group(); private tas = new Map<string, THREE.BufferGeometry[]>(); private tenons: { m: THREE.Matrix4; c: THREE.Color }[] = [];
  private solides: Boite[];
  constructor(solides: Boite[]) { this.solides = solides; }
  geo(g: THREE.BufferGeometry, cle = "ombre"): void { const x = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(x.attributes)) if (!["position", "normal", "color"].includes(a)) x.deleteAttribute(a); const t = this.tas.get(cle); if (t) t.push(x); else this.tas.set(cle, [x]); }
  /** Un bloc posé en y, centré en x et z. */
  bloc(x: number, y: number, z: number, l: number, h: number, p: number, c: string, o: Options = {}): void {
    const r = o.r ?? .05, g = r > 0 ? new RoundedBoxGeometry(l, h, p, 2, Math.min(r, l / 2.01, h / 2.01, p / 2.01)) : new THREE.BoxGeometry(l, h, p, 1, 1, Math.ceil(p / 2.5)); if (o.tourne) g.rotateY(o.tourne);
    this.geo(peindre(g.translate(x, y + h / 2, z), c), o.neon ? "neon" : o.ombre === false ? "plat" : "ombre"); if (o.solide !== false) this.solides.push(boite(x, y, z, l, h, p)); if (o.tenons) this.semer(x, y + h, z, l, p, c);
  }
  semer(x: number, y: number, z: number, l: number, p: number, c: string): void {
    const nx = Math.max(1, Math.floor(l / .5)), nz = Math.max(1, Math.floor(p / .5)), k = new THREE.Color(COULEURS[c]!); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) this.tenons.push({ m: new THREE.Matrix4().makeTranslation(x + (i - (nx - 1) / 2) * .5, y, z + (j - (nz - 1) / 2) * .5), c: k });
  }
  finir(): THREE.Group {
    for (const [cle, t] of this.tas) { const m = new THREE.Mesh(mergeGeometries(t), cle === "neon" ? neon : plastique); m.castShadow = cle === "ombre"; m.receiveShadow = cle !== "neon"; this.groupe.add(m); }
    if (this.tenons.length) { const m = new THREE.InstancedMesh(TENON, new THREE.MeshStandardMaterial({ roughness: .42 }), this.tenons.length); this.tenons.forEach((t, i) => { m.setMatrixAt(i, t.m); m.setColorAt(i, t.c); }); m.receiveShadow = true; m.name = "tenons"; this.groupe.add(m); }
    return this.groupe;
  }
}

/* ── Écriture dans le décor ── */
export const POLICE = '"Fredoka One", Nunito, sans-serif';
export function toile(l: number, h: number, dessin: (c: CanvasRenderingContext2D, l: number, h: number) => void): THREE.CanvasTexture {
  const e = document.createElement("canvas"); e.width = l; e.height = h; dessin(e.getContext("2d")!, l, h); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Une étiquette toujours face à l'élève, lisible même dans le noir. */
export function etiquette(texte: string, o: { fond?: string; encre?: string; taille?: number } = {}): THREE.Sprite {
  const m = document.createElement("canvas").getContext("2d")!; m.font = `64px ${POLICE}`; const l = Math.ceil(m.measureText(texte).width) + (o.fond ? 64 : 32), h = 100;
  const t = toile(l, h, (c) => { if (o.fond) { c.fillStyle = o.fond; c.beginPath(); c.roundRect(4, 6, l - 8, h - 12, 26); c.fill(); } c.font = `64px ${POLICE}`; c.textAlign = "center"; c.textBaseline = "middle"; if (!o.fond) { c.lineWidth = 14; c.lineJoin = "round"; c.strokeStyle = "#12142a"; c.strokeText(texte, l / 2, h / 2 + 4); } c.fillStyle = o.encre ?? "#fff"; c.fillText(texte, l / 2, h / 2 + 4); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true, fog: false, toneMapped: false })), k = o.taille ?? .42; s.scale.set(k * l / h, k, 1); s.renderOrder = 20; return s;
}
export function jeter(o: THREE.Object3D): void { o.removeFromParent(); o.traverse((x) => { const m = x as THREE.Mesh; if (x instanceof THREE.Sprite) { x.material.map?.dispose(); x.material.dispose(); } else if (m.isMesh) m.geometry.dispose(); }); }
/** Un trait lumineux entre deux points. */
export function trait(a: THREE.Vector3, b: THREE.Vector3, c: number, e = .03, dessus = false): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(e, e, 1), new THREE.MeshBasicMaterial({ color: c, fog: false, toneMapped: false, depthTest: !dessus, transparent: dessus })); if (dessus) m.renderOrder = 15; tendre(m, a, b); return m;
}
export function tendre(m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3): void { m.position.copy(a).add(b).multiplyScalar(.5); m.scale.z = Math.max(.001, a.distanceTo(b)); m.lookAt(b); }

let halo: THREE.Texture | null = null;
/** Un halo doux autour des lampes. */
export function lueur(c: number, taille: number, force = .7): THREE.Sprite {
  halo ??= toile(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,255,255,.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: force })); s.scale.setScalar(taille); return s;
}

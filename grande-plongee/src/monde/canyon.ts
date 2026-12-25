// Le canyon : un relief continu, fabriqué par tronçons au fur et à mesure de la descente, puis garni selon la zone.
import * as T from "three";
import { Hasard } from "../moteur/hasard.ts";
import { U, bruit2, eclairer, type Ressources } from "./ressources.ts";

export const PAS = 84, PENTE = 0.2;
export const ECART = 11;
/** Hauteur du trajet du sous-marin à la distance s. */
export const route = (s: number): number => -s * PENTE;
const doux = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Là où il n'y a qu'un passage, pas d'éperon au milieu : le chemin doit rester libre. */
let deuxPassages: (k: number) => boolean = () => true;
export const regler = (f: (k: number) => boolean): void => { deuxPassages = f; };
/** Hauteur du sol : un couloir creusé entre deux parois, avec un éperon rocheux au milieu là où les passages se séparent. */
export function sol(x: number, s: number): number {
  const a = Math.abs(x), k = ((s % PAS) + PAS) % PAS, large = 15 + bruit2(s * .03, x > 0 ? 3 : 9) * 7 + doux(10, 22, k) * (1 - doux(50, 62, k)) * 6;
  const paroi = doux(large, large + 15, a) * (17 + bruit2(s * .05, x * .05) * 15), eperon = !deuxPassages(Math.floor(s / PAS)) ? 0 : doux(17, 26, k) * (1 - doux(40, 50, k)) * (1 - doux(2.2, 6.2, a)) * 9;
  return route(s) - 5.2 + paroi + eperon * (.75 + bruit2(s * .3, x * .3) * .5) + (bruit2(x * .16, s * .16) - .5) * 2.2 + (bruit2(x * .5, s * .5) - .5) * .55;
}
interface Semis { nom: string; nb: number; ech: [number, number]; ou: "sol" | "bord" | "paroi"; enfonce?: number; lueur?: string }
const S = (nom: string, nb: number, a: number, b: number, ou: Semis["ou"] = "bord", enfonce = .1, lueur?: string): Semis => ({ nom, nb, ech: [a, b], ou, enfonce, ...(lueur ? { lueur } : {}) });
const GARNITURE: Semis[][] = [
  [S("corail_a", 10, 1.2, 2.6), S("corail_b", 7, 1, 2.2), S("corail_c", 8, 1.2, 2.4), S("corail_d", 7, 1, 2.2), S("corail_e", 8, 1, 2.4), S("tube_a", 9, .7, 1.5), S("tube_b", 7, .7, 1.5), S("tube_c", 7, .7, 1.6), S("algue_a", 14, .8, 1.7), S("algue_b", 12, .8, 1.8), S("algue_c", 14, .8, 1.7), S("algue_d", 22, .8, 1.8, "sol"), S("roche_1", 6, 1.6, 4, "paroi", .3), S("roche_3", 7, 1.5, 3.6, "paroi", .3), S("roche_5", 7, 1.4, 3.4, "paroi", .3), S("sable_a", 3, .8, 1.4, "bord", .3)],
  [S("corail_a", 4, 1, 2), S("corail_d", 6, 1.2, 2.8), S("corail_c", 4, 1, 2), S("algue_a", 10, 1, 2), S("algue_c", 16, 1.2, 2.6), S("algue_b", 8, 1.2, 2.4), S("algue_d", 16, 1, 2, "sol"), S("tonneau", 4, .8, 1.3, "sol", .25), S("caisse", 4, .8, 1.3, "sol", .3), S("canon", 2, .8, 1.2, "sol", .25), S("mat", 1, .8, 1.2, "bord", .15), S("bouteille", 4, .7, 1.2, "sol", .2), S("roche_2", 8, 1.6, 4, "paroi", .3), S("roche_4", 8, 1.5, 4, "paroi", .3), S("roche_7", 6, 1.4, 3.5, "paroi", .3), S("roc_a", 2, .8, 1.5, "bord", .2)],
  [S("tour", 1, .7, 1, "bord", .12), S("tour_base", 1, .8, 1.1, "bord", .2), S("mur", 3, .8, 1.2, "bord", .25), S("fenetre", 2, .8, 1.2, "bord", .3), S("algue_c", 8, 1.2, 2.2, "bord", .1, "#1fd3b5"), S("corail_d", 8, 1, 2.4, "bord", .1, "#7a4dff"), S("tube_a", 6, .8, 1.6, "bord", .1, "#ff3fae"), S("roc_b", 4, .9, 1.8, "bord", .2), S("roc_c", 3, .9, 1.8, "bord", .2), S("roche_1", 9, 2, 5, "paroi", .3), S("roche_6", 8, 1.8, 4.4, "paroi", .3)],
  [S("roche_1", 14, 1.5, 5.5, "bord", .25), S("roche_2", 8, 2, 5, "paroi", .3), S("roche_3", 8, 2, 5, "paroi", .3), S("roc_a", 4, 1, 2, "bord", .2), S("roc_c", 4, 1, 2, "bord", .2), S("corail_b", 9, 1, 2.4, "bord", .1, "#ff5a2c"), S("tube_b", 8, .8, 1.8, "bord", .1, "#ff9d2c"), S("corail_e", 6, 1, 2.2, "bord", .1, "#2cc8ff"), S("fantome", 1, .7, .7, "paroi", .2)],
];
/** Arche naturelle ou porte en ruine : ce que l'on traverse au choix d'un passage. */
function arche(r: Ressources, zone: number, h: Hasard, mettre: (nom: string, m: T.Matrix4) => void, x: number, s: number): void {
  const o = new T.Object3D(), poser = (nom: string, dx: number, dy: number, dz: number, e: number | [number, number, number], rx = 0, ry = 0, rz = 0) => { o.position.set(x + dx, sol(x + dx, s) * 0 + route(s) - 5.4 + dy, -s + dz); o.rotation.set(rx, ry, rz); if (typeof e === "number") o.scale.setScalar(e); else o.scale.set(...e); o.updateMatrix(); mettre(nom, o.matrix.clone()); };
  if (zone === 2) { poser("porte", 0, -1.6, 0, [3.6, 3.7, 1.9], 0, h.vrai() ? 0 : .05); return; }
  const n = `roche_${h.entier(1, 7)}`;
  for (const c of [-1, 1]) { poser("roche_1", c * 8.3, -1, 0, [2.6, 4.2, 2.6], 0, h.entier(0, 6), c * .1); poser(`roche_${h.entier(2, 7)}`, c * 9.6, -.6, 2.5, 2.1, 0, h.entier(0, 6)); poser(n, c * 5, 10.6, h.suivant() * 1.5 - .7, [2.9, 1.5, 2.1], .3, h.entier(0, 6), -c * .55); }
  poser(`roche_${h.entier(2, 7)}`, 0, 12, 0, [3.1, 1.2, 2.1], .1, h.entier(0, 6), .12);
  if (zone < 2) for (let i = 0; i < 9; i++) { const c = h.vrai() ? 1 : -1; poser(["corail_a", "corail_c", "corail_e", "algue_c", "tube_a", "corail_d"][h.entier(0, 5)]!, c * (5.6 + h.suivant() * 3), i < 4 ? 12.6 - h.suivant() * 1.2 : .2, 1.4 + h.suivant() * 2, .9 + h.suivant() * .8, 0, h.suivant() * 6, (h.suivant() - .5) * .5); }
}
const TEINTE = ["#e2c791", "#7c9a99", "#5a6488", "#3b3f5c"], HAUT = ["#c79a78", "#5f8691", "#48527a", "#2d3150"];
/** Des points répartis sur une pièce du décor (sommets, milieux des arêtes et des faces), pour savoir où elle est vraiment. */
const echantillons = new Map<string, Float32Array>();
function echantillon(r: Ressources, nom: string): Float32Array {
  const deja = echantillons.get(nom); if (deja) return deja; const vus = new Set<string>(), l: number[] = [], met = (x: number, y: number, z: number) => { const c = `${Math.round(x * 5)},${Math.round(y * 5)},${Math.round(z * 5)}`; if (vus.has(c)) return; vus.add(c); l.push(x, y, z); };
  for (const { geo } of r.piece(nom).morceaux) { const p = geo.attributes.position!, ix = geo.index, n = ix ? ix.count : p.count, v = [0, 1, 2].map(() => new T.Vector3()) as [T.Vector3, T.Vector3, T.Vector3]; for (let i = 0; i + 2 < n; i += 3) { v.forEach((q, k) => q.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k)); const [a, b, c] = v, pas = Math.min(6, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / .35)); for (let u = 0; u <= pas; u++) for (let w = 0; w <= pas - u; w++) { const e = u / pas, f = w / pas, g = 1 - e - f; met(a.x * e + b.x * f + c.x * g, a.y * e + b.y * f + c.y * g, a.z * e + b.z * f + c.z * g); } } }
  const f = Float32Array.from(l); echantillons.set(nom, f); return f;
}
const matSol = new Map<string, T.Material>();
function lueur(m: T.Material, c: string): T.Material { const k = `${m.uuid}${c}`; let n = matSol.get(k); if (!n) { const l = (m as T.MeshLambertMaterial).clone(); l.emissive.set(c); l.emissiveIntensity = .55; l.color.multiplyScalar(.5); eclairer(l, .9); matSol.set(k, (n = l)); } return n; }

export function troncon(r: Ressources, k: number, zone: number, suivante: number, graine: number, fourche: boolean): T.Group {
  const g = new T.Group(), h = new Hasard(graine * 977 + k * 131 + 5), nx = 44, nz = 30, L = 116, geo = new T.PlaneGeometry(L, PAS, nx, nz); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position!, col = new Float32Array(p.count * 3), a = new T.Color(TEINTE[zone]), a2 = new T.Color(TEINTE[suivante]), b = new T.Color(HAUT[zone]), b2 = new T.Color(HAUT[suivante]), c = new T.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * (1 + Math.abs(p.getX(i)) * .002), s = k * PAS + PAS / 2 - p.getZ(i), y = sol(x, s), t = (s - k * PAS) / PAS; p.setXYZ(i, x, y, -s); c.copy(a).lerp(a2, t * t); const q = b.clone().lerp(b2, t * t); c.lerp(q, doux(0, 9, y - route(s) + 5)); c.multiplyScalar(.86 + bruit2(x * .7, s * .7) * .28); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute("color", new T.BufferAttribute(col, 3)); const plat = geo.toNonIndexed(); plat.computeVertexNormals(); geo.dispose();
  let m = matSol.get("sol"); if (!m) matSol.set("sol", (m = eclairer(new T.MeshLambertMaterial({ vertexColors: true }), 1.1))); const terre = new T.Mesh(plat, m); g.add(terre);
  const lots = new Map<string, { ms: T.Matrix4[]; lueur?: string }>(), solides = new Map<number, number[]>(), pt = new T.Vector3(), mettre = (nom: string, mt: T.Matrix4, l?: string) => { if (Math.abs(mt.elements[12]!) < 27) { const e = echantillon(r, nom); for (let i = 0; i < e.length; i += 3) { pt.set(e[i]!, e[i + 1]!, e[i + 2]!).applyMatrix4(mt); const c = Math.floor(-pt.z); let q = solides.get(c); if (!q) solides.set(c, (q = [])); q.push(pt.x, pt.y); } } const cle = nom + (l ?? ""); const x = lots.get(cle) ?? { ms: [], ...(l ? { lueur: l } : {}) }; x.ms.push(mt); lots.set(cle, x); };
  const o = new T.Object3D();
  for (const q of GARNITURE[zone]!) for (let i = 0; i < q.nb; i++) {
    const s = k * PAS + h.suivant() * PAS, kk = s - k * PAS, cote = h.vrai() ? 1 : -1; let x = q.ou === "sol" ? (h.suivant() - .5) * 26 : q.ou === "bord" ? cote * (13.5 + h.suivant() * 10) : cote * (22 + h.suivant() * 22);
    if (kk > 14 && kk < 54 && Math.abs(Math.abs(x) - ECART) < 5) x = cote * (19 + h.suivant() * 6);      // rien dans les deux passages
    if (kk > 50 && Math.abs(x) < 13) x = cote * (13 + h.suivant() * 6);      // rien là où l'on s'arrête devant une rencontre
    if (!fourche && kk > 8 && Math.abs(x) < 9) x = cote * (10 + h.suivant() * 7);
    const e = q.ech[0] + h.suivant() * (q.ech[1] - q.ech[0]), t = r.piece(q.nom).taille; const penche = q.ou === "sol" && /tonneau|caisse|canon|bouteille/.test(q.nom);
    o.position.set(x, sol(x, s) - t.y * e * (q.enfonce ?? .1), -s); o.rotation.set(penche ? (h.suivant() - .5) * 1.6 : (h.suivant() - .5) * .3, h.suivant() * 6.3, (h.suivant() - .5) * (penche ? 1.2 : .3)); o.scale.setScalar(e); o.updateMatrix(); mettre(q.nom, o.matrix.clone(), q.lueur);
  }
  if (fourche) { const s = k * PAS + 30; arche(r, zone, h, mettre, -ECART, s); arche(r, zone, h, mettre, ECART, s + 1); }
  else arche(r, zone === 2 ? 3 : zone, h, mettre, 0, k * PAS + 34);
  for (const [cle, { ms, lueur: l }] of lots) { const nom = l ? cle.slice(0, -l.length) : cle; for (const q of r.piece(nom).morceaux) { const im = new T.InstancedMesh(q.geo, l ? lueur(q.mat, l) : q.mat, ms.length); ms.forEach((mt, i) => im.setMatrixAt(i, mt)); im.computeBoundingSphere(); g.add(im); } }
  g.userData.solides = solides; g.userData.jeter = () => { plat.dispose(); g.traverse((x) => { if (x instanceof T.InstancedMesh) x.dispose(); }); };
  return g;
}

/** Banc de poissons : une seule géométrie, des dizaines d'exemplaires qui ondulent. */
export class Banc {
  readonly mesh: T.InstancedMesh; private o = new T.Object3D(); private n: number; private p: { a: number; r: number; y: number; v: number; e: number; z: number }[] = []; centre = new T.Vector3(); private sens = 1;
  constructor(geo: T.BufferGeometry, teinte: string, n: number, h: Hasard, etale = 6) {
    const m = new T.MeshLambertMaterial({ vertexColors: true, color: teinte }); m.onBeforeCompile = (s) => { s.uniforms.uTemps = U.temps; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTemps;").replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\n transformed.x += sin(uTemps*9.0 + position.z*2.2 + instanceMatrix[3][0]*3.0) * .16 * smoothstep(.5,-.9,position.z);\n#endif"); };
    this.n = n; this.mesh = new T.InstancedMesh(geo, m, n); this.mesh.frustumCulled = false; this.sens = h.vrai() ? 1 : -1;
    for (let i = 0; i < n; i++) this.p.push({ a: h.suivant() * 6.3, r: 2 + h.suivant() * etale, y: (h.suivant() - .5) * etale * .7, v: .25 + h.suivant() * .12, e: .32 + h.suivant() * .3, z: h.suivant() * 2 });
  }
  avancer(t: number): void { this.p.forEach((q, i) => { const a = q.a + t * q.v * this.sens, R = q.r * 1.6; this.o.position.set(this.centre.x + Math.cos(a) * R, this.centre.y + q.y + Math.sin(t * .7 + q.z) * .5, this.centre.z + Math.sin(a) * R * .8); this.o.rotation.set(0, Math.atan2(-Math.sin(a) * this.sens, Math.cos(a) * .8 * this.sens), 0); this.o.scale.setScalar(q.e); this.o.updateMatrix(); this.mesh.setMatrixAt(i, this.o.matrix); }); this.mesh.instanceMatrix.needsUpdate = true; void this.n; }
}

// Le monde : la mer, le ciel, les îles, et de quoi fabriquer des objets. Tout est modelé ici, en code : aucun modèle à télécharger.
// Une île pas encore mesurée est en papier, avec ses courbes de niveau. La couleur arrive par ondes (uOndes).
import * as THREE from 'three';
export { THREE };
import { hasard } from './maths.js';

export const C = { papier: 0xf3e9d2, encre: 0x2b3a55, bois: 0xb9814f, boisF: 0x8a5a35, boisC: 0xd9a871, pierre: 0x9b9a94, pierreF: 0x77767a, sable: 0xf0d79c, herbe: 0x86b84f, herbeF: 0x5c9a49, roche: 0xa58f7a, rouge: 0xd9503f, jaune: 0xf5b83d, bleu: 0x3f7fbf, vert: 0x4f9e6b, blanc: 0xfbf6ea, noir: 0x2f2a33, rose: 0xe88f9a, violet: 0x8169b3, orange: 0xec8a3c, peau: 0xf0c49a, peauF: 0x9a6240, or: 0xe9b949 };

// ── Matière commune ────────────────────────────────────────────────────────
const TETE = `uniform vec4 uOndes[4]; varying vec3 vMonde;\n`;
export function matiere(options = {}, lavis = 0) {   // lavis : ce qu'il reste de couleur sur le papier (les objets à mesurer doivent se voir)
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...options });
  m.ondes = { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, -10)) };
  m.onBeforeCompile = s => {
    s.uniforms.uOndes = m.ondes;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMonde;').replace('#include <project_vertex>', '#include <project_vertex>\nvMonde = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + TETE).replace('#include <opaque_fragment>', `
      float bord = -99.; for (int i = 0; i < 4; i++) bord = max(bord, uOndes[i].w - distance(vMonde.xz, uOndes[i].xz));
      float coul = smoothstep(0., 1.4, bord);
      if (coul < 1.) {
        float lum = clamp(dot(outgoingLight, vec3(.33)) / max(.12, dot(diffuseColor.rgb, vec3(.33))), 0., 1.6);
        vec3 pap = vec3(.955, .905, .8) * (.62 + .36 * min(lum, 1.15));
        float h = vMonde.y / 1.5, l = abs(fract(h - .5) - .5) / max(fwidth(h), .0001);
        ${lavis ? `pap = mix(pap, outgoingLight, ${lavis.toFixed(2)});` : 'pap = mix(vec3(.27, .33, .47), pap, .45 + .55 * smoothstep(.5, 1.5, l));'}
        outgoingLight = mix(pap, outgoingLight, coul) + vec3(1., .75, .3) * smoothstep(-1.2, 0., bord) * (1. - coul) * .8 * step(-1.2, bord);
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'papier' + (options.transparent ? 't' : '') + lavis;
  return m;
}
export const TOUJOURS = matiere(); TOUJOURS.ondes.value[0].set(0, 0, 0, 1e6);   // bateau, personnages : toujours en couleur

// ── Un tas de formes de couleur, réunies en un seul maillage ───────────────
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E3 = new THREE.Euler(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), COUL = new THREE.Color();
let grainT = 1; const grain = () => { grainT = (grainT * 16807) % 2147483647; return grainT / 2147483647; };
export class Tas {
  constructor() { this.p = []; this.c = []; }
  // g : géométrie, col : couleur, o : { x, y, z, rx, ry, rz, sx, sy, sz, j (variation de teinte) }
  mettre(g, col, o = {}) {
    const n = g.index ? g.toNonIndexed() : g, P = n.attributes.position;
    M4.compose(V1.set(o.x || 0, o.y || 0, o.z || 0), Q4.setFromEuler(E3.set(o.rx || 0, o.ry || 0, o.rz || 0)), V2.set(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));
    const v = new THREE.Vector3(), j = o.j ?? 0.05; COUL.set(col); let k = 1;
    for (let i = 0; i < P.count; i++) {
      if (i % 3 == 0) k = 1 + (grain() - 0.5) * 2 * j;
      v.fromBufferAttribute(P, i).applyMatrix4(M4); this.p.push(v.x, v.y, v.z); this.c.push(COUL.r * k, COUL.g * k, COUL.b * k);
    }
    return this;
  }
  boite(w, h, d, col, x = 0, y = 0, z = 0, o = {}) { return this.mettre(new THREE.BoxGeometry(w, h, d), col, { x, y: y + h / 2, z, ...o }); }   // posée sur y
  tube(r1, r2, h, col, x = 0, y = 0, z = 0, o = {}) { return this.mettre(new THREE.CylinderGeometry(r2, r1, h, o.n || 10), col, { x, y: y + h / 2, z, ...o }); }   // r1 en bas
  boule(r, col, x = 0, y = 0, z = 0, o = {}) { return this.mettre(new THREE.IcosahedronGeometry(r, o.d ?? 1), col, { x, y, z, ...o }); }
  // une barre d'un point à un autre
  barre(a, b, r, col, n = 6) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()), e = new THREE.Euler().setFromQuaternion(q); return this.mettre(new THREE.CylinderGeometry(r, r, L, n), col, { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, z: (A.z + B.z) / 2, rx: e.x, ry: e.y, rz: e.z }); }
  fin(mat = TOUJOURS) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals();
    return new THREE.Mesh(g, mat);
  }
}
export const plat = (col, op = 1, o = {}) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, side: THREE.DoubleSide, depthWrite: op >= 1, ...o });

// Une petite figurine de bois : le corps est à son origine, les pieds en y = 0
export function figurine({ habit = C.jaune, peau = C.peau, coiffe = 'bonnet', couleur = C.rouge, taille = 1.6, plus } = {}) {
  const t = new Tas(), h = 1;
  t.tube(0.26, 0.17, 0.62, habit, 0, 0, 0, { n: 12, j: .02 }).tube(0.27, 0.27, 0.05, C.boisF, 0, 0, 0, { n: 12 }).boule(0.21, peau, 0, 0.76, 0, { j: .015, d: 2 });
  for (const s of [-1, 1]) { t.boule(0.026, C.noir, s * 0.075, 0.79, 0.19, { d: 0 }).boule(0.03, 0xe8917a, s * 0.13, 0.72, 0.155, { d: 0 }).barre([s * 0.17, 0.52, 0], [s * 0.3, 0.26, 0.05], 0.05, habit).boule(0.06, peau, s * 0.31, 0.23, 0.05); }
  t.boule(0.032, peau, 0, 0.745, 0.21, { d: 0 });
  if (coiffe == 'bonnet') t.mettre(new THREE.SphereGeometry(0.225, 10, 5, 0, 7, 0, 1.5), couleur, { y: 0.79 }).boule(0.06, C.blanc, 0, 1.03, 0);
  if (coiffe == 'ciré') t.mettre(new THREE.SphereGeometry(0.225, 10, 5, 0, 7, 0, 1.5), couleur, { y: 0.8 }).tube(0.33, 0.24, 0.05, couleur, 0, 0.8, -0.03);
  if (coiffe == 'haut') t.tube(0.32, 0.32, 0.035, couleur, 0, 0.9, 0, { n: 14 }).tube(0.2, 0.22, 0.3, couleur, 0, 0.93, 0, { n: 14 }).tube(0.206, 0.208, 0.06, C.rouge, 0, 0.94, 0, { n: 14 });
  if (coiffe == 'chignon') t.mettre(new THREE.SphereGeometry(0.225, 10, 6, 0, 7, 0, 1.75), couleur, { y: 0.79, rx: -0.35 }).boule(0.1, couleur, 0, 1.02, -0.08);
  if (coiffe == 'casquette') t.mettre(new THREE.SphereGeometry(0.225, 10, 5, 0, 7, 0, 1.45), couleur, { y: 0.8 }).boite(0.26, 0.03, 0.18, couleur, 0, 0.83, 0.24);
  if (plus == 'barbe') t.mettre(new THREE.ConeGeometry(0.16, 0.3, 8), C.blanc, { y: 0.6, z: 0.13, rx: Math.PI - 0.25 });
  if (plus == 'tablier') t.boite(0.26, 0.42, 0.04, C.blanc, 0, 0.06, 0.2, { rx: -0.13 });
  const m = t.fin(); m.scale.setScalar(taille / h); return m;
}

// ── Bruit et relief ────────────────────────────────────────────────────────
const val = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function bruit(x, y, s) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (val(i, j, s) * (1 - a) + val(i + 1, j, s) * a) * (1 - b) + (val(i, j + 1, s) * (1 - a) + val(i + 1, j + 1, s) * a) * b; }
const adouci = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Où sont les îles (x, z), leur rayon, leur sommet, et la direction de leurs trois places. eau : la place est une crique.
export const PLAN = [
  { x: 0, z: 0, R: 76, haut: 13, a0: 1.25, eau: [1, 1, 1] },
  { x: 235, z: -95, R: 74, haut: 27, a0: 2.6, eau: [0, 0, 0] },
  { x: 95, z: -290, R: 76, haut: 17, a0: 1.3, eau: [0, 0, 0] },
  { x: 330, z: 150, R: 70, haut: 22, a0: 2.9, eau: [0, 0, 0] },
  { x: -230, z: -120, R: 74, haut: 15, a0: 0.2, eau: [0, 0, 0] },
  { x: 105, z: 285, R: 78, haut: 16, a0: 4.4, eau: [1, 1, 1] },
  { x: -165, z: 215, R: 72, haut: 14, a0: 5.4, eau: [0, 0, 0] },
  { x: -150, z: -365, R: 74, haut: 32, a0: 0.9, eau: [0, 0, 0] },
  { x: 390, z: -345, R: 84, haut: 36, a0: 2.2, eau: [0, 0, 0] }
];
export const SOL = 2.2, PLACE = 0.56;
PLAN.forEach((I, n) => { I.places = [0, 1, 2].map(k => { const a = I.a0 + k * 2.094; return { a, eau: I.eau[k], x: Math.cos(a) * I.R * PLACE, z: Math.sin(a) * I.R * PLACE }; }); I.n = n; });
export function hauteur(I, x, z) {   // x, z : depuis le centre de l'île
  const d = Math.hypot(x, z), a = Math.atan2(z, x), bord = I.R * (0.9 + 0.2 * bruit(Math.cos(a) * 1.6 + 9, Math.sin(a) * 1.6 + 9, I.n + 3)), t = d / bord;
  if (t > 1.5) return -9;
  let h = (1 - adouci(0.55, 1.06, t)) * 6 - 3.2 + (1 - adouci(0, 0.62, t)) * I.haut * (0.75 + 0.5 * bruit(x * 0.06, z * 0.06, I.n)) + (bruit(x * 0.13, z * 0.13, I.n + 50) - 0.5) * 2.4 * (1 - adouci(0.8, 1, t));
  h -= adouci(1, 1.4, t) * 6;
  for (const p of I.places) {
    const u = -(x - p.x) * Math.sin(p.a) + (z - p.z) * Math.cos(p.a), v = (x - p.x) * Math.cos(p.a) + (z - p.z) * Math.sin(p.a);   // u : le long, v : vers le large
    const k = p.eau ? (1 - adouci(17, 23, Math.abs(u))) * adouci(-13, -7, v) : 1 - adouci(15, 22, Math.hypot(u, v * 1.1));
    h = h * (1 - k) + (p.eau ? -2.6 : SOL) * k;
  }
  return h;
}

function arbre(t, x, y, z, r, genre) {
  const k = 0.8 + r() * 0.7, a = r() * 6;
  if (genre == 0) { t.tube(0.22 * k, 0.15 * k, 1.6 * k, C.boisF, x, y - 0.2, z, { n: 5 }); for (let i = 0; i < 3; i++) t.mettre(new THREE.ConeGeometry((1.5 - i * 0.36) * k, 1.7 * k, 7), i % 2 ? 0x4e8f55 : 0x427f4e, { x, y: y + (1.9 + i * 0.95) * k, z, ry: a + i }); }
  else if (genre == 1) { t.tube(0.24 * k, 0.16 * k, 1.8 * k, C.boisF, x, y - 0.2, z, { n: 5 }); t.boule(1.3 * k, 0x7cb050, x, y + 2.5 * k, z, { ry: a, j: .09 }).boule(0.9 * k, 0x93c25c, x + 0.7 * k, y + 2.1 * k, z + 0.3, { ry: a, j: .09 }); }
  else if (genre == 2) { const px = x + Math.cos(a) * k, pz = z + Math.sin(a) * k, h = y + 4 * k; t.barre([x, y - 0.3, z], [(x + px) / 2 - 0.1, y + 2 * k, (z + pz) / 2], 0.2 * k, C.boisC).barre([(x + px) / 2 - 0.1, y + 2 * k, (z + pz) / 2], [px, h, pz], 0.15 * k, C.boisC); for (let i = 0; i < 6; i++) { const b = i * 1.047 + a; t.mettre(new THREE.ConeGeometry(0.42 * k, 2.3 * k, 4), i % 2 ? 0x6fae4e : 0x58994a, { x: px + Math.cos(b) * k, y: h - 0.25 * k, z: pz + Math.sin(b) * k, rz: -1.85, ry: -b, sx: .35 }); } }
  else t.boule(0.7 * k, C.roche, x, y + 0.1, z, { ry: a, sy: 0.75, d: 0, j: .1 }).boule(0.4 * k, C.pierre, x + 0.7 * k, y, z, { ry: a, d: 0, j: .1 });
}
function maison(t, x, y, z, ry, mur, toit) {
  const g = (geo, c, lx, ly, lz, o = {}) => t.mettre(geo, c, { x: x + lx * Math.cos(ry) + lz * Math.sin(ry), y: y + ly, z: z - lx * Math.sin(ry) + lz * Math.cos(ry), ry, ...o });
  g(new THREE.BoxGeometry(3, 2.6, 2.6), mur, 0, 1, 0); const p = new THREE.CylinderGeometry(0.01, 2.35, 1.5, 4, 1); p.rotateY(Math.PI / 4); g(p, toit, 0, 3.05, 0, { j: .09 });
  g(new THREE.BoxGeometry(0.7, 1.3, 0.1), C.boisF, -0.5, 0.75, 1.32); g(new THREE.BoxGeometry(0.6, 0.6, 0.1), 0x9fd3e6, 0.75, 1.3, 1.32); g(new THREE.BoxGeometry(0.4, 1.1, 0.4), C.pierreF, 0.8, 3.3, -0.3);
}

export function ile(I) {
  const N = 64, L = I.R * 2.7, mat = matiere(), t = new Tas(), r = hasard(I.n * 77 + 5), G = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = (i / N - 0.5) * L, z = (j / N - 0.5) * L; G.push([x, hauteur(I, x, z), z]); }
  const col = new THREE.Color(), tri = (a, b, c) => {
    const y = (a[1] + b[1] + c[1]) / 3; if (y < -4.5) return;
    const ny = Math.abs(V1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize().y);
    col.set(y < 1.1 ? C.sable : ny < 0.72 ? C.roche : y > 17 ? 0xd8d2c4 : y > 9 ? C.herbeF : C.herbe); const k = 0.95 + r() * 0.1;
    for (const p of [a, b, c]) { t.p.push(...p); t.c.push(col.r * k, col.g * k, col.b * k); }
  };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = G[j * (N + 1) + i], b = G[j * (N + 1) + i + 1], c = G[(j + 1) * (N + 1) + i], d = G[(j + 1) * (N + 1) + i + 1]; if ((i + j) % 2) { tri(a, c, b); tri(b, c, d); } else { tri(a, c, d); tri(a, d, b); } }
  // Arbres, rochers et maisons : jamais sur une place, ni entre la place et la caméra
  const libre = (x, z, m = 0) => { const d = Math.hypot(x, z); return I.places.every(p => { const u = -(x - p.x) * Math.sin(p.a) + (z - p.z) * Math.cos(p.a), v = (x - p.x) * Math.cos(p.a) + (z - p.z) * Math.sin(p.a); return Math.hypot(u, v) > 18 + m && !(v > 0 && Math.abs(u) < 20 + v * 0.3) && d; }); };
  let n = 0; for (let k = 0; k < 900 && n < 62; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * I.R * 0.95, x = Math.cos(a) * d, z = Math.sin(a) * d, y = hauteur(I, x, z); if (y < 0.7 || y > 19 || !libre(x, z)) continue; const s = [2, 0, 1, 0, 2, 2, 1, 0, 1][I.n]; arbre(t, x, y, z, r, r() < 0.16 ? 3 : y < 1.8 ? 2 : r() < 0.7 ? s : 1); n++; }
  const nb = [7, 4, 3, 2, 4, 5, 6, 2, 0][I.n]; n = 0; for (let k = 0; k < 600 && n < nb; k++) { const a = r() * 6.283, d = (0.3 + r() * 0.5) * I.R, x = Math.cos(a) * d, z = Math.sin(a) * d, y = hauteur(I, x, z); if (y < 1.5 || y > 7 || !libre(x, z, 1)) continue; maison(t, x, y - 0.3, z, Math.atan2(x, z), [C.blanc, 0xf6e3c0, 0xe9d7f0][n % 3], [C.rouge, C.bleu, C.orange, C.vert][n % 4]); n++; }
  const m = t.fin(mat); m.position.set(I.x, 0, I.z); m.updateMatrixWorld(); m.matrixAutoUpdate = false; m.geometry.computeBoundingSphere();
  I.mat = mat; I.matS = matiere({}, .5); I.matS.ondes = mat.ondes; I.maille = m; return m;
}

// ── La mer ─────────────────────────────────────────────────────────────────
export const MER = { t: { value: 0 }, iles: { value: PLAN.map(I => new THREE.Vector4(I.x, I.z, I.R, 0)) }, bateau: { value: new THREE.Vector3(0, 0, 70) }, nuit: { value: 0 } };
export const vague = (x, z, t) => 0.22 * Math.sin(x * 0.09 + t * 0.9) + 0.18 * Math.sin(z * 0.12 - t * 1.1 + x * 0.04) + 0.1 * Math.sin((x + z) * 0.21 + t * 1.7);
export function mer(scene) {
  const T = 256, E = 1100, data = new Uint8Array(T * T);   // la profondeur, une fois pour toutes
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const x = (i / T - 0.5) * E + 80, z = (j / T - 0.5) * E - 40; let h = -9; for (const I of PLAN) if (Math.abs(x - I.x) < I.R * 1.6 && Math.abs(z - I.z) < I.R * 1.6) h = Math.max(h, hauteur(I, x - I.x, z - I.z)); data[j * T + i] = Math.max(0, Math.min(255, (h + 9) / 11 * 255)); }
  const tex = new THREE.DataTexture(data, T, T, THREE.RedFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const g = new THREE.PlaneGeometry(2, 2, 110, 110); g.rotateX(-Math.PI / 2); const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), k = Math.max(Math.abs(x), Math.abs(z)), e = 40 * k + 1160 * k ** 4; P.setX(i, k ? x / k * e : 0); P.setZ(i, k ? z / k * e : 0); }
  const m = new THREE.ShaderMaterial({
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uT: MER.t, uIles: MER.iles, uBateau: MER.bateau, uNuit: MER.nuit, uFond: { value: tex } }, fog: true,
    vertexShader: `uniform float uT; uniform sampler2D uFond; varying vec3 vP; varying float vH; 
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vec2 uv = (w.xz - vec2(80., -40.)) / ${E}. + .5; float f = texture2D(uFond, uv).r * 11. - 9.; float a = 1. - smoothstep(-6., -1., f) * .85;
      vH = .22 * sin(w.x * .09 + uT * .9) + .18 * sin(w.z * .12 - uT * 1.1 + w.x * .04) + .1 * sin((w.x + w.z) * .21 + uT * 1.7); w.y += vH * a; vP = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uT, uNuit; uniform sampler2D uFond; uniform vec4 uIles[9]; uniform vec3 uBateau; varying vec3 vP; varying float vH;
      #include <common>
      #include <fog_pars_fragment>
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float br(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec2 p = vP.xz; float dc = distance(cameraPosition, vP);
        float fond = texture2D(uFond, (p - vec2(80., -40.)) / ${E}. + .5).r * 11. - 9.;
        float b1 = br(p * .22 + uT * .22), b2 = br(p * .5 - uT * .3);
        vec3 c = mix(vec3(.075, .36, .55), vec3(.15, .56, .68), smoothstep(-.5, .5, vH + (b1 - .5) * .5));
        c = mix(c, vec3(.36, .8, .76), smoothstep(-7.5, -1.2, fond));
        c += vec3(.16, .2, .18) * smoothstep(.71, .76, b1 * .6 + b2 * .5) * (1. - smoothstep(60., 260., dc));
        float ec = smoothstep(-1.5, -.15, fond + .3 * sin(uT * .8 + b1 * 6.)); c = mix(c, vec3(.97, .98, .95), ec * smoothstep(.25, .5, b2 + ec * .4));
        float r = 1. - smoothstep(26., 60., distance(p, uBateau.xy) + (b1 - .5) * 16.); for (int i = 0; i < 9; i++) r = max(r, uIles[i].w * (1. - smoothstep(uIles[i].z * 1.25, uIles[i].z * 2.1, distance(p, uIles[i].xy) + (b1 - .5) * 30.)));
        // là où rien n'est encore dessiné, la mer est en papier : des vagues à la plume
        vec3 pap = vec3(.95, .9, .79) * (.97 + .05 * b1); vec2 q = p * .16; q.y += sin(q.x * 3. + floor(q.y) * 2.) * .13; float tr = abs(fract(q.y) - .5) * 2.; float w2 = fwidth(q.y) * 1.6;
        pap = mix(pap, vec3(.36, .43, .57), (1. - smoothstep(w2, w2 * 2.2, tr)) * step(.52, br(vec2(q.x * .8, floor(q.y) * 7.3) + floor(uT * .5) * .01)) * .75 * (1. - smoothstep(120., 420., dc)));
        pap = mix(pap, vec3(.36, .43, .57), .55 * (1. - smoothstep(.06, .16, abs(fond + 1.6))) );
        c = mix(pap, c, clamp(r, 0., 1.)); c = mix(c, c * vec3(.13, .2, .42), uNuit);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; scene.add(o); return o;
}

// ── Ciel, nuages, lumière ──────────────────────────────────────────────────
const lin = h => new THREE.Color(h);
export function ciel(scene) {
  const u = { h: { value: lin(0x6fb7e0) }, b: { value: lin(0xf6ead0) }, uS: { value: new THREE.Vector3(-0.55, 0.42, 0.5).normalize() }, uN: MER.nuit, uT: MER.t };
  const d = new THREE.Mesh(new THREE.SphereGeometry(1500, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform vec3 h, b, uS; uniform float uN, uT; varying vec3 v; float hs(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    void main(){ vec3 n = normalize(v); float y = max(n.y, 0.); vec3 c = mix(b, h, pow(smoothstep(0., .5, y), .8)); float s = dot(n, uS); c += vec3(1., .82, .5) * (smoothstep(.9975, .9985, s) + .28 * pow(max(s, 0.), 40.)) * (1. - uN);
    vec3 g = floor(n * 90.); float e = step(.984, hs(g)) * (1. - smoothstep(.1, .5, length(fract(n * 90.) - .5))) * smoothstep(.05, .3, y); c = mix(c, mix(vec3(.016, .028, .09), vec3(.004, .008, .034), smoothstep(0., .5, y)) + e * (.7 + .3 * sin(uT * 2. + g.x)), uN); gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
    }` })); d.frustumCulled = false; scene.add(d);
  const t = new Tas(), r = hasard(3); for (let k = 0; k < 22; k++) { const a = r() * 6.28, R = 380 + r() * 520, y = 95 + r() * 90, x = Math.cos(a) * R, z = Math.sin(a) * R; for (let i = 0; i < 4; i++) t.boule(12 + r() * 13, C.blanc, x + (i - 1.5) * 17, y + r() * 5, z + r() * 12, { sy: 0.5, j: .01 }); }
  const n = t.fin(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false, emissive: 0x8f9aa5 })); n.frustumCulled = false; scene.add(n);
  const soleil = new THREE.DirectionalLight(0xfff0d0, 2.5); soleil.position.copy(u.uS.value).multiplyScalar(100); scene.add(soleil, soleil.target);
  const amb = new THREE.HemisphereLight(0xcfe6f7, 0xb59f78, 1.55); scene.add(amb);
  scene.fog = new THREE.Fog(0xf0e8d6, 150, 640);
  const jour = lin(0xf0e8d6), sombre = new THREE.Color().setRGB(.016, .028, .09), pale = lin(0xb9cfd2), bleu = lin(0x4aa6e2);
  return { dome: d, azur(k) { u.h.value.copy(pale).lerp(bleu, k); }, nuages: n, nuit(k) { MER.nuit.value = k; soleil.intensity = 2.5 - 2.1 * k; amb.intensity = 1.55 - 0.95 * k; soleil.color.set(k > .5 ? 0x9fb4ff : 0xfff0d0); scene.fog.color.copy(jour).lerp(sombre, k); n.material.emissive.setHex(0x8f9aa5).multiplyScalar(1 - .9 * k); } };
}

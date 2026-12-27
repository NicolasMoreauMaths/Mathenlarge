// Personnages : un corps commun, neuf têtes, des tenues, et de vrais gestes de basket (capture de mouvements).
import * as T from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
const V = (x, y, z) => new T.Vector3(x, y, z), tetes = {}; let corps, G;
export let PRETS = false;
const lisse = x => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x));

const degr = new T.DataTexture(new Uint8Array([120, 120, 120, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1); degr.minFilter = degr.magFilter = T.NearestFilter; degr.needsUpdate = true;
export const LISERE = { value: new T.Color('#ff7ac0') }, GAIN = { value: 1 };   // GAIN : clarté des personnages dans le décor
function matiere(map, col, o = {}) {
  const m = new T.MeshToonMaterial({ map, color: col || '#fff', gradientMap: degr, emissive: '#fff', emissiveMap: map, emissiveIntensity: .16, side: o.double ? T.DoubleSide : T.FrontSide, transparent: !!o.fondu, depthWrite: !o.fondu, alphaTest: o.fondu ? 0 : .4 });
  if (col) m.emissive.set(col);
  m.onBeforeCompile = s => { s.uniforms.lisere = LISERE; s.uniforms.gain = GAIN; s.fragmentShader = 'uniform vec3 lisere; uniform float gain;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float fr = 1. - saturate(dot(normalize(vNormal), normalize(vViewPosition))); outgoingLight += lisere * smoothstep(.7, .86, fr) * .16; outgoingLight *= gain;\n#include <opaque_fragment>'); };
  return m;
}
const charge = {}; export const DISPO = {};
export const poserTete = (n, s) => { tetes[n] = s; charge[n] = Promise.resolve(); };
export async function base() {
  const [c, g] = await Promise.all([new GLTFLoader().loadAsync('modeles/corps.glb'), fetch('modeles/gestes.json').then(r => r.json())]); corps = c.scene; G = g; PRETS = true;
  // quaternions et hanches : entiers -> nombres
  for (const k in G.g) { const a = G.g[k]; a.q = Float32Array.from(a.q, x => x / 1e4); a.h = Float32Array.from(a.h, x => x / 1e4); a.d = a.n / G.fps; }
}
const tete = n => charge[n] ??= new GLTFLoader().loadAsync(`modeles/tete_${n}.glb`).then(g => tetes[n] = g.scene);

// maillot dessiné : devant (moitié gauche) et dos (moitié droite)
function maillot(c1, c2, num, nom) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, 1024, 512);
  for (const x of [0, 512]) {
    g.save(); g.translate(x, 0); g.beginPath(); g.rect(0, 0, 512, 512); g.clip();
    g.fillStyle = c2; g.fillRect(0, 440, 512, 22); g.fillRect(0, 474, 512, 8); for (const s of [0, 1]) { g.save(); if (s) { g.translate(512, 0); g.scale(-1, 1); } g.beginPath(); g.moveTo(0, 0); g.lineTo(88, 0); g.quadraticCurveTo(120, 130, 84, 226); g.lineTo(70, 512); g.lineTo(0, 512); g.fill(); g.restore(); }
    g.strokeStyle = c2; g.lineWidth = 13; g.beginPath(); g.ellipse(256, 14, 98, x ? 48 : 92, 0, 0, 7); g.stroke();
    g.textAlign = 'center'; g.lineJoin = 'round'; g.fillStyle = '#fff'; g.strokeStyle = c2; g.lineWidth = 16; if (x === 0) { g.translate(256, 0); g.scale(-1, 1); g.translate(-256, 0); }
    g.font = `400 ${x ? 172 : 120}px Mono1, sans-serif`; const y = x ? 330 : 300; g.strokeText(num, 256, y); g.fillText(num, 256, y);
    g.font = '400 42px Mono1, sans-serif'; g.lineWidth = 7; const t = x ? nom : 'LA CAGE', l = Math.min(1, 210 / g.measureText(t).width); g.translate(256, x ? 158 : 172); g.scale(l, l); g.strokeText(t, 0, 0); g.fillText(t, 0, 0); g.restore();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; return t;
}
function uni(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; return t; }
const short = (c1, c2) => uni(256, 256, g => { g.fillStyle = c1; g.fillRect(0, 0, 256, 256); g.fillStyle = c2; g.fillRect(0, 0, 26, 256); g.fillRect(230, 0, 26, 256); g.fillRect(0, 224, 256, 10); });
const basket = (c1, c2) => uni(64, 128, g => { g.fillStyle = c1; g.fillRect(0, 0, 64, 128); g.fillStyle = c2; g.fillRect(0, 62, 64, 16); g.fillStyle = '#fff'; g.fillRect(0, 98, 64, 30); });
const chaus = c => uni(8, 64, g => { g.fillStyle = '#f7f4ff'; g.fillRect(0, 0, 8, 64); g.fillStyle = c; g.fillRect(0, 9, 8, 5); g.fillRect(0, 18, 8, 3); });

export class Perso {
  // l : { tete, peau, cheveux, haut: 'maillot'|'sweat', bas: 'short'|'pantalon', c1, c2, num, nom, pieds }
  static async creer(l) { await tete(l.tete); return new Perso(l); }
  constructor(l) {
    this.o = new T.Group(); this.c = corps.clone(true); this.o.add(this.c); this.os = {}; this.c.traverse(b => { this.os[b.name] = b; });
    this.b = G.os.map(n => this.os['J_Bip_' + n]); this.hanches = this.b[0]; this.L = {};
    const src = {}; corps.traverse(m => { if (m.isSkinnedMesh) src[m.name] = m; });
    this.c.traverse(m => { if (!m.isSkinnedMesh) return; const s = src[m.name]; m.bind(new T.Skeleton(s.skeleton.bones.map(b => this.os[b.name]), s.skeleton.boneInverses), s.bindMatrix); m.frustumCulled = false; m.castShadow = true; this.L[m.name] = m; m.userData.map = s.material.map; });
    this.main = [this.os.J_Bip_L_Hand, this.os.J_Bip_R_Hand]; this.habiller(l);
    this.q = G.os.map(() => new T.Quaternion()); this.p = V(0, 1, 0); this.qa = this.q.map(q => q.clone()); this.pa = this.p.clone(); this.clip = null; this.t = 0; this.f = 1; this.fd = .2; this.regard = null; this.rk = 0; this.vit = 1; this.jouer('attente', { fondu: 0 }); this.maj(0);
  }
  habiller(l) {
    this.l = l; const M = this.L, cl = (n, m) => { if (!M[n]) return; if (M[n].material.userData?.moi) { M[n].material.map?.userData?.moi && M[n].material.map.dispose(); M[n].material.dispose(); } m.userData.moi = 1; M[n].material = m; }, moi = t => (t.userData.moi = 1, t);
    const sw = l.haut === 'sweat', pt = l.bas === 'pantalon'; M.maillot.visible = !sw; M.sweat.visible = sw; M.short.visible = !pt; M.pantalon.visible = pt; M.chaussettes.visible = !pt;
    cl('peau', matiere(M.peau.userData.map, l.peau)); if (sw) cl('sweat', matiere(M.sweat.userData.map, l.c1, { double: 1 })); else cl('maillot', matiere(moi(maillot(l.c1, l.c2, l.num, l.nom || '')), null, { double: 1 }));
    if (pt) cl('pantalon', matiere(M.pantalon.userData.map, l.cbas || '#8a86b0', { double: 1 })); else cl('short', matiere(moi(short(l.c1, l.c2)), null, { double: 1 }));
    cl('baskets', matiere(moi(basket(l.pieds || '#fff', l.c2)), null)); cl('chaussettes', matiere(moi(chaus(l.c1)), null));
    if (this.t3) this.t3.removeFromParent(); const h = this.t3 = tetes[l.tete].clone(true); h.traverse(m => { if (!m.isMesh) return; const n = m.material.name, chev = n.startsWith('cheveux'), fondu = m.material.transparent || /Brow|line|lash|High|Iris/i.test(n); m.material = chev ? matiere(m.material.map, n === 'cheveux2' && l.cheveux2 || l.cheveux, { double: 1 }) : matiere(m.material.map, /^Face$/.test(n) ? l.peau : /Iris/.test(n) ? l.iris || null : null, { fondu, double: fondu }); m.renderOrder = fondu ? (/High/.test(n) ? 4 : /Iris/.test(n) ? 2 : 3) : 0; m.castShadow = !fondu; m.frustumCulled = false; }); h.scale.multiplyScalar(l.ech || 1); this.os.J_Bip_C_Head.add(h);
  }
  jouer(n, { fondu = .22, vitesse = 1, debut = 0, arret = Infinity } = {}) { for (let i = 0; i < this.q.length; i++) this.qa[i].copy(this.q[i]); this.pa.copy(this.p); this.clip = G.g[n]; this.nom = n; this.t = debut; this.f = fondu ? 0 : 1; this.fd = fondu || 1; this.vit = vitesse; this.arret = arret; this.fini = false; return this; }
  get duree() { return this.clip.d; }
  maj(dt) {
    const c = this.clip, k = this.q.length; this.t += dt * this.vit; if (this.t > this.arret) this.t = this.arret; let x = this.t * G.fps, i, j;
    if (c.b) { x %= c.n; i = Math.floor(x); j = (i + 1) % c.n; } else { x = Math.min(x, c.n - 1.001); if (this.t >= c.d - .04) this.fini = true; i = Math.floor(x); j = i + 1; }
    const s = x - i; if (this.f < 1) this.f = Math.min(1, this.f + dt / this.fd); const w = lisse(this.f);
    for (let b = 0; b < k; b++) { const q = this.q[b], u = (i * k + b) * 4, v = (j * k + b) * 4; T.Quaternion.slerpFlat(tmp, 0, c.q, u, c.q, v, s); q.fromArray(tmp); if (w < 1) q.slerp(this.qa[b], 1 - w); this.b[b].quaternion.copy(q); }
    this.p.set(c.h[i * 3] + (c.h[j * 3] - c.h[i * 3]) * s, c.h[i * 3 + 1] + (c.h[j * 3 + 1] - c.h[i * 3 + 1]) * s, c.h[i * 3 + 2] + (c.h[j * 3 + 2] - c.h[i * 3 + 2]) * s); if (w < 1) this.p.lerpVectors(this.pa, this.p, w); this.hanches.position.copy(this.p);
    this.doigts(); this.o.updateMatrixWorld(true); if (this.apres) this.apres(this, dt); if (this.regard) this.tourner(dt); else this.tq = null;
  }
  doigts() { const a = this.poing ?? .35; if (a === this.pa_) return; this.pa_ = a; for (const [c, s] of [['L', 1], ['R', -1]]) for (const d of ['Index', 'Middle', 'Ring', 'Little']) for (const k of [1, 2, 3]) { const b = this.os[`J_Bip_${c}_${d}${k}`]; if (b) b.rotation.z = s * a * (k === 1 ? .8 : 1); } }
  tourner(dt) {   // la tête suit un point, sans se tordre
    const h = this.os.J_Bip_C_Head, p = h.getWorldPosition(A), d = B.copy(this.regard).sub(p).normalize(), q = h.getWorldQuaternion(Q1), f = C.set(0, 0, -1).applyQuaternion(q); Q2.setFromUnitVectors(f, d); const an = 2 * Math.acos(Math.min(1, Math.abs(Q2.w))); Q2.slerp(Q3.identity(), 1 - Math.min(1, .85 / (an + 1e-3)) * .8);
    h.parent.getWorldQuaternion(Q3).invert(); Q3.multiply(Q2).multiply(q); this.tq ??= Q3.clone(); this.tq.slerp(Q3, 1 - Math.exp(-dt * 9)); h.quaternion.copy(this.tq); h.updateMatrixWorld(true);
  }
  // amène une main (0 gauche, 1 droite) sur un point du monde : épaule et coude, coude poussé vers « coude »
  tendre(i, but, coude, force = 1) {
    if (force <= .001) return; const c = i ? 'R' : 'L', h = this.os[`J_Bip_${c}_UpperArm`], a = this.os[`J_Bip_${c}_LowerArm`], m = this.main[i], p = h.getWorldPosition(V()), q = a.getWorldPosition(V()), r = m.getWorldPosition(V()), l1 = p.distanceTo(q), l2 = q.distanceTo(r), d = V().subVectors(but, p), L = Math.min(d.length(), (l1 + l2) * .995); d.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = V().copy(coude).addScaledVector(d, -coude.dot(d)).normalize(), e = V().copy(p).addScaledVector(d, x).addScaledVector(n, y), f = V().copy(p).addScaledVector(d, L);
    this.pivoter(h, a, e, force); this.pivoter(a, m, f, force);
  }
  pivoter(os, bout, vers, force = 1) { const p = os.getWorldPosition(A), d1 = B.copy(bout.getWorldPosition(B)).sub(p).normalize(), d2 = C.copy(vers).sub(p).normalize(); Q1.setFromUnitVectors(d1, d2); if (force < 1) Q1.slerp(Q2.identity(), 1 - force); os.parent.getWorldQuaternion(Q2); Q3.copy(Q2).invert().multiply(Q1).multiply(Q2); os.quaternion.premultiply(Q3); os.updateMatrixWorld(true); }
  tenir(i, objet) { this.lacher(i); this.main[i].add(objet); (this.tenus ??= [])[i] = objet; return objet; }
  lacher(i) { this.tenus?.[i]?.removeFromParent(); if (this.tenus) this.tenus[i] = null; }
  paume(i, out) { return out.set(i ? .085 : -.085, -.035, 0).applyMatrix4(this.main[i].matrixWorld); }   // 0 gauche, 1 droite
  retirer() { this.o.removeFromParent(); }
}
const tmp = [0, 0, 0, 1], A = V(), B = V(), C = V(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), Q3 = new T.Quaternion();

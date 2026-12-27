// Personnages : corps sculpté, visage dessiné, et gestes calculés (appuis fixes au sol, raquette calée sur la balle).
import * as T from 'three';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), Y = V(0, 1, 0), lim = (x, a, b) => Math.min(b, Math.max(a, x)), mel = (a, b, t) => a + (b - a) * t, doux = x => (x = lim(x, 0, 1), x * x * (3 - 2 * x)), am = (l, dt) => 1 - Math.exp(-l * dt);
let G = null, OS = null; const grad = { value: 0 };
export async function charger() {
  const b = await (await fetch('modeles/persos.bin')).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n; OS = h.os; G = {};
  for (const [nom, nv, nt, d] of h.m) {
    let p = o + d; const g = new T.BufferGeometry(), prend = (C, k, norm) => { const a = new C(b.slice(p, p + nv * k * C.BYTES_PER_ELEMENT)); p += a.byteLength; return new T.BufferAttribute(a, k, norm); };
    const e = prend(Int16Array, 3), f = new Float32Array(nv * 3); for (let i = 0; i < f.length; i++) f[i] = e.array[i] / 16000; g.setAttribute('position', new T.BufferAttribute(f, 3)); g.setAttribute('normal', prend(Int8Array, 3, true)); g.setAttribute('skinIndex', prend(Uint8Array, 4)); g.setAttribute('skinWeight', prend(Uint8Array, 4, true)); p += (4 - (p - o) % 4) % 4; g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(p, p + nt * 6)), 1));
    if (nom === 'visage') { const u = new Float32Array(nv * 2); for (let i = 0; i < nv; i++) { u[i * 2] = f[i * 3] / .34 + .5; u[i * 2 + 1] = (f[i * 3 + 1] - 1.385) / .255; } g.setAttribute('uv', new T.BufferAttribute(u, 2)); } G[nom] = g;
  }
}
// matière douce : teinte, liseré de lumière, et motif posé d'après la position de repos
function matiere(c, { c2, motif = 0, brillant = .78, liseré = .28 } = {}) {
  const m = new T.MeshStandardMaterial({ color: c, roughness: brillant, envMapIntensity: .8 }); m.userData.u = { c2: { value: new T.Color(c2 || c) }, motif: { value: motif }, lis: { value: liseré } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.u); s.vertexShader = 'varying vec3 vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position;');
    s.fragmentShader = 'varying vec3 vR; uniform vec3 c2; uniform float motif, lis;\nfloat bd(float x, float a, float b){ float e = fwidth(x); return smoothstep(a - e, a + e, x) * (1. - smoothstep(b - e, b + e, x)); }\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float ax = abs(vR.x), k = 0.; int mo = int(motif + .5);
      if (mo > 0 && mo < 10) { k = max(bd(ax, .272, .4), vR.y > 1.232 ? 1. : 0.); if (mo == 1) k = max(k, bd(vR.y, .985, 1.045) * step(ax, .2)); if (mo == 2) k = max(k, bd(vR.y + vR.x * .8, 1.0, 1.075) * step(ax, .2)); if (mo == 3) k = max(k, bd(vR.x, 0., .2) * step(ax, .2)); if (mo == 4) k = max(k, max(bd(vR.y, 1.05, 1.075), bd(vR.y, .99, 1.03)) * step(ax, .2)); if (mo == 5) k = max(k, bd(vR.y + ax * .55, 1.055, 1.12) * step(ax, .2)); }
      if (mo == 10) k = max(bd(ax, .165, .4), bd(vR.y, .83, .9)); if (mo == 11) k = bd(vR.y, .0, .635); if (mo == 12) k = bd(vR.y, .165, .185); if (mo == 13) k = max(bd(vR.z, .1, .3), bd(vR.y, .118, .2)); if (mo == 14) k = bd(vR.z + vR.y * .2, .455, 1.);
      diffuseColor.rgb = mix(diffuseColor.rgb, c2, k);`).replace('#include <opaque_fragment>', 'float fr = pow(1. - saturate(dot(normalize(vNormal), normalize(vViewPosition))), 3.); outgoingLight += diffuseColor.rgb * fr * lis * 1.6;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'hero'; return m;
}
// --- visage
export function dessinerVisage(g, l, e) {
  const X = 256, H = 192; g.clearRect(0, 0, X, H); g.lineCap = g.lineJoin = 'round'; const oy = 84, ox = 47, sourcil = l.sourcils || '#3a2620', bouche = '#7a2b2b';
  g.fillStyle = l.joues || 'rgba(255,110,100,.3)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 74, 122, 17, 11, 0, 0, 7); g.fill(); }
  for (const s of [-1, 1]) {
    const x = 128 + s * ox; g.strokeStyle = g.fillStyle = '#1d1a24';
    if (e === 'clin' || e === 'joie') { g.lineWidth = 8; g.beginPath(); e === 'joie' ? g.arc(x, oy + 10, 17, Math.PI * 1.12, Math.PI * 1.88) : (g.moveTo(x - 15, oy + 2), g.quadraticCurveTo(x, oy + 9, x + 15, oy + 2)); g.stroke(); }
    else if (e === 'peine') { g.lineWidth = 8; g.beginPath(); g.moveTo(x - 14, oy - 8 * -s * -1); g.lineTo(x + 13 * -s, oy + 2); g.lineTo(x + 13 * s, oy + 10); g.moveTo(x + 13 * -s, oy + 2); g.lineTo(x + 13 * s, oy - 7); g.stroke(); }
    else { const h = e === 'surprise' ? 28 : e === 'effort' ? 19 : 25, w = e === 'surprise' ? 18 : 17; g.beginPath(); g.ellipse(x, oy, w, h, 0, 0, 7); g.fill(); g.fillStyle = l.yeux || '#5b3a22'; g.beginPath(); g.ellipse(x, oy + h * .36, w * .66, h * .5, 0, 0, 7); g.fill(); g.fillStyle = '#1d1a24'; g.beginPath(); g.ellipse(x, oy + 2, w * .5, h * .5, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 5, oy - h * .4, 6, 7.5, 0, 0, 7); g.ellipse(x + 6, oy + h * .42, 3, 3.6, 0, 0, 7); g.fill(); if (l.cils) { g.strokeStyle = '#1d1a24'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + s * 12, oy - h * .72); g.lineTo(x + s * 24, oy - h * .98); g.moveTo(x + s * 16, oy - h * .38); g.lineTo(x + s * 26, oy - h * .5); g.stroke(); } }
    g.strokeStyle = sourcil; g.lineWidth = l.cils ? 7 : 9; const b = e === 'effort' ? 9 : e === 'peine' ? -7 : e === 'surprise' ? 0 : 2, up = e === 'surprise' || e === 'joie' ? -10 : 0; g.beginPath(); g.moveTo(x - s * 17, oy - 36 + b + up); g.quadraticCurveTo(x, oy - 43 + up, x + s * 19, oy - 37 - b * .4 + up); g.stroke();
  }
  g.strokeStyle = g.fillStyle = bouche; g.lineWidth = 6; g.beginPath(); const by = 146;
  if (e === 'joie') { g.moveTo(102, by - 8); g.quadraticCurveTo(128, by + 48, 154, by - 8); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(100, by - 12, 56, 11); g.fillStyle = '#ef7d80'; g.beginPath(); g.ellipse(128, by + 19, 14, 8, 0, 0, 7); g.fill(); g.restore(); }
  else if (e === 'effort') { g.moveTo(108, by + 2); g.quadraticCurveTo(128, by - 9, 148, by + 2); g.quadraticCurveTo(150, by + 13, 142, by + 13); g.lineTo(114, by + 13); g.quadraticCurveTo(106, by + 13, 108, by + 2); g.fill(); g.fillStyle = '#fff'; g.fillRect(114, by + 1, 28, 7); }
  else if (e === 'surprise') { g.ellipse(128, by + 4, 10, 13, 0, 0, 7); g.fill(); } else if (e === 'peine') { g.moveTo(112, by + 10); g.quadraticCurveTo(128, by - 6, 144, by + 10); g.stroke(); } else { g.moveTo(110, by); g.quadraticCurveTo(128, by + 14, 146, by); g.stroke(); }
}
export function raquette(c = '#ff4a5c', c2 = '#fff') {   // l'axe du manche est +Y, le tamis regarde Z
  const o = new T.Group(), M = (x, r = .35) => new T.MeshStandardMaterial({ color: x, roughness: r }), n = [], N = 48; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; n.push(V(Math.cos(a) * .158, .50 + Math.sin(a) * .2 - (Math.sin(a) < 0 ? .012 * Math.cos(a) ** 2 : 0), 0)); }
  const cad = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(n, true), 60, .0155, 8, true), M(c)), t = document.createElement('canvas'); t.width = 256; t.height = 320; const g = t.getContext('2d'); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; for (let i = 8; i < 256; i += 16) { g.moveTo(i, 0); g.lineTo(i, 320); } for (let i = 8; i < 320; i += 16) { g.moveTo(0, i); g.lineTo(256, i); } g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, 256, 320);
  const tx = new T.CanvasTexture(t); tx.anisotropy = 8; const s = new T.Shape(); s.absellipse(0, 0, .152, .194, 0, 7); const sg = new T.ShapeGeometry(s, 32), uv = sg.attributes.uv, po = sg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, po.getX(i) / .304 + .5, po.getY(i) / .388 + .5); const tam = new T.Mesh(sg, new T.MeshStandardMaterial({ map: tx, transparent: true, side: T.DoubleSide, roughness: .6, depthWrite: false })); tam.position.y = .5;
  const m = new T.Mesh(new T.CapsuleGeometry(.0205, .2, 4, 12), M(c2, .8)); m.position.y = .02; o.add(cad, tam, m); for (const x of [-1, 1]) { const b = new T.Mesh(new T.CylinderGeometry(.011, .012, .2, 8), M(c)); b.position.set(x * .036, .215, 0); b.rotation.z = -x * .36; o.add(b); } o.traverse(x => { if (x.isMesh) x.castShadow = x !== tam; }); return o;
}
// --- poses : mains (D droite, G gauche), direction du manche, normale du tamis ; repère du corps : x vers sa droite, y haut, z devant
//   D, G : positions ; m : manche ; n : tamis ; t : torsion du buste ; h : torsion du bassin ; p : penché ; i : incliné ; b : genoux ; y : saut
const K = (D, m, n, G, o = {}) => ({ D, m, n, G, t: 0, h: 0, p: .12, i: 0, b: .06, y: 0, ...o });
export const POSES = {
  repos: K([.27, .86, .2], [.1, .35, .9], [1, 0, 0], [-.3, .80, .1], { b: .02, p: .03 }),
  pret: K([.2, .98, .34], [-.35, .75, .55], [.9, .1, .4], [-.13, 1.0, .40], { b: .12, p: .24 }),
  cours: K([.33, .98, .22], [.1, .8, .5], [1, 0, 0], [-.33, .98, .15], { b: .08, p: .3 }),
  // coup droit
  cd0: K([.52, 1.12, -.34], [.35, .8, -.5], [-.3, .5, .8], [-.18, 1.14, .46], { t: 1.0, h: .55, p: .12, b: .16 }),
  cd1: K([.50, .78, -.36], [.6, -.35, -.72], [.75, 0, .65], [-.3, 1.1, .36], { t: .95, h: .5, p: .18, b: .2 }),
  cd2: K([.46, .95, .44], [.92, .12, .22], [-.2, .05, 1], [-.36, 1.02, .05], { t: -.12, h: -.1, p: .16, b: .1 }),
  cd3: K([-.22, 1.36, .34], [-.62, .45, -.6], [-.6, -.3, .75], [-.36, .98, -.06], { t: -.85, h: -.45, p: .1, b: .04 }),
  // revers à deux mains
  rv0: K([-.42, 1.02, -.18], [-.45, .8, -.45], [.3, .5, .8], [-.50, 1.1, -.18], { t: -1.0, h: -.5, p: .14, b: .16 }),
  rv1: K([-.44, .74, -.2], [-.62, -.3, -.7], [-.7, 0, .7], [-.52, .77, -.24], { t: -.95, h: -.45, p: .2, b: .2 }),
  rv2: K([-.34, .92, .42], [-.93, .12, .2], [.2, .05, 1], [-.44, .94, .43], { t: .12, h: .1, p: .16, b: .1 }),
  rv3: K([.3, 1.34, .26], [.66, .5, -.5], [.6, -.3, .75], [.2, 1.36, .3], { t: .8, h: .4, p: .08, b: .04 }),
  // smash et service
  sm0: K([.36, 1.42, -.22], [-.2, .9, -.35], [-.5, 0, .85], [-.12, 1.84, .34], { t: .85, h: .4, p: -.2, b: .2 }),
  sm1: K([.30, 1.38, -.2], [.1, -.85, -.5], [0, -.4, .9], [-.16, 1.7, .4], { t: .7, h: .3, p: -.26, b: .05, y: .22 }),
  sm2: K([.2, 1.82, .22], [.02, .98, .2], [0, -.18, .98], [-.2, 1.16, .2], { t: -.25, h: -.1, p: .1, b: 0, y: .42 }),
  sm3: K([-.16, .92, .42], [-.4, -.75, .3], [-.2, -.5, -.8], [-.2, 1.0, .02], { t: -.8, h: -.4, p: .5, b: .12, y: .0 }),
  sv0: K([.22, 1.0, .34], [-.1, .5, .8], [1, 0, 0], [-.02, .98, .44], { t: .45, h: .35, b: .05 }),
  // plongeon
  pl0: K([.55, .95, .1], [.8, .5, .1], [0, 0, 1], [-.2, 1.0, .3], { t: .3, p: .3, b: .24, i: .25 }), pl2: K([.64, 1.0, .3], [.97, .1, .15], [0, 0, 1], [-.4, .95, .2], { t: -.1, p: .32, b: .34, i: .85, y: .02 }), pl3: K([.6, .9, .34], [.9, -.1, .4], [0, 0, 1], [-.3, .7, .34], { t: 0, p: .5, b: .42, i: .6 }),
  // émotions
  joie0: K([.34, 1.6, .1], [.1, .95, .1], [0, 0, 1], [-.36, 1.64, .1], { p: -.12, b: .0, y: .0 }), joie1: K([.3, 1.05, .3], [0, .9, .4], [1, 0, 0], [-.28, 1.0, .3], { p: .16, b: .2 }),
  peine: K([.24, .7, .12], [.05, -.9, .35], [1, 0, 0], [-.24, .7, .12], { p: .42, b: .1 }), stop: K([.28, .84, .12], [.2, -.6, .7], [1, 0, 0], [-.3, 1.62, .22], { p: -.04, b: .02 }), hanches: K([.26, .82, .14], [.2, -.75, .6], [1, 0, 0], [-.235, .90, .03], { p: -.02, b: .01, t: .12 })
};
const COUPS = {   // temps par rapport à l'impact
  droit: [[-.42, 'cd0'], [-.12, 'cd1'], [0, 'cd2'], [.2, 'cd3'], [.42, 'cd3']], revers: [[-.42, 'rv0'], [-.12, 'rv1'], [0, 'rv2'], [.2, 'rv3'], [.42, 'rv3']], smash: [[-.5, 'sm0'], [-.13, 'sm1'], [0, 'sm2'], [.17, 'sm3'], [.45, 'sm3']], service: [[-.95, 'sv0'], [-.5, 'sm0'], [-.13, 'sm1'], [0, 'sm2'], [.17, 'sm3'], [.45, 'sm3']], plonge: [[-.2, 'pl0'], [0, 'pl2'], [.22, 'pl3'], [.6, 'pl3']]
};
const plat = p => [...p.D, ...p.m, ...p.n, ...p.G, p.t, p.h, p.p, p.i, p.b, p.y], PL = Object.fromEntries(Object.entries(POSES).map(([k, v]) => [k, plat(v)]));
const herm = (a, b, c, d, u) => { const m0 = (c - a) * .5, m1 = (d - b) * .5, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c + (u3 - u2) * m1; };
const a = V(), b = V(), c = V(), d = V(), e = V(), f = V(), q1 = Q(), q2 = Q(), q3 = Q(), mt = new T.Matrix4();

export class Hero {
  constructor(l) {
    this.o = new T.Group(); this.r = new T.Group(); this.o.add(this.r); this.b = {}; const L = []; for (const [n, p, t] of OS) { const x = new T.Bone(); x.position.set(...t); x.name = n; this.b[n] = x; (p ? this.b[p] : this.r).add(x); L.push(x); }
    this.r.updateMatrixWorld(true); this.sq = new T.Skeleton(L); this.pos = this.o.position; this.v = V(); this.cap = 0; this.capV = 0; this.w = PL.repos.slice(); this.w0 = this.w.slice(); this.cible = 'repos'; this.fondu = 1; this.coup = null; this.phase = 0; this.pieds = [0, 1].map(i => ({ p: V(), de: V(), vers: V(), k: 1, cap: 0, h: 0 })); this.regard = null; this.ry = 0; this.rp = 0; this.t = Math.random() * 9; this.ex = 'neutre'; this.cligne = 2; this.secousse = 0; this.ec = 1; this.vec = 0; this.hx = 0; this.saut = 0; this.main = new T.Group(); this.b.mainD.add(this.main); this.habiller(l); this.poser(0, 0, 0);
  }
  habiller(l) {
    this.l = l; for (const m of this.mailles || []) { m.removeFromParent(); m.material.dispose(); } this.mailles = []; const M = (n, mat) => { const m = new T.SkinnedMesh(G[n], mat); m.bind(this.sq, new T.Matrix4()); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; this.r.add(m); this.mailles.push(m); return m; };
    M('peau', matiere(l.peau, { liseré: .5, brillant: .7 })); M(l.haut === 'debard' ? 'debard' : 'haut', matiere(l.c1, { c2: l.c2, motif: l.motif ?? 1 })); l.bas === 'jupe' ? M('jupe', matiere(l.c3 || l.c2, { c2: l.c1, motif: 11 })) : M('short', matiere(l.c3 || l.c2, { c2: l.c1, motif: 10 }));
    M('chausse', matiere('#ffffff', { c2: l.c1, motif: 12 })); M('pied', matiere(l.pieds || '#ffffff', { c2: l.c1, motif: 13, brillant: .5 })); M('semelle', matiere('#f4f4f8', { brillant: .6 })); if (l.coif) M('c_' + l.coif, matiere(l.cheveux, { c2: l.meche || l.cheveux, motif: l.meche ? 14 : 0, brillant: .5, liseré: .7 })); if (l.acc) M(l.acc, matiere(l.cacc || l.c1, { brillant: .7 }));
    this.cv ??= Object.assign(document.createElement('canvas'), { width: 512, height: 384 }); this.tx ??= new T.CanvasTexture(this.cv); this.tx.colorSpace = T.SRGBColorSpace; this.tx.anisotropy = 8; const vi = M('visage', new T.MeshStandardMaterial({ map: this.tx, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 })); vi.castShadow = false; vi.renderOrder = 2; this.trait = null; this.visage(this.ex);
    if (this.raq) this.raq.removeFromParent(); this.raq = raquette(l.raq || l.c1, '#ffffff'); this.main.add(this.raq);
  }
  visage(x) { if (x === this.trait) return; this.trait = x; const g = this.cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); dessinerVisage(g, this.l, x); this.tx.needsUpdate = true; }
  poser(x, z, cap) { this.pos.set(x, 0, z); this.v.set(0, 0, 0); this.cap = this.capV = cap; this.pieds.forEach((p, i) => { this.foyer(i, p.p); p.k = 1; p.cap = cap; }); }
  foyer(i, out) { const s = i ? 1 : -1, l = (this.ecart ?? .15) * s; return out.set(this.pos.x + Math.cos(this.cap) * l, 0, this.pos.z - Math.sin(this.cap) * l); }   // pied 0 : droite du perso (−x quand il regarde +z)
  jouer(n, fondu = .18) { if (this.cible === n && !this.coup) return; this.w0 = this.w.slice(); this.cible = n; this.coup = null; this.fondu = 0; this.fd = fondu; }
  // frappe : dans « t » secondes, le tamis passe au point « but » (coordonnées du monde, mis à jour par l'appelant)
  frapper(type, t, but) { const k = COUPS[type]; this.w0 = this.w.slice(); this.coup = { k, type, t: -t, but, n0: -t, miroir: 0 }; this.fondu = 0; this.fd = Math.min(.16, t * .6); this.cible = null; }
  secouer(x = 1) { this.vec += 3.2 * x; }
  dt(dt) { return this.maj(dt); }
  maj(dt) {
    dt = Math.min(dt, .05); this.t += dt; const P = this.pos, B = this.b, vit = Math.hypot(this.v.x, this.v.z);
    // --- pose voulue
    let W = PL[this.cible] || PL.pret, poidsBut = 0;
    if (this.coup) {
      const C = this.coup; C.t += dt; const k = C.k; let i = 0; while (i < k.length - 2 && C.t > k[i + 1][0]) i++; const t0 = i || C.t > k[0][0] ? k[i][0] : k[0][0], u = lim((C.t - t0) / (k[i + 1][0] - t0), 0, 1), A0 = PL[k[Math.max(0, i - 1)][1]], A1 = PL[k[i][1]], A2 = PL[k[i + 1][1]], A3 = PL[k[Math.min(k.length - 1, i + 2)][1]], uu = C.t < -.12 ? doux(u) : u; W = A1.map((_, j) => herm(A0[j], A1[j], A2[j], A3[j], uu)); poidsBut = C.t < 0 ? doux(1 + C.t / .13) : doux(1 - C.t / .1); if (C.t > k.at(-1)[0]) { this.jouer(this.apres || 'pret', .22); W = PL.pret; }
    } else if (vit > 1.2 && (this.cible === 'pret' || this.cible === 'repos')) W = PL.cours;
    this.fondu = Math.min(1, this.fondu + dt / (this.fd || .2)); const fo = doux(this.fondu); for (let i = 0; i < W.length; i++) { const x = mel(this.w0[i], W[i], fo); this.w[i] = this.fondu < 1 ? x : this.w[i] + (x - this.w[i]) * am(this.coup ? 60 : 14, dt); } const w = this.w;
    // --- appuis
    this.cap += Math.atan2(Math.sin(this.capV - this.cap), Math.cos(this.capV - this.cap)) * am(11, dt); const cs = Math.cos(this.cap), sn = Math.sin(this.cap), per = mel(.62, .40, lim(vit / 5, 0, 1)); let bond = 0;
    if (vit > .5) { const av = this.phase; this.phase = (this.phase + dt / per) % 1; this.pieds.forEach((p, i) => { const x = (this.phase + i * .5) % 1, y = (av + i * .5) % 1, vol = .56; if (x < vol && (y > x || p.k >= 1 && x < .3)) { p.de.copy(p.p); p.k = 0; } if (p.k < 1) { const k = Math.min(1, x < vol ? x / vol : 1), r = (1 - k) * vol * per + (1 - vol) * per * .5; this.foyer(i, p.vers); p.vers.x += this.v.x * r; p.vers.z += this.v.z * r; p.k = k; p.p.lerpVectors(p.de, p.vers, doux(k)); p.h = Math.sin(Math.PI * k) * mel(.07, .2, lim(vit / 5, 0, 1)); } else p.h *= .5; }); bond = Math.abs(Math.sin(this.phase * Math.PI * 2 + .6)) * .045 * lim(vit / 4, 0, 1); }
    else { const libre = this.pieds.every(p => p.k >= 1); this.pieds.forEach((p, i) => { this.foyer(i, a); if (p.k < 1) { p.k = Math.min(1, p.k + dt / .17); p.vers.copy(a); p.p.lerpVectors(p.de, p.vers, doux(p.k)); p.h = Math.sin(Math.PI * p.k) * .07; } else { p.h = 0; if (libre && a.distanceTo(p.p) > .11 && this.pieds[1 - i].k >= 1 && !(this.coup && Math.abs(this.coup.t) < .1)) { p.de.copy(p.p); p.k = 0; } } }); }
    for (const p of this.pieds) p.cap += Math.atan2(Math.sin(this.cap - p.cap), Math.cos(this.cap - p.cap)) * (p.k < 1 ? am(20, dt) : am(2, dt));
    // --- bassin : ressort vertical, penché vers la course
    const souffle = Math.sin(this.t * 2.3) * .006 * (vit < .5), sautille = this.cible === 'pret' && vit < .5 && !this.coup ? Math.abs(Math.sin(this.t * 7.5)) * .028 : 0; let y = .80 - w[16] - .02 + bond + sautille + souffle + w[17] + this.saut; const enlair = w[17] + this.saut;
    this.vec += (-210 * (this.ec - 1) - 17 * this.vec) * dt; this.ec += this.vec * dt; const av = (this.v.x * sn + this.v.z * cs), la = (-this.v.x * cs + this.v.z * sn); this.pv = mel(this.pv || 0, lim(av * .05, -.2, .3), am(9, dt)); this.lv = mel(this.lv || 0, lim(la * .045, -.26, .26), am(9, dt));
    let fx = 0, fz = 0; for (const p of this.pieds) { fx += p.p.x / 2; fz += p.p.z / 2; } if (vit > .5) { fx = P.x; fz = P.z; } const kx = am(16, dt); this.bx = mel(this.bx ?? P.x, mel(P.x, fx, .35), vit > .5 ? 1 : kx); this.bz = mel(this.bz ?? P.z, mel(P.z, fz, .35), vit > .5 ? 1 : kx); if (Math.hypot(this.bx - P.x, this.bz - P.z) > .5) { this.bx = P.x; this.bz = P.z; }
    this.r.rotation.y = this.cap; this.r.position.set(this.bx - P.x, 0, this.bz - P.z); this.o.updateMatrixWorld(true);
    const inc = w[15]; B.hanches.position.set(-inc * .34, y - Math.abs(inc) * .2, 0); B.hanches.scale.set(1 / Math.sqrt(Math.max(.6, this.ec)), this.ec, 1 / Math.sqrt(Math.max(.6, this.ec)));
    B.hanches.rotation.set(w[14] * .35 + this.pv * .5, -w[13], inc * .55 + this.lv * .5, 'YXZ'); const tw = w[12] - w[13]; B.dos.rotation.set(w[14] * .45 + this.pv * .4, -tw * .5, inc * .25 + this.lv * .25, 'YXZ'); B.buste.rotation.set(w[14] * .2, -tw * .5 + (vit > .8 && !this.coup ? Math.sin(this.phase * Math.PI * 2) * .22 : 0), inc * .1, 'YXZ'); B.hanches.updateMatrixWorld(true);
    // --- tête : suit la balle
    let ry = 0, rp = w[14] * -.8; if (this.regard) { B.cou.getWorldPosition(a); b.copy(this.regard).sub(a); ry = Math.atan2(b.x, b.z) - this.cap; ry = lim(Math.atan2(Math.sin(ry), Math.cos(ry)), -1.15, 1.15); rp = lim(-Math.atan2(b.y - .15, Math.hypot(b.x, b.z)), -.7, .6); } if (this.cible === 'peine') rp = .35; this.ry = mel(this.ry, ry, am(10, dt)); this.rp = mel(this.rp, rp, am(10, dt)); q1.setFromAxisAngle(Y, this.cap + this.ry); q2.setFromAxisAngle(a.set(1, 0, 0), this.rp); q1.multiply(q2); B.buste.getWorldQuaternion(q3).invert(); q3.multiply(q1); B.cou.quaternion.identity().slerp(q3, .4); B.cou.getWorldQuaternion(q2).invert(); B.tete.quaternion.copy(q2.multiply(q1)); B.cou.updateMatrixWorld(true);
    // --- bras
    const loc = (i, out) => out.set(-w[i], w[i + 1], w[i + 2]), monde = v => v.applyAxisAngle(Y, this.cap); if (vit > .8 && !this.coup) { const s = Math.sin(this.phase * Math.PI * 2) * .2 * lim(vit / 3, 0, 1); w[2] += s * .35; w[11] -= s * .35; }
    const decal = (y - .8) * .85 + (this.ec - 1) * .8, bn = loc(3, V()).normalize(), nn = loc(6, V()); monde(bn); monde(nn); nn.addScaledVector(bn, -nn.dot(bn)).normalize(); const mainD = monde(loc(0, V())); mainD.y += decal; mainD.x += this.bx - inc * .5 * cs; mainD.z += this.bz + inc * .5 * sn; const mainG = monde(loc(9, V())); mainG.y += decal; mainG.x += this.bx - inc * .4 * cs; mainG.z += this.bz + inc * .4 * sn;
    if (poidsBut > 0 && this.coup.but) { a.copy(mainD).addScaledVector(bn, .5 + .07); b.copy(this.coup.but).sub(a).clampLength(0, .55); mainD.addScaledVector(b, poidsBut); if (this.coup.type === 'revers') mainG.addScaledVector(b, poidsBut); }
    this.membre('brasD', 'avantD', 'mainD', mainD, monde(d.set(-.55, -.8, -.5))); this.membre('brasG', 'avantG', 'mainG', mainG, monde(d.set(.55, -.8, -.5)));
    // main droite : orientée par la raquette
    c.crossVectors(bn, nn).normalize(); mt.makeBasis(c, bn, nn); q1.setFromRotationMatrix(mt); B.mainD.getWorldQuaternion(q2); this.main.position.set(-.075, -.012, .004); this.main.quaternion.copy(q2.invert().multiply(q1)); 
    B.avantD.getWorldPosition(a); B.mainD.getWorldPosition(b); b.sub(a).normalize(); c.copy(b).addScaledVector(bn, .55).normalize(); q3.setFromUnitVectors(b, c); B.mainD.getWorldQuaternion(q2); q3.multiply(q2); B.avantD.getWorldQuaternion(q2).invert(); B.mainD.quaternion.copy(q2.multiply(q3)); B.mainD.updateMatrixWorld(true); B.mainD.getWorldQuaternion(q2); this.main.quaternion.copy(q2.invert().multiply(q1));
    // --- jambes
    this.pieds.forEach((p, i) => { const n = i ? 'G' : 'D', h = p.h + Math.max(0, enlair) * (i ? .8 : 1.0); a.set(p.p.x, .085 + h, p.p.z); if (enlair > .02) { a.x = mel(a.x, this.bx - sn * .22, .5 * Math.min(1, enlair * 4) * (i ? 1 : .2)); a.z = mel(a.z, this.bz - cs * .22, .5 * Math.min(1, enlair * 4) * (i ? 1 : .2)); } d.set((i ? .16 : -.16), .05, 1); monde(d); this.membre('cuisse' + n, 'jambe' + n, 'pied' + n, a, d); const inclin = p.k < 1 ? Math.sin(p.k * Math.PI) * .75 * lim(vit / 3, .15, 1) * (p.k < .6 ? 1 : .2) + (p.k > .6 ? -.25 * lim(vit / 4, 0, 1) * (1 - (p.k - .6) / .4) : 0) : enlair > .05 ? .6 : 0; q1.setFromAxisAngle(Y, p.cap + (i ? .16 : -.16)); q2.setFromAxisAngle(b.set(1, 0, 0), inclin); q1.multiply(q2); B['jambe' + n].getWorldQuaternion(q2).invert(); B['pied' + n].quaternion.copy(q2.multiply(q1)); });
    // --- visage
    this.cligne -= dt; let x = this.ex; if (x === 'neutre' && this.cligne < .12) x = 'clin'; if (this.cligne < 0) this.cligne = 1.6 + Math.random() * 3; this.visage(x);
  }
  membre(h, m, x, but, pole) {   // deux os, angle calculé ; « pole » : côté du pli
    const A = this.b[h], M = this.b[m], F = this.b[x], p = A.getWorldPosition(e), l1 = M.position.length(), l2 = F.position.length(); f.copy(but).sub(p); const L = lim(f.length(), .08, (l1 + l2) * .998); f.normalize(); const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L), s = Math.sqrt(Math.max(0, l1 * l1 - k * k)); const n = c.copy(pole).addScaledVector(f, -pole.dot(f)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1); n.normalize(); const co = V().copy(p).addScaledVector(f, k).addScaledVector(n, s), fi = V().copy(p).addScaledVector(f, L);
    this.vise(A, M, co, n, f); this.vise(M, F, fi, n, f);
  }
  vise(o, bout, vers, n, axe) { const r = b.copy(bout.position).normalize(), p = o.getWorldPosition(d.set(0, 0, 0)), v = V().copy(vers).sub(p).normalize(), jambe = Math.abs(r.y) > .7; // repère de repos : axe de l'os et « devant » (+z) ; repère voulu : axe et côté du pli
    const rz = V(0, 0, 1), r2 = V().crossVectors(r, rz).normalize(), r3 = V().crossVectors(r2, r).normalize(), pli = jambe ? n : V().copy(n).negate(), w3 = V().copy(pli).addScaledVector(v, -pli.dot(v)).normalize(), w2 = V().crossVectors(v, w3).normalize(); mt.makeBasis(r2, r, r3); q1.setFromRotationMatrix(mt).invert(); mt.makeBasis(w2, v, w3); q2.setFromRotationMatrix(mt).multiply(q1); o.parent.getWorldQuaternion(q3).invert(); o.quaternion.copy(q3.multiply(q2)); o.updateMatrixWorld(true); }
  tamis(out) { return this.raq.localToWorld(out.set(0, .5, 0)); }
}
// --- la troupe
export const TROUPE = {
  alex: { peau: '#f2c4a2', coif: 'court', cheveux: '#5b3524', yeux: '#4a7a3a' }, ines: { peau: '#d99f77', coif: 'queue', cheveux: '#2c1c1c', yeux: '#5b3418', cils: 1 }, moussa: { peau: '#7a4a32', coif: 'afro', cheveux: '#241817', yeux: '#3a2214', sourcils: '#1c1211', joues: 'rgba(200,70,60,.28)' }, awa: { peau: '#6a3f2c', coif: 'tresses', cheveux: '#1f1518', yeux: '#3a2214', cils: 1, sourcils: '#170f10', joues: 'rgba(200,70,60,.28)' }, leo: { peau: '#f6d2b4', coif: 'pointes', cheveux: '#f0b63a', yeux: '#2f7fc4', sourcils: '#9a6a20' }, mei: { peau: '#f3cda8', coif: 'carre', cheveux: '#221c2c', yeux: '#4a3020', cils: 1 }
};

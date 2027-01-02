// Joueurs : corps Rocketbox, gestes captés sur de vrais basketteurs, bras ajustés au ballon.
import * as T from 'three';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), lim = (x, a, b) => Math.min(b, Math.max(a, x));
const am = (l, dt) => 1 - Math.exp(-l * dt), lisse = x => (x = lim(x, 0, 1), x * x * (3 - 2 * x));
let H, MAIL = {}, G, GQ = {}, LU = {}; export const IX = {}; const tx = {};
async function bin(u) { const b = await (await fetch(u)).arrayBuffer(), n = new DataView(b).getUint32(0, true); return [JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, 4 + n]; }
export async function socle() {
  const [j, g] = await Promise.all([bin('modeles/joueurs.bin'), bin('modeles/gestes.bin')]); H = j[0]; G = g[0].g; H.os.forEach((o, i) => { IX[o] = i; });
  for (const k in G) { const c = G[k], N = H.os.length, q = new Int16Array(g[1], g[2] + c.d, c.n * N * 4), y = new Int16Array(g[1], g[2] + c.d + q.byteLength, c.n); GQ[k] = { ...c, q: Float32Array.from(q, x => x / 32000), y: Float32Array.from(y, x => x / 10000), t: c.n / 30 }; }
  lireMailles(j);
}
function lireMailles(j) {
  for (const m of j[0].m) { let p = j[2] + m.d; const pr = (C, n, k, norm, al = 0) => { const a = new C(j[1].slice(p, p + n * C.BYTES_PER_ELEMENT)); p += a.byteLength; if (al) p += -a.byteLength & 3; return new T.BufferAttribute(a, k, norm); }, o = new T.BufferGeometry(); o.setAttribute('position', pr(Float32Array, m.nv * 3, 3)); o.setAttribute('normal', pr(Int8Array, m.nv * 3, 3, true, 1)); o.setAttribute('uv', pr(Float32Array, m.nv * 2, 2)); o.setAttribute('skinIndex', pr(Uint8Array, m.nv * 4, 4)); o.setAttribute('skinWeight', pr(Uint8Array, m.nv * 4, 4, true)); o.setIndex(pr(Uint16Array, m.ni, 1)); MAIL[m.n] = o; }
}
// un club se charge (modèles et textures) seulement quand on va le rencontrer
export async function habiller(noms, avance = () => {}, fichier = null) {
  if (fichier && !LU[fichier]) LU[fichier] = bin(`modeles/${fichier}.bin`).then(lireMailles); if (fichier) await LU[fichier];
  const L = new T.TextureLoader(), liste = noms.flatMap(n => ['corps_' + n, 'tete_' + n, ...(MAIL['meche_' + n] ? ['meche_' + n] : [])]).filter(n => !tx[n]); let k = 0;
  await Promise.all(liste.map(n => L.loadAsync(`images/${n}.webp`).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; tx[n] = t; avance(++k / liste.length); })));
}
const qa = new T.Quaternion(), qb = new T.Quaternion(), qc = new T.Quaternion(), A = V(), B = V(), C = V(), D = V(), E = V(), F = V(), Z = [0, 0, 0, 1];
export class Joueur {
  constructor(nom, corps, taille = 1) {
    this.nom = nom; this.o = new T.Group(); this.r = new T.Group(); this.o.add(this.r); this.r.scale.setScalar(taille); this.taille = taille; const P = H.pos[corps]; this.P = P;
    this.b = H.os.map((n, i) => { const b = new T.Bone(), p = H.pere[i]; b.position.set(...P[i]); if (p >= 0) b.position.sub(A.set(...P[p])); return b; }); this.b.forEach((b, i) => (H.pere[i] < 0 ? this.r : this.b[H.pere[i]]).add(b)); this.r.updateMatrixWorld(true); this.sq = new T.Skeleton(this.b);
    const M = (n, t, o = {}) => { if (!MAIL[n]) return; const m = new T.SkinnedMesh(MAIL[n], new T.MeshStandardMaterial({ map: tx[t], roughness: .72, ...o })); m.bind(this.sq, new T.Matrix4()); m.frustumCulled = false; m.castShadow = !o.transparent; m.receiveShadow = true; this.r.add(m); return m; };
    this.peau = M('corps_' + corps, 'corps_' + nom, { side: T.DoubleSide }); if (corps !== 'c') this.teindre(); M('tete_' + nom, 'tete_' + nom); const me = M('meche_' + nom, 'meche_' + nom, { alphaTest: .4, side: T.DoubleSide }); if (me) me.castShadow = true;
    this.pos = this.o.position; this.v = V(); this.cap = 0; this.capV = 0; this.saut = 0; this.pistes = [{ c: 'attente', t: Math.random() * 2, p: 1 }]; this.coup = null; this.mains = null; this.km = 0; this.q = this.b.map(() => new T.Quaternion()); this.regard = null;
  }
  // maillot : la transparence de la texture dit où est le tissu (128) ; la couleur du club s'y pose
  teindre() { const u = this.teinte = { value: new T.Color() }; this.peau.material.onBeforeCompile = s => { s.uniforms.teinte = u; s.fragmentShader = 'uniform vec3 teinte;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float tissu = clamp((1. - sampledDiffuseColor.a) * 2., 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * teinte, tissu);'); }; }
  maillot(c) { this.teinte.value.set(c).multiplyScalar(1 / .578); return this; }
  // geste unique (tir, double-pas, contre) ; « fin » est appelée au retour
  geste(n, { vitesse = 1, fondu = .1 } = {}) { this.coup = { c: GQ[n], n, t: 0, v: vitesse, f: fondu, lache: GQ[n].c / vitesse }; return this.coup; }
  get enGeste() { return !!this.coup; }
  piste(n) { let p = this.pistes.find(x => x.c === n); if (!p) this.pistes.push(p = { c: n, t: Math.random(), p: 0 }); return p; }
  maj(dt) {
    const vit = Math.hypot(this.v.x, this.v.z), av = this.v.x * Math.sin(this.cap) + this.v.z * Math.cos(this.cap), lat = Math.abs(this.v.x * Math.cos(this.cap) - this.v.z * Math.sin(this.cap));
    let n = this.defense ? 'garde' : this.calme ? 'repos' : 'attente'; if (vit > .35) n = this.defense && vit < 3.4 && (lat > av || av < 1.2) ? 'glisse' : vit < 2 ? 'marche' : this.ballon ? 'dribble' : 'course';
    this.piste(n); const k = am(11, dt); let s = 0; for (const p of this.pistes) { p.p += ((p.c === n ? 1 : 0) - p.p) * k; const c = GQ[p.c], r = p.c === 'marche' ? lim(vit / c.v, .5, 2.1) : p.c === 'course' || p.c === 'dribble' ? lim(vit / c.v, .55, 1.5) : p.c === 'glisse' ? lim(vit / c.v, .5, 1.4) : 1; p.t = (p.t + dt * r) % c.t; if (p.c === 'dribble') this.phase = p.t / c.t; s += p.p; } this.pistes = this.pistes.filter(p => p.p > .01);
    // mélange
    let y = 0, tot = 0; const N = this.b.length; for (const p of this.pistes) { const c = GQ[p.c], w = p.p; tot += w; const r = w / tot; y += (this.lire(c, p.t, tot === w, r) - y) * r; }
    if (this.coup) { const c = this.coup; c.t += dt; const u = c.t * c.v, fin = c.c.t - .04; const w = Math.min(lisse(c.t / c.f), lisse((fin - u) / .22)); if (u >= fin) { this.coup = null; } else y += (this.lire(c.c, u, false, w) - y) * w; }
    for (let i = 0; i < N; i++) this.b[i].quaternion.copy(this.q[i]); this.b[0].position.set(0, y + this.saut / this.taille, 0);
    this.cap += Math.atan2(Math.sin(this.capV - this.cap), Math.cos(this.capV - this.cap)) * am(this.virage || 10, dt); this.r.rotation.y = this.cap; this.o.updateMatrixWorld(true);
    if (this.regard) this.tourner(dt); this.km += ((this.mains ? 1 : 0) - this.km) * am(14, dt); if (this.mains) this.der = this.mains; if (this.km > .02 && this.der) { A.set(Math.cos(this.cap), 0, -Math.sin(this.cap)); const c = A.clone(); if (this.der[0]) this.bras('G', this.der[0], c.clone().multiplyScalar(.9).add(V(0, -.8, 0)), this.km); if (this.der[1]) this.bras('D', this.der[1], c.multiplyScalar(-.9).add(V(0, -.8, 0)), this.km); }
  }
  lire(c, t, pose, w) { const N = this.b.length, x = Math.max(0, t * 30), i = Math.min(c.n - 1, Math.floor(x)), j = c.b ? (i + 1) % c.n : Math.min(c.n - 1, i + 1), s = lim(x - i, 0, 1); for (let b = 0; b < N; b++) { T.Quaternion.slerpFlat(Z, 0, c.q, (i * N + b) * 4, c.q, (j * N + b) * 4, s); qa.fromArray(Z); pose ? this.q[b].copy(qa) : this.q[b].slerp(qa, w); } return c.y[i] + (c.y[j] - c.y[i]) * s; }
  tourner(dt) { const b = this.b[IX.tete]; b.getWorldPosition(A); B.copy(this.regard).sub(A); let ry = Math.atan2(B.x, B.z) - this.cap; ry = Math.atan2(Math.sin(ry), Math.cos(ry)); ry = Math.abs(ry) > 2.2 ? 0 : lim(ry, -1.1, 1.1); const rx = lim(-Math.atan2(B.y, Math.hypot(B.x, B.z)), -.6, .5), k = am(8, dt); this.ry = (this.ry || 0) + (ry - (this.ry || 0)) * k; this.rx = (this.rx || 0) + (rx - (this.rx || 0)) * k; qa.setFromEuler(new T.Euler(this.rx, this.cap + this.ry, 0, 'YXZ')); b.parent.getWorldQuaternion(qb).invert(); qb.multiply(qa); b.quaternion.slerp(qb, .8); b.updateMatrixWorld(true); }
  bras(c, but, pole, w) {
    const h = this.b[IX['bras' + c]], a = this.b[IX['avant' + c]], m = this.b[IX['main' + c]], p = h.getWorldPosition(V()), l1 = a.position.length() * this.taille, l2 = m.position.length() * this.taille, d = but.clone().sub(p), L = lim(d.length(), .1, (l1 + l2) * .995); d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = pole.addScaledVector(d, -pole.dot(d)).normalize(), co = p.clone().addScaledVector(d, x).addScaledVector(n, y), fi = p.clone().addScaledVector(d, L);
    this.pivoter(h, a, co, w); this.pivoter(a, m, fi, w);
  }
  pivoter(o, bout, vers, w) { o.getWorldPosition(C); bout.getWorldPosition(D).sub(C).normalize(); E.copy(vers).sub(C).normalize(); qa.setFromUnitVectors(D, E); if (w < 1) qa.slerp(qb.identity(), 1 - w); o.parent.getWorldQuaternion(qb); qc.copy(qb).invert().multiply(qa).multiply(qb); o.quaternion.premultiply(qc); o.updateMatrixWorld(true); }
  main(c, out = V()) { return out.set(c === 'G' ? .1 : -.1, -.06, .04).applyQuaternion(this.b[IX['main' + c]].getWorldQuaternion(qa)).add(this.b[IX['main' + c]].getWorldPosition(F)); }
}

// Le golfeur : un personnage du kit Blocky Characters (CC0), habillé d'une image. Marche, attente et bravo : animations du kit. Prise du club, élan, déception : posés ici.
import * as T3 from 'three';
const V = (x, y, h = 0) => new T3.Vector3(x, h, -y), BAS = new T3.Vector3(0, -1, 0), Z = new T3.Vector3(0, 0, 1), Y = new T3.Vector3(0, 1, 0), q1 = new T3.Quaternion(), q2 = new T3.Quaternion(), v1 = new T3.Vector3();
export const TAILLE = .5, ECART = .5;
export class Golfeur {
  constructor(gltf, club) {
    const e = gltf.scene.clone(true); this.o = new T3.Group(); this.o.add(e); this.o.scale.setScalar(TAILLE); this.n = {}; this.repos = {};
    this.mat = new T3.MeshStandardMaterial({ roughness: .8, metalness: 0 }); e.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.material = this.mat; } if (m.name) this.n[m.name] = m; });
    for (const k of ['root', 'torso', 'head', 'arm-left', 'arm-right', 'leg-left', 'leg-right']) this.repos[k] = [this.n[k].position.clone(), this.n[k].quaternion.clone()];
    this.mix = new T3.AnimationMixer(e); this.clips = {}; for (const a of gltf.animations) { const c = this.clips[a.name] = this.mix.clipAction(a); if (a.name.startsWith('emote')) { c.setLoop(T3.LoopRepeat); } }
    this.club = club; club.scale.setScalar(1.2); club.position.set(0, .06, 0); this.prise = new T3.Group(); this.prise.add(club); this.n.torso.add(this.prise); this.prise.visible = false;
    this.mode = 'idle'; this.th = 0; this.s = 1; this.but = null; this.t = 0; this.oeil = null; this.o.visible = false;
  }
  habiller(tex, nuit) { this.mat.map = tex; this.mat.emissiveMap = nuit ? tex : null; this.mat.emissive.set(nuit ? 0x777777 : 0); this.mat.needsUpdate = true; }
  /** Où se tenir pour frapper de p dans la direction a, du côté n (±1, à gauche du coup) */
  static place(p, a, n) { return [p[0] - Math.sin(a) * n * ECART, p[1] + Math.cos(a) * n * ECART]; }
  /** Rejoint un endroit et se tourne ; net : tout de suite */
  aller(p, face, net) { this.but = { p, face }; if (net || !this.o.visible) { this.o.position.copy(V(...p, .02)); this.o.rotation.y = face; this.o.visible = true; } }
  loin() { return this.but ? Math.hypot(this.o.position.x - this.but.p[0], -this.o.position.z - this.but.p[1]) : 0; }
  attendre(p, vers, net) { this.pose = null; this.aller(p, Math.atan2(vers[0] - p[0], -(vers[1] - p[1])), net); }
  /** En place derrière la balle, club reculé de k (0 à 1) */
  viser(p, a, n, k, net) { this.s = n; this.pose = 'coup'; const q = Golfeur.place(p, a, n); this.aller(q, Math.atan2(p[0] - q[0], -(p[1] - q[1])), net); this.recul(k); }
  recul(k) { this.th = -(.16 + 1.5 * k); this.fin = 0; }
  joie() { this.pose = 'joie'; this.t = 0; } decu() { this.pose = 'decu'; this.t = 0; } calme() { this.pose = null; }
  reposer() { for (const k in this.repos) { this.n[k].position.copy(this.repos[k][0]); this.n[k].quaternion.copy(this.repos[k][1]); } }
  clip(n) { if (this.mode === n) return; this.mode = n; this.mix.stopAllAction(); if (n) this.clips[n].reset().play(); }
  /** Un bras tendu vers le point c (repère du torse) */
  bras(k, c) { const b = this.n[k]; b.quaternion.setFromUnitVectors(BAS, v1.subVectors(c, b.position).normalize()); }
  regarder(dt) { const h = this.n.head; if (!this.oeil) return; this.o.worldToLocal(v1.copy(this.oeil)); const y = Math.max(-1.1, Math.min(1.1, Math.atan2(v1.x, v1.z))), x = Math.max(-.55, Math.min(.34, Math.atan2(1.9 - v1.y, Math.hypot(v1.x, v1.z)) * .8)); h.rotation.set(x, y, 0, 'YXZ'); }
  image(dt, vite = 1) {
    if (!this.o.visible) return; this.t += dt; const d = this.loin(), marche = d > .06 && !this.porte;
    if (this.but && !this.porte) { const f = this.but.face, r = this.o.rotation; if (marche) { const pas = Math.min(d, dt * vite * (2.4 + d * 1.6)), u = [(this.but.p[0] - this.o.position.x) / d, (this.but.p[1] + this.o.position.z) / d]; this.o.position.x += u[0] * pas; this.o.position.z -= u[1] * pas; this.o.position.y = .02; if (d > .5) this.tourner(Math.atan2(u[0], -u[1]), dt * 14); else this.tourner(f, dt * 14); } else this.tourner(f, dt * 14); }
    if (marche && d > .3) { this.prise.visible = false; this.clip(d > 2.5 ? 'sprint' : 'walk'); this.mix.update(dt * 1.3); return; }
    if (!this.pose) { this.prise.visible = false; this.clip('idle'); this.mix.update(dt); this.regarder(dt); return; }
    if (this.pose === 'joie') { this.prise.visible = false; this.clip('emote-yes'); this.mix.update(dt * 1.2); const k = this.t % .62 / .62, n = this.t / .62 | 0; if (n < 4) { this.o.position.y = .02 + Math.sin(k * Math.PI) * .55; const c = v1.set(0, 0, 0); for (const [b, x] of [['arm-left', .75], ['arm-right', -.75]]) { const o = this.n[b]; o.quaternion.setFromUnitVectors(BAS, c.set(x, 1.6, .1).normalize()); } this.o.rotation.y = this.but.face + (n === 1 || n === 3 ? k * Math.PI * 2 : 0); } else this.o.position.y = .02; return; }
    this.clip(null); this.reposer(); const n = this.n, t = n.torso;
    if (this.pose === 'decu') { this.prise.visible = false; const k = Math.min(1, this.t * 4), w = Math.sin(this.t * 3.4) * .16 * k; t.rotation.x = .16 * k; n.head.rotation.set(.42 * k, w * 1.6, 0); const c = new T3.Vector3(.2, .3 + 1.72 * k, .16); this.bras('arm-left', c); c.x = -.2; this.bras('arm-right', c); return; }
    // prêt à frapper : penché vers la balle, les mains réunies sur le club, tout tourne autour des épaules
    this.prise.visible = true; const th = this.th * this.s; t.rotation.set(.2, th * .3, 0, 'YXZ'); const M = new T3.Vector3(0, 1.1, .02).add(new T3.Vector3(0, -.7, .5).applyQuaternion(q1.setFromAxisAngle(Z, th))); this.bras('arm-left', M); this.bras('arm-right', M);
    // la balle, vue du torse
    const c = Math.cos(.2), s = Math.sin(.2), b = [.17 / TAILLE - .7, ECART / TAILLE], y = b[0] * c + b[1] * s, z = b[1] * c - b[0] * s, dir = new T3.Vector3(-.16 * this.s, y - .12 - .4, z - .52).normalize();
    this.prise.position.copy(M); this.prise.quaternion.setFromAxisAngle(Z, th * 1.12).multiply(q2.setFromUnitVectors(BAS, dir)).multiply(q1.setFromAxisAngle(Y, this.s * Math.PI / 2)); this.regarder(dt);
  }
  tourner(f, k) { let e = (f - this.o.rotation.y) % (2 * Math.PI); if (e > Math.PI) e -= 2 * Math.PI; if (e < -Math.PI) e += 2 * Math.PI; this.o.rotation.y += e * Math.min(1, k); }
}

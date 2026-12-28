// Effets : images du Kenney Particle Pack (CC0) animées en mélange additif, traînées de membres.
import * as THREE from 'three';
const NOMS = 'circle_02 circle_03 circle_05 dirt_01 dirt_02 fire_01 fire_02 flame_01 flame_02 flame_04 flare_01 light_01 magic_03 magic_04 magic_05 muzzle_01 muzzle_04 scorch_01 scorch_02 scorch_03 slash_01 slash_02 slash_03 smoke_04 smoke_07 smoke_10 spark_01 spark_02 spark_03 spark_04 spark_05 spark_06 star_01 star_05 star_06 star_07 star_08 star_09 trace_01 trace_06 twirl_01 twirl_02 twirl_03'.split(' ');
const al = (a, b) => a + Math.random() * (b - a);

export class Effets {
  constructor(scene) { this.scene = scene; this.tex = {}; this.vivants = []; this.libres = []; this.rubans = []; }
  async charger(base, suivi) {
    const L = new THREE.TextureLoader();
    await Promise.all(NOMS.map(async n => { const t = await L.loadAsync(`${base}fx/${n}.webp`); t.colorSpace = THREE.SRGBColorSpace; this.tex[n] = t; suivi?.(); }));
  }
  // o : x y z, taille [début, fin], vie, couleur, rot, vrot, vx vy g, force, etire, sol
  poser(nom, o) {
    let s = this.libres.pop();
    if (!s) { s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide })); this.scene.add(s); }
    s.material.map = this.tex[nom]; s.material.depthTest = !!o.sol; s.material.needsUpdate = true; s.visible = true; s.renderOrder = o.ordre ?? 10;
    s.d = { t: 0, vie: .3, taille: [1, 1], rot: 0, vrot: 0, vx: 0, vy: 0, g: 0, force: 1, etire: 1, z: .35, ...o }; s.c = new THREE.Color(o.couleur ?? 0xffffff);
    this.vivants.push(s); this.regler(s); return s;
  }
  regler(s) {
    const d = s.d, k = Math.min(1, d.t / d.vie), e = 1 - (1 - k) ** 3, t = d.taille[0] + (d.taille[1] - d.taille[0]) * e;
    s.position.set(d.x, d.y, d.z); s.scale.set(t * d.etire, t, 1); if (d.sol) s.rotation.set(-Math.PI / 2, 0, d.rot + d.vrot * d.t); else { s.rotation.set(0, 0, d.rot + d.vrot * d.t); }
    s.material.color.copy(s.c).multiplyScalar(d.force * (d.fige ? 1 : (1 - k) ** (d.chute ?? 1.3)));
  }
  avancer(dt) {
    for (let i = this.vivants.length; i--;) {
      const s = this.vivants[i], d = s.d; d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy -= d.g * dt; d.vx *= 1 - (d.frein || 0) * dt;
      if (d.y < .02 && d.g) { d.y = .02; d.vy *= -.35; d.vx *= .6; }
      if (d.t >= d.vie) { s.visible = false; this.libres.push(s); this.vivants.splice(i, 1); } else this.regler(s);
    }
    for (const r of this.rubans) r.avancer(dt);
  }
  impact(x, y, dir, force, c1, c2, special) {
    const f = [.6, .7, 1.05, 1.6][force], b = 0xffffff, inc = al(-.35, .35) * (force < 3 ? 1 : .5);
    // Éclair étiré dans le sens du coup, cœur blanc : c'est lui qu'on lit en premier.
    this.poser('star_07', { x: x + dir * .12 * f, y, taille: [.75 * f, .5 * f], etire: 2.4, vie: .13, couleur: b, rot: inc, force: 1.8, ordre: 12 });
    this.poser('flare_01', { x: x + dir * .3 * f, y, taille: [.7 * f, 1.1 * f], etire: 2.6, vie: .2, couleur: c1, rot: inc, force: 1.5 });
    if (force > 1) this.poser('star_07', { x, y, taille: [.8 * f, 1.4 * f], etire: 2, vie: .13, couleur: c2, rot: inc + Math.PI / 2, force: 1.3 });
    if (force > 2) { this.poser('circle_02', { x, y, taille: [.4, 5], vie: .3, couleur: c1, force: .28 }); this.poser('scorch_03', { x: x + dir * .5, y, taille: [1, 2.6], etire: 1.5, vie: .24, couleur: c1, rot: inc, force: .9 }); }
    this.poser('star_08', { x, y, taille: [.4 * f, 1.0 * f], vie: .12, couleur: b, rot: al(0, 3), force: 1.1 });
    this.poser(force > 2 ? 'scorch_01' : 'scorch_02', { x, y, taille: [.4 * f, 1.2 * f], vie: .2, couleur: c1, rot: al(0, 6), force: 1.3 });
    this.poser('circle_02', { x, y, taille: [.2, 1.6 * f], vie: .22, couleur: c2, force: .6, z: .3 });
    this.poser('circle_05', { x, y, taille: [.9 * f, .3], vie: .1, couleur: c2, force: .8 });
    if (force > 1) this.poser('slash_02', { x: x + dir * .15, y, taille: [1.1 * f, 2.1 * f], vie: .2, couleur: c1, rot: dir * Math.PI / 2 + al(-.5, .5), force: 1.5 });
    if (special) this.poser(special === 'feu' ? 'fire_01' : 'spark_02', { x, y, taille: [.8 * f, 2 * f], vie: .32, couleur: c1, rot: al(0, 6), force: 1.8 });
    for (let i = 0; i < 5 + force * 5; i++) { const a = al(-1.1, 1.1), v = al(2.5, 8) * f; this.poser('trace_01', { x, y, z: al(.1, .6), taille: [.32, .08], etire: .5, vie: al(.18, .42), couleur: i % 2 ? c2 : c1, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v + 1, g: 9, rot: Math.atan2(Math.sin(a) * v + 1, Math.cos(a) * v * dir) - Math.PI / 2, force: 2 }); }
  }
  // Croissant de coupe posé sur l'arc du membre.
  croissant(L, c1, c2, force, face) {
    const n = L.length, a = L[0], m = L[n >> 1], b = L[n - 1], long = Math.hypot(b.x - a.x, b.y - a.y); if (long < .25) return;
    const cx = (a.x + m.x + b.x) / 3, cy = (a.y + m.y + b.y) / 3, rot = Math.atan2(b.y - a.y, b.x - a.x), t = Math.max(1.1, long * 1.5) * (force > 2 ? 1.25 : 1), cote = (b.x - a.x) * (m.y - a.y) - (b.y - a.y) * (m.x - a.x) > 0 ? 1 : -1;
    const o = { x: cx, y: cy, rot: rot + (cote > 0 ? 0 : Math.PI), z: .2 };
    this.poser(force > 2 ? 'slash_03' : 'slash_01', { ...o, taille: [t * .8, t * 1.15], vie: .22, couleur: c1, force: 1.5 }); this.poser('slash_02', { ...o, taille: [t * .7, t], vie: .14, couleur: c2, force: 1.1 });
  }
  // Ligne droite d'un coup de poing.
  percee(L, c1, c2, force, face) { const b = L[L.length - 1], t = .7 + force * .3; this.poser('trace_01', { x: b.x - face * t * .45, y: b.y, taille: [.55 + force * .12, .25], etire: 1, vie: .16, couleur: c2, rot: Math.PI / 2, force: 1.6 }); this.poser('muzzle_01', { x: b.x + face * .1, y: b.y, taille: [.5, .7 + force * .25], vie: .15, couleur: c1, rot: -face * Math.PI / 2, force: .9 }); }
  // Énergie aspirée vers le membre pendant l'armé.
  charge(v, k, c1, c2) { this.poser('light_01', { x: v.x, y: v.y, taille: [.45 + k * .5, .2], vie: .09, couleur: c1, force: .7 + k * .6 }); const a = al(0, 6.28), r = .5; this.poser('trace_01', { x: v.x + Math.cos(a) * r, y: v.y + Math.sin(a) * r, taille: [.22, .06], etire: .5, vie: .13, couleur: c2, vx: -Math.cos(a) * r * 7, vy: -Math.sin(a) * r * 7, rot: a - Math.PI / 2, force: 1.6 }); }
  // Lignes de vitesse le long du corps.
  vitesse(x, y, dir, c, n = 2) { for (let i = 0; i < n; i++) this.poser('trace_01', { x: x - dir * al(.1, .7), y: y + al(-.75, .8), z: al(-.4, .4), taille: [al(.7, 1.3), .5], etire: .35, vie: al(.12, .22), couleur: c, vx: -dir * 2, rot: Math.PI / 2, force: .8 }); }
  garde(x, y, dir, c) {
    this.poser('circle_03', { x, y, taille: [.5, 1.3], vie: .2, couleur: 0x7fc8ff, force: 1.1 }); this.poser('magic_05', { x, y, taille: [.9, .3], vie: .14, couleur: 0xcfeaff, force: 1.3 });
    for (let i = 0; i < 5; i++) this.poser('trace_01', { x, y, taille: [.22, .05], etire: .5, vie: .25, couleur: 0x9fd8ff, vx: -dir * al(1, 4), vy: al(-2, 3), g: 8, rot: al(0, 3), force: 1.6 });
  }
  parade(x, y) {
    this.poser('magic_03', { x, y, taille: [.4, 2.6], vie: .4, couleur: 0xffd860, vrot: 2, force: 1 }); this.poser('star_09', { x, y, taille: [1.3, .4], vie: .24, couleur: 0xffffff, force: 1.6 }); this.poser('circle_02', { x, y, taille: [.3, 4], vie: .45, couleur: 0xffd860, force: 1 });
  }
  poussiere(x, n = 3, f = 1) { for (let i = 0; i < n; i++) this.poser('smoke_07', { x: x + al(-.25, .25) * f, y: .14, z: al(-.1, .4), taille: [.25 * f, .95 * f], vie: al(.3, .6), couleur: 0x9a93b8, vx: al(-1.6, 1.6) * f, vy: al(.1, .6), rot: al(0, 6), vrot: al(-1, 1), force: .2, ordre: 3 }); }
  chute(x) { this.poussiere(x, 7, 1.5); this.poser('smoke_10', { x, y: .04, z: 0, taille: [.5, 3], vie: .4, couleur: 0xb8b0d8, sol: 1, force: .35, ordre: 2 }); }
  eruption(x, dir, c1, c2) {
    for (let i = 0; i < 3; i++) setTimeout(() => {
      const X = x + dir * (.75 + i * .65); this.poser('muzzle_01', { x: X, y: 1.05 + i * .1, taille: [.8, 2.4 + i * .3], vie: .38, couleur: c1, force: 2.4 }); this.poser('fire_02', { x: X, y: .6, taille: [.6, 1.9], vie: .45, couleur: c2, rot: al(0, 6), force: 1.6 }); this.poser('circle_03', { x: X, y: .03, z: 0, taille: [.3, 2.2], vie: .4, couleur: c1, sol: 1, force: 1.4 }); this.poussiere(X, 2, 1.2);
    }, i * 45);
  }
  foudre(x, c1, c2) {
    this.poser('spark_06', { x, y: 2.2, taille: [4.6, 4.4], etire: .42, vie: .26, couleur: c2, force: 2.4 }); this.poser('spark_05', { x: x + al(-.2, .2), y: 2.2, taille: [4.4, 4.6], etire: .5, vie: .34, couleur: c1, force: 2 }); this.poser('circle_03', { x, y: .03, z: 0, taille: [.3, 2.6], vie: .4, couleur: c1, sol: 1, force: 1.5 }); this.poser('star_05', { x, y: .3, taille: [2.2, .4], vie: .3, couleur: c2, force: 1.4 });
  }
  aura(x, y, feu, c1, c2) { const n = feu ? ['flame_01', 'flame_02', 'flame_04'][Math.random() * 3 | 0] : ['spark_01', 'spark_03', 'spark_04'][Math.random() * 3 | 0]; this.poser(n, { x: x + al(-.3, .3), y: y + al(-.5, .6), z: al(-.3, .4), taille: [.5, feu ? 1.2 : 1], vie: al(.15, .35), couleur: Math.random() < .5 ? c1 : c2, vy: feu ? 1.6 : 0, rot: al(0, 6), force: 1.1 }); }
  ruban(couleur) { const r = new Ruban(this.scene, this.tex.trace_06, couleur); this.rubans.push(r); return r; }
  vider() { for (const s of this.vivants) { s.visible = false; this.libres.push(s); } this.vivants.length = 0; }
}

// Traînée derrière un poing ou un pied : l'image est étirée le long des dernières positions.
class Ruban {
  constructor(scene, tex, couleur) {
    this.N = 40; this.K = 14; this.pts = []; this.larg = .17; this.g = new THREE.BufferGeometry(); this.p = new Float32Array(this.N * 6); this.col = new Float32Array(this.N * 6);
    const uv = new Float32Array(this.N * 4), idx = []; for (let i = 0; i < this.N; i++) { uv.set([.25, .5, .75, .5], i * 4); if (i) { const a = i * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); } }
    this.g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); this.g.setAttribute('color', new THREE.BufferAttribute(this.col, 3)); this.g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); this.g.setIndex(idx);
    this.m = new THREE.Mesh(this.g, new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); this.m.frustumCulled = false; this.m.renderOrder = 9; scene.add(this.m); this.c = new THREE.Color(couleur); this.f = 0;
  }
  ajouter(v, actif) { this.f += ((actif ? 1 : 0) - this.f) * (actif ? .6 : .18); this.pts.unshift(v.clone()); if (this.pts.length > this.K) this.pts.pop(); }
  arc(L) { for (const v of L) this.pts.unshift(v.clone()); this.pts.length = Math.min(this.pts.length, this.K); this.f = 1; }
  couper() { this.pts.length = 0; this.f = 0; }
  avancer() {
    this.m.visible = this.pts.length > 3 && this.f > .03; if (!this.m.visible) return;
    const L = new THREE.CatmullRomCurve3(this.pts, false, 'centripetal').getPoints(this.N - 1), n = L.length;
    for (let i = 0; i < this.N; i++) {
      const j = Math.min(i, n - 1), a = L[j], b = L[Math.min(j + 1, n - 1)], c = L[Math.max(0, j - 1)]; let dx = b.x - c.x, dy = b.y - c.y; const l = Math.hypot(dx, dy) || 1, k = 1 - i / (this.N - 1), w = this.larg * (.3 + .7 * k), f = this.f * k * k * 1.5; dx /= l; dy /= l;
      this.p.set([a.x - dy * w, a.y + dx * w, a.z + .05, a.x + dy * w, a.y - dx * w, a.z + .05], i * 6);
      for (const o of [0, 3]) this.col.set([this.c.r * f, this.c.g * f, this.c.b * f], i * 6 + o);
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true;
  }
}

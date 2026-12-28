// Un personnage à l'écran : traduit l'état du moteur en pose, expression et traînées.
import * as THREE from 'three';
import { poser } from './retarget.js';

const FONDU = { attaque: 3, touche: 2, air: 3, libre: 7, saut: 5, bloque: 2, dash: 4, esquive: 3, tenu: 2, releve: 6, sol: 3, atterri: 3, victoire: 14, etourdi: 8, presaut: 3 };
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), AXE = new THREE.Vector3(1, 0, 0);

export class Combattant3D {
  constructor(vrm, anims, scene, couleur) {
    this.vrm = vrm; this.a = anims; this.racine = new THREE.Group(); this.racine.add(vrm.scene); scene.add(this.racine);
    this.os = Object.keys(anims['fighting-idle'].quats); this.photo = null; this.cle = ''; this.k = 1; this.t = Math.random() * 2; this.yaw = null; this.humeur = 'neutral'; this.cligne = 2; this.couleur = new THREE.Color(couleur);
    this.mats = []; vrm.scene.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; for (const m of [].concat(o.material)) if (!m.isOutline && m.parametricRimColorFactor) this.mats.push({ m, e: m.emissive.clone(), i: m.emissiveIntensity }); } });
    this.eclat = 0;
  }
  lumiere(rim, force) { for (const { m } of this.mats) { m.parametricRimColorFactor.set(rim).multiplyScalar(force); m.parametricRimFresnelPowerFactor = 3.2; m.parametricRimLiftFactor = .06; m.rimLightingMixFactor = 0; } }
  flash(v) { this.eclat = v; }
  // Quelle animation, à quel instant ?
  viser(p) {
    const f = p.f, idle = ['fighting-idle', (this.t % 1.6), {}];
    switch (p.etat) {
      case 'libre':
        if (p.garde) return p.bas ? ['crouch-idle', .4, {}, 'g'] : ['defend', .35 + Math.sin(this.t * 3) * .03, {}, 'g'];
        if (p.bas) return ['crouch-idle', this.t % 3.5, {}];
        if (Math.abs(p.vx) > .5) return ['walk', 1.6 * (((p.marche / 1.5) % 1 + 1) % 1), {}];
        return idle;
      case 'presaut': return ['ninjajump-start', f / 60 * 1.5, {}];
      case 'saut': return ['ninjajump-start', p.vy > 0 ? .22 + (7.5 - p.vy) / 7.5 * .3 : .52 + Math.min(.35, -p.vy / 20), { y0: .95 }];
      case 'atterri': return ['ninjajump-land', .06 + f / 60, {}];
      case 'dash': return ['run-anime', (f / 60 * 1.25) % .7, {}];
      case 'esquive': return ['dodge-back', .12 + f / 21 * .5, { fz: .3 }];
      case 'attaque': {
        const c = p.coup;
        if (p.rafale) {
          const e = c.rafale[Math.min(p.rafale.i, c.rafale.length - 1)], r = p.rafale.f, d = e[3] - 1;
          return [e[0], r <= d ? e[1] + (e[2] - e[1]) * Math.pow(r / d, 1.4) : e[2] + (r - d) / 60 * .8, { hy: .5, fz: 1 }, 'r' + p.rafale.i];
        }
        const [t0, t1, t2] = c.t, d = c.d + 1; let t;
        if (f <= d) t = t0 + (t1 - t0) * Math.pow(f / d, 1.5); // élan lent puis claquement
        else if (f <= c.d + c.a) t = t1 + (f - d) / c.a * .05; else { const k = (f - c.d - c.a) / c.r; t = t1 + .05 + (t2 - t1 - .05) * k; }
        const vert = c.anim === 'backflip' ? .5 : c.anim === 'power-burst' ? 1 : 1;
        return [c.anim, t, { hy: vert, fz: c.anim === 'sword-dash-rm' ? 0 : 1, y0: c.air ? 1 : null }, p.nomCoup];
      }
      case 'touche': { if (!p.haut) { const k = Math.min(1, f / Math.max(12, f + p.etour)); return k < .72 ? ['hit-knockback', .015 + k * .03, { y0: .86 + k * .1 }, 'c' + this.nh] : idle; } const n = p.haut ? 'hit-head' : 'hit-chest', a = this.a[n], k = Math.min(1, f / Math.max(12, f + p.etour)); return [n, a.duree * (k < .15 ? k / .15 * .38 : .38 + (k - .15) / .85 * .6), {}, 'h' + this.nh]; }
      case 'tenu': return this.nh % 2 ? ['hit-head', .1 + Math.min(.08, f / 120), {}, 't' + this.nh] : ['hit-knockback', .015 + Math.min(.03, f / 400), { y0: .88 }, 't' + this.nh];
      case 'bloque': return p.bas ? ['crouch-idle', .4, {}, 'g'] : ['defend', .35, {}, 'g'];
      case 'air': return ['hit-knockback', p.vy > 0 ? .1 + Math.min(.12, f / 80) : .22 + Math.min(.16, -p.vy / 45), { y0: .8 }, 'a' + this.nh];
      case 'sol': return p.pv > 0 ? ['laytoidle', .02, {}] : ['laytoidle', .0, {}];
      case 'releve': return ['laytoidle', .05 + f / 26 * 1.3, {}];
      case 'etourdi': return ['dizzy', f / 60 % 2.3, {}];
      case 'victoire': { const n = p.id === 'kael' ? 'victory-fist-pump' : 'idle-foldarms', d = this.a[n].duree; return [n, n === 'idle-foldarms' ? f / 60 % d : Math.min(d - .05, f / 60), {}]; }
    }
    return idle;
  }
  touchee(f = 1) { this.nh = (this.nh || 0) + 1; this.choc = .7 + f * .25; }
  mettre(p, dt, { fige = false, secousse = 0, pose = null } = {}) {
    if (!fige) this.t += dt;
    const [nom, t, opt, cle = ''] = pose || this.viser(p), id = p.etat + nom + cle, h = this.vrm.humanoid;
    if (id !== this.cle) { // photo de la pose actuelle, puis fondu vers la nouvelle
      this.photo = this.photo || { q: {}, p: new THREE.Vector3() };
      for (const b of this.os) (this.photo.q[b] ||= new THREE.Quaternion()).copy(h.getNormalizedBoneNode(b).quaternion);
      this.photo.p.copy(h.getNormalizedBoneNode('hips').position);
      this.k = this.cle ? 0 : 1; this.duree = (pose ? 14 : FONDU[p.etat] || 5) / 60; this.cle = id;
    }
    poser(this.vrm, this.a[nom], t, opt);
    if (this.k < 1) {
      this.k = Math.min(1, this.k + (fige ? dt * .3 : dt) / this.duree); const k = 1 - (1 - this.k) ** 2;
      for (const b of this.os) { const n = h.getNormalizedBoneNode(b); n.quaternion.slerpQuaternions(this.photo.q[b], n.quaternion.clone(), k); }
      const hp = h.getNormalizedBoneNode('hips').position; hp.lerpVectors(this.photo.p, hp.clone(), k);
    }
    // Le choc renverse le buste, puis s'amortit.
    this.choc = Math.max(0, (this.choc || 0) - dt * (fige ? .5 : 4.5)); if (this.choc > 0 && nom === 'hit-head') for (const [b, k] of [['spine', .35], ['chest', .3], ['neck', .35], ['head', .3]]) { Q.setFromAxisAngle(AXE, k * this.choc * (this.vrm.meta?.metaVersion === '0' ? 1 : -1)); h.getNormalizedBoneNode(b)?.quaternion.multiply(Q); }
    const but = p.etat === 'victoire' ? p.face * .3 : p.face > 0 ? Math.PI / 2 - .22 : -Math.PI / 2 + .22; if (this.yaw === null) this.yaw = but;
    const retourne = p.etat === 'attaque' && p.coup?.passe ? 0 : 1; this.yaw += (but - this.yaw) * Math.min(1, dt * 16 * retourne);
    if (pose?.[4] !== undefined) this.yaw = pose[4];
    this.racine.rotation.y = this.yaw; this.racine.position.set(p.x + secousse, p.y, 0);
    this.visage(p, dt);
    this.eclat = Math.max(0, this.eclat - dt * 7);
    for (const { m, e } of this.mats) { m.emissive.copy(e).lerp(this.couleur, Math.min(1, this.eclat * .5)); }
    this.vrm.update(fige ? 0.0001 : Math.min(dt, 1 / 30));
  }
  visage(p, dt) {
    const x = this.vrm.expressionManager; if (!x) return;
    const h = ['touche', 'air', 'tenu', 'etourdi', 'sol'].includes(p.etat) ? 'sad' : p.etat === 'victoire' ? 'happy' : p.etat === 'attaque' ? 'angry' : 'neutral';
    for (const n of ['sad', 'happy', 'angry']) x.setValue(n, THREE.MathUtils.lerp(x.getValue(n) || 0, h === n ? (n === 'happy' ? .7 : .8) : n === 'angry' && h === 'neutral' ? .35 : 0, Math.min(1, dt * 14)));
    x.setValue('aa', p.etat === 'attaque' && p.coup?.force > 1 && p.f < p.coup.d + 12 ? .55 : h === 'sad' ? .4 : 0);
    this.cligne -= dt; if (this.cligne < -.12) this.cligne = 1.5 + Math.random() * 3; x.setValue('blink', this.cligne < 0 || p.pv <= 0 && p.etat === 'sol' ? 1 : 0);
  }
  os3(b, v = V) { return this.vrm.humanoid.getRawBoneNode(b).getWorldPosition(v); }
}

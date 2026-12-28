// Un personnage à l'écran : traduit l'état du moteur en pose, expression et traînées.
import * as THREE from 'three';
import { poser } from './retarget.js';
import { Remanence } from './remanence.js';
import { IMPACT, MEMBRES } from './donnees.js';

const FONDU = { attaque: 4, touche: 1, air: 2, libre: 7, saut: 5, bloque: 2, dash: 4, esquive: 3, tenu: 1, releve: 6, sol: 3, atterri: 3, victoire: 14, etourdi: 8, presaut: 3 };
const tour = t => (t % 1.5 + 1.5) % 1.5;
const BASSES = { saute: .3, tornade: .5 }; // sauts ramenés près du sol quand le coup part debout
const FRAPPEURS = ['leftHand', 'rightHand', 'leftFoot', 'rightFoot'];
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), AXE = new THREE.Vector3(1, 0, 0), BLANC = new THREE.Color(1, 1, 1);

export class Combattant3D {
  constructor(vrm, anims, scene, couleur) {
    this.vrm = vrm; this.a = anims; this.racine = new THREE.Group(); this.racine.add(vrm.scene); scene.add(this.racine);
    this.os = Object.keys(anims['fighting-idle'].quats); this.photo = null; this.cle = ''; this.k = 1; this.t = Math.random() * 2; this.yaw = null; this.humeur = 'neutral'; this.cligne = 2; this.couleur = new THREE.Color(couleur);
    this.mats = []; vrm.scene.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; for (const m of [].concat(o.material)) if (!m.isOutline && m.parametricRimColorFactor) this.mats.push({ m, e: m.emissive.clone(), i: m.emissiveIntensity }); } });
    this.eclat = 0; this.ombres = new Remanence(vrm, scene, couleur);
  }
  lumiere(rim, force) { for (const { m } of this.mats) { m.parametricRimColorFactor.set(rim).multiplyScalar(force); m.parametricRimFresnelPowerFactor = 3.2; m.parametricRimLiftFactor = .06; m.rimLightingMixFactor = 0; } }
  flash(v) { this.eclat = v; }
  // Quelle animation, à quel instant ?
  viser(p) {
    const f = p.f, g = p.fiche?.garde || (this.id === 'kael' ? 'k_garde' : 'n_garde'), idle = [g, this.t % this.a[g].duree, {}];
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
        if (p.rafale) { const [n, d] = c.rafale[Math.min(p.rafale.i, c.rafale.length - 1)], m = IMPACT[n]; return [n, this.rythme(p.rafale.f, d, 2, 24, m - .22, m - .12, m, m + .4), {}, 'r' + p.rafale.i]; }
        return [c.anim, c.passe ? f <= c.d ? c.t[0] + (c.t[2] - c.t[0]) * f / c.d : c.t[2] + (c.t[3] - c.t[2]) * (f - c.d) / (c.a + c.r) : this.rythme(f, c.d + 1, c.a, c.r, ...c.t), { y0: c.air ? 1 : null, hy: BASSES[c.anim] ?? 1 }, p.nomCoup];
      }
      case 'touche': case 'tenu': {
        const k = Math.min(1, f / Math.max(14, f + (p.etat === 'tenu' ? 20 : p.etour))), n = p.reac + this.nh; // la pose la plus violente tout de suite, puis le retour
        if (p.reac === 'tete') return ['idle-shield-break', .2 + k * k * .75, {}, n];
        if (p.reac === 'vrille') return ['death-spin-rm', .38 + k * 1.05, { fz: 0 }, n];
        return k < .6 ? ['hit-knockback', .01 + k * .03, { y0: .84 + k * .1 }, n] : idle;
      }
      case 'bloque': return p.bas ? ['crouch-idle', .4, {}, 'g'] : ['defend', .35, {}, 'g'];
      case 'air': {
        const n = p.vol + this.nh;
        if (p.vol === 'projete') return ['tumbling', tour(1.38 - f / 60 * 1.9), { y0: .8 }, n];
        if (p.vol === 'mur' || p.vol === 'rebond') return ['tumbling', tour(p.vol === 'mur' ? .3 + f / 60 * 1.5 : 1.15 - f / 60 * 1.5), { y0: .75 }, n];
        if (p.vol === 'rabattu') return ['tumbling', .72, { y0: .75 }, n];
        if (p.vol === 'leve') return ['death-c', .2 + Math.min(.3, f / 90), { y0: .85 }, n];
        return ['hit-knockback', p.vy > 0 ? .1 + Math.min(.12, f / 80) : .22 + Math.min(.16, -p.vy / 45), { y0: .8 }, n];
      }
      case 'sol': return ['death-c', Math.min(1.95, .7 + f / 60 * (p.pv > 0 ? 3.4 : 1.6)), {}];
      case 'releve': return ['laytoidle', .05 + f / 26 * 1.3, {}];
      case 'etourdi': return ['dizzy', f / 60 % 2.3, {}];
      case 'victoire': { const n = p.id === 'kael' ? 'victory-fist-pump' : 'idle-foldarms', d = this.a[n].duree; return [n, n === 'idle-foldarms' ? f / 60 % d : Math.min(d - .05, f / 60), {}]; }
    }
    return idle;
  }
  // Un coup en trois temps : l'armé vite pris et tenu, le claquement en deux images, l'extension gardée, puis le retour.
  rythme(f, d, a, r, t0, t1, t2, t3) {
    if (f < d - 1) { const k = Math.min(1, f / Math.max(1, (d - 2) * .7)); return t0 + (t1 - t0) * (1 - (1 - k) ** 2); }
    if (f < d) return t1 + (t2 - t1) * .55;
    if (f <= d + a) return t2 + (f - d) / a * .012; const k = Math.min(1, (f - d - a) / r); return t2 + .012 + (t3 - t2 - .012) * k ** 1.25;
  }
  // L'arc réel du membre pendant le claquement, jusqu'au point de contact : sert à la traînée et à placer l'éclair.
  arc(p) {
    const c = p.coup, r = p.rafale && c.rafale[Math.min(p.rafale.i, 7)], n = r ? r[0] : c.anim, b = MEMBRES[n]; if (!b || !this.a[n]) return null;
    const t2 = r ? IMPACT[n] : c.t[2], h = this.vrm.humanoid, L = []; this.racine.position.set(p.x, p.y, 0); this.racine.rotation.y = this.yaw;
    for (let i = 6; i >= 0; i--) { poser(this.vrm, this.a[n], t2 - i * .026, { y0: c.air ? 1 : null, hy: BASSES[n] ?? 1 }); h.update(); this.racine.updateMatrixWorld(true); L.push(this.os3(b.replace('Foot', 'Toes'), new THREE.Vector3())); }
    return { membre: b, points: L, fin: L[6], pied: b.includes('Foot') };
  }
  touchee(f = 1) { this.nh = (this.nh || 0) + 1; this.choc = .5 + f * .28; }
  mettre(p, dt, { fige = false, secousse = 0, pose = null } = {}) {
    if (!fige) this.t += dt;
    const [nom, t, opt, cle = ''] = pose || this.viser(p), id = p.etat + nom + cle, h = this.vrm.humanoid;
    if (id !== this.cle) { // photo de la pose actuelle, puis fondu vers la nouvelle
      this.photo = this.photo || { q: {}, p: new THREE.Vector3() };
      for (const b of this.os) (this.photo.q[b] ||= new THREE.Quaternion()).copy(h.getNormalizedBoneNode(b).quaternion);
      this.photo.p.copy(h.getNormalizedBoneNode('hips').position);
      this.k = this.cle && !(['touche', 'air', 'tenu', 'bloque'].includes(p.etat) && p.f < 2) ? 0 : 1; // un corps frappé claque dans sa pose, sans transition
      this.duree = (pose ? 14 : FONDU[p.etat] || 5) / 60; this.cle = id;
    }
    poser(this.vrm, this.a[nom], t, opt);
    if (this.k < 1) {
      this.k = Math.min(1, this.k + (fige ? dt * .3 : dt) / this.duree); const k = 1 - (1 - this.k) ** 2;
      for (const b of this.os) { const n = h.getNormalizedBoneNode(b); n.quaternion.slerpQuaternions(this.photo.q[b], n.quaternion.clone(), k); }
      const hp = h.getNormalizedBoneNode('hips').position; hp.lerpVectors(this.photo.p, hp.clone(), k);
    }
    // Le choc plie le corps dans le sens du coup, puis s'amortit.
    this.choc = Math.max(0, (this.choc || 0) - dt * (fige ? 1 : 4));
    if (this.choc > 0 && ['touche', 'tenu'].includes(p.etat) && p.reac !== 'vrille') { const s = (this.vrm.meta?.metaVersion === '0' ? 1 : -1) * (p.reac === 'tete' ? 1 : -.7); for (const [b, k] of [['spine', .22], ['chest', .2], ['neck', .3], ['head', .35]]) { Q.setFromAxisAngle(AXE, k * this.choc * s); h.getNormalizedBoneNode(b)?.quaternion.multiply(Q); } }
    // Le poing ou le pied grossit au moment du contact, comme dans un dessin animé.
    const arme = p.etat === 'attaque' ? p.rafale ? MEMBRES[p.coup.rafale[Math.min(p.rafale.i, 7)][0]] : p.coup.zone && p.f >= p.coup.d - 1 && p.f <= p.coup.d + p.coup.a + 3 ? p.coup.membre : null : null;
    for (const b of FRAPPEURS) { const o = h.getRawBoneNode(b), c = b === arme ? (b.includes('Foot') ? 1.35 : 1.5) : 1; o.scale.setScalar(o.scale.x + (c - o.scale.x) * (b === arme ? .7 : .3)); }
    const but = p.etat === 'victoire' ? p.face * .3 : p.face > 0 ? Math.PI / 2 - .22 : -Math.PI / 2 + .22; if (this.yaw === null) this.yaw = but;
    const retourne = p.etat === 'attaque' && p.coup?.passe ? 0 : 1; this.yaw += (but - this.yaw) * Math.min(1, dt * 16 * retourne);
    if (pose?.[4] !== undefined) this.yaw = pose[4];
    this.racine.rotation.y = this.yaw; this.racine.position.set(p.x + (Array.isArray(secousse) ? secousse[0] : secousse), p.y + (secousse[1] || 0), 0);
    this.visage(p, dt);
    this.eclat = Math.max(0, this.eclat - dt * 7);
    for (const { m, e } of this.mats) { m.emissive.copy(e).lerp(this.eclat > 2 ? BLANC : this.couleur, Math.min(1, this.eclat * .5)); }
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

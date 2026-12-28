// Décor, lumière, caméra et images d'impact.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GroundedSkybox } from 'three/addons/objects/GroundedSkybox.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import { transferer, captures } from './retarget.js';
import { Combattant3D } from './combattant3d.js';
import { Effets } from './effets.js';
import { COMBATTANTS, ANIMS } from './donnees.js';

export const LIEUX = {
  toit: { nom: 'Toit au crépuscule', fichier: 'rooftop_night', tour: 1.62, haut: 2.2, cle: 0xffd9c0, fcle: 1.75, amb: 0xb7a6e8, famb: 1.05, rim: 0xff8fb8, frim: .3, teinte: 0xe4d4f4, musique: 'm_toit' },
  quai: { nom: 'Quai de Shanghai', fichier: 'shanghai_bund', tour: 2.2, haut: 1.6, rayon: 15, cle: 0xffe2b8, fcle: 1.7, amb: 0x8fa4ff, famb: 1.0, rim: 0x59c8ff, frim: .3, teinte: 0xe8e4fa, musique: 'm_quai' },
};
const lisse = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), V = new THREE.Vector3(), W = new THREE.Vector3();

export class Scene {
  constructor(toile, base, reglages) {
    this.base = base; this.r = reglages; this.s = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, .1, 200); this.cam.position.set(0, 1.4, 7); this.vise = new THREE.Vector3(0, 1, 0);
    this.g = new THREE.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }); this.g.shadowMap.enabled = true; this.g.shadowMap.type = THREE.PCFSoftShadowMap; this.g.toneMapping = THREE.NoToneMapping;
    this.soleil = new THREE.DirectionalLight(0xffffff, 2); this.soleil.position.set(-2.5, 6, 4); this.soleil.castShadow = true; this.soleil.shadow.mapSize.set(1024, 1024); Object.assign(this.soleil.shadow.camera, { left: -8, right: 8, top: 4, bottom: -3, near: 1, far: 18 }); this.soleil.shadow.radius = 5; this.soleil.shadow.bias = -.001;
    this.amb = new THREE.AmbientLight(0xffffff, 1); this.s.add(this.soleil, this.amb);
    this.ombre = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.ShadowMaterial({ opacity: .5 })); this.ombre.rotation.x = -Math.PI / 2; this.ombre.position.y = .004; this.ombre.receiveShadow = true; this.s.add(this.ombre);
    this.comp = new EffectComposer(this.g, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })); this.comp.addPass(new RenderPass(this.s, this.cam)); this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .36, .55, .95); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass());
    this.fx = new Effets(this.s); this.decors = {}; this.persos = {}; this.secousse = 0; this.recul = { v: 0, t: 9 }; this.encre = 0; this.noir = 0; this.lents = 0; this.qualite = 1; this.mesure = { t: 0, n: 0 }; this.tailler(); addEventListener('resize', () => this.tailler());
  }
  tailler() { const w = innerWidth, h = innerHeight, p = Math.min(devicePixelRatio || 1, this.qualite === 1 ? 2 : this.qualite === .5 ? 1.25 : .8); this.g.setPixelRatio(p); this.g.setSize(w, h, false); this.comp.setPixelRatio(p); this.comp.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  async charger(suivi) {
    const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); L.register(p => new VRMLoaderPlugin(p)); const ids = Object.keys(COMBATTANTS); suivi.total(ANIMS.length + ids.length * 6 + 43 + 4);
    const cap = fetch(`${this.base}anim/capture.json`).then(r => r.json()).then(t => [t, Uint8Array.from(atob(t.donnees), c => c.charCodeAt(0)).buffer]), [anims, vrms] = await Promise.all([
      Promise.all(ANIMS.map(async n => { const g = await L.loadAsync(`${this.base}anim/${n}.glb`); suivi(); return [n, g]; })),
      Promise.all(ids.map(async id => { const g = await L.loadAsync(`${this.base}perso/${COMBATTANTS[id].fichier}.glb`); suivi(6); return [id, g.userData.vrm]; })),
      this.fx.charger(this.base, suivi), this.lieu('toit').then(() => suivi(4)),
    ]);
    for (const [id, vrm] of vrms) {
      VRMUtils.rotateVRM0(vrm); VRMUtils.removeUnnecessaryVertices(vrm.scene); const a = {}; for (const [n, g] of anims) { a[n] = transferer(g, vrm, n); } Object.assign(a, captures(...await cap, vrm, a['fighting-idle'])); await new Promise(r => setTimeout(r));
      const p = new Combattant3D(vrm, a, this.s, COMBATTANTS[id].couleur); p.id = id; p.rubans = {}; this.persos[id] = p;
      for (const m of ['leftHand', 'rightHand', 'leftFoot', 'rightFoot']) { p.rubans[m] = this.fx.ruban(COMBATTANTS[id].couleur); p.rubans[m].larg = m.includes('Foot') ? .2 : .14; }
    }
    this.eclairer('toit');
  }
  async lieu(n) {
    if (this.decors[n]) return this.decors[n]; const l = LIEUX[n], t = await new THREE.TextureLoader().loadAsync(`${this.base}decor/${l.fichier}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; t.anisotropy = 8; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
    const m = new GroundedSkybox(t, l.haut, l.rayon || 60, 96); m.position.y = l.haut - .01; m.rotation.y = l.tour; m.material.toneMapped = false; m.visible = false; this.s.add(m); return this.decors[n] = m;
  }
  async eclairer(n) {
    const d = await this.lieu(n), l = LIEUX[n]; for (const k in this.decors) this.decors[k].visible = false; d.visible = true; this.d = d; this.l = l;
    this.soleil.color.set(l.cle); this.soleil.intensity = l.fcle; this.amb.color.set(l.amb); this.amb.intensity = l.famb; for (const p of Object.values(this.persos)) p.lumiere(l.rim, l.frim);
  }
  // Cadre large du combat, ou plan imposé (menus, ultime).
  camera(dt, j, plan) {
    const c = this.cam, a = c.aspect; let px, py, pz, vx, vy, vz = 0, k = 7;
    if (plan) { [px, py, pz, vx, vy, vz = 0, k = 5] = plan; } else {
      const m = (j[0].x + j[1].x) / 2, e = Math.abs(j[0].x - j[1].x), h = Math.max(j[0].y, j[1].y), z = Math.max(4.75, Math.min(9.2, (e + 2.0) / (2 * Math.tan(c.fov * Math.PI / 360) * a) + .6)) + h * .9;
      px = m * .97; py = 1.05 + h * .7; pz = z; vx = px * 1.02; vy = .87 + h * .8; k = 9;
    }
    c.position.set(lisse(c.position.x, px, k, dt), lisse(c.position.y, py, k, dt), lisse(c.position.z, pz, k, dt)); this.vise.set(lisse(this.vise.x, vx, k, dt), lisse(this.vise.y, vy, k, dt), lisse(this.vise.z, vz, k, dt));
    this.secousse = Math.max(0, this.secousse - dt * 3.2); const s = this.secousse ** 2 * .22; V.copy(this.vise); const r = this.recul; r.t += dt; const o = r.v * Math.exp(-r.t * 11) * Math.cos(r.t * 34); c.position.x += o; V.x += o * .8; c.position.z -= Math.abs(r.v) * 1.6 * Math.exp(-r.t * 7); c.rotation.z = 0; c.position.x += (Math.random() - .5) * s; c.position.y += (Math.random() - .5) * s; c.lookAt(V);
  }
  // Coup de caméra dans le sens du choc.
  pousser(v) { if (this.r.secousses) this.recul = { v, t: 0 }; }
  animer(dt) {
    this.voile = lisse(this.voile ?? 0, this.noir, 10, dt); this.d?.material.color.set(this.l.teinte).multiplyScalar(1 - this.voile * .82); if (this.encre > 0) { this.encre--; this.d?.material.color.multiplyScalar(.04); } // image d'impact : fond noir
    this.fx.avancer(dt); for (const p of Object.values(this.persos)) p.ombres.avancer(dt);
  }
  rendre(dt) {
    this.animer(dt); if (this.qualite >= .5) this.comp.render(); else this.g.render(this.s, this.cam);
  }
  // Baisse la qualité si la machine peine.
  surveiller(dt) { const m = this.mesure; m.t += dt; m.n++; if (m.t > 3) { const i = m.n / m.t; m.t = m.n = 0; if (i < 42 && this.qualite > .3 && !this.r.fixe) { this.qualite = this.qualite === 1 ? .5 : .3; if (this.qualite < .5) this.soleil.castShadow = false; this.tailler(); } } }
  ecran(x, y, z = 0) { W.set(x, y, z).project(this.cam); return [(W.x + 1) / 2 * innerWidth, (1 - W.y) / 2 * innerHeight]; }
}

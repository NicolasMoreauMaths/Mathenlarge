// Décor du terrain, paniers et filets.
import * as T from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { EffectComposer } from './lib/EffectComposer.js';
import { RenderPass } from './lib/RenderPass.js';
import { UnrealBloomPass } from './lib/UnrealBloomPass.js';
import { OutputPass } from './lib/OutputPass.js';
import { COULEURS } from './donnees.js';
import * as D from './dessin.js';

export const V = (x, y, z) => new T.Vector3(x, y, z);
export const RAYON = .15;
export let rendu, scene, camera, enceinte, flou, qualite = 2;
let mural, bombes = [];
let composeur, soleil, lueurTex, filetTex, cage = [], cageLum = null;
export { filetTex, soleil };
export const pulsants = []; const feux = { lampes: [], neons: [], ecl: null, ciel: null }; let foule = [], publicTex;

export async function monter(canvas, progres) {
  rendu = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.15; rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
  scene = new T.Scene(); scene.background = new T.Color('#1b1433'); scene.fog = new T.Fog('#241a44', 14, 34);
  camera = new T.PerspectiveCamera(38, 1, .1, 80);
  lueurTex = D.lueur(); filetTex = D.filet();
  // reflets : une petite salle de néons
  const r = new T.Scene(), pm = new T.PMREMGenerator(rendu); r.background = new T.Color('#1a1430');
  for (const [c, f, x, y, z, w, h] of [['#ff2d87', 7, -6, 2, 0, 1, 5], ['#35d9e6', 7, 6, 2, 1, 1, 5], ['#ffd9a0', 14, 0, 7, 3, 5, 2], ['#7a5cff', 3, 0, 2, -7, 8, 3]]) { const m = new T.Mesh(new T.BoxGeometry(w, h, w), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f) })); m.position.set(x, y, z); r.add(m); }
  scene.environment = pm.fromScene(r, .03).texture; scene.environmentIntensity = .55;

  const tl = new T.TextureLoader(), gl = new GLTFLoader(); let fait = 0; const total = 16, un = x => (progres(++fait / total), x);
  const img = (n, rx, ry, srgb) => tl.loadAsync(`images/${n}.webp`).then(t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return un(t); });
  const mod = n => gl.loadAsync(`modeles/${n}.glb`).then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return un(g.scene); });
  const [sol, soln, solr, br, brn, brr, ville, boom, grille, banc, lamp, borne, bombe, bombe2, sac] = await Promise.all([img('sol', 7, 7, 1), img('sol_n', 7, 7), img('sol_r', 7, 7), img('brique', 9, 2.2, 1), img('brique_n', 9, 2.2), img('brique_r', 9, 2.2), img('ville', 1, 1, 1),
    mod('boombox'), mod('modular_chainlink_fence'), mod('modular_street_seating'), mod('street_lamp_01'), mod('fire_hydrant'), mod('spray_paint_bottles'), mod('spray_paint_bottles_02'), mod('trashbag'), tl.loadAsync('images/public.webp').then(t => { t.colorSpace = T.SRGBColorSpace; publicTex = t; return un(t); })]);

  const pose = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); scene.add(o); return o; };
  const terrain = pose(new T.PlaneGeometry(26, 26), new T.MeshStandardMaterial({ map: sol, normalMap: soln, roughnessMap: solr, roughness: .72, color: '#a99fc4', envMapIntensity: 1.3 }), 0, 0, 5); terrain.rotation.x = -Math.PI / 2; terrain.receiveShadow = true;
  const lignes = pose(new T.PlaneGeometry(11, 11), new T.MeshStandardMaterial({ map: D.marquage(), transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 }), 0, .004, 2.6); lignes.rotation.x = -Math.PI / 2; lignes.receiveShadow = true;
  const mur = pose(new T.PlaneGeometry(26, 6.2), new T.MeshStandardMaterial({ map: br, normalMap: brn, roughnessMap: brr, color: '#d8cdf0' }), 0, 3.1, -2.7); mur.receiveShadow = true;
  mural = [false, true].map(haute => {
  const fr = pose(new T.PlaneGeometry(haute ? 4.5 : 9.6, haute ? 4 : 3.85), new T.MeshStandardMaterial({ map: D.fresque(haute), normalMap: brn, transparent: true, roughness: .75, emissive: '#fff', emissiveIntensity: .16, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 3.3, -2.685); fr.material.emissiveMap = fr.material.map; fr.receiveShadow = true; return fr; });
  pose(new T.BoxGeometry(26, .16, .5), new T.MeshStandardMaterial({ color: '#4a4258', roughness: .9 }), 0, 6.26, -2.75);
  const ciel = pose(new T.PlaneGeometry(62, 23), new T.MeshBasicMaterial({ map: ville, fog: false, color: '#9a86c8' }), 0, 11.5, -24);
  ciel.material.toneMapped = false;

  boom.scale.setScalar(2.1); boom.position.set(-1.75, 0, 1.2); boom.rotation.y = .42; scene.add(boom); enceinte = boom;
  const post = [], pan = []; grille.traverse(o => { if (/fence_post$/.test(o.name)) post.push(o); if (/fence_double/.test(o.name)) pan.push(o); });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const g = new T.Group();
    for (const [o, dx] of [[pan[0], 1], [post[0], -1]]) if (o) { const c = o.clone(); c.position.set(dx, 0, 0); g.add(c); }
    g.position.set(s * 5.4, 0, -1.6 + i * 2); g.rotation.y = Math.PI / 2; g.scale.y = 1.35; g.traverse(o => { if (o.isMesh) o.castShadow = false; }); scene.add(g);
  }
  for (const s of [-1, 1]) { const l = lamp.clone(); l.position.set(s * 4.5, 0, -1.9); l.scale.setScalar(1.25); scene.add(l); halos[s < 0 ? 0 : 1] = halo('#ffd49a', s * 4.5, 4.62, -1.75, 1.9); const p = new T.PointLight('#ffb765', 26, 9, 1.7); p.position.set(s * 4.2, 4.4, -1.1); scene.add(p); feux.lampes.push(p); }
  banc.position.set(3.75, 0, -.7); banc.rotation.y = -.7; scene.add(banc);
  borne.position.set(-3.55, 0, -1.5); borne.rotation.y = .5; scene.add(borne);
  sac.position.set(4.55, 0, .6); scene.add(sac); const sac2 = sac.clone(); sac2.position.set(4.8, 0, 1.15); sac2.rotation.y = 2; scene.add(sac2);
  bombe.scale.setScalar(1.7); bombe2.scale.setScalar(1.7); bombes = [bombe, bombe2]; scene.add(bombe, bombe2);

  // néons
  for (const s of [-1, 1]) { const n = pose(new T.CapsuleGeometry(.035, 3.4, 4, 8), new T.MeshBasicMaterial({ color: new T.Color(s < 0 ? '#ff2d87' : '#35d9e6').multiplyScalar(2.4) }), s * 5.05, 3.2, -2.6); pulsants.push(n); halos[s < 0 ? 2 : 3] = halo(s < 0 ? '#ff2d87' : '#35d9e6', s * 5.05, 3.2, -2.5, 3.2, 5); const p = new T.PointLight(s < 0 ? '#ff2d87' : '#35d9e6', 42, 11, 1.6); p.position.set(s * 4.3, 3, .3); scene.add(p); feux.neons.push([p, n]); }
  scene.add(feux.ecl = new T.HemisphereLight('#8f7cff', '#3a2038', .85)); feux.ciel = ciel;
  soleil = new T.SpotLight('#ffe6c4', 260, 26, .66, .6, 1.6); soleil.position.set(3.4, 9.4, 8.6); soleil.target.position.set(-.2, 1.2, 1.6); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .02; scene.add(soleil, soleil.target);

  cage = scene.children.filter(o => !o.isLight && o !== soleil.target); cageLum = [...feux.lampes, ...feux.neons.map(x => x[0])].map(p => [p, p.position.clone(), p.distance]);
  composeur = new EffectComposer(rendu, new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, samples: 4 }));
  composeur.addPass(new RenderPass(scene, camera)); flou = new UnrealBloomPass(new T.Vector2(8, 8), .22, .45, 1.7); composeur.addPass(flou); composeur.addPass(new OutputPass());
}
// Les autres terrains : on range la Cage et on déplace les lumières (leur nombre ne change pas)
export function cageVisible(oui) { for (const o of cage) o.visible = oui; if (oui) { for (const [p, q, d] of cageLum) { p.position.copy(q); p.distance = d; } soleil.position.set(3.4, 9.4, 8.6); soleil.target.position.set(-.2, 1.2, 1.6); soleil.angle = .66; soleil.distance = 26; soleil.shadow.camera.far = 26; scene.background.set('#1b1433'); scene.fog.color.set('#241a44'); feux.ecl.color.set('#8f7cff'); feux.ecl.groundColor.set('#3a2038'); flou.strength = .22; } }
export function eclairer({ fond, brume, sol, cible, angle = .7, coul, force, ciel, terre, amb, points }) {
  scene.background.set(fond); scene.fog.color.set(brume[0]); scene.fog.near = brume[1]; scene.fog.far = brume[2]; soleil.position.set(...sol); soleil.target.position.set(...cible); soleil.angle = angle; soleil.distance = 60; soleil.shadow.camera.far = 60; soleil.color.set(coul); soleil.intensity = force; feux.ecl.color.set(ciel); feux.ecl.groundColor.set(terre); feux.ecl.intensity = amb;
  cageLum.forEach(([p], i) => { const [c, f, x, y, z, d] = points[i] || ['#fff', 0, 0, -20, 0, 1]; p.color.set(c); p.intensity = f; p.position.set(x, y, z); p.distance = d; });
}
// Place l'enceinte et la fresque selon la forme de l'écran ; brume réglée sur la distance de la caméra
export function agencer(portrait, dist, m, bord) {
  mural[0].visible = !portrait; mural[1].visible = portrait; scene.fog.near = dist + 6; scene.fog.far = dist + 32;
  const x = portrait ? -1.45 : -Math.min(2.75, bord - .95), z = portrait ? 1.6 : 1.5; enceinte.position.set(x, 0, z); bombes[0].position.set(x + .1, 0, z - .75); bombes[1].position.set(x + (portrait ? .4 : -.95), 0, z - (portrait ? .7 : .1));
}
export function fondre(jeu, dt) { for (const f of mural) { const c = f.material.color, v = c.r + ((jeu ? .045 : .8) - c.r) * Math.min(1, dt * 3); c.setScalar(v); f.material.emissiveIntensity = Math.max(0, (v - .3) * .3); } }
const halos = [];
export function halo(c, x, y, z, s, sy = s) { const h = new T.Sprite(new T.SpriteMaterial({ map: lueurTex, color: c, transparent: true, opacity: .42, depthWrite: false, blending: T.AdditiveBlending, fog: false })); h.position.set(x, y, z); h.scale.set(s, sy, 1); scene.add(h); return h; }
export function taille(w, h) { const p = Math.min(devicePixelRatio || 1, qualite > 1 ? 2 : qualite ? 1.5 : 1); rendu.setPixelRatio(p); rendu.setSize(w, h, false); composeur.setPixelRatio(p); composeur.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
export function baisser(q) { qualite = q; soleil.castShadow = q > 0; }
// Chaque soir a sa lumière : [soleil, force, ambiance, lampes, néon gauche, néon droit, néons, ciel]
const SOIRS = {
  soir: ['#ffe6c4', 260, .85, 26, '#ff2d87', '#35d9e6', 42, '#9a86c8'], couchant: ['#ffb074', 330, .95, 14, '#ff7a2f', '#ff2d87', 30, '#d98a78'], neon: ['#d9c4ff', 190, .8, 14, '#b14dff', '#ff4d8d', 66, '#8a5fc0'],
  froid: ['#cfe6ff', 230, .85, 18, '#2f8bff', '#35d9e6', 54, '#6f8fd0'], nuit: ['#e8dcff', 170, .7, 34, '#ff2d87', '#7a5cff', 40, '#5a5590'], panne: ['#9fb4ff', 120, .75, 0, '#ff2d87', '#35d9e6', 0, '#4a5590'], finale: ['#fff0d8', 330, 1, 34, '#ffb21f', '#a884ff', 64, '#b08ad8']
};
export function soiree(nom) {
  const [c, f, e, l, g, d, n, ciel] = SOIRS[nom] || SOIRS.soir; soleil.color.set(c); soleil.intensity = f; feux.ecl.intensity = e; feux.lampes.forEach(p => p.intensity = l); feux.ciel.material.color.set(ciel); halos.forEach((h, i) => { h.material.opacity = i < 2 ? (l ? .42 : 0) : n ? .42 : 0; if (i > 1) h.material.color.set(i === 2 ? g : d); });
  feux.neons.forEach(([p, m], i) => { p.color.set(i ? d : g); p.intensity = n; m.material.color.set(i ? d : g).multiplyScalar(n ? 2.4 : .12); });
}
// Le public : il vient plus nombreux à chaque match gagné
const PLACES = [[-4.75, .5], [4.7, 2.1], [-4.75, 1.5], [3.2, -2.15], [-4.55, -.6], [4.75, 3.1], [-2.75, -2.2], [2.55, -2.25], [-4.8, 2.5], [-3.3, -2.3], [2.0, -2.35], [-2.15, -2.35], [4.1, -2.0], [-4.8, 3.4]];
export function venir(n, ou = PLACES) {
  foule.forEach(m => { scene.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); }); foule = ou.slice(0, n).map(([x, z], i) => { const k = i * 3 % 8, t = publicTex.clone(); t.repeat.set(1 / 8, 1); t.offset.x = k / 8; const m = new T.Mesh(new T.PlaneGeometry(1.15, 2.3), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .35, color: '#8a7fa8' })); m.position.set(x, 1.15, z); m.userData.p = i * 1.7; scene.add(m); return m; });
}
export let joieFoule = 0; export const acclamer = () => { joieFoule = 1; };
// Repère vertical pour viser une valeur sur la droite
export function marqueur() {
  const g = new T.Group(), m = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .8, depthWrite: false }); g.add(new T.Mesh(new T.CylinderGeometry(.012, .012, 2.1, 8), m)); g.children[0].position.y = 1.05; const f = new T.Mesh(new T.ConeGeometry(.09, .2, 14), new T.MeshBasicMaterial({ color: '#3dff8a' })); f.rotation.z = Math.PI; f.position.y = .14; g.add(f); g.position.set(0, LIGNE, .06); scene.add(g); return { o: g, fin: () => scene.remove(g) };
}
let temps = 0;
export function rendre(bat) { temps += .016; joieFoule = Math.max(0, joieFoule - .008); for (const m of foule) { m.position.y = 1.15 + Math.abs(Math.sin(temps * 9 + m.userData.p)) * .16 * joieFoule + bat * .03; m.rotation.z = Math.sin(temps * 1.6 + m.userData.p) * .018; m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); } for (const n of pulsants) n.scale.x = n.scale.z = 1 + bat * .5; qualite > 1 ? composeur.render() : rendu.render(scene, camera); }

const acier = new T.MeshStandardMaterial({ color: '#8d879c', metalness: .85, roughness: .38 });

// Filet : une bande fermée (rond ou couloir) qui gonfle quand le ballon passe
class Filet {
  constructor(contour, haut, serre, reps) {
    const U = contour.length, N = 7; this.c = contour; this.N = N; this.haut = haut; this.k = 0; this.v = 0; this.actif = true;
    const g = new T.BufferGeometry(), p = new Float32Array((U + 1) * (N + 1) * 3), uv = [], ix = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= U; i++) { uv.push(i / U * reps, j / N * 2.6); if (j < N && i < U) { const a = j * (U + 1) + i; ix.push(a, a + U + 1, a + 1, a + 1, a + U + 1, a + U + 2); } }
    g.setAttribute('position', this.p = new T.BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    this.serre = serre; this.o = new T.Mesh(g, new T.MeshBasicMaterial({ map: filetTex, transparent: true, side: T.DoubleSide, depthWrite: false, color: '#cfc4ea' })); this.o.frustumCulled = false; this.maj(0, null);
  }
  pousser(f) { this.v += f; this.actif = true; }
  maj(dt, b) {   // b : ballon en coordonnées locales
    if (!this.actif && !b) return; this.v += (-this.k * 210 - this.v * 7) * dt; this.k += this.v * dt; this.actif = !!b || Math.abs(this.k) + Math.abs(this.v) > .004;
    const a = this.p.array, U = this.c.length; let q = 0;
    for (let j = 0; j <= this.N; j++) { const s = j / this.N, y = -s * this.haut * (1 - this.k * s), t = 1 - (1 - this.serre) * Math.sin(s * 1.5) + Math.sin(s * 3.14) * this.k * .16;
      for (let i = 0; i <= U; i++) { const c = this.c[i % U]; let x = c[0] - c[2] * (1 - t) * .5, z = c[1] - c[3] * (1 - t) * .5;
        if (b && s) { const dx = x - b.x, dy = y - b.y, dz = z - b.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), m = Math.max(0, RAYON * 1.75 - d); x += c[2] * m * .75; z += c[3] * m * .75; }
        a[q++] = x; a[q++] = y; a[q++] = z; } }
    this.p.needsUpdate = true;
  }
}

// Panier rond (tour et paniers mobiles) ou couloir (intervalle)
export class Panier {
  constructor(contour, coul, haut, serre, reps) {
    this.o = new T.Group(); this.coul = new T.Color(coul); this.eclat = 0; this.vise = 0; this.pts = [];
    const courbe = new T.CatmullRomCurve3(contour.map(c => V(c[0], 0, c[1])), true);
    this.mat = new T.MeshStandardMaterial({ color: coul, metalness: .35, roughness: .35, emissive: coul, emissiveIntensity: .25 });
    this.arceau = new T.Mesh(new T.TubeGeometry(courbe, contour.length * 2, .024, 8, true), this.mat); this.arceau.castShadow = true; this.filet = new Filet(contour, haut, serre, reps); this.o.add(this.arceau, this.filet.o); scene.add(this.o);
    this.refus = new T.Mesh(new T.ShapeGeometry(new T.Shape(contour.map(c => new T.Vector2(c[0], -c[1])))), new T.MeshBasicMaterial({ color: '#ff2038', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); this.refus.rotation.x = -Math.PI / 2; this.o.add(this.refus);
  }
  maj(dt, ballon) {
    this.eclat = Math.max(0, this.eclat - dt * 2.2); this.refus.material.opacity = Math.max(0, this.refus.material.opacity - dt * 1.6); this.mat.emissiveIntensity = .25 + this.eclat * 2.2 + this.vise * 1.3;
    if (this.pan) { const s = (this.base || 1) * (1 + this.vise * .14 + this.eclat * .22); this.pan.scale.setScalar(s); this.pan.material.emissiveIntensity = .3 + this.vise * .4 + this.eclat * .5; }
    let b = null; if (ballon) { b = ballon.clone().sub(this.o.position); if (b.y > .3 || b.y < -this.filet.haut - .3) b = null; } this.filet.maj(dt, b);
  }
  teindre(c) { this.mat.color.set(c); this.mat.emissive.set(c); if (this.cadre) this.cadre.color.set(c); }
  touche() { this.eclat = 1; this.filet.pousser(3.2); }
  ecran() { return this.pts.map(p => p.clone().add(this.o.position)); }
  retirer() { scene.remove(this.o); this.o.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== acier) { if (o.material.map && o.material.map !== filetTex) o.material.map.dispose(); o.material.dispose(); } }); }
}
const cercle = r => { const n = Math.round(22 + r * 16); return Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }); };
const panneau = (t, w, h) => new T.Mesh(new T.BoxGeometry(w, h, .035), new T.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .3, color: '#b9b4c4', roughness: .7 }));

// Jeton à côté d'un panier : ce qu'il rapporte, et le visage de celui qui le possède
export function jeton() {
  const [c, g] = D.toile(256, 256), t = D.tex(c), o = new T.Mesh(new T.PlaneGeometry(.46, .46), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, color: '#d8d4e4' })); o.renderOrder = 7;
  return { o, dessiner(photo, coul, val, verrou) {
    g.clearRect(0, 0, 256, 256); g.fillStyle = '#17131f'; g.beginPath(); g.arc(128, 118, 104, 0, 7); g.fill(); if (photo?.naturalWidth) { g.save(); g.beginPath(); g.arc(128, 118, 100, 0, 7); g.clip(); g.fillStyle = '#4b4070'; g.fillRect(0, 0, 256, 256); const w = photo.naturalWidth, k = 210 / w; g.drawImage(photo, 23, 12, 210, photo.naturalHeight * k); g.restore(); }
    g.lineWidth = 15; g.strokeStyle = coul; g.beginPath(); g.arc(128, 118, 104, 0, 7); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (photo) { g.fillStyle = coul; g.beginPath(); g.roundRect(70, 176, 116, 66, 20); g.fill(); g.fillStyle = '#17131f'; g.font = '900 56px Rubik'; g.fillText(val, 128, 212); } else { g.fillStyle = '#fff'; g.font = '900 100px Rubik'; g.fillText(val, 128, 124); }
    if (verrou) { g.fillStyle = '#fff'; g.strokeStyle = '#17131f'; g.lineWidth = 9; g.beginPath(); g.arc(206, 44, 21, Math.PI, 0); g.lineTo(227, 62); g.moveTo(185, 44); g.lineTo(185, 62); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.stroke(); g.beginPath(); g.roundRect(172, 54, 68, 52, 9); g.fill(); g.strokeStyle = '#17131f'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(206, 72); g.lineTo(206, 88); g.stroke(); }
    t.needsUpdate = true; } };
}
export const TOUR = { r: [.3, .6, .9, 1.2, 1.5], y: [4.24, 3.62, 3, 2.38, 1.76] };
export function tour() {
  const mat = new T.Mesh(new T.CylinderGeometry(.075, .09, 4.5, 16), acier); mat.position.set(0, 2.25, -1.85); mat.castShadow = true; const g = new T.Group(); g.add(mat); scene.add(g);
  const l = TOUR.r.map((r, i) => {
    const p = new Panier(cercle(r), COULEURS[i], .44, i ? .97 : .8, Math.round(r * 16)); p.o.position.y = TOUR.y[i]; const L = 1.85 - r, b = new T.Mesh(new T.BoxGeometry(.07, .045, L), acier); b.position.set(0, -.01, -r - L / 2); p.o.add(b);
    p.pan = panneau(D.plaque(i, false), .44, .44); p.pan.position.set(r + .27, .02, .1); p.pan.castShadow = true; p.o.add(p.pan);
    p.pts = [V(0, 0, r), V(-r * .7, 0, r * .7), V(r * .7, 0, r * .7), p.pan.position.clone()]; p.i = i; return p; });
  l.fin = () => { scene.remove(g); l.forEach(p => p.retirer()); }; return l;
}
export function mobiles() {
  const g = new T.Group(); scene.add(g); const l = [1.95, 3.02, 4.09].map(y => { const rail = new T.Mesh(new T.CylinderGeometry(.045, .045, 9.6, 10), acier); rail.rotation.z = Math.PI / 2; rail.position.set(0, y + .3, -.62); rail.castShadow = true; g.add(rail); return { y }; });
  l.fin = () => { scene.remove(g); l.forEach(x => x.p && x.p.retirer()); }; return l;
}
export function mobile(i, y) {
  const p = new Panier(cercle(.33), '#ff6a2b', .42, .72, 6); p.i = i; p.o.position.y = y; p.pan = panneau(D.planche(i), .96, .72); p.pan.position.set(0, .4, -.5); p.pan.castShadow = true; const b = new T.Mesh(new T.BoxGeometry(.12, .05, .2), acier); b.position.set(0, 0, -.42); p.o.add(p.pan, b); p.pts = [V(0, 0, .3), V(0, .4, -.48), V(0, -.25, 0)]; return p;
}
// Manche 3 : la droite graduée et les paniers intervalles
export const PAS = .4, BOUT = 5.55, LIGNE = 1.92;
export function droite() {
  const g = new T.Group(), blanc = new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: .45 }); const add = (geo, x, y, z, m = blanc) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(new T.BoxGeometry(BOUT * 2 * PAS, .035, .05), 0, .86, 0); const f = add(new T.ConeGeometry(.06, .16, 12), BOUT * PAS + .05, .86, 0); f.rotation.z = -Math.PI / 2;
  for (const s of [-1, 1]) add(new T.CylinderGeometry(.035, .045, 1.9, 10), s * 2.2, -.11, -.08, acier);
  for (let n = -5; n <= 5; n++) { add(new T.BoxGeometry(.022, .15, .06), n * PAS, .86, 0); const e = new T.Mesh(new T.PlaneGeometry(.35, .2625), new T.MeshBasicMaterial({ map: D.nombreTex(String(n).replace('-', '−')), transparent: true, depthWrite: false })); e.position.set(n * PAS, .63, .06); g.add(e); }
  g.position.y = LIGNE - .86; scene.add(g); return { fin: () => scene.remove(g) };
}
export function couloir(iv, y, coul) {
  const a = Math.max(iv.a, -BOUT) * PAS, b = Math.min(iv.b, BOUT) * PAS, m = (a + b) / 2, L = b - a, R = .2, n = Math.max(3, Math.round(L / .11)), c = [];
  for (let i = 0; i <= n; i++) c.push([-L / 2 + L * i / n, R, 0, 1]); for (const z of [.1, 0, -.1]) c.push([L / 2, z, 1, 0]); for (let i = 0; i <= n; i++) c.push([L / 2 - L * i / n, -R, 0, -1]); for (const z of [-.1, 0, .1]) c.push([-L / 2, z, -1, 0]);
  const p = new Panier(c, coul, .36, 1, Math.round((L + .4) * 5)); p.o.position.set(m, y, 0); p.iv = iv; p.bornes = [];
  const cro = new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: .55 });
  // vrais crochets : les pattes vont vers l'intérieur si la borne est comprise, vers l'extérieur sinon
  for (const [v, x, f, s] of [[iv.a, a, iv.fa, 1], [iv.b, b, iv.fb, -1]]) { const k = new T.Group(); p.bornes.push(k); k.position.set(x - m, .02, R + .05); p.o.add(k);
    if (!isFinite(v)) { const fl = new T.Mesh(new T.ConeGeometry(.09, .2, 14), p.mat); fl.rotation.z = s * Math.PI / 2; k.add(fl); continue; }
    const bar = new T.Mesh(new T.BoxGeometry(.05, .5, .05), cro), sens = f ? s : -s; k.add(bar); for (const h of [-1, 1]) { const t = new T.Mesh(new T.BoxGeometry(.15, .05, .05), cro); t.position.set(sens * .06, h * .225, 0); k.add(t); } k.traverse(o => o.castShadow = true); }
  const t = D.etiquette(iv.texte, coul); p.pan = new T.Mesh(new T.PlaneGeometry(1.66, .389), new T.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .5, transparent: true, depthWrite: false })); p.pan.position.set(Math.max(-1.55, Math.min(1.55, m)) - m, .53, .42); p.pan.renderOrder = 6; p.o.add(p.pan);
  p.pts = [p.pan.position.clone(), V(0, -.1, R), V(-L / 2, -.1, R), V(L / 2, -.1, R), V(-L / 4, -.1, R), V(L / 4, -.1, R)]; return p;
}

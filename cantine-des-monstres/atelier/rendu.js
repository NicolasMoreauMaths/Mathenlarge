// Rendu des images du jeu (three.js, dans Chromium). Lancé par images.mjs.
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const MONSTRES = '/dl/cute/Cute Animated Monsters - Aug 2020/';
const CUISINE = '/dl/food/Models/GLB format/';
const DONJON = '/dl/dun/Models/GLB format/';
const tex = new THREE.TextureLoader();
const fbx = new FBXLoader(), glb = new GLTFLoader();

let R = null;
function moteur(l, h) {
  if (!R) {
    R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
  }
  R.setPixelRatio(1); R.setSize(l, h, false); R.setClearColor(0, 0);
  return R;
}
function lumieres(sc, { force = 1 } = {}) {
  sc.add(new THREE.HemisphereLight(0xe2d8ff, 0x8a5a40, 2.6 * force));
  const c = new THREE.DirectionalLight(0xffe6c4, 3.6 * force); c.position.set(-3, 5, 6); sc.add(c);
  const r = new THREE.DirectionalLight(0x8f6bff, 2.6 * force); r.position.set(4, 4, -5); sc.add(r);
  const g = new THREE.DirectionalLight(0xff8a3c, 1.1 * force); g.position.set(5, 0.5, 3); sc.add(g);
  return c;
}
async function monstre(nom) {
  const o = await fbx.loadAsync(MONSTRES + 'FBX/' + nom + '.fbx');
  const t = await tex.loadAsync(MONSTRES + 'Textures/' + nom + '_Texture.png');
  t.colorSpace = THREE.SRGBColorSpace;
  o.traverse(m => {
    if (m.isMesh) { m.material = new THREE.MeshStandardMaterial({ map: t, roughness: .75 }); m.frustumCulled = false; }
  });
  const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3());
  return { o, b, s };
}
async function plat(nom) { const g = await glb.loadAsync(CUISINE + nom + '.glb'); return g.scene; }
const charger = async url => (await glb.loadAsync(url)).scene;
async function mur(nom) { const g = await glb.loadAsync(DONJON + nom + '.glb'); return g.scene; }

// La toque du chef
function toque() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xf6f0e4, roughness: .9 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.5, .46, .42, 28), m); b.position.y = .2; g.add(b);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, s = new THREE.Mesh(new THREE.SphereGeometry(.27, 18, 14), m);
    s.position.set(Math.cos(a) * .36, .56 + (i % 2) * .04, Math.sin(a) * .36); s.scale.y = 1.1; g.add(s);
  }
  const h = new THREE.Mesh(new THREE.SphereGeometry(.42, 20, 16), m); h.position.y = .66; g.add(h);
  return g;
}

window.planche = async function (nom, { anims, taille = 220, chef = false }) {
  const { o, b, s } = await monstre(nom), sc = new THREE.Scene(); lumieres(sc);
  const ech = (nom === 'Tree' ? 1.12 : 1) / s.y; o.scale.multiplyScalar(ech);
  const g = new THREE.Group(); g.add(o); sc.add(g);
  const b2 = new THREE.Box3().setFromObject(o); o.position.y -= b2.min.y;
  if (chef) {
    const t = toque(); t.scale.setScalar(.62); let os = null;
    o.traverse(n => { if (n.isBone && /head/i.test(n.name) && !os) os = n; });
    t.position.set(0, .93, 0); g.add(t); window.__toque = t;
  }
  const cam = new THREE.PerspectiveCamera(20, 1, .1, 50);
  const haut = chef ? .72 : .5; cam.position.set(0, haut + .3, chef ? 4.35 : (nom === 'Tree' ? 3.9 : 3.75)); cam.lookAt(0, haut, 0);
  const mx = new THREE.AnimationMixer(o), im = [];
  const cv = moteur(taille * 2, taille * 2);
  for (const [a, n] of anims) {
    const clip = o.animations.find(c => c.name.replace(/^.*\|/, '') === a);
    if (!clip) throw new Error(nom + ' sans ' + a);
    mx.stopAllAction(); const ac = mx.clipAction(clip); ac.reset().play();
    for (let i = 0; i < n; i++) {
      mx.setTime(clip.duration * i / n); cv.render(sc, cam);
      im.push(cv.domElement.toDataURL('image/png'));
    }
  }
  return im;
};
window.THREE = THREE; window.tex = tex;
Object.assign(window, { charger, moteur, lumieres, monstre, plat, mur, toque, RoundedBoxGeometry });
window.pret = true;

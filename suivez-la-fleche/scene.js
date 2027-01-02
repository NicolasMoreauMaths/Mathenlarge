/* scene.js — Suivez la flèche ! : le terrain en 3D (three.js), les animaux et leurs animations.
   Modèles : Cube Pets, Platformer Kit et Holiday Kit de Kenney (CC0). Voir licences.txt. */
import * as T from 'three';
import { GLTFLoader } from '../guide-robot/lib/GLTFLoader.js';
import { lire, cle, DIRS } from './moteur.js';

const ICI = new URL('.', import.meta.url).href;
export const TEINTES = { chick: '#ffc928', pig: '#ff8fc4', elephant: '#7fa4ff', caterpillar: '#3fc46a', parrot: '#ff5436', tiger: '#ff8a1f' };
const CAP = [Math.PI, Math.PI / 2, 0, -Math.PI / 2]; // l'avant des animaux regarde vers le bas de l'écran
const AMBIANCES = {
  herbe: { bloc: 'block-grass-low', teinte: 0xffffff, mer: 0x35b4d8, ciel: 0xc4ecf7, arbres: ['tree', 'tree-pine', 'tree-pine-small'], bas: ['flowers', 'mushrooms', 'flowers-tall', 'grass'], toit: 0xff6f4e },
  riviere: { bloc: 'block-grass-low', teinte: 0xf3ff9c, mer: 0x2f8fe0, ciel: 0xcfe6fb, arbres: ['tree-pine', 'tree-pine-small', 'tree-pine'], bas: ['rocks', 'plant', 'flowers', 'crate'], toit: 0x8f6bff },
  sable: { bloc: 'block-snow-low', teinte: 0xffdf9e, mer: 0x21c2c0, ciel: 0xd6f6ef, arbres: ['tree', 'tree-pine-small', 'tree'], bas: ['plant', 'barrel', 'crate', 'flowers'], toit: 0x2f9be0 },
  neige: { bloc: 'block-snow-low', teinte: 0xffffff, mer: 0x4a8fd6, ciel: 0xdcebfa, arbres: ['tree-snow', 'tree-pine-snow', 'tree-pine-snow-small'], bas: ['rocks', 'stones', 'snowman-hat'], toit: 0xe8485c },
  nuit: { bloc: 'block-snow-low', teinte: 0x9d8fe8, mer: 0x27306f, ciel: 0x1b1f4f, arbres: ['tree-pine', 'tree', 'tree-pine-small'], bas: ['mushrooms', 'mushrooms', 'rocks'], toit: 0xffb52e, nuit: true },
};
const doux = t => t * t * (3 - 2 * t), borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hasard = txt => { let h = 9; for (const x of String(txt)) h = Math.imul(h ^ x.charCodeAt(0), 387420489); return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; }; };

export async function creerScene() {
  const rendu = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap; rendu.toneMapping = T.NeutralToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 200);
  const ciel = new T.HemisphereLight(0xffffff, 0x8fa5a0, 1.5), soleil = new T.DirectionalLight(0xfff0d2, 2.3);
  soleil.castShadow = true; soleil.shadow.mapSize.set(1536, 1536); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .03; scene.add(ciel, soleil, soleil.target);

  const charger = u => new GLTFLoader().loadAsync(ICI + 'modeles/' + u);
  const [dec, ani] = await Promise.all([charger('decor.glb'), charger('animaux.glb')]), pieces = {}, especes = {};
  dec.scenes.forEach(s => { s.updateMatrixWorld(true); pieces[s.name] = s; }); ani.scenes.forEach(s => { s.updateMatrixWorld(true); especes[s.name] = s; });

  /* ── le lac ── */
  const temps = { value: 0 }, eau = new T.Mesh(new T.PlaneGeometry(90, 90, 90, 90).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ roughness: .3, flatShading: true }));
  eau.material.onBeforeCompile = s => { s.uniforms.uT = temps; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y += .04*sin(position.x*1.7+uT)+.04*sin(position.z*2.1-uT*.8+position.x);'); };
  eau.position.y = -.36; eau.receiveShadow = true; scene.add(eau);

  const teinter = (g, couleur) => g.traverse(x => { if (x.isMesh) { x.material = x.material.clone(); x.material.color.set(couleur); } });
  const ombrer = g => { g.traverse(x => { if (x.isMesh) x.castShadow = x.receiveShadow = true; }); return g; };
  const piece = (nom, { couleur, e = 1 } = {}) => { const g = new T.Group(), p = pieces[nom].clone(true); if (couleur != null) teinter(p, couleur); g.add(p); p.scale.multiplyScalar(e); return ombrer(g); };

  /* ── portraits : chaque animal photographié une fois, pour les étiquettes et les menus ── */
  const portraits = {};
  {
    const s = new T.Scene(), c = new T.PerspectiveCamera(22, 1, .1, 50); s.add(new T.HemisphereLight(0xffffff, 0xb9b0c8, 2.2)); const d = new T.DirectionalLight(0xffffff, 1.8); d.position.set(2, 4, 5); s.add(d);
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(144, 144); r.toneMapping = T.NeutralToneMapping;
    for (const n in especes) { const g = especes[n].clone(true); s.add(g); c.position.set(0, 2.1, 6.6); c.lookAt(0, .86, 0); r.render(s, c); portraits[n] = r.domElement.toDataURL(); s.remove(g); }
    r.dispose(); r.forceContextLoss();
  }

  /* ── panneaux : une dalle dorée et une flèche en relief ── */
  const forme = new T.Shape(); [[0, .36], [.33, .03], [.13, .03], [.13, -.32], [-.13, -.32], [-.13, .03], [-.33, .03]].forEach(([x, y], i) => i ? forme.lineTo(x, y) : forme.moveTo(x, y));
  const geoFleche = new T.ExtrudeGeometry(forme, { depth: .07, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 2 }).rotateX(-Math.PI / 2).rotateY(Math.PI); // pointe vers +z
  const matFleche = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }), matSombre = new T.MeshStandardMaterial({ color: 0x33254f, roughness: .6 }), matPale = new T.MeshStandardMaterial({ color: 0x8f93ea, roughness: .7 });
  const charg = new T.TextureLoader(), texPortrait = {}; for (const n in portraits) { texPortrait[n] = charg.load(portraits[n]); texPortrait[n].colorSpace = T.SRGBColorSpace; }
  function panneau(p) {
    const g = new T.Group();
    if (p.t === 'bouton') { g.add(piece('button-round', { e: 1.3 })); return g; }
    if (p.t === 'saut') { const s = piece('spring', { e: 1.05 }); g.add(s); g.userData.saut = s; return g; }
    const dalle = pieces[p.t === 'bascule' ? 'block-moving-blue' : 'block-moving'].clone(true); if (p.t === 'couleur') dalle.traverse(x => { if (x.isMesh) { x.material = x.material.clone(); x.material.map = null; x.material.color.set(TEINTES[p.e]); } }); // exactement la couleur de la maison
    dalle.scale.set(.86, p.t === 'bascule' ? .2 : .33, .86); g.add(ombrer(dalle));
    const tour = new T.Group(), f = new T.Mesh(geoFleche, p.t === 'fleche' ? matSombre : matFleche); f.castShadow = true; f.scale.setScalar(.92); tour.add(f); tour.position.y = .1; tour.rotation.y = CAP[p.d]; g.add(tour); g.userData.tour = tour;
    if (p.t === 'bascule') { f.scale.set(.8, 1, .62); f.position.z = .16; const q = new T.Mesh(geoFleche, matPale); q.scale.set(.5, .6, .42); q.rotation.y = Math.PI; q.position.z = -.23; tour.add(q); }
    if (p.t === 'couleur') { const q = new T.Sprite(new T.SpriteMaterial({ map: texPortrait[p.e], depthTest: false, toneMapped: false })); q.scale.setScalar(.52); q.position.set(.3, .36, -.26); q.renderOrder = 5; g.add(q); }
    return g;
  }
  /* image d'un panneau pour la réserve */
  const vignettes = {};
  function vignette(p) {
    const k = p.t + (p.e || ''); if (vignettes[k]) return vignettes[k];
    const s = new T.Scene(), c = new T.PerspectiveCamera(20, 1, .1, 50), r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); s.add(new T.HemisphereLight(0xffffff, 0xb9b0c8, 2)); const d = new T.DirectionalLight(0xffffff, 2); d.position.set(2, 5, 3); s.add(d);
    r.setSize(160, 160); r.toneMapping = T.NeutralToneMapping; s.add(panneau({ d: 1, ...p })); c.position.set(0, 3, 2.1); c.lookAt(0, .08, 0); r.render(s, c); vignettes[k] = r.domElement.toDataURL(); r.dispose(); r.forceContextLoss(); return vignettes[k];
  }

  /* ── la cabane, montée avec les murs et le toit du Holiday Kit ── */
  function cabane(couleur) {
    const g = new T.Group(), mur = (nom, tour, y = 0) => { const p = pieces[nom].clone(true), q = new T.Group(); q.add(p); q.rotation.y = tour; q.position.y = y; g.add(q); };
    mur('cabin-wall', Math.PI); mur('cabin-window-a', Math.PI / 2); mur('cabin-window-a', -Math.PI / 2);
    const toit = pieces['cabin-roof-snow-point'].clone(true); teinter(toit, couleur); toit.position.y = 1; g.add(toit); g.userData.toit = toit;
    const noir = new T.Mesh(new T.BoxGeometry(.72, .78, .05), new T.MeshBasicMaterial({ color: 0x2a1626 })); noir.position.set(0, .39, .36); g.add(noir);
    // façade percée : deux montants et un linteau
    [[-.43, .5, .14, 1], [.43, .5, .14, 1], [0, .89, 1, .22]].forEach(([x, y, l, h]) => { const q = new T.Mesh(new T.BoxGeometry(l, h, .14), boisMat()); q.position.set(x, y, .44); g.add(q); });
    ombrer(g); noir.castShadow = false; g.scale.set(.66, .58, .66); const b = new T.Group(); b.add(g); b.userData = { corps: g, toit }; return b;
  }
  let bois = null; const boisMat = () => bois ??= new T.MeshStandardMaterial({ color: 0xb5603c, roughness: .8 });

  /* ── terrain ── */
  const sorties = []; let terrain = new T.Group(), m = null, A = AMBIANCES.herbe, maisons = {}, etoiles = {}, boutons = {}, barrieres = {}, poses = {}, betes = new Map(), fete = null, marge = { haut: 0, bas: 0 }; scene.add(terrain);
  const marques = new T.Group(); scene.add(marques);
  const mettre = (o, r, c, y = 0) => { o.position.set(c, y, r); terrain.add(o); return o; };
  function serie(nom, places, couleur) {
    if (!places.length) return;
    pieces[nom].traverse(x => {
      if (!x.isMesh) return; const mat = x.material.clone(), i = new T.InstancedMesh(x.geometry, mat, places.length), a = new T.Matrix4(), base = new T.Color(couleur);
      places.forEach(([r, c, y, uni], k) => { i.setMatrixAt(k, a.makeTranslation(c, y, r).multiply(x.matrixWorld)); i.setColorAt(k, base.clone().multiplyScalar(!uni && (r + c) % 2 ? .9 : 1)); }); // damier léger : on compte les cases
      i.castShadow = i.receiveShadow = true; i.frustumCulled = false; terrain.add(i);
    });
  }
  function monter(niv, sol, graine = 'x') {
    vider(); m = lire(niv); A = AMBIANCES[sol]; const h = hasard(graine), S = [], un = t => t[Math.floor(h() * t.length)];
    eau.material.color.set(A.mer); scene.background = new T.Color(A.ciel); scene.fog = new T.Fog(A.ciel, 24, 52);
    ciel.intensity = A.nuit ? 1.05 : 1.5; ciel.color.set(A.nuit ? 0xb9b4ff : 0xffffff); soleil.intensity = A.nuit ? 1.5 : 2.3; soleil.color.set(A.nuit ? 0xd3d8ff : 0xfff0d2);
    for (const k in m.sol) { const [r, c] = k.split(',').map(Number); S.push([r, c, -.5]); }
    for (const k in m.obstacles) { const [r, c] = k.split(',').map(Number), o = piece(m.obstacles[k] === 'R' ? 'rocks' : un(A.arbres), { e: m.obstacles[k] === 'R' ? 1.3 : .56 + h() * .08 }); o.rotation.y = h() * 6; mettre(o, r, c); }
    m.tuyaux.forEach((t, i) => { const o = piece('pipe', { e: .92, couleur: 0xffffff }); if (i) o.traverse(x => { if (x.isMesh) { x.material.map = null; x.material.color.set(0xff8a3c); } }); mettre(o, t.r, t.c);
      const f = new T.Mesh(geoFleche, sol === 'neige' ? matSombre : matFleche); f.scale.set(.62, .5, .5); f.rotation.y = CAP[t.d]; f.position.set(t.c + DIRS[t.d][1] * .56, .2, t.r + DIRS[t.d][0] * .56); f.castShadow = true; f.userData.sortie = [f.position.x, f.position.z, t.d]; terrain.add(f); sorties.push(f); });
    for (const k in m.maisons) { const o = m.maisons[k], g = cabane(o.e ? TEINTES[o.e] : A.toit); maisons[k] = mettre(g, o.r, o.c); if (o.e) portraitMaison(g, o.e); }
    for (const k in m.etoiles) { const o = piece('star', { e: 1.5 }); o.traverse(x => { if (x.isMesh) { x.material = x.material.clone(); x.material.emissive?.set(0xffa800); x.material.emissiveIntensity = .45; } }); etoiles[k] = mettre(o, m.etoiles[k].r, m.etoiles[k].c, .12); } // elle brille, même la nuit
    for (const k in m.boutons) boutons[k] = mettre(piece('button-round', { e: 1.2 }), m.boutons[k].r, m.boutons[k].c);
    for (const k in m.barrieres) { const g = new T.Group(); for (let i = 0; i < 4; i++) { const f = piece('fence-straight', { e: .9 }); f.rotation.y = i * Math.PI / 2; f.position.set(Math.sin(i * Math.PI / 2) * .4, 0, Math.cos(i * Math.PI / 2) * .4); g.add(f); } barrieres[k] = mettre(g, m.barrieres[k].r, m.barrieres[k].c); }
    for (const k in m.fixes) poserPanneau(k, m.fixes[k], true);
    decorer(h, un, S); serie(A.bloc, S, A.teinte); cadrer(); return m;
  }
  function portraitMaison(g, e) { const q = new T.Sprite(new T.SpriteMaterial({ map: texPortrait[e], depthTest: false, toneMapped: false })); q.scale.setScalar(.74); q.position.set(0, .95, .36); q.renderOrder = 6; g.add(q); }
  function decorer(h, un, S) { // des îlots tout autour
    const L = [];
    const place = (r, c, grand) => {
      if (L.some(([a, b]) => Math.hypot(a - r, b - c) < 2.4)) return; L.push([r, c]); const y = -.1 - h() * .08; for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) S.push([r + i, c + j, y - .5, true]);
      if (grand) { const o = piece(un(A.arbres), { e: .9 + h() * .3 }); o.rotation.y = h() * 6; mettre(o, r + .2, c + h(), y); }
      for (let i = 0; i < 2; i++) { const o = piece(un(A.bas)), g = h() < .5; if (o.children[0].scale && A.bas.includes('snowman-hat')) o.scale.setScalar(.7); o.rotation.y = (h() - .5) * 1.5; mettre(o, r + .8 + h() * .3, c + (g ? .1 : .9), y); }
    };
    for (let i = 0; i < 8; i++) place(-4 - h() * 3, -5 + h() * (m.w + 8), true);
    for (let i = 0; i < 8; i++) { place(-1 + h() * (m.h + 1), -4.2 - h() * 4, true); place(-1 + h() * (m.h + 1), m.w + 2 + h() * 4, true); }
    for (let i = 0; i < 4; i++) place(m.h + 2 + h() * 2, -4 + h() * (m.w + 6), false);
  }
  function vider() {
    terrain.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); scene.remove(terrain); terrain = new T.Group(); scene.add(terrain);
    marques.clear(); sorties.length = 0; maisons = {}; etoiles = {}; boutons = {}; barrieres = {}; poses = {}; betes.clear(); fete = null; grains.forEach(g => scene.remove(g.o)); grains.length = 0;
  }

  /* ── panneaux posés ── */
  function poserPanneau(k, p, fixe) {
    oterPanneau(k); if (!p) return; const [r, c] = k.split(',').map(Number), g = panneau(p); mettre(g, r, c); poses[k] = { g, p: { ...p }, fixe, ne: 0, cap: CAP[p.d] };
    if (fixe && p.t !== 'saut') [[-.37, -.37], [.37, -.37], [-.37, .37], [.37, .37]].forEach(([x, z]) => { const v = new T.Mesh(geoVis, matVis); v.position.set(x, .1, z); g.add(v); }); // vissé : on ne peut pas le bouger
  }
  const geoVis = new T.CylinderGeometry(.045, .045, .03, 8), matVis = new T.MeshStandardMaterial({ color: 0x6d7390, roughness: .4 });
  function oterPanneau(k) { if (poses[k]) { terrain.remove(poses[k].g); delete poses[k]; } }
  function tournerPanneau(k, d) { const x = poses[k]; if (x && x.g.userData.tour) { x.p.d = d; x.vers = CAP[d]; } }

  /* ── animaux ── */
  function animal(e) {
    const g = new T.Group(), corps = new T.Group(), a = especes[e].clone(true); corps.add(a); g.add(corps); ombrer(a); g.scale.setScalar(.4);
    const pattes = [], ailes = []; let queue = null; a.traverse(o => { if (/^leg/.test(o.name)) pattes.push(o); if (/^wing/.test(o.name)) ailes.push(o); if (o.name === 'tail') queue = o; });
    g.userData = { corps, pattes, ailes, queue }; return g;
  }
  const ecart = d => [DIRS[(d + 1) % 4][0] * .1, DIRS[(d + 1) % 4][1] * .1]; // chacun tient sa droite : on se croise sans se traverser
  function bete(b) {
    let x = betes.get(b.id); if (x) return x; const g = animal(b.e), [dz, dx] = ecart(b.d); terrain.add(g);
    x = { g, e: b.e, r: b.r, c: b.c, dz, dx, cap: CAP[b.d], de: null, k: 'repos', y: 0, phase: b.id * 1.7 }; g.position.set(b.c + dx, 0, b.r + dz); g.rotation.y = x.cap; g.visible = false; betes.set(b.id, x); return x;
  }
  /* les faits d'un battement deviennent des mouvements */
  function etape(faits) {
    const debut = performance.now();
    for (const f of faits) {
      if (f.k === 'bascule') { const x = poses[f.case]; if (x) { x.plus = f.d; } continue; }
      if (f.k === 'bouton') { boutons[f.case].userData.enfonce = 1; for (const k in barrieres) if (f.n >= m.barrieres[k].n) barrieres[k].userData.ouvre = true; continue; }
      if (f.k === 'etoile') { const o = etoiles[f.case]; if (o) { o.userData.prise = debut; } continue; }
      const x = bete(f.b), g = x.g; if (!g.visible) { g.visible = true; x.sort = true; }
      if (f.k === 'tourne') continue;
      const [dz, dx] = ecart(f.b.d); let t = CAP[f.b.d]; while (t - x.cap > Math.PI) t -= 2 * Math.PI; while (t - x.cap < -Math.PI) t += 2 * Math.PI;
      if (f.k === 'avance' || f.k === 'saute') { x.de = { x: g.position.x, z: g.position.z, cap: x.cap, y: g.position.y }; x.a = { x: f.a[1] + dx, z: f.a[0] + dz, cap: t }; x.k = x.sort ? 'sort' : f.k; x.sort = false; if (f.k === 'saute') { const p = poses[f.de.join()]; if (p) p.ressort = debut; } }
      if (f.k === 'cogne') { const av = f.b.d, o = (av + 2) % 4; x.de = { x: g.position.x, z: g.position.z, cap: x.cap, y: 0 }; x.mur = { x: DIRS[o][1] * .2, z: DIRS[o][0] * .2 }; x.a = { x: f.b.c + dx, z: f.b.r + dz, cap: t }; x.k = 'cogne'; }
      if (f.k === 'plouf') x.plouf = true; if (f.k === 'rentre') { x.rentre = f.case; x.a.x = f.b.c; x.a.z = f.b.r; }
    }
  }
  /* p : avancement du battement en cours, de 0 à 1 */
  let phase = 1; const avancer = p => { phase = p; };
  function finEtape() { // fige les positions d'arrivée
    for (const x of betes.values()) {
      if (!x.a) continue; x.cap = x.a.cap; x.g.position.set(x.a.x, 0, x.a.z); x.g.rotation.set(0, x.cap, 0); x.a = null; x.k = 'marche';
      if (x.plouf) { x.plouf = false; x.k = 'eau'; x.t0 = performance.now(); eclabousser(x.g.position.x, x.g.position.z); dire('plouf'); }
      if (x.rentre) { const o = maisons[x.rentre]; x.rentre = null; x.k = 'dedans'; x.g.visible = false; if (o) { o.userData.bond = performance.now(); etincelles(o.position.x, 1.2, o.position.z, 6); } dire('rentre'); }
    }
    for (const k in poses) { const x = poses[k]; if (x.plus != null) { tournerPanneau(k, x.plus); x.plus = null; } }
  }
  let dire = () => {};

  /* ── petites particules ── */
  const grains = [], geoGrain = new T.BoxGeometry(.1, .1, .1), geoRond = new T.TorusGeometry(.3, .03, 6, 24).rotateX(Math.PI / 2);
  const grain = (x, y, z, couleur, v, vie = .9, e = 1) => { if (grains.length > 220) return; const o = new T.Mesh(geoGrain, new T.MeshBasicMaterial({ color: couleur, transparent: true, toneMapped: false })); o.position.set(x, y, z); o.scale.setScalar(e); scene.add(o); grains.push({ o, v, vie, t: 0, g: 7 }); };
  const alea = n => (Math.random() - .5) * n;
  function eclabousser(x, z) { for (let i = 0; i < 12; i++) grain(x + alea(.3), -.2, z + alea(.3), i % 3 ? 0xe8fbff : 0x8fdcf2, [alea(2.4), 2.2 + Math.random() * 1.8, alea(2.4)], .8); const o = new T.Mesh(geoRond, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true })); o.position.set(x, -.28, z); scene.add(o); grains.push({ o, v: [0, 0, 0], vie: 1.1, t: 0, g: 0, rond: true }); }
  function etincelles(x, y, z, n) { for (let i = 0; i < n; i++) grain(x, y, z, [0xffd23e, 0xff7eb6, 0xffffff][i % 3], [alea(2.6), 2 + Math.random() * 1.6, alea(2.6)], .8, .8); }
  function confettis() { for (let i = 0; i < 80; i++) grain((m.w - 1) / 2 + alea(m.w), 3 + Math.random() * 2.5, (m.h - 1) / 2 + alea(m.h), [0xffd23e, 0xff5f7a, 0x4fc3ff, 0x63d471, 0xb78bff][i % 5], [alea(2), 1 + Math.random() * 2, alea(2)], 2.2, 1.1); }

  /* ── fête : toute la bande jaillit de la cheminée ── */
  function feter() { const L = [...betes.values()].filter(x => x.k === 'dedans'); fete = { t: performance.now(), L }; L.forEach((x, i) => { const ks = Object.keys(maisons); let k = ks[0], d = 9; ks.forEach(q => { const e = Math.hypot(maisons[q].position.x - x.g.position.x, maisons[q].position.z - x.g.position.z); if (e < d) { d = e; k = q; } }); x.fete = { k, i, ax: alea(1.5), az: .3 + Math.random() * .6 }; }); confettis(); }

  /* ── repères : case survolée, case de la chute ── */
  const cadre = new T.Mesh(new T.RingGeometry(.52, .66, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthWrite: false, toneMapped: false })); cadre.visible = false; cadre.renderOrder = 3; scene.add(cadre);
  function survoler(k, bon = true) { cadre.visible = !!k; if (!k) return; const [r, c] = k.split(',').map(Number); cadre.position.set(c, .03, r); cadre.material.color.set(bon ? 0xffffff : 0xff4d4d); }
  const choix = new T.Group(); [[.56, .76, 0x2c2350], [.6, .71, 0xffffff]].forEach(([a, b, couleur], i) => { const q = new T.Mesh(new T.RingGeometry(a, b, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: couleur, toneMapped: false, depthTest: false, transparent: true })); q.renderOrder = 3 + i; choix.add(q); }); choix.visible = false; scene.add(choix);
  function choisir(k) { choix.visible = !!k; if (k) { const [r, c] = k.split(',').map(Number); choix.position.set(c, .12, r); } } // le panneau que la corbeille enlèvera
  function marquer(r, c, couleur = 0xff3b3b) { const q = new T.Mesh(new T.RingGeometry(.2, .36, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: couleur, transparent: true, toneMapped: false, depthTest: false })); q.position.set(c, .05, r); q.renderOrder = 4; marques.add(q); }

  /* l'animal dont parle la question, posté sur son tuyau */
  function poster(b) { const x = bete(b); x.g.visible = true; x.g.position.y = .42; x.k = 'poste'; }

  function deplacerMaison(de, vers) { const o = maisons[de]; if (!o) return; delete maisons[de]; maisons[vers] = o; const [r, c] = vers.split(',').map(Number); o.userData.vol = { t: performance.now(), x: o.position.x, z: o.position.z, r, c }; etincelles(o.position.x, .2, o.position.z, 8); }

  /* ── cadrage : tout le terrain entre la consigne et la réserve ── */
  let L = 1, H = 1, calme = false;
  function cadrer() {
    if (!m) return; const a = (L < H ? 65 : 58) * Math.PI / 180, dir = new T.Vector3(0, Math.sin(a), Math.cos(a)), vise = new T.Vector3((m.w - 1) / 2, 0, (m.h - 1) / 2), e = new T.PerspectiveCamera(cam.fov, L / H, .1, 300);
    const coins = [[-.6, -.6, 1.1], [m.w - .4, -.6, 1.1], [-.6, m.h - .4, 0], [m.w - .4, m.h - .4, 0]].map(([x, z, y]) => new T.Vector3(x, y, z)), utile = (H - marge.haut - marge.bas) / H, cote = [marge.gauche || 0, marge.droite || 0], large = (L - cote[0] - cote[1]) / L; let d = 5, y0, y1;
    for (; d < 90; d += .25) { e.position.copy(vise).addScaledVector(dir, d); e.lookAt(vise); e.updateMatrixWorld(); const p = coins.map(q => q.clone().project(e)); y0 = Math.min(...p.map(q => q.y)); y1 = Math.max(...p.map(q => q.y)); if (Math.max(...p.map(q => Math.abs(q.x))) < .96 * large && (y1 - y0) / 2 < utile * .98) break; }
    if (scene.fog) { scene.fog.near = d + 7; scene.fog.far = d + 36; }
    cam.aspect = L / H; cam.position.copy(e.position); cam.lookAt(vise); const milieu = (y0 + y1) / 2 * H / 2, veut = (marge.bas - marge.haut) / 2; cam.setViewOffset(L, H, (cote[1] - cote[0]) / 2, veut - milieu, L, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    soleil.position.copy(vise).add(new T.Vector3(-4, 9, 3.5)); soleil.target.position.copy(vise); const o = soleil.shadow.camera; o.left = o.bottom = -9; o.right = o.top = 9; o.far = 30; o.updateProjectionMatrix();
  }
  function taille(l, h, mg) { L = Math.max(1, l); H = Math.max(1, h); if (mg) marge = mg; rendu.setSize(L, H); cadrer(); }
  const rayon = new T.Raycaster(), plan = new T.Plane(new T.Vector3(0, 1, 0), 0), pt = new T.Vector3(), ecran = (x, y) => { const b = rendu.domElement.getBoundingClientRect(); return new T.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2); };
  function caseSous(x, y) { rayon.setFromCamera(ecran(x, y), cam); if (!rayon.ray.intersectPlane(plan, pt)) return null; return cle(Math.round(pt.z), Math.round(pt.x)); }
  function maisonSous(x, y) { rayon.setFromCamera(ecran(x, y), cam); let k0 = null, d = 99; for (const k in maisons) { const i = rayon.intersectObject(maisons[k], true)[0]; if (i && i.distance < d) { d = i.distance; k0 = k; } } if (k0) return k0; const k = caseSous(x, y); return maisons[k] ? k : null; }
  function beteSous(x, y) { rayon.setFromCamera(ecran(x, y), cam); for (const q of betes.values()) if (q.g.visible && rayon.intersectObject(q.g, true).length) { if (!q.calin) q.calin = performance.now(); return q.e; } return null; }
  function versEcran(r, c, y = 0) { const p = new T.Vector3(c, y, r).project(cam); return [(p.x + 1) / 2 * L, (1 - p.y) / 2 * H]; }

  /* ── boucle d'affichage ── */
  let avant = performance.now(), chaque = null, actif = true;
  function image(t) {
    requestAnimationFrame(image); if (!actif || document.hidden) { avant = t; return; }
    const dt = Math.min(.05, (t - avant) / 1000); avant = t; temps.value += dt * 1.5; chaque && chaque(dt); const s = t / 1000, p = phase;
    for (const x of betes.values()) {
      const g = x.g, u = g.userData; let bouge = false;
      if (x.a) {
        const q = doux(p), v = borne(p / .45); g.rotation.y = x.de.cap + (x.a.cap - x.de.cap) * doux(v);
        if (x.k === 'cogne') { const z = p < .35 ? Math.sin(p / .35 * Math.PI / 2) : borne(1 - (p - .35) / .5); g.position.set(x.de.x + (x.a.x - x.de.x) * p + x.mur.x * z, Math.sin(borne((p - .3) / .7) * Math.PI) * .28, x.de.z + (x.a.z - x.de.z) * p + x.mur.z * z); g.rotation.y = x.de.cap + (x.a.cap - x.de.cap) * doux(borne((p - .35) / .5)); u.corps.scale.set(1 + .25 * (p < .5 ? z : 0), 1, 1 - .3 * (p < .5 ? z : 0)); }
        else { const haut = x.k === 'saute' ? 1.5 : x.k === 'sort' ? .75 : .1; g.position.set(x.de.x + (x.a.x - x.de.x) * (x.k === 'avance' ? p : q), Math.sin(p * Math.PI) * haut + (x.k === 'sort' ? .2 * (1 - p) : 0), x.de.z + (x.a.z - x.de.z) * (x.k === 'avance' ? p : q)); if (x.k === 'saute') g.rotation.x = -Math.sin(p * Math.PI) * .35; if (x.k === 'sort') g.scale.setScalar(.4 * borne(.3 + p * 1.6)); if (x.plouf) g.position.y -= q * .4; if (x.rentre) g.scale.setScalar(.4 * (1 - .35 * q)); u.corps.scale.setScalar(1); }
        bouge = true;
      } else if (x.k === 'eau') { const z = (t - x.t0) / 1000; g.position.y = -.5 + .28 * borne(z * 2) + Math.sin(s * 2.4 + x.phase) * .05; g.rotation.set(Math.sin(s * 1.7 + x.phase) * .16 - .15, x.cap + Math.sin(s * .7 + x.phase) * .9, Math.cos(s * 2 + x.phase) * .16); bouge = true; }
      else if (x.k === 'poste') { g.position.y = .4 + Math.abs(Math.sin(s * 3.4)) * .16; }
      if (x.fete && fete) { const o = maisons[x.fete.k], z = s - fete.t / 1000 - x.fete.i * .16, d = 1.25; g.visible = z > 0; if (z > 0) { const q = (z % d) / d; g.scale.setScalar(.4); g.position.set(o.position.x + x.fete.ax * Math.sin(q * Math.PI) * .9, 1 + Math.sin(q * Math.PI) * 1.3, o.position.z + x.fete.az * Math.sin(q * Math.PI)); g.rotation.set(0, z * 5 + x.phase, 0); } }
      if (x.calin) { const z = (t - x.calin) / 500; if (z > 1) { x.calin = 0; u.corps.position.y = 0; u.corps.rotation.y = 0; } else { u.corps.position.y = Math.sin(z * Math.PI) * 1.2; u.corps.rotation.y = z * Math.PI * 2; } }
      const w = bouge ? Math.sin(s * 17 + x.phase) : 0; u.pattes.forEach((o, i) => { o.rotation.x = w * .7 * (i % 2 ? 1 : -1); }); u.ailes.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * Math.abs(Math.sin(s * (bouge ? 16 : 3) + x.phase)) * (bouge ? .5 : .12); }); u.corps.rotation.z = w * .07; if (u.queue) u.queue.rotation.z = Math.sin(s * 5 + x.phase) * .25;
    }
    for (const k in poses) { const x = poses[k], g = x.g; x.ne = Math.min(1, x.ne + dt * 5); const e = x.ne < 1 ? 1 + Math.sin(x.ne * Math.PI) * .25 : 1; g.scale.setScalar(Math.max(.01, doux(x.ne) * e)); if (x.vers != null) { let d = x.vers - g.userData.tour.rotation.y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; g.userData.tour.rotation.y += d * Math.min(1, dt * 16); } if (g.userData.saut) { const z = x.ressort ? borne((t - x.ressort) / 350) : 1; g.userData.saut.scale.y = 1 + Math.sin(z * Math.PI * 2) * .55 * (1 - z); } }
    for (const k in etoiles) { const o = etoiles[k], z = o.userData.prise ? (t - o.userData.prise) / 700 : 0; o.rotation.y = s * 1.6 + z * 9; o.position.y = .14 + Math.sin(s * 2.4) * .05 + z * 1.6; o.scale.setScalar(Math.max(.001, 1 - z * z)); o.visible = z < 1; if (z > 0 && !o.userData.dit) { o.userData.dit = true; etincelles(o.position.x, .5, o.position.z, 9); } }
    sorties.forEach(f => { const [x, z, d] = f.userData.sortie, q = .06 + Math.sin(s * 5) * .06; f.position.x = x + DIRS[d][1] * q; f.position.z = z + DIRS[d][0] * q; });
    for (const k in boutons) { const u = boutons[k].userData; if (u.enfonce) { u.enfonce = Math.max(0, u.enfonce - dt * 3); boutons[k].scale.y = 1 - .6 * u.enfonce; } }
    for (const k in barrieres) { const o = barrieres[k]; if (o.userData.ouvre && o.position.y > -.6) o.position.y -= dt * 1.6; else if (!o.userData.ouvre) o.position.y = 0; if (o.position.y <= -.6) o.visible = false; }
    for (const k in maisons) { const o = maisons[k], u = o.userData, z = u.bond ? (t - u.bond) / 380 : 1, f = fete ? Math.abs(Math.sin(s * 6)) * .1 : 0; u.corps.scale.set(.66 * (1 + (z < 1 ? Math.sin(z * Math.PI) * .12 : 0) - f / 2), .58 * (1 - (z < 1 ? Math.sin(z * Math.PI * 2) * .14 : 0) + f), .66); if (u.vol) { const q = borne((t - u.vol.t) / 900); o.position.set(u.vol.x + (u.vol.c - u.vol.x) * doux(q), Math.sin(q * Math.PI) * 2.2, u.vol.z + (u.vol.r - u.vol.z) * doux(q)); o.rotation.z = Math.sin(q * Math.PI * 4) * .15; if (q === 1) { u.vol = null; u.bond = t; o.rotation.z = 0; } } }
    for (let i = grains.length - 1; i >= 0; i--) { const g = grains[i]; g.t += dt; if (g.t > g.vie) { scene.remove(g.o); g.o.material.dispose(); grains.splice(i, 1); continue; } g.v[1] -= g.g * dt; g.o.position.x += g.v[0] * dt; g.o.position.y += g.v[1] * dt; g.o.position.z += g.v[2] * dt; g.o.material.opacity = 1 - g.t / g.vie; if (g.rond) g.o.scale.setScalar(1 + g.t * 3); else { g.o.rotation.x += dt * 7; g.o.rotation.y += dt * 5; } }
    marques.children.forEach(o => o.scale.setScalar(1 + Math.sin(s * 6) * .12)); rendu.render(scene, cam);
  }
  requestAnimationFrame(image);

  function rejouer(niv) { // animaux, étoiles et barrières comme au départ ; les panneaux restent
    for (const x of betes.values()) terrain.remove(x.g); betes.clear(); fete = null; marques.clear(); phase = 1;
    for (const k in etoiles) { etoiles[k].userData = {}; etoiles[k].visible = true; } for (const k in barrieres) { barrieres[k].userData.ouvre = false; barrieres[k].visible = true; }
  }
  return {
    toile: rendu.domElement, portraits, vignette, monter, taille, poserPanneau, oterPanneau, tournerPanneau, etape, avancer, finEtape, rejouer, feter, survoler, choisir, marquer, poster, deplacerMaison, caseSous, maisonSous, beteSous, versEcran, etincelles,
    enlever: id => { const x = betes.get(id); if (x) { terrain.remove(x.g); betes.delete(id); } }, teinterFleche: k => poses[k] && etincelles(poses[k].g.position.x, .3, poses[k].g.position.z, 5),
    set surImage(f) { chaque = f; }, set surFait(f) { dire = f; }, set actif(v) { actif = v; }, get m() { return m; },
  };
}

// Les six lieux en 3D. Un mètre de la règle = un mètre du couloir : z = -distance.
import * as T from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { LAMPE, ouverte } from './regles.js';
const INC = 50 * Math.PI / 180, PI = Math.PI, lire = new GLTFLoader(), tex = new T.TextureLoader();
// Les couleurs des modèles passent par une image ordinaire : certaines pages interdisent l'autre chemin.
lire.register(p => { p.textureLoader = new T.TextureLoader(p.options.manager); return { name: 'images-simples' }; });
const image = async n => { const t = await tex.loadAsync(`images/${n}.webp`); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };

class Perso {
  constructor(modele, gestes, k, parent) {
    this.g = new T.Group(); modele.scale.setScalar(k); this.c = new T.Group(); this.c.rotation.order = 'YXZ'; this.c.add(modele); this.g.add(this.c); this.mix = new T.AnimationMixer(modele); this.a = {}; this.nom = ''; parent.add(this.g);
    for (const c of gestes) this.a[c.name] = this.mix.clipAction(c);
    modele.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } }); this.faire('idle');
  }
  faire(n, v = 1) { const a = this.a[n]; a.timeScale = v; if (n === this.nom) return; const b = this.a[this.nom]; a.reset().play(); if (b) a.crossFadeFrom(b, .15, false); this.nom = n; }
  aller(v) { v = Math.abs(v); this.faire(v < .01 ? 'idle' : v > 2.6 ? 'sprint' : 'walk', v > 2.6 ? .55 + v * .18 : v > .01 ? .6 + v * .5 : 1); }
  poser(x, d, cap, dt) { this.g.position.x += (x - this.g.position.x) * (dt ? 1 - Math.exp(-dt * 11) : 1); this.g.position.z = -d; let e = cap - this.g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); this.g.rotation.y += e * (dt ? 1 - Math.exp(-dt * 13) : 1); this.mix.update(dt); }
}

export async function creer(toile, avance) {
  const r = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const s = new T.Scene(); s.background = new T.Color(0x0e1526); const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 80);
  const F = ['avatar-male-a', 'avatar-male-d', 'avatar-female-d', 'avatar-female-c', 'gestes', 'gestes2', 'meubles', 'objets', 'objets2', 'objets3', 'balle'], I = ['sol', 'mur', 'bois', 'metal', 'souffle'];
  let n = 0; const suivi = p => p.then(v => { avance(++n / 16); return v; });
  const [fs, is] = await Promise.all([Promise.all(F.map(f => suivi(lire.loadAsync(`modeles/${f}.glb`)))), Promise.all(I.map(f => suivi(image(f))))]);
  const [eleve, garde, garde2, lina, g1, g2] = fs, [sol, mur, bois, metal, nuage] = is, gestes = [...g1.animations, ...g2.animations], M = {}; for (const f of fs.slice(6, -1)) for (const o of f.scene.children) M[o.name] = o; M.balle = fs.at(-1).scene;
  s.add(new T.HemisphereLight(0x9db6ff, 0x2a2440, 1.1)); const lune = new T.DirectionalLight(0xbfd0ff, 1.7); lune.position.set(-7, 11, 3); lune.target.position.set(0, 0, -5); lune.castShadow = true; lune.shadow.mapSize.set(2048, 2048); Object.assign(lune.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); lune.shadow.bias = -.0006; lune.shadow.normalBias = .03; s.add(lune, lune.target);

  const boite = new T.Box3(), taille = new T.Vector3(), centre = new T.Vector3();
  const mat = (c, map, x = 1, y = 1) => { let m = map; if (m) { m = map.clone(); m.repeat.set(x, y); m.needsUpdate = true; } return new T.MeshStandardMaterial({ color: c, map: m, roughness: .85 }); };
  const bloc = (G, x, y, z, w, h, p, m, ombre = true) => { const o = new T.Mesh(new T.BoxGeometry(w, h, p), m); o.position.set(x, y, z); o.castShadow = ombre; o.receiveShadow = true; G.add(o); return o; };
  // Un objet posé au sol, ramené à la hauteur h.
  const meuble = (G, nom, x, z, cap, h, y = 0) => { const g = new T.Group(), o = M[nom].clone(); o.position.set(0, 0, 0); g.add(o); boite.setFromObject(g); boite.getSize(taille); boite.getCenter(centre); o.position.sub(centre); o.position.y += taille.y / 2; g.scale.setScalar(h / taille.y); g.position.set(x, y, z); g.rotation.y = cap; g.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); G.add(g); return g; };
  const decor = new T.Group(); s.add(decor); const haut = mat(0xe9dfca), rouge = mat(0xc9542f);

  /* ---------- Les lieux ---------- */
  const salles = (G, f) => { for (const c of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) f(c * (3.7 + j * 1.7), .3 - i * 3.1, c, i, j); };
  const LIEUX = {
    couloir: { sol: [0x9aaccb, sol, 2.2, 7], mur: 0x5f86a8, cote: [0x6b5138, bois, 3, 6], cache: ['bookcaseClosedWide', 0, .78], f(G) { salles(G, (x, z) => { meuble(G, 'desk', x, z, PI, .62); meuble(G, 'chair', x, z + .75, PI, .85); }); meuble(G, 'bench', -1.85, -5.1, PI / 2, .6); for (const z of [.6, -10.6]) meuble(G, 'pottedPlant', -1.85, z, 0, .9); meuble(G, 'trashcan', 1.9, .9, 0, .55); } },
    cdi: { sol: [0xa57a4e, bois, 2, 6], mur: 0x4f7566, cote: [0x6b5138, bois, 3, 6], cache: ['books', .3, .8], f(G) { salles(G, (x, z, c, i, j) => { if (j) meuble(G, 'bookcaseOpen', x, z, c * -PI / 2, 1.7); else { meuble(G, 'table', x, z, PI / 2, .6); meuble(G, 'books', x, z, i, .3, .6); } }); for (const z of [-2, -5.2, -8.6]) meuble(G, 'bookcaseOpen', -1.95, z, PI / 2, 1.3); meuble(G, 'lampSquareTable', -1.8, .5, 0, .8); } },
    gymnase: { sol: [0xd7a364, bois, 2, 5], mur: 0xb5533c, cote: [0x3d6a86, sol, 3, 7], f(G) { salles(G, (x, z, c, i, j) => { if (!j) meuble(G, 'bench', x, z, c * PI / 2, .6); else if (i % 2) meuble(G, 'balle', x, z, i, .5); }); const l = new T.MeshStandardMaterial({ color: 0xf4efe2 }); for (const x of [-1.75, 1.75]) bloc(G, x, .005, -5, .08, .02, 11.6, l, false); bloc(G, 0, .005, -5, 3.5, .02, .08, l, false); for (const z of [.3, -.4]) meuble(G, 'balle', -1.9, z, z, .42); } },
    cantine: { sol: [0xd9b9a0, sol, 2.2, 7], mur: 0xc98a3a, cote: [0xa9b7a4, sol, 3, 7], cache: ['cardboardBoxClosed', .2, .85], f(G) { salles(G, (x, z, c, i) => { meuble(G, 'table', x, z, 0, .62); meuble(G, 'assiette', x - .2, z, i, .07, .62); meuble(G, 'verre', x + .3, z - .1, 0, .2, .62); meuble(G, 'chair', x, z + .7, PI, .85); }); for (const z of [-7.5, -8.5]) meuble(G, 'frigo', -1.9, z, PI / 2, 1.4); meuble(G, 'pottedPlant', -1.85, .6, 0, .9); } },
    labo: { sol: [0xb9d0d2, sol, 2.2, 7], mur: 0x3f8f92, cote: [0x8fa9b5, sol, 3, 7], cache: ['comptoir', -PI / 2, .85], f(G) { salles(G, (x, z, c, i, j) => { meuble(G, j ? 'comptoir_evier' : 'comptoir', x, z, PI, .9); meuble(G, ['microscope', 'erlen', 'centrifugeuse', 'bec'][(i + j) % 4], x, z, i, .45, .8); }); for (const z of [-3, -7]) meuble(G, 'etagere', -1.9, z, PI / 2, 1.4); meuble(G, 'extincteur', -1.95, -5, PI / 2, .7); } },
    bureau: { sol: [0x8d5a4a, bois, 2, 6], mur: 0x6d4d78, cote: [0x4d3f5c, bois, 3, 6], cache: ['cardboardBoxClosed', .4, .8], f(G) { salles(G, (x, z, c, i, j) => { if (j) meuble(G, 'bookcaseClosedDoors', x, z, c * -PI / 2, 1.5); else { meuble(G, 'desk', x, z, PI, .62); meuble(G, 'computerScreen', x, z - .1, 0, .5, .62); } }); meuble(G, 'loungeChair', -1.75, -4.2, PI / 2, .8); meuble(G, 'coatRackStanding', -1.9, -1.6, 0, 1.5); for (const z of [.6, -10.6]) meuble(G, 'pottedPlant', -1.85, z, 0, .9); } },
  };
  const faits = {}; let lieu = null;
  function aller(nom) {
    if (lieu) lieu.G.visible = false; if (faits[nom]) { lieu = faits[nom]; lieu.G.visible = true; return; }
    const L = LIEUX[nom], G = new T.Group(); decor.add(G); lieu = faits[nom] = { G, L };
    bloc(G, 0, -.1, -5, 4.4, .2, 13.4, mat(...L.sol), false); for (const c of [-1, 1]) bloc(G, c * 5.3, -.12, -5, 6, .2, 13.4, mat(...L.cote), false);
    const mm = mat(L.mur, mur, 4, 1);
    for (const [c, trous] of [[-1, [-2.2, -8]], [1, [-5]]]) { let z = 1.7; for (const t of [...trous, null]) { const f = t === null ? -11.7 : t + .6, l = z - f; bloc(G, c * 2.3, .45, (z + f) / 2, .2, .9, l, mm); bloc(G, c * 2.3, .93, (z + f) / 2, .26, .07, l, haut); if (t !== null) z = t - .6; } }
    for (const c of [-1, 1]) { bloc(G, c * 1.6, .45, -11, 1.4, .9, .2, mm); bloc(G, c * 1.6, .93, -11, 1.4, .07, .26, haut); } L.f(G);
  }
  const porte = bloc(decor, 0, .62, -10.95, 1.5, 1.25, .12, rouge), pivot = new T.Group(); pivot.position.set(-.75, 0, -10.95); decor.add(pivot); pivot.attach(porte);
  for (const x of [-.85, .85]) bloc(decor, x, .68, -10.95, .16, 1.36, .22, haut); bloc(decor, 0, 1.38, -10.95, 1.9, .14, .24, haut); bloc(decor, 0, .01, .45, 1.7, .03, .8, rouge, false);

  /* ---------- Les personnages ---------- */
  const E = new Perso(eleve.scene, gestes, 1.75, s), G = [new Perso(garde.scene, gestes, 2.05, s), new Perso(garde2.scene, gestes, 1.95, s)], A = new Perso(lina.scene, gestes, 1.75, s);
  // Le faisceau fait exactement LAMPE mètres, pour que l'œil et la règle disent la même chose.
  const f = new T.BufferGeometry(), NB = 14, P = [], K = [], X = [];
  for (let i = 0; i <= NB; i++) { const k = i / NB, w = .22 + k * 1.5; for (const c of [-1, 0, 1]) { P.push(c * w, 0, k * LAMPE); K.push(1, .88, .55, (c ? .25 : 1) * (.85 - .5 * k)); } if (i < NB) for (const j of [0, 1]) { const a = i * 3 + j; X.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } }
  f.setAttribute('position', new T.Float32BufferAttribute(P, 3)); f.setAttribute('color', new T.Float32BufferAttribute(K, 4)); f.setIndex(X);
  for (const g of G) { g.f = new T.Mesh(f, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); g.f.position.y = .05; g.l = new T.SpotLight(0xffe0a0, 26, LAMPE + 1.2, .42, .6, 1.2); g.l.position.set(0, 1.1, .2); g.l.target.position.set(0, .2, LAMPE); g.g.add(g.f, g.l, g.l.target); }
  const poussiere = [0, 1, 2, 3, 4].map(() => { const o = new T.Sprite(new T.SpriteMaterial({ map: nuage, transparent: true, depthWrite: false, color: 0xe8dcc8 })); o.visible = false; s.add(o); return o; });
  const roule = meuble(s, 'chariot', 0, 0, 0, .95); roule.visible = false;

  /* ---------- L'étagère des objets rapportés ---------- */
  const se = new T.Scene(); se.background = new T.Color(0x141d33); const ce = new T.PerspectiveCamera(30, 1, .1, 50), rayons = []; se.add(new T.HemisphereLight(0xcfd8ff, 0x3a2f45, 1.5)); const le = new T.DirectionalLight(0xffe2b0, 2.6); le.position.set(-2, 4, 6); le.castShadow = true; le.shadow.mapSize.set(1024, 1024); Object.assign(le.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); le.shadow.normalBias = .02; se.add(le);
  const ba = mat(0xb07a48, bois, 2, 1), dos = mat(0x7a5230, bois, 3, 2); bloc(se, 0, 0, -1.1, 40, 40, .1, mat(0x54708f, mur, 5, 5), false); let meubleE = null, nc = 0;
  // Trois colonnes, ou deux quand l'écran est étroit.
  const place = i => [(i % nc - (nc - 1) / 2) * 1.73, ((6 / nc - 1) / 2 - Math.floor(i / nc)) * 1.75 - .81];
  function monter(c) { if (nc === c) return; nc = c; const l = 6 / c, w = c * 1.73, h = l * 1.75, g = new T.Group(); meubleE?.removeFromParent(); se.add(meubleE = g); bloc(g, 0, 0, -.62, w, h, .08, dos, false); for (let i = 0; i <= l; i++) bloc(g, 0, (i - l / 2) * 1.75, 0, w + .12, .12, 1.3, ba); for (let i = 0; i <= c; i++) bloc(g, (i - c / 2) * 1.73, 0, 0, .12, h, 1.3, ba); rayons.forEach((o, i) => o.g.position.set(...place(i), .1)); }
  const noir = new T.MeshStandardMaterial({ color: 0x1a2133, roughness: 1 });
  [['sac', 1.15, .5], ['carnet', .9, .4], ['balle', .95, 0], ['radio', .85, PI + .3], ['bear', 1.1, PI + .2], ['coffre', .9, .5]].forEach(([nom, h, cap], i) => { const g = meuble(se, nom, 0, .1, cap, h); if (nom === 'carnet') { boite.setFromObject(g); boite.getSize(taille); if (taille.x > 1.3) g.scale.multiplyScalar(1.2 / taille.x); g.rotation.x = .5; } const m = []; g.traverse(o => { if (o.isMesh) m.push([o, o.material]); }); boite.setFromObject(g); boite.getSize(taille); const k = Math.min(1, 1.35 / taille.x, 1.35 / taille.y); g.scale.multiplyScalar(k); rayons.push({ g, m, e: g.scale.x, pop: 1 }); });

  monter(3);
  let N = null, sur = [], W = 1, H = 1, px = 1, ex = 1, kp = 1, vueEtagere = false, vueMenu = false, qualite = Math.min(devicePixelRatio || 1, 2), sac = null; const grilles = [], v3 = new T.Vector3();
  const cm = new T.PerspectiveCamera(46, 1, .1, 60);   // la vue du menu, à hauteur d'élève
  const OBJ = { couloir: ['sac', .62], cdi: ['carnet', .16], gymnase: ['balle', .5], cantine: ['radio', .42], labo: ['bear', .6], bureau: ['coffre', .5] };
  const etroit = () => { for (const q of Object.values(faits)) for (const o of q.G.children) if (o.position.x > 2.5) o.visible = ex === 1; };
  return {
    // Le mètre 0 tombe à y0 pixels, le mètre 10 à y1, et le milieu du couloir à cx.
    cadrer(w, h, cx, y0, y1, largeur, k) {
      W = w; H = h; kp = k; r.setPixelRatio(qualite); r.setSize(w, h, false); px = (y0 - y1) / (10 * Math.sin(INC)); ex = Math.min(1, largeur / (4.8 * px)); decor.scale.x = ex; for (const p of [E, ...G, A]) p.g.scale.setScalar(k); for (const g of G) g.f.scale.z = 1 / k; etroit();
      const dir = new T.Vector3(0, Math.sin(INC), Math.cos(INC)), ym = (y0 + y1) / 2; cam.position.set(0, 0, -5).addScaledVector(dir, 30); cam.lookAt(0, 0, -5);
      cam.left = -cx / px; cam.right = (w - cx) / px; cam.top = ym / px; cam.bottom = -(h - ym) / px; cam.updateProjectionMatrix();
      // L'étagère tient entre le titre et le bouton du bas.
      monter(w < 700 && h > w ? 2 : 3); const ras = h < 480, ht = ras ? 48 : 112, bs = ras ? 62 : 96, e = Math.min((h - ht - bs) / (6 / nc * 1.75 + .15), (w - 20) / (nc * 1.73 + .15)); ce.aspect = w / h; ce.position.set(0, 0, h / (.5359 * e) + .65); ce.lookAt(0, 0, 0); ce.setViewOffset(w, h, 0, (bs - ht) / 2, w, h); ce.updateProjectionMatrix();
    },
    menu(oui) { vueMenu = oui; if (!oui) return; vueEtagere = false; const haut = H > W; cm.aspect = W / H; cm.fov = haut ? 58 : 46; cm.position.set(-.5, 2.1, 2.6); cm.lookAt(.15, .55, -4); cm.setViewOffset(W, H, haut ? 0 : -W * .17, haut ? H * .13 : 0, W, H); cm.updateProjectionMatrix(); for (const p of [E, ...G]) p.g.scale.setScalar(1); decor.scale.x = 1; ex = 1; for (const g of G) g.f.scale.z = 1; },
    // Tout ce qui dépend du passage : cachettes, casier, plancher, grilles, table.
    passage(n, nom, porteObjet) {
      N = n; aller(nom); etroit(); pivot.rotation.y = 0; for (const o of sur) o.removeFromParent(); sur = []; grilles.length = 0; const mettre = o => { sur.push(o); return o; }, L = lieu.L;
      for (const d of N.caches || []) for (const e of [-.74, .74]) mettre(meuble(decor, ...[(L.cache || LIEUX.couloir.cache)[0], 1.6, -d + e, (L.cache || LIEUX.couloir.cache)[1], (L.cache || LIEUX.couloir.cache)[2]]));
      if (N.cle) mettre(meuble(decor, 'bookcaseClosedDoors', 1.85, -N.cle, -PI / 2, 1.35));
      for (const [a, b] of N.grince || []) { mettre(bloc(decor, 0, .012, -(a + b) / 2, 4.3, .03, b - a, mat(0xd08a3c, bois, 3, (b - a) / 2), false)); for (const z of [a, b]) mettre(bloc(decor, 0, .02, -z, 4.3, .04, .07, mat(0x4a2c17), false)); }
      if (N.ami && N.ami.d !== undefined) mettre(meuble(decor, 'table_ronde', -1.6, -N.ami.d, 0, .62));
      for (const p of N.portes || []) { const m = mat(0xc4ccd6, metal, 1, 1), q = [-1, 1].map(c => { const g = new T.Group(); bloc(g, 0, .95, 0, 2.16, .1, .12, m); bloc(g, 0, .12, 0, 2.16, .1, .12, m); for (let i = 0; i < 8; i++) bloc(g, -1 + i * .285, .53, 0, .07, .8, .07, m); g.position.set(c * 1.09, 0, -p.d); decor.add(mettre(g)); return g; }); grilles.push({ p, q, k: 0 }); }
      roule.visible = !!N.droite; if (sac) sac.removeFromParent(); const o = OBJ[nom]; sac = null; if (porteObjet && o) { sac = meuble(s, o[0], 0, 0, 0, o[1]); if (porteObjet === 2) { E.c.add(sac); sac.position.set(0, .62, -.45); sac.rotation.y = PI; } else { decor.add(sac); sac.position.set(1.35, 0, -10.3); } }
      for (const g of G) g.g.position.x = -.6 * ex; A.g.position.x = -.1;
    },
    ouvrir(k) { pivot.rotation.y = -k * 1.5; }, prendre() { if (sac && sac.parent === decor) sac.visible = false; },
    grilles(t, dt) { for (const g of grilles) { const b = ouverte(g.p, t) ? 1 : 0; g.k += (b - g.k) * (dt ? 1 - Math.exp(-dt * 14) : 1); g.q.forEach((o, i) => o.position.x = (i ? 1 : -1) * (1.09 + g.k * 1.5)); } },
    eleve(d, v, se, cacheIci, prend, dt) {
      if (N?.droite) { E.faire(Math.abs(v) > .01 ? (Math.abs(v) > 2.2 ? 'sprint' : 'walk') : 'idle', .6 + Math.abs(v) * .4); E.poser(.6 * ex, d, se > 0 ? PI : 0, dt); roule.position.set(E.g.position.x, 0, -d - se * .62 * kp); roule.scale.setScalar(roule.scale.x ? roule.scale.x : 1); return; }
      if (prend) E.faire('interact-right'); else if (cacheIci) E.faire('crouch'); else E.aller(v);
      E.poser((cacheIci ? 1.55 : prend ? .95 : .6) * ex, d, prend ? PI / 2 : se > 0 ? PI : 0, dt); },
    garde(i, vis, d, v, se, dt) { const g = G[i]; g.g.visible = !!vis; if (!vis) return; g.aller(Math.min(2.5, Math.abs(v))); g.poser((i ? -.95 : -.6) * ex, d, se > 0 ? PI : 0, dt); },
    ami(vis, d, v, se, dt) { A.g.visible = !!vis; if (!vis) return; A.aller(v); A.poser(-.15 * ex, d, se > 0 ? PI : 0, dt); },
    alerte(i) { G.forEach((g, j) => { const o = i === j; g.l.color.set(o ? 0xff5040 : 0xffe0a0); g.f.material.color.set(o ? 0xff6a50 : 0xffffff); }); },
    // k de 0 à 1 : il bascule (en avant : trop vite ; en arrière : il s'est cogné), rebondit un peu, et la poussière se lève. Ses pieds restent sur son point de la courbe.
    chute(k, c = 1) {
      const b = Math.min(1, k / .42), q = Math.max(0, k - .42) / .58, R = E.c; R.rotation.x = k ? c * (PI / 2 * b * b - .22 * Math.sin(Math.min(1, q * 2) * PI)) : 0; R.rotation.y = k ? .75 * b : 0; R.position.y = k ? .45 * Math.sin(b * PI) + .3 * b : 0;
      if (k) E.faire('sprint', k < .42 ? 2.4 : .7 * (1 - q)); const a = E.g.rotation.y, z = E.g.position, on = q > 0 && q < 1;
      poussiere.forEach((o, i) => { o.visible = on; if (!on) return; const u = i / 2 - 1, e = (.5 + q * .9) * kp; o.position.set(z.x + u * e, .3 + q * .35, z.z + c * Math.cos(a) * .8 + (i % 2 - .5) * e); o.scale.setScalar(.55 + q * .8); o.material.opacity = .75 * (1 - q); });
    },
    montrer(oui) { E.g.visible = oui; roule.visible = oui && !!N?.droite; },
    ecran(p, h = 1.5) { const g = p === 'e' ? E.g : p === 'a' ? A.g : G[p].g; v3.set(g.position.x, h * kp, g.position.z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; },
    // Où est, à l'écran, ce que l'on montre pendant la visite.
    lieu(q, d) { const g = { garde0: G[0].g, ami: A.g, chariot: roule }[q]; v3.set(...(g ? [g.position.x, .7 * kp, g.position.z] : [{ casier: 1.85, cache: 1.55, table: -1.6, objet: E.g.position.x / ex }[q] * ex || 0, { sol: 0, porte: .7 }[q] ?? .5, -d])).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; },
    etagere(oui, eus = [], neuf = -1) { vueEtagere = oui; if (!oui) return; rayons.forEach((o, i) => { for (const [x, m] of o.m) x.material = eus.includes(i) ? m : noir; o.pop = i === neuf ? 0 : 1; }); },
    rayon(i) { const [a, b] = place(i); v3.set(a, b, .65).project(ce); const x = (v3.x + 1) / 2 * W, y = (1 - v3.y) / 2 * H; v3.set(a + .8, b + 1.6, .65).project(ce); return [x, y, ((v3.x + 1) / 2 * W - x) * 2, y - (1 - v3.y) / 2 * H]; },
    leger() { if (qualite > 1) { qualite = 1; return true; } return false; },
    dessiner(dt) { if (vueEtagere) { for (const o of rayons) { o.pop = Math.min(1, o.pop + dt * 1.4); const k = o.pop, b = k < 1 ? Math.sin(k * PI * .5) * (1 + .35 * Math.sin(k * PI)) : 1; o.g.scale.setScalar(Math.max(.001, o.e * b)); } r.render(se, ce); } else r.render(s, vueMenu ? cm : cam); },
  };
}

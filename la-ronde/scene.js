// Les lieux en 3D. Un mètre de la règle = un mètre du chemin. Couloir et mur : à la même hauteur que le papier. Ailleurs : une carte vue de dessus.
import * as T from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { LAMPE, ouverte, place, suit } from './regles.js';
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
  // d mètres le long du chemin, décalé de « cote » vers la droite, tourné dans le sens « se ».
  poser(N, d, cote, se, cap, dt) {
    this.o = (this.o ?? cote) + (cote - (this.o ?? cote)) * (dt ? 1 - Math.exp(-dt * 11) : 1); let e; const g = this.g;
    if (N?.mur) { g.position.set(this.o, d, .42); e = PI; } else { const [x, z, a, b] = place(N || {}, Math.max(0, Math.min(10, d))); g.position.set(x - b * this.o, 0, z + a * this.o); e = cap ?? Math.atan2(a * se, b * se); }
    e -= g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); g.rotation.y += e * (dt ? 1 - Math.exp(-dt * 13) : 1); this.mix.update(dt);
  }
}

export async function creer(toile, avance) {
  const r = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const s = new T.Scene(); s.background = new T.Color(0x0e1526); const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 80);
  const F = ['avatar-male-a', 'avatar-male-d', 'avatar-female-d', 'avatar-female-c', 'gestes', 'gestes2', 'meubles', 'objets', 'objets2', 'objets3', 'zones', 'balle'], I = ['sol', 'mur', 'bois', 'metal', 'souffle'];
  let n = 0; const suivi = p => p.then(v => { avance(++n / 17); return v; });
  const [fs, is] = await Promise.all([Promise.all(F.map(f => suivi(lire.loadAsync(`modeles/${f}.glb`)))), Promise.all(I.map(f => suivi(image(f))))]);
  const [eleve, garde, garde2, lina, g1, g2] = fs, [sol, mur, bois, metal, nuage] = is, gestes = [...g1.animations, ...g2.animations], M = {}; for (const f of fs.slice(6, -1)) for (const o of f.scene.children) M[o.name] = o; M.balle = fs.at(-1).scene;
  const ciel = new T.HemisphereLight(0x9db6ff, 0x2a2440, 1.1); s.add(ciel); const lune = new T.DirectionalLight(0xbfd0ff, 1.7); lune.position.set(-7, 11, 3); lune.target.position.set(0, 0, -5); lune.castShadow = true; lune.shadow.mapSize.set(2048, 2048); Object.assign(lune.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); lune.shadow.bias = -.0006; lune.shadow.normalBias = .03; s.add(lune, lune.target);

  const boite = new T.Box3(), taille = new T.Vector3(), centre = new T.Vector3();
  const mat = (c, map, x = 1, y = 1) => { let m = map; if (m) { m = map.clone(); m.repeat.set(x, y); m.needsUpdate = true; } return new T.MeshStandardMaterial({ color: c, map: m, roughness: .85 }); };
  const bloc = (G, x, y, z, w, h, p, m, ombre = true) => { const o = new T.Mesh(new T.BoxGeometry(w, h, p), m); o.position.set(x, y, z); o.castShadow = ombre; o.receiveShadow = true; G.add(o); return o; };
  // Un objet posé au sol, ramené à la hauteur h.
  const meuble = (G, nom, x, z, cap, h, y = 0) => { const g = new T.Group(), o = M[nom].clone(); o.position.set(0, 0, 0); g.add(o); boite.setFromObject(g); boite.getSize(taille); boite.getCenter(centre); o.position.sub(centre); o.position.y += taille.y / 2; g.scale.setScalar(h / taille.y); g.position.set(x, y, z); g.rotation.y = cap; g.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); G.add(g); return g; };
  const decor = new T.Group(); s.add(decor); const haut = mat(0xe9dfca), rouge = mat(0xc9542f);

  /* ---------- Les lieux ---------- */
  const salles = (G, f) => { for (const c of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) f(c * (3.7 + j * 1.7), .3 - i * 3.1, c, i, j); };
  const LIEUX = { couloir: { sol: [0x9aaccb, sol, 2.2, 7], mur: 0x5f86a8, cote: [0x6b5138, bois, 3, 6], f(G) { salles(G, (x, z) => { meuble(G, 'desk', x, z, PI, .62); meuble(G, 'chair', x, z + .75, PI, .85); }); meuble(G, 'bench', -1.85, -5.1, PI / 2, .6); for (const z of [.6, -10.6]) meuble(G, 'pottedPlant', -1.85, z, 0, .9); meuble(G, 'trashcan', 1.9, .9, 0, .55); } } };
  // Les lieux vus en carte : le sol, le chemin, ce que l'on sème autour [modèle, hauteur], et ce qui sert de cachette.
  const nuit = c => new T.Color(c), CARTES = {
    cour: { sol: [0x5f9a63, null], voie: 0xe6d3ae, autour: [['tree_oak', 1.7], ['planter', .6], ['tree_default', 1.9], ['grass_large', .4], ['bench', .6], ['tree_fat', 1.5], ['grass_large', .45], ['rock_largeD', .5]], cache: ['planter', .85], bas: [['grass_large', .4], ['planter', .5], ['rock_largeD', .45]] },
    cantine: { sol: [0xcfae93, sol, 6, 6], voie: 0xfff3dc, autour: [['tabl', .7], ['tabl', .7], ['tabl', .7], ['frigo', 1.6], ['tabl', .7], ['pottedPlant', 1]], cache: ['cardboardBoxClosed', .75], bas: [['chair', .7], ['tabl', .5], ['chair', .7], ['cardboardBoxClosed', .5], ['pottedPlant', .7]] },
    rue: { sol: [0x6c8f77, null], voie: 0x98a3bd, autour: [['building-type-a', 1.2], ['tree_detailed', 1.6], ['building-type-g', 1.05], ['planter', .6], ['building-type-o', 1.5], ['tree_fat', 1.5], ['building-type-s', 1.4], ['building-type-i', 1]], cache: ['trashcan', .9], bas: [['planter', .5], ['grass_large', .4]] },
    bureau: { sol: [0x8d5a4a, bois, 5, 5], voie: 0xd0696d, autour: [['bureau', .7], ['bookcaseClosedDoors', 1.7], ['loungeChair', .9], ['pottedPlant', 1], ['bureau', .7], ['bookcaseOpen', 1.6], ['coatRackStanding', 1.6], ['lampSquareTable', .9]], cache: ['bookcaseClosedWide', .75], bas: [['bureau', .65], ['loungeChair', .8]] },
  };
  const chiffres = [...Array(11).keys()].map(i => { const c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'); q.font = '700 74px Rubik, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = 12; q.strokeStyle = '#1a2338'; q.fillStyle = '#fff'; q.strokeText(i, 48, 52); q.fillText(i, 48, 52); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }); });
  const numero = (G, i, x, y, z, e, debout) => { const o = new T.Mesh(new T.PlaneGeometry(e, e), chiffres[i]); o.position.set(x, y, z); if (!debout) o.rotation.x = -PI / 2; o.renderOrder = 2; G.add(o); };
  const pres = (N, x, z) => { let m = 99; for (let d = 0; d <= 10; d += .25) { const [a, b] = place(N, d); m = Math.min(m, Math.hypot(a - x, b - z)); } return m; };
  const poserLa = (G, nom, x, z, cap, h) => { if (nom === 'tabl') { meuble(G, 'table', x, z, 0, h); meuble(G, 'assiette', x - .25, z, 0, .07, h); meuble(G, 'chair', x, z + .75, PI, .9); } else if (nom === 'bureau') { meuble(G, 'desk', x, z, PI, h); meuble(G, 'computerScreen', x, z - .1, 0, .5, h); } else return meuble(G, nom, x, z, cap, h); };
  function carte(G, N, L) {
    const P = N.plan, xs = P.map(p => p[0]), zs = P.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const bx = (Math.max(...xs) - Math.min(...xs)) / 2 + 2.1, bz = (Math.max(...zs) - Math.min(...zs)) / 2 + 2; bloc(G, cx, -.26, cz, bx * 2, .5, bz * 2, mat(...L.sol), false); const v = mat(L.voie, sol, 2, 1), lg = 1.7;
    for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i]; bloc(G, (a + c) / 2, .0 + i * .002, (b + e) / 2, Math.abs(c - a) + lg, .03, Math.abs(e - b) + lg, v, false); }
    for (let d = 0; d <= 10; d++) { const [x, z, a, b] = place(N, d), c = -.58; numero(G, d, x - b * c, .075, z + a * c, .7); const t = bloc(G, x, .03, z, Math.abs(b) * .5 + .05, .02, Math.abs(a) * .5 + .05, mat(0xffffff), false); t.position.x -= b * .25 * 0; }
    for (const d of [0, 10]) { const [x, z] = place(N, d); bloc(G, x, .03, z, 1.25, .03, 1.25, mat(d === N.but ? 0xe0b040 : 0xa63c2c), false); }
    // On sème le décor dans les vides : d'après sa vraie taille, et ce qu'il masque derrière lui, il ne doit jamais couvrir le chemin.
    const mis = [], B = new T.Box3(), pts = []; for (let d = 0; d <= 10; d += .25) pts.push(place(N, d)); for (const m of N.menaces || []) if (m.type === 'camera') pts.push([m.x, m.z]);
    const essai = (q, x, z, cap) => { const g = new T.Group(); poserLa(g, q[0], x, z, cap, q[1]); g.updateMatrixWorld(true); B.setFromObject(g); const R = [B.min.x, B.min.z - B.max.y * .53, B.max.x, B.max.z]; if (R[0] < cx - bx || R[2] > cx + bx || R[3] > cz + bz || pts.some(p => p[0] > R[0] - .95 && p[0] < R[2] + .95 && p[1] > R[1] - .8 && p[1] < R[3] + .9) || mis.some(o => R[0] < o[2] + .12 && R[2] > o[0] - .12 && B.min.z < o[3] + .12 && B.max.z > o[1] - .12)) return 0; G.add(g); mis.push([R[0], B.min.z, R[2], R[3]]); return 1; };
    let k = 0; for (const [L0, pas] of [[L.autour, .6], [L.bas, .5]]) for (let z = cz - bz + .4; z < cz + bz; z += pas) for (let x = cx - bx + .4; x < cx + bx; x += pas) { const q = L0[k % L0.length]; if (essai(q, x, z, /building|tabl|bureau|frigo|bookcase/.test(q[0]) ? 0 : Math.sin(k * 3) * .6)) k++; else if (Math.abs(Math.sin(x * 9 + z * 5)) > .8) k++; }
  }
  // Le mur d'escalade : un mètre de haut = un mètre de la règle.
  const prises = [0xe8554e, 0xf2b134, 0x3fb68b, 0x4d8df0, 0xc66be0].map(c => mat(c));
  function paroi(G, N) {
    bloc(G, 0, 5, -.25, 7.4, 12.6, .3, mat(0xc9d6e6, mur, 2, 3), false); for (const x of [-3.75, 3.75]) bloc(G, x, 5, -.1, .2, 12.6, .6, mat(0xd7a364, bois, 1, 4)); bloc(G, 0, -1.05, .6, 30, .3, 3, mat(0xb07a48, bois, 6, 1), false); bloc(G, 0, -.45, .4, 7, .9, 1.3, mat(0x2f5fa8)); bloc(G, 0, 5, -.8, 30, 14, .2, mat(0x7c4a3c, mur, 6, 3), false);
    const al = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
    for (let i = 0; i < 90; i++) { const x = al(i) * 6.6 - 3.3, y = .3 + al(i + 300) * 10; if (Math.abs(x + 1.02) < .36 || (N.corniches || []).some(c => Math.abs(c - y) < .4)) continue; const o = meuble(G, i % 2 ? 'rock_largeB' : 'rock_largeD', x, 0, i, .2 + al(i + 90) * .12); o.traverse(q => { if (q.isMesh) q.material = prises[i % 5]; }); o.rotation.set(PI / 2, i, 0); o.position.y = y; }
    for (let d = 0; d <= 10; d++) numero(G, d, -1.02, d, .1, .6, true); for (const c of N.corniches || []) { const gr = (N.caches || []).includes(c); bloc(G, .3, c - .09, .25, gr ? 2.9 : 2.3, .18, .9, mat(gr ? 0x3c8f6a : 0xd9a05b, bois, 2, .3)); if (gr) bloc(G, .95, c + .75, .5, 1.5, 1.5, .12, mat(0x3c8f6a, bois, 1, 1)); }
    if (N.grince) for (const [a, b] of N.grince) bloc(G, 0, (a + b) / 2, -.07, 7.2, b - a, .06, mat(0xd98a2b, mur, 1, 1), false); if (N.droite) bloc(G, .25, 5.6, .32, .05, 11, .05, mat(0xf4e6c4));
  }
  const faits = {}; let lieu = null, der = null;
  function aller(nom, N) {
    if (lieu) { lieu.G.visible = false; if (lieu.seul) lieu.G.removeFromParent(); } const plat = !N.plan && !N.mur; cadre.visible = pivot.visible = plat;
    if (!plat) { const G = new T.Group(); decor.add(G); lieu = { G, L: N.mur ? { cache: null } : CARTES[nom], seul: true }; if (N.mur) paroi(G, N); else carte(G, N, CARTES[nom]); return; }
    nom = 'couloir'; if (faits[nom]) { lieu = faits[nom]; lieu.G.visible = true; return; }
    const L = LIEUX[nom], G = new T.Group(); decor.add(G); lieu = faits[nom] = { G, L };
    bloc(G, 0, -.1, -5, 4.4, .2, 13.4, mat(...L.sol), false); for (const c of [-1, 1]) bloc(G, c * 5.3, -.12, -5, 6, .2, 13.4, mat(...L.cote), false);
    const mm = mat(L.mur, mur, 4, 1);
    for (const [c, trous] of [[-1, [-2.2, -8]], [1, [-5]]]) { let z = 1.7; for (const t of [...trous, null]) { const f = t === null ? -11.7 : t + .6, l = z - f; bloc(G, c * 2.3, .45, (z + f) / 2, .2, .9, l, mm); bloc(G, c * 2.3, .93, (z + f) / 2, .26, .07, l, haut); if (t !== null) z = t - .6; } }
    for (const c of [-1, 1]) { bloc(G, c * 1.6, .45, -11, 1.4, .9, .2, mm); bloc(G, c * 1.6, .93, -11, 1.4, .07, .26, haut); } L.f(G);
  }
  const cadre = new T.Group(); decor.add(cadre);
  const porte = bloc(decor, 0, .62, -10.95, 1.5, 1.25, .12, rouge), pivot = new T.Group(); pivot.position.set(-.75, 0, -10.95); decor.add(pivot); pivot.attach(porte);
  for (const x of [-.85, .85]) bloc(cadre, x, .68, -10.95, .16, 1.36, .22, haut); bloc(cadre, 0, 1.38, -10.95, 1.9, .14, .24, haut); bloc(cadre, 0, .01, .45, 1.7, .03, .8, rouge, false);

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
  const case_ = i => [(i % nc - (nc - 1) / 2) * 1.73, ((6 / nc - 1) / 2 - Math.floor(i / nc)) * 1.75 - .81];
  function monter(c) { if (nc === c) return; nc = c; const l = 6 / c, w = c * 1.73, h = l * 1.75, g = new T.Group(); meubleE?.removeFromParent(); se.add(meubleE = g); bloc(g, 0, 0, -.62, w, h, .08, dos, false); for (let i = 0; i <= l; i++) bloc(g, 0, (i - l / 2) * 1.75, 0, w + .12, .12, 1.3, ba); for (let i = 0; i <= c; i++) bloc(g, (i - c / 2) * 1.73, 0, 0, .12, h, 1.3, ba); rayons.forEach((o, i) => o.g.position.set(...case_(i), .1)); }
  const noir = new T.MeshStandardMaterial({ color: 0x1a2133, roughness: 1 });
  [['sac', 1.15, .5], ['carnet', .9, .4], ['balle', .95, 0], ['radio', .85, PI + .3], ['bear', 1.1, PI + .2], ['coffre', .9, .5]].forEach(([nom, h, cap], i) => { const g = meuble(se, nom, 0, .1, cap, h); if (nom === 'carnet') { boite.setFromObject(g); boite.getSize(taille); if (taille.x > 1.3) g.scale.multiplyScalar(1.2 / taille.x); g.rotation.x = .5; } const m = []; g.traverse(o => { if (o.isMesh) m.push([o, o.material]); }); boite.setFromObject(g); boite.getSize(taille); const k = Math.min(1, 1.35 / taille.x, 1.35 / taille.y); g.scale.multiplyScalar(k); rayons.push({ g, m, e: g.scale.x, pop: 1 }); });

  monter(3);
  const cf = new T.OrthographicCamera(-1, 1, 1, -1, .1, 80), hallo = new T.Mesh(new T.RingGeometry(.42, .55, 32), new T.MeshBasicMaterial({ color: 0x2fe39a, transparent: true, opacity: .9, depthWrite: false, toneMapped: false })); hallo.rotation.x = -PI / 2; s.add(hallo);
  let N = null, sur = [], menaces = [], W = 1, H = 1, px = 1, ex = 1, kp = 1, vueEtagere = false, vueMenu = false, qualite = Math.min(devicePixelRatio || 1, 2), sac = null; const grilles = [], v3 = new T.Vector3();
  const cm = new T.PerspectiveCamera(46, 1, .1, 60);   // la vue du menu, à hauteur d'élève
  const OBJ = { couloir: ['sac', .62], cdi: ['carnet', .16], gymnase: ['balle', .5], cantine: ['radio', .42], labo: ['bear', .6], bureau: ['coffre', .5] };
  const etroit = () => { for (const q of Object.values(faits)) for (const o of q.G.children) if (o.position.x > 2.5) o.visible = ex === 1; };
  return {
    // Le mètre 0 tombe à y0 pixels, le mètre 10 à y1, et le milieu du couloir à cx.
    cadrer(w, h, cx, y0, y1, largeur, k, zone) {
      if (N?.plan) return this.cadrerCarte(w, h, zone);
      W = w; H = h; kp = k; r.setPixelRatio(qualite); r.setSize(w, h, false); px = (y0 - y1) / (10 * Math.sin(INC)); const libre = N?.plan || N?.mur; ex = Math.min(1, largeur / (4.8 * px)); decor.scale.x = ex; for (const p of [E, ...G, A]) p.g.scale.setScalar(k); for (const g of G) g.f.scale.z = 1 / k; etroit();
      const dir = new T.Vector3(0, Math.sin(INC), Math.cos(INC)), ym = (y0 + y1) / 2; cam.position.set(0, 0, -5).addScaledVector(dir, 30); cam.lookAt(0, 0, -5);
      cam.left = -cx / px; cam.right = (w - cx) / px; cam.top = ym / px; cam.bottom = -(h - ym) / px; cam.updateProjectionMatrix(); if (N?.mur) { const q = (y0 - y1) / 10; cf.position.set(0, 0, 20); cf.rotation.set(0, 0, 0); cf.left = -cx / q; cf.right = (w - cx) / q; cf.top = y0 / q; cf.bottom = -(h - y0) / q; if (ex < 1) decor.scale.x = 1; cf.updateProjectionMatrix(); for (const p of [E, ...G, A]) p.g.scale.setScalar(Math.min(1, k)); }
      // L'étagère tient entre le titre et le bouton du bas.
      monter(w < 700 && h > w ? 2 : 3); const ras = h < 480, ht = ras ? 48 : 112, bs = ras ? 62 : 96, e = Math.min((h - ht - bs) / (6 / nc * 1.75 + .15), (w - 20) / (nc * 1.73 + .15)); ce.aspect = w / h; ce.position.set(0, 0, h / (.5359 * e) + .65); ce.lookAt(0, 0, 0); ce.setViewOffset(w, h, 0, (bs - ht) / 2, w, h); ce.updateProjectionMatrix();
    },
    menu(oui) { vueMenu = oui; hallo.visible = false; if (!oui) return; vueEtagere = false; const haut = H > W; cm.aspect = W / H; cm.fov = haut ? 58 : 46; cm.position.set(-.5, 2.1, 2.6); cm.lookAt(.15, .55, -4); cm.setViewOffset(W, H, haut ? 0 : -W * .17, haut ? H * .13 : 0, W, H); cm.updateProjectionMatrix(); for (const p of [E, ...G]) p.g.scale.setScalar(1); decor.scale.x = 1; ex = 1; for (const g of G) g.f.scale.z = 1; },
    // La carte : tout le chemin tient dans la zone donnée [x, y, largeur, hauteur].
    cadrerCarte(w, h, zone) {
      W = w; H = h; kp = 1; ex = 1; decor.scale.x = 1; r.setPixelRatio(qualite); r.setSize(w, h, false); for (const p of [E, ...G, A]) p.g.scale.setScalar(.92); const P = N.plan, xs = P.map(p => p[0]), zs = P.map(p => p[1]), x0 = Math.min(...xs) - 1.5, x1 = Math.max(...xs) + 1.5, z0 = Math.min(...zs) - 1.5, z1 = Math.max(...zs) + 1.1, I = 62 * PI / 180; const [zx, zy, zw, zh] = zone; px = Math.min(zw / (x1 - x0), zh / ((z1 - z0) * Math.sin(I) + .7));
      const c = new T.Vector3((x0 + x1) / 2, 0, (z0 + z1) / 2 - .35), mx = zx + zw / 2, my = zy + zh / 2; cam.position.copy(c).add(new T.Vector3(0, Math.sin(I) * 30, Math.cos(I) * 30)); cam.lookAt(c); cam.left = -mx / px; cam.right = (w - mx) / px; cam.top = my / px; cam.bottom = -(h - my) / px; cam.updateProjectionMatrix();
    },
    // Tout ce qui dépend du passage : cachettes, casier, plancher, grilles, table.
    passage(n, nom, porteObjet) {
      N = n; aller(nom, N); pivot.rotation.y = 0; for (const o of sur) o.removeFromParent(); sur = []; menaces = []; grilles.length = 0; const mettre = o => { sur.push(o); return o; }, plan = !!N.plan, L = lieu.L; for (const p of [E, ...G, A]) { p.o = undefined; p.g.position.y = 0; }
      const ou = (d, c, l = 0) => { const [x, z, a, b] = place(N, d); return [x - b * c + a * l, z + a * c + b * l, Math.atan2(a, b)]; };
      const plat0 = !plan && !N.mur; ciel.intensity = plat0 ? 1.1 : 2; ciel.color.set(plat0 ? 0x9db6ff : 0xdfe4ff); lune.color.set(plat0 ? 0xbfd0ff : 0xfff0d8); lune.intensity = plat0 ? 1.7 : 2.1; lune.target.position.set(...(N.mur ? [0, 5, 0] : [0, 0, plan ? -2 : -5])); lune.position.set(...(N.mur ? [-5, 14, 12] : [-7, 11, plan ? 6 : 3]));
      if (!N.mur) for (const d of N.caches || []) for (const e of [-.74, .74]) { const [x, z, c] = ou(d, plan ? 1.05 : 1.6, plan ? e * 1.05 : e); mettre(meuble(decor, plan ? L.cache[0] : 'bookcaseClosedWide', x, z, plan ? c + PI / 2 : 0, plan ? L.cache[1] : .78)); }
      if (N.cle && !N.repos) { const [x, z, c] = ou(N.cle, plan ? 1.05 : 1.85); mettre(meuble(decor, plan ? 'bench' : 'bookcaseClosedDoors', x, z, plan ? c - PI / 2 : -PI / 2, plan ? .55 : 1.35)); if (plan) mettre(meuble(decor, 'cle', x, z, 0, .02, .56)); }
      for (const [a, b] of N.mur ? [] : N.grince || []) { const g = N.lent ? new T.MeshStandardMaterial({ color: 0x9fdcf2, roughness: .15, transparent: true, opacity: .85 }) : null; for (let d = a; d < b; d += .5) { const [x, z, c] = ou(d + .25, 0), o = mettre(bloc(decor, x, .026, z, plan ? 1.7 : 4.3, .03, .52, g || mat(0xd08a3c, bois, 3, .3), false)); o.rotation.y = plan ? c : 0; } }
      for (const [a, b] of N.abris || []) for (let d = a; d <= b + .01; d += .5) for (const c of [-1.15, 1.15]) { const [x, z] = ou(d, c), t = mettre(meuble(decor, d % 1 ? 'tree_detailed' : 'tree_oak', x, z, d * 2, 1.7)); t.traverse(q => { if (q.isMesh) { q.material = q.material.clone(); q.material.transparent = true; q.material.opacity = .78; } }); }
      if (N.ami && N.ami.d !== undefined) { const [x, z] = ou(N.ami.d, N.plan ? -1.4 : -1.25); mettre(meuble(decor, 'table_ronde', x, z, 0, N.plan ? .45 : .62)); }
      for (const p of N.portes || []) { const [x, z, c] = ou(p.d, 0); if (N.laser) { const g = new T.Group(), b = new T.Group(); for (const e of [-.95, .95]) bloc(g, e, .55, 0, .14, 1.1, .14, mat(0x2b3245)); for (let i = 0; i < 3; i++) { const o = new T.Mesh(new T.BoxGeometry(1.9, .05, .05), new T.MeshBasicMaterial({ color: 0xff2d3a, toneMapped: false })); o.position.y = .25 + i * .35; b.add(o); } const t = new T.Mesh(new T.PlaneGeometry(1.9, .5), new T.MeshBasicMaterial({ color: 0xff2d3a, transparent: true, opacity: .35, depthWrite: false, toneMapped: false })); t.rotation.x = -PI / 2; t.position.y = .06; b.add(t); g.add(b); g.position.set(x, 0, z); g.rotation.y = c; decor.add(mettre(g)); grilles.push({ p, b, k: 0 }); continue; }
        const m = mat(0xc4ccd6, metal, 1, 1), lg = plan ? .46 : 1, q = [-1, 1].map(s => { const g = new T.Group(), h = new T.Group(); bloc(h, 0, .95, 0, 2.16 * lg, .1, .12, m); bloc(h, 0, .12, 0, 2.16 * lg, .1, .12, m); for (let i = 0; i < 8 * lg; i++) bloc(h, (-1 + i * .285) * (plan ? .46 : 1) * (plan ? 2 : 1) + (plan ? .46 : 0), .53, 0, .07, .8, .07, m); g.add(h); g.position.set(x, 0, z); g.rotation.y = c; decor.add(mettre(g)); h.position.x = s * 1.09 * lg; h.userData.s = s; return h; }); grilles.push({ p, q, k: 0, lg }); }
      for (const m of N.menaces || []) { const g = new T.Group(); s.add(mettre(g)); const rg = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, toneMapped: false }), q = { m, g };
        if (m.type === 'robot' || m.robot) { q.o = meuble(g, 'gomme', 0, 0, 0, .95); q.o.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set(0xff9d3c); o.material.emissive?.set(0x3a1c00); } }); const d = new T.Mesh(new T.CircleGeometry(m.r, 40), rg(0xff8a2a, .28)); d.rotation.x = -PI / 2; d.position.y = .07; g.add(d); }
        else if (m.type === 'drone') { q.o = meuble(g, 'drone', 0, 0, 0, .95, 2.1); const d = new T.Mesh(new T.CircleGeometry(m.r, 48), rg(0xff3b3b, .38)), b = new T.Mesh(new T.RingGeometry(m.r - .06, m.r, 48), rg(0xff6a5a, .95)), c = new T.Mesh(new T.ConeGeometry(m.r, 2.2, 40, 1, true), rg(0xff5a4a, .13)); for (const o of [d, b]) { o.rotation.x = -PI / 2; o.position.y = .07; } c.position.y = 1.15; g.add(d, b, c); q.l = new T.PointLight(0xff4a3a, 5, 4); q.l.position.y = 1; g.add(q.l); }
        else if (m.type === 'camera') { g.position.set(m.x, 0, m.z); bloc(g, 0, .8, 0, .16, 1.6, .16, mat(0x8a93a5)); q.o = new T.Group(); const c = meuble(q.o, 'cam', 0, 0, 0, .6, 1.5); c.rotation.y = 0; const k = m.ouv * PI / 180, d = new T.Mesh(new T.CircleGeometry(m.portee, 32, PI / 2 - k, 2 * k), rg(0xff3b3b, .36)); d.rotation.x = -PI / 2; d.position.y = .07; q.o.add(d); g.add(q.o); }
        else { const d = new T.Mesh(new T.PlaneGeometry(7.4, 2 * m.r), rg(0xfff0a8, .42)), b = [-1, 1].map(e => { const o = new T.Mesh(new T.PlaneGeometry(7.4, .06), rg(0xff6a5a, .95)); o.position.y = e * m.r; return o; }); g.add(d, ...b); g.position.z = .98; }
        menaces.push(q); }
      roule.visible = !!N.droite && !N.mur; if (sac) sac.removeFromParent(); const o = OBJ[nom]; sac = null;
      if (porteObjet && o) { sac = meuble(s, o[0], 0, 0, 0, o[1]); if (porteObjet === 2) { E.c.add(sac); sac.position.set(0, .62, -.45); sac.rotation.y = PI; } else if (N.suivre) { G[0].c.add(sac); sac.position.set(0, .7, -.42); sac.rotation.y = PI; } else { decor.add(sac); const [x, z] = N.mur ? [1.5, .3] : plan ? ou(10, 0, .95) : [1.35, -10.3]; sac.position.set(x, N.mur ? 10.3 : 0, z); } }
    },
    // Les menaces à l'instant t.
    menacer(t, oui, dt, fige) {
      for (const q of menaces) { const { m, g } = q; g.visible = oui; if (!oui) continue; const T0 = performance.now() / 1000;
        if (m.type === 'drone') { const [x, z] = suit(m.P, t, m.boucle), [a, b] = suit(m.P, t + .05, m.boucle); g.position.set(x, 0, z); if (Math.hypot(a - x, b - z) > .001) { const c = Math.atan2(a - x, b - z); let e = c - q.o.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); q.o.rotation.y += e * (1 - Math.exp(-dt * 9)); } if (!m.robot) q.o.position.y = 2.1 + Math.sin(T0 * 3) * .06; }
        else if (m.type === 'robot') { const [d] = suit(m.C, t, m.boucle), [e] = suit(m.C, t + .05, m.boucle), [x, z, a, b] = place(N, d), k = e < d ? -1 : 1; g.position.set(x, 0, z); let c = Math.atan2(a * k, b * k) - q.o.rotation.y; c = Math.atan2(Math.sin(c), Math.cos(c)); q.o.rotation.y += c * (1 - Math.exp(-dt * 12)); }
        else if (m.type === 'camera') q.o.rotation.y = -suit(m.A, t, m.boucle)[0] * PI / 180; else g.position.y = suit(m.C, t, m.boucle)[0]; }
    },
    ouvrir(k) { pivot.rotation.y = -k * 1.5; }, prendre() { if (sac && sac.parent === decor) sac.visible = false; },
    grilles(t, dt) { for (const g of grilles) { const b = ouverte(g.p, t) ? 1 : 0; if (g.b) { g.b.visible = !b; continue; } g.k += (b - g.k) * (dt ? 1 - Math.exp(-dt * 14) : 1); g.q.forEach(o => o.position.x = o.userData.s * (1.09 * g.lg + g.k * 1.5 * g.lg)); } },
    eleve(d, v, se, cacheIci, prend, dt) {
      const pl = !!N?.plan, mu = !!N?.mur; if (N?.droite && !mu) { E.faire(Math.abs(v) > .01 ? (Math.abs(v) > 2.2 ? 'sprint' : 'walk') : 'idle', .6 + Math.abs(v) * .4); E.poser(N, d, pl ? 0 : .6 * ex, se, null, dt); const a = E.g.rotation.y; roule.position.set(E.g.position.x + Math.sin(a) * .62, 0, E.g.position.z + Math.cos(a) * .62); roule.rotation.y = a; }
      else { if (mu) { if (prend) E.faire('idle'); else E.faire(Math.abs(v) < .01 ? 'holding-both' : 'sprint', .3 + Math.abs(v) * .35); } else if (prend) E.faire('interact-right'); else if (cacheIci) E.faire('crouch'); else E.aller(v);
        E.poser(N, d, mu ? (cacheIci ? .95 : .25) : (cacheIci ? (pl ? 1 : 1.55) : prend ? (pl ? .35 : .95) : pl ? 0 : .6) * ex, se, prend && !mu && !pl ? PI / 2 : null, dt); if (mu) E.g.position.z = cacheIci ? .2 : .42; }
      hallo.visible = pl && E.g.visible; hallo.position.set(E.g.position.x, .08, E.g.position.z); },
    garde(i, vis, d, v, se, dt, lampe = true) { const g = G[i]; g.g.visible = !!vis; if (!vis) return; g.f.visible = g.l.visible = lampe; g.aller(Math.min(N?.chasse ? 9 : 2.5, Math.abs(v))); g.poser(N, d, N?.plan ? 0 : (i ? -.95 : -.6) * ex, se, null, dt); },
    ami(vis, d, v, se, dt) { A.g.visible = !!vis; if (!vis) return; A.aller(v); A.poser(N, d, N?.plan ? -.3 : -.15 * ex, se, null, dt); },
    alerte(i) { G.forEach((g, j) => { const o = i === j; g.l.color.set(o ? 0xff5040 : 0xffe0a0); g.f.material.color.set(o ? 0xff6a50 : 0xffffff); }); },
    // k de 0 à 1 : il bascule (en avant : trop vite ; en arrière : il s'est cogné), rebondit un peu, et la poussière se lève. Ses pieds restent sur son point de la courbe.
    chute(k, c = 1) {
      const b = Math.min(1, k / .42), q = Math.max(0, k - .42) / .58, R = E.c; R.rotation.x = k ? c * (PI / 2 * b * b - .22 * Math.sin(Math.min(1, q * 2) * PI)) : 0; R.rotation.y = k ? .75 * b : 0; R.position.y = k ? .45 * Math.sin(b * PI) + .3 * b : 0; if (k && N?.mur) { const h = E.g.position.y; if (der === null) der = h; E.g.position.y = der * (1 - Math.min(1, k / .55) ** 2); E.g.position.z = .9; } else der = null;
      if (k) E.faire('sprint', k < .42 ? 2.4 : .7 * (1 - q)); const a = E.g.rotation.y, z = E.g.position, on = q > 0 && q < 1;
      poussiere.forEach((o, i) => { o.visible = on; if (!on) return; const u = i / 2 - 1, e = (.5 + q * .9) * kp; o.position.set(z.x + u * e, .3 + q * .35, z.z + c * Math.cos(a) * .8 + (i % 2 - .5) * e); o.scale.setScalar(.55 + q * .8); o.material.opacity = .75 * (1 - q); });
    },
    montrer(oui) { E.g.visible = oui; roule.visible = oui && !!N?.droite && !N.mur; },
    ecran(p, h = 1.5) { const g = p === 'e' ? E.g : p === 'a' ? A.g : p === 'm' ? menaces[0].g : typeof p === 'object' ? menaces[p.m].g : G[p].g; v3.set(g.position.x, g.position.y + h * kp, g.position.z).project(N?.mur ? cf : cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; },
    // Où est, à l'écran, ce que l'on montre pendant la visite.
    lieu(q, d) { const g = { garde0: G[0].g, ami: A.g, menace: menaces[0]?.g }[q], [x, z, a, b] = place(N, d); if (g) v3.set(g.position.x, N.mur ? g.position.y : .7 * kp, g.position.z); else if (N.mur) v3.set(.3, d, .4); else { const c = N.plan ? (q === 'cache' ? .9 : 0) : { casier: 1.85, cache: 1.55, objet: 1.35, lieu: 0, porte: 0 }[q] * ex; v3.set(x - b * c, .4, z + a * c); } v3.project(N.mur ? cf : cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; },
    etagere(oui, eus = [], neuf = -1) { vueEtagere = oui; if (!oui) return; rayons.forEach((o, i) => { for (const [x, m] of o.m) x.material = eus.includes(i) ? m : noir; o.pop = i === neuf ? 0 : 1; }); },
    rayon(i) { const [a, b] = case_(i); v3.set(a, b, .65).project(ce); const x = (v3.x + 1) / 2 * W, y = (1 - v3.y) / 2 * H; v3.set(a + .8, b + 1.6, .65).project(ce); return [x, y, ((v3.x + 1) / 2 * W - x) * 2, y - (1 - v3.y) / 2 * H]; },
    leger() { if (qualite > 1) { qualite = 1; return true; } return false; },
    dessiner(dt) { if (vueEtagere) { for (const o of rayons) { o.pop = Math.min(1, o.pop + dt * 1.4); const k = o.pop, b = k < 1 ? Math.sin(k * PI * .5) * (1 + .35 * Math.sin(k * PI)) : 1; o.g.scale.setScalar(Math.max(.001, o.e * b)); } r.render(se, ce); } else r.render(s, vueMenu ? cm : N?.mur ? cf : cam); },
  };
}

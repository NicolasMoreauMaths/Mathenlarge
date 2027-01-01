/* scene.js — Le train du jour : la maquette en 3D (three.js).
   Modèles de Kenney (CC0) : voies, trains, maisons, arbres, voyageurs. Voir licences.txt. */
import * as T from 'three';
import { GLTFLoader } from '../guide-robot/lib/GLTFLoader.js';
import { clone } from './SkeletonUtils.js';
import { L, H, hasard } from './moteur.js';

const ICI = new URL('.', import.meta.url).href, ECH = .25;
const doux = t => t * t * (3 - 2 * t), xy = c => [c % L - (L - 1) / 2, (c / L | 0) - (H - 1) / 2];

/* Les trains du dépôt : la motrice, puis ses voitures */
export const TRAINS = [
  { nom: 'La Verte', a: 0, v: ['train-locomotive-a', 'train-locomotive-passenger-b', 'train-locomotive-passenger-a'] },
  { nom: 'La Rouge', a: 1, v: ['train-locomotive-b', 'train-locomotive-passenger-b', 'train-locomotive-passenger-a'] },
  { nom: 'Le Tramway', a: 3, v: ['train-tram-classic', 'train-tram-classic'] },
  { nom: 'La Bleue', a: 6, v: ['train-locomotive-c', 'train-locomotive-passenger-b', 'train-locomotive-passenger-a'] },
  { nom: 'Le Diesel', a: 10, v: ['train-diesel-a', 'train-diesel-b', 'train-diesel-b'] },
  { nom: 'Le Tram rond', a: 15, v: ['train-tram-round', 'train-tram-round'] },
  { nom: 'L’Express', a: 21, v: ['train-electric-city-a', 'train-electric-city-b', 'train-electric-city-c'] },
  { nom: 'Le Tram moderne', a: 30, v: ['train-tram-modern', 'train-tram-modern'] },
  { nom: 'La Flèche', a: 45, v: ['train-electric-bullet-a', 'train-electric-bullet-b', 'train-electric-bullet-c'] }
];

/* Le décor suit la saison : neige, printemps, bord de mer, automne */
const PIN = ['tree_pineRoundA', 'tree_pineDefaultA', 'tree_pineTallA'], FEUILLU = ['tree_oak', 'tree_default', 'tree_detailed', 'tree_fat'], ROUX = FEUILLU.map(x => x + '_fall'), PALME = ['tree_palm', 'tree_palmBend', 'tree_palmDetailedShort'];
const SAISONS = {
  hiver: { A: PIN, B: PIN, C: 'tree_pineRoundA', soleil: 0xfff4e6, ciel: 0xeaf3ff, fleurs: ['rock_largeB', 'stump_round'], peu: true, sol: [0xe9f2ff, 0xd9e6f6], feuille: 0xdce9f7, sombre: 0x4f7f78, herbe: 0xe6f0ff, uni: true },
  printemps: { A: PIN, B: FEUILLU, C: 'crops_wheatStageB', fleurs: ['flower_purpleA', 'flower_redA', 'flower_yellowA', 'grass_large', 'grass_large'], sol: [0xffffff, 0xdfe8cf], feuille: 0x6fa83c, sombre: 0x3f7a3a, herbe: 0x7fb548 },
  ete: { A: PALME, B: ['cactus_tall', 'cactus_short', 'tree_palm'], C: 'cactus_short', fleurs: ['grass_large', 'flower_yellowA', 'rock_largeB'], peu: true, sol: [0xf3dca6, 0xead093], feuille: 0x5fa544, sombre: 0x3f8a46, herbe: 0xc9c26a, uni: true },
  automne: { A: PIN, B: ROUX, C: 'crop_pumpkin', fleurs: ['crop_pumpkin', 'grass_large', 'flower_redA'], sol: [0xffe3a8, 0xf0cf8c], feuille: 0x8f9a3c, sombre: 0x5b7a35, herbe: 0xa3ad4a }
};
const saisonDe = date => { const m = +date.slice(5, 7); return m === 12 || m < 3 ? 'hiver' : m < 6 ? 'printemps' : m < 9 ? 'ete' : 'automne'; };

export async function creerScene(boite) {
  const rendu = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
  rendu.toneMapping = T.NeutralToneMapping; rendu.toneMappingExposure = 1; boite.prepend(rendu.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 120);
  const ciel = new T.HemisphereLight(0xfff7ea, 0x8a7a66, 1.5); scene.add(ciel);
  const soleil = new T.DirectionalLight(0xffe9c4, 2.5); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -.0005; soleil.shadow.normalBias = .02; soleil.shadow.radius = 5; scene.add(soleil, soleil.target);
  const gltf = await new GLTFLoader().loadAsync(ICI + 'modeles/decor.glb'), P = {}; gltf.scene.updateMatrixWorld(true); gltf.scene.children.slice().forEach(o => { P[o.userData.name || o.name] = o; });
  const VERTS = []; gltf.scene.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (/^dirt/.test(m.name)) m.color.set(0xa98a68); else if (/^leafsFall/.test(m.name)) m.color.set(0xd9772b); else if (/^leafs|^grass/.test(m.name) && !VERTS.includes(m)) VERTS.push(m); else if (/^water/.test(m.name)) m.color.set(0x4aa3c9); }); });
  let saison = SAISONS.printemps;
  const habiller = date => { saison = SAISONS[saisonDe(date)]; VERTS.forEach(m => m.color.set(/^grass/.test(m.name) ? saison.herbe : /Dark/.test(m.name) ? saison.sombre : saison.feuille)); MAT.a.map = MAT.b.map = saison.uni ? null : herbe; MAT.a.color.set(saison.sol[0]); MAT.b.color.set(saison.sol[1]); soleil.color.set(saison.soleil || 0xffe9c4); ciel.color.set(saison.ciel || 0xfff7ea); MAT.a.needsUpdate = MAT.b.needsUpdate = true; };
  const CLIPS = {}; gltf.animations.forEach(a => { CLIPS[a.name] = a; });
  const tex = u => new Promise(ok => new T.TextureLoader().load(ICI + 'images/' + u, t => { t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; ok(t); }, undefined, () => ok(null)));
  const [bois, cadre, herbe] = await Promise.all([tex('table.webp'), tex('cadre.webp'), tex('herbe.webp')]);

  /* la table, puis le plateau de la maquette : tout tourne d'un quart de tour sur un téléphone tenu debout */
  const table = new T.Mesh(new T.PlaneGeometry(140, 140).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: bois, roughness: .75 })); bois && bois.repeat.set(21, 21); table.position.y = -.42; table.receiveShadow = true; scene.add(table);
  const monde = new T.Group(); scene.add(monde);
  let plateau = new T.Group(), rails = new T.Group(), E = null, debout = false; monde.add(plateau, rails);
  const ombre = (o, c = true) => { o.traverse(x => { if (x.isMesh) { x.castShadow = c; x.receiveShadow = true; } }); return o; };
  const piece = (n, x, z, o = {}) => { const g = new T.Group(); g.add(P[n].clone(true)); g.position.set(x, o.y || 0, z); g.rotation.y = o.t || 0; g.scale.setScalar(o.e || 1); ombre(g); (o.dans || plateau).add(g); return g; };
  const bloc = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.receiveShadow = m.castShadow = true; plateau.add(m); return m; };
  const MAT = {
    cadre: new T.MeshStandardMaterial({ map: cadre, roughness: .6 }),
    a: new T.MeshStandardMaterial({ map: herbe, color: 0xffffff, roughness: 1 }), b: new T.MeshStandardMaterial({ map: herbe, color: 0xdfe8cf, roughness: 1 }),
    quai: new T.MeshStandardMaterial({ color: 0xe9c98f, roughness: .9 }), bout: new T.MeshStandardMaterial({ color: 0xd9a25f, roughness: .9 }),
    eau: new T.MeshStandardMaterial({ color: 0x4aa9dd, roughness: .35 }), roche: new T.MeshStandardMaterial({ color: 0xa98a68, roughness: 1 }), trou: new T.MeshStandardMaterial({ color: 0x1b1512, roughness: 1 })
  };

  let gens = []; // les voyageurs des gares
  const NOMS = ['male-a', 'female-a', 'male-b', 'female-b', 'male-c', 'female-c', 'male-d', 'female-d'].map(x => 'character-' + x);
  function voyageur(i, x, z, t) {
    const n = NOMS[i % NOMS.length], o = clone(P[n]), g = new T.Group(); g.add(o); g.position.set(x, .03, z); g.rotation.y = t; g.scale.setScalar(.3); ombre(g); plateau.add(g); o.traverse(m => { m.frustumCulled = false; });
    const mix = new T.AnimationMixer(o), A = { repos: mix.clipAction(CLIPS[n + ':idle']), marche: mix.clipAction(CLIPS[n + ':walk']) }; A.repos.play(); A.repos.time = i * .37;
    const v = { g, mix, A, x, z, t, acte: k => { Object.keys(A).forEach(q => { if (q !== k) A[q].stop(); }); A[k].play(); } }; gens.push(v); return v;
  }

  function monter(e) {
    arreter(); E = e; monde.remove(plateau, rails); plateau.traverse(o => { if (o.isMesh && o.geometry.type === 'BoxGeometry') o.geometry.dispose(); }); plateau = new T.Group(); rails = new T.Group(); monde.add(plateau, rails); gens = [];
    habiller(e.date); special = null; if (autre) { monde.remove(autre.g); autre = null; } train.visible = true;
    const eau = e.type === 'pont' ? c => c % L > 1 && c % L < 5 : () => false;
    const h = hasard('decor ' + e.date + e.classe), W = L + 2, e2 = .16;
    [[W + .5, .5, .25, 0, H / 2 + .125], [W + .5, .5, .25, 0, -H / 2 - .125], [.25, .5, H, W / 2 + .125, 0], [.25, .5, H, -W / 2 - .125, 0]].forEach(([w, a, d, x, z]) => bloc(w, a, d, MAT.cadre, x, -a / 2 + .1, z));
    for (let y = 0; y < H; y++) for (let x = -1; x <= L; x++) {
      const c = y * L + x, dedans = x >= 0 && x < L, bord = !dedans, px = x - (L - 1) / 2, pz = y - (H - 1) / 2;
      if (dedans && eau(c)) { if (y !== 2 && h() < .45) piece(h.un(['lily_large', 'lily_large', 'rock_largeB']), px + (h() - .5) * .5, pz + (h() - .5) * .5, { t: h() * 6, e: .6, y: -.3 }); continue; }
      bloc(1, .3, 1, (x + y) % 2 ? MAT.a : MAT.b, px, -.15, pz);
      if (bord) { const ya = (x < 0 ? e.a : e.b) / L | 0; if (e.type === 'triage' ? x < 0 && y > 0 && y < 4 : y !== ya) piece(h.un([saison.A[0], saison.B[0], 'plant_bushDetailed', 'rock_largeB', saison.B[1]]), px + (h() - .5) * .25, pz + (h() - .5) * .25, { t: h() * 6, e: .55 + h() * .15, y: .03 }); }
      else if (!e.gares[c] && !e.obstacles.some(o => o.c === c) && !(e.type === 'triage' && (y !== 3 || x === 6)) && !(e.type && e.type !== 'voie' && e.type !== 'record' && e.type !== 'triage' && y === 2)) { for (let i = h.ent(0, saison.peu ? 1 : 2); i--;) piece(h.un(saison.fleurs), px + (h() < .5 ? -1 : 1) * (.3 + h() * .14), pz + (h() < .5 ? -1 : 1) * (.3 + h() * .14), { t: h() * 6, e: .5, y: .02 }); }
    }
    /* départ et arrivée */
    if (e.type === 'triage') { gareTriage(e, h); chemin = []; cadrer(); return; }
    [[e.a, -1], [e.b, 1]].forEach(([c, s]) => { const [x, z] = xy(c), q = x + s; bloc(1, .32, 1, MAT.bout, q, -.155, z); bloc(1, .32, 1, MAT.bout, x, -.155, z); piece(s < 0 ? 'building-type-o' : 'building-type-c', q + s * .02, z - .34, { e: .3, y: .01 }); rail(q, z, 'eo', plateau); voyageur(s < 0 ? 1 : 4, q - .2, z + .36, 0); voyageur(s < 0 ? 6 : 3, q + .22, z + .34, .4); });
    Object.keys(e.gares).filter(k => e.gares[k].k !== 'cache').forEach((k, i) => { const c = +k, [x, z] = xy(c); bloc(1, .32, 1, MAT.quai, x, -.155, z); piece(['building-type-a', 'building-type-g', 'building-type-i', 'building-type-s'][i % 4], x - .3, z - .33, { e: .27, t: 0, y: .01 }); piece('planter', x + .36, z - .4, { e: .4, y: .01 }); const v = [voyageur(i * 2, x + .36, z + .36, -.4), voyageur(i * 2 + 1, x - .36, z + .37, .4)]; v.forEach(q => { q.c = c; }); });
    const TAS = [
      (x, z, r) => { [[-.22, -.2], [.24, -.12], [0, .24]].forEach(([a, b]) => piece(r.un(saison.A), x + a, z + b, { t: r() * 6, e: .5 + r() * .16, y: .03 })); },
      (x, z, r) => { [[-.2, -.18], [.22, .05], [-.12, .26]].forEach(([a, b]) => piece(r.un(saison.B), x + a, z + b, { t: r() * 6, e: .46 + r() * .16, y: .03 })); },
      (x, z, r) => { piece(r.un(['rock_tallA', 'rock_tallB']), x, z - .08, { t: r() * 6, e: .78, y: .04 }); piece('plant_bushDetailed', x + .3, z + .3, { e: .5, y: .03 }); },
      (x, z, r) => { piece('rock_largeD', x, z, { t: r() * 6, e: .8, y: .04 }); piece(saison.A[2], x - .28, z - .25, { e: .5, y: .03 }); },
      (x, z) => { const ble = /wheat/.test(saison.C), u = ble ? .22 : .33; for (let i = 0; i < (ble ? 4 : 3); i++) for (let j = 0; j < (ble ? 3 : 2); j++) piece(saison.C, x - .33 + i * u, z - .26 + j * (ble ? .27 : .42), { e: /pine/.test(saison.C) ? .3 : .5, t: i * 1.7 + j, y: .02 }); },
      (x, z, r) => { piece('tent_smallOpen', x - .05, z - .1, { e: .9, t: .5 + r(), y: .04 }); piece('log_stackLarge', x + .3, z + .28, { e: .45, t: 1, y: .02 }); piece(saison.B[0], x - .32, z - .32, { e: .45, y: .03 }); }
    ];
    e.obstacles.forEach(o => { const [x, z] = xy(o.c), r = hasard('o' + o.t); TAS[[0, 0, 1, 1, 2, 3, 4, 5][o.t % 8]](x, z, r); });
    if (e.type === 'croisement') ligneDouble(e); if (e.type === 'pont') rives(); if (e.type === 'tunnel') montagne(h);
    chemin = []; garer(); cadrer(); if (e.type === 'croisement') placerDeux(0, e.D);
  }

  /* ── les maquettes des autres voyages ── */
  let special = null, autre = null, mobile = null;
  const surLigne = (n, e) => { for (let c = e.a; c <= e.b; c++) if (n(c)) { const [x, z] = xy(c); rail(x, z, 'eo', plateau); } };
  function troncon(x0, z0, x1, z1, dans) { const l = Math.hypot(x1 - x0, z1 - z0), g = new T.Group(), o = P['railroad-straight'].clone(true); o.position.set(0, 1, -2); g.add(o); g.scale.set(ECH, ECH, l / 4); g.position.set((x0 + x1) / 2, .012, (z0 + z1) / 2); g.rotation.y = Math.atan2(x1 - x0, z1 - z0); ombre(g); dans.add(g); return g; }

  /* Mardi : une voie, des voies d'évitement (la 3e en pose une seule, qui se déplace) */
  const LX = 3.8, xDe = km => -LX + 2 * LX * km / E.D, kmDe = x => (x + LX) / (2 * LX) * E.D, VOIE = .44, PLAT = .66, PENTE = .36;
  const ecartDe = (x, V) => V.reduce((s, c) => { const d = Math.abs(x - c); return Math.max(s, d <= PLAT ? VOIE : d >= PLAT + PENTE ? 0 : VOIE * doux(1 - (d - PLAT) / PENTE)); }, 0);
  function evitement(x, dans) { troncon(x - PLAT, VOIE, x + PLAT, VOIE, dans); troncon(x - PLAT - PENTE, 0, x - PLAT, VOIE, dans); troncon(x + PLAT, VOIE, x + PLAT + PENTE, 0, dans); const q = bloc(2 * PLAT, .04, .34, MAT.quai, x, .0, VOIE + .42); plateau.remove(q); dans.add(q); dans.add(piece('sign', x - PLAT + .1, VOIE + .42, { e: .5, y: .02 })); }
  function convoi(i) { const g = new T.Group(); const w = TRAINS[i].v.slice(0, 2).map(n => wagon(n, g)); monde.add(g); return { g, w, l: w.reduce((s, q) => s + q.userData.l + .03, 0) }; }
  function ligneDouble(e) { surLigne(() => true, e); special = { V: [] }; if (e.loops) e.loops.forEach(k => { special.V.push(xDe(k)); evitement(xDe(k), plateau); }); mobile = new T.Group(); plateau.add(mobile); autre = convoi((choisi + 3) % TRAINS.length); special.moi = convoi(choisi); plateau.add(special.moi.g); train.visible = false; }
  function poserEvitement(km) { mobile.clear(); special.V = [xDe(km)]; evitement(xDe(km), mobile); }
  function surVoie(c, x, s, V) { let r = c.l / 2; c.w.forEach(w => { const u = w.userData, m = x + s * (r - u.l / 2), a = m - s * u.l * .28, b = m + s * u.l * .28, za = ecartDe(a, V), zb = ecartDe(b, V); w.position.set(m, .045, (za + zb) / 2); w.rotation.y = Math.atan2(b - a, zb - za); w.visible = Math.abs(m) < L / 2 + 1.15; r -= u.l + .03; }); }
  function placerDeux(a, b) { surVoie(special.moi, xDe(a), 1, special.V); surVoie(autre, xDe(b), -1, []); }
  /* r : la rencontre calculée par voyages.js. « heure » reçoit la minute affichée */
  async function croiser(r, tA, heure) {
    const e = E, j = jeton, va = e.A[0] / e.A[1], vb = e.B[0] / e.B[1], A = t => Math.max(0, Math.min(e.D, va * (t - tA))), B = t => Math.max(0, Math.min(e.D, e.D - vb * (t - e.tB))), fin = Math.max(tA + e.D / va, e.tB + e.D / vb), passe = r.i >= 0, nez = (special.moi.l + autre.l) / 2 + .06;
    let t = 0, stop = false; const vite = Math.max(7, fin / 7);
    while (t < fin && !stop && j === jeton) { const de = t, d = .12; t = Math.min(fin, t + vite * d); await anime(d, q => { if (stop) return; const m = de + (t - de) * q, a = A(m), b = B(m); if (!passe && xDe(b) - xDe(a) < nez) { stop = true; return; } placerDeux(a, b); heure(m, a); }); }
    return stop ? 'nez' : 'passe';
  }

  /* Mercredi : la rivière, large de trois cases, et les poutres */
  function rives() { bloc(3, .12, H, MAT.eau, 0, -.36, 0); surLigne(c => c % L < 2 || c % L > 4, E); const z = 0; [-1, 1].forEach(s => { bloc(.06, .34, H, MAT.roche, s * 1.47, -.19, 0); piece('rock_largeB', s * 1.75, z + .5, { e: .5, y: .02 }); }); mobile = new T.Group(); plateau.add(mobile); }
  async function poutres(Ls, dit) { // Ls : longueurs, 1 = la largeur de la rivière
    const j = jeton; mobile.clear(); let x = -1.5; for (let i = 0; i < Ls.length; i++) {
      const l = Ls[i] * 3, g = new T.Group(), o = P.bridge_center_stone.clone(true); o.scale.set(l - .02, .62, .72); o.position.y = -.1; o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(i % 2 ? 0xc9b79c : 0xb19a7c); } }); g.add(ombre(o)); troncon(-l / 2, 0, l / 2, 0, g); mobile.add(g);
      const cx = x + l / 2, trop = x + l > 1.505; await anime(.5, t => { const q = doux(t); g.position.set(cx, 1.7 * (1 - q), 0); }); if (j !== jeton) return;
      if (trop) await anime(.25, t => { g.rotation.z = .16 * t; g.position.y = .16 * l / 2 * t + .02; }); x += l; dit(i); await attendre(.25);
    }
  }
  const retirer = () => mobile && mobile.clear();

  /* Vendredi : la montagne percée */
  function montagne(h) {
    surLigne(() => true, E); for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const o = piece('cliff_block_rock', x, y, { y: 0 }); o.scale.set(1.001, 1 + (y < 0 ? .25 : 0), 1.001); if (y === 1 || x || y === -1) for (let k = h.ent(1, 2); k--;) piece(h.un([...saison.A, 'plant_bushDetailed']), x + (h() - .5) * .5, y + (h() - .5) * .5, { t: h() * 6, e: .42 + h() * .14, y: y < 0 ? 1.19 : .95 }); }
    [-1.3, -.3, .75, 1.35].forEach((x, i) => piece(['rock_largeD', 'rock_largeB', 'rock_tallA', 'rock_largeB'][i], x, 1.5, { t: i * 2, e: .62, y: .02 }));
    [-1, 1].forEach(s => { const o = piece('cliff_cave_rock', s * 1.02, 0, { t: s * Math.PI / 2 }); o.scale.set(1, 1.02, 1); const n = bloc(.02, .62, .5, MAT.trou, s * 1.51, .3, 0); n.castShadow = false; });
  }

  /* Jeudi : la gare de triage, un peigne dont tout sort par la droite */
  const RANG = [0, 1, 2, 4], xz = (v, i) => [(v === 1 || v === 2 ? 4 : 0) + i - 3, RANG[v] - 2], WAG = ['train-carriage-box', 'train-carriage-lumber', 'train-carriage-tank', 'train-carriage-coal', 'train-carriage-container-red', 'train-carriage-container-blue', 'train-carriage-container-green', 'train-carriage-dirt', 'train-carriage-wood'];
  function gareTriage(e, h) {
    const col = 3; [0, 4].forEach(y => { for (let x = y ? -4 : -4; x < 3; x++) rail(x, y - 2, 'eo', plateau); }); [1, 2].forEach(y => { [1, 2].forEach(x => rail(x, y - 2, 'eo', plateau)); rail(col, y - 2, 'no', plateau); piece('log_stackLarge', .32, y - 2, { e: .5, t: Math.PI / 2, y: .02 }); });
    rail(col, -2, 'so', plateau); [1, 2, 3].forEach(y => rail(col, y - 2, 'ns', plateau)); rail(col, 2, 'no', plateau); [1, 2].forEach(y => [1, 2].forEach(x => bloc(1, .32, 1, MAT.quai, x, -.155, y - 2)));
    train.visible = false; const g = new T.Group(); plateau.add(g); const loco = wagon(TRAINS[choisi].v[0], g); loco.position.set(-4, .045, 2); loco.rotation.y = -Math.PI / 2; const T0 = h.mele(WAG); special = { loco, W: e.W.map((_, i) => wagon(T0[i], g)), g }; ranger([e.W.map((_, i) => i), [], [], []]);
  }
  function ranger(s) { s.forEach((v, k) => v.forEach((w, i) => { const [x, z] = xz(k, i), o = special.W[w]; o.position.set(x, .045, z); o.rotation.y = Math.PI / 2; o.visible = true; })); special.loco.position.x = -4; special.loco.visible = true; }
  async function manoeuvre(w, de, i, a, k) { // le wagon sort à droite, prend la grande voie, puis entre dans l'autre
    const o = special.W[w], [x0, z0] = xz(de, i), [x1, z1] = xz(a, k), s = Math.sign(z1 - z0), r = .5, A = 3 - r - x0, B = Math.abs(z1 - z0) - 2 * r, Q = Math.PI * r / 2, D = 3 - r - x1, N = A + 2 * Q + B + D;
    const ou = d => { if (d < A) return [x0 + d, z0, 1, 0]; d -= A; if (d < Q) { const t = d / r; return [3 - r + r * Math.sin(t), z0 + s * (r - r * Math.cos(t)), Math.cos(t), s * Math.sin(t)]; } d -= Q; if (d < B) return [3, z0 + s * (r + d), 0, s]; d -= B; if (d < Q) { const t = d / r; return [3 - r + r * Math.cos(t), z1 - s * (r - r * Math.sin(t)), -Math.sin(t), s * Math.cos(t)]; } d -= Q; return [3 - r - d, z1, -1, 0]; };
    await anime(Math.max(.55, N / 8), t => { const [x, z, dx, dz] = ou(N * doux(t)); o.position.set(x, .045, z); o.rotation.y = Math.atan2(dx, dz); });
  }
  async function convoiPart(ordre) { const W = [special.loco, ...ordre.map(w => special.W[w])], X = W.map(w => w.position.x); await anime(2.6, t => W.forEach((w, i) => { w.position.x = X[i] - 9 * t * t; w.visible = w.position.x > -L / 2 - 1.15; w.userData.roues.forEach(q => { q.rotation.x += .2; }); })); }

  /* ── la voie ── 'eo' : d'est en ouest ; 'ns' ; et les quatre virages */
  const VIRAGE = { no: 0, so: Math.PI / 2, se: Math.PI, ne: -Math.PI / 2 };
  function rail(x, z, type, dans) {
    const g = new T.Group(), droit = type === 'eo' || type === 'ns', o = P[droit ? 'railroad-straight' : 'railroad-corner-small'].clone(true); o.position.set(0, 1, -2);
    g.add(o); g.scale.setScalar(ECH); g.position.set(x, .012, z); g.rotation.y = droit ? (type === 'eo' ? Math.PI / 2 : 0) : VIRAGE[type]; ombre(g); dans.add(g); return g;
  }
  let chemin = [];
  const sens = (a, b) => b === a + 1 ? 'e' : b === a - 1 ? 'o' : b > a ? 's' : 'n', TYPE = { eo: 'eo', oe: 'eo', ns: 'ns', sn: 'ns', no: 'no', on: 'no', so: 'so', os: 'so', se: 'se', es: 'se', ne: 'ne', en: 'ne' };
  const typeDe = (C, i) => { const c = C[i], av = i ? sens(c, C[i - 1]) : 'o', ap = c === E.b ? 'e' : i < C.length - 1 ? sens(c, C[i + 1]) : { o: 'e', e: 'o', n: 's', s: 'n' }[av]; return TYPE[av + ap]; };
  function tracer(C) { // ne refait que les morceaux qui changent
    const avant = {}; rails.children.forEach(r => { avant[r.userData.k] = r; }); const garde = new Set();
    C.forEach((c, i) => { const k = c + typeDe(C, i); garde.add(k); if (avant[k]) return; const [x, z] = xy(c), r = rail(x, z, typeDe(C, i), rails); r.userData.k = k; if (!chemin.includes(c)) anime(.22, t => { const s = ECH * (.6 + .4 * doux(t) + .12 * Math.sin(Math.PI * t)); r.scale.setScalar(s); r.position.y = .012 + .25 * (1 - doux(t)); }); });
    rails.children.slice().forEach(r => { if (!garde.has(r.userData.k)) rails.remove(r); }); chemin = C.slice();
  }

  /* ── le train ── */
  const train = new T.Group(); monde.add(train); let wagons = [], choisi = 0;
  const ronde = x => { x.geometry.computeBoundingBox(); const d = x.geometry.boundingBox.getSize(new T.Vector3()); return d.z / d.y < 1.2; }; // une vraie roue tourne, un support de deux roues non
  function wagon(n, dans) { const g = new T.Group(), o = P[n].clone(true), bb = new T.Box3().setFromObject(o); o.position.z -= (bb.min.z + bb.max.z) / 2; g.add(o); g.scale.setScalar(ECH * .92); ombre(g); g.userData = { l: (bb.max.z - bb.min.z) * ECH * .92, roues: [] }; o.traverse(x => { if (/^wheel/.test(x.name) && x.isMesh && ronde(x)) g.userData.roues.push(x); }); dans.add(g); return g; }
  function atteler(i) { choisi = i; train.clear(); wagons = TRAINS[i].v.map(n => wagon(n, train)); garer(); }
  function segments(C) { // les bouts de voie, dans l'ordre : avant le départ, chaque case, après l'arrivée
    const [ax, az] = xy(E.a), S = [{ l: 3, p: t => [ax - 3.5 + 3 * t, az, Math.PI / 2] }], V = { e: [.5, 0], o: [-.5, 0], n: [0, -.5], s: [0, .5] };
    C.forEach((c, i) => { const [x, z] = xy(c), av = i ? sens(c, C[i - 1]) : 'o', ap = c === E.b ? 'e' : i < C.length - 1 ? sens(c, C[i + 1]) : { o: 'e', e: 'o', n: 's', s: 'n' }[av], A = V[av], B = V[ap];
      if (A[0] + B[0] === 0 && A[1] + B[1] === 0) S.push({ c, l: 1, p: t => [x + A[0] + (B[0] - A[0]) * t, z + A[1] + (B[1] - A[1]) * t, Math.atan2(B[0] - A[0], B[1] - A[1])] });
      else { const X = x + A[0] + B[0], Z = z + A[1] + B[1]; S.push({ c, l: Math.PI / 4, p: t => { const a = t * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a); return [X - B[0] * ca - A[0] * sa, Z - B[1] * ca - A[1] * sa, Math.atan2(B[0] * sa - A[0] * ca, B[1] * sa - A[1] * ca)]; } }); } });
    const [bx, bz] = xy(E.b); S.push({ l: 3, p: t => [bx + .5 + 3 * t, bz, Math.PI / 2] }); return S;
  }
  let S = [], dist = 0;
  const posee = d => { let r = d; for (const s of S) { if (r <= s.l || s === S[S.length - 1]) return s.p(Math.max(0, Math.min(1, r / s.l))); r -= s.l; } };
  function placer(d) { const dd = d - dist; dist = d; let r = d; wagons.forEach((w, i) => { const u = w.userData, m = r - u.l / 2, a = posee(m - u.l * .28), b = posee(m + u.l * .28); w.position.set((a[0] + b[0]) / 2, .045, (a[1] + b[1]) / 2); w.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); u.roues.forEach(q => { q.rotation.x += dd / .1; }); w.visible = Math.abs(w.position.x) < L / 2 + 1.15; r -= u.l + .03; }); }
  function garer() { if (!E || !wagons.length || E.type === 'triage' || E.type === 'croisement') return; S = segments([E.a]); dist = 0; placer(3.2); train.visible = true; }
  const longueur = () => wagons.reduce((s, w) => s + w.userData.l + .03, 0);

  /* Le voyage : s'arrête à chaque gare ; « gare(i, case) » renvoie vrai pour continuer */
  async function rouler(C, { gare, vite = 1 }) {
    const j = jeton; S = segments(C); let pos = 3.2, d = 3, n = 0;
    const aller = async (but, arret) => { const de = pos, l = but - de, T0 = Math.max(.25, l / (1.9 * vite)) + (arret ? .15 : 0); await anime(T0, t => { placer(de + l * (arret ? 1 - (1 - t) * (1 - t) * (1 - t * .25) : t)); fumer(); }); pos = but; };
    for (let i = 0; i < C.length; i++) {
      const s = S[i + 1]; if (E.gares[C[i]]) { await aller(d + s.l / 2 + wagons[0].userData.l * .5, true); if (j !== jeton) return 'stop'; if (!await gare(n++, C[i])) return 'bloque'; if (j !== jeton) return 'stop'; } d += s.l;
    }
    if (C[C.length - 1] !== E.b) { await aller(d, true); return 'bout'; }
    await aller(d + .75, true); return 'arrive';
  }
  const souffle = new T.IcosahedronGeometry(.07, 0), MF = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .85, roughness: 1 }); let dernier = 0;
  function fumer() { if (!/locomotive/.test(TRAINS[choisi].v[0]) || Math.abs(dist - dernier) < .2) return; dernier = dist; const w = wagons[0], f = new T.Mesh(souffle, MF.clone()), a = w.rotation.y; f.position.set(w.position.x + Math.sin(a) * .2, .45, w.position.z + Math.cos(a) * .2); monde.add(f); const k = Math.random() * .2 - .1; anime(1, t => { f.position.y += .006; f.position.x += k * .02; f.scale.setScalar(.7 + t * 1.6); f.material.opacity = .85 * (1 - t); if (t === 1) { monde.remove(f); f.material.dispose(); } }, true); }

  /* Les voyageurs montent ou descendent */
  function bouger(c, monte) {
    const w = wagons[1] || wagons[0], V = gens.filter(v => v.c === c), cible = w.position.clone();
    return Promise.all(V.map((v, i) => { const de = monte ? [v.x, v.z] : [cible.x, cible.z], a = monte ? [cible.x, cible.z] : [v.x, v.z]; v.acte('marche'); v.g.rotation.y = Math.atan2(a[0] - de[0], a[1] - de[1]); v.g.visible = true; return anime(.55 + i * .1, t => { v.g.position.set(de[0] + (a[0] - de[0]) * t, .03 + .1 * Math.sin(Math.PI * t), de[1] + (a[1] - de[1]) * t); v.g.scale.setScalar(.3 * (monte ? 1 - .7 * Math.max(0, t - .6) / .4 : Math.min(1, .3 + t * 2))); if (t === 1) { if (monte) v.g.visible = false; else { v.acte('repos'); v.g.rotation.y = v.t; } } }); }));
  }
  function remettre() { gens.forEach(v => { v.g.visible = true; v.g.position.set(v.x, .03, v.z); v.g.scale.setScalar(.3); v.g.rotation.y = v.t; v.acte('repos'); }); }
  function feter() { const COUL = [0xf2b632, 0xd8432b, 0x2e7d6b, 0xfff3d6, 0x3f7fc1]; const [x, z] = xy(E.b); for (let i = 0; i < 70; i++) { const m = new T.Mesh(new T.PlaneGeometry(.07, .1), new T.MeshStandardMaterial({ color: COUL[i % 5], side: T.DoubleSide })), a = Math.random() * 6.3, v = .4 + Math.random() * 1.5, h = 1.1 + Math.random() * 1.6; m.castShadow = true; monde.add(m); anime(1.7 + Math.random() * .6, t => { m.position.set(x + .6 + Math.cos(a) * v * t, .4 + h * 4 * t * (1 - t) * (1 - .3 * t) + .0 - .35 * t, z + Math.sin(a) * v * t); m.rotation.set(t * 11 + i, t * 9, i); if (t === 1) { monde.remove(m); m.geometry.dispose(); m.material.dispose(); } }, true); } gens.forEach((v, i) => anime(1.6, t => { v.g.position.y = .03 + Math.abs(Math.sin(t * 9 + i)) * .1 * (1 - t); }, true)); }

  /* ── animations ── */
  const enCours = new Set(); let jeton = 0;
  const anime = (duree, f, libre) => new Promise(fin => { enCours.add({ t: 0, duree, f, fin, libre }); });
  const attendre = d => anime(d, () => {});
  function arreter() { jeton++; enCours.forEach(a => { a.f(1); a.fin(); }); enCours.clear(); }

  /* ── cadrage : tout le plateau tient dans la fenêtre, entre les panneaux du haut et du bas ── */
  let l = 1, ht = 1, marges = { h: 0, b: 0, d: 0 };
  function cadrer() {
    debout = l < (ht - marges.h - marges.b) * 1.02; monde.rotation.y = debout ? -Math.PI / 2 : 0; monde.updateMatrixWorld(true);
    const a = (debout ? 62 : 55) * Math.PI / 180, dir = new T.Vector3(0, Math.sin(a), Math.cos(a)), hx = debout ? H / 2 + .3 : L / 2 + 1.3, hz = debout ? L / 2 + 1.3 : H / 2 + .3;
    const coins = []; [-hx, hx].forEach(x => [-hz, hz].forEach(z => [0, .55].forEach(y => coins.push(new T.Vector3(x, y, z)))));
    cam.aspect = l / ht; cam.setViewOffset(l, ht, (marges.d) / 2, (marges.b - marges.h) / 2, l, ht); cam.clearViewOffset(); cam.updateProjectionMatrix();
    const y1 = 1 - 2 * marges.h / ht - .02, y0 = -1 + 2 * marges.b / ht + .02, x1 = 1 - 2 * marges.d / l - .015, x0 = -1 + .015, v = new T.Vector3(); let d = 6;
    for (let k = 0; k < 260; k++) {
      cam.position.copy(v).addScaledVector(dir, d); cam.lookAt(v); cam.updateMatrixWorld(); const p = coins.map(q => q.clone().project(cam)), X = p.map(q => q.x), Y = p.map(q => q.y), a0 = Math.min(...X), a1 = Math.max(...X), b0 = Math.min(...Y), b1 = Math.max(...Y);
      const dx = (a0 + a1) / 2 - (x0 + x1) / 2, dy = (b0 + b1) / 2 - (y0 + y1) / 2, f = d * Math.tan(cam.fov * Math.PI / 360); v.x += dx * f * cam.aspect * .8; v.z -= dy * f / Math.sin(a) * .8;
      const trop = Math.max((a1 - a0) / (x1 - x0), (b1 - b0) / (y1 - y0)); if (Math.abs(trop - 1) < .004 && Math.abs(dx) < .004 && Math.abs(dy) < .004) break; d *= 1 + (trop - 1) * .6;
    }
    soleil.target.position.copy(v); soleil.position.set(v.x - 5, 9, v.z + 3.5); const o = soleil.shadow.camera; o.left = o.bottom = -7; o.right = o.top = 7; o.near = 1; o.far = 24; o.updateProjectionMatrix(); suiveurs.forEach(f => f());
  }
  function tailler() { const b = boite.getBoundingClientRect(); l = Math.max(1, b.width); ht = Math.max(1, b.height); rendu.setSize(l, ht, false); cadrer(); }
  new ResizeObserver(tailler).observe(boite);

  const suiveurs = []; let avant = 0;
  function dessiner(dt) { enCours.forEach(a => { a.t += dt; const t = Math.min(1, a.t / a.duree); a.f(t); if (t === 1) { enCours.delete(a); a.fin(); } }); gens.forEach(v => v.g.visible && v.mix.update(dt)); rendu.render(scene, cam); suiveurs.forEach(f => f()); }
  let lentes = 0, niveau = 0;
  (function boucle(t) { requestAnimationFrame(boucle); if (document.hidden) { avant = t; return; } if (!enCours.size && t - avant < 32) return; const dt = Math.min(.1, (t - avant) / 1000 || 0); avant = t; if (E) dessiner(dt);
    if (dt > .06 && niveau < 2) { if (++lentes > 25) { lentes = 0; if (++niveau === 1) { rendu.setPixelRatio(1); tailler(); } else { soleil.castShadow = false; } } } else if (lentes) lentes--; })(0);

  const rayon = new T.Raycaster(), sol = new T.Plane(new T.Vector3(0, 1, 0), 0), q3 = new T.Vector3();
  function viser(x, y, brut) { const b = rendu.domElement.getBoundingClientRect(); rayon.setFromCamera(new T.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2), cam); if (!rayon.ray.intersectPlane(sol, q3)) return brut ? [99, 99] : -1; const p = monde.worldToLocal(q3.clone()), cx = Math.round(p.x + (L - 1) / 2), cy = Math.round(p.z + (H - 1) / 2); if (brut) return [p.x, p.z]; return cx >= 0 && cy >= 0 && cx < L && cy < H ? cy * L + cx : -1; }
  function ecran(c, y = .5, dx = 0) { const [x, z] = xy(c), p = monde.localToWorld(new T.Vector3(x + dx, y, z)).project(cam); return [(p.x + 1) / 2 * l, (1 - p.y) / 2 * ht]; }
  const ecranXZ = (x, y, z) => { const p = monde.localToWorld(new T.Vector3(x, y, z)).project(cam); return [(p.x + 1) / 2 * l, (1 - p.y) / 2 * ht]; };
  const ouWagon = w => { const p = special.W[w].position; return ecranXZ(p.x, .3, p.z); }, ouMoi = () => { const w = special.moi.w[0].position; return ecranXZ(w.x, .55, w.z); };
  const tete = (y = .62) => { const w = wagons[0], p = monde.localToWorld(w.position.clone()); p.y = y; p.project(cam); return [(p.x + 1) / 2 * l, (1 - p.y) / 2 * ht]; };
  return { poserEvitement, croiser, placerDeux, xDe, kmDe, poutres, retirer, manoeuvre, ranger, convoiPart, ecranXZ, ouWagon, ouMoi, monter, tracer, atteler, garer, rouler, bouger, remettre, feter, arreter, attendre, viser, ecran, tete, debout: () => debout, marge: m => { Object.assign(marges, m); cadrer(); }, chaque: f => suiveurs.push(f), photo: () => { dessiner(0); return rendu.domElement.toDataURL('image/webp', .92); }, _: { scene, cam, T, monde, table, rendu, P, dessiner, tailler, train } };
}

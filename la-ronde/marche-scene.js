// La place du marché en 3D : ton étal, la file des clients, les concurrents en face.
import * as T from 'three';
import { Perso } from './scene.js';
const PI = Math.PI, FILES = ['marche', 'avatar-male-a', 'avatar-female-c', 'avatar-female-d', 'avatar-female-a', 'avatar-male-f', 'avatar-male-e', 'avatar-male-d', 'avatar-female-b'];
export async function creerMarche({ r, lire, gestes, mat, bois, sol, qualite }) {
  const [etal, ...av] = await Promise.all(FILES.map(f => lire.loadAsync(`modeles/${f}.glb`))), M = {}; for (const o of etal.scene.children) M[o.name] = o; etal.scene.traverse(o => { if (o.isMesh) { const c = o.geometry.attributes.color, k = new T.Color(); if (c && !c.fait) { c.fait = 1; for (let i = 0; i < c.count; i++) { k.fromBufferAttribute(c, i).convertSRGBToLinear(); c.setXYZ(i, k.r, k.g, k.b); } } o.material.metalness = 0; o.material.roughness = .8; } });
  const s = new T.Scene(); s.background = new T.Color(0x7fb4cf); s.fog = new T.Fog(0x7fb4cf, 16, 30); const cam = new T.PerspectiveCamera(32, 1, .1, 60);
  s.add(new T.HemisphereLight(0xe8f4ff, 0x8a7a5c, .95)); const so = new T.DirectionalLight(0xfff0cf, 2); so.position.set(-5, 9, 6); so.castShadow = true; so.shadow.mapSize.set(2048, 2048); Object.assign(so.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 28 }); so.shadow.bias = -.0006; so.shadow.normalBias = .03; s.add(so);
  const b3 = new T.Box3(), ta = new T.Vector3(), ce = new T.Vector3(), v = new T.Vector3();
  const pose = (G, nom, x, z, cap, h, y = 0) => { const g = new T.Group(), o = M[nom].clone(); o.position.set(0, 0, 0); g.add(o); b3.setFromObject(g); b3.getSize(ta); b3.getCenter(ce); o.position.sub(ce); o.position.y += ta.y / 2; g.scale.setScalar(h / ta.y); g.position.set(x, y, z); g.rotation.y = cap; g.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); G.add(g); return g; };
  const pl = new T.Mesh(new T.PlaneGeometry(60, 40), mat(0xd9c7a3, sol, 22, 15)); pl.rotation.x = -PI / 2; pl.receiveShadow = true; s.add(pl);
  ['Maison1', 'Maison2', 'Maison3', 'Maison2', 'Maison1', 'Maison3', 'Maison1'].forEach((m, i) => pose(s, m, (i - 3) * 3.5, -8.4 - (i % 2) * .8, 0, 3.6 + (i % 3) * .5)); pose(s, 'Puits', 4.6, -4.6, 0, 1.5); for (const [x, z] of [[-5.2, -3.4], [6.3, -2.6], [-7.5, .5], [7.6, 1]]) pose(s, 'Pommier', x, z, x, 2.5); pose(s, 'Foin', -4.3, 1.3, .4, .6); pose(s, 'Banc', 4.3, 1.2, -PI / 2, .5);
  const tab = (x, z, lot, modele, k = 1) => { const g = new T.Group(); pose(g, modele, 0, 0, PI / 2, 2.15 * k); g.position.set(x, 0, z); s.add(g); return g; };
  // Ton étal, et ce que chaque jour de marché y ajoute.
  const moi = tab(0, 0, 0, 'Etal1', 1), lots = new T.Group(); s.add(lots); const E = new Perso(av[0].scene, gestes, 1.75, s); E.g.position.set(-1.75, 0, .35);
  const PRODUITS = ['Pomme', 'Orange', 'Carotte', 'Salade', 'Pasteque'], H0 = { Pomme: .2, Orange: .18, Carotte: .4, Salade: .17, Pasteque: .3 };
  const caisse = (G, nom, x, z, y = 0, ech = 1) => { const c = new T.Group(); pose(c, 'Caisse', 0, 0, 0, .34); const h = H0[nom], n = nom === 'Pasteque' ? 1 : 2; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pose(c, nom, (i - (n - 1) / 2) * .19, (j - (n - 1) / 2) * .17, i * 2 + j, h, nom === 'Carotte' ? .16 : .32); c.position.set(x, y, z); c.scale.setScalar(ech); G.add(c); };
  function garnir(n) { lots.clear(); for (let i = 0; i <= Math.min(4, n); i++) caisse(lots, PRODUITS[i], [-.72, .72, 0, 1.3, 1.9][i], [.8, .8, .8, .7, .6][i], 0, 1.5); if (n > 1) pose(lots, 'Sacs', 1.55, -.5, .4, .55); if (n > 2) pose(lots, 'Charrette', 2.75, -.6, -.5, 1.15); }
  const C = av.slice(1, 6).map((a, i) => new Perso(a.scene, gestes, 1.75, s)), R = av.slice(6).map(a => new Perso(a.scene, gestes, 1.75, s)), etR = [tab(-2.75, -2.5, 0, 'Etal1', .95), tab(2.75, -2.5, 0, 'Etal1', .95)]; etR.forEach((g, i) => { caisse(g, i ? 'Orange' : 'Salade', -.6, .7); caisse(g, i ? 'Pomme' : 'Carotte', .6, .7); R[i].g.position.set(i ? 2.75 : -2.65, 0, -1.3); });
  const mains = C.map(p => { const g = new T.Group(); g.position.set(0, .42, .42); p.g.add(g); return g; }), pieces = pose(s, 'Coins', -1.1, .9, 0, .2, 1), or = pose(s, 'GoldBag', -2.35, .55, 0, .01, 0); pieces.visible = false;
  const x0 = (i, n) => (i - (n - 1) / 2) * Math.min(1.25, 4.7 / n), vers = (p, cap, dt) => { let e = cap - p.g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); p.g.rotation.y += e * (dt ? 1 - Math.exp(-dt * 10) : 1); };
  let N = null, ordre = [], px = 1, W = 1, H = 1, zone = [0, 0, 1, 1];
  return {
    modeles: M,
    cadrer(w, h, z, menu) { W = w; H = h; zone = z; const [x, y, l, k] = z; r.setPixelRatio(qualite()); r.setSize(w, h, false); cam.aspect = l / k; const lg = menu ? 6.4 : 5.7, d = Math.max(lg / 2 / Math.tan(cam.fov * PI / 360) / cam.aspect, 3.7 / 2 / Math.tan(cam.fov * PI / 360)); cam.position.set(0, .7 + d * .56, .6 + d * .83); cam.lookAt(0, .7, .55); cam.setViewOffset(l, k, -x, -y, w, h); cam.updateProjectionMatrix(); },
    // Les clients du jour. Les malins gardent toujours la même tête.
    jour(n, niveau) {
      N = n; garnir(niveau); let a = 0; const sages = [0, 1, 2, 3].map(i => C[i]); let m = 0; ordre = N.cl.map(c => c.malin && !m++ ? C[4] : sages[a++ % 4]); ordre = ordre.map((p, i) => ordre.indexOf(p) < i ? C.find(q => !ordre.includes(q)) : p);
      for (const p of C) { p.g.visible = ordre.includes(p); p.g.scale.setScalar(1); } N.cl.forEach((_, i) => { ordre[i].g.position.set(x0(i, N.cl.length), 0, 2.5); ordre[i].g.rotation.y = 0; ordre[i].faire('idle'); }); for (const g of mains) g.clear();
      R.forEach((p, i) => { p.g.visible = etR[i].visible = !!N.riv?.[i]; }); or.scale.setScalar(.001); pieces.visible = false; E.faire('idle');
    },
    vide(niveau) { N = null; ordre = []; garnir(niveau); for (const p of C) p.g.visible = false; R.forEach((p, i) => p.g.visible = etR[i].visible = i === 0); or.scale.setScalar(.001); },
    // Le client i, u secondes après son tour. Renvoie rien : tout se lit à l'écran.
    client(i, u, V, D, dt) {
      const p = ordre[i], n = N.cl.length, a = [x0(i, n), 2.5], A = V.achats.length > 1 ? 2 : 1, devant = [0, 1.55], k = ordre.length; let P;
      if (u <= 0) { p.g.position.set(a[0], 0, a[1]); p.faire('idle'); vers(p, 0, dt); p.mix.update(dt); return; }
      const sortie = V.ou === 'rival' ? [(N.riv.indexOf(V.r) ? 2 : -3.1), -.75] : V.ou === 'toi' ? [5.6, 1.5] : [-5.6, 1.7];
      P = [[0, a], [.7, devant], [2.2, devant]]; if (A > 1) P.push([2.7, [1.3, 1.9]], [3.2, devant], [4.2, devant]); const t1 = P.at(-1)[0]; if (V.ou !== 'toi') P.push([t1 + .6, devant]); const t2 = P.at(-1)[0]; if (V.ou === 'rival') P.push([t2 + .5, [sortie[0] > 0 ? 1.6 : -2.5, .9]]); const t3 = P.at(-1)[0]; P.push([t3 + Math.hypot(sortie[0], 1) / 3.2, sortie]);
      let q = P.at(-1)[1], cap = V.ou === 'rival' ? PI : 0, marche = false; for (let j = 1; j < P.length; j++) if (u < P[j][0]) { const [ta0, A0] = P[j - 1], [tb, B0] = P[j], f = (u - ta0) / (tb - ta0); q = [A0[0] + (B0[0] - A0[0]) * f, A0[1] + (B0[1] - A0[1]) * f]; const dx = B0[0] - A0[0], dz = B0[1] - A0[1]; marche = Math.hypot(dx, dz) > .05; cap = marche ? Math.atan2(dx, dz) : PI; break; }
      p.g.position.set(q[0], 0, q[1]); if (!marche && V.ou !== 'toi' && u > t1 && u < t2) cap = PI + Math.sin((u - t1) * 22) * .55; vers(p, cap, dt); const g = mains[C.indexOf(p)], nb = V.ou === 'toi' ? (A > 1 && u < 4.2 ? 1 : A) : 0; if (u > 2.2 && nb && g.children.length !== nb) { g.clear(); for (let j = 0; j < nb; j++) { const c = new T.Group(); caisse(c, D, 0, 0); c.position.y = j * .34; g.add(c); } } p.faire(marche ? (V.ou === 'non' ? 'walk' : 'walk') : g.children.length ? 'holding-both' : 'idle', marche ? 1.5 : 1); p.mix.update(dt); if (V.ou !== 'rival' && u > P.at(-1)[0] - .05) p.g.visible = false; else p.g.visible = true;
    },
    argent(f, flash, dt) { const k = Math.max(.001, f) * 30; or.scale.setScalar(or.scale.x + (Math.min(k, 45) * .026 - or.scale.x) * (1 - Math.exp(-dt * 6))); pieces.visible = flash > 0 && flash < .6; pieces.position.y = 1 + flash * .9; pieces.rotation.y = flash * 9; },
    vendeur(n, dt) { E.faire(n); vers(E, 0, dt); E.mix.update(dt); for (const p of R) { p.faire('idle'); p.mix.update(dt); } },
    tete(i) { const g = ordre[i].g; v.set(g.position.x, 1.5, g.position.z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, g.visible]; },
    ecran(x, y, z) { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
    dessiner() { r.render(s, cam); },
  };
}

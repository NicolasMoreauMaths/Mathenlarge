// Les quatre autres lieux du quartier : court de tennis, city-stade, bowling et toit. Chacun est construit à la première visite.
import * as T from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import * as S from './scene.js';
import * as D from './dessin.js';

const tl = new T.TextureLoader(), gl = new GLTFLoader(), mods = {}, texs = {}, faits = {};
export const modele = n => mods[n] ??= gl.loadAsync(`modeles/${n}.glb`).then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); return g.scene; });
const image = async (n, rx, ry, srgb) => { const t = (await (texs[n] ??= tl.loadAsync(`images/${n}.webp`))).clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
const mat = async (n, rx, ry, o = {}) => new T.MeshStandardMaterial({ map: await image(n, rx, ry, 1), normalMap: await image(n + '_n', rx, ry), roughness: .8, ...o });
const taille = (o, h, axe = 'y') => { const b = new T.Box3().setFromObject(o); o.scale.multiplyScalar(h / (b.max[axe] - b.min[axe])); b.setFromObject(o); o.position.y -= b.min.y; const g = new T.Group(); o.position.x -= (b.min.x + b.max.x) / 2; o.position.z -= (b.min.z + b.max.z) / 2; g.add(o); return g; };
export const objet = async (n, h, axe) => taille((await modele(n)).clone(true), h, axe);
const toile = (w, h, f) => { const [c, g] = D.toile(w, h); f(g, w, h); return D.tex(c); };
const acier = new T.MeshStandardMaterial({ color: '#9a94aa', metalness: .8, roughness: .4 }), blanc = new T.MeshStandardMaterial({ color: '#f4f0ff', emissive: '#fff', emissiveIntensity: .35, roughness: .6 });
function groupe() {
  const g = new T.Group(); g.visible = false; S.scene.add(g);
  g.pose = (geo, m, x, y, z, o = {}) => { const e = new T.Mesh(geo, m); e.position.set(x, y, z); e.castShadow = o.ombre ?? true; e.receiveShadow = o.recoit ?? true; g.add(e); return e; };
  g.sol = (w, h, m, x, y, z) => { const e = g.pose(new T.PlaneGeometry(w, h), m, x, y, z, { ombre: false }); e.rotation.x = -Math.PI / 2; return e; };
  g.mettre = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  g.halo = (c, x, y, z, s, sy) => { const h = S.halo(c, x, y, z, s, sy); g.add(h); return h; };
  return g;
}
const ciel = async (g, coul, z, w = 90, y = 14, h = 34, n = 'ville') => { const m = new T.MeshBasicMaterial({ map: await image(n, 1, 1, 1), fog: false, color: coul, toneMapped: false }); g.pose(new T.PlaneGeometry(w, h), m, 0, y, z, { ombre: false, recoit: false }); return m; };
async function grille(g, x0, z0, n, angle, k = 1.5) { const s = await modele('modular_chainlink_fence'); let post, pan; s.traverse(o => { if (/fence_post$/.test(o.name)) post ??= o; if (/fence_double/.test(o.name)) pan ??= o; }); for (let i = 0; i < n; i++) { const f = new T.Group(); for (const [o, dx] of [[pan, 1], [post, -1]]) if (o) { const c = o.clone(); c.position.set(dx, 0, 0); f.add(c); } f.scale.y = k; f.traverse(o => { o.castShadow = false; }); g.mettre(f, x0 + Math.cos(angle) * 2 * i, 0, z0 - Math.sin(angle) * 2 * i, angle); } }
export const filetPlan = (w, h, r = 6) => { const t = S.filetTex.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w * r, h * r); t.needsUpdate = true; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, depthWrite: false, color: '#e8e2f6' })); };
const graffiti = (t, coul, w = 1024, h = 320) => toile(w, h, g => { g.textAlign = 'center'; g.lineJoin = 'round'; g.font = '210px "Wet Paint"'; const k = Math.min(1, (w - 90) / g.measureText(t).width); g.translate(w / 2, h * .72); g.scale(k, k); for (const [e, c] of [[52, '#120c1c'], [28, '#fff']]) { g.lineWidth = e; g.strokeStyle = c; g.strokeText(t, 0, 0); } const d = g.createLinearGradient(0, -180, 0, 40); d.addColorStop(0, coul[0]); d.addColorStop(1, coul[1]); g.fillStyle = d; g.fillText(t, 0, 0); });

// --- le court de tennis de la rue Haute : résine bleue entre des conteneurs
export const COURT = { l: 8.1, p: 6, col: 2.7, rang: 2.9 };
async function tennis() {
  const g = groupe(), c = COURT; g.sol(60, 60, await mat('piste', 9, 9, { color: '#7d4fa8', roughness: .85 }), 0, 0, 0); g.sol(c.l + 1.5, c.p * 2 + 1.6, await mat('piste', 2, 4, { color: '#3f86c9' }), 0, .006, 0);
  const lig = (w, h, x, z) => g.sol(w, h, blanc, x, .012, z); for (const s of [-1, 1]) { lig(.08, c.p * 2, s * c.l / 2, 0); lig(c.l + .08, .1, 0, s * c.p); lig(c.l, .06, 0, s * (c.p - c.rang)); } lig(.06, (c.p - c.rang) * 2, 0, 0);
  const f = filetPlan(c.l + .8, .92, 5); f.scale.y = .75; g.mettre(f, 0, .35, 0); g.pose(new T.BoxGeometry(c.l + .8, .09, .03), blanc, 0, .71, 0); for (const s of [-1, 1]) g.pose(new T.CylinderGeometry(.05, .06, .85, 12), acier, s * (c.l / 2 + .4), .42, 0);
  await grille(g, -9, -10, 10, 0, .8); for (const s of [-1, 1]) await grille(g, s * 8.2, 9.6, 10, Math.PI / 2, 1.2);
  const box = [['#e0563f', -7.2, 0, -15.5, .06], ['#2f9d8f', 1.4, 0, -15.8, -.03], ['#e8a52b', 10, 0, -15.3, .05], ['#4a62c9', -3, 3.05, -15.7, -.05], ['#c9417f', 6, 3.05, -15.6, .04]]; for (const [col, x, y, z, a] of box) { const o = await objet('conteneur', 3.05), m = await mat('conteneur', 1, 1, { color: col }); o.traverse(q => { if (q.isMesh) q.material = new T.MeshStandardMaterial({ color: col, roughness: .6, metalness: .25 }); }); g.mettre(o, x, y, z, a); }
  g.pose(new T.PlaneGeometry(6.4, 2), new T.MeshStandardMaterial({ map: graffiti('DEDANS ?', ['#ffe14d', '#ff4d8d']), transparent: true, roughness: .8 }), 1.4, 1.75, -14.02, { ombre: false });
  for (const [x, z] of [[-7.6, -8.6], [7.6, -8.6], [-7.7, 2], [7.7, 2]]) { const l = await objet('street_lamp_01', 5.6); g.mettre(l, x, 0, z, 0); g.halo('#fff0c9', x, 5.35, z, 2.2); }
  g.mettre(await objet('bac', .7), -5.1, 0, -9); g.mettre(await objet('bac', .7), 5.1, 0, -9); const b = await objet('modular_street_seating', .85); g.mettre(b, -6.6, 0, 1.2, Math.PI / 2);
  // la machine à balles des défis
  const m = new T.Group(), noir = new T.MeshStandardMaterial({ color: '#2a2438', roughness: .5, metalness: .4 }), or = new T.MeshStandardMaterial({ color: '#ffb21f', roughness: .5 }); for (const [geo, ma, x, y, z] of [[new T.BoxGeometry(.8, .9, .8), or, 0, .65, 0], [new T.CylinderGeometry(.55, .3, .5, 24, 1, true), noir, 0, 1.32, 0], [new T.CylinderGeometry(.17, .17, .5, 20), noir, 0, .8, .5], [new T.CylinderGeometry(.16, .16, .1, 18), noir, -.42, .16, .2], [new T.CylinderGeometry(.16, .16, .1, 18), noir, .42, .16, .2]]) { const e = new T.Mesh(geo, ma); e.material.side = T.DoubleSide; e.position.set(x, y, z); e.castShadow = true; if (y === .8) e.rotation.x = Math.PI / 2; if (y === .16) e.rotation.z = Math.PI / 2; m.add(e); } g.mettre(m, 0, 0, -6.2); m.visible = false; g.machine = m;
  await ciel(g, '#ffffff', -44, 90, 14, 40, 'rue'); g.lumiere = { fond: '#f0916e', brume: ['#e58a78', 26, 70], sol: [-9, 15, 12], cible: [0, 0, -1], angle: .62, coul: '#ffd9a8', force: 520, ciel: '#ffc9b0', terre: '#5a3a6a', amb: 1.05, points: [['#ffd49a', 30, -6, 5, -6, 12], ['#ffd49a', 30, 6, 5, -6, 12], ['#ff5a8d', 26, -7, 2, 3, 12], ['#ffb04d', 26, 7, 2, 3, 12]] };
  g.public = [[-6.9, -2], [6.9, -3], [-6.9, -4.6], [6.9, -.6], [-6.8, 3.2], [6.8, .8], [-4, -9.4], [3.6, -9.4], [-2.4, -9.5], [2.2, -9.4], [6.9, 3], [-7, -.6]]; return g;
}

// --- le city-stade : but, gazon synthétique et mur de parpaings
export const BUT = { pas: .64, h: 2.5, bout: 5.5 };
async function foot() {
  const g = groupe(), X = BUT.bout * BUT.pas; g.sol(50, 50, await mat('herbe', 14, 14, { color: '#3fa04e', roughness: .95 }), 0, 0, 4); g.sol(50, 6, await mat('sol', 9, 2, { color: '#6a6480' }), 0, .005, -5.4);
  const lig = (w, h, x, z) => g.sol(w, h, blanc, x, .014, z); lig(24, .1, 0, 0); lig(11, .1, 0, 4.2); for (const s of [-1, 1]) lig(.1, 4.2, s * 5.5, 2.1); const pt = g.pose(new T.CircleGeometry(.13, 24), blanc, 0, .016, 5.6); pt.rotation.x = -Math.PI / 2;
  const po = (w, h, x, y) => { const e = g.pose(new T.CylinderGeometry(.07, .07, h || w, 16), blanc, x, y, 0); if (!h) e.rotation.z = Math.PI / 2; return e; }; po(0, BUT.h, -X - .07, BUT.h / 2); po(0, BUT.h, X + .07, BUT.h / 2); po(X * 2 + .28, 0, 0, BUT.h);
  const f = filetPlan(X * 2, 2.62, 4); f.position.set(0, 1.22, -1.05); f.rotation.x = .33; g.add(f); g.filet = f; for (const s of [-1, 1]) { const c = filetPlan(1.5, 2.45, 4); c.position.set(s * X, 1.22, -.72); c.rotation.y = Math.PI / 2; g.add(c); }
  // la droite graduée, sur la barre
  const pl = g.pose(new T.BoxGeometry(X * 2 + .5, .52, .06), new T.MeshStandardMaterial({ color: '#17131f', roughness: .7 }), 0, BUT.h + .42, 0); g.barre = pl; for (let n = -5; n <= 5; n++) { const e = new T.Mesh(new T.PlaneGeometry(.52, .39), new T.MeshBasicMaterial({ map: D.nombreTex(String(n).replace('-', '−')), transparent: true, depthWrite: false })); e.position.set(n * BUT.pas, BUT.h + .47, .05); g.add(e); g.pose(new T.BoxGeometry(.03, .16, .05), blanc, n * BUT.pas, BUT.h + .2, .04); }
  const mur = g.pose(new T.PlaneGeometry(34, 5), await mat('parpaing', 12, 1.8, { color: '#b7a8d8' }), 0, 2.5, -4.6); mur.castShadow = false; for (const [t, x, c, w] of [['DANS LE TROU', -8.6, ['#35d9e6', '#7a5cff'], 5.6], ['CITY', 7.6, ['#ffe14d', '#22b573'], 5]]) g.pose(new T.PlaneGeometry(w, w * .3125), new T.MeshStandardMaterial({ map: graffiti(t, c), transparent: true }), x, 2.7, -4.56, { ombre: false });
  await grille(g, -14, -4.4, 14, 0, 1); g.children.slice(-14).forEach(o => { o.position.y = 5; }); for (const s of [-1, 1]) await grille(g, s * 7.4, 9, 7, Math.PI / 2, 1.4);
  for (const s of [-1, 1]) { const l = await objet('street_lamp_01', 6.4); g.mettre(l, s * 6.6, 0, -3.8); g.halo('#dff1ff', s * 6.6, 6.1, -3.7, 3); } g.mettre(await objet('modular_street_seating', .85), 6.2, 0, 1.8, -Math.PI / 2);
  await ciel(g, '#7f8fe0', -30, 70, 13, 26); g.lumiere = { fond: '#1a2350', brume: ['#232c5e', 22, 60], sol: [5, 13, 13], cible: [0, 0, 1], angle: .66, coul: '#e6f2ff', force: 400, ciel: '#a9c4ff', terre: '#1f4a34', amb: .9, points: [['#dff1ff', 34, -5.6, 5.4, -2, 15], ['#dff1ff', 34, 5.6, 5.4, -2, 15], ['#35d9e6', 30, -7, 2, 4, 12], ['#7a5cff', 30, 7, 2, 4, 12]] };
  g.public = [[-6.2, 1.2], [6.6, 3.2], [-6.4, 2.8], [6.4, .2], [-5.4, -2.6], [5.3, -2.7], [-6.6, 4.4], [6.7, 4.8], [-4.4, -3.2], [4.3, -3.2], [-6.2, -.4]]; return g;
}

// --- le bowling, dans l'ancien garage : pistes cirées et néons
export const PISTE = { l: 2.5, z0: 6, z1: -8 };
async function bowling() {
  const g = groupe(), p = PISTE; g.sol(30, 34, await mat('sol', 8, 9, { color: '#4a3f70', roughness: .6 }), 0, 0, 0);
  const lame = await mat('lame', 1.4, 7, { color: '#ffd9a6', roughness: .22, envMapIntensity: 1.6 }), rig = new T.MeshStandardMaterial({ color: '#15111f', roughness: .35, metalness: .5 });
  for (const x of [0, -4.1, 4.1]) { const b = g.pose(new T.BoxGeometry(p.l, .1, p.z0 - p.z1), lame, x, .05, (p.z0 + p.z1) / 2, { ombre: false }); for (const s of [-1, 1]) { g.pose(new T.BoxGeometry(.34, .06, p.z0 - p.z1), rig, x + s * (p.l / 2 + .2), .03, (p.z0 + p.z1) / 2, { ombre: false }); const n = new T.Mesh(new T.CapsuleGeometry(.025, p.z0 - p.z1, 4, 8), new T.MeshBasicMaterial({ color: new T.Color(s * (x ? -1 : 1) < 0 ? '#ff2d87' : '#35d9e6').multiplyScalar(2) })); n.rotation.x = Math.PI / 2; n.position.set(x + s * (p.l / 2 + .42), .1, (p.z0 + p.z1) / 2); g.add(n); } for (let i = -2; i <= 2; i++) { const t = new T.Mesh(new T.ConeGeometry(.09, .34, 3), new T.MeshBasicMaterial({ color: '#8a3b12' })); t.scale.z = .02; t.rotation.x = -Math.PI / 2; t.position.set(x + i * .42, .104, 1.2 + Math.abs(i) * .35); g.add(t); } }
  g.sol(30, 6, await mat('lame', 8, 2, { color: '#c9a07a', roughness: .3 }), 0, .012, p.z0 + 3);
  for (const x of [-4.1, 4.1]) for (const [a, b] of [[0, 0], [-.42, -.7], [.42, -.7], [-.84, -1.4], [0, -1.4], [.84, -1.4]]) g.mettre(await objet('quille', 1.3), x + a, .1, -5.4 + b);
  // la fosse et son fronton
  const noir = new T.MeshStandardMaterial({ color: '#0c0914', roughness: .9 }); g.pose(new T.PlaneGeometry(14, 2.6), noir, 0, 1.3, p.z1 - 1.5); const fr = toile(2048, 420, (c, w, h) => { const d = c.createLinearGradient(0, 0, w, 0); d.addColorStop(0, '#3a1366'); d.addColorStop(.5, '#d61567'); d.addColorStop(1, '#0f6f86'); c.fillStyle = d; c.fillRect(0, 0, w, h); c.globalAlpha = .25; c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(i * 90 - 60, h); c.lineTo(i * 90, 0); c.lineTo(i * 90 + 26, 0); c.lineTo(i * 90 - 34, h); c.fill(); } c.globalAlpha = 1; c.textAlign = 'center'; c.lineJoin = 'round'; c.font = '250px "Wet Paint"'; c.lineWidth = 40; c.strokeStyle = '#17131f'; c.strokeText('LE GARAGE', w / 2, 305); c.fillStyle = '#ffd23f'; c.fillText('LE GARAGE', w / 2, 305); });
  g.pose(new T.PlaneGeometry(14, 2.85), new T.MeshStandardMaterial({ map: fr, emissive: '#fff', emissiveMap: fr, emissiveIntensity: .55 }), 0, 3.6, p.z1 - .6, { ombre: false }); for (const x of [-6.1, -2.05, 2.05, 6.1]) g.pose(new T.BoxGeometry(.28, 2.3, 1.2), rig, x, 1.15, p.z1 - .7);
  for (const s of [-1, 1]) { const m = g.pose(new T.PlaneGeometry(22, 6), await mat('rideau', 9, 2.4, { color: '#6d5fa6', metalness: .3 }), s * 7.4, 3, 0); m.rotation.y = -s * Math.PI / 2; m.castShadow = false; for (let i = 0; i < 3; i++) { const n = new T.Mesh(new T.CapsuleGeometry(.05, 2.6, 4, 8), new T.MeshBasicMaterial({ color: new T.Color(['#ff2d87', '#ffd23f', '#35d9e6'][i]).multiplyScalar(2.2) })); n.position.set(s * 7.2, 3, -5 + i * 4); n.rotation.x = .5 * s; g.add(n); g.halo(['#ff2d87', '#ffd23f', '#35d9e6'][i], s * 7.1, 3, -5 + i * 4, 3.4); } }
  g.pose(new T.PlaneGeometry(15, 6), await mat('rideau', 6, 2.4, { color: '#40376a' }), 0, 6, p.z1 - 1.6); for (const s of [-1, 1]) g.mettre(await objet('canape', .95), s * 5.4, 0, 7, s > 0 ? -2.2 : 2.2 - Math.PI / 2 + 1);
  g.lumiere = { fond: '#120c22', brume: ['#1a1030', 24, 50], sol: [2.5, 11, 9], cible: [0, 0, -3], angle: .6, coul: '#ffe3c9', force: 560, ciel: '#b79bff', terre: '#3a1a3a', amb: 1.15, points: [['#ff2d87', 60, -5.5, 3, -2, 14], ['#35d9e6', 60, 5.5, 3, -2, 14], ['#ffd9b0', 46, 0, 3.4, -5.2, 10], ['#a884ff', 34, 0, 4, 6, 12]] };
  g.public = [[-3.5, 6.8], [3.6, 7], [-4.6, 5.6], [4.8, 5.8], [-6.3, 4.4], [6.3, 4.6], [-2.9, 7.9], [6.2, 2.6], [-6.4, 2.8]]; return g;
}

// --- le toit de la tour Sud, au coucher du soleil
export const TIR = { z: -8.5, y: 2.05, l: 8.4, h: 2.3 };
async function arc() {
  const g = groupe(); g.sol(24, 26, await mat('sol', 6, 7, { color: '#c98f86', roughness: .9 }), 0, 0, -1); g.sol(5, 3.4, await mat('deck', 2, 1.4, { color: '#ffd2a6' }), 0, .02, 5.6);
  const bord = await mat('parpaing', 9, .5, { color: '#d9a59a' }); g.pose(new T.BoxGeometry(24, .9, .4), bord, 0, .45, -12.6); for (const s of [-1, 1]) g.pose(new T.BoxGeometry(.4, .9, 26), bord, s * 9.4, .45, -1);
  for (const s of [-1, 1]) { const c = await objet('cible', 1.75); g.mettre(c, s * 6.6, 0, -9.2, -s * .35 + Math.PI * 0); } g.mettre(await objet('antenne', 5), -7.6, 0, -11.2, .6); g.mettre(await objet('antenne', 4), 8.2, 0, -6, 2); for (const [x, z] of [[-8.2, -3], [8.2, -1.4], [-8.3, 1.6]]) g.mettre(await objet('bac', .75), x, 0, z, Math.PI / 2);
  // chevalet du grand panneau
  const bois = await mat('deck', .4, 2, { color: '#e8b27a' }); for (const s of [-1, 1]) { const m = g.pose(new T.BoxGeometry(.2, TIR.y + TIR.h / 2 + .35, .2), bois, s * (TIR.l / 2 + .05), (TIR.y + TIR.h / 2 + .35) / 2, TIR.z - .16); const e = g.pose(new T.BoxGeometry(.16, 3.1, .16), bois, s * (TIR.l / 2 + .05), 1.35, TIR.z - .95); e.rotation.x = .5; } g.pose(new T.BoxGeometry(TIR.l + .4, TIR.h + .3, .16), bois, 0, TIR.y, TIR.z - .1);
    await ciel(g, '#ffffff', -46, 84, 6.5, 33, 'toits'); const so = g.halo('#ffc27a', -3, 6, -44, 26); so.material.opacity = .45; g.lumiere = { fond: '#ff9d6e', brume: ['#f39a7a', 24, 80], sol: [-7, 12, 11], cible: [0, 1, -2], angle: .7, coul: '#ffcf96', force: 430, ciel: '#ffc2a0', terre: '#6a3a5a', amb: 1.0, points: [['#ffb765', 30, -6, 4, -5, 12], ['#ffb765', 30, 6, 4, -5, 12], ['#ff5a8d', 20, -6, 3, 4, 12], ['#ffd9a0', 34, 0, 4, -6, 9]] };
  g.public = [[-5.6, -4], [5.8, -4.6], [-6.4, -1.4], [6.4, -1.8], [-7, 1], [7.2, 1.4], [-5, -7], [5.2, -7.4]]; return g;
}

const FAIRE = { tennis, foot, bowling, arc }; let ici = null;
export const prechauffer = n => faits[n] ??= FAIRE[n]();
let voulu = 0;
export async function aller(n) { const j = ++voulu, g = await prechauffer(n); if (j !== voulu) return g; quitter(); ici = g; S.cageVisible(false); g.visible = true; S.eclairer(g.lumiere); return g; }
export function quitter() { voulu++; if (!ici) return; ici.visible = false; ici = null; S.cageVisible(true); }
export const lieu = () => ici;

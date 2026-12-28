import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ColladaLoader } from 'three/addons/loaders/ColladaLoader.js';

const r = new T.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
r.toneMapping = T.NoToneMapping; r.setClearColor(0, 0);
const gl = new GLTFLoader(), tl = new T.TextureLoader(), cache = {};
const ph = async id => (cache[id] ??= await gl.loadAsync(`/dl/ph/${id}/${id}.gltf`)).scene.clone(true);
const tex = async (n, srgb, rx = 1, ry = 1) => { const t = await tl.loadAsync(`/dl/tex/${n}.jpg`); if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16; return t; };
let graine = 7; const al = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
const boite = o => { o.updateMatrixWorld(true); return new T.Box3().setFromObject(o, true); };

/* ---- Cuisson ---- */
function cuire(nom, groupe, { pxm = 24, marge = 0.3, y0, h, x0, l, K = 44, ombre = 1 } = {}) {
  const s = new T.Scene(); s.add(groupe);
  const b = boite(groupe);
  const X0 = x0 ?? b.min.x - marge, X1 = l ? X0 + l : b.max.x + marge, Y0 = y0 ?? b.min.y - marge, Y1 = h ? Y0 + h : b.max.y + marge;
  const SS = 2, W = Math.round((X1 - X0) * pxm) * SS, H = Math.round((Y1 - Y0) * pxm) * SS;
  const cam = new T.OrthographicCamera(X0, X1, Y1, Y0, 0, 2000); cam.position.z = b.max.z + 100;
  const R = b.getSize(new T.Vector3()).length() / 2 + 2, C = b.getCenter(new T.Vector3());
  const maillages = []; groupe.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; maillages.push([o, o.material]); } });
  const jeu = f => maillages.forEach(([o, m]) => { o.material = Array.isArray(m) ? m.map(x => f(x, o)) : f(m, o); });
  const tampon = () => new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 });
  const A = tampon(), acc = new Float32Array(W * H * 4), lu = new Uint16Array(W * H * 4);
  const lire = rt => { r.readRenderTargetPixels(rt, 0, 0, W, H, lu); return lu; };
  const F = T.DataUtils.fromHalfFloat, demi = new Float32Array(65536); for (let i = 0; i < 65536; i++) demi[i] = F(i);
  // 1. couleur × lumière du ciel (ombres douces : beaucoup de directions)
  jeu(m => { const n = new T.MeshLambertMaterial({ map: m.map, color: m.color, normalMap: m.normalMap, normalScale: m.normalScale, side: T.DoubleSide, alphaTest: m.alphaTest || (m.transparent ? 0.3 : 0), vertexColors: m.vertexColors }); if (m.userData.vitre) { n.map = null; n.color.set('#101826'); } return n; });
  const sol = new T.DirectionalLight('#fff', Math.PI); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 4 * R }); s.add(sol, sol.target); sol.target.position.copy(C);
  let poids = 0;
  for (let k = 0; k < K; k++) {
    const u = (k + 0.5) / K, phi = k * 2.399963, y = 1 - 1.25 * u, q = Math.sqrt(Math.max(0, 1 - y * y));
    const d = new T.Vector3(q * Math.cos(phi), y, q * Math.sin(phi)); if (d.z < -0.35) continue;
    sol.position.copy(C).addScaledVector(d, 2 * R); r.setRenderTarget(A); r.clear(); r.render(s, cam);
    const p = 0.5 + 0.5 * y; poids += p * 0.5; const t = lire(A); for (let i = 0; i < acc.length; i += 4) { acc[i] += p * demi[t[i]]; acc[i + 1] += p * demi[t[i + 1]]; acc[i + 2] += p * demi[t[i + 2]]; if (!k) acc[i + 3] = demi[t[i + 3]]; else acc[i + 3] = Math.max(acc[i + 3], demi[t[i + 3]]); }
  }
  s.remove(sol);
  // 2. relief, vu de face
  jeu(m => { const n = new T.MeshNormalMaterial({ normalMap: m.normalMap, normalScale: m.normalScale, side: T.DoubleSide });
    if (m.map && (m.alphaTest || m.transparent)) n.onBeforeCompile = h => { h.uniforms.tA = { value: m.map }; h.vertexShader = h.vertexShader.replace('void main() {', 'varying vec2 vA; void main() { vA = uv;'); h.fragmentShader = h.fragmentShader.replace('void main() {', 'uniform sampler2D tA; varying vec2 vA; void main() { if (texture2D(tA, vA).a < 0.3) discard;'); };
    return n; });
  r.setRenderTarget(A); r.clear(); r.render(s, cam); const nor = Float32Array.from(lire(A), v => demi[v]);
  // 3. ce qui s'allume (fenêtres, lanternes) : un numéro par vitre
  jeu((m, o) => new T.MeshBasicMaterial({ color: m.userData.vitre ? new T.Color(0, 0, o.userData.feu ?? (o.userData.feu = 0.3 + 0.7 * al())) : 0, side: T.DoubleSide, map: (m.alphaTest ? m.map : null) , alphaTest: m.alphaTest || 0 }));
  r.setRenderTarget(A); r.clear(); r.render(s, cam); const feu = Float32Array.from(lire(A), v => demi[v]);
  r.setRenderTarget(null);
  // Deux fois trop grand au départ, puis réduit : contours nets sans escalier
  const w = W / SS, hh = H / SS, c1 = new ImageData(w, hh), c2 = new ImageData(w, hh), g = v => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    let R0 = 0, G0 = 0, B0 = 0, A0 = 0, N0 = 0, N1 = 0, N2 = 0, E = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const q = ((H - 1 - (y * SS + j)) * W + x * SS + i) * 4; R0 += acc[q]; G0 += acc[q + 1]; B0 += acc[q + 2]; const a = acc[q + 3]; A0 += a; N0 += nor[q] * a; N1 += nor[q + 1] * a; N2 += nor[q + 2] * a; E += feu[q + 2]; }
    const n = SS * SS, a = A0 / n, o = (y * w + x) * 4, f = a > 0.001 ? 1 / (A0 * poids) : 0;
    c1.data[o] = Math.min(255, g(R0 * f)); c1.data[o + 1] = Math.min(255, g(G0 * f)); c1.data[o + 2] = Math.min(255, g(B0 * f)); c1.data[o + 3] = 255 * a;
    c2.data[o] = a > 0.001 ? 255 * N0 / A0 : 128; c2.data[o + 1] = a > 0.001 ? 255 * N1 / A0 : 128; c2.data[o + 2] = 255 * E / n; c2.data[o + 3] = 255;
  }
  const png = d => { const c = document.createElement('canvas'); c.width = w; c.height = hh; c.getContext('2d').putImageData(d, 0, 0); return c.toDataURL('image/png'); };
  A.dispose(); maillages.forEach(([o, m]) => { o.material = m; });
  return { nom, x0: X0, y0: Y0, l: X1 - X0, h: Y1 - Y0, c: png(c1), n: png(c2) };
}

/* ---- Maisons du port : modules de façade ---- */
const TEINTES = ['#e8b48a', '#e7c9a0', '#d98e73', '#efe0c2', '#c9705c', '#e9c27a', '#b9c4c0', '#e3a79a', '#f0e8da', '#cf9a63', '#a8b6c4', '#dcb8a0'];
const VOLETS = ['#7fa39a', '#5d7fa0', '#8a5a48', '#6f8a5c', '#c9c2b4', '#4d6a78'];
// L'enduit du modèle est en brique orange : on garde sa matière, en gris clair, pour choisir la couleur
let enduit; function gris(t) { if (enduit) return enduit; const i = t.image, c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), D = d.data; let m = 0; for (let k = 0; k < D.length; k += 4) m += (D[k] + D[k + 1] + D[k + 2]) / 3; m /= D.length / 4; for (let k = 0; k < D.length; k += 4) { const v = 215 + ((D[k] + D[k + 1] + D[k + 2]) / 3 - m) * 0.75; D[k] = D[k + 1] = D[k + 2] = v; } x.putImageData(d, 0, 0); enduit = new T.CanvasTexture(c); enduit.colorSpace = T.SRGBColorSpace; enduit.flipY = t.flipY; enduit.wrapS = enduit.wrapT = t.wrapS; enduit.anisotropy = 16; return enduit; }
async function maison(n) {
  graine = 1000 + n * 77; const kit = await ph('modular_urban_apartments_facade'), N = {}; kit.traverse(o => { N[o.name.replace('modular_urban_apartments_facade_', '')] = o; });
  const g = new T.Group(), cols = [2, 3, 2, 4, 3, 2, 3, 4, 2, 3, 3, 2][n], etages = [3, 4, 5, 3, 3, 4, 5, 4, 3, 5, 2, 2][n];
  const mats = {}; const mat = m => mats[m.name] ??= (() => { const c = m.clone(); if (/plaster/.test(m.name)) { c.map = gris(m.map); c.color = new T.Color(TEINTES[n]).multiplyScalar(1.15); } if (/objects/.test(m.name)) c.color = new T.Color(VOLETS[n % 6]).lerp(new T.Color('#fff'), 0.35); if (/glass/.test(m.name)) { c.userData.vitre = true; c.transparent = false; c.map = null; } return c; })();
  const pose = (nom, x, y, ay) => { const src = N[nom]; if (!src) throw Error(nom); const c = src.clone(true); c.traverse(o => { if (o.isMesh) { o.material = mat(o.material); o.userData = {}; } }); c.position.set(x, y, 0); g.add(c); if (ay !== undefined) { const b = boite(c); c.position.y += ay - b.min.y; } return c; };
  const larg = N['wall_standard_standard_01'], bb = (() => { const c = larg.clone(true); c.position.set(0, 0, 0); return boite(c); })();
  const dx = -bb.min.x; let y = 0;
  for (let i = 0; i < cols; i++) pose('base_standard_01', dx + 3 * i, 0, 0); y = 0.75;
  const type = ['small', 'double', 'large'][n % 3];
  for (let e = 0; e < etages; e++) {
    for (let i = 0; i < cols; i++) {
      const X = dx + 3 * i; let w, o;
      if (e === 0) { const p = (i === n % cols); [w, o] = p ? ['wall_door_centered_large_01', 'door_centered_large_01'] : al() < 0.5 ? ['wall_door_centered_small_01', 'door_centered_small_01'] : ['wall_window_centered_large_01', 'window_centered_large_01']; }
      else { const v = e === etages - 1 ? 2 : 1 + (n % 2); [w, o] = e === 1 && n % 2 ? [`wall_door_window_small_0${3 + (n % 2)}`, `door_window_small_0${3 + (n % 2)}`] : [`wall_window_centered_${type}_0${v}`, `window_centered_${type}_0${v}`]; }
      pose(w, X, y); pose(o, X, y);
      if (e < etages) pose('cornice_standard_standard_01', X, 0, y + 2.9);
    }
    y += 3;
  }
  for (let i = 0; i < cols; i++) pose('crown_standard_standard_01', dx + 3 * i, 0, y);
  y += 0.78; const L = cols * 3;
  // Le corps derrière la façade et le toit de tuiles
  const mur = new T.Mesh(new T.BoxGeometry(L - 0.02, y - 0.1, 6), new T.MeshStandardMaterial({ color: TEINTES[n] })); mur.position.set(L / 2, y / 2 - 0.1, -3.9); g.add(mur);
  if (n % 4 !== 3) {
    const t = ['clay_roof_tiles', 'clay_roof_tiles_02', 'roof_tiles_14', 'clay_roof_tiles_03'][n % 4], c = await tex(t + '_c', 1, L / 3, 1.3), no = await tex(t + '_n', 0, L / 3, 1.3), hh = await tex(t + '_h', 0, L / 3, 1.3);
    const p = new T.PlaneGeometry(L + 0.5, 4.2, Math.round(L * 24), 90), m = new T.MeshStandardMaterial({ map: c, normalMap: no }), im = hh.image, cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0); const D = cx.getImageData(0, 0, im.width, im.height).data;
    const P = p.attributes.position, U = p.attributes.uv; for (let i = 0; i < P.count; i++) { const u = ((U.getX(i) * L / 3) % 1), v = 1 - ((U.getY(i) * 1.3) % 1); P.setZ(i, 0.16 * D[(Math.min(im.height - 1, v * im.height | 0) * im.width + Math.min(im.width - 1, u * im.width | 0)) * 4] / 255); } p.computeVertexNormals();
    const toit = new T.Mesh(p, m); toit.rotation.x = -Math.PI / 2 + 0.62; toit.position.set(L / 2, y + 1.05, -1.45); g.add(toit);
    if (n % 3 === 0) { const ch = new T.Mesh(new T.BoxGeometry(0.9, 1.9, 0.7), new T.MeshStandardMaterial({ map: await tex('defense_wall_c', 1, 0.4, 0.8), normalMap: await tex('defense_wall_n', 0, 0.4, 0.8) })); ch.position.set(L * 0.72, y + 1.9, -2.2); g.add(ch); }
  }
  return g;
}
const chemins = new T.LoadingManager(); chemins.setURLModifier(u => /\.(jpg|png)$/.test(u) ? '/dl/zip/harbour/3td_Harbor_Pack_Ready/game/art/shapes/FreeHarborProps/SplitRock_01/' + u.split('/').pop() : u);
async function phare() {
  const g = (await new ColladaLoader(chemins).loadAsync('/dl/zip/harbour/3td_Harbor_Pack_Ready/game/art/shapes/FreeHarborProps/SplitRock_01/SplitRock_01.DAE')).scene;
  const o = new T.Group(); o.add(g); const jeter = [];
  g.traverse(m => { if (m.isMesh && /col|lod|bounds|nulldetail/i.test(m.name) && !/^3td/.test(m.name)) jeter.push(m); });
  window.noms = []; g.traverse(m => { if (m.isMesh) { const b = boite(m); window.noms.push([m.name, m.parent.name, [].concat(m.material).map(x => x.name), b.min.toArray(), b.max.toArray()]); } });
  return o;
}
const enX = (o, a = Math.PI / 2) => { const g = new T.Group(); o.rotation.y = a; g.add(o); return g; };
const noms = async (id, p) => { const g = await ph(id), N = {}; g.traverse(o => { if (o.name) N[o.name.replace(p, '')] = o; }); return N; };
const vitres = (g, re) => g.traverse(o => { if (o.isMesh && re.test(o.material.name)) { o.material = o.material.clone(); o.material.userData.vitre = true; o.material.transparent = false; o.userData.feu = 1; } });
const vert = g => { g.traverse(o => { if (o.isMesh) o.material.alphaTest = o.material.alphaTest || (o.material.transparent ? 0.4 : 0); }); return g; };
const pieces = async (id, re) => { const g = await ph(id); g.traverse(o => { if (o.isMesh && !re.test(o.name)) o.visible = false; }); return g; };
const planches = async (u, v) => new T.MeshStandardMaterial({ map: await tex('brown_planks_07_c', 1, u, v), normalMap: await tex('brown_planks_07_n', 0, u, v), color: '#b9a184' });
const S = {
  async phare() { const g = await phare(); await new Promise(f => setTimeout(f, 1500)); return [g, { pxm: 26, x0: boite(g).min.x - 0.2, l: 9.2 }]; },
  async navire1() { return [await ph('dutch_ship_medium'), { pxm: 40 }]; },
  async navire2() { return [await ph('dutch_ship_large_01'), { pxm: 30 }]; },
  async navire3() { return [enX(await ph('ship_pinnace')), { pxm: 26 }]; },
  async bouee() { const g = await ph('ocean_buoy'); return [g, { pxm: 110, marge: 0.05 }]; },
  async balise() { return [await ph('lateral_sea_marker'), { pxm: 44, marge: 0.05 }]; },
  async lampadaire() { const g = await ph('street_lamp_01'); g.traverse(o => { if (o.isMesh && /glass|bulb/.test(o.material.name)) { o.material = o.material.clone(); o.material.userData.vitre = true; o.material.transparent = false; } }); return [g, { pxm: 60, marge: 0.05 }]; },
  async falaise1() { return [await ph('coastal_cliff_01'), { pxm: 16, K: 26 }]; },
  async falaise2() { return [await ph('namaqualand_cliff_02'), { pxm: 24, K: 26 }]; },
  async rocher() { return [await ph('coast_rocks_05'), { pxm: 90, K: 26, marge: 0.05 }]; },
  async olivier1() { return [vert(await ph('island_tree_01')), { pxm: 60, K: 20, marge: 0.05 }]; },
  async olivier2() { return [vert(await ph('island_tree_02')), { pxm: 60, K: 20, marge: 0.05 }]; },
  async camera() { return [await ph('vintage_video_camera'), { pxm: 900, marge: 0.004 }]; },
  async caisse() { return [await ph('wooden_military_crate'), { pxm: 110, marge: 0.02 }]; },
  async banc() { return [await pieces('modular_street_seating', /./, 1, 0), { pxm: 60, marge: 0.05 }]; },
  async lanterne() { const g = await ph('wooden_lantern_01'); vitres(g, /glass/); return [g, { pxm: 260, marge: 0.02 }]; },
  async projecteur() { const g = await ph('flood_lights'); return [g, { pxm: 60, marge: 0.05 }]; },
  // Une citadelle pour coiffer la colline
  async citadelle() {
    const kit = await noms('modular_fort_01', 'modular_fort_01_'), g = new T.Group();
    const pose = (n, x, y, z, a = 0, e = 1) => { const c = new T.Group(), m = kit[n].clone(true); m.position.set(0, 0, 0); m.rotation.y = a; c.add(m); const b = boite(c), k = b.getCenter(new T.Vector3()); m.position.set(-k.x, -b.min.y, -k.z); c.position.set(x, y, z); c.scale.setScalar(e); g.add(c); };
    const q = Math.PI / 2;
    pose('tower_round', -26, 0, 0); pose('wall_thick_straight_01', -12, 0, 0, q); pose('wall_thin_gate_01', -2, 0, 0.5, q, 1.08); pose('wall_thick_straight_02', 8.5, 0, 0, q); pose('wall_thick_straight_01', 22, 0, 0, q); pose('tower_round', 34, -1, 1, 1);
    pose('wall_thick_straight_02', -8, 5.4, -9, q); pose('wall_thick_straight_01', 6, 5.4, -9, q); pose('tower_round', 17, 4.4, -10, 2); pose('tower_round', -3, 9, -20, 0.6, 0.8);
    pose('wall_thin_straight_01', 28, 3.6, -9, q);
    return [g, { pxm: 18, K: 30 }];
  },
  // Pile du pont : des murs de fort empilés, une arche en haut
  async pile() {
    const kit = await noms('modular_fort_01', 'modular_fort_01_'), g = new T.Group();
    const pose = (n, x, y, z, a, sx, sy, sz) => { const c = new T.Group(), m = kit[n].clone(true); m.position.set(0, 0, 0); m.rotation.y = a; c.add(m); const b = boite(c), k = b.getCenter(new T.Vector3()); m.position.set(-k.x, -b.min.y, -k.z); c.position.set(x, y, z); c.scale.set(sx, sy, sz); g.add(c); };
    const mur = new T.MeshStandardMaterial({ map: await tex('defense_wall_c', 1, 1.6, 7), normalMap: await tex('defense_wall_n', 0, 1.6, 7) });
    const fut = (x, y, l, h, p) => { const m = new T.Mesh(new T.BoxGeometry(l, h, p), mur); m.position.set(x, y + h / 2, 0); g.add(m); };
    fut(0, 0, 5.2, 9, 5); fut(0, 9, 4.6, 0.7, 4.6); fut(0, 9.7, 3.9, 17, 4); fut(0, 26.7, 4.7, 0.8, 4.8); fut(0, 27.5, 4.1, 1.4, 4.2); fut(0, 28.9, 4.9, 0.7, 5);
    return [g, { pxm: 24, K: 30, marge: 0.1 }];
  },
  async quai() {
    const g = new T.Group(), L = 24, c = await tex('defense_wall_c', 1, L / 5, 0.62), n = await tex('defense_wall_n', 0, L / 5, 0.62);
    const m = new T.Mesh(new T.BoxGeometry(L, 3, 4), new T.MeshStandardMaterial({ map: c, normalMap: n, color: '#cfc8bd' })); m.position.set(L / 2, -0.1, -2); g.add(m);
    const c2 = await tex('defense_wall_c', 1, L / 2, 0.4), n2 = await tex('defense_wall_n', 0, L / 2, 0.4);
    const b = new T.Mesh(new T.BoxGeometry(L, 0.35, 4.3), new T.MeshStandardMaterial({ map: c2, normalMap: n2, color: '#efe6d8' })); b.position.set(L / 2, 1.55, -2); g.add(b);
    const p = new T.Mesh(new T.BoxGeometry(L, 0.5, 0.4), new T.MeshStandardMaterial({ map: c2, normalMap: n2, color: '#e6dccb' })); p.position.set(L / 2, 1.95, -0.5); g.add(p);
    const p2 = new T.Mesh(new T.BoxGeometry(L, 0.14, 0.62), new T.MeshStandardMaterial({ map: c2, color: '#f3ecdf' })); p2.position.set(L / 2, 2.26, -0.5); g.add(p2);
    return [g, { pxm: 30, x0: 0, l: L, y0: -1.4, h: 3.74, K: 30 }];
  },
  // Ponton des tirs : planches, caisses et mortiers (de vrais tuyaux d'acier)
  async barge() {
    const g = new T.Group(), kit = await noms('modular_wooden_pier', 'modular_wooden_pier_'), tuy = await noms('modular_industrial_pipes_01', 'modular_industrial_pipes_01_'), caisse = await ph('wooden_military_crate'), c2 = await ph('wooden_crate_01'), lan = await ph('wooden_lantern_01');
    const pose = (o, x, y, z, a = 0, e = 1, rz = 0) => { const c = new T.Group(), m = o.clone(true); m.position.set(0, 0, 0); m.rotation.y = a; c.add(m); const b = boite(c), k = b.getCenter(new T.Vector3()); m.position.set(-k.x, -b.min.y, -k.z); c.position.set(x, y, z); c.scale.setScalar(e); c.rotation.z = rz; g.add(c); return c; };
    const bois = await planches(2.6, 1), h = 0.62, pont = new T.Mesh(new T.BoxGeometry(6, 0.16, 3), bois); pont.position.set(0, h - 0.08, 0); g.add(pont);
    const bord = new T.Mesh(new T.BoxGeometry(6.2, 0.3, 0.12), bois); bord.position.set(0, h - 0.2, 1.5); g.add(bord);
    const tonneau = await ph('wine_barrel_01'); for (let i = 0; i < 6; i++) { const c = pose(tonneau, -2.5 + i, -0.45, 0.9, 0, 1); c.children[0].rotation.set(0, 0, Math.PI / 2); const q = boite(c), e = q.getCenter(new T.Vector3()); c.children[0].position.x -= e.x - (-2.5 + i); c.position.y += -0.42 - q.min.y; }
    [-1.05, -0.62, 0.62, 1.05].forEach((x, i) => pose(tuy.pipe01, x, h, 0.2 + (i % 2) * 0.25, i, 1.35)); pose(tuy.pipe02, 0, h, 0.1, 0, 1.05);
    pose(caisse, -2.1, h, 0.4, 0.12, 1.15); pose(c2, 2.15, h, 0.4, -0.2, 1.25); vitres(lan, /glass/); pose(lan, 2.1, h + 0.42, 0.4, 0.3, 1.5);
    return [g, { pxm: 90, marge: 0.06 }];
  },
  async tablier() {
    const g = new T.Group(), bois = await planches(6, 0.5), L = 12, bo = (l, h, p, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(l, h, p), bois); m.position.set(x, y, z); g.add(m); };
    bo(L, 0.5, 4, L / 2, 0.25, 0); bo(L, 0.18, 4.4, L / 2, 0.6, 0); bo(L, 0.12, 0.14, L / 2, 1.75, 2); bo(L, 0.08, 0.1, L / 2, 1.25, 2);
    for (let i = 0; i < 6; i++) { bo(0.16, 1.2, 0.16, 1 + 2 * i, 1.2, 2.02); bo(0.3, 0.7, 4.2, 1 + 2 * i, -0.1, 0); }
    return [g, { pxm: 36, marge: 0, x0: 0, l: L }];

  },
};
for (let i = 0; i < 12; i++) S['maison' + i] = async () => [await maison(i), { pxm: 26, marge: 0.3 }];
window.faire = async nom => { const [g, o] = await S[nom](); return cuire(nom, g, o); };
window.T = T; window.pret = true;
export { T, cuire, ph, tex, S, boite, enX, al };

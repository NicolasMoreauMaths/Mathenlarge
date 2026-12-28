// Fabrique modeles/habitants.glb : les habitants (Kenney, Mini Characters), les bateaux (Watercraft Kit) et la fontaine (Fantasy Town Kit)
// et le téléviseur de Plan A (Furniture Kit), les autos (Car Kit),
// le manège (Coaster Kit) et la grue (Factory Kit), tous CC0.
// La palette de Kenney passe dans les sommets, et chaque sommet retient son os (0 corps, 1-2 jambes, 3-4 bras, 5 tête) :
// le jeu les fait marcher lui-même, par centaines, sans squelette à calculer.
//   node atelier/habitants.mjs dossier_mini_characters dossier_watercraft dossier_fantasy_town dossier_furniture dossier_car dossier_coaster dossier_factory
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { weld, simplifyPrimitive, prune, dedup, reorder, quantize } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp'; import { statSync, readFileSync } from 'node:fs';
const [, , PERSOS, BATEAUX, BOURG, MEUBLES, AUTOS, FETE, USINE] = process.argv; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('habitants'), mat = doc.createMaterial('habitants');
const cartes = {}, carte = async (d) => cartes[d] ??= await sharp(`${d}/Textures/colormap.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const OS = { root: 0, torso: 0, 'leg-left': 1, 'leg-right': 2, 'arm-left': 3, 'arm-right': 4, head: 5 };
const lin = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
async function lire(dossier, fichier, garder = () => true) {
  const d = await io.read(`${dossier}/${fichier}.glb`), c = await carte(dossier), s = { pos: [], nor: [], col: [], os: [], piv: null }; const skin = d.getRoot().listSkins()[0];
  if (skin) { s.piv = {}; for (const j of skin.listJoints()) s.piv[j.getName()] = j.getWorldTranslation(); }
  for (const n of d.getRoot().listNodes()) {
    const mesh = n.getMesh(); if (!mesh || !garder(mesh.getName())) continue; const m = n.getSkin() ? [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] : n.getWorldMatrix(), J = n.getSkin()?.listJoints().map((j) => OS[j.getName()] ?? 0);
    for (const p of mesh.listPrimitives()) {
      const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), JO = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), I = p.getIndices(), nb = I ? I.getCount() : P.getCount();
      for (let i = 0; i < nb; i++) {
        const k = I ? I.getScalar(i) : i, a = P.getElement(k, []), b = N.getElement(k, []), u = U.getElement(k, []);
        s.pos.push([0, 1, 2].map((r) => m[r] * a[0] + m[4 + r] * a[1] + m[8 + r] * a[2] + m[12 + r])); const q = [0, 1, 2].map((r) => m[r] * b[0] + m[4 + r] * b[1] + m[8 + r] * b[2]), L = Math.hypot(...q) || 1; s.nor.push(q.map((v) => v / L));
        const x = Math.min(c.info.width - 1, Math.floor((u[0] % 1 + 1) % 1 * c.info.width)), y = Math.min(c.info.height - 1, Math.floor((u[1] % 1 + 1) % 1 * c.info.height)), o = (y * c.info.width + x) * 3; s.col.push([lin(c.data[o]), lin(c.data[o + 1]), lin(c.data[o + 2])]);
        let os = 0; if (JO && J) { const j = JO.getElement(k, []), w = W.getElement(k, []); os = J[j[w.indexOf(Math.max(...w))]]; } s.os.push(os);
      }
    }
  } return s;
}
const tourner = (s, os, piv, a, axe) => { const c = Math.cos(a), n = Math.sin(a), [i, j] = axe === 'x' ? [1, 2] : [0, 1]; s.os.forEach((o, k) => { if (o !== os) return; const p = s.pos[k], q = s.nor[k], u = p[i] - piv[i], v = p[j] - piv[j]; p[i] = piv[i] + u * c - v * n; p[j] = piv[j] + u * n + v * c; const x = q[i], y = q[j]; q[i] = x * c - y * n; q[j] = x * n + y * c; }); };
/** Triangle par triangle, est-ce un vêtement ? Les mains donnent la teinte de la peau ; ce qui n'est ni peau, ni gris, sous le cou, se recolore. */
const teinte = (c) => { const g = c.map((v) => (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)), M = Math.max(...g), m = Math.min(...g), d = M - m, h = !d ? 0 : M === g[0] ? ((g[1] - g[2]) / d + 6) % 6 : M === g[1] ? (g[2] - g[0]) / d + 2 : (g[0] - g[1]) / d + 4; return [h / 6, M ? d / M : 0, M]; };
function habiller(s) {
  let bas = 9, main = [0]; s.os.forEach((o, i) => { if ((o === 3 || o === 4) && s.pos[i][1] < bas) { const t = teinte(s.col[i]); if (t[0] < .12 && t[1] > .25) { bas = s.pos[i][1]; main = t; } } }); s.ha = [];
  for (let i = 0; i < s.pos.length; i += 3) { const c = [0, 1, 2].map((k) => (s.col[i][k] + s.col[i + 1][k] + s.col[i + 2][k]) / 3), t = teinte(c), d = Math.abs(t[0] - main[0]), v = s.os[i] !== 5 && t[1] > .3 && t[2] > .2 && Math.min(d, 1 - d) > .03 ? 1 : 0; s.ha.push(v, v, v); }
}
function ajouter(nom, s) {
  const acc = (t, a) => doc.createAccessor().setType(t).setArray(new Float32Array(a.flat())).setBuffer(buf); const prim = doc.createPrimitive().setMaterial(mat).setAttribute('POSITION', acc('VEC3', s.pos)).setAttribute('NORMAL', acc('VEC3', s.nor)).setAttribute('COLOR_0', acc('VEC4', s.col.map((c, i) => [...c, (s.os[i] + (s.ha?.[i] ? 8 : 0)) / 15])));
  scene.addChild(doc.createNode(nom).setMesh(doc.createMesh(nom).addPrimitive(prim)));
}
let pivots = null;
for (const n of ['female-a', 'female-b', 'female-c', 'female-d', 'female-e', 'female-f', 'male-a', 'male-b', 'male-c', 'male-d', 'male-e', 'male-f', 'male-g', 'worker', 'robot']) {
  const s = await lire(PERSOS, `character-${n}`), p = s.piv; pivots ??= p; for (const k in p) if (Math.hypot(...p[k].map((v, i) => v - pivots[k][i])) > .02) console.log('pivot différent', n, k, p[k], pivots[k]);
  // Les bras le long du corps : c'est la pose de repos.
  const br = n === 'female-a' ? 1.42 : 1.15; tourner(s, 3, p['arm-left'], -br, 'z'); tourner(s, 4, p['arm-right'], br, 'z'); habiller(s); ajouter(n, s);
  if (n === 'female-f') { const j = { pos: [], nor: [], col: [], os: [], ha: [] }; for (const x of [-.215, .215]) s.pos.forEach((q, i) => { j.pos.push([q[0] + x, q[1], q[2]]); j.nor.push(s.nor[i]); j.col.push(s.col[i]); j.os.push(0); j.ha.push(s.ha[i]); }); ajouter('jumelles', j); }
  if (n === 'female-b') { tourner(s, 1, p['leg-left'], -1.45, 'x'); tourner(s, 2, p['leg-right'], -1.45, 'x'); s.os = s.os.map((o) => (o === 5 ? 5 : o === 3 || o === 4 ? o : 0)); const f = await lire(PERSOS, 'wheelchair'); f.ha = f.os.map(() => 0); for (const k of ['pos', 'nor', 'col', 'os', 'ha']) s[k] = s[k].concat(f[k]); ajouter('fauteuil', s); }
}
console.log('pivots', JSON.stringify(Object.fromEntries(Object.entries(pivots).map(([k, v]) => [k, v.map((x) => +x.toFixed(4))]))));
for (const b of ['boat-tug-a', 'boat-sail-a', 'boat-fishing-small']) ajouter(b, await lire(BATEAUX, b)); ajouter('fontaine', await lire(BOURG, 'fountain-round-detail', (n) => !n.includes('ignore')));
{ // Le téléviseur n'existe qu'en OBJ
  const L = readFileSync(`${MEUBLES}/televisionVintage.obj`, 'utf8').split('\n').map((l) => l.trim().split(/\s+/)), M = {}; let k = ''; for (const l of readFileSync(`${MEUBLES}/televisionVintage.mtl`, 'utf8').split('\n').map((l) => l.trim().split(/\s+/))) { if (l[0] === 'newmtl') k = l[1]; if (l[0] === 'Kd') M[k] = l.slice(1, 4).map(Number); }
  console.log('télé', JSON.stringify(M)); const V = [], N = [], s = { pos: [], nor: [], col: [], os: [] }; for (const l of L) { if (l[0] === 'v') V.push(l.slice(1, 4).map(Number)); if (l[0] === 'vn') N.push(l.slice(1, 4).map(Number)); if (l[0] === 'usemtl') k = l[1]; if (l[0] === 'f') { const f = l.slice(1).map((x) => x.split('/').map(Number)); for (let i = 1; i < f.length - 1; i++) for (const q of [f[0], f[i], f[i + 1]]) { const v = V[q[0] - 1], n = N[q[2] - 1]; s.pos.push([-v[0], v[1], -v[2]]); s.nor.push([-n[0], n[1], -n[2]]); s.col.push(M[k]); s.os.push(0); } } } ajouter('tele', s);
  // Plan A en ville : le corps d'un robot, et ce téléviseur pour tête.
  const c = await lire(PERSOS, 'character-robot'), p = c.piv; tourner(c, 3, p['arm-left'], -1.15, 'z'); tourner(c, 4, p['arm-right'], 1.15, 'z'); const a = { pos: [], nor: [], col: [], os: [] }; for (let i = 0; i < c.pos.length; i += 3) if (c.os[i] !== 5) for (let k = i; k < i + 3; k++) for (const n in a) a[n].push(c[n][k]);
  const X = s.pos.map((q) => q[0]), m = Math.min(...X), K = .5 / (Math.max(...X) - m), Z = s.pos.map((q) => q[2]), z = (Math.min(...Z) + Math.max(...Z)) / 2, w = (Math.min(...X) + Math.max(...X)) / 2, av = (Math.max(...Z) - z) * K - .02;
  s.pos.forEach((q, i) => { a.pos.push([(q[0] - w) * K, .345 + q[1] * K, (q[2] - z) * K]); a.nor.push(s.nor[i]); a.col.push(s.col[i]); a.os.push(5); });
  const carre = (x, y, l, h, c) => { for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { a.pos.push([x + i * l, y + j * h, av]); a.nor.push([0, 0, 1]); a.col.push(c); a.os.push(5); } }; carre(-.142, .525, .021, .03, [1, .045, .014]); carre(.0, .525, .021, .03, [1, .045, .014]); carre(-.07, .45, .07, .008, [.007, .008, .014]); ajouter('plan-a', a); }
for (const a of ['taxi', 'delivery', 'sedan', 'tractor-shovel']) ajouter(a, await lire(AUTOS, a));
{ // Les montagnes russes : des tronçons de 4, chacun monte ou descend d'un cran
  const m = { pos: [], nor: [], col: [], os: [] }, plat = await lire(FETE, 'coaster-steel-straight'), cote = await lire(FETE, 'coaster-steel-straight-hill-complete'), pied = await lire(FETE, 'support-large'); let y = 0; const L = [0, 1, 1, 0, -1, -1, 1, -1, 0];
  const poser = (s, f, g) => { for (let i = 0; i < s.pos.length; i++) { m.pos.push(f(s.pos[i])); m.nor.push(g(s.nor[i])); m.col.push(s.col[i]); m.os.push(0); } };
  L.forEach((p, i) => { const z = i * 4 - L.length * 2; if (p < 0) y--; poser(p ? cote : plat, p < 0 ? (q) => [-q[0], q[1] + y + 1.5, z + 4 - q[2]] : (q) => [q[0], q[1] + y + 1.5, z + q[2]], p < 0 ? (n) => [-n[0], n[1], -n[2]] : (n) => n); if (p > 0) y++; const h = y + .5; poser(pied, (q) => [q[0] * .7, q[1] * h, z + 4 + q[2] * .7], (n) => n); }); ajouter('manege', m); }
for (const w of ['coaster-train', 'coaster-train-front', 'stall-food', 'stall-drinks']) ajouter(w, await lire(FETE, w)); ajouter('grue', await lire(USINE, 'crane', (n) => !/arm/.test(n))); { const a = await lire(USINE, 'crane', (n) => /arm/.test(n)); a.pos.forEach((q) => { q[1] -= 3.003; }); ajouter('grue-bras', a); }
await doc.transform(weld()); for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: /taxi|deliv|sedan|tractor/.test(m.getName()) ? .22 : /manege/.test(m.getName()) ? .35 : .5, error: /taxi|deliv|sedan|tractor/.test(m.getName()) ? .03 : .012, lockBorder: false });
await doc.transform(prune({ keepAttributes: true }), dedup(), weld(), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 12, quantizeNormal: 8, quantizeColor: 8 }));
for (const m of doc.getRoot().listMeshes()) console.log(m.getName(), m.listPrimitives()[0].getAttribute('POSITION').getCount(), m.listPrimitives()[0].getIndices().getCount() / 3);
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER }); const f = new URL('../modeles/habitants.glb', import.meta.url).pathname; await io.write(f, doc); console.log(Math.round(statSync(f).size / 1024) + ' Ko');

// Fabrique modeles/*.glb : robots et machines allégés, et la ville (Kenney) réduite à quatre rôles de couleur par sommet
// (mur, détail, vitre, accent), que le jeu recolore selon l'heure du quartier.
//   node atelier/modeles.mjs dossier_des_glb dossier_kenney_commercial dossier_kenney_industriel dossier_kenney_train dossier_kenney_suburban dossier_kenney_routes
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { resample, prune, dedup, quantize, reorder, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import { statSync } from 'node:fs';
const [, , GLB, COM, IND, TRAIN, SUB, ROUTES] = process.argv; await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const sortie = new URL('../modeles/', import.meta.url).pathname;
async function ecrire(doc, nom, anime) {
  await doc.transform(...(anime ? [resample({ tolerance: 1e-3 })] : []), prune({ keepAttributes: true }), dedup(), weld(), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeWeight: 8, quantizeColor: 8 }));
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  await io.write(sortie + nom + '.glb', doc); console.log(nom, Math.round(statSync(sortie + nom + '.glb').size / 1024) + ' Ko');
}
for (const [f, nom] of [['Mike', 'mike'], ['Leela', 'leela'], ['George', 'george'], ['Stan', 'stan'], ['crawler', 'rampant'], ['lobber', 'mortier'], ['blaster', 'tireur'], ['drone', 'drone'], ['roller', 'blinde']]) await ecrire(await io.read(`${GLB}/${f}.glb`), nom, true);

// ── La ville ──
let ville, buf, scene, mat; const ouvrir = (n) => { ville = new Document(); buf = ville.createBuffer(); scene = ville.createScene(n); mat = ville.createMaterial(n); }; ouvrir('ville');
const cartes = {}; const carte = async (d) => cartes[d] ??= await sharp(`${d}/Textures/colormap.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
/** rôle d'une couleur Kenney : [ombre du mur, vitre, accent] */
function role(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0, v = mx / 255;
  if (b === mx && s > .3) return [v, 1, 0];                               // bleus et violets : vitres
  if (b === mx && s > .12 && v > .85) return [1, .8, 0];                  // bleu très clair : vitre éclairée
  if (s > .55 && (r === mx && g < 130 || g === mx)) return [v, 0, 1];     // stores, arbres : accent
  if (s < .3 && v < .75) return [.35 + v * .55, 0, 0];                    // gris : détail
  return [.86 + v * .14, 0, 0];                                           // murs
}
async function ajouter(dossier, fichier, nom) {
  const d = await io.read(`${dossier}/${fichier}.glb`), c = await carte(dossier), pos = [], nor = [], col = [];
  for (const n of d.getRoot().listNodes()) {
    const mesh = n.getMesh(); if (!mesh) continue; const m = n.getWorldMatrix();
    for (const p of mesh.listPrimitives()) {
      const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices(), nb = I ? I.getCount() : P.getCount();
      for (let i = 0; i < nb; i++) {
        const k = I ? I.getScalar(i) : i, a = P.getElement(k, []), b = N.getElement(k, []), u = U.getElement(k, []);
        pos.push(m[0] * a[0] + m[4] * a[1] + m[8] * a[2] + m[12], m[1] * a[0] + m[5] * a[1] + m[9] * a[2] + m[13], m[2] * a[0] + m[6] * a[1] + m[10] * a[2] + m[14]);
        const q = [m[0] * b[0] + m[4] * b[1] + m[8] * b[2], m[1] * b[0] + m[5] * b[1] + m[9] * b[2], m[2] * b[0] + m[6] * b[1] + m[10] * b[2]], L = Math.hypot(...q) || 1; nor.push(q[0] / L, q[1] / L, q[2] / L);
        const x = Math.min(c.info.width - 1, Math.max(0, Math.floor(u[0] * c.info.width))), y = Math.min(c.info.height - 1, Math.max(0, Math.floor(u[1] * c.info.height))), o = (y * c.info.width + x) * 3;
        col.push(...role(c.data[o], c.data[o + 1], c.data[o + 2]), 1);
      }
    }
  }
  const acc = (t, arr) => ville.createAccessor().setType(t).setArray(new Float32Array(arr)).setBuffer(buf);
  const prim = ville.createPrimitive().setMaterial(mat).setAttribute('POSITION', acc('VEC3', pos)).setAttribute('NORMAL', acc('VEC3', nor)).setAttribute('COLOR_0', acc('VEC4', col));
  scene.addChild(ville.createNode(nom).setMesh(ville.createMesh(nom).addPrimitive(prim)));
}
for (const l of 'abcdefgh') await ajouter(COM, `building-${l}`, `immeuble-${l}`);
for (const l of 'abcde') await ajouter(COM, `building-skyscraper-${l}`, `tour-${l}`);
for (const l of 'abcdefghijklmn') await ajouter(COM, `low-detail-building-${l}`, `loin-${l}`);
for (const l of ['water-tower', 'chimney-large', 'detail-tank-large', 'shipping-container-a', 'windmill']) await ajouter(IND, l, l);
await ajouter(TRAIN, 'train-tram-modern', 'tram');
await ecrire(ville, 'ville', false);

// ── Le quartier à rebâtir ──
if (SUB) {
  ouvrir('quartier'); for (const l of 'abcdefghikmoqst') await ajouter(SUB, `building-type-${l}`, `maison-${l}`);
  for (const l of ['tree-large', 'tree-small', 'planter', 'fence-low']) await ajouter(SUB, l, l);
  for (const l of ['light-curved', 'light-square', 'construction-barrier', 'construction-cone']) await ajouter(ROUTES, l, l);
  for (const l of ['detail-parasol-a', 'detail-parasol-b']) await ajouter(COM, l, l); for (const l of ['shipping-container-b', 'shipping-container-c', 'solar-panel-landscape-group']) await ajouter(IND, l, l);
  await ecrire(ville, 'quartier', false);
}

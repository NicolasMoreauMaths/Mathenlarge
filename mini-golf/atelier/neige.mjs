// Assemble les modèles du parcours de 5e (Holiday Kit de Kenney, CC0). node neige.mjs <dossier GLB du kit> <sortie.glb>
// Mêmes dépendances que modeles.mjs. Le chalet est monté ici, pièce par pièce, puis fondu en un seul objet.
import { NodeIO, Document } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { mergeDocuments, dedup, prune, unpartition, flatten, join, weld } from '@gltf-transform/functions'; import fs from 'fs';
const [, , K, S] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS), D = new Document(); D.createBuffer();
const lire = async n => { const x = await io.read(`${K}/${n}.glb`); x.getRoot().listAnimations().forEach(a => a.dispose()); return x; };
for (const n of 'tree-snow-a tree-snow-b tree-snow-c snowman-hat lantern sled bench snow-pile snow-bunker rocks-large rocks-medium rocks-small'.split(' ')) { const x = await lire(n); x.getRoot().listScenes()[0].setName('nei-' + n); mergeDocuments(D, x); }
// Chalet de 2 cases sur 2, pignon devant : [pièce, x, z, quarts de tour, hauteur]
const F = .5, chalet = [
  ['cabin-doorway', F, F, 0], ['cabin-window-a', -F, F, 0], ['cabin-wall', -F, -F, 2], ['cabin-window-a', F, -F, 2], ['cabin-window-a', F, F, 1], ['cabin-wall', F, -F, 1], ['cabin-wall', -F, F, 3], ['cabin-window-a', -F, -F, 3], ['cabin-door-rotate', F, F, 0],
  ['cabin-corner', -F, F, 0], ['cabin-corner', F, F, 1], ['cabin-corner', F, -F, 2], ['cabin-corner', -F, -F, 3],
  ['cabin-wall-roof', F, F, 0, 1], ['cabin-wall-roof', -F, F + 1, 2, 1], ['cabin-wall-roof', -F, -F, 2, 1], ['cabin-wall-roof', F, -F - 1, 0, 1],
  ['cabin-roof-snow', F, F, 0, 1], ['cabin-roof-snow-chimney', F, -F, 0, 1], ['cabin-roof-snow', -F, F, 2, 1], ['cabin-roof-snow', -F, -F, 2, 1]];
const sc = D.createScene('nei-chalet'), g = D.createNode('chalet'); sc.addChild(g);
for (const [n, x, z, q, y = 0] of chalet) { const s = await lire(n), carte = mergeDocuments(D, s), src = carte.get(s.getRoot().listScenes()[0]), a = q * Math.PI / 4, b = D.createNode(n).setTranslation([x, y, z]).setRotation([0, Math.sin(a), 0, Math.cos(a)]); src.listChildren().forEach(c => b.addChild(c)); src.dispose(); g.addChild(b); }
await D.transform(dedup(), flatten(), join(), prune(), weld(), unpartition()); await io.write(S, D); console.log(D.getRoot().listScenes().map(s => s.getName()).join(' '), D.getRoot().listTextures().length, 'texture', fs.statSync(S).size);

// Assemble les animaux qui traversent le parcours (Cube Pets de Kenney, CC0). node animaux.mjs <dossier GLB du kit> <sortie.glb>
// Mêmes dépendances que modeles.mjs.
import { NodeIO, Document } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { mergeDocuments, dedup, prune, unpartition, flatten, join, weld } from '@gltf-transform/functions'; import fs from 'fs';
const [, , K, S] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS), D = new Document(); D.createBuffer();
for (const n of 'bunny chick hog dog cat parrot monkey pig'.split(' ')) { const x = await io.read(`${K}/animal-${n}.glb`); x.getRoot().listAnimations().forEach(a => a.dispose()); x.getRoot().listScenes()[0].setName('ani-' + n); mergeDocuments(D, x); }
await D.transform(dedup(), flatten(), join(), prune(), weld(), unpartition()); await io.write(S, D); console.log(D.getRoot().listScenes().map(s => s.getName()).join(' '), D.getRoot().listTextures().length, 'texture', fs.statSync(S).size);

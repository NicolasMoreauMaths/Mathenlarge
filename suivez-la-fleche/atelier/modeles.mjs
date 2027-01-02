// Modèles de « Suivez la flèche ! » (Kenney, CC0) : deux fichiers.   node modeles.mjs <cube-pets> <platformer-kit> <holiday-kit> <dossier modeles/>
// Demande @gltf-transform/core, functions et extensions.
import { Document, NodeIO } from '@gltf-transform/core'; import { mergeDocuments, unpartition, prune, dedup, quantize } from '@gltf-transform/functions'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import fs from 'fs';
const [, , P, K, H, S] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const kit = ['block-grass-low', 'block-snow-low', 'block-grass-low-large', 'block-snow-low-large', 'block-moving', 'block-moving-blue', 'pipe', 'spring', 'button-round', 'star', 'tree', 'tree-pine', 'tree-pine-small', 'tree-snow', 'tree-pine-snow', 'tree-pine-snow-small', 'rocks', 'stones', 'flowers', 'flowers-tall', 'mushrooms', 'grass', 'plant', 'crate', 'barrel', 'fence-straight', 'lock'];
const cabane = ['cabin-doorway-center', 'cabin-wall', 'cabin-window-a', 'cabin-roof-snow-point', 'cabin-roof-snow-dormer', 'cabin-wall-roof', 'cabin-wall-roof-center', 'snowman-hat', 'lantern'];
async function lot(sortie, listes) {
  const D = new Document();
  for (const [dossier, noms] of listes) for (const n of noms) { const d = await io.read(`${dossier}/Models/GLB format/${n}.glb`); d.getRoot().listScenes()[0].setName(n.replace('animal-', '')); d.getRoot().listAnimations().forEach(a => a.dispose()); mergeDocuments(D, d); }
  await D.transform(dedup(), prune(), quantize(), unpartition()); await io.write(`${S}/${sortie}`, D); console.log(sortie, fs.statSync(`${S}/${sortie}`).size);
}
await lot('animaux.glb', [[P, fs.readdirSync(P + '/Models/GLB format').filter(f => f.endsWith('.glb')).map(f => f.slice(0, -4))]]);
await lot('decor.glb', [[K, kit], [H, cabane]]);

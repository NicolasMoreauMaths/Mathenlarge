// Modèles du Train du jour : kits de Kenney (CC0) réunis en un fichier. node modeles.mjs <dossier des kits> <sortie.glb>
import { Document, NodeIO } from '@gltf-transform/core';
import { mergeDocuments, unpartition, prune, dedup, quantize, textureCompress } from '@gltf-transform/functions';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import sharp from 'sharp'; import fs from 'fs';
const [, , K, S] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS), D = new Document();
const L = { train: ['railroad-straight', 'railroad-corner-small', 'train-locomotive-a', 'train-locomotive-b', 'train-locomotive-c', 'train-carriage-coal', 'train-locomotive-passenger-a', 'train-locomotive-passenger-b', 'train-tram-classic', 'train-tram-modern', 'train-tram-round', 'train-diesel-a', 'train-diesel-b', 'train-electric-bullet-a', 'train-electric-bullet-b', 'train-electric-bullet-c', 'train-electric-city-a', 'train-electric-city-b', 'train-electric-city-c', 'train-carriage-box', 'train-carriage-lumber', 'train-carriage-tank', 'train-carriage-wood', 'train-carriage-dirt', 'train-carriage-container-red', 'train-carriage-container-blue', 'train-carriage-container-green', 'railroad-straight-skew-left', 'railroad-straight-skew-right'],
  sub: ['building-type-a', 'building-type-c', 'building-type-g', 'building-type-i', 'building-type-o', 'building-type-s', 'planter'],
  nat: ['tree_oak', 'tree_default', 'tree_detailed', 'tree_fat', 'tree_pineRoundA', 'tree_pineDefaultA', 'tree_pineTallA', 'rock_largeB', 'rock_largeD', 'rock_tallA', 'rock_tallB', 'flower_purpleA', 'flower_redA', 'flower_yellowA', 'grass_large', 'plant_bushDetailed', 'log_stackLarge', 'crops_wheatStageB', 'fence_simple', 'ground_riverStraight', 'ground_riverEndClosed', 'ground_riverBend', 'lily_large', 'stump_round', 'tent_smallOpen', 'sign', 'tree_oak_fall', 'tree_default_fall', 'tree_detailed_fall', 'tree_fat_fall', 'tree_palm', 'tree_palmBend', 'tree_palmDetailedShort', 'cactus_short', 'cactus_tall', 'crop_pumpkin', 'bridge_center_stone', 'bridge_side_stone', 'bridge_stone', 'bridge_wood', 'cliff_cave_rock', 'cliff_rock', 'cliff_top_rock', 'cliff_block_rock', 'cliff_blockCave_rock', 'cliff_cornerLarge_rock', 'cliff_corner_rock', 'platform_stone'],
  mini: ['male-a', 'male-b', 'male-c', 'male-d', 'female-a', 'female-b', 'female-c', 'female-d'].map(x => 'character-' + x) };
for (const k in L) for (const n of L[k]) {
  const f = `${K}/${k}/${n}.glb`, d = await io.read(f), r = d.getRoot(), s = r.listScenes()[0];
  if (k === 'mini') { // on garde la pose de repos et la marche : bras et jambes sont des pièces simples
    r.listAnimations().forEach(a => { if (!['idle', 'walk'].includes(a.getName())) a.dispose(); else a.setName(n + ':' + a.getName()); });
  }
  if (k === 'nat') r.listMaterials().forEach(m => m.setMetallicFactor(0).setRoughnessFactor(.9));
  const g = d.createNode(n); s.listChildren().forEach(c => { s.removeChild(c); g.addChild(c); if (c.getName() === n) c.setName('piece'); }); s.addChild(g);
  mergeDocuments(D, d);
}
const r = D.getRoot(), S0 = r.listScenes()[0]; r.listScenes().slice(1).forEach(s => { s.listChildren().forEach(c => S0.addChild(c)); s.dispose(); }); r.setDefaultScene(S0);
await D.transform(dedup(), prune(), quantize(), textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 95 }), unpartition());
await io.write(S, D); console.log(fs.statSync(S).size);

// Prépare les modèles du jeu à partir des paquets de Quaternius (CC0) téléchargés dans <source>.
//   node atelier/modeles.mjs <source>     (dossiers attendus : pirate/, animaux/)
// Résultat : modeles/<nom>.glb (un par personnage) et modeles/couleurs.webp (leur palette commune). Les objets, le village et la nature : atelier/decor.mjs.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, resample, meshopt, simplify, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path';
const S = process.argv[2], D = path.join(import.meta.dirname, '../modeles'); fs.mkdirSync(D, { recursive: true });
await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const GESTES = /^(Death|Duck|HitReact|Idle|Jump|Jump_Idle|Jump_Land|No|Punch|Run|Walk|Wave|Yes|Swim|Swim_Fast|Tentacle_Idle|Tentacle_Poke|Tentacle_Attack2|Gallop|Eating|Idle_2|Jump_toIdle)$/;
// Chaque fichier porte sa propre palette, plus ou moins remplie : on les réunit en une seule de 32 × 32 cases
const PAL = Buffer.alloc(32 * 32 * 3, 255);
async function sansTexture(doc) { for (const t of doc.getRoot().listTextures()) { const b = await sharp(t.getImage()).removeAlpha().toColourspace('srgb').resize(32, 32, { kernel: 'nearest' }).raw().toBuffer(); for (let i = 0; i < b.length; i += 3) if (b[i] + b[i + 1] + b[i + 2] < 760) for (let k = 0; k < 3; k++) PAL[i + k] = b[i + k]; t.dispose(); } }
async function perso(f, nom, taux = 1) {
  const doc = await io.read(path.join(S, f)); await sansTexture(doc);
  for (const n of doc.getRoot().listNodes()) if (/^Weapon/.test(n.getName())) n.dispose();
  for (const a of doc.getRoot().listAnimations()) { const n = a.getName().split('|').pop(); if (!GESTES.test(n)) { a.listChannels().forEach(c => c.dispose()); a.listSamplers().forEach(c => c.dispose()); a.dispose(); } else a.setName(n); }
  const T = [resample(), dedup(), prune({ keepAttributes: true }), weld()]; if (taux < 1) T.push(simplify({ simplifier: MeshoptSimplifier, ratio: taux, error: .004 }));
  await doc.transform(...T, meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(`${D}/${nom}.glb`, doc); console.log(nom, fs.statSync(`${D}/${nom}.glb`).size);
}
for (const [f, n, t] of [['Anne', 'anne'], ['Henry', 'henry'], ['Captain_Barbarossa', 'capitaine'], ['Mako', 'mako'], ['Sharky', 'sharky'], ['Skeleton', 'squelette'], ['Skeleton_Headless', 'sanstete'], ['Shark', 'requin'], ['Tentacle', 'tentacule']]) await perso(`pirate/Characters_${f}.gltf`, n, .6);
await perso('animaux/ShibaInu.gltf', 'chien'); await perso('animaux/Alpaca.gltf', 'alpaga');
await sharp(PAL, { raw: { width: 32, height: 32, channels: 3 } }).webp({ lossless: true }).toFile(D + '/couleurs.webp');

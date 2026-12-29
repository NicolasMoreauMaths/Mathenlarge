// Assemble les golfeurs (Blocky Characters), leurs tenues, les balles et drapeaux à gagner et les machines des trous finals. Tout vient de Kenney, CC0.
// node bonus.mjs <blocky-characters> <food-kit> <pirate-kit> <castle-kit> <coaster-kit> <dossier modeles/> (dossiers « Models/GLB format » des kits)
import { NodeIO, Document } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { mergeDocuments, dedup, prune, unpartition, weld, resample } from '@gltf-transform/functions'; import fs from 'fs'; import sharp from 'sharp';
const [, , P, F, M, C, R, S] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
// Les dix-huit personnages ont le même corps : un seul modèle, et une image par tenue
const g = await io.read(`${P}/character-a.glb`), GARDE = ['idle', 'walk', 'sprint', 'emote-yes', 'emote-no']; g.getRoot().listAnimations().forEach(a => { if (!GARDE.includes(a.getName())) a.dispose(); }); g.getRoot().listMaterials().forEach(m => m.setBaseColorTexture(null)); g.getRoot().listTextures().forEach(t => t.dispose());
await g.transform(resample(), dedup(), prune({ keepAttributes: true }), weld(), unpartition()); await io.write(`${S}/golfeur.glb`, g); fs.mkdirSync(`${S}/tenues`, { recursive: true });
for (const n of 'bcdefghiklmopqr') await sharp(`${P}/Textures/texture-${n}.png`).resize(512).webp({ quality: 86 }).toFile(`${S}/tenues/${n}.webp`);
const D = new Document(); D.createBuffer();
for (const [d, pre, noms] of [[F, 'bal-', 'orange coconut watermelon pumpkin cabbage tomato'], [M, 'mer-', 'cannon-ball cannon-mobile ship-pirate-large flag-pirate-high'], [C, 'fort-', 'siege-catapult flag-wide flag-pennant'], [R, 'huit-', 'coaster-steel-looping coaster-steel-straight coaster-steel-straight-hill-beginning coaster-steel-straight-hill-end support-large support-large-bottom']]) for (const n of noms.split(' ')) { const x = await io.read(`${d}/${n}.glb`); x.getRoot().listScenes()[0].setName(pre + n); x.getRoot().listAnimations().forEach(a => a.dispose()); mergeDocuments(D, x); }
await D.transform(dedup(), prune({ keepAttributes: true }), weld(), unpartition()); await io.write(`${S}/bonus.glb`, D);
for (const f of ['golfeur.glb', 'bonus.glb']) console.log(f, fs.statSync(`${S}/${f}`).size); console.log(D.getRoot().listTextures().length, 'textures');

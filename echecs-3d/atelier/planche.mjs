// Étape 3 des médailles : toutes sur une seule planche (8 par ligne), dans l'ordre de MEDAILLES (jeu_echecs.html).
//   node atelier/planche.mjs dossier_de_travail      (depuis echecs-3d/)
import { readFileSync } from "node:fs";
import sharp from "sharp";
const T = process.argv[2], C = 208, L = readFileSync("../jeu_echecs.html", "utf8").match(/MEDAILLES='([^']+)'/)[1].split(" ");
const images = await Promise.all(L.map(async (n, i) => ({ input: await sharp(`${T}/${n}.png`).resize(C, C, { kernel: "lanczos3" }).png().toBuffer(), left: i % 8 * C, top: (i >> 3) * C })));
const { size } = await sharp({ create: { width: 8 * C, height: 4 * C, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(images).webp({ quality: 80, alphaQuality: 90, effort: 6 }).toFile("../deco/echecs-medailles.webp");
console.log(L.length, "médailles,", Math.round(size / 1024), "Ko");

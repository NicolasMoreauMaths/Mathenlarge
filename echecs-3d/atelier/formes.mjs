// Étape 1 des médailles : les dessins de game-icons.net (paquet npm @iconify-json/game-icons) deviennent des images noir et blanc.
//   node atelier/formes.mjs icons.json dossier_de_travail
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
const [, , SOURCE, SORTIE] = process.argv, I = JSON.parse(readFileSync(SOURCE, "utf8")).icons;
const FORMES = { etoile: "round-star", livre: "white-book", club: "castle", coupe: "laurels-trophy", diamant: "cut-diamond", flamme: "flame", fusee: "rocket", diplome: "graduate-cap", roi: "chess-king", mains: "shaking-hands", sablier: "hourglass", drapeau: "flying-flag", prise: "unplugged", arrivee: "checkered-flag", boussole: "compass", puzzle: "jigsaw-piece", reussi: "check-mark" };
for (const [nom, icone] of Object.entries(FORMES)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512"><rect width="512" height="512" fill="#000"/><g color="#fff" fill="#fff">${I[icone].body}</g></svg>`;
  writeFileSync(`${SORTIE}/${nom}.gris`, await sharp(Buffer.from(svg)).flatten().greyscale().raw().toBuffer());
}
console.log(Object.keys(FORMES).join(" "));

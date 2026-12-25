// Étape 3 : prépare ce que la page télécharge (modeles/*.glb allégés, images/*.webp en deux tailles).
//   node atelier/images.mjs dossier_de_travail
import { mkdirSync, statSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, quantize, reorder, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";

const T = process.argv[2], JEU = join(dirname(fileURLToPath(import.meta.url)), "..");
const M = join(JEU, "modeles"), I = join(JEU, "images"); mkdirSync(M, { recursive: true }); mkdirSync(I, { recursive: true });
const NOMS = { K: "King", Q: "Queen", B: "Bishop", N: "Knight", R: "Castle", P: "Pawn_Body" };

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const n of ["marbre", "bois", "plateau"]) {
  const d = await io.read(`${T}/${n}.glb`);
  await d.transform(weld(), dedup(), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }), prune());
  await io.write(join(M, `${n}.glb`), d);
}

const TAILLES = [["g", 1024], ["p", 512]];           // g = ordinateur, p = téléphone
/** Lit une image en RVB brut, lui applique f(r, v, b, k) et la garde pour la sortie. */
async function brut(f, cote = 1024) { const { data } = await sharp(f).removeAlpha().toColourspace("srgb").resize(cote, cote).raw().toBuffer({ resolveWithObject: true }); return data; }
async function sort(data, nom, qualite, tailles = TAILLES, cote = 1024) {
  for (const [s, t] of tailles) await sharp(data, { raw: { width: cote, height: cote, channels: 3 } }).resize(t, t, { kernel: "lanczos3" }).webp({ quality: qualite, effort: 6 }).toFile(join(I, `${nom}-${s}.webp`));
}
const borne = x => Math.max(0, Math.min(255, Math.round(x)));

for (const [t, n] of Object.entries(NOMS)) {
  const orm = await brut(`${T}/${n}_White_orm.jpeg`);
  for (const [c, nom] of [["w", "White"], ["b", "Black"]]) {
    const d = await brut(`${T}/${n}_${nom}_couleur.jpeg`);
    for (let k = 0; k < d.length; k += 3) {
      const or = orm[k + 2] / 255, r = d[k] / 255, v = d[k + 1] / 255, b = d[k + 2] / 255; let R, V, B;
      if (c === "w") {                              // marbre gris-brun éclairci : les Blancs doivent être clairs au premier coup d'œil
        const e = x => 1 - (1 - x) ** 2.5; R = e(r) * 1.0; V = e(v) * .985; B = e(b) * .955;
      } else {                                      // malachite un peu plus profonde : les Noirs restent sombres
        const g = Math.max(0, v - r); R = r * .82; V = v * (g > .06 ? .74 : .84); B = b * .82;
      }
      const m = or > .5 ? 1 : or < .2 ? 0 : (or - .2) / .3;     // l'or garde sa couleur
      d[k] = borne(255 * (R * (1 - m) + Math.min(1, r * 1.28) * m)); d[k + 1] = borne(255 * (V * (1 - m) + v * 1.06 * m)); d[k + 2] = borne(255 * (B * (1 - m) + b * .8 * m));
    }
    await sort(d, `marbre-${t}-${c}`, 82);
  }
  await sort(orm, `marbre-${t}-orm`, 74);
  await sort(await brut(`${T}/${n}_White_relief.jpeg`), `marbre-${t}-relief`, 82);

  for (const [c, nom] of [["w", "blanc"], ["b", "noir"]]) {
    const d = await brut(`${T}/bois_${t}_${nom}.png`);
    for (let k = 0; k < d.length; k += 3) {
      const r = d[k] / 255, v = d[k + 1] / 255, b = d[k + 2] / 255;
      if (c === "w") { d[k] = borne(255 * r * 1.0); d[k + 1] = borne(255 * v * .97); d[k + 2] = borne(255 * b * .86); }       // buis miel
      else { d[k] = borne(255 * r * .70); d[k + 1] = borne(255 * v * .62); d[k + 2] = borne(255 * b * .58); }                 // palissandre
    }
    await sort(d, `bois-${t}-${c}`, 82);
  }
  await sort(await brut(`${T}/bois_${t}_creux.png`), `bois-${t}-creux`, 70);
}

/** Matière des cases en gris, de moyenne constante : la couleur vient du choix de l'élève (classique, vert, bleu, bois). */
async function grain(f, zone, nom, contraste) {
  let s = sharp(f).removeAlpha(); if (zone) s = sharp(await s.extract(zone).toBuffer());
  const { data } = await s.greyscale().resize(512, 512, { fit: "fill" }).toColourspace("b-w").raw().toBuffer({ resolveWithObject: true });
  let m = 0; for (const x of data) m += x; m /= data.length;
  const d = Buffer.alloc(data.length * 3); for (let k = 0; k < data.length; k++) d[3 * k] = d[3 * k + 1] = d[3 * k + 2] = borne(200 + (data[k] - m) * contraste);
  await sort(d, nom, 72, [["g", 512], ["p", 256]], 512);
}
await grain(`${T}/bois_clair.png`, null, "case-bois-claire", 1.1);
await grain(`${T}/bois_sombre.png`, null, "case-bois-sombre", .85);
await grain(`${T}/Bishop_White_couleur.jpeg`, { left: 500, top: 1100, width: 800, height: 800 }, "case-marbre-claire", .8);
await grain(`${T}/Knight_Black_couleur.jpeg`, { left: 100, top: 950, width: 800, height: 800 }, "case-marbre-sombre", 1.5);
{ // table : le même bois sombre, plus brun que rouge et moins contrasté, pour que l'échiquier ressorte
  const d = await brut(`${T}/bois_sombre.png`); for (let k = 0; k < d.length; k += 3) { const g = (d[k] * .4 + d[k + 1] * .4 + d[k + 2] * .2), m = 88, l = m + (g - m) * .62; d[k] = borne(l * 1.16); d[k + 1] = borne(l * .86); d[k + 2] = borne(l * .62); }
  await sort(d, "table", 76);
}

let total = {}; for (const f of readdirSync(I)) { const k = f.split("-")[0] + (f.includes("-g") ? " PC" : " téléphone"); total[k] = (total[k] ?? 0) + statSync(join(I, f)).size; }
for (const f of readdirSync(M)) total[f] = statSync(join(M, f)).size;
for (const [k, v] of Object.entries(total)) console.log(k.padEnd(20), Math.round(v / 1024), "Ko");

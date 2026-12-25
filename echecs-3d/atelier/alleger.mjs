// Étape 1 : allège « A Beautiful Game » (43 Mo, 1,5 million de triangles).
//   node atelier/alleger.mjs ABeautifulGame.glb dossier_de_travail
// Garde un exemplaire de chaque pièce, simplifie les maillages (environ 5 000 triangles chacun) et sort les textures.
import { mkdirSync, writeFileSync } from "node:fs";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { prune, simplifyPrimitive, weld } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";

const [, , source, sortie] = process.argv;
mkdirSync(sortie, { recursive: true });
await MeshoptSimplifier.ready;
const d = await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(source), racine = d.getRoot();
const VISE = { King_W: 5600, Queen_W: 5600, Bishop_W1: 4600, Knight_W1: 5600, Castle_W1: 4600, Pawn_Body_W1: 2600, Pawn_Top_W1: 640, Chessboard: 200 };

for (const m of racine.listMaterials()) {
  const n = m.getName(), sauve = (t, quoi) => { if (t) writeFileSync(`${sortie}/${n}_${quoi}.${t.getMimeType().split("/")[1]}`, t.getImage()); };
  sauve(m.getBaseColorTexture(), "couleur"); sauve(m.getNormalTexture(), "relief"); sauve(m.getMetallicRoughnessTexture(), "orm");
}
await d.transform(weld());
for (const n of racine.listNodes()) {
  const v = VISE[n.getName()];
  if (!v || n.getName() === "Chessboard") { n.setMesh(null); continue; }
  for (const p of n.getMesh().listPrimitives()) {
    const avant = p.getIndices().getCount() / 3;
    p.setAttribute("TANGENT", null);
    simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: Math.min(1, v / avant), error: 0.01 });
    p.setMaterial(null);
    console.log(n.getName(), avant, "→", p.getIndices().getCount() / 3);
  }
}
for (const m of racine.listMaterials()) m.dispose();
for (const t of racine.listTextures()) t.dispose();
await d.transform(prune({ keepLeaves: false }));
await new NodeIO().write(`${sortie}/pieces_abg.glb`, d);

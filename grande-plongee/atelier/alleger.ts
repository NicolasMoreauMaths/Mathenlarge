// Allège les modèles sortis de Blender (matières et images en double, précision des sommets).
//   node atelier/alleger.ts <dossier de modeles.py> modeles
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { KHRONOS_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, quantize, resample, weld } from "@gltf-transform/functions";
const [de, vers] = process.argv.slice(2) as [string, string];
const io = new NodeIO().registerExtensions(KHRONOS_EXTENSIONS);
for (const f of readdirSync(de).filter((x) => x.endsWith(".glb"))) {
  const doc = await io.read(join(de, f));
  await doc.transform(resample(), weld(), dedup(), prune({ keepAttributes: false }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }));
  await io.write(join(vers, f), doc);
  console.log(`✓ ${f} : ${Math.round(statSync(join(de, f)).size / 1024)} → ${Math.round(statSync(join(vers, f)).size / 1024)} Ko, animations : ${doc.getRoot().listAnimations().map((a) => a.getName()).join(", ")}`);
}

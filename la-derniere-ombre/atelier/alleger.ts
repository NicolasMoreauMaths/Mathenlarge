// Allège les modèles sortis de Blender (atelier/objets.py, atelier/main.py) et les range dans modeles/.
//   node atelier/alleger.ts <entrée.glb> <nom dans modeles/> …
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { KHRONOS_EXTENSIONS, KHRTextureTransform } from "@gltf-transform/extensions";
import { dedup, prune, quantize, weld } from "@gltf-transform/functions";
import { EXTTextureWebP } from "@gltf-transform/extensions";

const io = new NodeIO().registerExtensions([...KHRONOS_EXTENSIONS, KHRTextureTransform, EXTTextureWebP]), SORTIE = join(dirname(fileURLToPath(import.meta.url)), "..", "modeles"), a = process.argv.slice(2);
for (let i = 0; i < a.length; i += 2) {
  const d = await io.read(a[i]!); for (const c of d.getRoot().listCameras()) c.dispose(); for (const c of d.getRoot().listScenes()) if (!c.listChildren().length) c.dispose();
  for (const t of d.getRoot().listTextures()) console.log("  ", t.getName(), t.getMimeType(), t.getSize()?.join("×"), Math.round((t.getImage()?.byteLength ?? 0) / 1024), "Ko");
  await d.transform(weld(), dedup(), prune({ keepAttributes: false }), quantize({ quantizePosition: 14, quantizeNormal: 8 })); await io.write(join(SORTIE, a[i + 1]!), d); console.log(a[i + 1], Math.round((await io.writeBinary(d)).byteLength / 1024), "Ko");
}

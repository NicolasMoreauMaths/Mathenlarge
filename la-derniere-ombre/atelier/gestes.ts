// Fabrique modeles/gestes2.glb et les avatars de « La chaise vide », à partir du kit CC0 « Mini Characters » de Kenney (voir licences.txt).
//   node atelier/gestes.ts <dossier Mini Characters>        (le dossier de l'archive dépliée : il contient « Models »)
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { KHRONOS_EXTENSIONS, KHRTextureTransform } from "@gltf-transform/extensions";
import { dedup, prune, quantize, resample } from "@gltf-transform/functions";

const perso = process.argv[2]!, SORTIE = join(dirname(fileURLToPath(import.meta.url)), "..", "modeles"), io = new NodeIO().registerExtensions([...KHRONOS_EXTENSIONS, KHRTextureTransform]);
const GESTES = ["sit", "interact-right", "pick-up", "emote-yes", "holding-both", "crouch"];
{
  const d = await io.read(join(perso, "Models/GLB format/character-male-a.glb")); for (const x of d.getRoot().listAnimations()) if (!GESTES.includes(x.getName())) x.dispose();
  for (const n of d.getRoot().listNodes()) { n.setSkin(null); n.setMesh(null); } await d.transform(resample(), prune({ keepLeaves: true }), dedup()); await io.write(join(SORTIE, "gestes2.glb"), d);
}
for (const a of ["male-d"]) { const d = await io.read(join(perso, "Models/GLB format", `character-${a}.glb`)); d.getRoot().listAnimations().forEach((x) => x.dispose()); await d.transform(prune({ keepLeaves: true }), dedup(), quantize()); await io.write(join(SORTIE, `avatar-${a}.glb`), d); }

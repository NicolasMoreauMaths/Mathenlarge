// Fabrique modeles/*.glb à partir des kits CC0 de Kenney (voir licences.txt), téléchargés sur OpenGameArt.
//   node atelier/modeles.ts <dossier Mini Characters> <dossier Cube Pets> <dossier Furniture Kit> <dossier Graveyard Kit>
// (chaque dossier est celui de l'archive dépliée : il contient « Models »)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Document, NodeIO } from "@gltf-transform/core";
import { KHRONOS_EXTENSIONS, KHRTextureTransform } from "@gltf-transform/extensions";
import { dedup, prune, quantize, resample } from "@gltf-transform/functions";

const [perso, animaux, meubles, tombes] = process.argv.slice(2) as [string, string, string, string], SORTIE = join(dirname(fileURLToPath(import.meta.url)), "..", "modeles");
const io = new NodeIO().registerExtensions([...KHRONOS_EXTENSIONS, KHRTextureTransform]);
const AVATARS = ["male-a", "male-f", "male-e", "female-a", "female-b", "female-c", "female-d", "female-e", "female-f", "robot", "zombie"];
const GESTES = ["idle", "walk", "sprint", "jump", "fall", "holding-both", "pick-up", "emote-yes"];
const poids = async (d: Document, nom: string) => { await io.write(join(SORTIE, nom), d); console.log(nom, Math.round((await io.writeBinary(d)).byteLength / 1024), "Ko"); };

for (const a of AVATARS) { // sans les gestes : ils sont les mêmes pour tous
  const d = await io.read(join(perso, "Models/GLB format", `character-${a}.glb`)); d.getRoot().listAnimations().forEach((x) => x.dispose());
  await d.transform(prune({ keepLeaves: true }), dedup(), quantize()); await poids(d, `avatar-${a}.glb`);
}
{
  const d = await io.read(join(perso, "Models/GLB format/character-male-a.glb")); for (const x of d.getRoot().listAnimations()) if (!GESTES.includes(x.getName())) x.dispose();
  for (const n of d.getRoot().listNodes()) { n.setSkin(null); n.setMesh(null); }
  await d.transform(resample(), prune({ keepLeaves: true }), dedup()); await poids(d, "gestes.glb");
}
{
  for (const [de, vers] of [["cat", "chat"], ["bunny", "lapin"]]) {
    const d = await io.read(join(animaux, `Models/GLB format/animal-${de}.glb`)); for (const x of d.getRoot().listAnimations()) if (de === "bunny" || x.getName() !== "walk") x.dispose();
    await d.transform(prune({ keepLeaves: true }), dedup(), quantize()); await poids(d, `${vers}.glb`);
  }
}

{ // Oscar, le squelette de la salle de SVT : une pose fixe, mais une tête à part, qui peut tourner
  const d = await io.read(join(tombes, "Models/GLB format/character-skeleton.glb")); d.getRoot().listAnimations().forEach((x) => x.dispose());
  await d.transform(prune({ keepLeaves: true }), dedup(), quantize()); await poids(d, "squelette.glb");
}

/* ── Meubles : OBJ → un seul maillage par objet, la couleur dans les sommets ── */
const MEUBLES = ["desk", "chair", "bookcaseOpen", "bookcaseClosedDoors", "books", "cardboardBoxClosed", "cardboardBoxOpen", "table", "trashcan", "pottedPlant", "computerScreen", "computerKeyboard", "bench", "radio", "televisionVintage"], ECHELLE = .2;
const lineaire = (c: number) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
const d = new Document(), tampon = d.createBuffer(), scene = d.createScene(), matiere = d.createMaterial("plastique").setRoughnessFactor(.5).setMetallicFactor(0);
for (const m of MEUBLES) {
  const couleurs = new Map<string, number[]>(); let nom = "";
  for (const l of readFileSync(join(meubles, "Models", `${m}.mtl`), "utf8").split(/\r?\n/)) { const t = l.trim().split(/\s+/); if (t[0] === "newmtl") nom = t[1]!; if (t[0] === "Kd") couleurs.set(nom, t.slice(1, 4).map((x) => lineaire(Number(x)))); }
  const v: number[][] = [], n: number[][] = [], P: number[] = [], N: number[] = [], C: number[] = []; let c = [1, 1, 1];
  for (const l of readFileSync(join(meubles, "Models", `${m}.obj`), "utf8").split(/\r?\n/)) {
    const t = l.trim().split(/\s+/); if (t[0] === "v") v.push(t.slice(1, 4).map(Number)); else if (t[0] === "vn") n.push(t.slice(1, 4).map(Number)); else if (t[0] === "usemtl") c = couleurs.get(t[1]!) ?? c;
    else if (t[0] === "f") { const s = t.slice(1).map((x) => x.split("/").map(Number)); for (let i = 1; i < s.length - 1; i++) for (const q of [s[0]!, s[i]!, s[i + 1]!]) { P.push(...v[q[0]! - 1]!); N.push(...n[q[2]! - 1]!); C.push(...c); } }
  }
  const min = [0, 1, 2].map((k) => P.reduce((a, x, i) => (i % 3 === k ? Math.min(a, x) : a), Infinity)), max = [0, 1, 2].map((k) => P.reduce((a, x, i) => (i % 3 === k ? Math.max(a, x) : a), -Infinity));
  const o = [(min[0]! + max[0]!) / 2, min[1]!, (min[2]! + max[2]!) / 2]; // posé au sol, centré
  const acc = (t: number[]) => d.createAccessor().setType("VEC3").setBuffer(tampon).setArray(new Float32Array(t));
  const p = d.createPrimitive().setMaterial(matiere).setAttribute("POSITION", acc(P.map((x, i) => (x - o[i % 3]!) * ECHELLE))).setAttribute("NORMAL", acc(N)).setAttribute("COLOR_0", acc(C));
  scene.addChild(d.createNode(m).setMesh(d.createMesh(m).addPrimitive(p)));
}
await d.transform(dedup(), quantize()); await poids(d, "meubles.glb");

// Fabrique modeles/engins.glb : les mini-boss et le Pétard, à partir des rovers du Ultimate Space Kit (Quaternius, CC0, copie sur OpenGameArt).
// La palette passe dans les sommets ; le jeu teinte ensuite la coque. Rien d'animé : c'est le jeu qui fait rouler et sauter.
//   node atelier/engins.mjs dossier_des_glb
import { NodeIO, Document } from '@gltf-transform/core'; import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { prune, dedup, quantize, reorder, weld, simplify } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp'; import { statSync } from 'node:fs';
const [, , DOS] = process.argv; await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('engins'), mat = doc.createMaterial('engins');
for (const [f, nom] of [['Round Rover', 'gomme'], ['Rover', 'rouleau'], ['Rover-WRd1piJOfh', 'petard']]) {
  const d = await io.read(`${DOS}/${f}.glb`), pos = [], nor = [], col = [];
  for (const n of d.getRoot().listNodes()) { const mesh = n.getMesh(); if (!mesh) continue; const m = n.getWorldMatrix();
    for (const p of mesh.listPrimitives()) {
      const M = p.getMaterial(), t = M?.getBaseColorTexture(), c = t ? await sharp(t.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true }) : null, k0 = M?.getBaseColorFactor() ?? [1, 1, 1, 1];
      const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices(), nb = I ? I.getCount() : P.getCount();
      for (let i = 0; i < nb; i++) { const k = I ? I.getScalar(i) : i, a = P.getElement(k, []), b = N.getElement(k, []);
        pos.push(m[0] * a[0] + m[4] * a[1] + m[8] * a[2] + m[12], m[1] * a[0] + m[5] * a[1] + m[9] * a[2] + m[13], m[2] * a[0] + m[6] * a[1] + m[10] * a[2] + m[14]);
        const q = [m[0] * b[0] + m[4] * b[1] + m[8] * b[2], m[1] * b[0] + m[5] * b[1] + m[9] * b[2], m[2] * b[0] + m[6] * b[1] + m[10] * b[2]], L = Math.hypot(...q) || 1; nor.push(q[0] / L, q[1] / L, q[2] / L);
        let s = k0.slice(0, 3); if (c) { const u = U.getElement(k, []), x = Math.min(c.info.width - 1, Math.max(0, Math.floor((u[0] % 1) * c.info.width))), y = Math.min(c.info.height - 1, Math.max(0, Math.floor((u[1] % 1) * c.info.height))), o = (y * c.info.width + x) * 3; s = [0, 1, 2].map((j) => c.data[o + j] / 255 * k0[j]); }
        // Le gris clair de la coque monte jusqu'au blanc : la teinte du jeu reste franche. En linéaire.
        const v = Math.max(...s), g = v > .5 ? 1.32 : 1; col.push(...s.map((x) => Math.min(1, x * g) ** 2.2), 1); } } }
  const acc = (t, arr) => doc.createAccessor().setType(t).setArray(new Float32Array(arr)).setBuffer(buf);
  scene.addChild(doc.createNode(nom).setMesh(doc.createMesh(nom).addPrimitive(doc.createPrimitive().setMaterial(mat).setAttribute('POSITION', acc('VEC3', pos)).setAttribute('NORMAL', acc('VEC3', nor)).setAttribute('COLOR_0', acc('VEC4', col)))));
}
await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: .55, error: .004 }), prune({ keepAttributes: true }), dedup(), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeColor: 8 }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
const s = new URL('../modeles/engins.glb', import.meta.url).pathname; await io.write(s, doc); console.log(Math.round(statSync(s).size / 1024) + ' Ko', doc.getRoot().listMeshes().map((m) => `${m.getName()} ${m.listPrimitives()[0].getIndices().getCount() / 3}`).join(', '));

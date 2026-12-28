// Silhouettes rémanentes : le personnage laisse derrière lui sa propre image, figée puis dissoute.
import * as THREE from 'three';
// Les dizaines de morceaux d'un personnage deviennent une seule géométrie par squelette : un affichage par silhouette.
function fusion(parts) {
  const vus = new Map(), P = [], I = [], W = [], X = [], v = new THREE.Vector3(); let base = 0;
  for (const o of parts) {
    const g = o.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; let b = vus.get(p);
    if (b === undefined) { b = base; vus.set(p, b); base += p.count; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.bindMatrix); P.push(v.x, v.y, v.z); I.push(si.getX(i), si.getY(i), si.getZ(i), si.getW(i)); W.push(sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)); } }
    const x = g.index, r = g.groups.length ? [g.groups[0]] : [{ start: 0, count: x.count }]; for (const { start, count } of r) for (let i = start; i < Math.min(x.count, start + count); i++) X.push(x.getX(i) + b);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)); g.setIndex(X); return g;
}
export class Remanence {
  constructor(vrm, scene, couleur, n = 5) {
    const par = new Map(); vrm.scene.traverse(o => { if (o.isSkinnedMesh) { const k = o.skeleton.bones.map(b => b.id).join() + o.skeleton.boneInverses[0].elements.map(e => e.toFixed(3)).join(); if (!par.has(k)) par.set(k, []); par.get(k).push(o); } });
    this.src = [...par.values()].map(L => ({ s: L[0].skeleton, g: fusion(L) })); this.c = new THREE.Color(couleur); this.i = 0; const id = new THREE.Matrix4();
    this.copies = Array.from({ length: n }, () => {
      const mat = new THREE.MeshBasicMaterial({ color: couleur, transparent: true, blending: THREE.AdditiveBlending, depthWrite: true, fog: false, toneMapped: false });
      const L = this.src.map(({ s, g }) => { const m = new THREE.SkinnedMesh(g, mat), q = new THREE.Skeleton(s.bones, s.boneInverses); q.computeBoneTexture(); q.update = () => {}; m.bindMode = THREE.DetachedBindMode; m.bind(q, id); m.position.z = -.35; m.updateMatrix(); m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; m.renderOrder = 1; scene.add(m); return m; });
      return { L, mat, t: 9, vie: 1 };
    });
  }
  // Fige la pose courante : les matrices des os sont déjà en coordonnées du monde.
  poser(vie = .28, force = .5) {
    const g = this.copies[this.i = (this.i + 1) % this.copies.length]; g.t = 0; g.vie = vie; g.force = force; const M = new THREE.Matrix4();
    g.L.forEach((m, k) => { const { bones, boneInverses } = this.src[k].s, q = m.skeleton; bones.forEach((b, i) => M.multiplyMatrices(b.matrixWorld, boneInverses[i]).toArray(q.boneMatrices, i * 16)); q.boneTexture.needsUpdate = true; m.visible = true; });
  }
  avancer(dt) { for (const g of this.copies) { if (g.t > g.vie) continue; g.t += dt; const k = Math.max(0, 1 - g.t / g.vie); g.mat.color.copy(this.c).multiplyScalar(g.force * k * k); if (g.t > g.vie) for (const m of g.L) m.visible = false; } }
  cacher() { for (const g of this.copies) { g.t = 9; for (const m of g.L) m.visible = false; } }
}

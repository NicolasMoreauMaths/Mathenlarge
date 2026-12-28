// Transfère une animation du squelette Mesh2Motion (CC0) sur un personnage VRM.
import * as THREE from 'three';

const DOIGTS = ['Index', 'Middle', 'Ring', 'Little'];
export const OS = {
  hips: 'pelvis', spine: 'spine_01', chest: 'spine_02', upperChest: 'spine_03', neck: 'neck_01', head: 'head',
};
for (const [c, s] of [['left', 'l'], ['right', 'r']]) {
  Object.assign(OS, {
    [c + 'Shoulder']: 'clavicle_' + s, [c + 'UpperArm']: 'upperarm_' + s, [c + 'LowerArm']: 'lowerarm_' + s, [c + 'Hand']: 'hand_' + s,
    [c + 'UpperLeg']: 'thigh_' + s, [c + 'LowerLeg']: 'calf_' + s, [c + 'Foot']: 'foot_' + s, [c + 'Toes']: 'ball_' + s,
    [c + 'ThumbMetacarpal']: 'thumb_01_' + s, [c + 'ThumbProximal']: 'thumb_02_' + s, [c + 'ThumbDistal']: 'thumb_03_' + s,
  });
  for (const d of DOIGTS) {
    const n = d === 'Little' ? 'pinky' : d.toLowerCase();
    ['Proximal', 'Intermediate', 'Distal'].forEach((p, i) => { OS[c + d + p] = `${n}_0${i + 1}_${s}`; });
  }
}
// Os dont la direction de repos est réalignée (bras en A d'un côté, en T de l'autre).
const SUITE = {};
for (const c of ['left', 'right']) {
  SUITE[c + 'UpperArm'] = c + 'LowerArm'; SUITE[c + 'LowerArm'] = c + 'Hand'; SUITE[c + 'Hand'] = c + 'MiddleProximal';
  SUITE[c + 'UpperLeg'] = c + 'LowerLeg'; SUITE[c + 'LowerLeg'] = c + 'Foot';
  for (const d of DOIGTS) { SUITE[c + d + 'Proximal'] = c + d + 'Intermediate'; SUITE[c + d + 'Intermediate'] = c + d + 'Distal'; }
}
const PARENT = { spine: 'hips', chest: 'spine', upperChest: 'chest', neck: 'upperChest', head: 'neck' };
for (const c of ['left', 'right']) {
  Object.assign(PARENT, {
    [c + 'Shoulder']: 'upperChest', [c + 'UpperArm']: c + 'Shoulder', [c + 'LowerArm']: c + 'UpperArm', [c + 'Hand']: c + 'LowerArm',
    [c + 'UpperLeg']: 'hips', [c + 'LowerLeg']: c + 'UpperLeg', [c + 'Foot']: c + 'LowerLeg', [c + 'Toes']: c + 'Foot',
    [c + 'ThumbMetacarpal']: c + 'Hand', [c + 'ThumbProximal']: c + 'ThumbMetacarpal', [c + 'ThumbDistal']: c + 'ThumbProximal',
  });
  for (const d of DOIGTS) {
    PARENT[c + d + 'Proximal'] = c + 'Hand'; PARENT[c + d + 'Intermediate'] = c + d + 'Proximal'; PARENT[c + d + 'Distal'] = c + d + 'Intermediate';
  }
}
const IPS = 30;

// gltf : fichier d'animation ; repos : même squelette au repos. Renvoie les rotations échantillonnées pour ce VRM.
export function transferer(gltf, vrm, nom) {
  const scene = gltf.scene, clip = gltf.animations[0];
  const src = {}, reposInv = {}, corr = {};
  scene.updateMatrixWorld(true);
  const p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), q = new THREE.Quaternion();
  const tourne = vrm.meta?.metaVersion === '0' ? -1 : 1;
  for (const b in OS) {
    const n = scene.getObjectByName(OS[b]);
    if (!n || !vrm.humanoid.getNormalizedBoneNode(b)) continue;
    src[b] = n; reposInv[b] = n.getWorldQuaternion(new THREE.Quaternion()).invert();
  }
  const rest = vrm.humanoid.normalizedRestPose;
  for (const b in src) {
    corr[b] = new THREE.Quaternion();
    const s = SUITE[b];
    if (!s || !src[s] || !rest[s]?.position) continue;
    const dS = src[s].getWorldPosition(p1).sub(src[b].getWorldPosition(p2)).normalize().clone();
    const [x, y, z] = rest[s].position;
    corr[b].setFromUnitVectors(new THREE.Vector3(x * tourne, y, z * tourne).normalize(), dS);
  }
  const hS = src.hips.getWorldPosition(new THREE.Vector3()).y, hV = rest.hips.position[1], k = hV / hS;
  const mixer = new THREE.AnimationMixer(scene);
  mixer.clipAction(clip).play();
  const N = Math.max(2, Math.round(clip.duration * IPS) + 1), temps = new Float32Array(N);
  const quats = {}; for (const b in src) quats[b] = new Float32Array(N * 4);
  const pos = new Float32Array(N * 3), D = {}, prec = {};
  for (const b in src) D[b] = new THREE.Quaternion();
  for (let i = 0; i < N; i++) {
    const t = Math.min(clip.duration - 1e-4, i / IPS); temps[i] = i / IPS;
    mixer.setTime(t); scene.updateMatrixWorld(true);
    for (const b in src) src[b].getWorldQuaternion(D[b]).multiply(reposInv[b]).multiply(corr[b]);
    for (const b in src) {
      let p = PARENT[b]; while (p && !D[p]) p = PARENT[p];
      q.copy(D[b]); if (p) q.premultiply(D[p].clone().invert());
      if (tourne < 0) { q.x *= -1; q.z *= -1; }
      if (prec[b] && prec[b].dot(q) < 0) { q.x *= -1; q.y *= -1; q.z *= -1; q.w *= -1; }
      (prec[b] ||= new THREE.Quaternion()).copy(q);
      q.toArray(quats[b], i * 4);
    }
    src.hips.getWorldPosition(p1);
    pos[i * 3] = p1.x * k * tourne; pos[i * 3 + 1] = p1.y * k; pos[i * 3 + 2] = p1.z * k * tourne;
  }
  mixer.stopAllAction(); mixer.uncacheRoot(scene);
  return { nom, duree: clip.duration, n: N, ips: IPS, os: Object.keys(src), quats, pos };
}

// Captures de mouvement CMU, déjà découpées : rotations sur 16 bits. Les doigts, absents des captures, sont fermés.
export function captures(tete, tampon, vrm, poings) {
  const D = new Int16Array(tampon), s = vrm.meta?.metaVersion === '0' ? -1 : 1, H = vrm.humanoid.normalizedRestPose.hips.position[1], r = {}, L = tete.os.length; let o = 0;
  const fixe = {}; for (const b in poings.quats) if (/Thumb|Index|Middle|Ring|Little/.test(b)) fixe[b] = poings.quats[b].slice(0, 4);
  for (const c of tete.clips) {
    const quats = {}, pos = new Float32Array(c.n * 3); for (const b of tete.os) quats[b] = new Float32Array(c.n * 4);
    for (let i = 0; i < c.n; i++) {
      for (let k = 0; k < L; k++) { const Q = quats[tete.os[k]]; Q[i * 4] = D[o++] / 32767 * s; Q[i * 4 + 1] = D[o++] / 32767; Q[i * 4 + 2] = D[o++] / 32767 * s; Q[i * 4 + 3] = D[o++] / 32767; }
      pos[i * 3] = D[o++] / 8000 * H * s; pos[i * 3 + 1] = D[o++] / 8000 * H; pos[i * 3 + 2] = D[o++] / 8000 * H * s;
    }
    r[c.nom] = { nom: c.nom, duree: (c.n - 1) / tete.ips, n: c.n, ips: tete.ips, os: tete.os, quats, pos, fixe };
  }
  return r;
}

const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
// Applique la pose à l'instant t ; hy atténue le mouvement vertical, fz le déplacement vers l'avant.
export function poser(vrm, a, t, { hy = 1, fz = 1, y0 = null } = {}) {
  const f = Math.max(0, Math.min(a.n - 1.001, t * a.ips)), i = Math.floor(f), k = f - i, h = vrm.humanoid;
  for (const b of a.os) {
    const n = h.getNormalizedBoneNode(b), Q = a.quats[b];
    n.quaternion.copy(q1.fromArray(Q, i * 4)).slerp(q2.fromArray(Q, i * 4 + 4), k);
  }
  if (a.fixe) for (const b in a.fixe) h.getNormalizedBoneNode(b)?.quaternion.fromArray(a.fixe[b]);
  const p = a.pos, l = j => p[i * 3 + j] + (p[i * 3 + 3 + j] - p[i * 3 + j]) * k, r = h.normalizedRestPose.hips.position[1];
  h.getNormalizedBoneNode('hips').position.set(l(0), y0 ?? r + (l(1) - r) * (l(1) > r ? hy : 1), l(2) * fz);
}

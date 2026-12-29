// Les trois lieux partagent les mêmes coordonnées : le sentier avance vers les z négatifs.
import * as THREE from 'three';
import { GLTFLoader } from './three/GLTFLoader.js';

export const CADRES = [
  { i: 0, z: -34, l: 2.7, h: 3.1 }, // du sentier au monde d'Ada
  { i: 1, z: -84, l: 2.3, h: 2.9 }, // du monde d'Ada au hangar
  { i: 2, z: -110, l: 2.3, h: 2.9 }, // du hangar vers la suite
];
export const px = z => { // axe du sentier
  if (z > -34) return 2.6 * Math.sin((z + 34) * .105) * Math.sin(Math.min(1, (-z + 8) / 42) * Math.PI) ** 2;
  if (z > -84) { const u = (-z - 34) / 50; return 1.5 * Math.sin(u * Math.PI * 2) * Math.sin(u * Math.PI) ** 2 * (u > .3 && u < .75 ? .25 : 1); }
  return 0;
};
const lisse = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let graine = 11; const alea = () => (graine = graine * 16807 % 2147483647) / 2147483647;
const entre = (a, b) => a + (b - a) * alea();
const bruit = (x, z) => Math.sin(x * .13 + 1.7) * Math.cos(z * .11 - .4) + .5 * Math.sin(x * .31 - z * .27) + .25 * Math.sin(x * .7 + z * .63 + 2);

const G = new GLTFLoader(), T = new THREE.TextureLoader();
export const M = {}; const tx = {};
export async function charger(avance) {
  const modeles = 'herbe empodium gazania ursinia heliophila pissenlit buisson arbre rochers bloc cadre cadre2 cadre3 chimie table table2 etagere biblio lampe poele tonneau bouteilles tabouret cruche lanterne'.split(' ');
  const textures = 'herbe_Diffuse herbe_nor_gl herbe_arm sentier_Diffuse sentier_nor_gl sentier_arm plancher_Diffuse plancher_nor_gl plancher_arm poutre_Diffuse poutre_nor_gl poutre_arm mur_Diffuse mur_nor_gl mur_arm brique_Diffuse brique_nor_gl brique_arm ciel-dore ciel-rose tissu portrait-ada portrait-curie carene fleur'.split(' ');
  let n = 0; const tot = modeles.length + textures.length, un = () => avance(++n / tot);
  await Promise.all([
    ...modeles.map(async k => { M[k] = (await G.loadAsync(`modeles/${k}.glb`)).scene; M[k].updateMatrixWorld(true); un(); }),
    ...textures.map(async k => { const t = tx[k] = await T.loadAsync(`textures/${k}.${k === 'fleur' ? 'png' : 'jpg'}`); if (!/nor_gl|arm/.test(k)) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (/_/.test(k) || k === 'tissu') t.wrapS = t.wrapT = THREE.RepeatWrapping; un(); }),
  ]);
  tx.tissu.wrapS = tx.tissu.wrapT = THREE.MirroredRepeatWrapping;
}
const pbr = (k, rep, o = {}) => { const c = n => { const t = tx[k + n].clone(); t.repeat.set(...rep); t.needsUpdate = true; return t; }; const a = c('_arm'); return new THREE.MeshStandardMaterial({ map: c('_Diffuse'), normalMap: c('_nor_gl'), roughnessMap: a, aoMap: a, roughness: 1, ...o }); };
const vent = { value: 0 };
const vif = (m, f) => { m.emissiveMap = m.map; m.emissive = m.color.clone().multiplyScalar(f); m.emissiveIntensity = 1; return m; };
function agiter(mat, force) { // le vent dans les herbes, plus fort en haut de la tige
  mat.onBeforeCompile = s => {
    s.uniforms.uVent = vent;
    s.vertexShader = 'uniform float uVent;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 o_ = instanceMatrix[3].xyz; float t_ = uVent*1.3 + o_.x*.35 + o_.z*.28;
        transformed.xz += (sin(t_)+.45*sin(t_*2.7+o_.x))*${force.toFixed(3)}*max(position.y,0.)*vec2(1.,.6);
      #endif`);
  }; return mat;
}
// toutes les pièces d'un modèle, remises à l'origine
function pieces(k) { const o = []; M[k].traverse(m => { if (m.isMesh) { const g = m.geometry.clone(); const q = new THREE.Matrix4().extractRotation(m.matrixWorld), e = new THREE.Vector3().setFromMatrixScale(m.matrixWorld);
  // les positions sont compressées : on les remet en vraies valeurs
  const p = g.attributes.position, a = new Float32Array(p.count * 3), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); a.set([v.x, v.y, v.z], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const n = g.attributes.normal; if (n) { const b = new Float32Array(n.count * 3); for (let i = 0; i < n.count; i++) { v.fromBufferAttribute(n, i).applyMatrix4(q).normalize(); b.set([v.x, v.y, v.z], i * 3); } g.setAttribute('normal', new THREE.BufferAttribute(b, 3)); }
  g.computeBoundingBox(); const bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2; if (/herbe|empodium|gazania|ursinia|heliophila|pissenlit|buisson|rochers/.test(k)) g.translate(-cx, -bb.min.y, -cz);
  g.computeBoundingBox(); g.computeBoundingSphere(); o.push({ nom: m.name || m.parent.name, g, mat: m.material, h: g.boundingBox.max.y }); } }); return o; }
const memo = {}; const P = k => memo[k] ??= pieces(k);
const quat = new THREE.Quaternion(), mat4 = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), v3 = new THREE.Vector3(), e3 = new THREE.Vector3();
const matrice = (x, y, z, r, s) => mat4.compose(v3.set(x, y, z), quat.setFromAxisAngle(Y, r), e3.setScalar(s));
// semer par parcelles, pour ne dessiner que ce qui est devant nous
function semer(scene, piece, mat, places, ombre, loin = 60, pas = 9) {
  const cases = new Map(); for (const p of places) { const c = Math.floor(p[0] / pas) + ',' + Math.floor(p[2] / pas); (cases.get(c) ?? cases.set(c, []).get(c)).push(p); }
  for (const l of cases.values()) { const im = new THREE.InstancedMesh(piece.g, mat, l.length); l.forEach((p, i) => { im.setMatrixAt(i, matrice(...p)); if (p[5]) im.setColorAt(i, p[5]); }); im.computeBoundingSphere(); im.castShadow = ombre; im.receiveShadow = true; im.userData.loin = loin; (scene.userData.semis ??= []).push(im); scene.add(im); }
}
function poser(scene, k, x, y, z, r = 0, s = 1, f) { const o = M[k].clone(); o.position.set(x, y, z); o.rotation.y = r; o.scale.multiplyScalar(s); o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; f?.(m); } }); scene.add(o); return o; }
function terrain(l, z0, z1, h, mat, pas = .5) {
  const nx = Math.round(l * 2 / pas / 1.6), nz = Math.round((z0 - z1) / pas), g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 2, x = Math.sign(a) * Math.abs(a) ** 1.7 * l, z = z0 + (z1 - z0) * (.5 - p.getY(i)); p.setXYZ(i, x, h(x, z), z); uv.setXY(i, x, z); }
  g.computeVertexNormals(); const n = g.attributes.normal; if (n.getY(0) < 0) { g.index.array.reverse(); g.computeVertexNormals(); }
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}
// Mélange chemin / prairie dans une seule matière
function solMele(a, b, repA, repB, largeur, extra = '') {
  const m = new THREE.MeshStandardMaterial({ map: tx[a], roughness: 1, normalMap: tx[a.replace('Diffuse', 'nor_gl')] ?? null }); m.map.repeat.set(1, 1);
  m.onBeforeCompile = s => {
    s.uniforms.tB = { value: tx[b] };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float bord; varying float vBord; varying vec3 vPm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBord = bord; vPm = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D tB; varying float vBord; varying vec3 vPm;`)
      .replace('#include <map_fragment>', `vec4 ca = texture2D(map, vPm.xz*${repA}); vec3 cg = texture2D(map, vPm.xz*${repA * .13}).rgb; vec4 cb = texture2D(tB, vPm.xz*${repB});
        float mel = smoothstep(${(largeur * .72).toFixed(2)}, ${(largeur * 1.12).toFixed(2)}, vBord + (cb.r-.4)*.9 + sin(vPm.z*2.1)*.09); vec3 sol = mix(cb.rgb, ca.rgb*(.6+cg*1.6), mel); ${extra} diffuseColor.rgb *= sol;`);
  }; return m;
}
function bords(mesh) { const p = mesh.geometry.attributes.position, b = new Float32Array(p.count); for (let i = 0; i < p.count; i++) b[i] = Math.abs(p.getX(i) - px(p.getZ(i))); mesh.geometry.setAttribute('bord', new THREE.BufferAttribute(b, 1)); return mesh; }

// ---------- Cadre : un vrai cadre sculpté, posé debout, bas enterré ----------
export function cadre(scene, i, k, lueur, y = 0, eclat = .07) {
  const c = CADRES[i], g = new THREE.Group(), toile = P(k).find(p => /canvas/.test(p.mat.name)) ?? P(k).at(-1), bb = toile.g.boundingBox;
  const w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y, tourne = w > h, o = M[k].clone(); o.traverse(m => { if (m.isMesh) { if (/canvas/.test(m.material.name)) m.visible = false; m.castShadow = true; } });
  o.traverse(m => { if (!m.isMesh || !m.visible) return; const g = m.geometry = m.geometry.clone(), p = g.attributes.position, I = g.index.array, J = [], v = new THREE.Vector3(), mx = m.matrixWorld, cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2; // on perce le fond
    for (let i = 0; i < I.length; i += 3) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, X = 0, Q = 0; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, I[i + k]).applyMatrix4(mx); X += v.x / 3; Q += v.y / 3; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } const dans = Math.abs(X - cx) < w * .485 && Math.abs(Q - cy) < h * .485, grand = x1 - x0 > w * .6 || y1 - y0 > h * .6 && x1 - x0 > w * .25; if (!dans && !(grand && (x1 - x0) * (y1 - y0) > w * h * .3)) J.push(I[i], I[i + 1], I[i + 2]); } g.setIndex(J); });
  o.traverse(m => { if (m.isMesh && m.visible) { m.material = m.material.clone(); m.material.color.setRGB(1.6, 1.32, .85); m.material.envMapIntensity = 2.6; vif(m.material, eclat); } });
  const inn = new THREE.Group(); inn.add(o); o.position.set(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, 0); if (tourne) inn.rotation.z = Math.PI / 2;
  const lw = tourne ? h : w, lh = tourne ? w : h, sx = c.l / lw, sy = (c.h + .12) / lh; g.scale.set(sx, sy, (sx + sy) / 2); g.add(inn); g.position.set(px(c.z), y + c.h / 2 - .06, c.z); scene.add(g);
  const verso = g.clone(); verso.rotation.y = Math.PI; scene.add(verso); // le dos du cadre est sculpté aussi
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(...lueur) }, ouvert: { value: 1 } }, vertexShader: 'void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; uniform float ouvert; void main(){ gl_FragColor = vec4(c, 1.-ouvert); }', blending: THREE.NoBlending });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(c.l + .06, c.h + .1), m); pl.position.set(px(c.z), y + c.h / 2, c.z); scene.add(pl); (scene.userData.portes ??= {})[i] = pl; return { g, pl, m };
}
function ciel(scene, k, ry, f, fe) { const t = tx[k]; t.mapping = THREE.EquirectangularReflectionMapping; scene.background = t; scene.backgroundRotation.y = ry; scene.backgroundIntensity = f; scene.userData.env = t; scene.environmentRotation.y = ry; scene.environmentIntensity = fe; }
const pointRond = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
function poussiere(scene, n, boite, coul, taille, op) {
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([entre(boite[0], boite[1]), entre(boite[2], boite[3]), entre(boite[4], boite[5])], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  const m = new THREE.PointsMaterial({ map: pointRond, color: new THREE.Color(...coul), size: taille, transparent: true, opacity: op, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  m.onBeforeCompile = s => { s.uniforms.uVent = vent; s.vertexShader = 'uniform float uVent;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += vec3(sin(uVent*.3+position.z*3.)*.5, sin(uVent*.23+position.x*5.)*.35, cos(uVent*.27+position.y*4.)*.5);'); };
  const o = new THREE.Points(g, m); scene.add(o); return o;
}
function soleil(scene, dir, coul, force, champ = 16, res = 2048) { const s = new THREE.DirectionalLight(new THREE.Color(...coul), force); s.castShadow = true; s.shadow.mapSize.set(res, res); Object.assign(s.shadow.camera, { left: -champ, right: champ, top: champ, bottom: -champ, near: 1, far: 90 }); s.shadow.bias = -.0006; s.shadow.normalBias = .04; s.shadow.radius = 3; scene.add(s, s.target); const d = new THREE.Vector3(...dir).normalize(); return cam => { const x = Math.round(cam.position.x / 2) * 2, z = Math.round((cam.position.z - 6) / 2) * 2; s.target.position.set(x, 0, z); s.position.copy(s.target.position).addScaledVector(d, 45); s.target.updateMatrixWorld(); }; }

const RY = +(new URLSearchParams(location.search).get('ry') ?? 2.54);
// ---------- 1. Le sentier, dans la lumière dorée ----------
export function sentier() {
  const scene = new THREE.Scene(); ciel(scene, 'ciel-dore', RY, 1.25, .75); scene.fog = new THREE.FogExp2(0xd9b47a, .0075);
  const h = (x, z) => { const d = Math.abs(x - px(z)), a = lisse(1.6, 9, d), loin = lisse(12, 60, d); return a * (.45 + .42 * bruit(x, z)) + loin * (2.2 + 1.6 * bruit(x * .4, z * .4)) + .0 - (1 - a) * .02; };
  const sol = bords(terrain(75, 45, -75, h, solMele('herbe_Diffuse', 'sentier_Diffuse', .28, .42, 1.35, 'float lu = dot(ca.rgb, vec3(.33)); vec3 pre = mix(vec3(.12,.15,.035), vec3(.42,.36,.10), smoothstep(.05,.32,lu+cg.r*.35))*(.35+lu*3.2); sol = mix(sol*vec3(1.02,.94,.82), pre, mel);'))); scene.add(sol);
  const suivre = soleil(scene, [-.55, .30, -.78], [1, .68, .34], 9);
  const herbes = P('herbe'); for (const p of herbes) p.mat.side = THREE.DoubleSide;
  const mh = agiter(herbes[0].mat.clone(), .16); mh.color.setRGB(1.5, 1.35, .75); mh.color.setRGB(1.25, 1.35, .62); mh.roughness = .8; mh.normalMap = null; vif(mh, .55);
  const lots = herbes.map(() => []);
  const semis = (n, dmin, dmax, choix, smin, smax) => { for (let i = 0; i < n; i++) { const z = entre(16, -52), c = alea() < .5 ? -1 : 1, d = dmin + (dmax - dmin) * alea() ** 1.7, x = px(z) + c * d; if (Math.abs(z + 34) < .35 && d < 1.9) continue; const j = choix[alea() * choix.length | 0]; lots[j].push([x, h(x, z) - .03, z, alea() * 6.3, entre(smin, smax), new THREE.Color().setHSL(entre(.09, .19), entre(.25, .55), entre(.55, .82))]); } };
  const id = r => herbes.map((p, i) => r.test(p.nom) ? i : -1).filter(i => i >= 0);
  semis(4600, 1.4, 9, id(/tall/), 1.4, 2.7); semis(420, 1.25, 6, id(/small/), 1.3, 2); semis(17000, 1.1, 13, id(/tiny/), 2.4, 5.5); semis(10000, 8, 36, id(/tiny/), 5, 9);
  herbes.forEach((p, i) => semer(scene, p, mh, lots[i], false, /tiny/.test(p.nom) ? 40 : 21));
  const fleurs = (k, n, s0, s1, dm, coul) => { const l = P(k).filter(p => p.g.attributes.position.count > 20), mf = agiter(l[0].mat.clone(), .10); mf.side = THREE.DoubleSide; if (coul) mf.color.setRGB(...coul); vif(mf, .4); const lo = l.map(() => []); for (let i = 0; i < n; i++) { const z0 = entre(12, -48), x0 = (alea() < .5 ? -1 : 1) * (1.3 + dm * alea() ** 1.4); for (let q = 0; q < 6; q++) { const z = z0 + entre(-.9, .9), x = px(z) + x0 + entre(-.6, .6); if (Math.abs(x - px(z)) < 1.15) continue; lo[alea() * l.length | 0].push([x, h(x, z) - .01, z, alea() * 6.3, entre(s0, s1)]); } } l.forEach((p, i) => lo[i].length && semer(scene, p, mf, lo[i], false, 19)); };
  fleurs('gazania', 90, 1.5, 2.4, 6, [1.35, 1.15, .95]); fleurs('empodium', 100, 2.4, 3.8, 6); fleurs('heliophila', 26, 1.5, 2.3, 7); fleurs('ursinia', 50, 2.2, 3.4, 6); fleurs('pissenlit', 45, 1.6, 2.6, 5);
  const mb = P('buisson')[0].mat.clone(); mb.side = THREE.DoubleSide; mb.color.setRGB(1.3, 1.2, .8); vif(mb, .25);
  P('buisson').forEach((p, i) => { const l = []; for (let q = 0; q < 16; q++) { const z = entre(10, -50), d = entre(6, 24) * (alea() < .5 ? -1 : 1), x = px(z) + d; l.push([x, h(x, z) - .1, z, alea() * 6, entre(.8, 1.7)]); } if (i < 2) l.push([-2.9 - i * .9, h(-3, -34) - .1, -34.6 - i, i, 1.1], [3 + i, h(3, -34) - .1, -34.5 - i * .7, i + 2, 1]); semer(scene, p, mb, l, false); });
  P('rochers').forEach((p, i) => { const l = []; for (let q = 0; q < 9; q++) { const z = entre(6, -48), d = entre(2.1, 15) * (alea() < .5 ? -1 : 1), x = px(z) + d; l.push([x, h(x, z) - .15, z, alea() * 6, entre(.25, .7)]); } semer(scene, p, p.mat, l, true); });
  for (const [x, z, s, r] of [[-6.4, -21, 1.25, .5], [8.2, -30, 1.45, 2.6], [-13, -40, 1.7, 4], [15, -14, 1.5, 1.2], [-15, -6, 1.6, 3.1]]) poser(scene, 'arbre', x, h(x, z) - .1, z, r, s, m => { if (/leaves/.test(m.material.name)) { m.material = m.material.clone(); m.material.side = THREE.DoubleSide; m.material.color.setRGB(1.5, 1.35, .75); vif(m.material, .3); } });
  const c = cadre(scene, 0, 'cadre', [1.2, .5, .42]); const eclat = new THREE.PointLight(0xffd9a8, 7, 9, 1.6); eclat.position.set(px(-34) - 1.2, 2.6, -31.4); scene.add(eclat);
  const so = new THREE.Sprite(new THREE.SpriteMaterial({ map: pointRond, color: new THREE.Color(2.6, 1.5, .55), blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthWrite: false, fog: false, opacity: .75 })); so.scale.setScalar(260); scene.add(so);
  poussiere(scene, 260, [-9, 9, .2, 3.4, -46, 8], [1.6, 1.0, .45], .045, .8);
  return { scene, style: 0, ombres: true, fond: 0xd9b47a, avant: c => { suivre(c); so.position.set(c.position.x - 168, 46, c.position.z - 360); }, hauteur: () => 0, look: { expo: 1.12, halo: .8, seuil: .95, sature: 1.28, teinte: [1.10, 1, .86] }, limites: [6, 7] };
}

// ---------- 2. Ada : la machine qui tisse ----------
const CLAIR = { x: 0, z: -52, r: 7.2 };
export const CARTES = [
  { titre: 'La ronde', lignes: ['Répète 12 fois :', 'plante une fleur,', 'avance,', 'tourne de 30°.'], n: 12, k: 'gazania', pos: i => [i * 30, 4.6] },
  { titre: 'L’étoile', lignes: ['Répète 5 fois :', 'plante 8 fleurs en ligne,', 'tourne de 144°.'], n: 40, k: 'empodium', pos: i => { const c = i / 8 | 0, u = i % 8 / 8, a = c * 144 * Math.PI / 180, b = a + 144 * Math.PI / 180, x = Math.sin(a) * (1 - u) + Math.sin(b) * u, z = Math.cos(a) * (1 - u) + Math.cos(b) * u; return [Math.atan2(x, z) * 180 / Math.PI, Math.hypot(x, z) * 6]; } },
  { titre: 'La spirale', lignes: ['Répète 150 fois :', 'plante une fleur,', 'tourne de 137,5° autour', 'du centre et éloigne-toi.'], n: 150, k: 'ursinia', pos: i => [i * 137.508, .52 * Math.sqrt(i + 1.5)] },
];
function carteTexture(c) {
  const e = document.createElement('canvas'); e.width = 1024; e.height = 512; const x = e.getContext('2d'); x.fillStyle = '#e9d3a2'; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${90 + Math.random() * 60 | 0},60,20,${Math.random() * .07})`; x.fillRect(Math.random() * 1024, Math.random() * 512, 1 + Math.random() * 22, 1); }
  x.fillStyle = '#5b2a1c'; x.font = 'italic 500 74px Cormorant'; x.fillText(c.titre, 54, 96); x.fillStyle = '#2b1a12'; x.font = '500 58px Cormorant'; c.lignes.forEach((l, i) => x.fillText(l, 54, 180 + i * 66));
  x.fillStyle = '#1b1210'; let g = c.n * 7919 + 13; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { g = g * 48271 % 2147483647; if (g % 100 < 46) { x.beginPath(); x.arc(700 + i * 34, 70 + j * 62, 11, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function engrenage(r, dents, e, trou, creux = .11) {
  const s = new THREE.Shape(), n = dents * 4; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = i % 4 < 2 ? r : r * (1 - creux); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  const t = new THREE.Path(); t.absarc(0, 0, trou, 0, Math.PI * 2, true); s.holes.push(t);
  if (r > .8) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, b = a + Math.PI / 3 - .22, r1 = r * .3, r2 = r * .74, p = new THREE.Path(); p.absarc(0, 0, r2, a + .1, b, false); p.absarc(0, 0, r1, b - .04, a + .2, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: r * .012, bevelThickness: r * .012, bevelSegments: 2, curveSegments: 20 }); g.translate(0, 0, -e / 2); return g;
}
export function ada() {
  const scene = new THREE.Scene(); ciel(scene, 'ciel-rose', 2.54, 1.15, .9); scene.fog = new THREE.FogExp2(0xe3a1a0, .0065);
  const h = (x, z) => { const dc = Math.hypot(x - CLAIR.x, z - CLAIR.z), d = Math.min(Math.abs(x - px(z)), Math.max(0, dc - CLAIR.r + 1.6)), plat = z < -56 && z > -80 ? Math.max(0, Math.abs(x) - 5) : 1e3, dd = Math.min(d, plat), a = lisse(1.6, 11, dd), l = lisse(9, 45, dd); return a * (.7 + .5 * bruit(x + 9, z)) + l * (5.5 + 4.5 * bruit(x * .32 + 4, z * .32)); };
  const ms = new THREE.MeshStandardMaterial({ map: tx.tissu, roughness: .95 });
  ms.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float bord; varying float vBord; varying vec3 vPm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBord = bord; vPm = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBord; varying vec3 vPm;').replace('#include <map_fragment>', `
      vec3 ti = texture2D(map, vPm.xz*vec2(.085,-.085)).rgb; float dc = length(vPm.xz-vec2(${CLAIR.x}.,${CLAIR.z}.));
      float ch = 1.-smoothstep(1.15,1.3,vBord), ro = 1.-smoothstep(${CLAIR.r}-.1,${CLAIR.r}+.05,dc);
      vec3 creme = vec3(.86,.62,.34)*(.88+.12*step(.5,fract(vPm.z*1.6)));  // le chemin est un galon doré
      vec3 marine = vec3(.030,.035,.115); float ga = smoothstep(1.1,1.14,vBord)*(1.-smoothstep(1.26,1.3,vBord));
      float an = smoothstep(${CLAIR.r}-.42,${CLAIR.r}-.38,dc)*ro; float a = atan(vPm.x-${CLAIR.x}., vPm.z+${-CLAIR.z}.); an *= .55+.45*step(.0,sin(a*48.));
      vec3 sol = mix(ti*1.45, creme, ch); sol = mix(sol, vec3(.45,.06,.08), ga*(1.-ro)); sol = mix(sol, marine, ro); sol = mix(sol, vec3(.9,.6,.22), an);
      diffuseColor.rgb = sol;`);
  };
  scene.add(bords(terrain(80, -6, -118, h, ms)));
  const suivre = soleil(scene, [.5, .55, -.45], [1, .74, .6], 3.6); scene.add(new THREE.HemisphereLight(0xffc7c0, 0x35305e, .9));
  // mille-fleurs
  const mf = (k, n, s0, s1, coul) => { const l = P(k).filter(p => p.g.attributes.position.count > 20), m = agiter(l[0].mat.clone(), .08); m.side = THREE.DoubleSide; m.color.setRGB(...coul); vif(m, .55); const lo = l.map(() => []); for (let i = 0; i < n; i++) { const z = entre(-26, -96), d = 1.75 + 17 * alea() ** 1.6, x = px(z) + (alea() < .5 ? -1 : 1) * d; if (Math.hypot(x - CLAIR.x, z - CLAIR.z) < CLAIR.r + .4 || Math.hypot(x - 2.15, z + 44.1) < 2.1 || Math.hypot(x + 2.75, z + 80.4) < 2 || (z < -57 && z > -79 && Math.abs(x) < 5.2)) continue; lo[alea() * l.length | 0].push([x, h(x, z) - .02, z, alea() * 6.3, entre(s0, s1)]); } l.forEach((p, i) => lo[i].length && semer(scene, p, m, lo[i], false, 30)); };
  mf('gazania', 380, 2.4, 4.2, [1.8, .8, .8]); mf('empodium', 620, 4, 7, [1.6, 1.3, .7]); mf('ursinia', 260, 3.6, 6, [1.7, 1.0, .5]); mf('heliophila', 90, 2.6, 4, [.9, 1, 1.9]); mf('pissenlit', 170, 2.6, 4, [1.2, 1.5, .8]);
  for (const [x, z, s, r] of [[-10, -44, 1.5, 1], [11, -47, 1.7, 3], [12.5, -71, 1.8, 5], [-9, -88, 1.6, 4], [9, -39, 1.2, .4]]) poser(scene, 'arbre', x, h(x, z) - .1, z, r, s, m => { m.material = m.material.clone(); m.material.normalMap = null; if (/leaves/.test(m.material.name)) { m.material.side = THREE.DoubleSide; m.material.color.setRGB(.9, 1.5, 1.25); vif(m.material, .3); } else m.material.color.setRGB(1.5, .9, .7); });

  // la machine : deux rangées de colonnes à roues chiffrées, comme celles de Babbage
  const laiton = new THREE.MeshStandardMaterial({ color: 0xd79a3c, metalness: 1, roughness: .27, envMapIntensity: 1.5 }), acier = new THREE.MeshStandardMaterial({ color: 0x8c8f9c, metalness: 1, roughness: .32, envMapIntensity: 1.3 }), bois = pbr('poutre', [.5, 2], { color: 0xb06a48 });
  const chiffres = (() => { const e = document.createElement('canvas'); e.width = 1024; e.height = 64; const x = e.getContext('2d'); x.fillStyle = '#d9a24a'; x.fillRect(0, 0, 1024, 64); x.fillStyle = '#2a1608'; x.font = '500 50px Cormorant'; x.textAlign = 'center'; for (let i = 0; i < 20; i++) x.fillText(i % 10, 25.6 + i * 51.2, 49); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, metalness: .75, roughness: .35 }); })();
  const roues = [], gd = engrenage(.62, 30, .10, .12).rotateX(Math.PI / 2), gt = new THREE.CylinderGeometry(.5, .5, .2, 40, 1, true), im1 = new THREE.InstancedMesh(gd, laiton, 12 * 9), im2 = new THREE.InstancedMesh(gt, chiffres, 12 * 9); let q = 0;
  for (let c = 0; c < 6; c++) for (const s of [-1, 1]) { const x = s * 2.75, z = -59.5 - c * 2.9; for (let n = 0; n < 9; n++) roues.push({ x, y: .62 + n * .42, z, a: alea() * 6, v: (n % 2 ? -1 : 1) * (n + 1) ** -.7 * 1.2 * s, i: q++ });
    const ax = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, 4.9, 16), acier); ax.position.set(x, 2.45, z); ax.castShadow = true; scene.add(ax);
    for (const dz of [-1.32, 1.32]) if (c < 6 && dz < 0 || c === 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(.2, 4.9, .2), bois); m.position.set(x, 2.45, z + dz * (c === 0 && dz > 0 ? .75 : 1.1)); m.castShadow = true; scene.add(m); } }
  im1.castShadow = im2.castShadow = im1.receiveShadow = true; scene.add(im1, im2); im1.frustumCulled = im2.frustumCulled = false;
  const poutre = (l, x, y, z, ry, e = .3) => { const m = new THREE.Mesh(new THREE.BoxGeometry(e, e, l), bois); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; scene.add(m); };
  for (const s of [-1, 1]) { poutre(17.6, s * 2.75, 4.95, -66.9, 0); poutre(17.6, s * 2.75, .2, -66.9, 0, .34); } for (let c = 0; c < 7; c++) poutre(6.2, 0, 5.2, -58.4 - c * 2.86, Math.PI / 2, .24);
  const grandes = []; for (const [x, y, z, r, d, ry] of [[-4.1, 2.3, -58.6, 2.1, 44, 0], [4.1, 2.6, -58.6, 1.7, 36, 0], [-5.6, 4.6, -58.7, 1.15, 24, 0], [5.5, 4.9, -58.7, 1.35, 28, 0], [0, 6.75, -58.55, 1.45, 30, 0]]) { const m = new THREE.Mesh(engrenage(r, d, .16, r * .1, .085), laiton); m.position.set(x, y, z); m.castShadow = true; scene.add(m); grandes.push({ m, v: 2.1 / r * (grandes.length % 2 ? -1 : 1) }); }
  // fils d'or tendus entre les colonnes, au-dessus du passage
  { const p = []; for (let i = 0; i < 90; i++) { const x = -2.1 + i / 89 * 4.2; p.push(x, 5.05, -58.4, x * .45, 4.35, -79.3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(.75, .45, .15) }))); }
  // l'étoffe : le portrait se tisse rang par rang
  const eto = new THREE.MeshStandardMaterial({ map: tx['portrait-ada'], roughness: .9, side: THREE.DoubleSide, transparent: false }); const uT = { value: 0 };
  eto.onBeforeCompile = s => { s.uniforms.uT = uT; s.uniforms.uVent = vent; s.vertexShader = 'uniform float uVent;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += sin(position.y*1.6+uVent*.8)*.035*(1.6-position.y*.5)*.6;'); s.fragmentShader = 'uniform float uT;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat rang = vMapUv.y + sin(vMapUv.x*40.)*.004; if(rang > uT && fract(vMapUv.x*70.) > .16) discard; if(rang > uT) diffuseColor.rgb = vec3(1.,.62,.2); diffuseColor.rgb += vec3(1.6,.9,.3)*smoothstep(.02,.0,abs(rang-uT))*step(uT,.995);'); };
  const et = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.3, 20, 30), eto); et.position.set(-2.75, 2.15, -80.4); et.rotation.y = .5; et.castShadow = true; scene.add(et);
  const barre = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.7, 16), laiton); barre.rotation.set(0, .5, Math.PI / 2, 'YXZ'); barre.position.set(-2.75, 3.86, -80.4); scene.add(barre); for (const s of [-1.3, 1.3]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 3.9, 12), laiton); m.position.set(-2.75 + s * Math.cos(.5), 1.93, -80.4 - s * Math.sin(.5)); m.castShadow = true; scene.add(m); }
  // le pupitre et ses trois cartes
  const tb = poser(scene, 'table', 2.15, 0, -44.1, -.42, 1.0); const cartes = CARTES.map((c, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.62, .31, .008), [0, 0, 0, 0, 1, 0].map(f => new THREE.MeshStandardMaterial({ color: f ? 0xffffff : 0xc9ad74, map: f ? carteTexture(c) : null, roughness: .8, emissive: f ? 0xffffff : 0, emissiveMap: f ? null : null, emissiveIntensity: 0 }))); m.material.forEach(q => q.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor.a = .95;'); }); const a = -.42; m.position.set(2.15 - .02, .95 + 0 * i, -44.1); m.position.x += (i - 1) * .68 * Math.cos(a); m.position.z -= (i - 1) * .68 * Math.sin(a); m.position.x -= .0; m.rotation.set(-.42, a, 0, 'YXZ'); m.castShadow = true; m.userData.y = m.position.y; scene.add(m); return m; });
  cadre(scene, 0, 'cadre', [1.3, .9, .4]); cadre(scene, 1, 'cadre', [.12, .2, .3]);
  poussiere(scene, 200, [-8, 8, .3, 4.5, -82, -36], [1.7, .9, .5], .05, .7);

  // les fleurs plantées par le programme
  const tete = new THREE.PlaneGeometry(1, 1).rotateX(-.72), tige = new THREE.CylinderGeometry(.018, .03, 1, 7).translate(0, .5, 0), vert = new THREE.MeshStandardMaterial({ color: 0x5f7a34, roughness: .9 });
  const plant = CARTES.map((c, i) => { const m = new THREE.MeshStandardMaterial({ map: tx.fleur, alphaTest: .5, side: THREE.DoubleSide, roughness: .9 }); m.color.setRGB(...[[1.5, 1.05, 1.05], [1.7, 1.45, .55], [1.4, 1.5, 1.6]][i]); vif(m, .35); const mk = (g, m) => { const im = new THREE.InstancedMesh(g, m, c.n); im.frustumCulled = false; im.castShadow = true; im.visible = false; scene.add(im); return im; }; return { im: mk(tete, m), ti: mk(tige, vert) }; });
  const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(), new THREE.Vector3(0, 0, 1)), 1, .014, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3, 1) })); fil.visible = false; scene.add(fil);
  const bobine = new THREE.Vector3(0, 6.75, -58.4); let act = -1, t0 = 0, plantees = 0, tour = 0, elan = 0; const jouees = new Set();
  const duree = i => CARTES[i].n < 20 ? .42 : CARTES[i].n < 60 ? .17 : .06;
  function jouer(i, t) { act = i; t0 = t; plantees = 0; jouees.add(i); plant.forEach((p, j) => p.im.visible = p.ti.visible = j === i); }
  function maj(t, dt, pas, joueur) {
    vent.value = t; elan += (Math.min(1, pas * 1.1) + (act >= 0 && plantees < CARTES[act].n ? 1.5 : 0) + .06 - elan) * Math.min(1, dt * 3); tour += dt * elan;
    for (const r of roues) { quat.setFromAxisAngle(Y, r.a + tour * r.v); mat4.compose(v3.set(r.x, r.y - .1, r.z), quat, e3.setScalar(1)); im1.setMatrixAt(r.i, mat4); v3.y += .17; mat4.setPosition(v3); im2.setMatrixAt(r.i, mat4); } im1.instanceMatrix.needsUpdate = im2.instanceMatrix.needsUpdate = true;
    for (const g of grandes) g.m.rotation.z = tour * g.v * .5;
    fil.visible = false;
    if (act >= 0) { const c = CARTES[act], d = duree(act), e = (t - t0) / d, p = plant[act]; plantees = Math.min(c.n, Math.floor(e) + 1);
      for (let i = 0; i < c.n; i++) { const k = Math.min(1, Math.max(0, (t - t0 - i * d) / .7)), s = k <= 0 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, [a, r] = c.pos(i), ra = a * Math.PI / 180, g = [1.25, .82, .30 + r * .055][act], hh = [.75, .6, .22 + r * .05][act], X = CLAIR.x + Math.sin(ra) * r, Z = CLAIR.z + Math.cos(ra) * r; mat4.compose(v3.set(X, 0, Z), quat.identity(), e3.set(Math.max(s, 1e-4), Math.max(1e-4, s * hh), Math.max(s, 1e-4))); p.ti.setMatrixAt(i, mat4); mat4.compose(v3.set(X, s * hh, Z), quat.identity(), e3.setScalar(Math.max(1e-4, s * g))); p.im.setMatrixAt(i, mat4); } p.im.instanceMatrix.needsUpdate = p.ti.instanceMatrix.needsUpdate = true;
      if (e < c.n) { const i = Math.min(c.n - 1, Math.floor(e)), [a, r] = c.pos(i), ra = a * Math.PI / 180, but = new THREE.Vector3(CLAIR.x + Math.sin(ra) * r, .5, CLAIR.z + Math.cos(ra) * r); fil.position.copy(bobine); fil.lookAt(but); fil.scale.set(1, 1, bobine.distanceTo(but)); fil.visible = true; } }
    const vise = Math.max(jouees.size / 3 * .75, lisse(-62, -78, joueur.z)); uT.value += (Math.min(1, vise) - uT.value) * Math.min(1, dt * .9); if (uT.value > .992) uT.value = 1;
    cartes.forEach((m, i) => { const f = m.userData.vise ? 1 : 0; m.position.y += (m.userData.y + f * .07 - m.position.y) * Math.min(1, dt * 9); m.material[4].emissive.setRGB(0, 0, 0); m.material[4].emissiveIntensity = 1; });
  }
  return { scene, style: 1, ombres: true, fond: 0xe3a1a0, avant: suivre, maj, jouer, cartes, get act() { return act; }, hauteur: () => 0, look: { expo: .95, halo: .4, seuil: 1.3, sature: 1.2, teinte: [1.02, .98, 1] }, bloc: (x, z) => { if (z < -58 && z > -76) return [Math.max(-1.75, Math.min(1.75, x)), z]; const dx = x - 2.15, dz = z + 44.1; if (Math.abs(dx) < 1.0 && Math.abs(dz) < .85) return [dx < 0 ? 1.15 : x, dx < 0 ? z : -44.1 + Math.sign(dz || 1) * .85]; const ex = x + 2.75, ez = z + 80.4; if (Math.hypot(ex, ez) < 1.2) { const n = 1.2 / Math.hypot(ex, ez); return [-2.75 + ex * n, -80.4 + ez * n]; } return [x, z]; }, limites: [5.5, 6.5] };
}

// ---------- 3. Marie Curie : le hangar, la nuit ----------
const BLEU = [.30, .82, 1.0];
export function curie() {
  const scene = new THREE.Scene(), Z0 = -84, Z1 = -110, L = 4.3; scene.background = new THREE.Color(0x02040a); scene.userData.envDe = 'ciel-rose'; scene.environmentIntensity = .035; scene.fog = new THREE.FogExp2(0x02050c, .012);
  const plan = (w, h, mat, x, y, z, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.receiveShadow = true; scene.add(m); return m; };
  const lg = Z0 - Z1, zc = (Z0 + Z1) / 2;
  const solc = pbr('plancher', [3, 9]); solc.roughness = .75; plan(L * 2, lg, solc, 0, 0, zc, -Math.PI / 2, 0);
  const mu = pbr('mur', [8, 1.1]); plan(lg, 3.2, mu, -L, 1.6, zc, 0, Math.PI / 2); plan(lg, 3.2, mu, L, 1.6, zc, 0, -Math.PI / 2);
  const br = pbr('brique', [1.6, 1.3], { side: THREE.DoubleSide }), trou = (c) => { const s = new THREE.Shape([[-L, 0], [L, 0], [L, 3.2], [0, 5.4], [-L, 3.2]].map(p => new THREE.Vector2(...p))), t = new THREE.Path([[-c.l / 2, -.1], [-c.l / 2, c.h], [c.l / 2, c.h], [c.l / 2, -.1]].map(p => new THREE.Vector2(...p))); s.holes.push(t); const g = new THREE.ShapeGeometry(s), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .25, u.getY(i) * .25); return g; };
  for (const c of [CADRES[1], CADRES[2]]) { const m = new THREE.Mesh(trou(c), br); m.position.z = c.z + (c === CADRES[1] ? .06 : -.06); m.receiveShadow = true; scene.add(m); }
  const po = pbr('poutre', [.6, 3]), to = pbr('poutre', [5, 2], { side: THREE.DoubleSide }), pente = Math.hypot(L, 2.2), ang = Math.atan2(2.2, L);
  for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(1, 1), p = g.attributes.position; [[Z0, 1], [Z1, 1], [Z0, 0], [Z1, 0]].forEach(([z, u], i) => p.setXYZ(i, u ? 0 : s * (L + .1), u ? 5.4 : 3.15, z)); g.computeVertexNormals(); const m = new THREE.Mesh(g, to); m.receiveShadow = true; scene.add(m); }
  const bx = (w, h, d, x, y, z, rz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), po); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = m.receiveShadow = true; scene.add(m); };
  for (let z = Z0 - 2; z > Z1; z -= 3.6) { bx(L * 2, .2, .2, 0, 3.25, z); bx(.16, 2, .16, 0, 4.3, z); for (const s of [-1, 1]) { bx(pente, .18, .16, s * L / 2, 4.22, z, -s * ang); bx(.2, 3.2, .2, s * (L - .08), 1.6, z); } }
  // verrière : la nuit derrière les carreaux
  const nuit = new THREE.MeshBasicMaterial({ color: new THREE.Color(.0012, .003, .008) }); for (let i = 0; i < 6; i++) { const z = Z0 - 3.8 - i * 3.6; for (const s of [-1, 1]) { const m = plan(1.5, 1.15, nuit, s * (L - .02), 2.05, z, 0, -s * Math.PI / 2); for (let k = -1; k < 2; k++) bx(.05, 1.15, .035, s * (L - .04), 2.05, z + k * .5); bx(.05, .035, 1.5, s * (L - .04), 2.05, z); bx(.07, .07, 1.6, s * (L - .04), 1.45, z); bx(.07, .07, 1.6, s * (L - .04), 2.65, z); } }

  // meubles
  const surfaces = []; const T1 = (x, z, r, k, s = 1) => { poser(scene, k, x, 0, z, r, s); const b = new THREE.Box3().setFromObject(M[k]), e = b.getSize(new THREE.Vector3()).multiplyScalar(s); surfaces.push({ x, z, r, l: e.x * .44, p: e.z * .36, y: e.y }); };
  for (const [x, z, r, k, s] of [[-3.35, -87.2, 1.57, 'table', 1.05], [-3.35, -90.2, 1.57, 'table2', 1.35], [3.35, -88.4, -1.57, 'table2', 1.35], [3.3, -91.6, -1.57, 'table', 1.05], [-3.35, -95.8, 1.57, 'table', 1.05], [3.3, -98.2, -1.57, 'table2', 1.35], [-3.3, -99.2, 1.57, 'table2', 1.35], [3.3, -101.8, -1.57, 'table', 1.05], [-3.3, -103.4, 1.57, 'table', 1.05]]) T1(x, z, r, k, s);
  const etag = (k, x, z, r, ys, s = 1) => { poser(scene, k, x, 0, z, r, s); const e = new THREE.Box3().setFromObject(M[k]).getSize(new THREE.Vector3()).multiplyScalar(s); for (const y of ys) surfaces.push({ x, z, r, l: e.x * .40, p: e.z * .22, y: y * e.y, dense: 1 }); };
  etag('biblio', -3.9, -93.1, 1.57, [.245, .49, .735, 1.0]); etag('etagere', 4.0, -94.9, -1.57, [.42, .66, 1.0], 1.2); etag('biblio', 3.9, -105.6, -1.57, [.245, .49, .735, 1.0]); etag('etagere', -4.0, -106.7, 1.57, [.42, .66, 1.0], 1.2);
  poser(scene, 'poele', 3.3, 0, -86.1, .6, 1.25); for (const [x, z, s] of [[-3.5, -85.3, 1], [-2.7, -85.0, .95], [3.55, -96.7, 1], [-3.5, -101.2, 1], [3.5, -108.2, 1], [2.8, -108.9, .92]]) poser(scene, 'tonneau', x, 0, z, alea() * 6, s * .95);
  for (const [x, z] of [[-2.5, -87.6], [2.5, -91.2], [2.4, -98.6], [-2.4, -96.2]]) poser(scene, 'tabouret', x, 0, z, alea() * 6, 1.1);
  for (const [x, z, s] of [[-2.9, -108.6, .55], [-3.6, -108.0, .4]]) P('rochers').forEach((p, i) => { const m = new THREE.Mesh(p.g, p.mat); m.position.set(x + i * .35, -.08, z + (i % 2) * .4); m.rotation.y = i * 2; m.scale.setScalar(s * (1 - .2 * i)); m.castShadow = true; scene.add(m); });
  const surTable = (k, i, u, v, r, s = 1) => { const t = surfaces[i]; return poser(scene, k, t.x + Math.cos(t.r) * u + Math.sin(t.r) * v, t.y, t.z - Math.sin(t.r) * u + Math.cos(t.r) * v, t.r + r, s); };
  surTable('bouteilles', 2, .3, -.12, 0, .9); surTable('cruche', 4, .4, 0, 1); surTable('bouteilles', 8, 0, -.12, 3, .9); surTable('lanterne', 7, .35, 0, .4, .8);
  const verre = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .16, roughness: .05, metalness: .1, envMapIntensity: 14, depthWrite: false }); verre.blendSrcAlpha = THREE.ZeroFactor; verre.blending = THREE.CustomBlending; verre.blendSrc = THREE.SrcAlphaFactor; verre.blendDst = THREE.OneMinusSrcAlphaFactor; verre.blendDstAlpha = THREE.OneFactor;
  const jus = new THREE.MeshStandardMaterial({ color: 0x223, emissive: new THREE.Color(...BLEU), emissiveIntensity: 0, roughness: .4 });
  const chim = (i, u, r) => surTable('chimie', i, u, 0, r, 1).traverse(m => { if (m.isMesh && /glass/.test(m.material.name)) m.material = /content/.test(m.name + m.parent.name) ? jus : verre; });
  chim(1, 0, 0); chim(3, 0, 3.14); chim(5, .1, 0); chim(6, -.1, 3.14);

  // la lampe à huile
  const lx = 0, tl = surfaces[4]; const lampe = surTable('lampe', 4, -.35, .05, 0, 1); let flamme; lampe.traverse(m => { if (m.isMesh && /flame/.test(m.material.name)) { flamme = m; m.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 4.2, 1.1), transparent: true, blending: THREE.AdditiveBlending, map: m.material.map ?? m.material.emissiveMap, depthWrite: false }); m.castShadow = false; } else if (m.isMesh && /glass/.test(m.material.name)) { m.material = verre; m.castShadow = false; } });
  const pl = new THREE.Vector3(); lampe.getWorldPosition(pl); const lum = new THREE.PointLight(new THREE.Color(1, .56, .22), 34, 26, 1.7); lum.position.copy(pl).add(new THREE.Vector3(.16, .62, 0)); lum.castShadow = true; lum.shadow.mapSize.set(1024, 1024); lum.shadow.bias = -.002; lum.shadow.normalBias = .03; lum.shadow.camera.near = .22; scene.add(lum);
  const lum2 = new THREE.PointLight(new THREE.Color(1, .5, .2), 5, 14, 1.8); lum2.position.set(2.3, 1.9, -88); scene.add(lum2);

  // fioles et coupelles : les sels de radium
  const profil = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 18);
  const fiole = profil([[0, 0], [.028, 0], [.031, .006], [.031, .075], [.026, .092], [.013, .104], [.013, .128], [.017, .132]]), dedans = profil([[0, .003], [.027, .004], [.028, .042], [.024, .046], [0, .045]]), tube = profil([[0, 0], [.010, .003], [.013, .012], [.013, .125], [.016, .128]]), dtube = profil([[0, .003], [.010, .012], [.0105, .062], [0, .064]]), coupe = profil([[0, 0], [.028, 0], [.034, .006], [.058, .026], [.062, .03], [.057, .03], [.03, .010], [0, .008]]), dcoupe = profil([[.046, .021], [.03, .024], [.012, .031], [0, .034]]);
  const porc = new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: .25 });
  const genres = [[fiole, dedans, verre, .1], [tube, dtube, verre, .09], [coupe, dcoupe, porc, .05]].map(g => ({ g, l: [] })), toutes = [];
  for (const s of surfaces) { const n = s.dense ? 11 : 15; for (let i = 0; i < n; i++) { const u = entre(-s.l, s.l), v = entre(-s.p, s.p), x = s.x + Math.cos(s.r) * u + Math.sin(s.r) * v, z = s.z - Math.sin(s.r) * u + Math.cos(s.r) * v; if (Math.hypot(x - pl.x, z - pl.z) < .2) continue; const k = alea() < .5 ? 0 : alea() < .45 ? 1 : 2, e = entre(.85, s.dense ? 1.3 : 1.7), f = { x, y: s.y + .002, z, e, r: alea() * 6, f: entre(.35, 1.25), p: alea() * 6 }; genres[k].l.push(f); toutes.push(f); } }
  const uE = { value: 0 }, uTps = vent; const lueur = new THREE.ShaderMaterial({ uniforms: { uE, uTps, c: { value: new THREE.Vector3(...BLEU) } }, vertexShader: 'attribute float fo, ph; uniform float uE,uTps; varying float vF; varying vec3 vN; void main(){ float av = clamp(uE*1.7-ph*.11, 0., 1.); vF = fo*av*av*(.88+.12*sin(uTps*1.7+ph*3.)); vN = normalize(normalMatrix*mat3(instanceMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; varying float vF; varying vec3 vN; void main(){ float f = .55+.45*abs(vN.z); gl_FragColor = vec4(mix(c, vec3(.75,1.,1.), .25*f)*vF*2.5*f + vec3(.012,.014,.016), 1.); }' });
  for (const { g: [ext, inte, m], l } of genres) { const a = new THREE.InstancedMesh(inte, lueur, l.length), b = new THREE.InstancedMesh(ext, m, l.length); l.forEach((f, i) => { matrice(f.x, f.y, f.z, f.r, f.e); a.setMatrixAt(i, mat4); b.setMatrixAt(i, mat4); }); a.geometry.setAttribute('fo', new THREE.InstancedBufferAttribute(Float32Array.from(l, f => f.f), 1)); a.geometry.setAttribute('ph', new THREE.InstancedBufferAttribute(Float32Array.from(l, f => f.p), 1)); a.frustumCulled = b.frustumCulled = false; b.renderOrder = 2; scene.add(a, b); }
  // halo autour de chaque fiole
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(toutes.flatMap(f => [f.x, f.y + .03 * f.e, f.z]), 3)); g.setAttribute('fo', new THREE.Float32BufferAttribute(toutes.map(f => f.f), 1)); g.setAttribute('ph', new THREE.Float32BufferAttribute(toutes.map(f => f.p), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const m = new THREE.ShaderMaterial({ uniforms: { uE, uTps, c: { value: new THREE.Vector3(...BLEU) } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: 'attribute float fo,ph; uniform float uE,uTps; varying float vF; void main(){ float av = clamp(uE*1.7-ph*.11,0.,1.); vF = fo*av*av*(.88+.12*sin(uTps*1.7+ph*3.)); vec4 p = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*p; gl_PointSize = min(projectionMatrix[1][1]*420./max(-p.z,.3)*.62, 420.); }', fragmentShader: 'uniform vec3 c; varying float vF; void main(){ float d = length(gl_PointCoord-.5)*2.; float a = pow(max(0.,1.-d),2.6); gl_FragColor = vec4(c*a*vF*.085, 1.); }' }); scene.add(new THREE.Points(g, m)); }
  const lb = [[-3, 1.35, -89], [3, 1.35, -90.4], [-3, 1.5, -94.4], [3, 1.5, -97], [-2.9, 1.4, -101], [3, 1.5, -103.8], [-2.8, 1.5, -106]].map(p => { const l = new THREE.PointLight(new THREE.Color(...BLEU), 0, 9, 1.6); l.position.set(...p); scene.add(l); return l; });

  // la plaque photographique : le portrait s'y révèle
  const uR = { value: 0 }, plaque = new THREE.ShaderMaterial({ uniforms: { t: { value: tx['portrait-curie'] }, uR }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D t; uniform float uR; varying vec2 v; float h(vec2 p){ return fract(sin(dot(floor(p),vec2(12.98,78.23)))*43758.5); } float b(vec2 p){ vec2 f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(p),h(p+vec2(1,0)),f.x),mix(h(p+vec2(0,1)),h(p+vec2(1,1)),f.x),f.y); } void main(){ float g = dot(texture2D(t,v).rgb, vec3(.33)); float n = b(v*5.)*.55+b(v*14.)*.3+b(v*40.)*.15; float r = smoothstep(n*.75, n*.75+.35, uR*1.15); vec3 c = mix(vec3(.004,.007,.012), pow(g,1.45)*vec3(.66,.88,.98)*1.25, r); gl_FragColor = vec4(c+vec3(.0,.05,.08)*r*(1.-r)*2., .95); }' });
  const pq = new THREE.Group(); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.58), plaque); m.position.z = .012; pq.add(m); const e = .06, bo = po; for (const [w, h, x, y] of [[1.28, e, 0, .82], [1.28, e, 0, -.82], [e, 1.7, .61, 0], [e, 1.7, -.61, 0]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, .06), bo); k.position.set(x, y, 0); k.castShadow = true; pq.add(k); } for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(.055, 2.55, .055), bo); k.position.set(s * .4, -.42, -.12); k.rotation.x = .12; pq.add(k); } } pq.position.set(2.25, 1.62, -106.9); pq.rotation.y = -.42; scene.add(pq);
  cadre(scene, 1, 'cadre', [1.1, .55, .5], 0, 0); const sortie = cadre(scene, 2, 'cadre', [.0006, .001, .002], 0, 0); sortie.m.uniforms.ouvert.value = 0;
  const etinc = poussiere(scene, 220, [-3.8, 3.8, .4, 3, -109, -86], [.35, .9, 1.2], .022, 0), gris = poussiere(scene, 90, [-3.8, .5, .4, 2.6, -99, -91], [1, .6, .3], .016, .5);
  let eteinte = 0, te = 0; const look = { expo: 1.15, halo: .55, seuil: .7, sature: 1.1, teinte: [1, 1, 1] };
  function souffler(t) { if (!eteinte) { eteinte = 1; te = t; } }
  function rallumer(t) { if (eteinte) { eteinte = 0; te = t; } }
  function maj(t, dt) {
    vent.value = t; const s = t - te, on = eteinte ? Math.max(0, 1 - s / .35) : 1; const v = .92 + .08 * Math.sin(t * 9) * Math.sin(t * 5.3 + 1);
    lum.intensity = 21 * on * v; lum2.intensity = 7 * on; if (flamme) { flamme.material.opacity = on; flamme.visible = on > .02; } gris.material.opacity = .5 * on; lum.castShadow = on > .02;
    const but = eteinte ? lisse(1.4, 8.5, s) : 0; uE.value += (but - uE.value) * Math.min(1, dt * (eteinte ? 3 : 6)); jus.emissiveIntensity = 1.6 * uE.value; lb.forEach((l, i) => l.intensity = uE.value ** 2 * (2.0 + .25 * Math.sin(t * 1.3 + i * 2)));
    uR.value += ((eteinte ? lisse(4, 13, s) : 0) - uR.value) * Math.min(1, dt * 2); etinc.material.opacity = uE.value * .8; sortie.m.uniforms.ouvert.value = eteinte && s > 7 ? 1 : 0; look.expo = 1.15 + uE.value * .55;
  }
  return { scene, style: 2, get ombres() { return !eteinte; }, fond: 0x02040a, maj, souffler, rallumer, lampe: lum.position, get eteinte() { return eteinte; }, get ouvert() { return sortie.m.uniforms.ouvert.value > .5; }, hauteur: () => 0, look, limites: [2.6, 2.6], bloc: (x, z) => { if (Math.hypot(x - 2.25, z + 106.9) < .75) return [Math.min(x, 1.55), z]; return [x, z]; } };
}

// ---------- 4. La suite : le ciel ----------
export function suite() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x01020a); const t = tx.carene;
  const g = new THREE.SphereGeometry(300, 64, 32), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: t }, uV: vent }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D t; varying vec3 d; void main(){ vec3 r = normalize(d); vec2 u = vec2(atan(r.x,-r.z)/1.7+.5, r.y*1.02+.34); float b = smoothstep(.0,.16,u.x)*smoothstep(1.,.84,u.x)*smoothstep(1.,.75,u.y)*smoothstep(-.05,.12,u.y); vec3 c = texture2D(t, clamp(u,0.,1.)).rgb; gl_FragColor = vec4(pow(c,vec3(1.25))*1.25*b + vec3(.004,.006,.02), 1.); }' });
  const ci = new THREE.Mesh(g, m); scene.add(ci); const n = 2600, p = new Float32Array(n * 3), ph = new Float32Array(n), ta = new Float32Array(n); for (let i = 0; i < n; i++) { const a = alea() * 6.283, y = entre(-.35, 1), r = Math.sqrt(1 - Math.min(1, y * y)), d = entre(30, 240); p.set([Math.cos(a) * r * d, y * d, Math.sin(a) * r * d - 120], i * 3); ph[i] = alea() * 6.28; ta[i] = alea() ** 6 * 2.4 + .5; }
  const gs = new THREE.BufferGeometry(); gs.setAttribute('position', new THREE.BufferAttribute(p, 3)); gs.setAttribute('ph', new THREE.BufferAttribute(ph, 1)); gs.setAttribute('ta', new THREE.BufferAttribute(ta, 1)); gs.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
  scene.add(new THREE.Points(gs, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uV: vent }, vertexShader: 'attribute float ph,ta; uniform float uV; varying float f; void main(){ float c = fract(uV*(.12+.05*sin(ph*7.))+ph); f = .25+pow(1.-c,2.5)*1.2; vec4 q = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*q; gl_PointSize = ta*(2.4+f*3.4); }', fragmentShader: 'varying float f; void main(){ float d = length(gl_PointCoord-.5)*2.; gl_FragColor = vec4(vec3(1.,.9,.78)*pow(max(0.,1.-d),2.)*f*1.8, 1.); }' })));
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 40), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uV: vent }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float uV; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); } void main(){ vec2 g = v*vec2(26.,400.); vec2 k = floor(g); float r = h(k); float d = length(fract(g)-.5); float e = step(.72,r)*smoothstep(.32,.0,d)*(.5+.5*sin(uV*2.+r*40.)); float b = smoothstep(0.,.25,v.x)*smoothstep(1.,.75,v.x)*smoothstep(0.,.5,v.y); gl_FragColor = vec4((vec3(.9,.8,1.)*e*1.6+vec3(.05,.06,.14))*b,1.); }' })); ch.rotation.x = -Math.PI / 2; ch.position.set(0, 0, -130); scene.add(ch);
  cadre(scene, 2, 'cadre', [.05, .16, .22]); scene.environmentIntensity = .5; scene.userData.envDe = 'ciel-rose'; const l = new THREE.DirectionalLight(0xffc9a0, 1.2); l.position.set(-2, 3, -120); scene.add(l, l.target); l.target.position.set(0, 1, -110);
  return { scene, style: 3, ombres: false, fond: 0x01020a, avant: cam => ci.position.copy(cam.position), maj: t => { vent.value = t; }, look: { expo: 1.15, halo: .6, seuil: .9, sature: 1.1, teinte: [1, 1, 1] }, limites: [1.1, 1.1], hauteur: () => 0 };
}
export function environnements(r, mondes) { const g = new THREE.PMREMGenerator(r), m = {}; for (const w of mondes) { const k = w.scene.userData.envDe ?? null, t = k ? tx[k] : w.scene.userData.env; if (t) w.scene.environment = m[t.uuid] ??= g.fromEquirectangular(t).texture; } }

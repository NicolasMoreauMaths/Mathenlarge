// Ce qu'on voit : matières, terrain, falaises, herbe, mer, ciel et lumière.
// Une zone dont les mesures sont perdues est en papier ; la couleur y revient par ondes (ONDES : x, z, rayon).
import * as THREE from 'three'; export { THREE };
import { bruit, doux, dedans, melange } from './terrain.js';
import { hasard } from './maths.js';
export const NB = 8, ONDES = { value: Array.from({ length: NB }, () => new THREE.Vector4(0, 0, 0, -20)) }, TEMPS = { value: 0 }, NUIT = { value: 0 }, PAPIER = { value: 0 }, SOLEIL = { value: new THREE.Vector3(-.8, .8, .6) };

const BRUITG = `uniform vec4 uOndes[${NB}];
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float br(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
float bordOndes(vec2 p){ float b = -99.; for (int i = 0; i < ${NB}; i++) b = max(b, uOndes[i].w - distance(p, uOndes[i].xz)); return b + (br(p * .35) - .5) * 5.; }\n`, ENTETE = 'varying vec3 vMonde; uniform float uPapier;\n' + BRUITG;
// Ce qui n'est pas encore mesuré est tout petit. Quand la couleur passe, ça pousse d'un coup, avec un petit rebond.
const POUSSE = `float pousse(vec2 p, float mini){ float t = clamp((bordOndes(p) + .5) / 9., 0., 1.) - 1.; return mix(mini, 1., 1. + 2.9 * t * t * t + 1.9 * t * t); }\n`, DEDANS = `if (ancre.w < .5) transformed = ancre.xyz + (transformed - ancre.xyz) * pousse(ancre.xz, .3);`;
// papier : 0 = toujours en couleur, 1 = devient du papier avec ses courbes de niveau, 2 = papier sans courbes (objets)
// Les matières peintes (veines, planches, pierre, écorce, toile, tuiles) : une image grise qui module la couleur. 128 = inchangé.
export const MATIERES = { value: null }, FEUILLES = { value: null }, SOLS = { herbe: { value: null }, sable: { value: null }, terre: { value: null }, falaise: { value: null } };
export async function images() { const t = new THREE.TextureLoader(), N = Object.keys(SOLS), [a, b, ...L] = await Promise.all(['matieres', 'feuilles', ...N].map(n => t.loadAsync(`modeles/${n}.webp`))); L.forEach((x, i) => { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 6; SOLS[N[i]].value = x; }); for (const x of [a, b]) { x.flipY = false; x.anisotropy = 4; } b.colorSpace = THREE.SRGBColorSpace; MATIERES.value = a; FEUILLES.value = b; FEUIL.map = FEUILC.map = OMBREF.map = b; for (const m of [FEUIL, FEUILC, OMBREF]) m.needsUpdate = true; }
const DETAIL = `uniform sampler2D uMat; float detail(vec2 q, float c){ q.y = -q.y; vec2 k = vec2(.5, 1. / 3.); return textureGrad(uMat, (vec2(mod(c, 2.), floor(c / 2.)) + clamp(fract(q), .003, .997)) * k, dFdx(q) * k, dFdy(q) * k).r * 1.992; }\n`;
// Le terrain : herbe, sable et terre se mélangent selon l'endroit ; deux échelles tournées l'une par rapport à l'autre, pour ne pas voir la répétition
const SOLG = `vec2 ps = vMonde.xz, pt = mat2(.8, .6, -.6, .8) * ps; float gr = smoothstep(.35, .65, br(ps * .13 + 7.));
  vec3 th = mix(texture2D(uHerbe, ps * .27).rgb, texture2D(uHerbe, pt * .19).rgb, gr) * 1.992, ts = mix(texture2D(uSable, ps * vec2(.2, .26)).rgb, texture2D(uSable, pt * .16).rgb, gr) * 1.992, tt = mix(texture2D(uTerre, ps * .24).rgb, texture2D(uTerre, pt * .17).rgb, gr) * 1.992;
  float hb = 1. - vSol.x - vSol.y, kx = clamp(vSol.x + (.5 - th.g * .5) * .9 * step(.01, vSol.x) * step(vSol.x, .99), 0., 1.), ky = clamp(vSol.y + (.5 - th.g * .5) * 1.1 * smoothstep(0., .25, vSol.y) * step(vSol.y, .97), 0., 1. - kx); hb = 1. - kx - ky;
  vec3 dm = th * hb + ts * kx + tt * ky; float grand = detail(ps * .047 + .3, 4.); diffuseColor.rgb *= pow(dm, vec3(1.25)) * (1. + (grand - 1.) * 1.3); matiere = dm.g;`;
const ROCHEG = `vec3 gn = abs(normalize(cross(dFdx(vMonde), dFdy(vMonde)))); gn = pow(gn, vec3(4.)); gn /= gn.x + gn.y + gn.z; float bo2 = br(vMonde.xz * .09) * .8; vec3 tf = (texture2D(uFalaise, vec2(vMonde.z + bo2, vMonde.y) * .17).rgb * gn.x + texture2D(uFalaise, vMonde.xz * .17).rgb * gn.y + texture2D(uFalaise, vec2(vMonde.x + bo2, vMonde.y) * .17).rgb * gn.z) * 1.992;
  float gd = detail(vMonde.xy * .05 + vMonde.zy * .04, 4.); diffuseColor.rgb *= pow(tf, vec3(1.35)) * (.55 + .5 * gd); matiere = pow(tf.g, 1.5);`;
// det : 'objet' (attribut uvm), 'sol' (herbe et sable), 'roche' (parois)
export function habiller(m, papier = 1, plus = '', det = '') {
  m.onBeforeCompile = s => {
    s.uniforms.uOndes = ONDES; s.uniforms.uTemps = TEMPS; s.uniforms.uPapier = PAPIER;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMonde; uniform float uTemps;' + (papier > 1 ? BRUITG + POUSSE : '') + (papier == 2 || papier == 4 ? 'attribute vec4 ancre;' : '')).replace('#include <project_vertex>', (plus || '') + (papier == 2 || papier == 4 ? DEDANS : papier == 3 ? 'transformed *= pousse(instanceMatrix[3].xz, 0.);' : '') + `
      #ifdef USE_INSTANCING
      vMonde = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;
      #else
      vMonde = (modelMatrix * vec4(transformed, 1.)).xyz;
      #endif
      #include <project_vertex>`);
    if (papier == 4) s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nfloat pres = distance(vMonde, cameraPosition); if (pres < 4.5 && fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.0671, .00584)))) > (pres - 1.6) / 2.9) discard;');
    if (det) { s.uniforms.uMat = MATIERES; const obj = det == 'objet'; if (det == 'sol') { s.uniforms.uHerbe = SOLS.herbe; s.uniforms.uSable = SOLS.sable; s.uniforms.uTerre = SOLS.terre; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 sols; varying vec3 vSol;').replace('#include <project_vertex>', 'vSol = sols;\n#include <project_vertex>'); } if (det == 'roche') s.uniforms.uFalaise = SOLS.falaise; if (obj) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 uvm; varying vec3 vUvm;').replace('#include <project_vertex>', 'vUvm = uvm;\n#include <project_vertex>');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (papier ? '' : 'varying vec3 vMonde;') + (obj ? 'varying vec3 vUvm;' : det == 'sol' ? 'varying vec3 vSol; uniform sampler2D uHerbe, uSable, uTerre;' : 'uniform sampler2D uFalaise;') + ' float matiere = 1.;\n//DET').replace('#include <color_fragment>', '#include <color_fragment>\n' + (obj ? 'float dt = 1.; if (vUvm.z < 5.5) dt = detail(vUvm.xy, floor(vUvm.z + .5)); diffuseColor.rgb *= dt; matiere = dt;' : det == 'sol' ? SOLG : ROCHEG)); }
    if (papier > 2) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    if (papier && papier < 5) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + ENTETE).replace('#include <opaque_fragment>', `
      float bo = bordOndes(vMonde.xz), coul = min(smoothstep(0., 1.6, bo), 1. - uPapier);
      if (coul < 1.) {
        float lum = clamp(dot(outgoingLight, vec3(.33)) / max(.1, dot(diffuseColor.rgb, vec3(.33))), 0., 1.7);
        vec3 pap = vec3(.93, .87, .75) * (.5 + .46 * min(lum, 1.2)) * (.97 + .06 * br(vMonde.xz * 3. + vMonde.y * 5.));
        ${papier == 1 ? `float h = vMonde.y / .8 + .25, l = abs(fract(h - .5) - .5) / max(fwidth(h), .0001); ${det == 'roche' ? 'pap = mix(vec3(.34, .37, .47), pap, clamp(matiere * .85 + .12, .25, 1.06)); ' : det == 'sol' ? 'pap *= .8 + .2 * matiere; ' : ''}pap = mix(vec3(.3, .35, .48), pap, .82 + .18 * smoothstep(.6, 1.6, l));
        float hx = abs(fract((vMonde.x + vMonde.z) * .9) - .5) / max(fwidth((vMonde.x + vMonde.z) * .9), .0001); pap = mix(pap, vec3(.3, .35, .48), (1. - smoothstep(.4, 1.3, hx)) * .28 * (1. - smoothstep(.35, .75, lum)));` : `pap = mix(pap, outgoingLight, .22);`}
        float ecl = 0.; for (int i = 0; i < ${NB}; i++) ecl = max(ecl, uOndes[i].y);
        outgoingLight = mix(pap, outgoingLight, coul) + ecl * vec3(1.2, .85, .3) * smoothstep(-1.4, 0., bo) * (1. - coul);
      }
      #include <opaque_fragment>`);
  };
  const avant = m.onBeforeCompile; m.onBeforeCompile = s => { avant(s); s.fragmentShader = s.fragmentShader.replace('//DET', '\n' + DETAIL); };
  m.customProgramCacheKey = () => 'arch' + papier + plus.length + det; return m;
}
const VENT = 'float hv = max(0., transformed.y - ancre.y); transformed.xz += vec2(.022, .014) * hv * sin(uTemps * 1.5 + ancre.x * .7 + ancre.z * .4 + transformed.x * .8) + .02 * min(hv, 1.) * sin(uTemps * 4.1 + transformed.x * 3. + transformed.z * 4.);';
export const PEINT = habiller(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.FrontSide }), 2, '', 'objet'), PEINTC = habiller(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.FrontSide }), 0, '', 'objet');
export const FEUIL = habiller(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaTest: .45, shadowSide: THREE.DoubleSide }), 4, VENT), FEUILC = habiller(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaTest: .45 }), 5, '');

// L'ombre des choses qui poussent grandit avec elles
export const OMBRE = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), OMBREF = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide, alphaTest: .45 }); OMBRE.onBeforeCompile = OMBREF.onBeforeCompile = s => { s.uniforms.uOndes = ONDES; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ancre;' + BRUITG + POUSSE).replace('#include <project_vertex>', DEDANS + '\n#include <project_vertex>'); };

// ── La peau du terrain ─────────────────────────────────────────────────────
const COL = { sable: 0xf2d9a0, mouille: 0xd4b57c, herbe: 0x93c353, herbe2: 0x6fae4a, sec: 0xc3cc66, roche: 0xa8937c, roche2: 0x857264, chemin: 0xe2c287 }, c1 = new THREE.Color(), c2 = new THREE.Color();
const POIDS = [0, 0, 0]; function teinte(TR, x, y, z, ny, chemins) {
  const n = bruit(x * .22, z * .22, 31), f = bruit(x * .9, z * .9, 32); c1.set(COL.herbe).lerp(c2.set(COL.herbe2), doux(.35, .75, n)).lerp(c2.set(COL.sec), doux(.62, .9, bruit(x * .07, z * .07, 33)) * .8);
  if (y > TR.Y1 - .5) c1.lerp(c2.set(0xa9c95d), .35);
  c1.lerp(c2.set(COL.sable), 1 - doux(1.05, 1.5, y + (n - .5) * .7)); c1.lerp(c2.set(COL.mouille), 1 - doux(.05, .5, y)); POIDS[0] = 1 - doux(1.05, 1.5, y + (n - .5) * .7);
  let k = 0; for (const [ax, az, bx, bz, r] of chemins) { const ex = bx - ax, ez = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))); k = Math.max(k, 1 - doux(r * .6, r * 1.15, Math.hypot(x - ax - ex * t, z - az - ez * t) + (f - .5) * 1.4)); } c1.lerp(c2.set(COL.chemin), k * .85 * doux(.9, 1.4, y)); POIDS[1] = k * (1 - POIDS[0]);
  c1.lerp(c2.set(COL.roche), 1 - doux(.62, .82, ny)); return c1.multiplyScalar(.94 + f * .1);
}
export function terrain(TR, chemins) {
  const g = new THREE.Group(), X0 = -84, Z0 = -74, P = 1.15, NX = 148, NZ = 122, pos = [], col = [], idx = [], H = [], sols = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x = X0 + i * P, z = Z0 + j * P, y = TR.peau(x, z); H.push(y); pos.push(x, y, z); }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; if (Math.max(H[a], H[b], H[c], H[d]) < -5.5) continue; if ((i + j) % 2) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const N = geo.attributes.normal;
  for (let i = 0; i < H.length; i++) { const c = teinte(TR, pos[i * 3], H[i], pos[i * 3 + 2], N.getY(i), chemins); col.push(c.r, c.g, c.b); sols.push(...POIDS); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('sols', new THREE.Float32BufferAttribute(sols, 3));
  const m = new THREE.Mesh(geo, habiller(new THREE.MeshLambertMaterial({ vertexColors: true }), 1, '', 'sol')); m.receiveShadow = true; g.add(m);
  // Les parois : elles suivent exactement les limites, avec une lèvre d'herbe
  const roc = [], rcol = [], cap = [], ccol = [], csol = []; const tri = (A, C, a, b, c, ca, cb, cc) => { A.push(...a, ...b, ...c); for (const q of [ca, cb, cc]) C.push(q.r, q.g, q.b); };
  const paroi = (poly, haut, bas, sens, droit) => {
    const n = poly.length, pts = []; for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 1.7)); for (let q = 0; q < k; q++) pts.push([a[0] + (b[0] - a[0]) * q / k, a[1] + (b[1] - a[1]) * q / k]); }
    const M = pts.length, nor = pts.map((p, i) => { const a = pts[(i + M - 1) % M], b = pts[(i + 1) % M], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / L * sens, -(b[0] - a[0]) / L * sens]; });   // vers le bas de la paroi
    const s0 = dedans(poly, pts[0][0] + nor[0][0] * .3, pts[0][1] + nor[0][1] * .3) > 0 ? -1 : 1, S = sens < 0 ? -s0 : s0;
    const colonnes = pts.map((p, i) => { const h = haut(p[0], p[1]), v = [nor[i][0] * S, nor[i][1] * S], b = bas(p[0] + v[0] * 2, p[1] + v[1] * 2), R = Math.max(1, Math.round((h - b + .8) / 1.6)), L = []; if (h - b < .4) return null; const dr = droit(p[0], p[1]); for (let r = 0; r <= R; r++) { const t = r / R, d = r ? (bruit(i * .9 + 5, r * .9, 41) - .35) * 1.25 * dr + t * .3 * dr : 0; L.push([p[0] + v[0] * d, melange(h, b - .8, t), p[1] + v[1] * d]); } return { L, v, h, p }; });
    for (let i = 0; i < M; i++) { const A = colonnes[i], B = colonnes[(i + 1) % M]; if (!A || !B) continue; const R = Math.max(A.L.length, B.L.length) - 1, at = (c, r) => c.L[Math.min(r, c.L.length - 1)];
      for (let r = 0; r < R; r++) { const q = [at(A, r), at(B, r), at(A, r + 1), at(B, r + 1)], k = bruit(i * 1.3, r * 1.7, 42); c1.set(COL.roche).lerp(c2.set(COL.roche2), k).multiplyScalar(.99 + bruit(i, r, 43) * .1); const c = c1.clone(), d = c1.clone().multiplyScalar(.93); const flip = S * sens > 0; if (flip) { tri(roc, rcol, q[0], q[1], q[2], c, c, c); tri(roc, rcol, q[1], q[3], q[2], d, d, d); } else { tri(roc, rcol, q[0], q[2], q[1], c, c, c); tri(roc, rcol, q[1], q[2], q[3], d, d, d); } }
      const inn = c => { const x = c.p[0] - c.v[0] * 3.7, z = c.p[1] - c.v[1] * 3.7, y = TR.base(x, z); return [x, Math.abs(y - c.h) < 1 ? y : c.h, z]; }, a = [A.L[0][0] + A.v[0] * .12, A.h, A.L[0][2] + A.v[1] * .12], b = [B.L[0][0] + B.v[0] * .12, B.h, B.L[0][2] + B.v[1] * .12], a2 = inn(A), b2 = inn(B), T = p => { const c = teinte(TR, p[0], p[1], p[2], 1, chemins).clone(); c.s = [...POIDS]; return c; }, Q = (p, q, r) => { const a = [T(p), T(q), T(r)]; for (const c of a) csol.push(...c.s); return a; }; for (const p of [a, b, a2, b2]) p[1] += .012;
      const up = (p, q, r) => { const y = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]); y > 0 ? tri(cap, ccol, p, q, r, ...Q(p, q, r)) : tri(cap, ccol, p, r, q, ...Q(p, r, q)); }; up(a, b, a2); up(b, b2, a2);
      const bas2 = p => [p[0], p[1] - .22, p[2]], h1 = T(a).multiplyScalar(.8), h2 = T(b).multiplyScalar(.8); tri(roc, rcol, a, b, bas2(a), h1, h2, h1); tri(roc, rcol, b, bas2(b), bas2(a), h2, h2, h1); }
  };
  const hors = (x, z) => 1; const lisse = (x, z) => Math.abs(z + 8) < .6 && Math.abs(x) < 8.5 ? .25 : 1;
  paroi(TR.plateau, (x, z) => TR.Y1, TR.base, 1, lisse); paroi(TR.corniche, () => TR.YC, TR.base, 1, hors); paroi(TR.cime, () => TR.Y2, TR.base, 1, hors);
  paroi(TR.riviere, (x, z) => dedans(TR.ile, x, z) > 6 && dedans(TR.plateau, x, z) < 1 ? 1.6 : -9, () => -1.3, -1, () => .5);
  for (const [A, C, plat] of [[roc, rcol, true], [cap, ccol, false]]) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); if (plat) q.computeVertexNormals(); else { q.setAttribute('sols', new THREE.Float32BufferAttribute(csol, 3)); const n = new Float32Array(A.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; q.setAttribute('normal', new THREE.BufferAttribute(n, 3)); } const o = new THREE.Mesh(q, habiller(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: plat, side: THREE.DoubleSide }), 1, '', plat ? 'roche' : 'sol')); o.receiveShadow = true; o.castShadow = plat; g.add(o); }
  return g;
}
// ── L'herbe : des touffes qui bougent avec le vent ─────────────────────────
export function herbe(TR, chemins, libre, brin, n = 4600) {
  const g = brin;
  const m = habiller(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.FrontSide }), 3, 'transformedNormal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); vNormal = transformedNormal; transformed.x += transformed.y * .35 * sin(uTemps * 1.6 + instanceMatrix[3].x * .5 + instanceMatrix[3].z * .3);'), I = new THREE.InstancedMesh(g, m, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), H = new THREE.Vector3(0, 1, 0), r = hasard(12); let k = 0;
  for (let e = 0; e < n * 9 && k < n; e++) { const x = -66 + r() * 142, z = -60 + r() * 110; if (bruit(x * .16, z * .16, 51) < .42) continue; const y = TR.base(x, z); if (y < 1.35 || !libre(x, z)) continue; let ok = true; for (const [ax, az, bx, bz, R] of chemins) { const ex = bx - ax, ez = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))); if (Math.hypot(x - ax - ex * t, z - az - ez * t) < R) ok = false; } if (!ok || Math.abs(TR.base(x + .6, z) - y) > .4 || Math.abs(TR.base(x, z + .6) - y) > .4) continue; const s = .75 + r() * .8; M.compose(new THREE.Vector3(x, y - .02, z), q.setFromAxisAngle(H, r() * 6.3), new THREE.Vector3(s, s * (.8 + r() * .6), s)); I.setMatrixAt(k, M); I.setColorAt(k, teinte(TR, x, y, z, 1, chemins)); k++; }
  I.count = k; I.receiveShadow = true; I.frustumCulled = false; return I;
}
// ── La mer ─────────────────────────────────────────────────────────────────
export const vague = (x, z, t) => .13 * Math.sin(x * .16 + t * .9) + .1 * Math.sin(z * .2 - t * 1.1 + x * .06);
export function mer(TR) {
  const T = 200, E = 200, D = new Uint8Array(T * T); for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const y = TR.base((i / T - .5) * E, (j / T - .5) * E); D[j * T + i] = Math.max(0, Math.min(255, (y + 7) / 9 * 255)); }
  const tex = new THREE.DataTexture(D, T, T, THREE.RedFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const g = new THREE.PlaneGeometry(2, 2, 90, 90); g.rotateX(-Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), k = Math.max(Math.abs(x), Math.abs(z)), e = 90 * k + 900 * k ** 5; P.setX(i, k ? x / k * e : 0); P.setZ(i, k ? z / k * e : 0); }
  const m = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uT: TEMPS, uNuit: NUIT, uOndes: ONDES, uFond: { value: tex }, uS: SOLEIL }, fog: true,
    vertexShader: `uniform float uT; uniform sampler2D uFond; varying vec3 vMonde; varying float vH;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); float f = texture2D(uFond, w.xz / ${E}. + .5).r * 9. - 7.; if (max(abs(w.x), abs(w.z)) > ${E / 2 - 1}.) f = -7.; vH = .13 * sin(w.x * .16 + uT * .9) + .1 * sin(w.z * .2 - uT * 1.1 + w.x * .06); w.y += vH * (1. - .8 * smoothstep(-5., -.5, f)); vMonde = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uT, uNuit; uniform sampler2D uFond; uniform vec3 uS; varying float vH;
      #include <common>
      #include <fog_pars_fragment>
      ${ENTETE}
      void main(){ vec2 p = vMonde.xz; float dc = distance(cameraPosition, vMonde); float fond = texture2D(uFond, p / ${E}. + .5).r * 9. - 7.; if (max(abs(p.x), abs(p.y)) > ${E / 2 - 1}.) fond = -7.;
        float b1 = br(p * .3 + uT * .25), b2 = br(p * .75 - uT * .35), b3 = br(p * 2.1 + uT * .5);
        vec3 c = mix(vec3(.03, .29, .5), vec3(.06, .47, .63), smoothstep(-.2, .25, vH + (b1 - .5) * .3)); c = mix(c, vec3(.2, .76, .74), smoothstep(-6.4, -1., fond)); c = mix(c, vec3(.62, .93, .82), smoothstep(-1.8, -.1, fond) * .7);
        float lum = 1. - smoothstep(20., 160., dc); c += vec3(.2, .24, .2) * smoothstep(.62, .66, b1 * .55 + b2 * .35 + b3 * .2) * lum * .8;
        vec2 pas = vec2(1. / ${E}., 0.), q = p / ${E}. + .5; float raide = 4.5 * length(vec2(texture2D(uFond, q + pas.xy).r - texture2D(uFond, q - pas.xy).r, texture2D(uFond, q + pas.yx).r - texture2D(uFond, q - pas.yx).r));
        float ec = fond - 3.4 * smoothstep(.9, 2.4, raide) + .42 * sin(uT * .7 + b1 * 5.) + b2 * .5; c = mix(c, vec3(.98, 1., .97), smoothstep(-.75, -.35, ec) * (.55 + .45 * step(.4, b3))); c = mix(c, vec3(.98, 1., .97), (1. - smoothstep(.02, .1, abs(ec + 1.5))) * .5);
        vec3 V = normalize(cameraPosition - vMonde), N = normalize(vec3((b2 - .5) * .5, 1., (b3 - .5) * .5)); float sp = pow(max(dot(reflect(-V, N), normalize(uS)), 0.), 90.); c += vec3(1., .9, .6) * sp * .9 * (1. - uNuit); float fr = pow(1. - max(dot(V, vec3(0., 1., 0.)), 0.), 4.); c = mix(c, vec3(.72, .88, .95), fr * .45);
        c = mix(c, c * vec3(.1, .17, .4), uNuit); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}
// ── Ciel, nuages, soleil ───────────────────────────────────────────────────
export function ciel(scene) {
  const lin = h => new THREE.Color(h), u = { h: { value: lin(0x3f9fe6) }, b: { value: lin(0xd8eef5) }, uS: { value: SOLEIL.value.clone().normalize() }, uN: NUIT, uT: TEMPS };
  const d = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform vec3 h, b, uS; uniform float uN, uT; varying vec3 v; ${ENTETE.replace('varying vec3 vMonde;', '')} 
    float fb(vec2 p){ return br(p) * .5 + br(p * 2.1 + 3.) * .28 + br(p * 4.3 + 7.) * .15 + br(p * 9. + 1.) * .07; }
    void main(){ vec3 n = normalize(v); float y = max(n.y, 0.); vec3 c = mix(b, h, pow(smoothstep(0., .6, y), .7)); float s = dot(n, uS); c += vec3(1., .85, .55) * (smoothstep(.9982, .9988, s) + .35 * pow(max(s, 0.), 24.)) * (1. - uN);
    vec2 q = n.xz / (y + .16) * 1.5 + uT * .006; float f = fb(q), e = smoothstep(.52, .6, f), o = smoothstep(.52, .74, fb(q + uS.xz * .13)); vec3 nu = mix(vec3(1.), vec3(.78, .86, .95), o); c = mix(c, nu * mix(1., .14, uN), e * .92 * smoothstep(.02, .16, y));
    vec2 g = n.xz / (y + .3) * 60.; float et = step(.985, hs(floor(g))) * (1. - smoothstep(.05, .35, length(fract(g) - .5))); vec3 nt = mix(vec3(.05, .09, .22), vec3(.012, .022, .08), smoothstep(0., .5, y)) + et * (1. - e) * (.7 + .3 * sin(uT * 2. + g.x)); c = mix(c, nt + e * .03, uN); gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
    }` })); d.frustumCulled = false; d.renderOrder = -1; scene.add(d);
  const sol = new THREE.DirectionalLight(0xfff0d2, 3), amb = new THREE.HemisphereLight(0xcfe8ff, 0xb8a070, 1.55); scene.add(sol, sol.target, amb);
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); const k = sol.shadow.camera; k.left = k.bottom = -26; k.right = k.top = 26; k.near = 1; k.far = 130; sol.shadow.bias = -.0006; sol.shadow.normalBias = .05;
  scene.fog = new THREE.Fog(0xd8eef5, 90, 460); const jour = lin(0xd8eef5), sombre = new THREE.Color().setRGB(.03, .055, .15), or = lin(0xffc98a), V = new THREE.Vector3();
  return { dome: d, sol, suivre(p) { const s = 52 / 1024; V.copy(u.uS.value).multiplyScalar(70); sol.target.position.set(Math.round(p.x / s) * s, p.y, Math.round(p.z / s) * s); sol.position.copy(sol.target.position).add(V); sol.target.updateMatrixWorld(); },
    nuit(k) { NUIT.value = k; const c = Math.sin(Math.min(1, k * 1.4) * Math.PI); sol.intensity = melange(3, .55, k); amb.intensity = melange(1.55, .6, k); sol.color.setHex(0xfff0d2).lerp(or, c * .8).lerp(c2.setHex(0x9db8ff), k > .7 ? (k - .7) / .3 : 0); scene.fog.color.copy(jour).lerp(or, c * .6).lerp(sombre, k); u.b.value.copy(jour).lerp(or, c * .8); } };
}

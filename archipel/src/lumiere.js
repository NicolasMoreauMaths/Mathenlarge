// La lumière et les petites textures calculées au démarrage : étalonnage des couleurs, ombres de contact, eau.
import * as THREE from 'three'; import { dedans } from './terrain.js';
const CH = THREE.ShaderChunk;
// La brume se mélange avant l'étalonnage : même image avec ou sans le mode « beau »
CH.opaque_fragment += '\n#ifdef USE_FOG\n float brume = smoothstep(fogNear, fogFar, vFogDepth); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, brume * .85);\n#endif'; CH.fog_fragment = '';
// L'étalonnage : hautes lumières adoucies, ombres un peu bleues, lumières un peu dorées
export const ETAL = `vec3 etalonne(vec3 c){ c = max(c, 0.) * 1.06; float p = max(c.r, max(c.g, c.b)); if (p > .74) { float q = 1. - .0676 / (p - .48); c = mix(c * q / p, vec3(q), 1. - 1. / (.16 * (p - q) + 1.)); }
  float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.05); c *= mix(vec3(.9, .96, 1.12), vec3(1.035, 1.005, .95), smoothstep(.0, .42, l)); return c * mix(.86, 1.03, smoothstep(0., .3, l)); }`;
CH.tonemapping_pars_fragment = CH.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', ETAL + '\nvec3 CustomToneMapping( vec3 color ) { return etalonne(color * toneMappingExposure); }');

// Les ombres de contact : au pied des murs, des troncs, des rochers et des falaises. Une seule image pour toute l'île.
export const CONTACT = { value: null }, AIRE = [-90, -80, 184, 160]; const L = 368, H = 320; let fond = null, D = null;
export function contacts(TR, COLL) {
  if (!fond) {
    fond = new Float32Array(L * H).fill(1); D = new Uint8Array(L * H); const pas = 2, q = [[TR.plateau, TR.Y1], [TR.corniche, TR.YC], [TR.cime, TR.Y2]];
    for (let j = 0; j < H; j += pas) for (let i = 0; i < L; i += pas) { const x = AIRE[0] + (i + .5) / L * AIRE[2], z = AIRE[1] + (j + .5) / H * AIRE[3]; let k = 1; for (const [P] of q) { const d = -dedans(P, x, z, 7); if (d > -.6 && d < 7) k *= 1 - .5 * Math.exp(-Math.max(0, d - .8) / 1.7); } if (k < 1) for (let b = 0; b < pas; b++) for (let a = 0; a < pas; a++) fond[(j + b) * L + i + a] = k; }
  }
  const F = fond.slice(), u = AIRE[2] / L; for (const [x, z, r, bas, , auto] of COLL) { if (auto) continue; const R = r + Math.min(1.9, .7 + r * .7), i0 = Math.floor((x - R - AIRE[0]) / u), i1 = Math.ceil((x + R - AIRE[0]) / u), j0 = Math.floor((z - R - AIRE[1]) / u), j1 = Math.ceil((z + R - AIRE[1]) / u); for (let j = Math.max(0, j0); j < Math.min(H, j1); j++) for (let i = Math.max(0, i0); i < Math.min(L, i1); i++) { const d = Math.hypot(AIRE[0] + (i + .5) * u - x, AIRE[1] + (j + .5) * u - z); if (d < R) { const t = d < r * .8 ? 1 : 1 - (d - r * .8) / (R - r * .8); F[j * L + i] *= 1 - .52 * t * t; } } }
  for (let i = 0; i < F.length; i++) D[i] = Math.max(70, F[i] * 255); if (!CONTACT.value) { const t = CONTACT.value = new THREE.DataTexture(D, L, H, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; } CONTACT.value.needsUpdate = true;
}
// L'eau : pente des vagues (r, v), filet de lumière (b), hauteur (a). Se répète sans raccord.
export function imageEau(N = 192) {
  const P = 6.28318, on = []; let g = 7; const al = () => (g = g * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const a = Math.round((al() - .5) * 14), b = Math.round((al() - .5) * 14); if (a || b) on.push([a, b, al() * P, .9 / Math.hypot(a, b) ** 1.1]); }
  const G = 7, pts = Array.from({ length: G * G }, () => [al(), al()]), A = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N; let h = 0, dx = 0, dy = 0; for (const [a, b, f, k] of on) { const t = P * (a * x + b * y) + f, c = Math.cos(t) * k; h += Math.sin(t) * k; dx += c * a; dy += c * b; }
    const u = x * G + h * .07, v = y * G + dx * .02, I = Math.floor(u), J = Math.floor(v); let d1 = 9, d2 = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const c = pts[((J + q + G) % G) * G + (I + p + G) % G], e = (I + p + c[0] - u) ** 2 + (J + q + c[1] - v) ** 2; if (e < d1) { d2 = d1; d1 = e; } else if (e < d2) d2 = e; }
    const w = Math.sqrt(d2) - Math.sqrt(d1), o = (j * N + i) * 4; A[o] = Math.max(0, Math.min(255, 128 + dx * 11)); A[o + 1] = Math.max(0, Math.min(255, 128 + dy * 11)); A[o + 2] = 255 * Math.exp(-w * 7.5); A[o + 3] = Math.max(0, Math.min(255, 128 + h * 34)); }
  const t = new THREE.DataTexture(A, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t;
}

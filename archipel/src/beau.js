// Le mode « beau », pour les appareils qui en ont la force : recoins ombrés, lueur des lumières, image lissée.
// main.js l'allume quand le jeu tourne largement assez vite, et l'éteint pour de bon s'il ralentit.
import * as THREE from 'three'; import { ETAL } from './lumiere.js';
const VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', passe = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
export function beau(rendu) {
  const cible = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o }); const A = cible({ depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }), O = cible({ type: THREE.UnsignedByteType }), B1 = cible(), B2 = cible(), C1 = cible(), C2 = cible();
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), S = new THREE.Scene().add(q), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; const u = v => ({ value: v }), T = new THREE.Vector2();
  const PROF = 'uniform sampler2D tP; uniform vec2 np; uniform vec3 pr; float prof(vec2 p){ float z = texture2D(tP, p).r * 2. - 1.; return 2. * np.x * np.y / (np.y + np.x - z * (np.y - np.x)); }';
  const com = { tP: u(A.depthTexture), np: u(new THREE.Vector2()), pr: u(new THREE.Vector3()) };
  // recoins : douze points autour de chaque pixel, en spirale, dans l'espace de la caméra
  const occ = passe({ ...com, t: u(new THREE.Vector2()) }, `varying vec2 v; uniform vec2 t; ${PROF}
    vec3 pos(vec2 p, float z){ return vec3((p * 2. - 1.) * pr.xy * z, -z); }
    void main(){ float z = prof(v); if (z > 90.) { gl_FragColor = vec4(1.); return; } vec3 P = pos(v, z), dx1 = pos(v + vec2(t.x, 0.), prof(v + vec2(t.x, 0.))) - P, dx2 = P - pos(v - vec2(t.x, 0.), prof(v - vec2(t.x, 0.))), dy1 = pos(v + vec2(0., t.y), prof(v + vec2(0., t.y))) - P, dy2 = P - pos(v - vec2(0., t.y), prof(v - vec2(0., t.y)));
      vec3 N = normalize(cross(abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, abs(dy1.z) < abs(dy2.z) ? dy1 : dy2)); vec2 g = mod(floor(gl_FragCoord.xy), 4.); float a = (g.x + mod(g.y * 2. + floor(g.x / 2.), 4.) * 4.) / 16. * 6.2832, R = .85, o = 0.; vec2 r = R / (z * pr.xy) * .5; r = min(r, vec2(.12));
      for (int i = 0; i < 12; i++) { float k = (float(i) + .5) / 12., b = a + float(i) * 2.4; vec2 p = v + vec2(cos(b), sin(b)) * r * k; vec3 d = pos(p, prof(p)) - P; float l = dot(d, d); o += max(0., dot(d, N) - .025 - z * .0012) / (l + .02) * smoothstep(R * R * 2.2, 0., l); }
      gl_FragColor = vec4(mix(clamp(1. - o * .19, 0., 1.), 1., smoothstep(45., 90., z))); }`);
  const vif = passe({ t: u(A.texture), px: u(new THREE.Vector2()) }, 'varying vec2 v; uniform sampler2D t; uniform vec2 px; vec3 f(vec2 o){ vec3 c = min(texture2D(t, v + o * px).rgb, 6.); return c * smoothstep(.85, 1.6, max(c.r, max(c.g, c.b))); } void main(){ gl_FragColor = vec4((f(vec2(-1.)) + f(vec2(1.)) + f(vec2(-1., 1.)) + f(vec2(1., -1.))) * .25, 1.); }');
  const flou = passe({ t: u(null), d: u(new THREE.Vector2()) }, 'varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, v).rgb * .2270; c += (texture2D(t, v + d * 1.3846).rgb + texture2D(t, v - d * 1.3846).rgb) * .3162 + (texture2D(t, v + d * 3.2308).rgb + texture2D(t, v - d * 3.2308).rgb) * .0703; gl_FragColor = vec4(c, 1.); }');
  const fin = passe({ t: u(A.texture), o: u(O.texture), b: u(B1.texture), c: u(C1.texture), px: u(new THREE.Vector2()), k: u(0), ...com }, `varying vec2 v; uniform sampler2D t, o, b, c; uniform vec2 px; uniform float k; ${PROF} ${ETAL}
    void main(){ float z = prof(v), s = 0., n = 0.; for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { vec2 p = v + (vec2(float(i), float(j)) - 1.5) * px; float w = 1. / (.02 * z + abs(prof(p) - z)); s += texture2D(o, p).r * w; n += w; }
      float a = mix(1., s / n, k); vec3 x = texture2D(t, v).rgb; float l = dot(x, vec3(.3, .6, .1)); x *= mix(mix(vec3(.3, .33, .48), vec3(1.), a), vec3(1.), smoothstep(.9, 1.6, l)); x += (texture2D(b, v).rgb * .22 + texture2D(c, v).rgb * .3) * k; vec2 e = v - .5; x *= 1. - dot(e, e) * .42 * k;
      x = etalonne(x); gl_FragColor = vec4(x, 1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb += (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) - .5) / 255.; }`);
  const va = (m, c) => { q.material = m; rendu.setRenderTarget(c); rendu.render(S, cam); };
  let k = 0; return { libere() { for (const c of [A, O, B1, B2, C1, C2]) c.dispose(); }, rendre(scene, vue, dt) {
    rendu.getDrawingBufferSize(T); const W = T.x, H = T.y; if (A.width != W || A.height != H) { A.setSize(W, H); O.setSize(W >> 1, H >> 1); B1.setSize(W >> 2, H >> 2); B2.setSize(W >> 2, H >> 2); C1.setSize(W >> 4, H >> 4); C2.setSize(W >> 4, H >> 4); }
    k = Math.min(1, k + dt); fin.uniforms.k.value = k; const P = vue.projectionMatrix.elements; com.np.value.set(vue.near, vue.far); com.pr.value.set(1 / P[0], 1 / P[5], 0); occ.uniforms.t.value.set(2 / W, 2 / H); fin.uniforms.px.value.set(2 / W, 2 / H); vif.uniforms.px.value.set(1.5 / W, 1.5 / H);
    rendu.setRenderTarget(A); rendu.render(scene, vue); const om = rendu.shadowMap.autoUpdate; rendu.shadowMap.autoUpdate = false; va(occ, O); va(vif, B1); const f = (a, b, w, h) => { flou.uniforms.t.value = a.texture; flou.uniforms.d.value.set(1 / w, 0); va(flou, b); flou.uniforms.t.value = b.texture; flou.uniforms.d.value.set(0, 1 / h); va(flou, a); }; f(B1, B2, W >> 2, H >> 2); flou.uniforms.t.value = B1.texture; flou.uniforms.d.value.set(1 / (W >> 4), 0); va(flou, C1); f(C1, C2, W >> 4, H >> 4); f(C1, C2, W >> 4, H >> 4); va(fin, null); rendu.shadowMap.autoUpdate = om; } };
}

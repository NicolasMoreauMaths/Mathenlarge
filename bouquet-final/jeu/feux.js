// Les feux : chaque étincelle est calculée par la carte graphique à partir de son départ (aucun calcul par image côté processeur).
import * as T from '../lib/three.module.min.js';

export const COULEURS = {
  or: [3.2, 1.75, .55], rouge: [3.4, .42, .3], bleu: [.45, 1.15, 3.6], vert: [.5, 3, .85], violet: [2, .6, 3.4], blanc: [2.5, 2.5, 2.7], rose: [3.4, .7, 1.7], turquoise: [.35, 2.7, 2.7], orange: [3.5, 1.1, .25],
};
const S = 7, H = Math.random, TAU = Math.PI * 2;

export class Feux {
  constructor(monde, fumee) {
    this.monde = monde; const max = this.max = 9000, g = this.g = new T.InstancedBufferGeometry(), P = [], I = []; for (let i = 0; i <= S; i++) { P.push(i / S, -1, 0, i / S, 1, 0); if (i < S) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); this.A = {};
    for (const [n, k] of [['aO', 4], ['aV', 4], ['aC', 4], ['aK', 4], ['aD', 4]]) { const a = this.A[n] = new T.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); } for (let i = 0; i < max; i++) this.A.aO.array[i * 4 + 3] = -99;
    this.i = 0; this.haut = 0; this.sales = []; g.instanceCount = 0;
    // aO : départ + instant ; aV : vitesse + durée ; aC : couleur + traînée ; aK : frottement, gravité, taille, scintillement ; aD : couleur finale
    this.m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: monde.U, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: `attribute vec4 aO, aV, aC, aK, aD; uniform float uT, uEch; varying vec3 vC; varying float vB, vL;
      vec3 pos(float a){ float k = aK.x; vec3 p = aO.xyz + aV.xyz * (k > .01 ? (1. - exp(-k * a)) / k : a); p.y -= aK.y * (k > .01 ? (a - (1. - exp(-k * a)) / k) / k : a * a * .5); return p; }
      void main(){ float age = uT - aO.w; if (age < 0. || age > aV.w) { gl_Position = vec4(2., 2., 2., 1.); vC = vec3(0.); vB = vL = 0.; return; }
        float v = age / aV.w, tr = min(aC.w, age), a = age - tr * position.x; vec3 p = pos(a), q = pos(max(0., a - .02)); vec2 d = p.xy - q.xy; float l = length(d); d = l > 1e-4 ? d / l : vec2(0., 1.);
        float w = aK.z * uEch * (1. - position.x * .75) * (v > .8 ? 1. - (v - .8) * 3. : 1.); vec2 n = vec2(-d.y, d.x) * position.y * w; if (position.x == 0.) n += d * w; // tête arrondie
        float f = pow(1. - v, 1.15) * pow(1. - position.x, 1.35); float s = fract(sin(dot(aV.xy, vec2(12.98, 78.2))) * 43758.5); if (aK.w > 0.) { float c = sin(uT * (28. + s * 40.) + s * 90.); f *= mix(1., smoothstep(.1, .9, c) * 2.6, aK.w * smoothstep(.25, .6, v)); }
        float ch = exp(-age * 9.); vC = (mix(aC.rgb, aD.rgb, smoothstep(aD.w, aD.w + .3, v)) + vec3(5., 4.4, 3.6) * ch) * f; vB = position.y; vL = position.x; gl_Position = projectionMatrix * viewMatrix * vec4(p + vec3(n, 0.), 1.); }`,
      fragmentShader: 'precision highp float; varying vec3 vC; varying float vB, vL; void main(){ float b = 1. - vB * vB; gl_FragColor = vec4(vC * b * b, 1.); }' }));
    this.m.frustumCulled = false; this.m.renderOrder = 7; monde.scene.add(this.m);
    // Fumée : de vraies bouffées dessinées, éclairées par les éclats
    const ng = this.ng = new T.InstancedBufferGeometry(); ng.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); ng.setIndex([0, 1, 2, 0, 2, 3]); this.nmax = 160; this.N = {}; for (const [n, k] of [['aP', 4], ['aQ', 4], ['aR', 4]]) { this.N[n] = new T.InstancedBufferAttribute(new Float32Array(this.nmax * k), k); ng.setAttribute(n, this.N[n]); } for (let i = 0; i < this.nmax; i++) this.N.aP.array[i * 4 + 3] = -99; this.ni = 0; ng.instanceCount = this.nmax;
    this.nm = new T.Mesh(ng, new T.ShaderMaterial({ uniforms: { ...monde.U, tF: { value: fumee } }, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 aP, aQ, aR; uniform float uT; varying vec2 vU; varying float vA; varying vec3 vP; void main(){ float age = uT - aP.w, v = age / aQ.w; if (v < 0. || v > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; } vec2 q = position.xy - .5; float r = aR.x + age * aR.y, s = aQ.z * (.35 + 1.3 * (1. - exp(-age * .9))); q = mat2(cos(r), sin(r), -sin(r), cos(r)) * q * s; vec3 p = vec3(aP.xy + aQ.xy * age + q, aP.z); vP = p; vU = (position.xy + vec2(aR.z, aR.w)) * .5; vA = smoothstep(0., .06, v) * pow(1. - v, 1.5); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
      fragmentShader: 'precision highp float; uniform sampler2D tF; uniform vec3 uLP[5], uLC[5], uCiel; varying vec2 vU; varying float vA; varying vec3 vP; void main(){ float a = texture2D(tF, vU).r * vA * .3; vec3 L = uCiel * .5; for (int i = 0; i < 5; i++) { vec3 d = uLP[i] - vP; L += uLC[i] / (1. + dot(d, d) * .03) * .03; } gl_FragColor = vec4(L * a, a * .45); }' }));
    this.nm.frustumCulled = false; this.nm.renderOrder = 4; monde.scene.add(this.nm); this.attente = [];
  }
  /** Une étincelle. o : couleur c, vie v, traînée tr, frottement k, gravité g, taille s, scintillement w, retard dt, couleur finale c2 (à partir de m) */
  e(x, y, z, vx, vy, vz, o) { const A = this.A, i = this.i; this.i = (i + 1) % this.max; this.haut = Math.max(this.haut, i + 1); const c = o.c, d = o.c2 || c; A.aO.setXYZW(i, x, y, z, this.monde.t + (o.dt || 0)); A.aV.setXYZW(i, vx, vy, vz, o.v); A.aC.setXYZW(i, c[0], c[1], c[2], o.tr ?? .1); A.aK.setXYZW(i, o.k ?? 1.2, o.g ?? 3, o.s ?? .1, o.w ?? 0); A.aD.setXYZW(i, d[0], d[1], d[2], o.m ?? .5); this.sales.push(i); }
  bouffee(x, y, t = 6, vie = 6, vx = .6, vy = .25, z = -.5) { const i = this.ni; this.ni = (i + 1) % this.nmax; const N = this.N, k = H() * 4 | 0; N.aP.setXYZW(i, x, y, z, this.monde.t); N.aQ.setXYZW(i, vx + H() * .3, vy, t, vie); N.aR.setXYZW(i, H() * 6.3, (H() - .5) * .2, k % 2, k >> 1); this.nsale = true; }
  sphere(n, f) { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), p = i * 2.39996 + H() * .2; f(r * Math.cos(p), y, r * Math.sin(p), i); } }

  /** Éclat en (x, y). type : voir PIECES. n : densité (0,3 à 1). */
  eclater(type, x, y, c = COULEURS.or, c2 = null, t = 1) {
    const q = [.5, .8, 1][this.monde.qualite], N = n => Math.round(n * q), m = this.monde, d2 = c2 || c; let force = 2.6, duree = 1.2;
    const P = {
      pivoine: () => { this.sphere(N(250), (a, b, z) => { const v = (12.5 + H() * 1.6) * t; this.e(x, y, 0, a * v, b * v, z * v, { c, c2: d2, v: 1.5 + H() * .6, k: 1.75, g: 3.2, tr: .16, s: .14 }); }); this.sphere(N(80), (a, b, z) => { const v = 5 * t; this.e(x, y, 0, a * v, b * v, z * v, { c: d2, v: 1.2, k: 1.7, g: 3, tr: .1, s: .11 }); }); },
      chrysantheme: () => { this.sphere(N(130), (a, b, z) => { const v = (13.5 + H() * .8) * t; this.e(x, y, 0, a * v, b * v, z * v, { c, c2: d2, v: 1.9 + H() * .5, k: 1.6, g: 3.4, tr: .6, s: .1, m: .45 }); }); },
      saule: () => { duree = 2.4; force = 2.1; this.sphere(N(120), (a, b, z) => { const v = (9.5 + H() * 2.4) * t; this.e(x, y, 0, a * v, b * v + 2, z * v, { c: [3, 1.6, .5], c2: [1.8, .75, .2], v: 3.2 + H() * .9, k: 1.25, g: 5.4, tr: 1.25, s: .085, w: .55 }); }); },
      palmier: () => { force = 2.8; duree = 1.8; for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + H() * .2, z = (H() - .5) * 8, v = (10.5 + H() * 2.5) * t; for (let k = 0; k < 3; k++) this.e(x, y, 0, Math.cos(a) * v * (1 - k * .05), Math.sin(a) * v * .8 + 3.5, z, { c, c2: [2.6, 1.2, .35], v: 2.4 - k * .25, k: 1.05, g: 5.5, tr: .95, s: .22 - k * .05 }); } this.sphere(N(40), (a, b, z) => this.e(x, y, 0, a * 4, b * 4, z * 4, { c: d2, v: 1, k: 1.4, g: 3, tr: .08, s: .12 })); },
      anneau: () => { const inc = .5 + H() * .5; for (let i = 0; i < N(90); i++) { const a = i / N(90) * TAU, v = 12 * t; this.e(x, y, 0, Math.cos(a) * v, Math.sin(a) * v * inc, Math.sin(a) * v * (1 - inc), { c, v: 1.7 + H() * .2, k: 1.5, g: 2.6, tr: .16, s: .14 }); } this.sphere(N(60), (a, b, z) => this.e(x, y, 0, a * 5.2, b * 5.2, z * 5.2, { c: d2, v: 1.5, k: 1.5, g: 2.8, tr: .1, s: .11 })); },
      crepitant: () => { this.sphere(N(190), (a, b, z) => { const v = (6 + H() * 7) * t; this.e(x, y, 0, a * v, b * v, z * v, { c, c2: [3, 2.9, 2.6], v: 1.9 + H() * 1.1, k: 1.7, g: 2.2, tr: .05, s: .1, w: 1, m: .2 }); }); this.monde.son?.crepite(x); },
      croisette: () => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, v = 13 * t, vx = Math.cos(a) * v, vy = Math.sin(a) * v; this.e(x, y, 0, vx, vy, 0, { c, v: .62, k: 1.4, g: 2.5, tr: .3, s: .15 }); const r = (1 - Math.exp(-1.4 * .6)) / 1.4, X = x + vx * r, Y = y + vy * r - .5; for (let k = 0; k < 4; k++) { const b = a + .785 + k * TAU / 4; this.e(X, Y, 0, Math.cos(b) * 7.5, Math.sin(b) * 7.5, 0, { c: d2, v: .95, k: 1.3, g: 3, tr: .24, s: .12, dt: .58 }); } } },
      coeur: () => { for (let i = 0; i < N(100); i++) { const a = i / N(100) * TAU, X = 16 * Math.sin(a) ** 3, Y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); this.e(x, y, 0, X * .62 * t, Y * .62 * t, (H() - .5) * 2, { c, v: 2 + H() * .3, k: 1.25, g: 1.9, tr: .13, s: .13 }); } },
      ratee: () => { force = .8; duree = .6; for (let i = 0; i < N(40); i++) { const a = H() * TAU, v = 2 + H() * 5; this.e(x, y, 0, Math.cos(a) * v, Math.abs(Math.sin(a)) * v, 0, { c: [2.4, 1, .3], v: .5 + H() * .7, k: 1.4, g: 9, tr: .1, s: .08, w: .5 }); } },
    };
    (P[type] || P.pivoine)(); const l = [(c[0] + d2[0]) / 2, (c[1] + d2[1]) / 2, (c[2] + d2[2]) / 2]; m.eclairer(x, y, l, force * t * (type === 'ratee' ? 1 : 1.5), duree); if (type !== 'ratee') m.secousse = Math.max(m.secousse, .16 * t);
    for (let i = 0; i < (type === 'ratee' ? 1 : 3); i++) this.bouffee(x + (H() - .5) * 5, y + (H() - .5) * 4, 11 * t, 6 + H() * 3);
  }
  /** Une gerbe au ras de l'eau (départ, impact). */
  gerbe(x, y, c, n = 40, v = 9) { for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (H() - .5) * 1.5, u = v * (.3 + H() * .8); this.e(x, y, .1, Math.cos(a) * u, Math.sin(a) * u, (H() - .5) * 3, { c, v: .4 + H() * .8, k: .5, g: 11, tr: .09, s: .07 }); } }
  eau(x) { for (let i = 0; i < 46; i++) { const a = Math.PI / 2 + (H() - .5) * 1.1, u = 3 + H() * 8; this.e(x + (H() - .5), 0, .2, Math.cos(a) * u, Math.sin(a) * u, 0, { c: [.35, .5, .62], v: .5 + H() * .6, k: .3, g: 12, tr: .05, s: .07 }); } }
  /** Fait voler une fusée sur y = f(x), de x0 à x1. Rend une promesse et appelle suivi(x, y) à chaque image. */
  voler(f, x0, x1, { c = COULEURS.or, duree = 1.7, suivi, traine = 1, epais = 1 } = {}) {
    const m = this.monde, y = x => (f.a * x + f.b) * x + f.c; let t = 0, reste = 0, px = x0; m.son?.siffle(duree, x0, x1);
    // Vitesse horizontale constante, comme une vraie fusée retombant sous son poids
    return new Promise(ok => m.animer(dt => { t = Math.min(1, t + dt / duree); const x = x0 + (x1 - x0) * t, vx = (x1 - x0) / duree, vy = (2 * f.a * x + f.b) * vx; reste += dt * 190 * traine; const n = Math.min(24, reste | 0); reste -= n;
      for (let i = 0; i < n; i++) { const u = px + (x - px) * i / n; this.e(u, y(u), 0, vx * .16 + (H() - .5) * 1.8, vy * .12 + (H() - .5) * 1.8, (H() - .5) * 1.5, { c: [c[0] * .9, c[1] * .9, c[2] * .9], c2: [1.6, .7, .2], v: .3 + H() * .75, k: 1.6, g: 4.5, tr: .08, s: .075 * epais, w: .4, m: .3 }); }
      this.e(x, y(x), .1, vx, vy, 0, { c: [4, 3.4, 2.6], v: Math.max(.05, dt * 2.2), k: 0, g: 0, tr: .05, s: .32 * epais }); if ((t * 30 | 0) !== ((t - dt / duree) * 30 | 0)) this.bouffee(x, y(x), 1.7, 2.6, .2, .1); if ((this.tic = (this.tic | 0) + 1) % 4 === 0) m.eclairer(x, y(x), c, .5, .3); px = x; suivi?.(x, y(x), t); if (t >= 1) { ok(); return false; } })); }
  /** Un feu qui court le long d'une courbe (cascade du pont). */
  cascade(f, x0, x1, c, n = 260, duree = 3) { const y = x => (f.a * x + f.b) * x + f.c; for (let k = 0; k < 5; k++) for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + H()) / n; this.e(x, y(x), 0, (H() - .5) * 1.2, -1 - H() * 2, 0, { c, c2: [2, .9, .25], v: 1 + H() * .9, k: .3, g: 5.5, tr: .3, s: .07, w: .5, dt: k * duree / 5 + H() * duree / 5 + Math.abs(x - x0) / Math.abs(x1 - x0) * .6 }); } }
  image() { const s = this.sales; if (s.length) { for (const n in this.A) { const a = this.A[n]; a.clearUpdateRanges(); let min = Infinity, max = -1; for (const i of s) { if (i < min) min = i; if (i > max) max = i; } a.addUpdateRange(min * 4, (max - min + 1) * 4); a.needsUpdate = true; } this.g.instanceCount = this.haut; s.length = 0; } if (this.nsale) { this.nsale = false; for (const n in this.N) this.N[n].needsUpdate = true; } }
}

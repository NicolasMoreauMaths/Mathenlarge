// Le port, la nuit : ciel, ville, eau, repère et caméra. Unité : le mètre. Le plan des tirs est z = 0.
import * as T from '../lib/three.module.min.js';
import { PLANCHES } from './planches.js';
import { Feux } from './feux.js';

export const LUM = 5;               // éclats qui éclairent vraiment la ville
const D = 90;                       // distance de l'œil au plan des tirs
const aleaDe = g => () => (g = (g * 16807) % 2147483647) / 2147483647;
const mix = (a, b, t) => a + (b - a) * t;

const BRUME = 'vec3 brume(vec3 c, float z, float y){ float d = max(0., -z - 12.); float f = 1. - exp(-d * .0085); f *= .55 + .45 * exp(-max(0., y) * .05); return mix(c, uBrume, f); }';
const VS_DECOR = `
attribute vec3 aPos; attribute vec4 aDim; attribute vec4 aUv; attribute vec4 aTeint; attribute vec4 aOpt;
uniform float uT; varying vec2 vUv; varying vec3 vP; varying vec4 vTeint; varying vec4 vOpt; varying float vS; varying vec2 vL;
void main(){
  vec2 q = position.xy; float s = aOpt.w; vL = aDim.xy + q * aDim.zw; vec2 l = vec2((aDim.x + q.x * aDim.z) * s, aDim.y + q.y * aDim.w);
  float b = aOpt.y; // roulis : bateaux, bouées
  if (b > 0.) { float a = sin(uT * .8 + aOpt.x * 9.) * .012 * b + sin(uT * .53 + aOpt.x * 4.) * .008 * b; l = mat2(cos(a), sin(a), -sin(a), cos(a)) * l; l.y += sin(uT * .9 + aOpt.x * 6.) * .09 * b; }
  if (b < 0.) l.y += abs(sin(uT * (3.2 + aOpt.x * 1.6) + aOpt.x * 40.)) * .34 * -b * q.y; // la foule saute sur place
  vec3 p = aPos + vec3(l, 0.); vP = p; vUv = aUv.xy + q * aUv.zw; vTeint = aTeint; vOpt = aOpt; vS = s;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
const FS_DECOR = `precision highp float;
uniform sampler2D tC, tN; uniform vec3 uLP[${LUM}], uLC[${LUM}], uBrume, uCiel, uLune; uniform float uVille, uT, uCoupe, uRelief;
varying vec2 vUv; varying vec3 vP; varying vec4 vTeint; varying vec4 vOpt; varying float vS; varying vec2 vL;
${BRUME}
void main(){
  vec4 c = texture2D(tC, vUv); float a = c.a * vTeint.a; if (a < .012 || vP.y * uCoupe < -.02) discard;
  vec4 r = uRelief > .5 ? texture2D(tN, vUv) : vec4(.5, .5, 0., 1.); vec3 n = vec3(r.rg * 2. - 1., 0.); n.x *= vS; n.z = sqrt(max(.05, 1. - dot(n.xy, n.xy)));
  vec3 al = pow(c.rgb, vec3(2.2)) * vTeint.rgb;
  vec3 L = uCiel * (.55 + .45 * n.y) + uLune * max(0., dot(n, normalize(vec3(.75, .5, .35))));
  // Les lampes du quai montent le long des façades
  float q = smoothstep(-9., -15., vP.z) * exp(-max(0., vP.y - 1.5) * .17) * uVille; L += vec3(1., .5, .2) * q * .34 * step(-60., vP.z);
  // Ce qui sert à jouer (bateaux, radeau, pont) est éclairé par un projecteur du quai
  if (vP.z > -4.) L += vec3(1.5, 1.22, .92) * (.34 + 1.1 * max(0., dot(n, vec3(-.45, .5, .74))));
  for (int i = 0; i < ${LUM}; i++) { vec3 d = uLP[i] - vP; float m = dot(d, d); d *= inversesqrt(m); L += uLC[i] * (.22 + .78 * max(0., dot(n, d))) / (1. + m * .0045); }
  vec3 col = al * L;
  float e = r.b; if (e > .1) { vec2 ce = floor(vec2(vL.x / 3., (vL.y - .75) / 3.)); float id = fract(sin(dot(ce, vec2(12.7, 41.3)) + vOpt.x * 77.) * 4375.85), on = vOpt.z > 1.5 ? 1. : smoothstep(0., .08, uVille * vOpt.z - id); float h = fract(id * 17.3); float v = vOpt.z > 1.5 ? .85 + .15 * sin(uT * 9. + vOpt.x * 20.) : 1.;
    col += smoothstep(.12, .3, e) * on * v * mix(vec3(1.5, .62, .18), vec3(1.35, .95, .5), h) * (.22 + .6 * h); }
  gl_FragColor = vec4(brume(col, vP.z, vP.y), a);
}`;

export const deLaVille = n => PLANCHES[n][0] === 'ville';
class Decor {
  constructor(scene, U, tC, tN, max, coupe = 1) {
    const g = this.g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.A = {}; for (const [n, k] of [['aPos', 3], ['aDim', 4], ['aUv', 4], ['aTeint', 4], ['aOpt', 4]]) { const a = this.A[n] = new T.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); }
    this.L = []; this.max = max; g.instanceCount = 0;
    this.m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, tC: { value: tC }, tN: { value: tN }, uCoupe: { value: coupe }, uRelief: { value: tN ? 1 : 0 } }, vertexShader: VS_DECOR, fragmentShader: FS_DECOR, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide }));
    this.m.frustumCulled = false; scene.add(this.m);
  }
  /** o : { nom | uv+dim, x, y, z, e (échelle), miroir, teinte, alpha, roulis, feu (2 : toujours allumé) } */
  poser(o) { const e = { x: 0, y: 0, z: 0, e: 1, miroir: 0, teinte: [1, 1, 1], alpha: 1, roulis: 0, feu: 1, g: Math.random(), ...o }; this.L.push(e); this.sale = true; return e; }
  oter(e) { const i = this.L.indexOf(e); if (i >= 0) this.L.splice(i, 1); this.sale = true; }
  ecrire() {
    if (!this.sale) return; this.sale = false; const A = this.A; this.L.sort((a, b) => a.z - b.z);
    this.L.forEach((o, i) => { const p = o.nom ? PLANCHES[o.nom].slice(1) : [...o.uv, ...o.dim], s = o.miroir ? -1 : 1;
      A.aPos.setXYZ(i, o.x, o.y, o.z); A.aDim.setXYZW(i, p[4] * o.e, p[5] * o.e, p[6] * o.e, p[7] * o.e); A.aUv.setXYZW(i, p[0], p[1], p[2], p[3]); A.aTeint.setXYZW(i, ...o.teinte, o.alpha); A.aOpt.setXYZW(i, o.g, o.roulis, o.feu, s); });
    for (const n in A) A[n].needsUpdate = true; this.g.instanceCount = this.L.length;
  }
}

/** Lueurs rondes : lampes, guirlandes, fanaux. */
class Lueurs {
  constructor(scene, U, max = 900) {
    const g = this.g = new T.BufferGeometry(); this.P = new T.Float32BufferAttribute(new Float32Array(max * 3), 3); this.C = new T.Float32BufferAttribute(new Float32Array(max * 4), 4); g.setAttribute('position', this.P); g.setAttribute('aC', this.C); g.setDrawRange(0, 0);
    this.L = []; this.m = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'attribute vec4 aC; uniform float uPx, uT; varying vec3 vC; void main(){ float s = fract(position.x * 7.31 + position.y * 3.7); vC = aC.rgb * (.86 + .14 * sin(uT * (2. + 5. * s) + s * 40.)); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); gl_PointSize = max(2., aC.a * uPx * 90. / (90. - position.z)); }',
      fragmentShader: 'precision highp float; varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.; float c = exp(-d * d * 26.) * 2.4 + pow(max(0., 1. - d), 2.6) * .3; gl_FragColor = vec4(vC * c, 1.); }' }));
    this.m.frustumCulled = false; scene.add(this.m);
  }
  poser(x, y, z, c, t = 1.6, groupe = 0) { const o = { x, y, z, c, t, groupe, on: 1 }; this.L.push(o); this.sale = true; return o; }
  ecrire() { if (!this.sale) return; this.sale = false; let i = 0; for (const o of this.L) if (o.on > 0) { this.P.setXYZ(i, o.x, o.y, o.z); this.C.setXYZW(i, o.c[0] * o.on, o.c[1] * o.on, o.c[2] * o.on, o.t); i++; } this.P.needsUpdate = this.C.needsUpdate = true; this.g.setDrawRange(0, i); }
}

/** Tout ce qui est écrit en lumière : nombres du repère, traits, courbes, cibles. */
const ECRIT_W = 1024, ECRIT_H = 1024;
class Enseignes {
  constructor(scene, U) {
    const c = this.c = document.createElement('canvas'); c.width = ECRIT_W; c.height = ECRIT_H; this.x = c.getContext('2d', { willReadFrequently: false }); this.t = new T.CanvasTexture(c); this.t.anisotropy = 4; this.lib = {}; this.cx = this.cy = 0;
    const g = this.g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.max = 260; this.A = {}; for (const [n, k] of [['aP', 3], ['aD', 3], ['aUv', 4], ['aC', 4]]) { this.A[n] = new T.InstancedBufferAttribute(new Float32Array(this.max * k), k); g.setAttribute(n, this.A[n]); }
    this.L = []; this.m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, tE: { value: this.t } }, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec3 aP, aD; attribute vec4 aUv, aC; uniform float uPx, uEch; varying vec2 vUv; varying vec4 vC; void main(){ vec2 q = position.xy; vec2 d = aD.z > .5 ? aD.xy * uEch : max(aD.xy, vec2(1.4 / uPx)); vec3 p = aP + vec3((q - .5) * d, 0.); vUv = aUv.xy + q * aUv.zw; vC = aC; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
      fragmentShader: 'precision highp float; uniform sampler2D tE; varying vec2 vUv; varying vec4 vC; void main(){ vec4 t = texture2D(tE, vUv); gl_FragColor = vec4(vC.rgb * t.r * vC.a, t.g * vC.a * .62); }' }));
    this.m.frustumCulled = false; scene.add(this.m);
  }
  /** Dessine un texte une seule fois ; le rouge porte la lumière, le vert l'ombre portée qui le rend lisible. */
  glyphe(txt, taille = 54) {
    const k = txt + taille; if (this.lib[k]) return this.lib[k]; const x = this.x; x.font = `500 ${taille}px Outfit, sans-serif`; const w = Math.ceil(x.measureText(txt).width) + 26, h = taille + 24;
    if (this.cx + w > ECRIT_W) { this.cx = 0; this.cy += h; } const X = this.cx, Y = this.cy; this.cx += w; x.textBaseline = 'middle';
    x.globalCompositeOperation = 'lighter'; x.filter = 'none'; x.shadowColor = '#0f0'; x.shadowBlur = 12; x.fillStyle = '#0f0'; for (let i = 0; i < 2; i++) x.fillText(txt, X + 13, Y + h / 2 + 2); x.shadowBlur = 0; x.fillStyle = '#f00'; x.fillText(txt, X + 13, Y + h / 2 + 2); x.globalCompositeOperation = 'source-over';
    this.t.needsUpdate = true; return this.lib[k] = { u: [X / ECRIT_W, 1 - (Y + h) / ECRIT_H, w / ECRIT_W, h / ECRIT_H], r: w / h };
  }
  plein() { return this.lib.plein ??= (() => { this.x.fillStyle = '#f00'; this.x.fillRect(ECRIT_W - 8, ECRIT_H - 8, 8, 8); this.t.needsUpdate = true; return { u: [1 - 5 / ECRIT_W, 3 / ECRIT_H, 2 / ECRIT_W, 2 / ECRIT_H], r: 1 }; })(); }
  disque() { return this.lib.disque ??= (() => { const g = this.x.createRadialGradient(ECRIT_W - 64, ECRIT_H - 100, 0, ECRIT_W - 64, ECRIT_H - 100, 46); g.addColorStop(0, '#f00'); g.addColorStop(.25, 'rgba(255,0,0,.55)'); g.addColorStop(1, 'rgba(255,0,0,0)'); this.x.fillStyle = g; this.x.fillRect(ECRIT_W - 112, ECRIT_H - 148, 96, 96); this.t.needsUpdate = true; return { u: [(ECRIT_W - 112) / ECRIT_W, 52 / ECRIT_H, 96 / ECRIT_W, 96 / ECRIT_H], r: 1 }; })(); }
  anneau() { return this.lib.anneau ??= (() => { const x = this.x; x.strokeStyle = '#f00'; x.lineWidth = 7; x.beginPath(); x.arc(ECRIT_W - 200, ECRIT_H - 80, 62, 0, 7); x.stroke(); this.t.needsUpdate = true; return { u: [(ECRIT_W - 272) / ECRIT_W, 8 / ECRIT_H, 144 / ECRIT_W, 144 / ECRIT_H], r: 1 }; })(); }
  texte(txt, x, y, h = 1.5, c = [1, 1, 1], a = 1) { const g = this.glyphe(txt); return this.aj({ x, y, l: h * g.r, h, fixe: 1, u: g.u, c, a, txt }); }
  trait(x, y, l, h, c, a = 1) { return this.aj({ x, y, l, h, fixe: 0, u: this.plein().u, c, a }); }
  aj(o) { o.z ??= 0; this.L.push(o); this.sale = true; return o; }
  oter(...os) { for (const o of os.flat()) { const i = this.L.indexOf(o); if (i >= 0) this.L.splice(i, 1); } this.sale = true; }
  ecrire() { if (!this.sale) return; this.sale = false; const A = this.A; this.L.length = Math.min(this.L.length, this.max); this.L.forEach((o, i) => { A.aP.setXYZ(i, o.x, o.y, o.z); A.aD.setXYZ(i, o.l, o.h, o.fixe); A.aUv.setXYZW(i, ...o.u); A.aC.setXYZW(i, ...o.c, o.a); }); for (const n in A) A[n].needsUpdate = true; this.g.instanceCount = this.L.length; }
}

/** Une courbe de lumière y = a x² + b x + c, épaisseur constante à l'écran. */
export class Courbe {
  constructor(monde, f, x0, x1, c, { a = 1, e = .16, tirets = 0, fini = 1 } = {}) {
    this.monde = monde; const N = 150, g = new T.BufferGeometry(), P = new Float32Array((N + 1) * 6), I = []; for (let i = 0; i <= N; i++) { P.set([i / N, -1, 0, i / N, 1, 0], i * 6); if (i < N) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(I);
    this.u = { ...monde.U, uF: { value: new T.Vector3(f.a, f.b, f.c) }, uX: { value: new T.Vector2(x0, x1) }, uC: { value: new T.Vector3(...c) }, uA: { value: a }, uE: { value: e }, uFin: { value: fini }, uTir: { value: tirets } };
    this.m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: 'uniform vec3 uF; uniform vec2 uX; uniform float uE, uEch; varying float vS, vU, vX; void main(){ float x = mix(uX.x, uX.y, position.x); float y = (uF.x * x + uF.y) * x + uF.z, d = 2. * uF.x * x + uF.y; vec2 n = normalize(vec2(-d, 1.)); vS = position.y; vU = position.x; vX = x; vec2 p = vec2(x, y) + n * position.y * uE * uEch * 3.; gl_Position = projectionMatrix * viewMatrix * vec4(p, 0., 1.); }',
      fragmentShader: 'precision highp float; uniform vec3 uC; uniform float uA, uFin, uTir, uT; varying float vS, vU, vX; void main(){ if (vU > uFin) discard; float s = abs(vS); float c = smoothstep(.36, .2, s) + .28 * pow(1. - s, 2.); if (uTir > 0.) c *= smoothstep(.3, .4, abs(fract(vX * uTir) - .5) * 2.); gl_FragColor = vec4(uC * c * uA, 1.); }' }));
    this.m.frustumCulled = false; this.m.renderOrder = 6; monde.scene.add(this.m);
  }
  poser(f, x0, x1) { this.u.uF.value.set(f.a, f.b, f.c); if (x0 !== undefined) this.u.uX.value.set(x0, x1); return this; }
  set fini(v) { this.u.uFin.value = v; } set alpha(v) { this.u.uA.value = v; } get alpha() { return this.u.uA.value; }
  oter() { this.monde.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}

export class Monde {
  constructor(toile) {
    this.toile = toile; const r = this.r = new T.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance', alpha: false }); r.autoClear = false; r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.info.autoReset = false;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(); this.cam.matrixAutoUpdate = true; this.camR = new T.PerspectiveCamera();
    this.f = { X0: -40, X1: 40, Y0: -9, Y1: 40 }; this.but = null; this.oeil = { x: 0, y: 7 }; this.derive = { x: 0, y: 0 }; this.secousse = 0; this.t = 0; this.marges = { h: 0, b: 0, g: 0, d: 0 };
    this.U = { uT: { value: 0 }, uPx: { value: 10 }, uEch: { value: 1 }, uLP: { value: Array.from({ length: LUM }, () => new T.Vector3(0, 20, 0)) }, uLC: { value: Array.from({ length: LUM }, () => new T.Vector3()) }, uBrume: { value: new T.Vector3(.012, .02, .045) }, uCiel: { value: new T.Vector3(.05, .08, .17) }, uLune: { value: new T.Vector3(.09, .12, .2) }, uVille: { value: .3 } };
    this.lums = Array.from({ length: LUM }, () => ({ e: 0, c: [0, 0, 0], t: 9 }));
    this.qualite = 1; this.anims = new Set(); this.mesures = [];
  }
  async charger(suivi = () => {}) {
    const tl = new T.TextureLoader(); let n = 0; const T0 = ['ciel-bleu', 'ciel-lacte', 'ville', 'ville-relief', 'port', 'port-relief', 'foule', 'fumee'];
    const X = {}; await Promise.all(T0.map(async k => { const t = X[k] = await tl.loadAsync(`images/${k}.webp`); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.premultiplyAlpha = false; suivi(++n / T0.length); }));
    this.X = X; this.construire(); return this;
  }
  construire() {
    const { scene, U, X } = this;
    // Ciel
    const plein = new T.PlaneGeometry(2, 2);
    this.uCielM = { uA: { value: X['ciel-bleu'] }, uB: { value: X['ciel-lacte'] }, uMel: { value: 0 }, uF: { value: new T.Vector4() }, uO: { value: new T.Vector2() }, uEclair: { value: new T.Vector3() }, uT: U.uT, uMir: { value: 0 } };
    this.ciel = new T.Mesh(plein, new T.ShaderMaterial({ uniforms: this.uCielM, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: `precision highp float; uniform sampler2D uA, uB; uniform float uMel, uT; uniform vec4 uF; uniform vec2 uO; uniform vec3 uEclair; varying vec2 vQ;
      void main(){ vec2 w = mix(uF.xy, uF.zw, vQ); vec2 d = (w - uO) / ${D}.; float e = max(d.y, 0.); vec2 u = vec2(.5 + d.x * .86, .1 + .8 * (1. - exp(-e * 1.62)));
        vec3 a = pow(texture2D(uA, clamp(u, .003, .997)).rgb, vec3(2.6)), b = pow(texture2D(uB, clamp(vec2(u.x, u.y + .1), .003, .997)).rgb, vec3(2.7));
        a *= vec3(.13, .17, .3) * mix(1.15, .3, smoothstep(0., .42, e)); b *= vec3(.23, .31, .55) * mix(.4, 1., smoothstep(.02, .3, e)); float l = dot(a, vec3(.3)); a = mix(a, vec3(l) * vec3(.5, .8, 1.5), .25);
        vec3 c = mix(a, b, uMel); c += vec3(.02, .02, .042) * exp(-e * 9.); c += uEclair * (.0016 + .006 * exp(-e * 4.)); gl_FragColor = vec4(c, 1.); }` }));
    this.ciel.frustumCulled = false; this.ciel.renderOrder = -10; scene.add(this.ciel);
    // Côte lointaine
    this.ville = new Decor(scene, U, X.ville, X['ville-relief'], 300); this.ville.m.renderOrder = -5;
    this.eau(); this.foule = new Decor(scene, U, X.foule, null, 220); this.foule.m.renderOrder = 1;
    this.port = new Decor(scene, U, X.port, X['port-relief'], 40); this.port.m.renderOrder = 2;
    this.lueurs = new Lueurs(scene, U); this.lueurs.m.renderOrder = 3;
    this.enseignes = new Enseignes(scene, U); this.enseignes.m.renderOrder = 5;
    this.feux = new Feux(this, X.fumee); this.batir(); this.poste();
  }
  /** La ville : trois rangs de maisons sur la colline, la citadelle, le phare, les navires. */
  batir() {
    const al = aleaDe(4242), v = this.ville, M = i => 'maison' + i;
    const colline = x => 21 * Math.exp(-(((x - 52) / 34) ** 2)) + 3;
    for (const [x, y, z, e, m] of [[-70, -7, -230, 3, 0], [-330, -5, -240, 2.6, 1], [120, -4, -250, 2.4, 0]]) v.poser({ nom: 'falaise1', x, y, z, e, miroir: m, teinte: [.5, .55, .6] });
    for (const [z, y0, h, x0, x1] of [[-62, 5, 1.05, -2, 100], [-52, 4, .82, -8, 96], [-42, 3, .6, -12, 92], [-32, 2.4, .36, -14, 88]]) {
      let x = x0 + al() * 5; while (x < x1) { const i = [0, 4, 8, 10, 1, 5, 11, 3, 7, 2][al() * 10 | 0], p = PLANCHES[M(i)], m = al() < .5; if (al() < .13) { v.poser({ nom: al() < .5 ? 'olivier1' : 'olivier2', x: x + 3, y: y0 + (colline(x) - 3) * h, z: z + .5, e: 1.5 + al() * .7, miroir: m, g: al() }); x += 5; continue; }
        v.poser({ nom: M(i), x: x + (m ? p[7] : 0), y: y0 - 4 + (colline(x + p[7] / 2) - 3) * h + al() * 1.6, z: z + al() * 3, miroir: m, g: al(), feu: .8, teinte: [.75 + al() * .3, .75 + al() * .3, .75 + al() * .3] }); x += p[7] * (.9 + al() * .12); }
    }
    v.poser({ nom: 'citadelle', x: 72, y: 26, z: -76, e: 1.12, teinte: [1.25, 1.15, 1], g: .3 });
    for (const [x, y, m] of [[74, 9, 0], [88, 16, 1], [100, 21, 0]]) v.poser({ nom: 'falaise1', x, y, z: -72, e: .95, miroir: m, teinte: [.75, .76, .72] });
    for (let i = 0; i < 26; i++) this.lueurs.poser(-190 + al() * 220, 1.5 + al() * 9, -215, [.8, .5, .2], 1.6 + al(), 'loin');
    for (let i = 0; i < 9; i++) v.poser({ nom: i % 2 ? 'olivier1' : 'olivier2', x: 38 + i * 8.5, y: 21.5 + (i % 3) * 1.4, z: -71, e: 1.7 + al() * .6, miroir: i % 2, g: al() });
    // Premier rang, sur le quai
    let x = -13; const R = [3, 5, 1, 2, 7, 0, 9, 4, 8, 6, 5, 3, 1, 7, 2]; for (const i of R) { const p = PLANCHES[M(i)], m = al() < .5; v.poser({ nom: M(i), x: x + (m ? p[7] : 0), y: 1.6, z: -22, miroir: m, g: al(), feu: 1.1 }); x += p[7] - .55; }
    for (let i = 0; i < 6; i++) v.poser({ nom: 'quai', x: -16 + 24 * i, y: 0, z: -14 });
    for (let i = 0; i < 12; i++) { const X = -14 + i * 8; v.poser({ nom: 'lampadaire', x: X, y: 1.7, z: -14.6, e: 1.5 }); this.lueurs.poser(X, 1.7 + 5.4, -14.5, [1.7, .85, .32], 3.4, 'quai'); }
    // Guirlandes du port, d'un lampadaire à l'autre
    this.guirlandes = []; const G = [[1.3, .35, .2], [1.2, .85, .3], [.35, .8, 1.2], [1, .4, .9]]; for (let i = 0; i < 11; i++) for (let k = 1; k < 9; k++) { const u = k / 9, X = -14 + 8 * (i + u), o = this.lueurs.poser(X, 6.6 - 6 * u * (1 - u), -14.4, G[(i + k) % 4], .8, 'fete'); o.on = 0; this.guirlandes.push(o); }
    // Le phare sur son rocher, au large à gauche
    v.poser({ nom: 'falaise2', x: -47, y: 1.4, z: -19, e: 1.15 }); v.poser({ nom: 'falaise1', x: -92, y: -4.5, z: -21, e: 1 });
    this.phare = this.port.poser({ nom: 'phare', x: -45.4, y: 4.3, z: -18, e: .92, teinte: [1.1, 1.08, 1.02] }); { const p = PLANCHES.phare, f = this.phare; this.lampe = this.lueurs.poser(f.x + (p[5] + p[7] / 2) * f.e, f.y + (p[6] + 19.6) * f.e, -17.9, [2.2, 1.7, .9], 6, 'phare'); }
    // Les navires au mouillage, derrière le plan des tirs
    this.navires = [this.port.poser({ nom: 'navire3', x: 36, y: -2, z: -9, e: .8, roulis: .7, miroir: 1, g: .3 }), this.port.poser({ nom: 'navire1', x: -27, y: -1.6, z: -10, e: .8, roulis: .8, g: .7 })];
    for (const [X, Y] of [[50.6, 7.6], [36, 6], [22, 5], [-36.8, 6.1], [-27.5, 5.2], [-16.5, 4.6]]) this.lueurs.poser(X, Y, -8.9, [1.6, .75, .25], 1.7, 'navire');
    // Le public
    this.gens = []; for (let i = 0; i < 190; i++) { const k = (al() * 24) | 0, c = k % 12, l = k / 12 | 0; this.gens.push({ x: -15 + al() * 78, y: 1.62, z: -14.35 + al() * .3, e: 1.25 + al() * .18, uv: [c / 12, l ? 0 : .5, 1 / 12, .5], dim: [-.45, 0, .9, 1.59], roulis: 0, g: al(), feu: 0, teinte: [.5, .5, .55] }); }
    this.nbGens = 0;
    // Le repère : la bouée zéro, son rayon gradué, la ligne de flotteurs
    this.bouee = this.port.poser({ nom: 'bouee', x: 0, y: -.7, z: -.2, e: 1.9, roulis: .5, g: .1 }); this.repere = [];
  }
  public(n, joie = 0) { n = Math.round(Math.min(190, n)); if (n !== this.nbGens) { this.foule.L = []; for (let i = 0; i < n; i++) this.foule.poser({ ...this.gens[i], roulis: -joie }); this.nbGens = n; } else this.foule.L.forEach(o => { o.roulis = -joie; }); this.foule.sale = true; }
  /** avancement : 0 au début de la soirée, 1 au bouquet final */
  soiree(a) { this.U.uVille.value = .42 + .58 * a; this.uCielM.uMel.value = Math.max(0, Math.min(1, (a - .35) / .6)); this.guirlandes.forEach((o, i) => { o.on = i / this.guirlandes.length < a * 1.15 - .1 ? 1 : 0; }); this.lueurs.sale = true; }

  eau() {
    // Vaguelettes : un relief qui se répète, fabriqué au lancement
    const N = 256, H = new Float32Array(N * N), al = aleaDe(99); for (let k = 0; k < 46; k++) { const fx = Math.round((al() - .5) * 26), fy = Math.round(2 + al() * 24), p = al() * 6.28, am = 1 / (2 + Math.hypot(fx, fy) * .9); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] += am * (1 - Math.abs(Math.sin(3.14159 * (fx * i + fy * j) / N + p))) ; }
    const d = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const h = (a, b) => H[((b + N) % N) * N + (a + N) % N], x = h(i + 1, j) - h(i - 1, j), y = h(i, j + 1) - h(i, j - 1); d.set([128 + 300 * x, 128 + 300 * y, 128 + 40 * (H[j * N + i]), 255], (j * N + i) * 4); }
    const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
    this.rtR = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false });
    const g = new T.PlaneGeometry(900, 1); g.rotateX(-Math.PI / 2); this.uEau = { ...this.U, tN: { value: t }, tR: { value: this.rtR.texture }, uF: { value: new T.Vector4() }, uHR: { value: 24 }, uO: this.uCielM.uO, uAff: { value: 1 } };
    this.mEau = new T.Mesh(g, new T.ShaderMaterial({ uniforms: this.uEau, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec3 vP; varying vec4 vC; void main(){ vec3 p = vec3(position.x, 0., mix(-620., 86., position.z + .5)); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); vC = gl_Position; }',
      fragmentShader: `precision highp float; uniform sampler2D tN, tR; uniform vec4 uF; uniform float uT, uHR; uniform vec2 uO; uniform vec3 uLP[${LUM}], uLC[${LUM}], uBrume, uCiel; varying vec3 vP; varying vec4 vC;
      ${BRUME}
      void main(){ vec2 s = vC.xy / vC.w * .5 + .5; vec2 w = mix(uF.xy, uF.zw, s); vec3 E = vec3(uO, ${D}.), V = normalize(vP - E); float dist = length(vP - E);
        vec2 q = vP.xz; vec2 n = texture2D(tN, q * vec2(.021, .033) + vec2(.012, .02) * uT).rg + texture2D(tN, q * vec2(.053, .083) + vec2(-.021, .03) * uT).rg + texture2D(tN, q * vec2(.13, .19) + vec2(.03, -.04) * uT).rg - 1.506; float near = clamp(40. / dist, .12, 1.);
        n *= near; vec3 N = normalize(vec3(n.x * .55, 1., n.y * .75));
        // Reflet : l'image du port, retournée et étirée comme sur une eau qui bouge
        float h = w.y > 0. ? -w.y : -w.y * 2.5; vec2 u = vec2(s.x, 0.); vec3 r = vec3(0.); float P = 0.; for (int i = 0; i < 5; i++) { float k = float(i) - 1.6; float hh = h + n.y * 5.5 + k * (.5 + .12 * max(0., -w.y)) * (1. + 3. * abs(n.y)); u = vec2(s.x + n.x * .045, (hh + uO.y) / (uHR + uO.y)); float p = 1. - abs(k) * .22; r += p * texture2D(tR, clamp(u, .002, .998)).rgb; P += p; } r /= P;
        float f = .06 + .94 * pow(1. - max(0., dot(-V, N)), 3.2); f = clamp(f, .22, .95); vec3 fond = vec3(.004, .011, .02) + uCiel * .035;
        vec3 c = mix(fond, r * vec3(.86, .93, 1.), f);
        // Scintillement sous les éclats
        vec3 R = reflect(V, normalize(vec3(n.x * .9, 1., n.y * 1.15))); for (int i = 0; i < ${LUM}; i++) { vec3 L = uLP[i] - vP; float m = dot(L, L); L *= inversesqrt(m); float g = max(0., dot(R, L)); c += uLC[i] * (pow(g, 70.) * .5 + pow(g, 9.) * .012) / (1. + m * .0012); }
        gl_FragColor = vec4(brume(c, vP.z, 0.), 1.); }` })); this.mEau.frustumCulled = false; this.mEau.renderOrder = -7; this.scene.add(this.mEau);
  }

  /* ---- Repère ---- */
  /** pas : 1 graduation par mètre ; nombres tous les 5 m. axes : afficher hauteurs, lignes */
  tracerRepere({ x0 = -20, x1 = 20, y1 = 40, hauteurs = true, lignes = true, dx = 5, dy = 5 } = {}) {
    const E = this.enseignes; E.oter(this.repere); this.lueurs.L = this.lueurs.L.filter(o => o.groupe !== 'repere'); const R = this.repere = []; const cx = [.62, .92, 1.15], cy = [1.15, .85, .5];
    for (let x = Math.ceil(x0); x <= x1; x++) { const g = x % dx === 0; this.lueurs.poser(x, .12, 0, g ? [1, 1.5, 1.9] : [.3, .5, .66], g ? 1.25 : .7, 'repere'); if (g) R.push(E.trait(x, -.55, .07, .8, cx, .7), E.texte(String(x).replace('-', '\u2212'), x, -1.75, 1.95, cx)); }
    R.push(E.trait((x0 + x1) / 2, 0, x1 - x0, .035, cx, .32), E.texte('x (m)', x1 + 1.6, -3.5, 1.5, cx, .85)); this.lueurs.sale = true;
    if (hauteurs) { R.push(E.trait(0, y1 / 2 + 1, .05, y1 - 1, cy, .55)); for (let y = 1; y <= y1; y++) { const g = y % dy === 0; R.push(E.trait(0, y, g ? .95 : .42, .06, cy, g ? .95 : .5)); if (g) { R.push(E.texte(String(y), -1.5, y, 1.75, cy)); if (lignes) R.push(E.trait((x0 + x1) / 2, y, x1 - x0, .025, cy, .13)); } } R.push(E.texte('f(x) (m)', .2, y1 + 1.4, 1.5, cy, .85)); }
    this.bouee.alpha = 1; this.port.sale = true;
  }
  effacerRepere() { this.enseignes.oter(this.repere); this.repere = []; this.lueurs.L = this.lueurs.L.filter(o => o.groupe !== 'repere'); this.lueurs.sale = true; }

  /* ---- Caméra ---- */
  /** Cadre la zone demandée dans la partie libre de l'écran (hors panneaux). */
  cadrer(x0, x1, y0, y1, duree = 1.2) {
    this.zone = [x0, x1, y0, y1]; const W = this.W, H = this.H, m = this.marges, lw = Math.max(80, W - m.g - m.d), lh = Math.max(80, H - m.h - m.b), e = Math.max((x1 - x0) / lw, (y1 - y0) / lh);
    const cx = (x0 + x1) / 2, X0 = cx - e * (m.g + lw / 2), Y1 = Math.max(y1, y0 + e * lh) + e * m.h; const but = { X0, X1: X0 + e * W, Y1, Y0: Y1 - e * H };
    if (!duree) { this.f = but; this.but = null; } else this.but = { d: { ...this.f }, a: but, t: 0, duree };
  }
  ecranX(x) { return (x - this.f.X0) / (this.f.X1 - this.f.X0) * this.W; } ecranY(y) { return (this.f.Y1 - y) / (this.f.Y1 - this.f.Y0) * this.H; }
  mondeX(px) { return this.f.X0 + px / this.W * (this.f.X1 - this.f.X0); } mondeY(py) { return this.f.Y1 - py / this.H * (this.f.Y1 - this.f.Y0); }
  taille(W, H) {
    this.W = W; this.H = H; const d = Math.min(devicePixelRatio || 1, 2) * [.62, .85, 1.25][this.qualite], w = Math.max(2, Math.round(W * Math.min(d, 2))), h = Math.max(2, Math.round(H * Math.min(d, 2))); this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.pw = w; this.ph = h;
    if (this.rt) { this.rt.setSize(w, h); const q = [.35, .5, .6][this.qualite]; this.rtR.setSize(Math.round(w * q), Math.round(h * q * .7)); let a = w, b = h; this.bl.forEach(x => { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); x.setSize(a, b); }); }
    if (this.zone) this.cadrer(...this.zone, 0);
  }

  /* ---- Rendu ---- */
  poste() {
    const o = { type: T.HalfFloatType, depthBuffer: false }; this.rt = new T.WebGLRenderTarget(4, 4, o); this.bl = Array.from({ length: 6 }, () => new T.WebGLRenderTarget(4, 4, o)); this.sq = new T.Scene(); this.oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sq.add(this.q);
    const M = (u, fs, bl) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, transparent: !!bl, blending: bl ? T.AdditiveBlending : T.NoBlending, vertexShader: 'varying vec2 u; void main(){ u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'precision highp float; varying vec2 u;' + fs });
    this.mBas = M({ t: { value: null }, p: { value: new T.Vector2() }, s: { value: 0 } }, 'uniform sampler2D t; uniform vec2 p; uniform float s; vec3 g(vec2 o){ vec3 c = min(texture2D(t, u + o * p).rgb, 30.); return c / (1. + s * dot(c, vec3(.333)) * .25); } void main(){ vec3 c = g(vec2(0.)) * .25 + (g(vec2(-1., -1.)) + g(vec2(1., -1.)) + g(vec2(-1., 1.)) + g(vec2(1., 1.))) * .125 + (g(vec2(-2., 0.)) + g(vec2(2., 0.)) + g(vec2(0., 2.)) + g(vec2(0., -2.))) * .0625; if (s > .5) c *= smoothstep(.12, .9, max(c.r, max(c.g, c.b))); gl_FragColor = vec4(c, 1.); }');
    this.mHaut = M({ t: { value: null }, p: { value: new T.Vector2() }, k: { value: 1 } }, 'uniform sampler2D t; uniform vec2 p; uniform float k; void main(){ vec3 c = texture2D(t, u).rgb * 4.; for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708; c += texture2D(t, u + vec2(cos(a), sin(a)) * p).rgb * 2. + texture2D(t, u + vec2(cos(a + .785), sin(a + .785)) * p * 1.41).rgb; } gl_FragColor = vec4(c / 16. * k, 1.); }', true);
    this.mFin = M({ t: { value: null }, b: { value: null }, uT: this.U.uT, uFondu: { value: 1 }, uB: { value: .85 } }, 'uniform sampler2D t, b; uniform float uT, uFondu, uB; vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); } void main(){ vec2 d = u - .5; vec3 c = texture2D(t, u).rgb; c += texture2D(b, u).rgb * uB; c *= 1. - dot(d, d) * .75; c = aces(c * 1.12); c = pow(c, vec3(1. / 2.2)); float g = fract(sin(dot(gl_FragCoord.xy + fract(uT) * 61., vec2(12.9898, 78.233))) * 43758.5453); c += (g - .5) * .022; gl_FragColor = vec4(c * uFondu, 1.); }');
  }
  passe(m, cible) { this.q.material = m; this.r.setRenderTarget(cible); this.r.render(this.sq, this.oc); }
  camera(c, X0, X1, Y0, Y1, ex, ey) { const n = 10, k = n / D; c.position.set(ex, ey, D); c.updateMatrixWorld(); c.projectionMatrix.makePerspective((X0 - ex) * k, (X1 - ex) * k, (Y1 - ey) * k, (Y0 - ey) * k, n, 1200); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }
  eclairer(x, y, c, force, duree = 1.1) { let i = 0; for (let k = 1; k < LUM; k++) if (this.lums[k].reste === undefined || this.niv(this.lums[k]) < this.niv(this.lums[i])) i = k; Object.assign(this.lums[i], { c, e: force, t: 0, duree, reste: 1 }); this.U.uLP.value[i].set(x, y, 1.5); }
  niv(l) { return l.e * Math.exp(-l.t / (l.duree || 1) * 2.6); }
  animer(fn) { this.anims.add(fn); return () => this.anims.delete(fn); }
  image(dt) {
    dt = Math.min(dt, .1); this.t += dt; const U = this.U; U.uT.value = this.t; for (const a of [...this.anims]) if (a(dt, this.t) === false) this.anims.delete(a);
    if (this.but) { const b = this.but; b.t = Math.min(1, b.t + dt / b.duree); const k = b.t < .5 ? 4 * b.t ** 3 : 1 - (-2 * b.t + 2) ** 3 / 2; for (const n of ['X0', 'X1', 'Y0', 'Y1']) this.f[n] = mix(b.d[n], b.a[n], k); if (b.t === 1) this.but = null; }
    let ec = this.uCielM.uEclair.value.set(0, 0, 0), som = 0; for (const l of this.lums) som += this.niv(l) * (l.c[0] + l.c[1] + l.c[2]); const frein = 1 / (1 + Math.max(0, som - 14) * .055); this.lums.forEach((l, i) => { l.t += dt; const v = this.niv(l) * frein; U.uLC.value[i].set(l.c[0] * v, l.c[1] * v, l.c[2] * v); ec.x += l.c[0] * v; ec.y += l.c[1] * v; ec.z += l.c[2] * v; });
    this.feux.image(this.t, dt); for (const d of [this.ville, this.port, this.foule, this.lueurs, this.enseignes]) d.ecrire();
    // Caméra vivante : l'œil dérive, le cadre (donc le repère) ne bouge pas, sauf secousse
    this.derive.x += ((this.regard?.x || 0) * 5 - this.derive.x) * Math.min(1, dt * 2); this.derive.y += ((this.regard?.y || 0) * 1.6 - this.derive.y) * Math.min(1, dt * 2);
    const ex = (this.f.X0 + this.f.X1) / 2 + this.derive.x + Math.sin(this.t * .17) * 2.2, ey = 6.6 + this.derive.y + Math.sin(this.t * .23) * .5; this.secousse *= Math.exp(-dt * 5); const sx = Math.sin(this.t * 71) * this.secousse, sy = Math.sin(this.t * 57 + 1) * this.secousse;
    const F = this.f, X0 = F.X0 + sx, X1 = F.X1 + sx, Y0 = F.Y0 + sy, Y1 = F.Y1 + sy, r = this.r, HR = Math.max(14, -Y0 * 2.5); U.uPx.value = this.pw / (X1 - X0); U.uEch.value = Math.max(.55, Math.min(1.35, (X1 - X0) / this.W * 14));
    this.uCielM.uO.value.set(ex, ey); this.uEau.uF.value.set(X0, Y0, X1, Y1); this.uEau.uHR.value = HR; r.info.reset();
    // Reflet
    if (this.qualite > 0 || (this.n = (this.n | 0) + 1) % 2) { this.camera(this.camR, X0, X1, -ey, HR, ex, -ey); this.uCielM.uF.value.set(X0, -ey, X1, HR); this.uCielM.uO.value.set(ex, -ey); const px = U.uPx.value; U.uPx.value = this.rtR.width / (X1 - X0); this.mEau.visible = false; this.enseignes.m.visible = false; r.setRenderTarget(this.rtR); r.render(this.scene, this.camR); this.mEau.visible = this.enseignes.m.visible = true; U.uPx.value = px; }
    this.uCielM.uO.value.set(ex, ey); this.uCielM.uF.value.set(X0, Y0, X1, Y1); this.camera(this.cam, X0, X1, Y0, Y1, ex, ey); r.setRenderTarget(this.rt); r.render(this.scene, this.cam);
    // Halo
    let s = this.rt; this.bl.forEach((b, i) => { this.mBas.uniforms.t.value = s.texture; this.mBas.uniforms.p.value.set(1 / s.width, 1 / s.height); this.mBas.uniforms.s.value = i ? 0 : 1; this.passe(this.mBas, b); s = b; });
    for (let i = this.bl.length - 1; i > 0; i--) { this.mHaut.uniforms.t.value = this.bl[i].texture; this.mHaut.uniforms.p.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); this.mHaut.uniforms.k.value = .82; this.passe(this.mHaut, this.bl[i - 1]); }
    this.mFin.uniforms.t.value = this.rt.texture; this.mFin.uniforms.b.value = this.bl[0].texture; this.passe(this.mFin, null);
  }
  /** Le jeu baisse ou remonte la finesse selon la fluidité réelle. */
  veiller(ms) { if (this.qualiteFixe) return; const M = this.mesures; M.push(ms); if (M.length < 90) return; M.sort((a, b) => a - b); const m = M[45]; this.mesures = []; if (m > 24 && this.qualite > 0) { this.qualite--; this.taille(this.W, this.H); this.bloque = 1; } else if (m < 12 && this.qualite < 2 && !this.bloque) { this.qualite++; this.taille(this.W, this.H); } }
}
export { T };

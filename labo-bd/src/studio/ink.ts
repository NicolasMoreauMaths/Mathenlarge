// L'encreur : transforme une scène 3D en case de bande dessinée (aplats, ombres en trame de points, traits d'encre).
// Ne tourne qu'à la fabrication des images (voir render.ts). Le jeu ne charge que le résultat.
import * as THREE from "three";

export interface Look {
  /** Teinte qui multiplie les couleurs dans l'ombre moyenne, puis dans l'ombre profonde. */
  shade: string; deep: string;
  /** Teinte des parties éclairées. */
  lit?: string;
  /** Écart entre deux points de trame, en pixels de l'image finale ; 0 : pas de trame. */
  dots?: number;
  /** Épaisseur du trait, en pixels de l'image finale. */
  line?: number;
  ink?: string;
  /** Seuils de lumière : en dessous du premier, ombre profonde ; au-dessus du second, plein éclairage. */
  steps?: [number, number];
  saturation?: number;
}

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
quadScene.add(quad);
quad.frustumCulled = false;

const composite = new THREE.ShaderMaterial({
  uniforms: {
    tAlbedo: { value: null }, tLight: { value: null }, tShape: { value: null }, size: { value: new THREE.Vector2() },
    shade: { value: new THREE.Color() }, deep: { value: new THREE.Color() }, lit: { value: new THREE.Color() }, ink: { value: new THREE.Color() },
    pitch: { value: 0 }, line: { value: 2 }, steps: { value: new THREE.Vector2(0.18, 0.55) }, saturation: { value: 1 }, seed: { value: 0 },
  },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
  fragmentShader: /* glsl */ `
    varying vec2 vUv;
    uniform sampler2D tAlbedo, tLight, tShape; uniform vec2 size, steps; uniform vec3 shade, deep, lit, ink; uniform float pitch, line, saturation, seed;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + seed) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
    vec3 srgb(vec3 c){ return mix(c*12.92, 1.055*pow(max(c, 0.0), vec3(1./2.4))-.055, step(.0031308, c)); }
    // Rend les traits (0 à 1) : silhouettes épaisses, arêtes et changements de couleur plus fins.
    float edge(vec2 uv, float r, bool outer){
      vec2 px = r / size; vec4 c = texture2D(tShape, uv); float ca = texture2D(tAlbedo, uv).a; float hit = 0.;
      vec3 col = texture2D(tAlbedo, uv).rgb;
      for (int i = 0; i < 4; i++) {
        float a = 0.7854 * float(i); vec2 d = vec2(cos(a), sin(a)) * px;
        vec4 p = texture2D(tShape, uv + d), q = texture2D(tShape, uv - d);
        float pa = texture2D(tAlbedo, uv + d).a, qa = texture2D(tAlbedo, uv - d).a;
        if (max(pa, max(qa, ca)) - min(pa, min(qa, ca)) > .5) hit = 1.;
        // Une surface vue de biais change vite de profondeur, mais régulièrement : on regarde la cassure, pas la pente.
        float bend = abs(p.w + q.w - 2. * c.w) / max(min(c.w, min(p.w, q.w)), .01);
        if (bend > (outer ? .05 : .018)) hit = 1.;
        if (!outer) {
          if (dot(p.xyz, q.xyz) < .55) hit = max(hit, .9);
          vec3 cp = texture2D(tAlbedo, uv + d).rgb, cq = texture2D(tAlbedo, uv - d).rgb;
          if (distance(sqrt(cp), sqrt(cq)) > .23) hit = max(hit, .75);
        }
      }
      return hit;
    }
    void main(){
      vec2 px = vUv * size;
      // La main n'est pas une règle : le trait ondule d'un cheveu.
      vec2 w = (vec2(noise(px / 70.), noise(px / 70. + 40.)) - .5) * line * 1.1 / size, uv = vUv + w;
      vec4 al = texture2D(tAlbedo, vUv); vec3 li = texture2D(tLight, vUv).rgb;
      float L = max(li.r, max(li.g, li.b)); vec3 hue = L > .001 ? mix(vec3(1.), li / L, .75) : vec3(1.);
      vec2 g = mat2(.7071, -.7071, .7071, .7071) * px / max(pitch, 1.); float dotd = length(fract(g) - .5);
      float soft = .8 / max(pitch, 1.);
      // Entre deux tons, des points de plus en plus gros au lieu d'un dégradé.
      float a = clamp((L - steps.x * .5) / (steps.x * 1.0), 0., 1.), b = clamp((L - steps.y * .72) / (steps.y * .5), 0., 1.);
      float k1 = pitch > 0. ? smoothstep(-soft, soft, dotd - (1. - a) * .74) : step(.5, a);
      float k2 = pitch > 0. ? smoothstep(-soft, soft, dotd - (1. - b) * .74) : step(.5, b);
      vec3 col = al.rgb * mix(deep, shade, k1); col = mix(col, al.rgb * lit * hue, k2);
      col += al.rgb * hue * clamp(L - 1.15, 0., 1.2) * .5;
      float grey = dot(col, vec3(.2126, .7152, .0722)); col = max(mix(vec3(grey), col, saturation), 0.);
      float width = line * (.75 + .6 * noise(px / 45.));
      float e = max(edge(uv, width, true), edge(uv, width * .55, false));
      float cover = al.a;
      for (int i = 0; i < 8; i++) { float t = .7854 * float(i); cover = max(cover, texture2D(tAlbedo, uv + vec2(cos(t), sin(t)) * width / size).a); }
      col = mix(col, ink, e);
      gl_FragColor = vec4(srgb(clamp(col, 0., 1.)), cover);
    }`,
  transparent: true, blending: THREE.NoBlending, depthTest: false, depthWrite: false,
});

const shapeMat = new THREE.ShaderMaterial({
  vertexShader: `#include <common>
    #include <skinning_pars_vertex>
    varying vec3 vN; varying float vZ;
    void main(){
      #include <beginnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      vec4 mv = modelViewMatrix * vec4(transformed, 1.); vN = normalMatrix * objectNormal; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: "varying vec3 vN; varying float vZ; void main(){ vec3 n = normalize(vN); gl_FragColor = vec4(gl_FrontFacing ? n : -n, vZ); }",
  side: THREE.DoubleSide,
});

/** Retouches de couture : couleurs par morceau du corps, puis motif. Lit l'attribut `rest` (place du point au repos, en mètres). */
export const TAILOR = "tailor";
export interface Tailor {
  /** Colore les points tels que |x| ≥ x et y0 ≤ y ≤ y1. Le dernier morceau l'emporte. */
  parts?: { color: string; x?: number; y0?: number; y1?: number; z?: number }[];
  pattern?: { kind: "dots" | "checker" | "rows" | "columns" | "crumble" | "patches"; color: string; color2?: string; size: number };
}
function tailor(m: THREE.Material, t: Tailor): void {
  const parts = (t.parts ?? []).slice(0, 6), p = t.pattern, vec = (c: string) => { const k = new THREE.Color(c); return `vec3(${k.r.toFixed(4)}, ${k.g.toFixed(4)}, ${k.b.toFixed(4)})`; }, n = (x: number) => x.toFixed(4);
  const code = parts.map((q) => `if (abs(vRest.x) >= ${n(q.x ?? 0)} && vRest.y >= ${n(q.y0 ?? -9)} && vRest.y <= ${n(q.y1 ?? 9)} && vRest.z >= ${n(q.z ?? -9)}) diffuseColor.rgb = ${vec(q.color)};`);
  if (p) {
    const s = n(p.size), q = `vec2 pq = vec2(abs(vRestN.x) > .72 ? vRest.z : vRest.x, vRest.y) / ${s};`, c = vec(p.color);
    code.push(q, {
      dots: `vec2 pf = fract(mat2(.7071,-.7071,.7071,.7071) * pq) - .5; if (length(pf) < .3) diffuseColor.rgb = ${c};`,
      checker: `if (mod(floor(pq.x) + floor(pq.y), 2.) < 1.) diffuseColor.rgb = ${c};`,
      rows: `if (fract(pq.y) < .5) diffuseColor.rgb = ${c};`, columns: `if (fract(pq.x) < .5) diffuseColor.rgb = ${c};`,
      crumble: `vec2 pc = floor(pq); float ph = fract(sin(dot(pc, vec2(12.9, 78.2))) * 43758.5); if (ph < smoothstep(.95, .3, vRest.y) * .75) diffuseColor.rgb = ph < .2 ? ${vec(p.color2 ?? p.color)} : ${c};`,
      patches: `vec2 pc = floor(pq + .35 * sin(pq.yx * 2.)); float ph = fract(sin(dot(pc, vec2(12.9, 78.2))) * 43758.5); if (ph < .34) diffuseColor.rgb = ${c}; else if (ph < .5) diffuseColor.rgb = ${vec(p.color2 ?? p.color)};`,
    }[p.kind]);
  }
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("void main() {", "attribute vec3 rest; attribute vec3 restN; varying vec3 vRest; varying vec3 vRestN;\nvoid main() { vRest = rest; vRestN = restN;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", "varying vec3 vRest; varying vec3 vRestN;\nvoid main() {").replace("#include <color_fragment>", `#include <color_fragment>\n${code.join("\n")}`);
  };
  m.customProgramCacheKey = () => JSON.stringify(t);
}

/** Marque une matière « lumineuse » : elle garde sa couleur, sans ombre (ciel, écran, lampe). */
export const GLOW = "glow";
const cache = new WeakMap<THREE.Material, { albedo: THREE.Material; light: THREE.Material }>();
const variants = (m: THREE.Material) => {
  let v = cache.get(m);
  if (v) return v;
  const src = m as THREE.MeshStandardMaterial, glow = (m.userData[GLOW] as number | undefined) ?? 0, side = m.side === THREE.BackSide ? THREE.BackSide : THREE.DoubleSide;
  const cut = { transparent: false, alphaTest: src.map && (m.transparent || m.alphaTest > 0) ? 0.5 : 0 };
  v = {
    albedo: new THREE.MeshBasicMaterial({ color: src.color ?? new THREE.Color("white"), map: src.map ?? null, vertexColors: src.vertexColors, side, ...cut }),
    light: glow ? new THREE.MeshBasicMaterial({ color: new THREE.Color(glow, glow, glow), map: null, side }) : new THREE.MeshLambertMaterial({ color: "white", side, shadowSide: THREE.DoubleSide, map: null }),
  };
  if (m.userData[TAILOR]) tailor(v.albedo, m.userData[TAILOR] as Tailor);
  cache.set(m, v);
  return v;
};

const swap = (scene: THREE.Scene, pick: (m: THREE.Material) => THREE.Material) => {
  const pick1 = (m: THREE.Material) => m.visible ? pick(m) : m;
  const undo: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
  scene.traverse((o) => { const mesh = o as THREE.Mesh; if (!mesh.isMesh) return; undo.push([mesh, mesh.material]); mesh.material = Array.isArray(mesh.material) ? mesh.material.map(pick1) : pick1(mesh.material); });
  return () => undo.forEach(([m, mat]) => { m.material = mat; });
};

let renderer: THREE.WebGLRenderer | null = null;
/** Rend la scène encrée. Le fond reste transparent là où il n'y a rien. */
export function inked(scene: THREE.Scene, camera: THREE.Camera, w: number, h: number, look: Look, over = 2): HTMLCanvasElement {
  renderer ??= new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
  const W = Math.round(w * over), H = Math.round(h * over), r = renderer;
  r.setPixelRatio(1); r.setSize(W, H, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping;
  const target = () => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const rtA = target(), rtL = target(), rtS = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const pass = (rt: THREE.WebGLRenderTarget, pick: (m: THREE.Material) => THREE.Material, clear: [number, number]) => {
    const undo = swap(scene, pick); r.setRenderTarget(rt); r.setClearColor(clear[0], clear[1]); r.clear(); r.render(scene, camera); undo();
  };
  pass(rtA, (m) => variants(m).albedo, [0x000000, 0]);
  pass(rtL, (m) => variants(m).light, [0xffffff, 1]);
  const undo = swap(scene, () => shapeMat); r.setRenderTarget(rtS); r.setClearColor(0x000000, 1); r.clear(); r.render(scene, camera); undo();
  const u = composite.uniforms as Record<string, { value: any }>, k = over;
  u.tAlbedo!.value = rtA.texture; u.tLight!.value = rtL.texture; u.tShape!.value = rtS.texture; u.size!.value.set(W, H);
  u.shade!.value.set(look.shade); u.deep!.value.set(look.deep); u.lit!.value.set(look.lit ?? "#ffffff"); u.ink!.value.set(look.ink ?? "#17121f");
  u.pitch!.value = (look.dots ?? 0) * k; u.line!.value = (look.line ?? 2) * k; u.saturation!.value = look.saturation ?? 1; u.steps!.value.set(...(look.steps ?? [0.18, 0.55]));
  quad.material = composite;
  r.setRenderTarget(null); r.setClearColor(0x000000, 0); r.clear(); r.render(quadScene, quadCam);
  const out = document.createElement("canvas"); out.width = Math.round(w); out.height = Math.round(h);
  const g = out.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(r.domElement, 0, 0, out.width, out.height);
  for (const t of [rtA, rtL, rtS]) t.dispose();
  return out;
}

/** Rogne les bords transparents. Rend aussi la place du dessin dans l'image de départ. */
export function trim(c: HTMLCanvasElement, pad = 2): { canvas: HTMLCanvasElement; x: number; y: number } {
  const g = c.getContext("2d")!, d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]! > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) return { canvas: c, x: 0, y: 0 };
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(c.width - 1, x1 + pad); y1 = Math.min(c.height - 1, y1 + pad);
  const out = document.createElement("canvas"); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  out.getContext("2d")!.drawImage(c, -x0, -y0);
  return { canvas: out, x: x0, y: y0 };
}

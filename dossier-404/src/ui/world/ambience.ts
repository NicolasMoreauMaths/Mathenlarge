// L'ambiance : la carte graphique reprend le décor dessiné par le jeu et y pose de vraies lumières avec des ombres,
// du brouillard, de la pluie, de la neige, des flaques et des orages.
import type { Plan } from "../../schemas/case.ts";
import type { Mood } from "../../schemas/moods.ts";
import { onWall } from "../../schemas/room.ts";

export type Light = { x: number; y: number; r: number; color: [number, number, number]; a: number; skip: number; dir?: number; cone?: number; bulb?: number; /** hauteur de l'ampoule au-dessus de la lumière, en cases */ up?: number };
type Cam = { x: number; y: number; k: number; dpr: number; w: number; h: number };
type Dot = { x: number; y: number };

const MAX = 26, CELL = 10;
const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform vec2 uView, uOrg, uMap; uniform float uK, uT;
uniform sampler2D uOcc, uRoom;
vec2 toMap(vec2 q){ return (vec2(q.x, 1.-q.y)*uView - uOrg)/uK; }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }
`;
// Passe 1, en petit : la lumière reçue par chaque point, obstacles compris
const LIGHTS = HEAD + `
uniform int uN; uniform vec4 uA[${MAX}], uB[${MAX}], uC[${MAX}];
void main(){
  vec2 m = toMap(uv); vec3 sum = vec3(0.); float bulb = 0.;
  float jit = hash(gl_FragCoord.xy);
  for(int i=0;i<uN;i++){
    vec4 A=uA[i], B=uB[i], C=uC[i]; vec2 d = m-A.xy; float L = length(d);
    vec2 e = m-A.xy+vec2(0.,A.w); bulb += C.w*exp(-dot(e,e)*6.);
    if(L > A.z) continue;
    float f = 1.-L/A.z; f = f*f*(1.+.35*exp(-L*L*.8));
    if(C.z > -1.5){ float c = dot(d/max(L,1e-3), vec2(cos(C.y), sin(C.y))); f *= smoothstep(C.z, mix(C.z,1.,.55), c)*smoothstep(.05,.7,L); }
    if(f < .004) continue;
    float open = 1.; float from = C.x, to = L-.62;
    if(to > from){ const int S=20; float st=(to-from)/float(S); vec2 u=d/L; for(int s=0;s<S;s++){ float t=from+(float(s)+jit)*st; open *= 1.-texture(uOcc,(A.xy+u*t)/uMap).r*min(1.,st*3.2); } }
    sum += B.rgb*B.a*f*mix(.06,1.,open);
  }
  o = vec4(sum/4., min(1.,bulb));
}`;
const BLUR = HEAD + `
uniform sampler2D uSrc; uniform vec2 uStep;
void main(){ vec4 s=texture(uSrc,uv)*.28; s+=(texture(uSrc,uv+uStep)+texture(uSrc,uv-uStep))*.22; s+=(texture(uSrc,uv+uStep*2.2)+texture(uSrc,uv-uStep*2.2))*.14; o=s; }`;
// Passe 2 : le décor, sa lumière, puis tout ce qui flotte dans l'air
const FINAL = HEAD + `
uniform sampler2D uScene, uFloor, uLight, uPane;
uniform vec3 uSky, uFogC; uniform float uIn, uFog, uRain, uSnow, uWet, uFlash, uMoon, uCalm; uniform vec2 uMe;
float puddle(vec2 m){ return smoothstep(.54,.62, fbm(m*vec2(.55,.8)+3.7)); }
float ring(vec2 m, float k){ float s=0.; for(int j=0;j<2;j++){ vec2 q=m*k+float(j)*13.7, c=floor(q), f=fract(q)-.5; float h=hash(c), t=fract(uT*1.1+h*7.); vec2 off=(vec2(hash(c+3.),hash(c+9.))-.5)*.5; float r=length((f-off)*vec2(1.,1.5)); s+=smoothstep(.045,.0,abs(r-t*.3))*(1.-t)*step(.35,h); } return s; }
float drops(vec2 q, float w, float len, float sp){ q.x += q.y*.13; vec2 g=q*vec2(w,len); float c=floor(g.x); g.y += uT*sp*(.8+.5*hash(vec2(c,1.)))+hash(vec2(c,4.))*20.; vec2 f=fract(g); return smoothstep(.5,.0,abs(f.x-.5)*7.)*smoothstep(0.,.75,f.y)*smoothstep(1.,.9,f.y)*step(.62,hash(vec2(c,floor(g.y)))); }
float flakes(vec2 q, float s, float sp){ q*=s; q.y-=uT*sp; q.x+=sin(uT*.6+q.y*.7+s)*.35; vec2 c=floor(q), f=fract(q)-.5; float h=hash(c+s); vec2 off=(vec2(hash(c+2.),hash(c+5.))-.5)*.7; return smoothstep(.09,.02,length(f-off))*step(.45,h); }
void main(){
  vec2 m = toMap(uv); vec4 R = texture(uRoom, m/uMap); float seen=R.r, sky=R.g;
  vec4 P = texture(uPane, m/uMap); float ground = P.g; vec4 T = texture(uScene, uv);
  float wet = uWet*ground*puddle(m), rp = 0.;
  if(wet>.01 && uRain>0.) rp = ring(m,1.5);
  vec3 c = texture(uFloor, m/uMap).rgb;
  vec4 Lt = texture(uLight, uv); vec3 li = Lt.rgb*4.;
  vec3 pane = P.rrr;
  vec3 amb = mix(vec3(.50,.44,.60)*uIn, uSky, sky);
  amb += (vec3(.55,.66,.9)*uMoon + vec3(1.0,1.15,1.5)*uFlash*1.5)*pane.r*(1.-sky*.9) + vec3(.6,.7,.95)*uFlash*mix(.35,1.,sky);
  // Le sol mouillé boit la couleur, puis renvoie les lampes et ce qui se dresse au-dessus
  c *= 1.-.22*uWet*ground;
  vec3 lit = c*(amb+li);
  if(wet>.01){
    vec2 w = vec2(noise(m*5.+uT*.5)-.5, noise(m*4.-uT*.4)-.5)*.018 + rp*.012;
    // ce qui se dresse au nord de la flaque s'y reflète, à l'envers
    vec4 mir = vec4(0.);
    for(int i=0;i<5;i++){ float y = .25+float(i)*.32; vec4 q = texture(uScene, uv + vec2(0., 2.*y*uK/uView.y*.55) + w); mir += q*(.34-.05*float(i)); }
    mir.a = min(1.,mir.a); vec3 rl = texture(uLight, uv+vec2(0.,.9*uK/uView.y)+w).rgb*4.;
    vec3 water = c*(amb+li)*.42 + uSky*.30 + rl*vec3(.30,.28,.24);
    water = mix(water, mir.rgb*(amb+rl)*.8, mir.a*.6);
    lit = mix(lit, water, wet*.85); lit += rp*wet*(.05+.16*li);
  }
  lit *= R.b/max(seen,.001);
  // Les meubles et les personnes, par-dessus le sol
  lit = lit*(1.-T.a) + T.rgb*(amb*1.12+li*.95+.02);
  // Halo des ampoules et faisceaux visibles dans l'air
  vec3 tint = li/max(.35,max(li.r,max(li.g,li.b)));
  lit += Lt.a*(tint*.5+.12) + li*li*.012 + li*(.018+.05*uFog*sky);
  // Le brouillard, éclairé par les lampes, plus épais loin de soi
  float far = smoothstep(1.2,7.5,length((m-uMe)*vec2(1.,1.25)));
  if(uFog>.0){
    vec2 q=m*.34+vec2(uT*.055,uT*.012); float n=fbm(q+1.6*vec2(fbm(q+uT*.02),fbm(q-uT*.017+4.)));
    float dens = uFog*mix(.10,.82,sky)*smoothstep(.22,.80,n)*mix(.30,1.,far)*(1.-.35*T.a);
    lit = mix(lit, uFogC*(amb*1.15+li*.85), clamp(dens,0.,.9)*max(T.a, R.b/max(seen,.001)));
  }
  // Poussière qui danse dans la lumière, à l'intérieur
  float du=0.; for(int i=0;i<2;i++){ float s=1.6+float(i)*1.3; vec2 q=m*s+vec2(uT*.05,-uT*.07)*float(i+1)+float(i)*5.; vec2 g=floor(q), f=fract(q)-.5; vec2 of=(vec2(hash(g),hash(g+8.))-.5)*.8; du+=smoothstep(.034,.0,length(f-of))*(.5+.5*sin(uT*1.3+hash(g)*40.)); }
  lit += du*(1.-sky)*(li*.55+pane.r*uMoon*.5)*.8;
  if(uRain>0.){ vec2 q=(uv-.5)*uView/64.; float r=drops(q,3.2,.42,2.6)*.6+drops(q+4.,5.4,.6,3.4)*.4; lit += uRain*sky*r*(uSky*.55+li*.45+uFlash*.6+.05); }
  if(uSnow>0.){ float s=flakes(m,1.1,.7)+flakes(m+3.,1.9,1.)*.8+flakes(m+8.,3.1,1.3)*.55; lit += uSnow*sky*s*(amb*.9+li*.7+.12); }
  lit *= seen;
  // Finition : un peu de contraste, des bords plus sombres, un grain très léger contre les paliers
  lit = lit*(1.+lit*.10)/(1.+lit*.62)*1.22; float v = length((uv-.5)*vec2(1.05,.95)); lit *= 1.-smoothstep(.42,.86,v)*.55;
  float g=dot(lit,vec3(.3,.59,.11)); lit = mix(vec3(g), lit, 1.10);
  lit += (hash(gl_FragCoord.xy+fract(uT)*61.)-.5)*.012;
  o = vec4(lit,1.);
}`;

export class Ambience {
  readonly canvas = document.createElement("canvas");
  readonly #gl: WebGL2RenderingContext;
  readonly #plan: Plan; readonly mood: Mood; readonly #size: { w: number; h: number };
  readonly #prog: Record<string, { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null }> = {};
  readonly #tex: Record<string, WebGLTexture> = {};
  readonly #occ = document.createElement("canvas"); readonly #walls = document.createElement("canvas"); readonly #room = document.createElement("canvas");
  #fb: { f: WebGLFramebuffer; t: WebGLTexture }[] = []; #fw = 0; #fh = 0; #float = false;
  /** Une carte graphique peut lâcher en cours de route : le jeu revient alors au dessin simple */
  get lost(): boolean { return this.#gl.isContextLost(); }

  constructor(plan: Plan, size: { w: number; h: number }, mood: Mood, windows: Dot[], tall: (o: { kind: string; w: number; h: number }) => number) {
    this.#plan = plan; this.#size = size; this.mood = mood;
    const gl = this.canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL 2 absent");
    this.#gl = gl; this.#float = !!gl.getExtension("EXT_color_buffer_float");
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    for (const [n, fs] of [["light", LIGHTS], ["blur", BLUR], ["final", FINAL]] as const) this.#prog[n] = this.#make(fs);
    for (const n of ["scene", "occ", "room", "pane", "floor"]) { const t = this.#tex[n] = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); this.#params(); }
    // Les murs et les meubles qui arrêtent la lumière ; les petits en laissent passer
    const { w, h } = size, c = (this.#walls.width = w * CELL, this.#walls.height = h * CELL, this.#walls.getContext("2d")!);
    c.scale(CELL, CELL); c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#000";
    for (const r of plan.rooms) { c.fillRect(r.x, r.y, r.w, r.h); for (const d of r.doors) c.fillRect(d.x, d.y, 1, 1); }
    for (const r of plan.rooms) for (const o of r.objects) if (o.solid && !onWall(o.kind)) { const k = Math.min(1, Math.max(0.15, tall(o) / 1.5)); c.fillStyle = `rgba(255,255,255,${k})`; c.beginPath(); c.roundRect(o.x + 0.14, o.y + 0.2, o.w - 0.28, o.h - 0.34, 0.2); c.fill(); }
    this.#occ.width = this.#walls.width; this.#occ.height = this.#walls.height; this.#room.width = w * 4; this.#room.height = h * 4;
    // La lune passe par les fenêtres et dessine leurs carreaux sur le sol
    const pane = document.createElement("canvas"); pane.width = w * 24; pane.height = h * 24; const p = pane.getContext("2d")!; p.fillStyle = "#000"; p.fillRect(0, 0, pane.width, pane.height); p.globalCompositeOperation = "lighter";
    for (const o of windows) for (let blur = 0; blur < 5; blur++) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
      const e = blur * 0.035, x0 = o.x + 0.2 + i * 0.32 - e, x1 = x0 + 0.27 + 2 * e, y0 = o.y + 0.35 + j * 0.8 - e, y1 = y0 + 0.7 + 2 * e, sh = (y: number) => (y - o.y) * 0.55, wide = (x: number, y: number) => o.x + 0.5 + (x - o.x - 0.5) * (1 + (y - o.y) * 0.14) + sh(y);
      p.save(); p.setTransform(24, 0, 0, 24, 0, 0); p.fillStyle = `rgba(255,255,255,${0.19 * (1 - j * 0.24)})`; p.beginPath(); p.moveTo(wide(x0, y0), y0); p.lineTo(wide(x1, y0), y0); p.lineTo(wide(x1, y1), y1); p.lineTo(wide(x0, y1), y1); p.fill(); p.restore();
    }
    p.setTransform(24, 0, 0, 24, 0, 0); p.fillStyle = "#0f0"; for (const r of plan.rooms) if (r.outdoor) p.fillRect(r.x + 0.05, r.y + 0.05, r.w - 0.1, r.h - 0.1);
    this.#upload("pane", pane);
  }
  /** Rend la mémoire de la carte graphique : un navigateur n'en prête qu'une dizaine à la fois */
  close(): void { this.#gl.getExtension("WEBGL_lose_context")?.loseContext(); }
  /** Le sol et les murs, envoyés une seule fois */
  floor(src: HTMLCanvasElement): void { this.#upload("floor", src); }
  #params(): void { const g = this.#gl; for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]] as const) g.texParameteri(g.TEXTURE_2D, k, v); }
  #upload(n: string, src: HTMLCanvasElement, flip = false): void { const g = this.#gl; g.bindTexture(g.TEXTURE_2D, this.#tex[n]!); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, flip); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); }
  #make(fs: string) {
    const g = this.#gl, p = g.createProgram()!;
    for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]] as const) { const x = g.createShader(t)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x) ?? "shader"); g.attachShader(p, x); }
    g.bindAttribLocation(p, 0, "p"); g.linkProgram(p); const cache = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n: string) => { if (!cache.has(n)) cache.set(n, g.getUniformLocation(p, n)); return cache.get(n)!; } };
  }
  #buffers(w: number, h: number): void {
    if (w === this.#fw && h === this.#fh) return;
    const g = this.#gl; for (const b of this.#fb) { g.deleteFramebuffer(b.f); g.deleteTexture(b.t); }
    this.#fw = w; this.#fh = h; this.#fb = [0, 1].map(() => {
      const t = g.createTexture()!, f = g.createFramebuffer()!; g.bindTexture(g.TEXTURE_2D, t); this.#params();
      if (this.#float) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { f, t };
    });
  }

  render(scene: HTMLCanvasElement, cam: Cam, s: { t: number; lights: Light[]; people: Dot[]; reveal: (id: string) => number; me: Dot; flash: number; calm: boolean }): HTMLCanvasElement {
    const g = this.#gl, { w, h } = this.#size, M = this.mood, W = scene.width, H = scene.height;
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    // Les personnes font aussi de l'ombre
    const o = this.#occ.getContext("2d")!; o.setTransform(1, 0, 0, 1, 0, 0); o.drawImage(this.#walls, 0, 0); o.scale(CELL, CELL); o.fillStyle = "rgba(255,255,255,.95)"; for (const p of s.people) { o.beginPath(); o.ellipse(p.x, p.y + 0.12, 0.2, 0.15, 0, 0, 7); o.fill(); }
    const r = this.#room.getContext("2d")!; r.setTransform(4, 0, 0, 4, 0, 0); r.fillStyle = "#000"; r.fillRect(0, 0, w, h); r.globalCompositeOperation = "lighten";
    for (const q of this.#plan.rooms) { const v = Math.round(s.reveal(q.id) * 255), e = q.outdoor ? 0 : 0.35; r.fillStyle = `rgb(${v},${q.outdoor ? 255 : 0},0)`; r.fillRect(q.x - e, q.y - 2, q.w + 2 * e, q.h + 2.5); r.fillStyle = `rgb(${v},0,${v})`; r.fillRect(q.x - e, q.y - 1, q.w + 2 * e, q.h + (q.outdoor ? 2 : 1.35)); }
    r.globalCompositeOperation = "source-over";
    // une pièce intérieure ne reçoit ni pluie ni brouillard, même contre un quai
    for (const q of this.#plan.rooms) if (!q.outdoor) { const v = Math.round(s.reveal(q.id) * 255); r.fillStyle = `rgb(${v},0,${v})`; r.fillRect(q.x, q.y - 1, q.w, q.h + 1); }
    // le seuil d'un passage se voit depuis ses deux lieux : sinon il reste noir tant que celui d'en face n'est pas visité
    r.globalCompositeOperation = "lighten";
    for (const q of this.#plan.rooms) { const v = Math.round(s.reveal(q.id) * 255); r.fillStyle = `rgb(${v},0,${v})`; for (const d of q.doors) r.fillRect(d.x - 0.05, d.y - 0.05, 1.1, 1.1); }
    r.globalCompositeOperation = "source-over";
    this.#upload("scene", scene, true); this.#upload("occ", this.#occ); this.#upload("room", this.#room);
    const lw = Math.max(64, Math.round(cam.w / 3)), lh = Math.max(64, Math.round(cam.h / 3)); this.#buffers(lw, lh);
    const use = (n: string, tex: [string, WebGLTexture][]) => {
      const { p, u } = this.#prog[n]!; g.useProgram(p); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      g.uniform2f(u("uView"), cam.w, cam.h); g.uniform2f(u("uOrg"), cam.x, cam.y); g.uniform2f(u("uMap"), w, h); g.uniform1f(u("uK"), cam.k); g.uniform1f(u("uT"), s.t);
      tex.forEach(([k, t], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(u(k), i); }); g.activeTexture(g.TEXTURE0 + 7); return u;
    };
    const draw = (f: WebGLFramebuffer | null, x: number, y: number) => { g.bindFramebuffer(g.FRAMEBUFFER, f); g.viewport(0, 0, x, y); g.drawArrays(g.TRIANGLES, 0, 3); };
    // Les lumières les plus proches de l'écran d'abord
    const cx = (cam.w / 2 - cam.x) / cam.k, cy = (cam.h / 2 - cam.y) / cam.k, hw = cam.w / 2 / cam.k, hh = cam.h / 2 / cam.k;
    const L = s.lights.filter((l) => l.a > 0.01 && Math.abs(l.x - cx) < hw + l.r && Math.abs(l.y - cy) < hh + l.r).sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - (a.cone !== undefined ? 99 : 0) - Math.hypot(b.x - cx, b.y - cy) + (b.cone !== undefined ? 99 : 0)).slice(0, MAX);
    let u = use("light", [["uOcc", this.#tex.occ!], ["uRoom", this.#tex.room!]]);
    const A = new Float32Array(MAX * 4), B = new Float32Array(MAX * 4), C = new Float32Array(MAX * 4);
    L.forEach((l, i) => { A.set([l.x, l.y, l.r, l.up ?? 0], i * 4); B.set([...l.color, l.a], i * 4); C.set([l.skip, l.dir ?? 0, l.cone ?? -2, l.bulb ?? 0], i * 4); });
    g.uniform1i(u("uN"), L.length); g.uniform4fv(u("uA[0]"), A); g.uniform4fv(u("uB[0]"), B); g.uniform4fv(u("uC[0]"), C); draw(this.#fb[0]!.f, lw, lh);
    for (const [a, b, dx, dy] of [[0, 1, 1.4 / lw, 0], [1, 0, 0, 1.4 / lh]] as const) { u = use("blur", [["uSrc", this.#fb[a]!.t]]); g.uniform2f(u("uStep"), dx, dy); draw(this.#fb[b]!.f, lw, lh); }
    u = use("final", [["uScene", this.#tex.scene!], ["uLight", this.#fb[0]!.t], ["uRoom", this.#tex.room!], ["uPane", this.#tex.pane!], ["uFloor", this.#tex.floor!]]);
    g.uniform3fv(u("uSky"), M.sky); g.uniform3fv(u("uFogC"), M.fog_color); g.uniform2f(u("uMe"), s.me.x, s.me.y);
    for (const [k, v] of [["uIn", M.indoor], ["uFog", M.fog], ["uRain", M.rain], ["uSnow", M.snow], ["uWet", M.wet], ["uFlash", s.flash], ["uMoon", M.moon]] as const) g.uniform1f(u(k), v);
    draw(null, W, H); return this.canvas;
  }
}

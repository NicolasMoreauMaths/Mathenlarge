// Rendu : deux mondes à la fois (celui où l'on est, et celui que l'on voit dans le cadre),
// puis un style de peinture propre à chaque monde, accroché au décor et non à l'écran.
import * as THREE from 'three';

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const COMPOSE = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tA, tB; uniform highp sampler2D dA, dB;
uniform mat4 invVP, VP; uniform vec3 oeil; uniform vec2 taille;
uniform int styleA, styleB; uniform float temps, finesse;

vec3 monde(vec2 uv, float d){ vec4 p = invVP * vec4(vec3(uv, d)*2.-1., 1.); return p.xyz/p.w; }
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }

// Kuwahara : aplats de peintre, contours nets
vec3 peinture(sampler2D t, vec2 uv, float r){
  vec2 px = 1./taille; vec3 best = vec3(0.); float mv = 1e9;
  for(int k=0;k<4;k++){
    vec2 s = vec2(k==0||k==3 ? -1.:1., k<2 ? -1.:1.); vec3 m = vec3(0.), q = vec3(0.);
    for(int i=0;i<=3;i++) for(int j=0;j<=3;j++){ vec3 c = min(texture2D(t, uv+vec2(float(i),float(j))*s*px*r).rgb, vec3(4.)); m += c; q += c*c; }
    m /= 16.; q = abs(q/16.-m*m); float v = q.r+q.g+q.b; if(v<mv){ mv = v; best = m; }
  } return best;
}

// Tapisserie : chaque point est une case du décor ; sa couleur est celle du centre de la case
vec3 tapisserie(sampler2D t, highp sampler2D dt, vec2 uv){
  float d = texture2D(dt, uv).r;
  vec3 P = monde(uv, d); vec3 V = P-oeil; float dist = length(V);
  vec2 c; float s; vec3 U, W; vec3 centre; float ciel = step(.99999, d);
  if(ciel > .5){
    vec3 r = normalize(V); vec2 a = vec2(atan(r.x, -r.z), asin(clamp(r.y,-1.,1.)));
    s = .0062*finesse; vec2 g = a/s; vec2 k = floor(g)+.5; c = g-k; a = k*s;
    centre = oeil + vec3(sin(a.x)*cos(a.y), sin(a.y), -cos(a.x)*cos(a.y))*900.;
    vec4 q = VP*vec4(centre,1.); vec2 u2 = q.xy/q.w*.5+.5;
    vec3 col = texture2D(t, clamp(u2, .001, .999)).rgb;
    float pair = mod(floor(g.x)+floor(g.y), 2.);
    float fil = pair<.5 ? 1.-pow(abs(c.y)*2., 3.)*.55 : 1.-pow(abs(c.x)*2., 3.)*.55;
    float brin = .94+.06*sin((pair<.5 ? c.y+c.x*.5 : c.x+c.y*.5)*22.);
    return col*fil*brin*(.92+.16*h21(floor(g)));
  }
  vec2 e = 1.5/taille;
  vec3 px = monde(uv+vec2(e.x,0.), texture2D(dt, uv+vec2(e.x,0.)).r)-P, mx = P-monde(uv-vec2(e.x,0.), texture2D(dt, uv-vec2(e.x,0.)).r);
  vec3 py = monde(uv+vec2(0.,e.y), texture2D(dt, uv+vec2(0.,e.y)).r)-P, my = P-monde(uv-vec2(0.,e.y), texture2D(dt, uv-vec2(0.,e.y)).r);
  vec3 n = normalize(cross(dot(px,px)<dot(mx,mx)?px:mx, dot(py,py)<dot(my,my)?py:my));
  vec3 an = abs(n);
  float l = log2(max(dist,.6)*0.0075*finesse); float niv = floor(l); s = exp2(niv);
  vec2 g; int ax = an.y>max(an.x,an.z) ? 1 : (an.x>an.z ? 0 : 2);
  g = ax==1 ? P.xz : (ax==0 ? P.zy : P.xy);
  g /= s; vec2 k = floor(g)+.5; c = g-k;
  vec2 dl = -c*s; vec3 C = P;
  float nn;
  if(ax==1){ C.xz += dl; C.y -= clamp((n.x*dl.x+n.z*dl.y)/n.y, -s, s); }
  else if(ax==0){ C.zy += dl; C.x -= clamp((n.z*dl.x+n.y*dl.y)/n.x, -s, s); }
  else { C.xy += dl; C.z -= clamp((n.x*dl.x+n.y*dl.y)/n.z, -s, s); }
  vec4 q = VP*vec4(C,1.); vec2 u2 = q.xy/q.w*.5+.5;
  float d2 = texture2D(dt, u2).r; vec3 P2 = monde(u2, d2);
  if(length(P2-C) > s*5.) u2 = uv;
  vec3 col = texture2D(t, clamp(u2, .001, .999)).rgb;
  float pair = mod(floor(g.x)+floor(g.y), 2.);
  float bord = pair<.5 ? abs(c.y)*2. : abs(c.x)*2., long_ = pair<.5 ? abs(c.x)*2. : abs(c.y)*2.;
  float fil = (1.-pow(bord,2.5)*.62)*(1.-pow(long_,5.)*.35);
  float brin = .92+.10*sin((pair<.5 ? c.y+c.x*.45 : c.x+c.y*.45)*20.);
  float soie = smoothstep(.5,.0,abs(bord-.25))*.10;
  float force = 1.-smoothstep(45., 110., dist)*.5;
  vec3 r = col*(fil*brin*(.90+.22*h21(k))*1.16) + col*soie;
  return mix(col, r, force);
}

vec3 stylise(sampler2D t, highp sampler2D d, vec2 uv, int s){
  if(s==1) return tapisserie(t, d, uv);
  if(s==2) return peinture(t, uv, 1.15);
  if(s==3) return peinture(t, uv, .8);
  return texture2D(t, uv).rgb;
}
void main(){
  float m = texture2D(tA, vUv).a; bool papier = abs(m-.95)<.02;
  vec3 a = papier ? texture2D(tA, vUv).rgb : (m>.02 ? stylise(tA, dA, vUv, styleA) : vec3(0.)); if(m>.93) m = 1.;
  vec3 b = m<.98 ? stylise(tB, dB, vUv, styleB) : vec3(0.);
  gl_FragColor = vec4(min(mix(b, a, clamp(m,0.,1.)), vec3(30.)), 1.);
}`;

const CLAIR = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float seuil;
void main(){ vec3 c = vec3(0.); for(int i=0;i<4;i++){ vec2 o = vec2(mod(float(i),2.)-.5, floor(float(i)/2.)-.5)*2.; c += min(texture2D(t, vUv+o*px).rgb, vec3(12.)); } c*=.25;
 float l = max(c.r,max(c.g,c.b)); gl_FragColor = vec4(c*smoothstep(seuil, seuil*2.2, l), 1.); }`;
const FLOU = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 dir;
void main(){ vec3 c = texture2D(t,vUv).rgb*.227; c += (texture2D(t,vUv+dir*1.385).rgb+texture2D(t,vUv-dir*1.385).rgb)*.316; c += (texture2D(t,vUv+dir*3.23).rgb+texture2D(t,vUv-dir*3.23).rgb)*.0703; gl_FragColor = vec4(c,1.); }`;
const FINAL = `precision highp float; varying vec2 vUv; uniform sampler2D t, l1, l2; uniform float expo, halo, temps, voile, sature; uniform vec3 teinte, coulVoile; uniform vec2 taille;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
void main(){
  vec3 c = texture2D(t,vUv).rgb + (texture2D(l1,vUv).rgb*.6+texture2D(l2,vUv).rgb)*halo;
  c *= expo*teinte; float g = dot(c, vec3(.2126,.7152,.0722)); c = max(mix(vec3(g), c, sature), 0.);
  c = aces(c); c = mix(c*12.92, 1.055*pow(max(c,vec3(1e-5)), vec3(1./2.4))-.055, step(.0031308, c));
  vec2 q = vUv-.5; c *= 1.-dot(q,q)*.55;
  c += (h(vUv*taille+fract(temps)*61.)-.5)*.022;
  gl_FragColor = vec4(mix(c, coulVoile, voile), 1.);
}`;

export class Rendu {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.shadowMap.autoUpdate = false;
    this.r.setPixelRatio(1); this.r.info.autoReset = false;
    this.echelle = 1; this.loin = 1; this.cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const m = (f, u) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false });
    this.mC = m(COMPOSE, { tA: null, tB: null, dA: null, dB: null, invVP: new THREE.Matrix4(), VP: new THREE.Matrix4(), oeil: new THREE.Vector3(), taille: new THREE.Vector2(), styleA: 0, styleB: 0, temps: 0, finesse: 1 });
    this.mL = m(CLAIR, { t: null, px: new THREE.Vector2(), seuil: 1 });
    this.mF = m(FLOU, { t: null, dir: new THREE.Vector2() });
    this.mZ = m(FINAL, { t: null, l1: null, l2: null, expo: 1, halo: .5, temps: 0, voile: 1, sature: 1, teinte: new THREE.Vector3(1, 1, 1), coulVoile: new THREE.Vector3(0, 0, 0), taille: new THREE.Vector2() });
    this.plan = new THREE.Plane();
  }
  taille(l, h, dpr) {
    this.r.setPixelRatio(1); const W = Math.max(2, Math.round(l * dpr * this.echelle)), H = Math.max(2, Math.round(h * dpr * this.echelle));
    this.r.setSize(W, H, false); this.W = W; this.H = H;
    for (const k of ['A', 'B', 'C', 'l1', 'l1b', 'l2', 'l2b']) this[k]?.dispose();
    const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    const scene = () => { const t = rt(W, H, { depthBuffer: true, samples: this.msaa ?? 4 }); t.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); return t; };
    this.A = scene(); this.B = scene(); this.C = rt(W, H);
    this.l1 = rt(W / 4, H / 4); this.l1b = rt(W / 4, H / 4); this.l2 = rt(W / 16, H / 16); this.l2b = rt(W / 16, H / 16);
  }
  passe(mat, cible) { this.quad.material = mat; this.r.setRenderTarget(cible); this.r.render(this.sc, this.cam2); }
  // on ne dessine que l'herbe proche, et dans un cadre que celle qui s'y voit
  trier(monde, cam, cadre) {
    for (const o of monde.scene.userData.semis ?? []) { const s = o.boundingSphere, c = s.center, d = Math.hypot(c.x - cam.position.x, c.z - cam.position.z) - s.radius; let v = d < o.userData.loin * this.loin;
      if (v && cadre) { const dz = cadre.z - cam.position.z, e = c.z - cam.position.z; v = e / dz > 0 && Math.abs(e) + s.radius > Math.abs(dz) && d < o.userData.loin * this.loin * .8; if (v && Math.abs(e) > .5) { const k = Math.abs(dz / e), x = cam.position.x + (c.x - cam.position.x) * k; v = Math.abs(x - cadre.x) < cadre.l / 2 + s.radius * k + .3; } }
      o.visible = v; }
  }
  // ici : monde courant ; la : monde vu dans le cadre (ou null) ; cadre : {z}
  image(cam, ici, la, cadre, look, temps) {
    const r = this.r, c = this.mC.uniforms; cam.updateMatrixWorld(); r.info.reset();
    if (la) {
      const s = cam.position.z > cadre.z ? -1 : 1; // on ne garde que ce qui est derrière le cadre
      this.plan.normal.set(0, 0, s); this.plan.constant = -s * cadre.z + .02;
      r.clippingPlanes = [this.plan]; r.shadowMap.needsUpdate = la.ombres && (!la.vu || Math.abs(cam.position.z - cadre.z) < 9); la.vu = 1; la.avant?.(cam); const porte = la.scene.userData.portes[cadre.i]; porte.visible = false; this.trier(la, cam, { z: cadre.z, l: cadre.l, x: porte.position.x });
      r.setRenderTarget(this.B); r.setClearColor(la.fond, 1); r.clear(); r.render(la.scene, cam); r.clippingPlanes = []; porte.visible = true;
    }
    this.trier(ici, cam); r.shadowMap.needsUpdate = ici.ombres; ici.avant?.(cam);
    r.setRenderTarget(this.A); r.setClearColor(ici.fond, 1); r.clear(); r.render(ici.scene, cam);
    c.tA.value = this.A.texture; c.dA.value = this.A.depthTexture; c.tB.value = this.B.texture; c.dB.value = this.B.depthTexture;
    c.VP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); c.invVP.value.copy(c.VP.value).invert();
    c.oeil.value.copy(cam.position); c.taille.value.set(this.W, this.H); c.styleA.value = ici.style; c.styleB.value = la ? la.style : 0;
    c.temps.value = temps; c.finesse.value = Math.max(.75, 900 / this.H);
    this.passe(this.mC, this.C);
    this.mL.uniforms.t.value = this.C.texture; this.mL.uniforms.px.value.set(1 / this.W, 1 / this.H); this.mL.uniforms.seuil.value = look.seuil; this.passe(this.mL, this.l1);
    const fl = (a, b, n) => { for (let i = 0; i < n; i++) { this.mF.uniforms.t.value = a.texture; this.mF.uniforms.dir.value.set(1 / a.width, 0); this.passe(this.mF, b); this.mF.uniforms.t.value = b.texture; this.mF.uniforms.dir.value.set(0, 1 / a.height); this.passe(this.mF, a); } };
    fl(this.l1, this.l1b, 2);
    this.mF.uniforms.t.value = this.l1.texture; this.mF.uniforms.dir.value.set(1 / this.l1.width, 0); this.passe(this.mF, this.l2); fl(this.l2, this.l2b, 3);
    const z = this.mZ.uniforms; z.t.value = this.C.texture; z.l1.value = this.l1.texture; z.l2.value = this.l2.texture; z.expo.value = look.expo; z.halo.value = look.halo; z.sature.value = look.sature; z.teinte.value.fromArray(look.teinte); z.temps.value = temps; z.taille.value.set(this.W, this.H);
    this.passe(this.mZ, null);
  }
}

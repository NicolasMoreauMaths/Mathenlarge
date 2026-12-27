import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { FullScreenQuad, Pass } from "three/addons/postprocessing/Pass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ressource } from "./modeles.ts";
import { borne, v } from "./outils.ts";

/** Les effets d'écran, posés sur le décor seul. La main et le téléphone sont dessinés après, sans effet :
 *  l'écran du téléphone reste un vrai trou dans l'image, et ses textes restent nets.
 *  3 : tout ; 2 : allégé, pour un téléphone ; 1 : l'image qui se dégrade, sans halo ni brume ; 0 : comme avant les effets. */
export type Niveau = 0 | 1 | 2 | 3;
const FORCES = { 1: { lisse: 2, halo: 0, brume: 0, pas: 1, grains: 160, prises: 3 }, 2: { lisse: 2, halo: .5, brume: .25, pas: 5, grains: 340, prises: 3 }, 3: { lisse: 4, halo: 1, brume: .4, pas: 10, grains: 800, prises: 7 } } as const;

/** Ce que l'histoire demande à l'image. Tout va de 0 à 1. */
export interface Vue {
  /** L'Ombre est là, plus ou moins près. */ menace: number;
  /** De quel côté : x à droite, y négatif derrière. */ cote: THREE.Vector2;
  /** Où est sa tête à l'écran, et si on la voit (z). */ tete: THREE.Vector3;
  /** Le battement de cœur que l'on entend, à l'instant. */ coeur: number;
  /** Il y a quelque chose à lire : les effets s'effacent. */ lisible: number;
  poursuite: number; capture: number; alarme: number; aube: number; ebloui: number; violet: number;
}
export const vueCalme = (): Vue => ({ menace: 0, cote: new THREE.Vector2(), tete: new THREE.Vector3(.5, .5, 0), coeur: 0, lisible: 0, poursuite: 0, capture: 0, alarme: 0, aube: 0, ebloui: 0, violet: 0 });

const PLAT = "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const HASARD = "float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\nfloat n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n";

/** La brume que la torche et les lampes éclairent : on suit chaque rayon du regard, et l'on ajoute la lumière qu'il croise. */
const BRUME = `varying vec2 vUv;uniform sampler2D tFond;uniform mat4 uInv,uMonde;uniform vec3 uL,uD,uTeinte;uniform vec2 uCone;uniform float uT,uForce,uFroid;uniform vec3 uP[3];uniform vec3 uC[3];
${HASARD}
float n3(vec3 p){float z=floor(p.y);float f=fract(p.y);f=f*f*(3.-2.*f);return mix(n2(p.xz+z*17.3),n2(p.xz+(z+1.)*17.3),f);}
void main(){
  vec4 q=uInv*vec4(vUv*2.-1.,texture2D(tFond,vUv).r*2.-1.,1.);vec3 r=q.xyz/q.w;float fin=min(length(r),12.);r=normalize(r);vec3 s=vec3(0.);
  float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(fract(uT*7.)*8.)*5.588,vec2(.06711056,.00583715))));
  #if PAS > 1
  if(uForce>0.){float a=min(fin,7.),t0=0.;for(int i=0;i<PAS;i++){float k=(float(i)+g)/float(PAS),t=a*k*k,dt=t-t0;t0=t;vec3 p=r*t,e=p-uL;float l2=dot(e,e),l=sqrt(l2),c=dot(e/l,uD);
    float dens=.35+1.3*n3((uMonde*vec4(p,1.)).xyz*1.6+vec3(uT*.11,-uT*.05,uT*.07));dens+=uFroid*exp(-l*1.1)*.35;
    s+=uTeinte*uForce*dens*smoothstep(uCone.x,uCone.y,c)/(l2+.045)*dt;}}
  #endif
  for(int i=0;i<3;i++){float b=dot(-uP[i],r),c2=dot(uP[i],uP[i]),w=1./sqrt(max(c2-b*b,.02));s+=uC[i]*w*(atan((fin+b)*w)-atan(b*w));}
  gl_FragColor=vec4(s,1.);}`;

/** L'image finale : déformation, couleurs qui se décalent, rétine, rendu des couleurs, bords qui se referment, grain. */
const FINAL = `varying vec2 vUv;uniform sampler2D tDiffuse,tRetine;uniform float uT,uMenace,uCoeur,uDefo,uTrouble,uGrain,uBords,uPoursuite,uCapture,uAlarme,uAube,uEbloui,uViolet,uRetine,uAge;uniform vec2 uCote,uRatio;uniform vec3 uTete;
${HASARD}
void main(){
  vec2 q=vUv,c=vUv-.5;float r=length(c*uRatio);
  // L'air tremble : autour d'elle si on la voit, sur les bords sinon.
  if(uDefo>0.){vec2 e=(q-uTete.xy)*uRatio;float pres=exp(-dot(e,e)*9.)*uTete.z,ou=max(smoothstep(.18,.75,r),pres*1.3);
    vec2 o=vec2(n2(vec2(q.x*5.,q.y*4.+uT*.9)),n2(vec2(q.x*4.+9.,q.y*5.-uT*.8)))-.5;q+=o*uDefo*ou*.05;q=.5+(q-.5)*(1.-uCoeur*uDefo*.022);
    q-=e/uRatio*uCapture*.12*exp(-dot(e,e)*3.);}
  // Rouge vers l'extérieur, bleu vers l'intérieur ; dans la poursuite, les bords filent.
  vec2 d=(q-.5)*(uTrouble*(.25+r)*.03);vec3 s=vec3(0.),p=vec3(0.);float file=uPoursuite*smoothstep(.22,.8,r)*.16;
  for(int i=0;i<PRISES;i++){float k=float(i)/float(PRISES-1);vec3 m=vec3(k,1.-abs(2.*k-1.),1.-k)+.001;vec2 a=q+d*(k*2.-1.)-(q-.5)*file*k;s+=min(texture2D(tDiffuse,a).rgb,vec3(24.))*m;p+=m;}
  vec3 x=s/p;
  // Ce qui brillait juste avant le noir reste imprimé sur l'œil.
  if(uRetine>0.)x+=min(dot(texture2D(tRetine,.5+(vUv-.5)*(1.+uAge*.03)).rgb,vec3(.4,.4,.2)),.55)*mix(vec3(.75,1.,.95),vec3(.32,.12,.6),smoothstep(.1,.9,uAge))*uRetine;
  x*=1.+uEbloui*7.;x+=vec3(1.,.86,.66)*uEbloui*uEbloui*1.6;
  gl_FragColor=vec4(x,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 y=gl_FragColor.rgb;float l=dot(y,vec3(.3,.59,.11));
  y=mix(y,vec3(l)*vec3(.9,.98,1.04),uMenace*.5);y=mix(y,mix(vec3(l*.9,l*.16,l*.12),y,.45),uAlarme*.55);
  y+=vec3(.028,.004,.075)*uViolet*(1.-l);y=mix(y,mix(vec3(l),y,1.22)*vec3(1.03,1.,.96),uAube);
  // Le noir se referme, d'abord du côté où elle se trouve.
  if(uBords>0.){vec2 u=c*2.;float cote=dot(normalize(u+1e-4),uCote)*smoothstep(.1,.9,length(u)),n=n2(u*2.6+vec2(uT*.13,-uT*.1))*.65+n2(u*6.+uT*.17)*.35,b=mix(1.75,1.06,uBords)-cote*.42*uBords-uCoeur*.07*uBords;
    y*=1.-.985*smoothstep(b-.62,b,length(u*vec2(.88,1.))+(n-.5)*.55*uBords);}
  float g=h2(gl_FragCoord.xy+fract(uT*13.7)*vec2(97.,53.))-.5;y+=g*uGrain*(1.-l*.6);
  gl_FragColor=vec4(clamp(y,0.,1.),1.);}`;

const POUSSIERE = `attribute vec4 a;uniform vec3 uCam,uL,uD,uTorche,uAutre;uniform vec2 uCone;uniform float uT,uH,uAube,uViolet,uPart;varying vec3 vC;varying float vA;
void main(){vec3 b=vec3(6.,3.6,6.),w=position*b+vec3(sin(uT*.21+a.x*40.)*.35+uT*.02,sin(uT*.17+a.y*40.)*.22-uT*.016*(1.-2.*uAube),cos(uT*.19+a.z*40.)*.35);w=uCam+mod(w-uCam+b*.5,b)-b*.5;
  vec4 q=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*q;vec3 e=w-uL;float l=length(e),c=smoothstep(uCone.x,uCone.y,dot(e/l,uD)),f=smoothstep(.25,.8,-q.z)*smoothstep(3.,2.,length(w-uCam));
  float brille=.55+.45*sin(uT*(1.+a.w*2.6)+a.x*60.);vC=(uTorche*c*(1./(.35+l*l*.5))+uAutre)*mix(1.,.3+1.9*brille*brille,uViolet);vA=f*step(a.w,uPart)*(.35+.65*a.y);if(uAube>0.)vC=vec3(1.,.72,.42)*uAube*(.3+brille);
  gl_PointSize=clamp((.0045+.009*a.z*a.z)*uH/-q.z,1.4,12.);if(vA<.01)gl_Position=vec4(2.,2.,2.,1.);}`;

/** La passe de brume, en petit : elle lit la profondeur du décor et remplit sa propre image. */
class Brume extends Pass {
  readonly image = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); readonly u; private m: THREE.ShaderMaterial; private q: FullScreenQuad; k = .4;
  constructor(profondeur: THREE.Texture) {
    super(); this.needsSwap = false; const o = () => v(0, 0, 0);
    this.u = { tFond: { value: profondeur }, uInv: { value: new THREE.Matrix4() }, uMonde: { value: new THREE.Matrix4() }, uL: { value: o() }, uD: { value: o() }, uTeinte: { value: new THREE.Color() }, uCone: { value: new THREE.Vector2(.8, .95) }, uT: { value: 0 }, uForce: { value: 0 }, uFroid: { value: 0 }, uP: { value: [o(), o(), o()] }, uC: { value: [new THREE.Color(0), new THREE.Color(0), new THREE.Color(0)] } };
    this.m = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: PLAT, fragmentShader: BRUME, defines: { PAS: 6 }, depthTest: false, depthWrite: false }); this.q = new FullScreenQuad(this.m);
  }
  pas(n: number): void { this.m.defines.PAS = n; this.m.needsUpdate = true; }
  override setSize(L: number, H: number): void { this.image.setSize(Math.max(4, Math.round(L * this.k)), Math.max(4, Math.round(H * this.k))); }
  override render(r: THREE.WebGLRenderer): void { r.setRenderTarget(this.image); this.q.render(r); }
}

export class Effets {
  /** Le choix du moment ; `possible` dit si l'appareil sait les faire. */
  actif = true; possible = false; niveau: Niveau = 0; /** « Peur : moins forte ». */ douce = false; /** « Mouvements réduits ». */ calme = false; readonly vue = vueCalme();
  readonly poussiere: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>; readonly souffle: THREE.Sprite;
  private r: THREE.WebGLRenderer; private scene: THREE.Scene; private cam: THREE.PerspectiveCamera; private cible: THREE.WebGLRenderTarget; private suite: EffectComposer; private brume: Brume; private melange: ShaderPass; private halo: UnrealBloomPass; private fin: ShaderPass; private retine = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); private vers: FullScreenQuad; private copie: THREE.ShaderMaterial;
  private temps = 0; private age = 9; private s = vueCalme(); private cone = new THREE.Vector2(); private haleine = 9; motif: THREE.Texture | null = null; /** Appelé une fois le motif de la lampe arrivé. */ pret: (() => void) | null = null;
  constructor(r: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera) {
    this.r = r; this.scene = scene; this.cam = cam; const type = THREE.HalfFloatType;
    this.cible = new THREE.WebGLRenderTarget(4, 4, { type, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) }); this.suite = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false })); this.brume = new Brume(this.cible.depthTexture!);
    this.melange = new ShaderPass(new THREE.ShaderMaterial({ uniforms: { tScene: { value: this.cible.texture }, tBrume: { value: this.brume.image.texture }, uB: { value: new THREE.Vector2() } }, vertexShader: PLAT, fragmentShader: "varying vec2 vUv;uniform sampler2D tScene,tBrume;uniform vec2 uB;void main(){vec3 s=vec3(0.);for(int i=0;i<2;i++)for(int j=0;j<2;j++)s+=texture2D(tBrume,vUv+(vec2(i,j)*2.-1.)*uB).rgb;gl_FragColor=vec4(texture2D(tScene,vUv).rgb+s*.25,1.);}", depthTest: false, depthWrite: false }));
    this.halo = new UnrealBloomPass(new THREE.Vector2(8, 8), .3, .6, 1.6); const taille = this.halo.setSize.bind(this.halo); this.halo.setSize = (L, H) => { const k = this.force.halo || 1; taille(Math.max(64, L * k), Math.max(64, H * k)); };
    const n = (x: number) => ({ value: x }); this.fin = new ShaderPass(new THREE.ShaderMaterial({ name: "Effets", defines: { PRISES: 4 }, depthTest: false, depthWrite: false, vertexShader: PLAT, fragmentShader: FINAL, uniforms: { tDiffuse: { value: null }, tRetine: { value: this.retine.texture }, uT: n(0), uMenace: n(0), uCoeur: n(0), uDefo: n(0), uTrouble: n(0), uGrain: n(0), uBords: n(0), uPoursuite: n(0), uCapture: n(0), uAlarme: n(0), uAube: n(0), uEbloui: n(0), uViolet: n(0), uRetine: n(0), uAge: n(0), uCote: { value: new THREE.Vector2() }, uRatio: { value: new THREE.Vector2(1, 1) }, uTete: { value: v(.5, .5, 0) } } }));
    this.fin.uniforms.tRetine!.value = this.retine.texture; for (const p of [this.brume, this.melange, this.halo, this.fin]) this.suite.addPass(p);
    this.copie = new THREE.ShaderMaterial({ uniforms: { t: { value: this.cible.texture }, p: { value: new THREE.Vector2() } }, vertexShader: PLAT, depthTest: false, depthWrite: false, fragmentShader: "varying vec2 vUv;uniform sampler2D t;uniform vec2 p;void main(){vec3 s=vec3(0.);for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=max(min(texture2D(t,vUv+vec2(i,j)*p).rgb,vec3(9.))-2.4,0.);gl_FragColor=vec4(s/9.,1.);}" }); this.vers = new FullScreenQuad(this.copie);
    // La poussière : toujours autour de l'élève, elle ne se voit que dans la lumière.
    { const N = FORCES[3].grains, g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), a = new Float32Array(N * 4); for (let i = 0; i < p.length; i++) p[i] = Math.random(); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("a", new THREE.BufferAttribute(a, 4));
      this.poussiere = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: POUSSIERE, fragmentShader: "varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC*smoothstep(1.,.1,d)*vA,1.);}", uniforms: { uCam: { value: v(0, 0, 0) }, uL: { value: v(0, 0, 0) }, uD: { value: v(0, 0, -1) }, uTorche: { value: new THREE.Color() }, uAutre: { value: new THREE.Color() }, uCone: { value: this.cone }, uT: n(0), uH: n(1), uAube: n(0), uViolet: n(0), uPart: n(1) } })); this.poussiere.frustumCulled = false; this.poussiere.renderOrder = 8; this.poussiere.visible = false; scene.add(this.poussiere); }
    { const charge = new THREE.TextureLoader(), t = charge.load(ressource("habillage/souffle.webp")); this.souffle = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, fog: false })); this.souffle.renderOrder = 9; this.souffle.visible = false; scene.add(this.souffle); charge.load(ressource("habillage/torche.webp"), (m) => { m.colorSpace = THREE.NoColorSpace; m.anisotropy = 4; this.motif = m; this.pret?.(); }); }
    this.possible = this.essayer();
  }
  /** Un carré gris traverse toute la chaîne : s'il n'en sort pas, l'appareil ne sait pas faire, et le jeu garde son image d'avant. */
  private essayer(): boolean {
    const r = this.r, cle = "ombre-effets"; let sur = ""; try {
      // Un appareil qui a déjà réussi l'essai n'a pas à le repasser à chaque lancement (une à deux secondes).
      const g = r.getContext(), x = g.getExtension("WEBGL_debug_renderer_info"); sur = `1 ${navigator.userAgent} ${x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ""}`; if (localStorage.getItem(cle) === sur) return true;
    } catch { /* mémoire fermée : on refait l'essai */ }
    try {
      const s = new THREE.Scene(); s.background = new THREE.Color(.5, .5, .5); const vraie = this.scene, taille = r.getSize(new THREE.Vector2()), finesse = r.getPixelRatio(); let bon = true, g = r.getContext(), i = 0; while (g.getError() && i++ < 20) { /* on part d'une ardoise propre */ } this.scene = s;
      for (const n of [3, 1] as const) { this.regler(n); this.taille(64, 64, 1); r.setPixelRatio(1); r.setSize(64, 64, false); r.clear(); this.dessiner(.016); const p = new Uint8Array(4); g.readPixels(32, 32, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p); bon &&= p[0]! > 60 && p[0]! < 250 && p[3] === 255 && !g.getError(); }
      this.scene = vraie; r.setPixelRatio(finesse); r.setSize(taille.x, taille.y, false); this.niveau = 0; if (bon && sur) try { localStorage.setItem(cle, sur); } catch { /* tant pis, on refera l'essai */ } return bon;
    } catch (e) { console.warn("effets d'écran refusés", e); r.setRenderTarget(null); return false; }
  }
  private get force() { return FORCES[this.niveau || 1]; }
  /** En gros plan sur une énigme, une fois les effets effacés, l'image d'avant revient telle quelle : les traits fins y sont les plus nets. */
  get efface(): boolean { return this.vue.lisible === 1 && this.s.lisible > .97; }
  get marche(): boolean { return this.actif && this.possible && this.niveau > 0; }
  regler(n: Niveau): void {
    if (n === this.niveau) return; this.niveau = n; if (!n) return; const f = this.force; if (this.cible.samples !== f.lisse) { this.cible.samples = f.lisse; this.cible.dispose(); } this.brume.enabled = this.melange.enabled = this.halo.enabled = n > 1; this.brume.k = f.brume || .25; this.brume.pas(f.pas); this.fin.material.defines.PRISES = f.prises; this.fin.material.needsUpdate = true; this.poussiere.material.uniforms.uPart!.value = f.grains / FORCES[3].grains;
  }
  /** Prépare d'avance les matières pour cette chaîne, en arrière-plan : sans cela, l'image se figerait un instant en entrant dans une pièce. */
  echauffer(): void { if (!this.possible || !this.niveau) return; const r = this.r; r.setRenderTarget(this.cible); r.compile(this.scene, this.cam); r.setRenderTarget(null); }
  taille(L: number, H: number, finesse: number): void {
    if (!this.niveau) return; const l = Math.max(4, Math.floor(L * finesse)), h = Math.max(4, Math.floor(H * finesse)); this.cible.setSize(l, h); this.suite.setPixelRatio(1); this.suite.setSize(l, h); this.retine.setSize(Math.max(4, l >> 3), Math.max(4, h >> 3)); this.copie.uniforms.p!.value.set(3 / l, 3 / h); this.melange.uniforms.uB!.value.set(1 / this.brume.image.width, 1 / this.brume.image.height);
    const u = this.fin.uniforms, k = Math.min(1.35, Math.max(.74, Math.sqrt(l / h))); u.uRatio!.value.set(k, 1 / k); this.poussiere.material.uniforms.uH!.value = h;
  }
  /** Le noir tombe : ce qui brillait dans la dernière image reste un instant sur la rétine. */
  imprimer(): void { if (!this.marche || this.douce) return; const r = this.r; r.setRenderTarget(this.retine); this.vers.render(r); r.setRenderTarget(null); this.age = 0; }
  /** Dessine le décor avec ses effets. Le reste (la main, le téléphone) se pose par-dessus ensuite. */
  image(dt: number, L: { torche: THREE.SpotLight; vise: THREE.Vector3; rondes: THREE.PointLight[] }): void {
    this.temps += this.calme ? dt * .25 : dt; const t = this.temps, s = this.s, w = this.vue, u = this.fin.uniforms, c = this.cam, douce = this.douce, k = (vite: number) => 1 - Math.exp(-dt * vite);
    for (const n of ["menace", "poursuite", "alarme", "violet", "aube"] as const) s[n] += (w[n] - s[n]) * k(w[n] > s[n] ? 3.2 : 1.6); s.lisible += (w.lisible - s.lisible) * k(7); s.capture += (w.capture - s.capture) * k(14); s.cote.lerp(w.cote, k(5)); s.tete.set(w.tete.x, w.tete.y, s.tete.z + (w.tete.z - s.tete.z) * k(6)); s.ebloui = w.ebloui; this.age += dt / 1.7;
    const net = 1 - s.lisible, bouge = this.calme || douce ? 0 : net, m = s.menace * (douce ? .45 : 1), bat = this.calme || douce ? 0 : w.coeur * net, cap = this.calme ? 0 : s.capture;
    u.uT!.value = t % 600; u.uMenace!.value = m * net; u.uCoeur!.value = bat * m; u.uDefo!.value = bouge * Math.max(m ** 1.5 * .8 * (1 + .5 * bat), cap); u.uTrouble!.value = bouge * (.12 + 1.5 * m ** 1.3 + .9 * m * bat + .9 * cap + .5 * s.poursuite) * (1 - s.aube); u.uGrain!.value = (.04 + .075 * m * net + .03 * cap) * (1 - s.aube * .75) * (1 - s.lisible * .7) * (this.calme ? .5 : 1); u.uBords!.value = net * borne(m * .95 + .2 * s.poursuite + (this.calme ? .7 : .45) * s.capture, 0, 1);
    u.uPoursuite!.value = bouge * s.poursuite; u.uCapture!.value = bouge * cap; u.uAlarme!.value = Math.max(s.alarme, .55 * s.capture) * net; u.uAube!.value = s.aube; u.uEbloui!.value = s.ebloui * (douce || this.calme ? .35 : 1); u.uViolet!.value = s.violet * net; u.uAge!.value = borne(this.age, 0, 1); u.uRetine!.value = this.age < 1 ? (1 - this.age) ** 1.4 * .9 : 0; u.uCote!.value.copy(s.cote); u.uTete!.value.copy(s.tete);
    this.halo.threshold = 2.3 - 1.3 * s.aube; this.halo.strength = (.34 + .1 * s.violet + .12 * s.alarme + .2 * s.ebloui) * (1 - .92 * s.lisible) * (1 - .7 * s.capture); this.halo.radius = .65;
    // La lampe, dans le repère de l'œil pour la brume, dans celui du monde pour la poussière
    const T = L.torche, on = T.intensity / 44, vio = s.violet; this.cone.set(Math.cos(T.angle), Math.cos(T.angle * .35)); const b = this.brume.u; b.uT.value = t % 600; b.uInv.value.copy(c.projectionMatrixInverse); b.uMonde.value.copy(c.matrixWorld); b.uL.value.copy(T.position).applyMatrix4(c.matrixWorldInverse); b.uD.value.copy(L.vise).transformDirection(c.matrixWorldInverse); b.uCone.value.copy(this.cone); b.uTeinte.value.copy(T.color); b.uFroid.value = m * net; b.uForce.value = on * (.0135 + .012 * vio) * (1 - .55 * m * s.tete.z) * (1 - s.lisible) * (1 - cap);
    L.rondes.forEach((x, i) => { b.uP.value[i]!.copy(x.position).applyMatrix4(c.matrixWorldInverse); b.uC.value[i]!.copy(x.color).multiplyScalar(x.intensity * (.0016 + .006 * s.alarme) * (1 - s.lisible) * (1 - cap)); });
    const p = this.poussiere, q = p.material.uniforms; p.visible = true; q.uCam!.value.copy(c.position); q.uL!.value.copy(T.position); q.uD!.value.copy(L.vise); q.uTorche!.value.copy(T.color).multiplyScalar(on * (2.6 + 1.6 * vio) * (1 - .85 * s.lisible)); if (vio > 0) q.uTorche!.value.lerp(new THREE.Color(.55, 1.5, 1.2).multiplyScalar(on * 1.6), vio * .6); q.uAutre!.value.setRGB(0, 0, 0); for (const x of L.rondes) { const d = x.position.distanceTo(c.position); q.uAutre!.value.add(new THREE.Color().copy(x.color).multiplyScalar(x.intensity * .008 / (1 + d * d * .08) * (1 - s.lisible))); } q.uT!.value = t; q.uAube!.value = s.aube * .5; q.uViolet!.value = vio;
    this.respirer(dt, m, on * net, c, T.color); this.dessiner(dt); this.poussiere.visible = this.souffle.visible = false;
  }
  /** Quand elle est tout près, il fait froid : on voit son propre souffle dans la lampe. */
  private respirer(dt: number, m: number, lampe: number, c: THREE.PerspectiveCamera, teinte: THREE.Color): void {
    this.haleine += dt / 2.6; if (this.haleine > 1.15 && m > .5 && !this.calme) this.haleine = 0; const h = this.haleine, o = this.souffle; if (h >= 1 || lampe < .1) return; const k = 1 - (1 - h) ** 2; o.visible = true; o.position.copy(v(.03 * h, -.21 + .05 * k, -.42 - .4 * k)).applyMatrix4(c.matrixWorld); o.scale.setScalar(.1 + .42 * k); o.material.rotation = h * .5; o.material.color.copy(teinte); o.material.opacity = Math.sin(Math.min(1, h * 1.02) * Math.PI) ** 1.2 * .1 * lampe * borne((m - .4) * 2.5, 0, 1);
  }
  private dessiner(dt: number): void {
    const r = this.r; r.setRenderTarget(this.cible); r.clear(); r.render(this.scene, this.cam); r.setRenderTarget(null);
    if (this.melange.enabled) this.suite.render(dt); else { this.fin.renderToScreen = true; this.fin.render(r, this.cible, this.cible, dt, false); }
  }
}

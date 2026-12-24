import * as THREE from "three";
import { borne, toile, v } from "../monde/outils.ts";
import { CHUTE, PANIER, SEUL, TABLES, casierNoe } from "./plan.ts";

type P3 = readonly [number, number, number]; type Forme = "rond" | "fenetre" | "net";
/** La lumière qui raconte la scène : un seul projecteur à ombre, déplacé de scène en scène. « des » : où commence le rayon visible (0 : à la source). */
interface Scene { p: P3; vers: P3; c: number; force: number; angle: number; forme: Forme; rayon: number; des?: number }
const lune = (x: number, z: number, wz: number): Scene => { const w = v(-12.9, 1.95, wz), d = w.clone().sub(v(x, .25, z)), p = w.clone().addScaledVector(d, 2.2); return { p: [p.x, p.y, p.z], vers: [x, .25, z], c: 0x9fc0ff, force: 900, angle: .16, forme: "fenetre", rayon: .5, des: .7 }; };
export const SCENES = {
  chute: lune(CHUTE[0], CHUTE[1], 3.8), feuille: { p: [-1.2, 3.05, casierNoe.z], vers: [casierNoe.x, 1.2, casierNoe.z], c: 0xdfe8ff, force: 60, angle: .36, forme: "rond", rayon: .55 },
  seul: { p: [SEUL[0], 2.95, SEUL[1]], vers: [SEUL[0], 0, SEUL[1]], c: 0xe6ecff, force: 55, angle: .42, forme: "net", rayon: .7 }, panier: { p: [-29.5, 6.2, -35.5], vers: [PANIER[0], 3, PANIER[2]], c: 0xe9efff, force: 420, angle: .2, forme: "net", rayon: .62 },
  double: { p: [0, 3.05, -30.2], vers: [0, 0, -31.2], c: 0xf2f4ff, force: 62, angle: .4, forme: "net", rayon: .75 }, silence: { p: [0, 3, -26.6], vers: [0, .8, -37], c: 0xdfe6ee, force: 130, angle: .34, forme: "rond", rayon: .2 },
  frise: { p: [15.6, 3, -31.3], vers: [19.4, 1.5, -31.3], c: 0xffe0b0, force: 60, angle: .5, forme: "rond", rayon: .28 }, table: lune(-10.6, -.4, -.6), aube: { p: [-3, 7.5, -52], vers: [0, 0, -31], c: 0xffc98a, force: 5200, angle: .1, forme: "fenetre", rayon: .5, des: .66 },
} satisfies Record<string, Scene>;
export type NomScene = keyof typeof SCENES;
/** Le rayon de lune qui tombe sur une table de la B12. */
export const luneSur = (t: number): Scene => { const [x, z] = TABLES[t - 1]!; return lune(x, z, z < .5 ? -.6 : 3.8); };

const cookie = (f: Forme) => toile(256, 256, (c, L) => {
  c.fillStyle = "#000"; c.fillRect(0, 0, L, L); if (f !== "fenetre") { const g = c.createRadialGradient(128, 128, f === "net" ? 96 : 10, 128, 128, 126); g.addColorStop(0, "#fff"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, L, L); return; }
  c.filter = "blur(3px)"; c.fillStyle = "#fff"; for (const x of [40, 134]) for (const y of [34, 134]) c.fillRect(x, y, 84, 90); c.filter = "none"; c.fillStyle = "rgba(0,0,0,.4)"; for (let i = 0; i < 26; i++) { const x = 40 + (i * 53) % 178, y = 30 + (i * 37) % 140; c.fillRect(x, y, 2 + i % 3, 18 + (i * 29) % 60); }
});
const FAISCEAU = new THREE.ShaderMaterial({
  uniforms: { c: { value: new THREE.Color() }, k: { value: 0 }, t: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: "varying vec3 n;varying vec3 q;varying vec2 u;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);q=-m.xyz;gl_Position=projectionMatrix*m;}",
  fragmentShader: "uniform vec3 c;uniform float k;uniform float t;varying vec3 n;varying vec3 q;varying vec2 u;void main(){float f=pow(abs(dot(normalize(n),normalize(q))),2.4),b=.75+.25*sin(u.x*44.+sin(u.y*5.+t*.35)*1.6+t*.2),a=f*b*k*smoothstep(0.,.3,u.y)*mix(.35,1.,u.y)*smoothstep(.2,1.6,length(q));gl_FragColor=vec4(c*a,a);}",
});
const N = 300, BOITE = v(9, 3.4, 9);
const POUSSIERE = new THREE.ShaderMaterial({
  uniforms: { o: { value: v(0, 0, 0) }, b: { value: BOITE }, t: { value: 0 }, h: { value: 800 }, p: { value: v(0, 0, 0) }, d: { value: v(0, -1, 0) }, a: { value: .9 }, k: { value: 0 }, c: { value: new THREE.Color() }, lp: { value: v(0, 0, 0) }, ld: { value: v(0, 0, -1) }, lk: { value: 1 }, or: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `uniform vec3 o,b,p,d,lp,ld,c;uniform float t,h,a,k,lk,or;attribute float g;varying vec3 vc;
void main(){vec3 q=position+vec3(sin(t*.11+g*40.)*.5,mix(-t*.035,t*.16,or)*(.5+g),cos(t*.09+g*70.)*.5);q=mod(q-o+b*.5,b)-b*.5+o;vec3 e=q-p,f=q-lp;float w=smoothstep(a,a+.03,dot(normalize(e),d))*k,l=smoothstep(.86,.97,dot(normalize(f),ld))*lk*.5/(1.+dot(f,f)*.12);vec4 m=modelViewMatrix*vec4(q,1.);
vc=c*w+vec3(.8,.88,1.)*l+vec3(1.,.7,.3)*or*.8*(.5+.5*sin(t*1.5+g*50.));gl_PointSize=h*(.006+.009*g)*(1.+or)/max(.4,-m.z);gl_Position=projectionMatrix*m;}`,
  fragmentShader: "varying vec3 vc;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,r);gl_FragColor=vec4(vc*a,a);}",
});
/** Les vitres : la nuit, la pluie qui coule, puis le jour qui se lève. */
export const VITRE = new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, pluie: { value: 1 }, jour: { value: 0 }, sat: { value: .2 } }, vertexShader: "varying vec2 u;varying vec2 g;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);g=vec2(w.x+w.z,w.y);gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader: `uniform float t,pluie,jour,sat;varying vec2 u;varying vec2 g;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float r(float s,float v){float c=floor(g.x*s),e=h(vec2(c,s)),y=g.y*1.7+t*v*(.5+e)+e*9.;vec2 f=vec2(fract(g.x*s),fract(y));return smoothstep(.2,.0,abs(f.x-.5+.16*sin(g.y*9.+e*6.)))*smoothstep(0.,.1,f.y)*smoothstep(1.,.12,f.y)*step(.45,h(vec2(c,floor(y))));}
void main(){vec3 n=mix(vec3(.05,.085,.14),vec3(.10,.16,.24),u.y),j=mix(vec3(1.,.72,.42),vec3(.62,.82,1.),smoothstep(.1,.95,u.y));vec3 c=mix(n,j,jour);c+=(r(9.,.55)*.5+r(21.,.3)*.28)*pluie*vec3(.3,.4,.55);float l=dot(c,vec3(.3,.59,.11));gl_FragColor=vec4(mix(vec3(l),c,sat),1.);}`,
});

export class Lumieres {
  readonly cle = new THREE.SpotLight(0xffffff, 0, 40, .4, .5, 1.6); private cone = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40, 1, true).translate(0, -.5, 0), FAISCEAU); private points: THREE.Points; private formes = new Map<Forme, THREE.Texture>();
  private k = 0; private actuelle: Scene | null = null; private voulue: Scene | null = null; private vite = 1.4; private temps = 0; calme = false; /** De la poussière dorée qui monte : la fin de la nuit. */ or = 0;
  constructor(scene: THREE.Scene) {
    for (const f of ["rond", "fenetre", "net"] as const) this.formes.set(f, cookie(f)); const s = this.cle; s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -.0008; s.shadow.normalBias = .03; s.shadow.camera.near = .3; s.map = this.formes.get("rond")!; s.penumbra = .4; scene.add(s, s.target); this.cone.frustumCulled = false; this.cone.renderOrder = 5; scene.add(this.cone);
    const g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), q = new Float32Array(N); for (let i = 0; i < N; i++) { p[i * 3] = Math.random() * BOITE.x; p[i * 3 + 1] = Math.random() * BOITE.y; p[i * 3 + 2] = Math.random() * BOITE.z; q[i] = Math.random(); } g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("g", new THREE.BufferAttribute(q, 1)); this.points = new THREE.Points(g, POUSSIERE); this.points.frustumCulled = false; this.points.renderOrder = 6; scene.add(this.points);
  }
  /** Change de scène : la lumière baisse, se déplace, puis revient. */
  montrer(s: NomScene | Scene | null, aussitot = false, vite = 1.4): void { this.voulue = typeof s === "string" ? SCENES[s] : s; this.vite = vite; if (aussitot) { this.poser(); this.k = this.voulue ? 1 : 0; } }
  /** La même lumière, d'une autre couleur : le chaud revient. */
  rechauffer(c = 0xffd9a0, force = 1.25): void { const a = this.voulue ?? this.actuelle; if (a) this.voulue = this.actuelle = { ...a, c, force: a.force * force }; }
  private poser(): void {
    const s = this.actuelle = this.voulue; if (!s) return; const p = v(...s.p), q = v(...s.vers), l = p.distanceTo(q), a = s.des ?? 0, L = l * (1 - a) + .3; this.cle.position.copy(p); this.cle.target.position.copy(q); this.cle.target.updateMatrixWorld(); this.cle.angle = s.angle; this.cle.map = this.formes.get(s.forme)!; this.cle.distance = l + 9;
    const g = this.cone.geometry as THREE.CylinderGeometry, r0 = Math.tan(s.angle * .84) * l * a + .03, r1 = Math.tan(s.angle * .84) * (l + .3), b = g.getAttribute("position"); for (let i = 0; i < b.count; i++) { const haut = i <= 40, t = (i % 41) / 40 * Math.PI * 2, r = haut ? r0 : r1; b.setXYZ(i, Math.sin(t) * r, haut ? 0 : -L, Math.cos(t) * r); } b.needsUpdate = true; this.cone.position.lerpVectors(p, q, a); this.cone.quaternion.setFromUnitVectors(v(0, -1, 0), q.clone().sub(p).normalize());
  }
  image(dt: number, c: THREE.PerspectiveCamera, h: number, torche: { p: THREE.Vector3; d: THREE.Vector3; k: number }, force: number, sat: number): void {
    this.temps += this.calme ? dt * .25 : dt; const a = this.actuelle, b = this.voulue; if (a !== b && this.k <= .001) this.poser(); this.k = borne(this.k + dt * this.vite * (this.actuelle === b && b ? 1 : -1), 0, 1); const s = this.actuelle, k = s ? this.k * this.k * force : 0; this.cle.intensity = s ? s.force * k : 0; if (s) this.cle.color.setHex(s.c);
    const f = FAISCEAU.uniforms, gris = new THREE.Color(s?.c ?? 0xffffff), l = gris.r * .3 + gris.g * .59 + gris.b * .11; gris.lerp(new THREE.Color(l, l, l), 1 - borne(sat + .25, 0, 1)); f.c!.value = gris; f.k!.value = s ? s.rayon * k * .32 : 0; f.t!.value = this.temps; this.cone.visible = k > .01;
    const u = POUSSIERE.uniforms; u.o!.value.copy(c.position); u.t!.value = this.temps; u.h!.value = h; u.p!.value.copy(this.cle.position); u.d!.value.copy(this.cle.target.position).sub(this.cle.position).normalize(); u.a!.value = Math.cos(this.cle.angle * .9); u.k!.value = k * .75; u.c!.value = gris; u.lp!.value.copy(torche.p); u.ld!.value.copy(torche.d); u.lk!.value = torche.k; u.or!.value += (this.or - u.or!.value) * Math.min(1, dt); const w = VITRE.uniforms; w.t!.value = this.temps; w.sat!.value = borne(sat + .1, 0, 1.1);
  }
  set pluie(k: number) { VITRE.uniforms.pluie!.value = k; } set jour(k: number) { VITRE.uniforms.jour!.value = k; } set visible(o: boolean) { this.points.visible = o; if (!o) this.cone.visible = false; }
}

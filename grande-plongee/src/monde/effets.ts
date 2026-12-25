// Eau, ciel, neige marine, rayons, bulles : tout ce qui bouge sans être un modèle.
import * as T from "three";
import { U } from "./ressources.ts";

/** Particules en suspension : elles entourent toujours la caméra, sans jamais s'épuiser. */
export function neige(n: number): T.Points<T.BufferGeometry, T.ShaderMaterial> {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), t = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([Math.random() * 60, Math.random() * 36, Math.random() * 60], i * 3); t[i] = .5 + Math.random(); }
  g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("taille", new T.BufferAttribute(t, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTemps: U.temps, uCam: { value: new T.Vector3() }, uCouleur: { value: new T.Color("#bfeaff") }, uForce: { value: .5 }, uMonte: { value: -.35 }, uPx: { value: 1 } },
    vertexShader: `attribute float taille; uniform float uTemps,uMonte,uPx; uniform vec3 uCam; varying float vA; void main(){ vec3 b=vec3(60.,36.,60.); vec3 q=position+vec3(sin(uTemps*.3+position.y),uTemps*uMonte,cos(uTemps*.25+position.x))*vec3(.8,1.,.8); q=mod(q-uCam+b*.5,b)-b*.5+uCam; vec4 v=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; float d=-v.z; gl_PointSize=uPx*taille*42./max(d,1.); vA=smoothstep(34.,12.,d)*smoothstep(1.,4.,d); }`,
    fragmentShader: `uniform vec3 uCouleur; uniform float uForce; varying float vA; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(uCouleur,smoothstep(.5,.05,r)*vA*uForce); }` });
  const o = new T.Points(g, m); o.frustumCulled = false; return o;
}
/** Rayons de soleil : de longs voiles inclinés, visibles près de la surface. */
export function rayons(): { groupe: T.Group; force(f: number): void } {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTemps: U.temps, uForce: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying float vN; void main(){ vUv=uv; vN=modelMatrix[3][0]*.37+modelMatrix[3][2]*.21; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 vUv; varying float vN; uniform float uTemps,uForce; void main(){ float b=smoothstep(0.,.5,vUv.x)*smoothstep(1.,.5,vUv.x); float s=.55+.45*sin(uTemps*.5+vN*7.); gl_FragColor=vec4(.75,.95,1.,b*smoothstep(0.,.75,vUv.y)*smoothstep(1.02,.8,vUv.y)*.15*uForce*s); }` });
  const g = new T.Group(); for (let i = 0; i < 11; i++) { const q = new T.Mesh(new T.PlaneGeometry(3 + (i * 7) % 5, 46), m); q.position.set(((i * 37) % 60) - 30, 13, -8 - ((i * 23) % 46)); q.rotation.set(0, ((i * 13) % 10 - 5) * .1, -.32 - ((i * 5) % 7) * .025); g.add(q); }
  return { groupe: g, force: (f) => { m.uniforms.uForce!.value = f; g.visible = f > .02; } };
}
/** Réserve de bulles (sillage, éclats, colonnes d'air). */
export class Bulles {
  readonly mesh: T.InstancedMesh; private l: { p: T.Vector3; v: T.Vector3; age: number; vie: number; r: number }[] = []; private i = 0; private o = new T.Object3D();
  constructor(n = 140) { const m = new T.MeshStandardMaterial({ color: "#dff6ff", emissive: "#7fd4f5", emissiveIntensity: .35, roughness: .05, transparent: true, opacity: .5, depthWrite: false }); this.mesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), m, n); this.mesh.frustumCulled = false; for (let i = 0; i < n; i++) { this.l.push({ p: new T.Vector3(), v: new T.Vector3(), age: 9, vie: 1, r: 0 }); } }
  lacher(p: T.Vector3, n: number, etale: number, r = .16, montee = 2.2): void { for (let k = 0; k < n; k++) { const b = this.l[this.i = (this.i + 1) % this.l.length]!, a = () => (Math.random() - .5) * 2; b.p.copy(p).add(new T.Vector3(a(), a(), a()).multiplyScalar(etale * .3)); b.v.set(a() * etale, montee * (.6 + Math.random() * .7) + a() * etale * .5, a() * etale); b.age = 0; b.vie = 1 + Math.random() * 1.6; b.r = r * (.4 + Math.random()); } }
  avancer(dt: number): void { this.l.forEach((b, i) => { b.age += dt; const k = b.age / b.vie; if (k < 1) { b.p.addScaledVector(b.v, dt); b.v.x *= 1 - dt * 1.4; b.v.z *= 1 - dt * 1.4; b.p.x += Math.sin(b.age * 7 + i) * dt * .5; } this.o.position.copy(b.p); this.o.scale.setScalar(k < 1 ? b.r * Math.min(1, k * 8) * (k > .85 ? (1 - k) / .15 : 1) : 0); this.o.updateMatrix(); this.mesh.setMatrixAt(i, this.o.matrix); }); this.mesh.instanceMatrix.needsUpdate = true; }
}
const BRUIT = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){float a=0.,s=.5;for(int i=0;i<5;i++){a+=s*n2(p);p=p*2.03+7.1;s*=.5;}return a;}`;
export function ciel(): T.Mesh {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uTemps: U.temps }, vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vD; uniform float uTemps; ${BRUIT} void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(vec3(1.,.80,.56),vec3(.36,.72,.88),smoothstep(0.,.28,y)); c=mix(c,vec3(.10,.38,.68),smoothstep(.2,.8,y)); vec3 s=normalize(vec3(-.45,.24,-1.)); float k=max(dot(d,s),0.); c+=vec3(1.,.72,.38)*(pow(k,12.)*.35+pow(k,700.)*2.2); vec2 p=d.xz/(d.y+.12)*1.1+vec2(uTemps*.008,0.); float n=smoothstep(.5,.78,fb(p))*smoothstep(.02,.16,d.y); c=mix(c,mix(vec3(1.,.78,.66),vec3(1.,.97,.93),smoothstep(.45,.9,fb(p*1.6+3.))),n*.85); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n }` });
  const o = new T.Mesh(new T.SphereGeometry(420, 32, 20), m); o.renderOrder = -10; return o;
}
export function mer(): T.Mesh {
  const g = new T.PlaneGeometry(700, 700, 150, 150); g.rotateX(-Math.PI / 2); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) { const f = (v: number) => Math.sign(v) * Math.pow(Math.abs(v) / 350, 2.1) * 350; p.setX(i, f(p.getX(i))); p.setZ(i, f(p.getZ(i))); }
  const m = new T.ShaderMaterial({ transparent: true, uniforms: { uTemps: U.temps }, vertexShader: `uniform float uTemps; varying vec3 vP; varying float vH; float o(vec2 p){ return sin(p.x*.35+uTemps*.9)*.16+sin(p.y*.5+uTemps*1.1+p.x*.2)*.13+sin((p.x+p.y)*.9+uTemps*1.7)*.05; } void main(){ vec3 q=position; vec4 w=modelMatrix*vec4(q,1.); vH=o(w.xz); w.y+=vH; vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vP; varying float vH; uniform float uTemps; ${BRUIT} void main(){ vec3 V=normalize(cameraPosition-vP); vec2 p=vP.xz; float d=length(cameraPosition-vP); float f=1./(1.+d*.03); vec2 g=vec2(n2(p*1.3+uTemps*.7)-n2(p*1.3+vec2(.35,0.)+uTemps*.7),n2(p*1.1-uTemps*.6)-n2(p*1.1+vec2(0.,.35)-uTemps*.6)); vec3 N=normalize(vec3(g.x*1.5*f-cos(p.x*.35+uTemps*.9)*.05,1.,g.y*1.5*f)); float F=pow(1.-max(dot(N,V),0.),4.); vec3 pr=mix(vec3(.02,.42,.52),vec3(.0,.22,.38),smoothstep(8.,70.,d)); pr+=vec3(.05,.22,.2)*smoothstep(-.1,.3,vH); vec3 R=reflect(-V,N); vec3 ci=mix(vec3(1.,.80,.56),vec3(.36,.72,.88),smoothstep(0.,.3,R.y)); vec3 c=mix(pr,ci,F*.8+.06); vec3 s=normalize(vec3(-.45,.24,-1.)); c+=vec3(1.,.8,.5)*pow(max(dot(R,s),0.),160.)*1.6; float e=smoothstep(.62,.8,fb(p*.7+uTemps*.12))*smoothstep(.12,.3,vH); c=mix(c,vec3(.95,1.,1.),e*.5*f); c=mix(c,vec3(.98,.82,.62),smoothstep(120.,330.,d)*.8); gl_FragColor=vec4(c,mix(.9,1.,smoothstep(4.,30.,d)));\n#include <colorspace_fragment>\n }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; return o;
}

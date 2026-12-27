import * as THREE from "three";
import type { Tirage } from "../enigmes.ts";
import { nombres } from "../enigmes.ts";
import type { Dessin } from "../enigmes.ts";
import { peindreLignes } from "../dessins.ts";
import { MAIN, toile } from "./outils.ts";

type Pinceau = (c: CanvasRenderingContext2D, L: number, H: number) => void;
const D = Math.PI / 2;
/** L'encre invisible : elle ne se voit que dans le faisceau de la lampe violette. */
export class Encre {
  readonly groupe = new THREE.Group(); private u = { p: { value: new THREE.Vector3() }, d: { value: new THREE.Vector3(0, 0, -1) }, on: { value: 0 }, vif: { value: 0 } }; private variables: { m: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; L: number; H: number; f: (t: Tirage) => Pinceau }[] = []; force = 0;
  /** Où est écrit chaque dessin du code : pour savoir quand l'élève le regarde. */
  readonly dessins: Record<Dessin, THREE.Vector3>; readonly mur = new THREE.Vector3(19.38, 1.7, -29.4); private pas: THREE.Object3D[] = [];
  constructor() {
    const mot = (t: string, k = .7, angle = 0): Pinceau => (c, L, H) => { c.translate(L / 2, H / 2); c.rotate(angle); c.textAlign = "center"; c.textBaseline = "middle"; let s = H * k; do c.font = `${s}px ${MAIN}`; while (c.measureText(t).width > L * .94 && (s -= 3) > 8); c.fillText(t, 0, 0); };
    const mains = this.matiere(toile(256, 256, (c) => { c.fillStyle = "#fff"; c.translate(128, 150); c.beginPath(); c.ellipse(0, 20, 46, 52, 0, 0, 7); c.fill(); for (const [a, l, e, x, y] of [[-.42, 62, 13, -34, -34], [-.13, 76, 14, -13, -46], [.1, 74, 14, 11, -46], [.34, 60, 12, 33, -34], [-1.05, 46, 15, -46, 14]] as const) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, -l * .5, e, l * .56, 0, 0, 7); c.fill(); c.restore(); } c.fillRect(-20, 60, 6, 40); c.fillRect(8, 64, 5, 30); }));
    const pied = this.matiere(toile(128, 256, (c) => { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(62, 96, 32, 52, .08, 0, 7); c.fill(); c.beginPath(); c.ellipse(60, 196, 24, 36, 0, 0, 7); c.fill(); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(32 + i * 16, 34 - Math.sin(i / 4 * 2.4) * 8 + i * 2, 10 - i, 0, 7); c.fill(); } }));
    this.dessins = { main: new THREE.Vector3(-17.38, 1.6, -33.6), cle: new THREE.Vector3(7.42, 1.6, -34), bougie: new THREE.Vector3(-1.98, 1.6, -21), crane: new THREE.Vector3(-7.2, 1.65, 5.98) };
    let graine = 7; const h = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
    const poseMains = (n: number, f: () => [number, number, number, number]) => { for (let i = 0; i < n; i++) { let q = f(); /* aucune main ne passe sur un calcul */ for (let k = 0; k < 60 && Object.values(this.dessins).some((e) => Math.hypot(e.x - q[0], e.z - q[2]) < 1.2 && Math.abs(e.y - q[1]) < .47); k++) q = f(); const [x, y, z, cap] = q, s = .2 + h() * .1, m = new THREE.Mesh(new THREE.PlaneGeometry(h() > .5 ? s : -s, s), mains); m.position.set(x, y, z); m.rotation.set(0, cap, 0); m.rotateZ((h() - .5) * 1.6); m.renderOrder = 4; this.groupe.add(m); } };
    poseMains(34, () => [-17.385, .4 + h() * 2.3, -31 - h() * 5, D]); poseMains(26, () => [-16.5 + h() * 8, 1.3 + h() * 1.5, -36.585, 0]); poseMains(16, () => [-1.985, .5 + h() * 2.2, -19.6 - h() * 3.8, D]); poseMains(20, () => [-11 + h() * 7, .5 + h() * 2.2, 5.985, Math.PI]); poseMains(14, () => [7.415, .4 + h() * 2.3, -32.5 - h() * 3, D]);
    const traces = (pts: readonly (readonly [number, number])[]) => { let g = 0; for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i]!, [x1, z1] = pts[i + 1]!, l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(x1 - x0), -(z1 - z0)); for (let s = .2; s < l; s += .42) { const k = s / l, c = g++ % 2 ? 1 : -1, m = new THREE.Mesh(new THREE.PlaneGeometry(.12 * c, .25), pied); m.rotation.set(-D, 0, a, "YXZ"); m.rotation.set(-D, a, 0, "YXZ"); m.position.set(x0 + (x1 - x0) * k + Math.cos(a) * .12 * c, .012, z0 + (z1 - z0) * k - Math.sin(a) * .12 * c); m.renderOrder = 4; this.groupe.add(m); this.pas.push(m); } } };
    traces([[-12.4, -34.6], [-15.6, -33.6]]); traces([[-13, -33.4], [-8.6, -31.3], [6, -31.3], [8.6, -32.4]]); traces([[0, -31.3], [0, -24], [0, -20.8], [-1.2, -20.8]]); traces([[0, -20], [0, -3], [-1, -2.6], [-3.6, -2.6], [-3.9, 4.6], [-6.4, 5.3]]);
    this.fixe(-17.38, 2.55, -33.6, D, 3.4, .5, mot("ELLE ÉTAIT LÀ AVANT TOI")); this.fixe(1.985, 2.5, -21.6, -D, 2.6, .5, mot("DERRIÈRE TOI")); this.fixe(-7.2, 2.6, 5.98, Math.PI, 3.4, .5, mot("RÉPONDS À L'APPEL"));
    const cap: Record<Dessin, number> = { main: D, cle: D, bougie: D, crane: Math.PI }; for (const n of ["main", "cle", "bougie", "crane"] as const) { const p = this.dessins[n]; this.variable(p.x, p.y, p.z, cap[n], n === "main" ? 2.1 : 1.9, .62, (t) => (c, L, H) => peindreLignes(c, t.sortie.calculs[n], L, H, MAIN)); }
    this.variable(this.mur.x, this.mur.y, this.mur.z, -D, 3.9, 1.9, (t) => (c, L, H) => { c.textAlign = "center"; c.textBaseline = "middle"; const [a, b, ...r] = nombres(t.message), l = [[...a!, "   ", ...b!], ...r].map((x) => x.join("  ")); let s = H * .2; do c.font = `${s}px ${MAIN}`; while (l.some((x) => c.measureText(x).width > L * .96) && (s -= 3) > 8); l.forEach((x, i) => c.fillText(x, L / 2, H * (.13 + i * .2))); c.font = `${H * .125}px ${MAIN}`; c.fillText(`Rang de la lettre × ${t.message.fois},`, L / 2, H * .73); c.fillText("puis + les absents.", L / 2, H * .9); });
  }
  private matiere(t: THREE.Texture): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: { value: t }, ...this.u }, vertexShader: "varying vec2 u;varying vec3 w;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
      fragmentShader: "uniform sampler2D t;uniform vec3 p,d;uniform float on,vif;varying vec2 u;varying vec3 w;void main(){vec3 e=w-p;float l=length(e),c=dot(e/l,d),k=smoothstep(.80,.93,c)*(1.-smoothstep(5.,9.,l))*on,a=texture2D(t,u).a;if(a*k<.01)discard;vec3 c1=mix(vec3(.45,.25,1.),vec3(.80,1.,.95),k*.85);if(vif>0.)c1=pow(c1,vec3(2.2))*vif;gl_FragColor=vec4(c1,a*k);}" });
  }
  private fixe(x: number, y: number, z: number, cap: number, l: number, h: number, f: Pinceau): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h) as THREE.BufferGeometry, this.matiere(toile(Math.round(l * 230), Math.round(h * 230), (c, L, H) => { c.fillStyle = "#fff"; f(c, L, H); }))); m.position.set(x, y, z); m.rotation.y = cap; m.renderOrder = 5; this.groupe.add(m); return m; }
  private variable(x: number, y: number, z: number, cap: number, l: number, h: number, f: (t: Tirage) => Pinceau): void { this.variables.push({ m: this.fixe(x, y, z, cap, l, h, () => {}), L: Math.round(l * 230), H: Math.round(h * 230), f }); }
  installer(t: Tirage): void { for (const x of this.variables) { const u = x.m.material.uniforms.t!; (u.value as THREE.Texture).dispose(); u.value = toile(x.L, x.H, (c, L, H) => { c.fillStyle = "#fff"; x.f(t)(c, L, H); }); } }
  /** 0 : peinte telle quelle ; au-delà : lumineuse, pour l'image avec effets. */
  briller(k: number): void { this.u.vif.value = k; }
  image(p: THREE.Vector3, d: THREE.Vector3, on: number): void { this.u.p.value.copy(p); this.u.d.value.copy(d).normalize(); this.u.on.value = on; this.groupe.visible = on > .01; }
}

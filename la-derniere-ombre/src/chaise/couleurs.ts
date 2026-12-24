import * as THREE from "three";
import { borne } from "../monde/outils.ts";

// Le collège est gris. À chaque geste, une onde de couleur part de l'élève qui retrouve son visage et repeint la pièce.
// Tout se joue dans le dernier calcul de chaque pixel : on retrouve sa place dans le collège, puis on lui rend ou non sa couleur.
const ONDES = 6, TAB = new Float32Array((6 + ONDES) * 4), poser = (i: number, x: number, y: number, z: number, w: number) => { TAB[i * 4] = x; TAB[i * 4 + 1] = y; TAB[i * 4 + 2] = z; TAB[i * 4 + 3] = w; }; // un tableau de nombres, et non de vecteurs : three.js recopierait ceux-ci pour chaque matière
// 0 à 3 : de l'écran vers le monde ; 4 : couleur générale, liseré, 1/largeur, 1/hauteur ; 5 : front de l'onde ; ensuite : les ondes
let pret = false;
/** À appeler avant de dessiner quoi que ce soit : tous les matériaux du jeu passent par là. */
export function preparerCouleurs(): void {
  if (pret) return; pret = true; const C = THREE.ShaderChunk as Record<string, string>;
  C.fog_pars_fragment += `\nuniform highp vec4 teinte[${6 + ONDES}];\n`;
  C.fog_fragment += `
{ highp vec4 tq=mat4(teinte[0],teinte[1],teinte[2],teinte[3])*vec4(gl_FragCoord.xy*teinte[4].zw*2.-1.,gl_FragCoord.z*2.-1.,1.); vec3 tp=tq.xyz/tq.w; float tk=teinte[4].x;
for(int i=6;i<${6 + ONDES};i++){ vec4 o=teinte[i]; if(o.w>0.) tk=max(tk,1.12*(1.-smoothstep(o.w*.7-.3,o.w,distance(tp,o.xyz)))); }
float tl=dot(gl_FragColor.rgb,vec3(.3,.59,.11)); gl_FragColor.rgb=max(vec3(0.),mix(tl*vec3(.93,.99,1.08),gl_FragColor.rgb,tk));
if(teinte[4].y>0.){ float d=distance(tp,teinte[5].xyz)-teinte[5].w; gl_FragColor.rgb+=vec3(1.,.72,.36)*teinte[4].y*exp(-d*d*(d>0.?9.:1.6))*(.1+tl*.9)*gl_FragColor.a; } }`;
  for (const s of Object.values(THREE.ShaderLib)) if (s.uniforms) s.uniforms.teinte = { value: TAB };
}
interface Onde { p: THREE.Vector3; r: number; but: number; vite: number }
/** Où en sont les couleurs : une valeur générale (de 0, gris, à 1, normal, et un peu plus le matin) et des ondes. */
export class Couleurs {
  generale = .1; but = .1; ondes: Onde[] = []; private lisere = 0; private front: Onde | null = null; private inverse = new THREE.Matrix4();
  /** Une onde part de p. aussitot : la pièce est déjà repeinte (reprise d'une partie). */
  lancer(p: THREE.Vector3, rayon: number, aussitot = false): void { const o = { p: p.clone(), r: aussitot ? rayon : .05, but: rayon, vite: rayon / 3.2 }; if (this.ondes.length === ONDES) this.ondes.shift(); this.ondes.push(o); if (!aussitot) { this.front = o; this.lisere = 1; } }
  vider(): void { this.ondes = []; this.front = null; this.lisere = 0; }
  image(dt: number): void {
    this.generale += (this.but - this.generale) * Math.min(1, dt * .9); if (dt > 1) this.generale = this.but; for (const o of this.ondes) o.r = Math.min(o.but, o.r + dt * o.vite); if (this.front && this.front.r >= this.front.but * .8) this.lisere = Math.max(0, this.lisere - dt * 1.2);
  }
  /** Avant chaque dessin : d'où l'on regarde, et sur quelle surface. fixe : une seule valeur pour toute l'image. */
  viser(c: THREE.Camera, l: number, h: number, fixe: number | null = null): void {
    this.inverse.multiplyMatrices(c.matrixWorld, (c as THREE.PerspectiveCamera).projectionMatrixInverse); const e = this.inverse.elements; for (let i = 0; i < 4; i++) poser(i, e[i * 4]!, e[i * 4 + 1]!, e[i * 4 + 2]!, e[i * 4 + 3]!);
    poser(4, fixe ?? this.generale, fixe === null && this.front ? borne(this.lisere, 0, 1) * .9 : 0, 1 / l, 1 / h); if (this.front) poser(5, ...this.front.p.toArray(), this.front.r); for (let i = 0; i < ONDES; i++) { const o = fixe === null ? this.ondes[i] : undefined; if (o) poser(6 + i, ...o.p.toArray(), o.r); else TAB[(6 + i) * 4 + 3] = 0; }
  }
}

import * as THREE from "three";
import { batirCour, COUR } from "../monde/cour.ts";
import type { Modeles } from "../monde/modeles.ts";
import type { Source } from "../monde/pieces.ts";
import { Chantier, GRAS, lueur, toile, v } from "../monde/outils.ts";
import { boite } from "../plan.ts";
import type { Boite } from "../plan.ts";
import { VITRE } from "./lumieres.ts";

export { COUR };
/** Où sont les élèves, le matin : x, z, cap, dans la cour. Les quatre derniers marchent. */
export const MATIN = [[-3.4, 1.6, 1.4], [-2.5, 1.9, -1.9], [3, .7, 2.9], [4, .3, -1.2], [-6.2, -4.6, .6], [-5.5, -4, -2.4], [-5, -5.2, -.6], [5.6, -4.8, -1], [6.6, -5.6, -.3], [7, -4.2, -2.2], [-2.2, 7, 0], [7.8, 6, 0], [-7.5, 6.6, 0], [2.4, 7.4, 0]] as const;
export const NOE_LA = v(.5, 0, COUR.z - 7.4);
const BX = 70;
/** La cour au lever du soleil : la même que dans la première histoire, avec un vrai ciel. */
export function batirMatin(M: Modeles, solides: Boite[]) {
  const cour = batirCour(M), g = cour.groupe, Z = COUR.z;
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(52, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { s: { value: v(13, 5.4, -7.5).normalize() } }, vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform vec3 s;varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec3 q=normalize(d);float y=max(0.,q.y),a=max(0.,dot(q,s));vec3 c=mix(vec3(1.,.74,.46),vec3(.55,.80,.98),smoothstep(0.,.34,y));c=mix(c,vec3(.32,.62,.93),smoothstep(.3,1.,y));vec2 u=q.xz/(y+.22);float k=n(u*2.2)*.5+n(u*4.6)*.3+n(u*9.)*.2;c=mix(c,mix(vec3(1.,.86,.74),vec3(1.),y),smoothstep(.52,.8,k)*.75);c+=vec3(1.,.72,.4)*(pow(a,6.)*.35+pow(a,90.)*.9);gl_FragColor=vec4(c,1.);}" })); ciel.renderOrder = -5; ciel.frustumCulled = false; g.add(ciel);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 4.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ transparent: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, map: toile(300, 880, (c, L) => { const cases = ["#ffd23f", "#ff6b4a", "#3fb8d6", "#7bc950", "#ffd23f", "#d85fb0", "#3fb8d6", "#ff6b4a"], b = (x: number, y: number, n: number) => { c.fillStyle = cases[n - 1]!; c.globalAlpha = .82; c.fillRect(x + 5, y + 5, 90, 90); c.globalAlpha = 1; c.strokeStyle = "#fff"; c.lineWidth = 6; c.strokeRect(x + 5, y + 5, 90, 90); c.fillStyle = "#fff"; c.font = `58px ${GRAS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(n), x + 50, y + 54); }; b(L / 2 - 50, 770, 1); b(L / 2 - 50, 670, 2); b(L / 2 - 50, 570, 3); b(50, 470, 4); b(150, 470, 5); b(L / 2 - 50, 370, 6); b(50, 270, 7); b(150, 270, 8); }) })); m.position.set(-1.9, .006, 4.6); m.rotation.y = .2; m.receiveShadow = true; g.add(m); }
  for (const x of [-9.5, 10]) { const c = new Chantier([]), o = { solide: false }; c.bloc(x, 0, -8, .4, 2.4, .4, "bois2", { ...o, r: .06 }); c.bloc(x, 2.2, -8, 2.4, 1.4, 2.4, "vert", { ...o, r: .2, tenons: true }); c.bloc(x + .2, 3.6, -8, 1.5, .9, 1.5, "jaune", { ...o, r: .16, tenons: true }); g.add(c.finir()); }
  for (const [x, z, l, p] of [[0, 8.9, 24, .9], [0, -9, 24, .5], [-10.6, 0, .4, 20], [10.6, 0, .4, 20], [-4, 3, .5, .5], [6.4, 4, .5, .5], [-8, -3, .5, .5], [3, 1.4, 1.6, .5], [-3, -3, 1.6, .5], [-5.5, -1, .3, .3], [5.5, -1, .3, .3]] as const) solides.push(boite(x, 0, Z + z, l, 2, p));

  /* Le bureau de Mme Diallo : on le voit depuis le couloir, la porte s'ouvre. */
  const b = new THREE.Group(), c = new Chantier([]), o = { solide: false, r: .02 }; b.position.set(BX, 0, Z); b.visible = false;
  c.bloc(0, -.1, 2, 9, .1, 5, "sol", { ...o, r: 0 }); c.bloc(0, -.1, -2.6, 9, .1, 4.2, "bois", { ...o, r: 0 }); for (const s of [-1, 1]) { c.bloc(s * 2.6, 0, 0, 3.8, 3.1, .2, "blanc", { ...o, r: 0 }); c.bloc(s * 2.6, 0, .11, 3.8, 1.05, .04, "bas", o); c.bloc(s * .69, 0, 0, .1, 2.25, .3, "porte", o); c.bloc(s * 3.4, 0, -2.6, .2, 3.1, 5, "creme", { ...o, r: 0 }); c.bloc(s * 4.5, 0, 2.4, .2, 3.1, 5, "blanc", { ...o, r: 0 }); } c.bloc(0, 2.2, 0, 1.44, .9, .2, "blanc", { ...o, r: 0 }); c.bloc(0, 2.2, .02, 1.48, .1, .28, "porte", o); c.bloc(0, 0, -4.6, 7, 3.1, .2, "creme", { ...o, r: 0 }); c.bloc(0, 3.1, 0, 9, .1, 10, "blanc", { ...o, r: 0 }); b.add(c.finir());
  const porte = new THREE.Group(), q = new Chantier([]); q.bloc(.6, .01, 0, 1.2, 2.18, .07, "bois", { ...o, r: .02 }); q.bloc(1.08, 1, .05, .14, .04, .08, "fer", { ...o, r: .015 }); porte.add(q.finir()); porte.position.set(-.62, 0, -.02); b.add(porte);
  const plaque = (x: number, y: number, z: number, l: number, h: number, f: (k: CanvasRenderingContext2D, L: number, H: number) => void) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshStandardMaterial({ roughness: .6, map: toile(l * 700, h * 700, f) })); m.position.set(x, y, z); m.receiveShadow = true; b.add(m); };
  plaque(1.45, 1.75, .108, .85, .34, (k, L, H) => { k.fillStyle = "#f3efe2"; k.fillRect(0, 0, L, H); k.fillStyle = "#22504a"; k.fillRect(0, 0, L, H * .16); k.textAlign = "center"; k.font = `${H * .3}px ${GRAS}`; k.fillText("Mme Diallo", L / 2, H * .55); k.font = `${H * .17}px ${GRAS}`; k.fillStyle = "#4c5a56"; k.fillText("CPE : la vie des élèves", L / 2, H * .83); });
  plaque(-1.75, 1.7, .108, .8, 1, (k, L, H) => { k.fillStyle = "#ffd23f"; k.fillRect(0, 0, L, H); k.fillStyle = "#1d2b2a"; k.textAlign = "center"; k.font = `${H * .1}px ${GRAS}`; k.fillText("PARLER,", L / 2, H * .24); k.fillText("ÇA CHANGE", L / 2, H * .36); k.fillText("TOUT", L / 2, H * .48); k.fillStyle = "#c2321f"; k.font = `${H * .22}px ${GRAS}`; k.fillText("3018", L / 2, H * .78); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), VITRE); f.position.set(1, 1.8, -4.48); b.add(f); b.add(M.meuble("desk", .4, 0, -3.1, 0), M.meuble("chairDesk", .5, 0, -3.9, 0), M.meuble("loungeChair", -1.9, 0, -2.2, 1.9), M.meuble("pottedPlant", 2.7, 0, -3.8), M.meuble("bookcaseOpen", -2.4, 0, -4.2), M.meuble("lampSquareTable", 1, .77, -3.2), M.meuble("bench", -3.2, 0, .5));
  const sources: Source[] = ([[BX, 2.7, Z - 2.2, 0xffd9a0, 17, 9], [BX - 1.6, 2.6, Z + 2.2, 0xfff0d8, 10, 8], [BX + 1, 1.9, Z - 3.6, 0xffc070, 6, 5]] as const).map(([x, y, z, c0, force, portee]) => { const halo = lueur(c0, .01, 0); b.add(halo); return { p: v(x, y, z), c: c0, force, portee, nom: "bureau", vie: 0, but: 0, tremble: 0, halo, tube: null }; });
  return { ...cour, bureau: b, porte, sources, X: BX, Z };
}

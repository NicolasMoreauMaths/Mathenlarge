import * as THREE from "three";
import { AVATARS, images, objet, texture } from "../monde/modeles.ts";
import type { Avatar, Modeles } from "../monde/modeles.ts";
import { MAIN, borne, lueur } from "../monde/outils.ts";
import type { Couleurs } from "./couleurs.ts";

const BRUIT = "float hq(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float bq(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}";
/** Tenues : une couleur du corps en remplace une autre. */
export interface Tenue { corps?: number; /** Seules les parties plus sombres que ce seuil changent. */ sombre?: number }
export const NOE: Tenue = { corps: 0xf08a24, sombre: .16 }, DIALLO: Tenue = { corps: 0x2f8f8a };

/** Un personnage dont le visage s'efface : k = 0, une silhouette grise et lisse ; k = 1, quelqu'un. */
export class Personne {
  readonly a: Avatar; private k = { value: 0 }; but = 0; /** Vers quoi il se tourne, quand il s'éveille. */ regard: THREE.Vector3 | null = null; fige = true; cap = 0; private marche: { de: THREE.Vector3; vers: THREE.Vector3; t: number; d: number; fin?: () => void } | null = null; vite = .6; visible = true;
  constructor(a: Avatar, tenue: Tenue = {}) {
    this.a = a; a.objet.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const corps = /body/.test(m.name) || /body/.test(m.parent?.name ?? ""), x = (m.material as THREE.MeshStandardMaterial).clone(), c = corps && tenue.corps !== undefined ? new THREE.Color(tenue.corps) : null, s = tenue.sombre; m.material = x;
      x.onBeforeCompile = (h) => { h.uniforms.eveil = this.k; h.uniforms.tenue = { value: c ?? new THREE.Color() }; h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nuniform float eveil;uniform vec3 tenue;").replace("#include <map_fragment>", `#include <map_fragment>\n${c ? `{float q=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),b=diffuseColor.b-min(diffuseColor.r,diffuseColor.g);if(${s === undefined ? "b>.06" : `q<${s}`})diffuseColor.rgb=tenue*${s === undefined ? "(.5+q)" : "(.75+q*2.)"};}` : ""}\ndiffuseColor.rgb=mix(vec3(.19,.2,.215),diffuseColor.rgb,eveil);`); }; x.customProgramCacheKey = () => `personne${c ? s ?? "b" : ""}`; });
  }
  get eveil(): number { return this.k.value; } set eveil(k: number) { this.k.value = this.but = k; }
  poser(x: number, z: number, cap: number, y = 0): this { this.a.objet.position.set(x, y, z); this.cap = this.a.objet.rotation.y = cap; this.marche = null; return this; }
  geste(n: string): this { this.a.faire(n, 0); this.a.bouger(.05 + Math.abs(Math.sin(this.a.objet.position.x * 9 + this.a.objet.position.z * 5)) * .5); return this; }
  /** Il retrouve un visage, et se tourne vers l'élève. */
  eveiller(vers: THREE.Vector3 | null, vite = .6): void { this.but = 1; this.vite = vite; this.regard = vers; this.fige = false; }
  aller(vers: THREE.Vector3, d: number, fin?: () => void): void { this.fige = false; this.marche = { de: this.a.objet.position.clone(), vers, t: 0, d, fin }; this.a.faire("walk", .2, .9); }
  image(dt: number): void {
    const o = this.a.objet; o.visible = this.visible; if (!this.visible) return; this.k.value += borne(this.but - this.k.value, -dt * this.vite, dt * this.vite); const m = this.marche; let vers: number | null = null;
    if (m) { m.t = Math.min(1, m.t + dt / m.d); o.position.lerpVectors(m.de, m.vers, m.t); vers = Math.atan2(m.vers.x - m.de.x, m.vers.z - m.de.z); if (m.t >= 1) { this.marche = null; this.a.faire("idle", .25); m.fin?.(); } } else if (this.regard) vers = Math.atan2(this.regard.x - o.position.x, this.regard.z - o.position.z);
    if (vers !== null) { let e = vers - o.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); o.rotation.y += e * Math.min(1, dt * 2.6); } if (!this.fige) this.a.bouger(dt);
  }
}

/** Le Silence : une haute forme grise, sans bouche et sans regard. Il s'installe quand personne ne réagit. */
export class Silence {
  readonly objet = new THREE.Group(); private a: Avatar; private u = { t: { value: 0 }, k: { value: 0 } }; but = 0; private brume: THREE.Sprite[] = []; calme = false; vite = .7; private base = 1;
  constructor(a: Avatar) {
    this.a = a; a.objet.scale.set(.95, 1.95, .9); this.objet.add(a.objet); const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, fog: false });
    m.onBeforeCompile = (h) => { h.uniforms.t = this.u.t; h.uniforms.k = this.u.k; h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vN,vV,vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nmat3 nm=mat3(modelViewMatrix);\n#ifdef USE_SKINNING\nmat4 sb=bindMatrixInverse*(getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w)*bindMatrix;nm=nm*mat3(sb);\n#endif\nvN=normalize(nm*normal);").replace("#include <project_vertex>", "#include <project_vertex>\nvV=normalize(-mvPosition.xyz);vP=(modelMatrix*vec4(transformed,1.)).xyz;");
      h.fragmentShader = h.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vN,vV,vP;uniform float t,k;${BRUIT}`).replace("#include <color_fragment>", "#include <color_fragment>\nfloat e=bq(vP*vec3(3.4,2.2,3.4)+vec3(0.,-t*.5,t*.13)),b=abs(dot(normalize(vN),normalize(vV))),s=k*1.5-e*.75-smoothstep(.5,-.1,vP.y)*.4;diffuseColor=vec4(mix(vec3(.4,.42,.45),vec3(.045,.048,.055),smoothstep(0.,.5,b))+e*.035,smoothstep(0.,.45,s)*smoothstep(.0,.32,b+.12));"); };
    a.objet.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) { x.material = m; x.castShadow = x.receiveShadow = false; x.renderOrder = 4; } }); for (const b of ["arm-left", "arm-right"]) a.os(b).scale.set(1.35, .6, .6); a.faire("idle", 0, .25); a.bouger(.4);
    for (let i = 0; i < 9; i++) { const s = lueur(0x8f979d, 1.6 + i % 3 * .5, 0); s.material.blending = THREE.NormalBlending; s.renderOrder = 4; this.brume.push(s); this.objet.add(s); } this.objet.visible = false;
  }
  get k(): number { return this.u.k.value; } set k(x: number) { this.u.k.value = this.but = x; }
  get p(): THREE.Vector3 { return this.objet.position; }
  /** Il apparaît lentement, sans bruit. */
  venir(x: number, z: number, taille = 1, k = 1, aussitot = false): void { this.objet.position.set(x, 0, z); this.base = taille; this.objet.scale.setScalar(taille); this.but = k; if (aussitot) this.u.k.value = k; else if (!this.objet.visible) this.u.k.value = 0; this.objet.visible = true; this.vite = .7; }
  partir(vite = .7): void { this.but = 0; this.vite = vite; }
  image(dt: number, vers: THREE.Vector3): void {
    if (!this.objet.visible) return; const q = this.calme ? dt * .3 : dt; this.u.t.value += q; this.u.k.value += borne(this.but - this.u.k.value, -dt * this.vite, dt * this.vite); const k = this.u.k.value, t = this.u.t.value; if (k <= .005 && this.but <= 0) { this.objet.visible = false; return; }
    this.a.bouger(q); this.objet.rotation.y = Math.atan2(vers.x - this.p.x, vers.z - this.p.z); this.objet.scale.setScalar(this.base * (1 + Math.sin(t * .5) * .012)); this.brume.forEach((s, i) => { const a = i * 2.4 + t * (.1 + i % 3 * .05); s.position.set(Math.cos(a) * (.35 + i * .07), .25 + (i % 4) * .22, Math.sin(a) * (.35 + i * .07)); s.material.opacity = k * .15; });
  }
}

/* ── Les images du téléphone ── */
const rendre = (r: THREE.WebGLRenderer, C: Couleurs, s: THREE.Scene, c: THREE.PerspectiveCamera, l: number, h: number): HTMLCanvasElement => { const e = r.toneMappingExposure; r.toneMappingExposure = 1; r.setPixelRatio(1); r.setSize(l, h, false); c.aspect = l / h; c.updateProjectionMatrix(); c.updateMatrixWorld(); C.viser(c, l, h, 1.08); r.clear(); r.render(s, c); r.toneMappingExposure = e; const t = document.createElement("canvas"); t.width = l; t.height = h; t.getContext("2d")!.drawImage(r.domElement, 0, 0); return t; };
const studio = (): THREE.Scene => { const s = new THREE.Scene(); s.add(new THREE.HemisphereLight(0xffffff, 0x8a7a68, 2.1)); const f = new THREE.DirectionalLight(0xfff1dc, 2.3); f.position.set(-3, 6, 11); s.add(f); return s; };
/** La photo de classe : 28 élèves. Prise deux fois, avec et sans Noé : à chaque geste, il redevient plus net. */
export class PhotoClasse {
  private avec!: HTMLCanvasElement; private sans!: HTMLCanvasElement; image = "";
  async prendre(r: THREE.WebGLRenderer, C: Couleurs, M: Modeles): Promise<void> {
    const noms = [...AVATARS, "female-e"], rangs = [9, 10, 9], place = 13, gens = await Promise.all(Array.from({ length: 28 }, (_, i) => M.avatar(i === place ? "male-d" : noms[(i * 5 + (i >> 3)) % noms.length]!))), s = studio(), c = new THREE.PerspectiveCamera(20, 1.5, 1, 60); let g = 11; const h = () => (g = (g * 16807) % 2147483647) / 2147483647, jet: THREE.Material[] = [];
    const mur = new THREE.MeshStandardMaterial({ map: texture("mur"), color: 0xbfe0d6, roughness: 1 }), bois = new THREE.MeshStandardMaterial({ map: texture("bois"), color: 0xd8a56a }); jet.push(mur, bois); const f = new THREE.Mesh(new THREE.PlaneGeometry(18, 10), mur); f.position.set(0, 2.6, -3.2); s.add(f); let i = 0; let noe!: Personne;
    rangs.forEach((m, q) => { const y = (2 - q) * .82, z = (q - 2) * 1.05, b = new THREE.Mesh(new THREE.BoxGeometry(9.4, .16, .8), bois); b.position.set(0, y - .09, z); s.add(b); for (let j = 0; j < m; j++, i++) { const p = new Personne(gens[i]!, i === place ? NOE : {}); p.eveil = 1; p.poser(9 * ((j + .5) / m - .5), z, (h() - .5) * .3, y); p.a.objet.scale.set(h() > .5 ? .86 : .8, .84 + h() * .05, .85); p.geste("idle"); s.add(p.a.objet); if (i === place) noe = p; } });
    c.position.set(0, 2, 16.4); c.lookAt(0, 1.45, 0); this.avec = rendre(r, C, s, c, 960, 540); noe.a.objet.visible = false; this.sans = rendre(r, C, s, c, 960, 540); for (const m of jet) m.dispose();
  }
  /** k : à quel point Noé est là ; sat : la couleur de la photo. */
  developper(k: number, sat: number): HTMLCanvasElement {
    const t = document.createElement("canvas"); t.width = 960; t.height = 600; const c = t.getContext("2d", { willReadFrequently: true })!; c.fillStyle = "#f2ecdc"; c.fillRect(0, 0, 960, 600); c.drawImage(this.sans, 0, 0, 960, 540, 16, 16, 928, 522); c.globalAlpha = k; c.drawImage(this.avec, 0, 0, 960, 540, 16, 16, 928, 522); c.globalAlpha = 1;
    if (sat < 1) { const d = c.getImageData(16, 16, 928, 522), p = d.data; for (let i = 0; i < p.length; i += 4) { const l = p[i]! * .3 + p[i + 1]! * .59 + p[i + 2]! * .11; for (let j = 0; j < 3; j++) p[i + j] = l + (p[i + j]! - l) * sat; } c.putImageData(d, 16, 16); } c.fillStyle = "#2b2a26"; c.textAlign = "center"; c.font = `34px ${MAIN}`; c.fillText("Notre classe : 28 élèves", 480, 580); this.image = t.toDataURL("image/jpeg", .86); return t;
  }
}
/** Un visage pour le téléphone. eveil 0 : une silhouette grise, l'inconnu. */
export async function portrait(r: THREE.WebGLRenderer, C: Couleurs, M: Modeles, nom: string, tenue: Tenue, eveil: number, fond: number): Promise<string> {
  const s = studio(), p = new Personne(await M.avatar(nom), tenue), c = new THREE.PerspectiveCamera(22, 1, .1, 20); p.eveil = eveil; p.poser(0, 0, .18).geste("idle"); s.background = new THREE.Color(fond); s.add(p.a.objet); p.a.objet.updateMatrixWorld(true); const t = p.a.os("head").getWorldPosition(new THREE.Vector3()); c.position.set(t.x, t.y + .16, 1.75); c.lookAt(t.x, t.y + .1, 0); return rendre(r, C, s, c, 160, 160).toDataURL("image/jpeg", .85);
}
/** La BD de Noé : trois cases au crayon, avec les vrais personnages. */
export async function dessinerBD(r: THREE.WebGLRenderer, C: Couleurs, M: Modeles, moi: string): Promise<string> {
  const s = studio(), c = new THREE.PerspectiveCamera(26, 1, .1, 40), a = new Personne(await M.avatar(moi)), b = new Personne(await M.avatar("male-d"), NOE), ciel = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ color: 0xbfe6f5 })), sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd8c79a })); ciel.position.z = -9; s.add(ciel, sol, a.a.objet, b.a.objet);
  for (const [p, k] of [[a, 0x2f7fd0], [b, 0xd23b2f]] as const) { p.eveil = 1; const g = new THREE.PlaneGeometry(.95, 1.05, 6, 6), q = g.getAttribute("position"); for (let i = 0; i < q.count; i++) { const h = .5 - q.getY(i) / 1.05; q.setX(i, q.getX(i) * (.62 + h * .75)); q.setZ(i, -h * h * .75 + Math.sin(q.getX(i) * 9) * .05 * h); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: k, side: THREE.DoubleSide })); m.position.set(0, .88, -.26); p.a.objet.add(m); }
  const prise = (g: string, t: number, l: number, h: number, vue: [number, number, number], vers: [number, number, number], ca: number, cb: number) => { for (const [p, x, cap] of [[a, -.55, ca], [b, .55, cb]] as const) { p.poser(x, 0, cap); p.a.faire(g, 0); p.a.bouger(t); } c.position.set(...vue); c.lookAt(...vers); return rendre(r, C, s, c, l, h); };
  const v1 = prise("sprint", .12, 900, 380, [2.6, 1, 4.6], [0, .9, 0], .7, .7), v2 = prise("emote-yes", .3, 440, 360, [0, 1.4, 4.4], [0, 1.05, 0], .5, -.5), v3 = prise("walk", .1, 440, 360, [.6, 1.7, -5.4], [0, .8, 0], .1, -.1), t = document.createElement("canvas"); t.width = 960; t.height = 900; const k = t.getContext("2d", { willReadFrequently: true })!; k.drawImage(images.get("page")!, 0, 0, 960, 900);
  const encre = (i: HTMLCanvasElement, x: number, y: number) => { const q = i.getContext("2d")!, { width: l, height: h } = i, d = q.getImageData(0, 0, l, h), p = d.data, g = new Float32Array(l * h); for (let n = 0; n < g.length; n++) g[n] = p[n * 4]! * .3 + p[n * 4 + 1]! * .59 + p[n * 4 + 2]! * .11; for (let Y = 1; Y < h - 1; Y++) for (let X = 1; X < l - 1; X++) { const n = Y * l + X, e = Math.abs(g[n + 1]! - g[n - 1]!) + Math.abs(g[n + l]! - g[n - l]!), trait = borne((e - 16) / 46, 0, 1), hach = g[n]! < 118 && (X + Y) % 7 < 2 ? .82 : 1; for (let j = 0; j < 3; j++) p[n * 4 + j] = (Math.round(p[n * 4 + j]! / 44) * 44 * .72 + 80) * hach * (1 - trait) + 32 * trait; } q.putImageData(d, 0, 0); k.drawImage(i, x, y); k.strokeStyle = "#1d1b18"; k.lineWidth = 7; k.lineJoin = "round"; k.beginPath(); k.moveTo(x - 2, y + 3); k.lineTo(x + l + 3, y - 2); k.lineTo(x + l - 2, y + h + 3); k.lineTo(x + 3, y + h - 2); k.closePath(); k.stroke(); };
  encre(v1, 30, 110); encre(v2, 30, 512); encre(v3, 490, 512); k.fillStyle = "#1d1b18"; k.textAlign = "center"; k.font = `62px ${MAIN}`; k.fillText("Les deux de la cour", 480, 78); const bulle = (x: number, y: number, l: number, m: string) => { k.fillStyle = "#fffdf4"; k.strokeStyle = "#1d1b18"; k.lineWidth = 4; k.beginPath(); k.roundRect(x, y, l, 52, 24); k.fill(); k.stroke(); k.fillStyle = "#1d1b18"; k.font = `30px ${MAIN}`; k.fillText(m, x + l / 2, y + 36); }; bulle(54, 128, 270, "Prêt ? On fonce !"); bulle(150, 526, 200, "Même équipe ?"); bulle(690, 806, 220, "À suivre…"); return t.toDataURL("image/jpeg", .84);
}
/** Le plateau de Noé. */
export function plateau(): THREE.Group {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(.46, .018, .33), new THREE.MeshStandardMaterial({ color: 0x3f7fb5, roughness: .5 })); m.position.y = .009; m.castShadow = m.receiveShadow = true; g.add(m); for (const [x, z, l, p] of [[0, .16, .46, .014], [0, -.16, .46, .014], [.224, 0, .014, .33], [-.224, 0, .014, .33]] as const) { const b = new THREE.Mesh(new THREE.BoxGeometry(l, .02, p), m.material); b.position.set(x, .024, z); g.add(b); }
  g.add(objet("assiette", -.06, .018, .03), objet("verre", .16, .018, -.09), objet("pomme", .15, .018, .07), objet("pain", -.08, .018, -.115, .8), objet("fourchette", -.195, .02, .04, .9, Math.PI / 2)); return g;
}


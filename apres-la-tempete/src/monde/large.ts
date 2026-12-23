import * as THREE from "three";
import { PONT } from "../plan.ts";
import type { Ciel } from "./ciel.ts";
import { hauteurMer } from "./mer.ts";
import { maille, souder, tige, v3 } from "./outils.ts";
import type { Matieres } from "./matieres.ts";

/** Une nappe de brume au pied du phare : d'en haut, on ne voit pas la prise. */
export class Brume {
  readonly groupe = new THREE.Group(); force = 0;
  private mat: THREE.ShaderMaterial;
  constructor(bruit: THREE.Texture) {
    this.groupe.visible = false; const geo = new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2);
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uBruit: { value: bruit }, uT: { value: 0 }, uF: { value: 0 }, uC: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4( position, 1. ); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `varying vec3 vP; uniform sampler2D uBruit; uniform float uT, uF; uniform vec3 uC;
        void main(){ vec2 q = vP.xz * .021 + vP.y * .13 + uT * vec2( .006, -.003 ); float n = texture2D( uBruit, q ).r * .65 + texture2D( uBruit, q * 2.9 + uT * .004 ).b * .35, d = length( vP.xz - vec2( 0., 1. ) );
          float a = smoothstep( .3, .75, n + .55 * smoothstep( 17., 2., d ) ) * smoothstep( 34., 9., d ) * smoothstep( .3, 3., abs( cameraPosition.y - vP.y ) ) * .62 * uF;
          gl_FragColor = vec4( uC * ( .72 + .4 * n ), a );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    for (let i = 0; i < 6; i++) { const o = new THREE.Mesh(geo, this.mat); o.position.set(0, PONT + 1.7 + i * .95, 0); o.renderOrder = 4 + i * .01; this.groupe.add(o); }
  }
  animer(t: number, cam: THREE.Vector3, ciel: Ciel): void { this.groupe.visible = this.force > .01; if (!this.groupe.visible) return; const u = this.mat.uniforms; u.uT!.value = t; u.uF!.value = this.force; u.uC!.value.copy(ciel.horizon).multiplyScalar(.95); const bas = cam.y > PONT + 4; this.groupe.children.forEach((o, i) => { o.renderOrder = 4 + (bas ? i : 6 - i) * .01; }); }
}

/** Le chalutier attendu : coque bleue, passerelle blanche, feux de route. */
export class Chalutier {
  readonly groupe = new THREE.Group(); place = { x: 0, z: 0, cap: 0 };
  private feux: THREE.Sprite[] = [];
  constructor(m: Matieres) {
    const G = this.groupe; G.visible = false; const coque = m.uni(0x1c4f78, { rugosite: .4, taches: .6, double: true }), rouge = m.uni(0x7a1d17, { rugosite: .6, taches: .6, double: true }), blanc = m.uni(0xe6e2d6, { rugosite: .45, taches: .45 }), pont = m.matiere("bois", { couleur: 0xb9a98a, taches: .5 }), noir = m.uni(0x15181a, { rugosite: .5 }), orange = m.uni(0xcf5418, { rugosite: .5 });
    // Coque : des couples de l'étrave (−z) au tableau arrière (+z)
    const coupes = Array.from({ length: 15 }, (_, i) => { const u = i / 14, z = -5.4 + u * 10.6, l = 1.75 * Math.min(1, Math.sin(Math.min(1, u * 1.55 + .015) * Math.PI / 2) ** .75) * (1 - .12 * u * u), haut = 1.25 + 1.05 * (1 - u) ** 2.2; return { z, l, haut, fond: -.75 + .5 * (1 - u) ** 5 }; });
    const bande = (f: (c: (typeof coupes)[number], s: number) => [number, number, number][], mat: THREE.Material) => { const p: number[] = [], u: number[] = []; for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const a = f(coupes[i]!, s), b = f(coupes[i + 1]!, s); for (let k = 0; k < a.length - 1; k++) for (const q of [a[k]!, b[k]!, b[k + 1]!, a[k]!, b[k + 1]!, a[k + 1]!]) { p.push(...q); u.push(q[2] / 2, (q[1] + q[0]) / 2); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); G.add(maille(g, mat)); };
    bande((c, s) => [[0, c.fond, c.z], [s * c.l * .62, c.fond + .22, c.z], [s * c.l * .86, .12, c.z]], rouge); bande((c, s) => [[s * c.l * .86, .12, c.z], [s * c.l * .97, c.haut * .6, c.z - (1.25 - c.z / 5) * .05], [s * c.l, c.haut, c.z]], coque); bande((c, s) => [[s * c.l * 1.02, c.haut, c.z], [s * c.l * .93, c.haut + .03, c.z]], blanc);
    const pl = new THREE.Shape(); coupes.forEach((c, i) => (i ? pl.lineTo(c.l * .97, c.z) : pl.moveTo(c.l * .97, c.z))); [...coupes].reverse().forEach((c) => pl.lineTo(-c.l * .97, c.z)); G.add(maille(new THREE.ShapeGeometry(pl).rotateX(Math.PI / 2).scale(1, 1, 1), m.uni(0x8c7f68, { double: true, taches: .6 }), 0, .82, 0));
    G.add(maille(new THREE.BoxGeometry(3.05, 1.05, .1), coque, 0, .68, 5.18));
    // Passerelle, vitres éclairées, mât, portique, casiers
    const vitre = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, .98, .5), fog: false });
    G.add(maille(new THREE.BoxGeometry(2, 1.15, 2.5), blanc, 0, 1.4, -1), maille(new THREE.BoxGeometry(1.7, 1.15, 1.6), blanc, 0, 2.5, -1.2), maille(new THREE.BoxGeometry(2.05, .1, 2.05), orange, 0, 3.12, -1.2)); for (const x of [-.55, 0, .55]) G.add(maille(new THREE.PlaneGeometry(.44, .48).rotateY(Math.PI), vitre, x, 2.68, -2.01, false)); for (const s of [-1, 1]) for (const z of [-1.6, -.95]) G.add(maille(new THREE.PlaneGeometry(.5, .46).rotateY(s * Math.PI / 2), vitre, s * .86, 2.68, z, false));
    G.add(tige(v3(0, 3.1, -1), v3(0, 5.7, -.8), .05, noir), tige(v3(-.8, 4.5, -.9), v3(.8, 4.5, -.9), .025, noir), tige(v3(-1.3, .8, 4.1), v3(-1, 3.6, 3.8), .055, orange), tige(v3(1.3, .8, 4.1), v3(1, 3.6, 3.8), .055, orange), tige(v3(-1, 3.6, 3.8), v3(1, 3.6, 3.8), .055, orange), tige(v3(0, 5.5, -.8), v3(0, 3.6, 3.8), .012, noir), tige(v3(0, 5.5, -.8), v3(0, 2.2, -5.2), .012, noir));
    for (let i = 0; i < 5; i++) G.add(maille(new THREE.BoxGeometry(.7, .42, .5), i % 2 ? noir : pont, -.7 + (i % 3) * .72, 1.03 + Math.floor(i / 3) * .43, 2.3 + (i % 2) * .1)); G.add(maille(new THREE.CylinderGeometry(.32, .32, 1.1, 18).rotateZ(Math.PI / 2), orange, 0, 1.2, 3.2));
    souder(G);
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fff"); g.addColorStop(.12, "rgba(255,255,255,.9)"); g.addColorStop(.3, "rgba(255,255,255,.2)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const carte = new THREE.CanvasTexture(c);
    for (const [couleur, px, py, pz, t] of [[0xffefc8, 0, 5.75, -.8, 2.6], [0xff3420, -1.05, 3.2, -1.9, 1.5], [0x38ff86, 1.05, 3.2, -1.9, 1.5], [0xffe0a0, 0, 3.7, 3.8, 1.8]] as const) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: carte, color: couleur, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(px, py, pz); s.scale.setScalar(t); s.renderOrder = 6; G.add(s); this.feux.push(s); }
    const lampe = new THREE.PointLight(0xffd9a0, 26, 16, 1.7); lampe.position.set(0, 4.3, 1.8); G.add(lampe);
  }
  /** Avance de k = 0 (au large) à k = 1 (dans l'abri, le long de la jetée). */
  avancer(k: number): void {
    const P = [v3(104, 0, -84), v3(66, 0, -36), v3(44, 0, -8), v3(29, 0, 9), v3(20.5, 0, 24), v3(19, 0, 33)], c = new THREE.CatmullRomCurve3(P), p = c.getPointAt(Math.min(1, k)), t = c.getTangentAt(Math.min(1, k)); this.place = { x: p.x, z: p.z, cap: Math.atan2(-t.x, -t.z) };
  }
  animer(t: number): void { const g = this.groupe; if (!g.visible) return; const { x, z, cap } = this.place, h = hauteurMer(x, z, t), s = Math.sin(cap), c = Math.cos(cap), d = (a: number, b: number) => hauteurMer(x + c * a - s * b, z - s * a - c * b, t); g.position.set(x, h * .8, z); g.rotation.set((d(0, 4) - d(0, -4)) / 11, cap, (d(1.6, 0) - d(-1.6, 0)) / 4.5, "YXZ"); this.feux.forEach((f, i) => { f.material.opacity = .85 + .15 * Math.sin(t * 7 + i * 2); }); }
}

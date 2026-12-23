import * as THREE from "three";
import { LABO, Z, boite } from "../plan.ts";
import type { Boite } from "../plan.ts";
import type { Figure } from "../maths.ts";
import type { Modeles } from "./modeles.ts";
import { BLANC, base, contour, decalageInverse, sommet, sommets } from "./ombres.ts";
import type { Sommets } from "./ombres.ts";
import { Chantier, borne, doux, peindre, v } from "./outils.ts";

const LARGE = LABO.demi * 2, HAUTE = LABO.bas + LABO.haut, PORTE2 = { demi: 1.6, haut: 3.1 } as const;

/**
 * L'appareil photo géant. A : le petit trou, à la hauteur « axe ». B et C : le pied et le sommet du squelette, posé sur
 * un chariot à la même hauteur que le trou. M et N : leurs images sur la vitre du fond, à l'envers.
 * L'image est une vraie image : la scène vue depuis le trou, puis retournée.
 */
export class Labo {
  readonly groupe = new THREE.Group(); readonly appareil = new THREE.Group();
  readonly squelette = new THREE.Group(); private forme: THREE.Object3D; private tete: THREE.Object3D; private s!: Sommets;
  private chariot: THREE.Group; private avant: THREE.Group; private soufflet: THREE.Group; private flanc: THREE.Group;
  private trou = new THREE.PerspectiveCamera(); private photo: THREE.WebGLRenderTarget; private masque: THREE.WebGLRenderTarget; private vitreM: THREE.ShaderMaterial; private contourM: THREE.ShaderMaterial; private contour: THREE.Mesh;
  private battants: THREE.Object3D[] = []; private ouverture = 0; ouvrir = false; private voyant: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly boites: { chariot: Boite; appareil: Boite; porte: Boite }; f!: Figure; ab = 2;
  /** Tant que l'appareil ne prend pas de photo, la vitre reste sombre. */
  force = 0;
  /** Oscar tourne la tête vers l'élève… mais seulement quand on ne le regarde pas. */
  curieux = false; tourne = false; aBouge = false;

  constructor(M: Modeles, solides: Boite[]) {
    this.boites = { chariot: boite(0, 0, 0, 1, 2, .8), appareil: boite(0, 0, 0, 2.6, 1.9, 1), porte: boite(0, 0, Z.salle - .2, PORTE2.demi * 2, PORTE2.haut, .4) };
    solides.push(this.boites.chariot, this.boites.appareil, this.boites.porte);

    /* Oscar et son chariot */
    this.forme = M.squelette; this.squelette.add(this.forme); this.tete = this.forme.getObjectByName("head")!;
    this.forme.getObjectByName("arm-left")!.rotation.z = .75; this.forme.getObjectByName("arm-right")!.rotation.z = .85; // un bras levé, un bras baissé : on voit que l'image est retournée
    { const c = new Chantier([]), h = LABO.axe; c.bloc(0, h - .1, 0, .96, .1, .74, "bois", { r: .03 }); c.bloc(0, .2, 0, .82, h - .3, .6, "turquoise", { r: .04 }); for (const y of [.36, .72]) c.bloc(0, y, 0, .86, .07, .64, "blanc", { r: .02 }); for (const x of [-.34, .34]) for (const z of [-.24, .24]) c.geo(peindre(new THREE.CylinderGeometry(.11, .11, .09, 16).rotateZ(Math.PI / 2).translate(x, .11, z), "fonce")); this.chariot = c.finir(); }

    /* L'appareil : un cadre devant, percé d'un trou, un soufflet, et une vitre derrière */
    const H = LABO.axe + LABO.haut + .16, bas = LABO.axe - LABO.bas - .1;
    { const c = new Chantier([]); c.bloc(0, .1, 0, 2.56, H - .02, .12, "bois", { r: .03 }); c.bloc(0, .28, .05, 2.2, H - .4, .06, "orange", { r: .03 }); c.geo(peindre(new THREE.TorusGeometry(.17, .05, 10, 28).translate(0, LABO.axe, .1), "jaune")); c.geo(peindre(new THREE.CylinderGeometry(.16, .16, .03, 24).rotateX(Math.PI / 2).translate(0, LABO.axe, .08), "fonce")); c.geo(peindre(new THREE.CircleGeometry(.028, 16).translate(0, LABO.axe, .099), "noir"), "plat"); for (const x of [-1.1, 1.1]) c.bloc(x, 0, 0, .16, .14, .5, "fonce", { r: .03 }); this.avant = c.finir(); }
    const plis = (cote: boolean) => { const c = new Chantier([]), n = 11; for (let i = 0; i < n; i++) { const g = i % 2 ? .07 : 0, z = (i + .5) / n, k = i % 2 ? "violet" : "fonce", l = LARGE + .14 + g * 2; if (cote) c.bloc(-l / 2, bas - g, z, .05, H - bas - .1 + g * 2, 1 / n, k, { r: 0 }); else { c.bloc(l / 2, bas - g, z, .05, H - bas - .1 + g * 2, 1 / n, k, { r: 0 }); c.bloc(0, H - .1 + g, z, l, .05, 1 / n, k, { r: 0 }); c.bloc(0, bas - g, z, l, .05, 1 / n, k, { r: 0 }); } } return c.finir(); };
    this.soufflet = plis(false); this.flanc = plis(true);
    const arriere = new Chantier([]), y0 = LABO.axe - LABO.bas, y1 = LABO.axe + LABO.haut; for (const s of [-1, 1]) arriere.bloc(s * (LABO.demi + .1), .1, 0, .2, H, .16, "bois", { r: .03 }); arriere.bloc(0, y0 - .14, 0, LARGE + .2, .14, .16, "bois", { r: .03 }); arriere.bloc(0, y1, 0, LARGE + .2, .16, .16, "bois", { r: .03 }); for (const x of [-1.1, 1.1]) arriere.bloc(x, 0, 0, .16, .14, .6, "fonce", { r: .03 }); const ar = arriere.finir(); ar.position.z = LABO.vitre;

    /* La vitre : l'image vue depuis le trou, retournée de haut en bas et de gauche à droite */
    this.photo = new THREE.WebGLRenderTarget(768, 488, { type: THREE.HalfFloatType, samples: 4 }); this.masque = new THREE.WebGLRenderTarget(1024, 652);
    const g = new THREE.PlaneGeometry(LARGE, HAUTE).rotateY(Math.PI).translate(0, LABO.axe + (LABO.haut - LABO.bas) / 2, 0), p = g.getAttribute("position"), uv = g.getAttribute("uv");
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + LABO.demi) / LARGE, (LABO.axe - p.getY(i) + LABO.haut) / HAUTE);
    this.vitreM = new THREE.ShaderMaterial({ uniforms: { t: { value: this.photo.texture }, k: { value: 0 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D t;uniform float k;varying vec2 u;void main(){vec2 d=u-.5;float b=1.-1.1*dot(d,d);vec3 i=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)i+=texture2D(t,u+vec2(float(x),float(y))*.0016).rgb/9.;gl_FragColor=vec4(mix(vec3(.05,.045,.085),i*2.2*b+vec3(.012,.01,.02),k),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" });
    const vitre = new THREE.Mesh(g, this.vitreM); vitre.position.z = LABO.vitre;
    this.contourM = contour(this.masque.texture, LARGE / HAUTE, 1.15); this.contour = new THREE.Mesh(g, this.contourM); this.contour.position.z = LABO.vitre - .006;
    this.appareil.add(this.avant, this.soufflet, this.flanc, ar, vitre, this.contour);

    /* La porte de sortie du labo et son voyant */
    for (const s of [-1, 1]) { const c = new Chantier([]), l = PORTE2.demi; c.bloc(0, 0, 0, l - .02, PORTE2.haut, .2, "gris", { r: .03 }); for (const y of [.35, 1.65]) c.bloc(0, y, .06, l - .4, 1, .14, "fonce", { r: .04 }); c.bloc(-s * (l / 2 - .16), 1.3, .12, .08, .5, .1, "jaune", { r: .02 }); const b = c.finir(); b.position.set(s * l / 2, 0, Z.salle - .15); b.userData.s = s; this.groupe.add(b); this.battants.push(b); }
    this.voyant = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 14), new THREE.MeshBasicMaterial({ color: 0xff3b2f, toneMapped: false })); this.voyant.position.set(0, PORTE2.haut + .3, Z.salle + .06); this.groupe.add(this.voyant);
    this.groupe.add(this.appareil, this.squelette, this.chariot);
  }

  get zTrou(): number { return LABO.vitre + this.f.AM; }
  installer(f: Figure, rendu: THREE.WebGLRenderer): void {
    this.f = f; this.ouvrir = false; this.ouverture = 0; this.boites.porte.y0 = 0; this.force = 0; this.regarderDevant();
    const o = this.forme; this.squelette.position.set(0, 0, 0); this.squelette.rotation.set(0, 0, 0); o.rotation.y = Math.PI; o.position.y = 0; o.scale.setScalar(1); let s = sommets(o); o.scale.setScalar(f.BC / (sommet(s) - base(s))); s = sommets(o); o.position.y = -base(s); this.s = sommets(o); // agrandi pour mesurer exactement BC, posé sur ses pieds
    const z = this.zTrou; this.avant.position.z = z; for (const g of [this.soufflet, this.flanc]) { g.position.z = LABO.vitre + .06; g.scale.z = f.AM - .1; } Object.assign(this.boites.appareil, boite(0, 0, LABO.vitre + f.AM / 2, 2.6, 1.9, f.AM + .5));
    const c = this.trou, n = .05, q = n / f.AM; c.position.set(0, LABO.axe, z); c.rotation.y = Math.PI; c.updateMatrixWorld(true); c.projectionMatrix.makePerspective(-LABO.demi * q, LABO.demi * q, LABO.bas * q, -LABO.haut * q, n, 30); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    // La silhouette attendue : l'image d'Oscar quand il est bien placé
    this.placer(f.AB); this.silhouette(0x00b4ff); const sc = new THREE.Scene(), k = this.squelette.clone(true); k.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.material = BLANC; }); sc.add(k);
    const tm = rendu.toneMapping; rendu.toneMapping = THREE.NoToneMapping; rendu.setRenderTarget(this.masque); rendu.setClearColor(0, 1); rendu.clear(); rendu.render(sc, c); rendu.setRenderTarget(null); rendu.toneMapping = tm;
  }
  /** Roule Oscar à la distance AB du trou. */
  placer(ab: number): void { this.ab = ab; const z = this.zTrou + ab; this.squelette.position.set(0, LABO.axe, z - decalageInverse(this.s, this.f.BC, ab, 1, 0)); this.chariot.position.set(0, 0, z); this.chariot.children.forEach((c) => c.updateMatrixWorld()); Object.assign(this.boites.chariot, boite(0, 0, z, .96, LABO.axe + 1, .74)); }
  silhouette(c: number, k = 1): void { this.contourM.uniforms.c!.value.setHex(c); this.contourM.uniforms.k!.value = k; }
  /** Hauteur réelle de l'image, sommet par sommet : sert à vérifier que l'image dit la même chose que le calcul. */
  mesurerImage(): number { const r = this.tete.rotation.y; this.tete.rotation.y = 0; const s = sommets(this.squelette); this.tete.rotation.y = r; let m = 0; for (let i = 0; i < s.length; i += 2) m = Math.max(m, (s[i]! - LABO.axe) * this.f.AM / (s[i + 1]! - this.zTrou)); return m; }
  /** Vu de côté, on ouvre le flanc de l'appareil pour voir passer la lumière. */
  coupe(oui: boolean): void { this.flanc.visible = !oui; }
  regarderDevant(): void { this.curieux = false; this.tete.rotation.y = 0; this.tourne = false; }
  porteOuverte(): void { this.ouvrir = true; this.ouverture = .999; }

  image(dt: number, camera: THREE.PerspectiveCamera, p: THREE.Vector3, rendu: THREE.WebGLRenderer, scene: THREE.Scene, cacher: THREE.Object3D[], t: number): void {
    if (this.curieux) { // hors du champ de la caméra : la tête tourne. On ne voit jamais le mouvement.
      const q = this.squelette.position.clone().setY(LABO.axe + this.f.BC * .8).project(camera), vu = q.z < 1 && Math.abs(q.x) < 1.25 && Math.abs(q.y) < 1.3; let a = Math.atan2(p.x - this.squelette.position.x, p.z - this.squelette.position.z) - Math.PI; a = Math.atan2(Math.sin(a), Math.cos(a));
      if (!vu) { this.tete.rotation.y = borne(a, -2.5, 2.5); this.tourne = Math.abs(a) > .7; } else if (this.tourne && !this.aBouge && Math.hypot(p.x, p.z - this.squelette.position.z) < 5) this.aBouge = true;
    }
    if (this.ouvrir && this.ouverture < 1) { this.ouverture = Math.min(1, this.ouverture + dt / 2.2); if (this.ouverture > .5) this.boites.porte.y0 = 99; } const o = doux(this.ouverture); for (const b of this.battants) { b.position.x = b.userData.s * (PORTE2.demi / 2 + o * PORTE2.demi * .96); b.position.z = Z.salle - .15 - Math.min(1, o * 12) * .32; } this.voyant.material.color.setHex(this.ouvrir ? 0x35ff8a : 0xff3b2f);
    this.contourM.uniforms.h!.value = t; this.vitreM.uniforms.k!.value = this.force; if (this.force <= .01) return;
    // La photo : la scène vue du trou, sans l'appareil ni les traits de mesure. Les ombres sont déjà calculées.
    const avant = cacher.map((x) => x.visible); for (const x of cacher) x.visible = false; this.appareil.visible = false; const ombres = rendu.shadowMap.autoUpdate, tm = rendu.toneMapping; rendu.shadowMap.autoUpdate = false; rendu.toneMapping = THREE.NoToneMapping;
    rendu.setRenderTarget(this.photo); rendu.render(scene, this.trou); rendu.setRenderTarget(null); rendu.shadowMap.autoUpdate = ombres; rendu.toneMapping = tm; this.appareil.visible = true; cacher.forEach((x, i) => (x.visible = avant[i]!));
  }
  /** Le trajet de la lumière : tout droit à travers le trou, donc le haut arrive en bas. */
  get points(): Record<"A" | "B" | "C" | "M" | "N", THREE.Vector3> { const y = LABO.axe, z = this.zTrou, i = this.f.AM * this.f.BC / this.ab; return { A: v(0, y, z), B: v(0, y, z + this.ab), C: v(0, y + this.f.BC, z + this.ab), M: v(0, y, LABO.vitre), N: v(0, y - i, LABO.vitre) }; }
}

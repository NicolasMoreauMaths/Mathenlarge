import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { Ciel } from "./ciel.ts";
import type { Heure } from "./ciel.ts";
import { Mer } from "./mer.ts";
import { construirePhare } from "./phare.ts";
import type { Phare } from "./phare.ts";
import { construireLieu, ecume } from "./lieu.ts";
import type { Lieu } from "./lieu.ts";
import { Cable, construireMateriel } from "./materiel.ts";
import type { Materiel } from "./materiel.ts";
import { Matieres } from "./matieres.ts";
import { construireTour } from "./tour.ts";
import type { Tour } from "./tour.ts";
import { Technicien } from "./personnages.ts";
import { Brume, Chalutier } from "./large.ts";

export type Qualite = "legere" | "moyenne" | "haute";
const REGLAGES = { legere: { detail: .6, ombres: 0, finesse: 2, ratio: 1, post: false }, moyenne: { detail: .8, ombres: 1024, finesse: 4, ratio: 1.5, post: false }, haute: { detail: 1, ombres: 2048, finesse: 8, ratio: 2, post: true } } as const;

const finition = { uniforms: { tDiffuse: { value: null }, uT: { value: 0 } }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uT;
    void main(){ vec2 q = vUv - .5; float r = dot( q, q ); vec3 c = vec3( texture2D( tDiffuse, vUv + q * r * .006 ).r, texture2D( tDiffuse, vUv ).g, texture2D( tDiffuse, vUv - q * r * .006 ).b );
      c *= 1. - r * .5; float g = fract( sin( dot( gl_FragCoord.xy + fract( uT ) * 91., vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - .5; gl_FragColor = vec4( c + g * .012, 1. ); }` };

export class Monde {
  readonly rendu: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(62, 1, .06, 9000);
  readonly matieres: Matieres;
  readonly ciel: Ciel; readonly mer: Mer; readonly lieu: Lieu; readonly materiel: Materiel; readonly cable: Cable; readonly technicien: Technicien;
  phare: Phare; tour: Tour; readonly nappe: Brume; readonly bateau: Chalutier;
  lumiere = 0; // éclat du phare, de 0 à 1
  courant = 0; // ampoules de l'escalier
  temps = 0;
  private composeur: EffectComposer | null = null;
  private film: ShaderPass | null = null;
  private reglage: (typeof REGLAGES)[Qualite];
  private ratio: number;
  private images = 0;
  private mesure = { n: 0, t: 0 };

  constructor(toile: HTMLCanvasElement, qualite: Qualite, dossier: string, hPoulie: number) {
    const r = this.reglage = REGLAGES[qualite]; this.ratio = Math.min(devicePixelRatio || 1, r.ratio);
    this.rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: !r.post, powerPreference: "high-performance" });
    this.rendu.toneMapping = THREE.ACESFilmicToneMapping; this.rendu.toneMappingExposure = .57;
    this.rendu.shadowMap.enabled = r.ombres > 0; this.rendu.shadowMap.type = THREE.PCFShadowMap; this.rendu.shadowMap.autoUpdate = false; this.rendu.shadowMap.needsUpdate = true;
    this.matieres = new Matieres(dossier, Math.min(r.finesse, this.rendu.capabilities.getMaxAnisotropy()));
    this.ciel = new Ciel(this.rendu, this.scene, this.matieres.bruit, r.ombres);
    this.lieu = construireLieu(this.matieres, r.detail); this.phare = construirePhare(this.matieres, hPoulie); this.tour = construireTour(this.matieres, hPoulie);
    this.nappe = new Brume(this.matieres.bruit); this.bateau = new Chalutier(this.matieres);
    this.materiel = construireMateriel(this.matieres); this.cable = new Cable(this.matieres); this.technicien = new Technicien(this.matieres, dossier);
    this.mer = new Mer(this.ciel, this.matieres.bruit, this.lieu.rivage, r.detail);
    this.scene.add(this.lieu.groupe, this.phare.groupe, this.materiel.groupe, this.cable.groupe, this.mer.maille, this.tour.groupe, this.nappe.groupe, this.bateau.groupe, this.technicien.groupe, this.camera); this.camera.add(this.technicien.main);
    this.mer.maille.material.uniforms.uPhare!.value = this.phare.faisceau;
    if (r.post) {
      const cible = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
      this.composeur = new EffectComposer(this.rendu, cible); this.composeur.addPass(new RenderPass(this.scene, this.camera));
      this.composeur.addPass(new UnrealBloomPass(new THREE.Vector2(4, 4), .16, .7, 1.6)); this.composeur.addPass(new OutputPass()); this.composeur.addPass(this.film = new ShaderPass(finition));
    }
    this.heure("soir"); this.taille(); addEventListener("resize", () => this.taille());
  }
  /** Nouvelle partie : la tour change de hauteur. */
  rebatir(hPoulie: number): void {
    for (const g of [this.phare.groupe, this.tour.groupe]) { this.scene.remove(g); g.traverse((o) => { (o as THREE.Mesh).geometry?.dispose(); }); }
    this.phare = construirePhare(this.matieres, hPoulie); this.tour = construireTour(this.matieres, hPoulie); this.scene.add(this.phare.groupe, this.tour.groupe); this.mer.maille.material.uniforms.uPhare!.value = this.phare.faisceau;
  }
  heure(h: Heure): void {
    this.ciel.regler(h); this.mer.accorder(this.ciel); this.rendu.toneMappingExposure = h === "soir" ? .57 : 1.15;
    ecume.value.setRGB(.95, .88, .8).multiplyScalar(h === "soir" ? 1 : .08);
  }
  taille(): void {
    const l = innerWidth, h = innerHeight; this.rendu.setPixelRatio(this.ratio); this.rendu.setSize(l, h, false); this.composeur?.setPixelRatio(this.ratio); this.composeur?.setSize(l, h);
    this.camera.aspect = l / h; this.camera.updateProjectionMatrix();
  }
  /** Décale l'image (en fraction d'écran) pour laisser la place d'un panneau ; sans valeur, tout revient au centre. */
  decaler(x = 0, y = 0): void { const l = innerWidth, h = innerHeight; if (x || y) this.camera.setViewOffset(l, h, x * l, y * h, l, h); else this.camera.clearViewOffset(); }
  /** La finesse d'image s'ajuste à l'appareil : on vise la fluidité d'abord. */
  adapter(dt: number): void {
    const m = this.mesure; if (dt > .25) return; m.n++; m.t += dt; if (m.t < 1.5) return;
    const i = m.t / m.n, max = Math.min(devicePixelRatio || 1, this.reglage.ratio); m.n = m.t = 0;
    const r = i > .028 ? Math.max(.55, this.ratio * .85) : i < .0175 ? Math.min(max, this.ratio * 1.08) : this.ratio;
    if (Math.abs(r - this.ratio) > .02) { this.ratio = r; this.taille(); }
  }
  rendre(dt: number): void {
    this.temps += dt; const t = this.temps, c = this.camera.position;
    if (this.rendu.shadowMap.enabled && ++this.images % 3 === 0) this.rendu.shadowMap.needsUpdate = true;
    this.ciel.suivre(c, t); this.mer.animer(t, c); this.lieu.animer(t, dt); this.phare.allumer(t, this.lumiere); this.nappe.animer(t, c, this.ciel); this.bateau.animer(t); this.technicien.animer(t, dt, c);
    if (this.tour.groupe.visible) this.tour.eclairer(this.camera, this.ciel.heure === "nuit", this.courant);
    if (this.composeur) { this.film!.uniforms.uT!.value = t; this.composeur.render(dt); } else this.rendu.render(this.scene, this.camera);
  }
}

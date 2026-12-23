import * as THREE from "three";
import { textureBruit } from "./outils.ts";

export type Nom = "granit_mur" | "granit_sol" | "rocher" | "lichen" | "gravier" | "herbe" | "bois" | "rouille" | "crepi" | "ardoise";
export interface Aspect { couleur?: THREE.ColorRepresentation; rugosite?: number; metal?: number; relief?: number; taches?: number; flaques?: number; maree?: boolean; lichen?: number; double?: boolean }

/** Charge les photos et fabrique les matières ; toutes partagent les mêmes salissures (taches, flaques, laisse de mer). */
export class Matieres {
  readonly bruit = textureBruit();
  readonly temps = { value: 0 };
  readonly gestion = new THREE.LoadingManager();
  private charge = new THREE.TextureLoader(this.gestion);
  private images = new Map<string, THREE.Texture>();
  private dossier: string;
  private finesse: number;
  constructor(dossier: string, finesse: number) { this.dossier = dossier; this.finesse = finesse; }

  image(nom: string, couleur = true): THREE.Texture {
    let t = this.images.get(nom);
    if (!t) {
      t = this.charge.load((globalThis as { __IMG?: Record<string, string> }).__IMG?.[nom] ?? `${this.dossier}${nom}.webp`);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.finesse; if (couleur) t.colorSpace = THREE.SRGBColorSpace;
      this.images.set(nom, t);
    }
    return t;
  }

  matiere(nom: Nom, a: Aspect = {}): THREE.MeshStandardMaterial {
    const m = new THREE.MeshStandardMaterial({ map: this.image(nom), normalMap: this.image(nom + "_n", false), roughness: a.rugosite ?? .92, metalness: a.metal ?? 0, color: a.couleur ?? 0xffffff, side: a.double ? THREE.DoubleSide : THREE.FrontSide });
    m.normalScale.setScalar(a.relief ?? 1);
    return this.salir(m, a);
  }
  uni(couleur: THREE.ColorRepresentation, a: Aspect = {}): THREE.MeshStandardMaterial {
    return this.salir(new THREE.MeshStandardMaterial({ color: couleur, roughness: a.rugosite ?? .6, metalness: a.metal ?? 0, side: a.double ? THREE.DoubleSide : THREE.FrontSide }), a);
  }

  /** Ajoute au matériau : taches larges, humidité et flaques sur le plat, algues sous la ligne de marée. */
  salir(m: THREE.MeshStandardMaterial, a: Aspect): THREE.MeshStandardMaterial {
    const taches = a.taches ?? .3, flaques = a.flaques ?? 0, maree = a.maree ?? false, lichen = a.lichen ?? 0;
    if (lichen) this.image("lichen");
    m.onBeforeCompile = (s) => {
      s.uniforms.uBruit = { value: this.bruit };
      if (lichen) s.uniforms.uLichen = { value: this.image("lichen") };
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLieu; varying vec3 vHaut;")
        .replace("#include <project_vertex>", `#include <project_vertex>
          vec4 lieu = vec4( transformed, 1. ); vec3 haut = objectNormal;
          #ifdef USE_INSTANCING
            lieu = instanceMatrix * lieu; haut = mat3( instanceMatrix ) * haut;
          #endif
          vLieu = ( modelMatrix * lieu ).xyz; vHaut = normalize( mat3( modelMatrix ) * haut );`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
          varying vec3 vLieu; varying vec3 vHaut; uniform sampler2D uBruit; ${lichen ? "uniform sampler2D uLichen;" : ""}
          float flaque = 0., mouille = 0.;`)
        .replace("#include <map_fragment>", `#include <map_fragment>
          {
            vec2 q = abs( vHaut.y ) > .6 ? vLieu.xz : vec2( vLieu.x + vLieu.z, vLieu.y );
            vec4 b1 = texture2D( uBruit, q * .037 ), b2 = texture2D( uBruit, q * .21 + .3 );
            float tache = b1.r * .6 + b2.b * .4;
            diffuseColor.rgb *= mix( 1., .55 + tache * .95, ${taches.toFixed(2)} );
            ${lichen ? `float li = smoothstep( .52, .68, b1.g * .55 + b2.r * .45 ) * smoothstep( 1.6, 3.4, vLieu.y + b2.r ) * ${lichen.toFixed(2)};
            diffuseColor.rgb = mix( diffuseColor.rgb, texture2D( uLichen, q * .55 ).rgb * .85, li );` : ""}
            ${flaques ? `flaque = smoothstep( ${(.72 - flaques * .3).toFixed(2)}, ${(.8 - flaques * .3).toFixed(2)}, b1.g * .72 + b2.g * .28 ) * smoothstep( .9, .97, vHaut.y );
            mouille = max( mouille, smoothstep( ${(.5 - flaques * .3).toFixed(2)}, ${(.74 - flaques * .3).toFixed(2)}, b1.g * .72 + b2.g * .28 ) * .75 );` : ""}
            ${maree ? `float algue = smoothstep( 2.1, .7, vLieu.y + ( b2.b - .5 ) * 1.4 );
            diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( .34, .37, .25 ), algue );
            mouille = max( mouille, smoothstep( 2.6, 1.2, vLieu.y + ( b2.r - .5 ) * 1.2 ) );` : ""}
            diffuseColor.rgb *= 1. - .42 * mouille - .1 * flaque;
          }`)
        .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          roughnessFactor = mix( mix( roughnessFactor, .42, mouille ), .04, flaque );`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
          normal = normalize( mix( normal, nonPerturbedNormal, flaque * .96 ) );`);
    };
    m.customProgramCacheKey = () => ["sali", taches, flaques, maree, lichen].join();
    return m;
  }
}

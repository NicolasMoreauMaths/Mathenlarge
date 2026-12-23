import * as THREE from "three";
import { LUNE, SOLEIL } from "./ciel.ts";
import type { Ciel } from "./ciel.ts";

// Houle : direction (x, z), longueur d'onde, hauteur
const HOULE: [number, number, number, number][] = [[.86, .5, 31, .34], [.97, -.2, 17.5, .17], [.55, .83, 11, .105], [.99, .1, 6.7, .06], [.3, .95, 4.3, .036]];
const g = (x: number) => x.toFixed(5);
const VAGUES = HOULE.map(([x, z, l, h]) => { const n = Math.hypot(x, z), k = 2 * Math.PI / l; return { x: x / n, z: z / n, k, w: Math.sqrt(9.81 * k), h }; });
/** Hauteur de l'eau en un point (pour l'écume et les objets qui flottent). */
export const hauteurMer = (x: number, z: number, t: number) => VAGUES.reduce((s, v) => s + v.h * Math.sin(v.k * (v.x * x + v.z * z) - v.w * t), 0);

export const ZONE = { x0: -70, z0: -50, l: 140, p: 170 }; // région couverte par la carte des distances au rivage

export class Mer {
  readonly maille: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  constructor(ciel: Ciel, bruit: THREE.Texture, rivage: THREE.Texture, detail: number) {
    const anneaux = Math.round(130 * detail), rayons = Math.round(176 * detail), pos: number[] = [0, 0, 0], idx: number[] = [];
    for (let i = 0; i < anneaux; i++) {
      const r = .8 * (Math.exp((i + 1) / anneaux * 8.6) - 1) * (3600 / (.8 * (Math.exp(8.6) - 1)));
      for (let j = 0; j < rayons; j++) { const a = (j + (i % 2) * .5) / rayons * Math.PI * 2; pos.push(Math.cos(a) * (r + i * .12), 0, Math.sin(a) * (r + i * .12)); }
    }
    for (let j = 0; j < rayons; j++) idx.push(0, 1 + (j + 1) % rayons, 1 + j);
    for (let i = 0; i < anneaux - 1; i++) for (let j = 0; j < rayons; j++) {
      const a = 1 + i * rayons + j, b = 1 + i * rayons + (j + 1) % rayons, c = a + rayons, d = b + rayons;
      if (i % 2) idx.push(a, b, d, a, d, c); else idx.push(a, b, c, b, d, c);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const glsl = `uniform float uT; uniform vec3 uCam;
      ${"void vagues( vec2 p, float loin, out float h, out vec2 pente, out vec2 glisse ){ h = 0.; pente = vec2( 0. ); glisse = vec2( 0. ); float a, c, s;"}
      ${VAGUES.map((v) => `a = ${g(v.k)} * dot( vec2( ${g(v.x)}, ${g(v.z)} ), p ) - ${g(v.w)} * uT; s = sin( a ); c = cos( a );
        h += ${g(v.h)} * s; pente += vec2( ${g(v.x)}, ${g(v.z)} ) * ${g(v.k * v.h)} * c; glisse += vec2( ${g(v.x)}, ${g(v.z)} ) * ${g(v.h * .8)} * c;`).join("\n")}
      h *= loin; glisse *= loin; }`;
    this.maille = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: {
        uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBruit: { value: bruit }, uRivage: { value: rivage }, uCiel: { value: ciel.cube.texture },
        uAstre: { value: new THREE.Vector3() }, uLumiere: { value: new THREE.Color() }, uFond: { value: new THREE.Color() }, uVif: { value: new THREE.Color() }, uEcume: { value: new THREE.Color() },
        uPhare: { value: new THREE.Vector4(0, 0, 0, 0) },
      },
      vertexShader: `varying vec3 vP; varying vec2 vQ; varying float vH; ${glsl}
        void main(){
          vec4 w = modelMatrix * vec4( position, 1. ); vQ = w.xz; float d = length( w.xz - uCam.xz ), h; vec2 p, q;
          vagues( vQ, smoothstep( 900., 60., d ), h, p, q ); w.y += h; w.xz += q; vP = w.xyz; vH = h; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vP; varying vec2 vQ; varying float vH; uniform sampler2D uBruit, uRivage; uniform samplerCube uCiel;
        uniform vec3 uAstre, uLumiere, uFond, uVif, uEcume; uniform vec4 uPhare; ${glsl}
        float rides( vec2 p ){ return texture2D( uBruit, p ).b * .6 + texture2D( uBruit, p * 2.7 + .4 ).a * .4; }
        void main(){
          vec3 V = uCam - vP; float d = length( V ); V /= d;
          float h; vec2 pente, gl; vagues( vQ, 1., h, pente, gl ); pente *= smoothstep( 1400., 40., d );
          // Rides : la pente d'un bruit qui glisse dans le vent, à deux échelles
          float e = .0075 + d * .00002; vec2 a = vQ * .034 + uT * vec2( -.021, -.012 ), b = vQ.yx * .09 + uT * vec2( .013, -.034 );
          vec2 r = vec2( rides( a + vec2( e, 0. ) ) - rides( a - vec2( e, 0. ) ), rides( a + vec2( 0., e ) ) - rides( a - vec2( 0., e ) ) ) / e * .0135;
          vec2 r2 = vec2( rides( b + vec2( 0., e ) ) - rides( b - vec2( 0., e ) ), rides( b + vec2( e, 0. ) ) - rides( b - vec2( e, 0. ) ) ) / e * .0125;
          float fin = 1. / ( 1. + d * .012 );
          pente += ( r + r2 * fin ) * mix( .5, 1., fin );
          vec3 N = normalize( vec3( -pente.x, 1., -pente.y ) );
          float ndv = max( dot( N, V ), .02 ), F = .02 + .98 * pow( 1. - ndv, 5. ) * mix( .92, .5, smoothstep( 20., 500., d ) );
          vec3 R = reflect( -V, N ); R.y = abs( R.y ) + .015;
          vec3 ciel = textureLod( uCiel, vec3( -R.x, R.yz ), 1.5 + 2. * smoothstep( 20., 500., d ) ).rgb;
          float dos = pow( max( dot( V, normalize( vec3( -uAstre.x, .05, -uAstre.z ) ) ), 0. ), 3. );
          vec3 eau = uFond + uVif * ( smoothstep( -.35, .75, vH ) * .55 + dos * max( vH + .25, 0. ) * 1.1 + .12 );
          vec2 uv = ( vQ - vec2( ${g(ZONE.x0)}, ${g(ZONE.z0)} ) ) / vec2( ${g(ZONE.l)}, ${g(ZONE.p)} );
          vec2 bord = smoothstep( vec2( 0. ), vec2( .06 ), uv ) * smoothstep( vec2( 0. ), vec2( .06 ), 1. - uv );
          float rive = mix( 20., texture2D( uRivage, uv ).r * 20., bord.x * bord.y );
          eau += uVif * .55 * smoothstep( 5., 0., rive );
          vec3 c = mix( eau, ciel, F );
          vec3 H = normalize( V + uAstre ); float grain = mix( 620., 110., smoothstep( 5., 260., d ) );
          c += uLumiere * pow( max( dot( N, H ), 0. ), grain ) * grain * .012 * ( .1 + F );
          // Écume : crêtes, et ressac au contact des pierres
          float m1 = texture2D( uBruit, vQ * .11 + uT * vec2( .012, .006 ) ).b, m2 = texture2D( uBruit, vQ * .43 - uT * .021 ).a, trame = m1 * .6 + m2 * .4;
          float crete = smoothstep( .36, .78, vH + ( m1 - .5 ) * .5 ) * smoothstep( .5, .68, trame ) * .55;
          float onde = sin( rive * 1.9 + uT * 1.05 + m1 * 5. ) * .5 + .5;
          float ressac = smoothstep( 3.6, .1, rive + ( m1 - .5 ) * 2.6 - vH * 1.4 ) * ( .45 + .55 * onde );
          float mousse = clamp( max( crete, smoothstep( 1. - ressac * .92, 1.12 - ressac * .55, trame + .14 ) * ressac * 1.25 ), 0., 1. );
          c = mix( c, uEcume * ( .72 + .28 * m2 ), mousse * .9 );
          // Faisceau du phare qui balaie l'eau
          vec2 f = vP.xz - vec2( 0., -5.2 ); float df = length( f ); c += vec3( 1., .86, .6 ) * uPhare.w * pow( abs( dot( f / df, uPhare.xy ) ), 420. ) * ( .02 + mousse * .5 + F * .35 ) * exp( -df * .004 ) * 1.4;
          vec3 loin = textureLod( uCiel, vec3( V.x, .012, -V.z ), 3. ).rgb;
          c = mix( c, loin, 1. - exp( -pow( d * .00085, 1.5 ) ) );
          gl_FragColor = vec4( c, 1. );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.maille.frustumCulled = false; this.accorder(ciel);
  }
  accorder(ciel: Ciel): void {
    const u = this.maille.material.uniforms, soir = ciel.heure === "soir";
    u.uAstre!.value.copy(soir ? SOLEIL : LUNE); u.uLumiere!.value.set(soir ? 0xffb872 : 0x9fb6df).multiplyScalar(soir ? 9 : .9);
    u.uFond!.value.setRGB(.012, .034, .038).multiplyScalar(soir ? 1 : .12); u.uVif!.value.setRGB(.05, .135, .12).multiplyScalar(soir ? 1 : .09);
    u.uEcume!.value.setRGB(.92, .86, .8).multiplyScalar(soir ? .95 : .075);
  }
  animer(t: number, cam: THREE.Vector3): void {
    const u = this.maille.material.uniforms; u.uT!.value = t; u.uCam!.value.copy(cam); this.maille.position.set(cam.x, 0, cam.z);
  }
}

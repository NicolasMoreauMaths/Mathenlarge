import * as THREE from "three";
import { Sky } from "three/addons/objects/Sky.js";

export type Heure = "soir" | "nuit";
export const SOLEIL = new THREE.Vector3(.8, .168, .47).normalize();
export const LUNE = new THREE.Vector3(-.45, .5, -.62).normalize();

/** Le ciel, sa lumière et ses reflets. Le même cube sert aux pierres, aux flaques et à la mer. */
export class Ciel {
  readonly soleil = new THREE.DirectionalLight(0xffffff, 4);
  readonly cube: THREE.WebGLCubeRenderTarget;
  readonly horizon = new THREE.Color();
  readonly brume = new THREE.FogExp2(0xffffff, .0011);
  heure: Heure = "soir";
  private sky = new Sky();
  private nuit: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private scene: THREE.Scene;
  private rendu: THREE.WebGLRenderer;
  private boite = new THREE.Scene();
  private camera: THREE.CubeCamera;
  private env: THREE.WebGLRenderTarget | null = null;

  constructor(rendu: THREE.WebGLRenderer, scene: THREE.Scene, bruit: THREE.Texture, ombres: number) {
    this.rendu = rendu; this.scene = scene;
    this.cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.camera = new THREE.CubeCamera(.1, 10000, this.cube);
    this.sky.scale.setScalar(8000); this.sky.frustumCulled = false; this.sky.renderOrder = -10;
    const u = this.sky.material.uniforms as Record<string, THREE.IUniform>;
    u.sunPosition!.value.copy(SOLEIL); u.rayleigh!.value = 1.15; u.mieCoefficient!.value = .0045; u.mieDirectionalG!.value = .84;
    u.cloudCoverage!.value = .66; u.cloudDensity!.value = .8; u.cloudElevation!.value = .46; u.cloudScale!.value = .00023;
    this.nuit = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uBruit: { value: bruit }, uLune: { value: LUNE }, uT: { value: 0 } },
      vertexShader: "varying vec3 vD; void main(){ vD = normalize( position ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
      fragmentShader: `varying vec3 vD; uniform sampler2D uBruit; uniform vec3 uLune; uniform float uT;
        float h( vec3 p ){ p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
        void main(){
          vec3 d = normalize( vD ); float y = max( d.y, 0. );
          vec3 c = mix( vec3( .030, .050, .085 ), vec3( .004, .009, .022 ), pow( y, .45 ) );
          float o = max( dot( d, normalize( vec3( .8, 0., .5 ) ) ), 0. ); c += vec3( .11, .052, .030 ) * pow( o, 3. ) * exp( -y * 7. );
          vec3 g = floor( d * 210. ); float s = h( g ); vec3 f = fract( d * 210. ) - .5;
          float etoile = step( .9935, s ) * smoothstep( .32, .0, length( f ) ) * ( .3 + 1.6 * fract( s * 731. ) );
          vec2 q = d.xz / ( y + .16 ); float n = texture2D( uBruit, q * .06 + uT * .0006 ).r * .65 + texture2D( uBruit, q * .19 - uT * .0009 ).b * .35;
          float nuage = smoothstep( .5, .78, n ) * smoothstep( .01, .14, y );
          float l = max( dot( d, uLune ), 0. );
          c += etoile * ( 1. - nuage ) * smoothstep( .02, .2, y ) * vec3( .75, .85, 1. );
          c += vec3( .5, .62, .85 ) * ( pow( l, 900. ) * .35 + pow( l, 24. ) * .05 );
          c = mix( c, vec3( .020, .027, .042 ) + vec3( .16, .19, .25 ) * pow( l, 10. ), nuage * .85 );
          c = mix( c, vec3( 1.9, 1.95, 1.8 ), smoothstep( .99985, .9999, l ) * ( 1. - nuage * .7 ) );
          gl_FragColor = vec4( c, 1. );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }));
    this.nuit.renderOrder = -10; this.nuit.frustumCulled = false;
    const s = this.soleil, c = s.shadow.camera;
    s.castShadow = ombres > 0;
    if (ombres) { s.shadow.mapSize.set(ombres, ombres); c.left = c.bottom = -34; c.right = c.top = 34; c.near = 1; c.far = 190; s.shadow.bias = -.0004; s.shadow.normalBias = .035; s.shadow.radius = 2.2; }
    scene.add(s, s.target); scene.fog = this.brume;
    this.regler("soir");
  }

  regler(h: Heure): void {
    this.heure = h;
    const dome = h === "soir" ? this.sky : this.nuit, u = this.sky.material.uniforms as Record<string, THREE.IUniform>;
    this.scene.remove(this.sky, this.nuit); this.boite.clear();
    // Reflets : sans le disque du soleil, sinon il fait des points brillants
    u.showSunDisc!.value = 0; this.boite.add(dome);
    const ton = this.rendu.toneMapping; this.rendu.toneMapping = THREE.NoToneMapping;
    this.camera.update(this.rendu, this.boite);
    this.rendu.toneMapping = ton;
    const pmrem = new THREE.PMREMGenerator(this.rendu), avant = this.env;
    this.env = pmrem.fromCubemap(this.cube.texture); this.scene.environment = this.env.texture; pmrem.dispose(); avant?.dispose();
    u.showSunDisc!.value = 1; this.scene.add(dome);
    this.lireHorizon();
    if (h === "soir") { this.soleil.color.set(0xffb469); this.soleil.intensity = 7.5; this.scene.environmentIntensity = .5; this.brume.density = .0010; }
    else { this.soleil.color.set(0x9db8e6); this.soleil.intensity = .42; this.scene.environmentIntensity = 1.5; this.brume.density = .0014; }
  }
  /** La brume prend la couleur moyenne de l'horizon, côté large. */
  private lireHorizon(): void {
    const n = 256, px = new Uint16Array(n * 4), f = THREE.DataUtils.fromHalfFloat;
    let r = 0, g = 0, b = 0;
    for (const face of [0, 1, 4, 5]) {
      this.rendu.readRenderTargetPixels(this.cube, 0, Math.round(n * .5) + 6, n, 1, px, face);
      for (let i = 0; i < n; i++) { r += f(px[i * 4]!); g += f(px[i * 4 + 1]!); b += f(px[i * 4 + 2]!); }
    }
    this.horizon.setRGB(r / n / 4, g / n / 4, b / n / 4); this.brume.color.copy(this.horizon);
  }
  suivre(cam: THREE.Vector3, t: number): void {
    const d = this.heure === "soir" ? SOLEIL : LUNE, s = this.soleil, pasOmbre = 68 / (s.shadow.mapSize.x || 1024) * 8;
    const x = Math.round(cam.x / pasOmbre) * pasOmbre, z = Math.round(cam.z / pasOmbre) * pasOmbre;
    s.target.position.set(x, 6, z); s.position.copy(s.target.position).addScaledVector(d, 95);
    this.sky.position.copy(cam); this.nuit.position.copy(cam);
    (this.sky.material.uniforms.time as THREE.IUniform).value = t; this.nuit.material.uniforms.uT!.value = t;
  }
}

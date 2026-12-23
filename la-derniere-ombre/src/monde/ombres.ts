import * as THREE from "three";

/** Hauteur du point lumineux au-dessus du sol : presque rien, pour que A soit vraiment au sol. */
export const RAS = .02;
export const BLANC = new THREE.MeshBasicMaterial({ color: 0xffffff });
/** y et z de chaque sommet d'un objet posé en 0, la lumière du côté des z positifs. */
export type Sommets = Float32Array;

export function sommets(o: THREE.Object3D): Sommets {
  o.updateWorldMatrix(true, true); const t: number[] = [], p = new THREE.Vector3();
  o.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; const a = m.geometry.getAttribute("position"); for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); t.push(p.y, p.z); } });
  return new Float32Array(t);
}
export const sommet = (s: Sommets) => { let m = 0; for (let i = 0; i < s.length; i += 2) m = Math.max(m, s[i]!); return m; };
export const base = (s: Sommets) => { let m = Infinity; for (let i = 0; i < s.length; i += 2) m = Math.min(m, s[i]!); return m; };

/**
 * Un objet a une épaisseur : on le décale un peu pour que le haut de son ombre soit exactement celui d'un objet plat,
 * de hauteur h, à la distance d de la lumière. `ras` : hauteur de la lumière au-dessus du pied ; D : distance de l'écran.
 */
export function decalage(s: Sommets, h: number, d: number, D: number, ras = RAS): number {
  const but = h / d - ras / D; let a = -.6, b = .6;
  const pente = (e: number) => { let m = 0; for (let i = 0; i < s.length; i += 2) { const z = d + e - s[i + 1]!; if (z > .02) m = Math.max(m, (s[i]! - ras) / z); } return m; };
  for (let i = 0; i < 24; i++) { const e = (a + b) / 2; if (pente(e) > but) a = e; else b = e; } return (a + b) / 2;
}
/** La même chose quand la lumière est du côté des z négatifs. */
export function decalageInverse(s: Sommets, h: number, d: number, D: number, ras = RAS): number {
  const m = new Float32Array(s); for (let i = 1; i < m.length; i += 2) m[i] = -m[i]!; return -decalage(m, h, d, D, ras);
}

/** Le contour lumineux d'une silhouette à remplir. `forme` : une moitié de hauteur sur largeur du panneau. */
export function contour(texture: THREE.Texture, forme: number, epais = 1): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { t: { value: texture }, c: { value: new THREE.Color(0x00c8ff) }, k: { value: 1 }, h: { value: 0 }, a: { value: forme }, e: { value: epais } },
    vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform sampler2D t;uniform vec3 c;uniform float k,h,a,e;varying vec2 u;void main(){float m=texture2D(t,u).r,p=0.,b=0.;for(int i=0;i<16;i++){float g=6.2831853*float(i)/16.;vec2 d=e*vec2(cos(g),sin(g)*a);p=max(p,texture2D(t,u+d*.0085).r);b=max(b,texture2D(t,u+d*.022).r);}float o=p*(1.-m),g=b*(1.-m);gl_FragColor=vec4(c,k*(o*.95+g*.25+m*(.13+.05*sin(u.y*260.-h*3.))));}",
  });
}

// La salle : parquet et ses lignes, gradins, public, panier, ballon, lumières et caméra.
import * as T from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const CERCLE = V(0, 3.05, 1.575);
export class Salle {
  constructor(toile) {
    const r = this.r = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    this.s = new T.Scene(); this.s.background = new T.Color('#0d1220'); this.s.fog = new T.Fog('#0d1220', 48, 78); this.cam = new T.PerspectiveCamera(19, 1, 5, 140); this.cible = V(0, 1, 5); this.D = 40; this.joie = 0; this.joieV = 0; this.filet = { value: 0 }; this.h = { value: 0 }; this.mode = null; this.dens = Math.min(2, devicePixelRatio || 1); this.lent = 0;
  }
  async charger() {
    const L = new T.TextureLoader(), G = new GLTFLoader().register(p => { p.textureLoader = new T.TextureLoader(p.options.manager); return { name: 'images' }; }); const [bois, pub, pa, ba] = await Promise.all([L.loadAsync('images/parquet.webp'), L.loadAsync('images/public.webp'), G.loadAsync('modeles/panier.glb'), G.loadAsync('modeles/ballon.glb')]);
    this.sol(bois.image); this.gradins(pub); this.panier(pa.scene); this.leBallon(ba.scene); this.lumieres();
  }
  lumieres() {
    this.s.add(new T.HemisphereLight('#dfe8ff', '#8a5a3a', 1.15)); const d = new T.DirectionalLight('#fff3e0', 3); d.position.set(-7, 17, 11); d.target.position.set(0, 0, 4.5); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -11, right: 11, top: 11, bottom: -10, near: 3, far: 36 }); d.shadow.bias = -.0006; d.shadow.normalBias = .03; this.s.add(d, d.target); const c = new T.DirectionalLight('#8fb4ff', 1.1); c.position.set(9, 8, -9); this.s.add(c);
  }
  sol(img) {
    const K = 118, X = 9.6, Z0 = -3, Z1 = 12.4, c = document.createElement('canvas'); c.width = 2 * X * K; c.height = (Z1 - Z0) * K; const g = c.getContext('2d'), px = x => (x + X) * K, pz = z => (z - Z0) * K;
    const t = 3.1 * K; for (let x = 0; x < c.width; x += t) for (let y = 0; y < c.height; y += t) g.drawImage(img, x, y, t + 1, t + 1);
    g.globalCompositeOperation = 'soft-light'; g.fillStyle = '#ffd9a0'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
    // pourtour et raquette peints, le bois reste visible dessous
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#2b4a86'; g.beginPath(); g.rect(0, 0, c.width, c.height); g.rect(px(-7.5), pz(0), 15 * K, 11 * K); g.fill('evenodd'); g.fillStyle = '#ff8a4a'; g.fillRect(px(-2.45), pz(0), 4.9 * K, 5.8 * K); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#fff'; g.lineWidth = .06 * K; g.globalAlpha = .95; const arc = (x, z, r, a, b) => { g.beginPath(); g.arc(px(x), pz(z), r * K, a, b); g.stroke(); };
    g.strokeRect(px(-7.5), pz(0), 15 * K, 11 * K); g.strokeRect(px(-2.45), pz(0), 4.9 * K, 5.8 * K); arc(0, 5.8, 1.8, 0, Math.PI); arc(0, 1.575, 1.25, 0, Math.PI); arc(0, 11, 1.8, Math.PI, 2 * Math.PI);
    const a = Math.acos(6.6 / 6.75), z = 1.575 + 6.75 * Math.sin(a); arc(0, 1.575, 6.75, a, Math.PI - a); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(px(6.6 * s), pz(0)); g.lineTo(px(6.6 * s), pz(z)); g.stroke(); }
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(2 * X, Z1 - Z0), new T.MeshStandardMaterial({ map: tx, roughness: .42, metalness: .02 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0, (Z0 + Z1) / 2); m.receiveShadow = true; this.s.add(m); this.parquet = m;
    const f = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshStandardMaterial({ color: '#141b2e', roughness: .9 })); f.rotation.x = -Math.PI / 2; f.position.y = -.03; this.s.add(f);
  }
  gradins(tx) {
    tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const places = [], mg = new T.MeshStandardMaterial({ color: '#28324c', roughness: .85 }), ms = new T.MeshStandardMaterial({ color: '#d4552a', roughness: .7 }), rangs = 7;
    const bloc = (x, z, ry, long) => { const o = new T.Group(); o.position.set(x, 0, z); o.rotation.y = ry; for (let i = 0; i < rangs; i++) { const h = .55 + i * .5, m = new T.Mesh(new T.BoxGeometry(long, h, .95), mg); m.position.set(0, h / 2, -i * .95); m.receiveShadow = true; o.add(m); const b = new T.Mesh(new T.BoxGeometry(long, .12, .3), ms); b.position.set(0, h + .36, -i * .95 - .3); o.add(b); for (let u = -long / 2 + .5; u < long / 2 - .3; u += .68) { if (Math.random() < .12) continue; const p = V(u + (Math.random() - .5) * .16, h - .02, -i * .95 + .05); p.applyAxisAngle(V(0, 1, 0), ry).add(o.position); places.push(p); } } this.s.add(o); };
    bloc(0, -4.4, 0, 21); bloc(-11, 4.6, Math.PI / 2, 17); bloc(11, 4.6, -Math.PI / 2, 17);
    // panneaux lumineux au bord du terrain
    const c = document.createElement('canvas'); c.width = 2048; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#e2521f'; g.fillRect(0, 0, 2048, 96); g.font = '74px Anton'; g.fillStyle = '#fff6e8'; g.textBaseline = 'middle'; for (let i = 0; i < 4; i++) { g.fillText('MATHENLARGE', 40 + i * 512, 52); g.fillRect(470 + i * 512, 26, 8, 44); } const lt = new T.CanvasTexture(c); lt.colorSpace = T.SRGBColorSpace; lt.wrapS = T.RepeatWrapping; this.led = lt; const lm = new T.MeshBasicMaterial({ map: lt, toneMapped: false });
    for (const [x, z, ry, l] of [[-5.6, -3.15, 0, 7.6], [5.6, -3.15, 0, 7.6], [-9.7, 4.6, Math.PI / 2, 15], [9.7, 4.6, -Math.PI / 2, 15]]) { const q = new T.Mesh(new T.PlaneGeometry(l, .7), lm); q.geometry.attributes.uv.array.forEach((v, i, a) => { if (!(i % 2)) a[i] = v * l / 15; }); q.position.set(x, .38, z); q.rotation.y = ry; this.s.add(q); }
    const geo = new T.PlaneGeometry(.68, 2.72); geo.translate(0, 1.06, 0); const n = places.length, mat = new T.MeshLambertMaterial({ map: tx, alphaTest: .5, emissive: '#fff', emissiveMap: tx, emissiveIntensity: .12 }), im = new T.InstancedMesh(geo, mat, n), a = new Float32Array(n * 2), M = new T.Matrix4(); places.forEach((p, i) => { M.makeTranslation(p); im.setMatrixAt(i, M); let k = Math.random() * 15 | 0; if (k > 8) k++; a[i * 2] = k; a[i * 2 + 1] = Math.random(); }); geo.setAttribute('aQui', new T.InstancedBufferAttribute(a, 2)); this.uJoie = { value: 0 }; this.uCap = { value: 0 };
    mat.onBeforeCompile = s => { Object.assign(s.uniforms, { uH: this.h, uJoie: this.uJoie, uCap: this.uCap }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aQui;uniform float uH,uJoie,uCap;').replace('#include <uv_vertex>', `#include <uv_vertex>
      float bat=fract(uH*(1.6+aQui.y)+aQui.y*7.);float pose=uJoie>aQui.y*.9+.08?(bat<.5?2.:(uJoie>.6?2.:1.)):(uJoie>aQui.y*.5+.02&&bat<.5?1.:0.);
      vec2 cu=vec2((aQui.x+uv.x)/16.,(2.-pose+uv.y)/3.);vMapUv=cu;vEmissiveMapUv=cu;`).replace('#include <begin_vertex>', `vec3 transformed=position;transformed.xz=vec2(position.x*cos(uCap),-position.x*sin(uCap));transformed.y+=max(0.,uJoie-aQui.y*.6)*.22*abs(sin(uH*9.+aQui.y*20.));`); }; im.frustumCulled = false; this.s.add(im); this.public = im;
  }
  panier(o) {
    const K = .23; o.updateMatrixWorld(true); const grp = new T.Group(), L = []; o.traverse(m => { if (m.isMesh) L.push(m); });
    for (const m of L) { const g = m.geometry.clone().applyMatrix4(m.matrixWorld), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, -(x + .06) * K, y > 8 ? (y - 10.75) * K + 3.05 : (y - .1) / 7.9 * (3.05 - 2.75 * K), -(z + 11.15) * K + CERCLE.z); } g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox(); const a = m.material, n = a.name; let mat = new T.MeshStandardMaterial({ map: a.map, roughness: .55, side: T.DoubleSide }); if (n === 'Material.002') { mat.color.setRGB(3.6, 3.8, 4.2); } if (n === 'Material') { mat.map = null; mat.color.set('#ffffff'); mat.onBeforeCompile = s => { s.uniforms.uF = this.filet; s.uniforms.uH = this.h; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uF,uH;varying float vY;').replace('#include <begin_vertex>', `vec3 transformed=position;vY=position.y;float q=clamp((3.0-position.y)/.42,0.,1.);transformed.xz=mix(transformed.xz,vec2(0.,${CERCLE.z})+(transformed.xz-vec2(0.,${CERCLE.z}))*(1.+uF*.5*sin(uH*26.-q*5.)),q);transformed.y+=uF*q*.14*sin(uH*22.);`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=vY>3.0?vec3(.95,.25,.05):vec3(.92);'); }; } const q = new T.Mesh(g, mat); q.castShadow = true; grp.add(q); } this.s.add(grp);
  }
  leBallon(o) { const b = new T.Box3().setFromObject(o), g = new T.Group(); o.position.sub(b.getCenter(V())); g.add(o); g.scale.setScalar(.125 * 2 / b.getSize(V()).x); this.ballon = new T.Group(); this.ballon.add(g); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.material.roughness = .7; m.material.metalness = 0; } }); this.s.add(this.ballon); }
  anneau(coul) { const m = new T.Mesh(new T.RingGeometry(.42, .54, 40), new T.MeshBasicMaterial({ color: coul, transparent: true, opacity: .9, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = .015; m.renderOrder = 1; this.s.add(m); return m; }
  taille(w, h) { this.w = w; this.hh = h; this.r.setPixelRatio(this.dens); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  // cadrer : place la caméra pour que les points tiennent dans la partie libre de l'écran
  dir(az, el) { return V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); }
  cadrer(pts, marges, az, el) {
    const c = this.cam, d = this.dir(az, el), T0 = V(); pts.forEach(p => T0.add(p)); T0.divideScalar(pts.length); const droite = V(Math.cos(az), 0, -Math.sin(az)), haut = V().crossVectors(d, droite), f = Math.tan(c.fov * Math.PI / 360), x0 = -1 + 2 * marges.g / this.w, x1 = 1 - 2 * marges.d / this.w, y0 = -1 + 2 * marges.b / this.hh, y1 = 1 - 2 * marges.h / this.hh; let D = 30;
    for (let n = 0; n < 14; n++) { let a = 9, b = -9, e = 9, g = -9; for (const p of pts) { const q = p.clone().sub(T0), z = D - q.dot(d), x = q.dot(droite) / (z * f * c.aspect), y = q.dot(haut) / (z * f); a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); g = Math.max(g, y); } T0.addScaledVector(droite, ((a + b) / 2 - (x0 + x1) / 2) * D * f * c.aspect).addScaledVector(haut, ((e + g) / 2 - (y0 + y1) / 2) * D * f); D *= Math.max((b - a) / (x1 - x0), (g - e) / (y1 - y0)); } return { cible: T0, D, az, el };
  }
  viser(v, dt, vite = 3.2) { const k = dt < 0 ? 1 : 1 - Math.exp(-vite * dt); this.cible.lerp(v.cible, k); this.D += (v.D - this.D) * k; this.az = (this.az ?? v.az) + (v.az - (this.az ?? v.az)) * k; this.el = (this.el ?? v.el) + (v.el - (this.el ?? v.el)) * k; const c = this.cam; c.position.copy(this.cible).addScaledVector(this.dir(this.az, this.el), this.D); c.lookAt(this.cible); this.s.fog.near = this.D + 14; this.s.fog.far = this.D + 46; c.updateMatrixWorld(); if (this.uCap) this.uCap.value = this.az; }
  ecran(p, out = {}) { const q = this._q ??= V(); q.copy(p).project(this.cam); out.x = (q.x + 1) / 2 * this.w; out.y = (1 - q.y) / 2 * this.hh; return out; }
  auSol(x, y) { const r = this._r ??= new T.Raycaster(), o = V(); r.setFromCamera({ x: x / this.w * 2 - 1, y: 1 - y / this.hh * 2 }, this.cam); return r.ray.intersectPlane(new T.Plane(V(0, 1, 0), 0), o); }
  rendre(dt) {
    this.h.value += dt; this.joieV += (this.joie - this.joieV) * (1 - Math.exp(-5 * dt)); this.joie = Math.max(.06, this.joie - dt * .42); this.uJoie.value = this.joieV; this.filet.value *= Math.exp(-3.2 * dt); this.led.offset.x = (this.led.offset.x + dt * .012) % 1; this.r.render(this.s, this.cam);
    // allège l'image si l'appareil peine
    if (dt > 1 / 32) this.lent++; else this.lent = Math.max(0, this.lent - .5); if (this.lent > 50 && this.dens > .8) { this.lent = 0; this.dens = Math.max(.8, this.dens * .8); this.taille(this.w, this.hh); }
  }
}

import * as THREE from "three";
import { borne, doux, toile, v } from "./outils.ts";

/** Teinte de peau et de manche de chaque personnage, dans l'ordre d'AVATARS : la main est celle de l'élève choisi. */
const TEINTES = [[0xf3bd97, 0x34343c], [0xa9653f, 0x4fa67a], [0xf3bd97, 0xc9b06f], [0xd9966a, 0x479a75], [0x9a5836, 0x7b4db3], [0xf5c4a2, 0xb9bcc2], [0xc98556, 0x5276c0]] as const;
const LARGE = .0768, HAUT = .1465, ROND = .0085, TEL = { l: .085, h: .156 }, FOV = 34;
const ZECRAN = .0047; // juste devant la vitre du modèle
export interface Pose { matrice: string; l: number; h: number; repos: boolean }

/** La main de l'élève et son téléphone : une petite scène posée devant l'autre, pour ne jamais traverser les murs.
 *  Téléphone ouvert, l'écran est un trou dans l'image 3D : on voit à travers la vraie page du téléphone, placée derrière et déformée pour suivre le modèle. */
export class Main {
  readonly scene = new THREE.Scene(); readonly camera = new THREE.PerspectiveCamera(FOV, 1, .02, 4); private bras = new THREE.Group(); private ecran: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; private trou: THREE.Mesh; private voile: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; private lueur = new THREE.PointLight(0xa9d8ff, .05, .6, 1.6); private jour = new THREE.DirectionalLight(0xdfe8ff, .9); private pouce: THREE.Mesh | null = null; private peau: THREE.MeshStandardMaterial[] = []; private manche: THREE.MeshStandardMaterial[] = [];
  visible = true; ouvert = false; k = 0; calme = false; private tape = 0; private temps = 0; private pas = 0; private L = 1; private H = 1; private couche = false; private vibre = 0; private descend = 0;
  /** « tenu » : ce que la main tient à la place du téléphone. */
  constructor(modele: THREE.Object3D, env: THREE.Texture | null, tenu: THREE.Object3D | null = null) {
    this.scene.environment = env; this.scene.environmentIntensity = .16; this.scene.add(this.bras, this.lueur, this.jour, this.jour.target, new THREE.HemisphereLight(0x9fb4c8, 0x2a2018, .55)); this.jour.position.set(-.5, .6, .5);
    modele.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.frustumCulled = false; const a = m.material as THREE.MeshStandardMaterial; if (a.name === "peau") { this.peau.push(a); a.roughness = .62; } if (a.name === "manche") { this.manche.push(a); a.roughness = .9; } if (a.name === "tel") { a.roughness = .28; a.metalness = .35; if (tenu) m.visible = false; } if (m.morphTargetInfluences?.length) this.pouce = m; }); this.bras.add(modele); if (tenu) this.bras.add(tenu);
    const f = new THREE.Shape(), a = LARGE / 2, b = HAUT / 2, r = ROND; f.moveTo(-a + r, -b); f.lineTo(a - r, -b); f.quadraticCurveTo(a, -b, a, -b + r); f.lineTo(a, b - r); f.quadraticCurveTo(a, b, a - r, b); f.lineTo(-a + r, b); f.quadraticCurveTo(-a, b, -a, b - r); f.lineTo(-a, -b + r); f.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new THREE.ShapeGeometry(f, 6), p = g.getAttribute("position"), u = g.getAttribute("uv"); for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / LARGE + .5, p.getY(i) / HAUT + .5);
    this.ecran = new THREE.Mesh(g as THREE.BufferGeometry, new THREE.MeshBasicMaterial({ toneMapped: false })); this.trou = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0, opacity: 0, transparent: true, blending: THREE.NoBlending, toneMapped: false })); for (const m of [this.ecran, this.trou]) { m.position.z = ZECRAN; this.bras.add(m); } this.trou.visible = false; this.trou.renderOrder = 3;
    this.voile = new THREE.Mesh(new THREE.PlaneGeometry(9, 9) as THREE.BufferGeometry, new THREE.MeshBasicMaterial({ color: 0x010203, transparent: true, opacity: 0, depthWrite: false })); this.voile.position.z = -3; this.voile.renderOrder = -1; this.scene.add(this.voile);
  }
  habiller(i: number): void { const [p, m] = TEINTES[i] ?? TEINTES[0]; for (const a of this.peau) a.color.setHex(p).multiplyScalar(1.12); for (const a of this.manche) a.color.setHex(m); }
  /** Ce que montre l'écran pendant que l'on marche. */
  afficher(f: (c: CanvasRenderingContext2D, L: number, H: number) => void): void { const m = this.ecran.material; m.map?.dispose(); m.map = toile(328, 626, f); m.needsUpdate = true; }
  taille(L: number, H: number): void { this.L = L; this.H = H; this.couche = H < 500 && L > H; this.camera.aspect = L / H; this.camera.updateProjectionMatrix(); }
  taper(): void { this.tape = 1; }
  notifier(): void { this.vibre = this.calme ? 0 : .5; }
  /** Ce que l'élève vient de ramasser passe un instant devant ses yeux, puis file dans sa poche. */
  prendre(modele: THREE.Object3D, taille = .13): void { if (this.calme) return; this.butin?.g.removeFromParent(); const b = new THREE.Box3().setFromObject(modele), c = b.getCenter(v(0, 0, 0)), n = b.getSize(v(0, 0, 0)), g = new THREE.Group(), k = taille / Math.max(n.x, n.y, n.z); modele.position.sub(c); g.add(modele); g.scale.setScalar(k); this.scene.add(g); this.butin = { g, t: 0, k }; }
  private butin: { g: THREE.Group; t: number; k: number } | null = null;
  private porter(dt: number): void { const b = this.butin; if (!b) return; b.t += dt / 1.7; const e = doux(borne(b.t / .3, 0, 1)), f = doux(borne((b.t - .68) / .32, 0, 1)); b.g.position.set(.13 * f, -.1 + .1 * e - .24 * f, -.62 + .16 * e); b.g.rotation.set(.35, -.9 + b.t * 3.6, .25); b.g.scale.setScalar(b.k * (.3 + .7 * e) * (1 - .45 * f)); if (b.t >= 1) { b.g.removeFromParent(); this.butin = null; } }
  /** Les deux poses : dans le coin en marchant, bien en face quand on s'en sert. */
  private pose(k: number, p: THREE.Vector3, q: THREE.Quaternion): void {
    const th = Math.tan(FOV * Math.PI / 360), as = this.L / this.H, d0 = .5, bx = as * th * d0, by = th * d0, w = borne((as - .45) / 1.3, 0, 1), loin = v(bx - .062 - w * .035, -by + .028, -d0), pres = v(0, 0, 0), l = this.couche ? TEL.h : TEL.l, h = this.couche ? TEL.l : TEL.h; pres.z = -Math.max(h / (2 * th * .955), l / (2 * th * as * .955)) - ZECRAN;
    const e = doux(k), a = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.34, -.42, .1)), b = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, this.couche ? Math.PI / 2 : 0));
    p.lerpVectors(loin, pres, e); p.y += Math.sin(k * Math.PI) * .012; p.x -= Math.sin(k * Math.PI) * .012; q.slerpQuaternions(a, b, e); if (k > 0 && k < 1) q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(k * Math.PI) * .22, Math.sin(k * Math.PI) * -.3, 0)));
  }
  /** Avance l'animation. Renvoie comment placer la page du téléphone, ou rien s'il est rangé. */
  image(dt: number, marche: number, nuit: number): Pose | null {
    this.temps += dt; this.k = this.calme ? (this.ouvert ? 1 : 0) : borne(this.k + (this.ouvert ? dt / .62 : -dt / .42), 0, 1); const k = this.k, m = 1 - k, s = this.calme ? 0 : borne(marche / 2.7, 0, 1.5) * m; this.pas += dt * marche * 2.05; this.vibre = Math.max(0, this.vibre - dt); this.descend += ((this.visible || k > 0 ? 0 : 1) - this.descend) * Math.min(1, dt * 9); if (dt > 1) this.descend = this.visible ? 0 : 1;
    this.porter(dt); const b = this.bras; this.pose(k, b.position, b.quaternion); b.position.x += Math.sin(this.pas) * .0045 * s + (this.vibre > 0 ? Math.sin(this.temps * 190) * .0012 * m : 0); b.position.y += -Math.abs(Math.cos(this.pas)) * .005 * s + (this.calme ? 0 : Math.sin(this.temps * 1.3) * .0012 * m) - this.descend * .22; b.visible = this.descend < .97;
    if (this.tape > 0) this.tape = Math.max(0, this.tape - dt / .26); if (this.pouce) this.pouce.morphTargetInfluences![0] = this.calme ? 0 : Math.sin((1 - this.tape) * Math.PI) * (this.tape > 0 ? 1 : 0);
    const ouvert = k > .02; this.ecran.visible = !ouvert; this.trou.visible = ouvert; this.ecran.material.color.setScalar(.85); this.voile.material.opacity = .62 * doux(k); this.voile.visible = k > 0; this.lueur.position.copy(b.position).add(v(0, -.02, .1)); this.lueur.intensity = .035 + .05 * k; this.jour.intensity = (.55 + .5 * k) * (nuit < .1 && !ouvert ? .12 : 1); if (!ouvert) return null;
    b.updateMatrixWorld(true); const x = LARGE / 2, y = HAUT / 2, o = this.couche ? [[x, y], [x, -y], [-x, -y], [-x, y]] : [[-x, y], [x, y], [x, -y], [-x, -y]], c = o.map(([a, d]) => { const p = v(a!, d!, ZECRAN).applyMatrix4(b.matrixWorld).project(this.camera); return [(p.x + 1) / 2 * this.L, (1 - p.y) / 2 * this.H] as const; });
    const p0 = v(0, 0, 0), q0 = new THREE.Quaternion(); this.pose(1, p0, q0); const e = this.H / (2 * Math.tan(FOV * Math.PI / 360) * -(p0.z + ZECRAN)), l = Math.round((this.couche ? HAUT : LARGE) * e), h = Math.round((this.couche ? LARGE : HAUT) * e), repos = k >= 1; return { matrice: repos ? `translate(${Math.round((this.L - l) / 2)}px,${Math.round((this.H - h) / 2)}px)` : perspective(l, h, c), l, h, repos };
  }
}
/** La déformation CSS qui envoie un rectangle l × h sur quatre coins de l'écran. */
function perspective(l: number, h: number, q: readonly (readonly [number, number])[]): string {
  const [x0, y0] = q[0]!, [x1, y1] = q[1]!, [x2, y2] = q[2]!, [x3, y3] = q[3]!;
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1 || 1e-9, g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, e = y1 - y0 + g * y1, f = y3 - y0 + k * y3; return `matrix3d(${[a / l, e / l, 0, g / l, b / h, f / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((n) => +n!.toFixed(9)).join(",")})`;
}

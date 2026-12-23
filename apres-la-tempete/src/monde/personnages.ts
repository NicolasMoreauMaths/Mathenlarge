import * as THREE from "three";
import { PONT, TECHNICIEN } from "../plan.ts";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { maille, souder, v3 } from "./outils.ts";
import type { Matieres } from "./matieres.ts";

/* Le technicien, la main gantée du joueur et leurs talkies-walkies. Les surfaces viennent de images/technicien.bin,
   assemblé par atelier/personnage.py. Au repos, tous les os sont alignés sur les axes : une rotation se lit donc directement. */

type Cote = "G" | "D";
interface Piece { nom: string; n: number; i: number; min: number[]; taille: number[]; position: number; normal: number; uv: number; index: number; os?: number; poids?: number; position2?: number; normal2?: number; position3?: number; normal3?: number }
interface Entete { os: { nom: string; parent: number; p: number[] }[]; pieces: Piece[]; mains: Record<Cote, { doigts: number[]; paume: number[]; talkie: { o: number[]; haut: number[]; face: number[] } }> & { joueur: { haut: number[]; face: number[] } } }

const doux = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const vec = (a: number[]) => v3(a[0]!, a[1]!, a[2]!);
/** Rotation qui amène le repère (a, b) sur le repère (c, d) ; b et d n'ont pas besoin d'être exactement perpendiculaires. */
function tourner(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3): THREE.Quaternion {
  const base = (x: THREE.Vector3, y: THREE.Vector3) => { const X = x.clone().normalize(), Z = X.clone().cross(y).normalize(); return new THREE.Matrix4().makeBasis(X, Z.clone().cross(X), Z); };
  return new THREE.Quaternion().setFromRotationMatrix(base(c, d).multiply(base(a, b).transpose()));
}

/** Un talkie-walkie de chantier : 13 cm, antenne, grille, écran, bouton d'appel sous le pouce. L'origine est au milieu ; la face regarde +z.
    Ses dimensions sont aussi dans atelier/personnage.py, qui referme les doigts dessus. */
export function construireTalkie(m: Matieres): { groupe: THREE.Group; temoin: (parle: boolean) => void } {
  const G = new THREE.Group(), noir = m.uni(0x17191b, { rugosite: .55, taches: .15 }), jaune = m.uni(0xdca012, { rugosite: .5, taches: .3 }), gris = m.uni(0x3b4145, { rugosite: .5, taches: .1 }), F = (r: number, h: number, n = 14, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n), B = (x: number, y: number, z: number, r = .004) => new RoundedBoxGeometry(x, y, z, 2, r);
  G.add(maille(B(.056, .13, .034, .007), noir), maille(B(.05, .05, .006, .002), jaune, 0, -.034, .0155), maille(B(.0565, .012, .0345, .005), jaune, 0, .056, 0), maille(B(.044, .076, .006, .002), gris, 0, -.018, -.0155));
  for (let i = 0; i < 7; i++) G.add(maille(B(.034, .0022, .0014, .0006), noir, 0, -.018 - i * .0054, .0186));
  G.add(maille(F(.0074, .094, 16, .0055), noir, -.017, .112, 0), maille(new THREE.SphereGeometry(.0055, 14, 8), noir, -.017, .159, 0), maille(F(.0085, .014), gris, .008, .072, 0), maille(F(.0065, .01), jaune, .021, .07, 0), maille(B(.004, .034, .014, .0015), gris, -.029, .018, .001));
  souder(G);
  const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d")!; x.fillStyle = "#b9c98f"; x.fillRect(0, 0, 128, 64); x.fillStyle = "#1c2416"; x.font = "bold 40px Arial, sans-serif"; x.fillText("08", 12, 46); for (let i = 0; i < 4; i++) x.fillRect(78 + i * 11, 46 - i * 8, 7, 6 + i * 8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  G.add(maille(new THREE.PlaneGeometry(.036, .018), new THREE.MeshStandardMaterial({ map: t, roughness: .3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 }), 0, .03, .0174, false));
  const voyant = new THREE.MeshStandardMaterial({ color: 0x220a06, emissive: 0xff2b12, emissiveIntensity: 0, roughness: .3 }); G.add(maille(new THREE.SphereGeometry(.0032, 10, 8), voyant, .018, .046, .0175, false));
  return { groupe: G, temoin: (p) => { voyant.emissiveIntensity = p ? 5 : 0; } };
}

/** Un talkie tenu : où il est, où pointe son antenne, vers qui est tournée sa face, et de quel côté part le coude. */
interface Tenue { ou: number[]; haut: number[]; face: number[]; coude: number[] }
interface Bras { cible: THREE.Vector3; coude: THREE.Vector3; doigts: THREE.Vector3; paume: THREE.Vector3 }
const bras = (c: number[], k: number[], d: number[], p: number[]): Bras => ({ cible: vec(c), coude: vec(k), doigts: vec(d), paume: vec(p) });
/** Positions des mains, dans le repère du technicien : x vers sa gauche, z devant lui. */
const POSES = {
  repos: bras([-.3, .93, .1], [-.25, 0, -1], [0, -1, .22], [1, 0, -.1]),
  signe: bras([-.42, 1.62, .22], [-.7, -.6, -.2], [-.1, 1, .1], [0, .05, 1]),
};

const TENUES = {
  porte: { ou: [.1, 1.16, .33], haut: [.3, .9, .3], face: [-.05, .45, -.9], coude: [.6, -.5, -1] },
  parler: { ou: [.085, 1.435, .27], haut: [.4, .9, .1], face: [-.3, .35, -.9], coude: [.75, -.8, -.1] },
  tendre: { ou: [-.03, 1.37, .6], haut: [-.12, .3, -.95], face: [0, .95, .3], coude: [-.7, -.7, -.3] },
} satisfies Record<string, Tenue>;

export class Technicien {
  readonly groupe = new THREE.Group();
  readonly sien; readonly tendu;
  pret = false;
  /** Ce qu'il fait : tendre son talkie (0 à 1), parler dans le sien (0 à 1), faire signe (0 à 1). */
  geste = { tendre: 0, parler: 0, signe: 0 };
  parle = false; bavard = 0;
  private os = new Map<string, THREE.Bone>(); private repos = new Map<string, THREE.Vector3>(); private mains!: Entete["mains"];
  private clin = 2; private cap = 0; private tangage = 0; private machoire = 0; private tenues!: Record<keyof typeof TENUES, Bras>;
  /** Force de sa voix à cet instant (0 à 1), ou null quand il n'y a pas de son : ses lèvres suivent. */
  voix: number | null = null; private poing = v3(0, 1, 0);
  /** La main du joueur : elle suit la caméra. */
  readonly main = new THREE.Group(); readonly monTalkie; private doigts: THREE.Mesh | null = null; private peau: THREE.Mesh | null = null;

  constructor(m: Matieres, dossier: string) {
    this.sien = construireTalkie(m); this.tendu = construireTalkie(m); this.monTalkie = construireTalkie(m); this.groupe.add(this.sien.groupe, this.tendu.groupe); this.groupe.position.set(TECHNICIEN.x, PONT, TECHNICIEN.z); this.groupe.rotation.y = TECHNICIEN.cap; this.main.visible = false;
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, d = x.createRadialGradient(32, 32, 4, 32, 32, 32); d.addColorStop(0, "rgba(0,0,0,.62)"); d.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = d; x.fillRect(0, 0, 64, 64);
    const ombre = maille(new THREE.PlaneGeometry(1.1, .8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), 0, .012, .02, false); ombre.receiveShadow = false; ombre.renderOrder = 1; this.groupe.add(ombre);
    const l = new THREE.FileLoader(m.gestion); l.setResponseType("arraybuffer"); l.load((globalThis as { __IMG?: Record<string, string> }).__IMG?.technicien ?? `${dossier}technicien.bin`, (b) => this.monter(m, b as ArrayBuffer));
  }

  private monter(m: Matieres, b: ArrayBuffer): void {
    const n = new DataView(b).getUint32(0, true), e = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as Entete, d = 4 + n; this.mains = e.mains; this.poing = vec(e.mains.joueur.haut);
    // La main se déduit de la place du talkie : la prise, elle, ne change jamais
    const place = (c: Cote, t: Tenue): Bras => { const m = e.mains[c], q = tourner(vec(m.talkie.haut), vec(m.talkie.face), vec(t.haut), vec(t.face)); return { cible: vec(t.ou).sub(vec(m.talkie.o).applyQuaternion(q)), coude: vec(t.coude), doigts: vec(m.doigts).applyQuaternion(q), paume: vec(m.paume).applyQuaternion(q) }; };
    this.tenues = { porte: place("G", TENUES.porte), parler: place("G", TENUES.parler), tendre: place("D", TENUES.tendre) };
    const os = e.os.map((o) => { const q = new THREE.Bone(); q.name = o.nom; this.os.set(o.nom, q); this.repos.set(o.nom, vec(o.p)); return q; }); e.os.forEach((o, i) => { const p = e.os[o.parent]; os[i]!.position.copy(vec(o.p)); if (p) { os[i]!.position.sub(vec(p.p)); os[o.parent]!.add(os[i]!); } else this.groupe.add(os[i]!); });
    this.groupe.updateMatrixWorld(true); const squelette = new THREE.Skeleton(os, e.os.map((o) => new THREE.Matrix4().makeTranslation(-o.p[0]!, -o.p[1]!, -o.p[2]!)));
    const tissu = (map: string | null, o: THREE.MeshStandardMaterialParameters) => { const q = new THREE.MeshStandardMaterial({ roughness: .8, ...o }); if (map) { q.map = m.image(map); if (["salopette", "tricot"].includes(map)) q.normalMap = m.image(map + "_n", false); } return q; };
    const matieres: Record<string, THREE.Material> = {
      peau: tissu("peau", { roughness: .58, color: 0xf3d6c6 }), yeux: tissu("yeux", { roughness: .12, color: 0xc4c4c4 }), poils: tissu("poils", { roughness: .8, transparent: true, depthWrite: false, alphaTest: .06, side: THREE.DoubleSide, color: 0x8a7460 }), salopette: tissu("salopette", { roughness: .5, color: 0xe2d6c4, side: THREE.DoubleSide }), bottes: tissu("bottes", { roughness: .4, color: 0xffffff }),
      pull: tissu("tricot", { roughness: .95, color: 0x2c3f5e }), bonnet: tissu("tricot", { roughness: .95, color: 0x74332b }), gant: tissu("tricot", { roughness: .85, color: 0x4a4f52 }), manche: tissu(null, { roughness: .38, color: 0xd8a00f, side: THREE.DoubleSide }),
    };
    const motif: Record<string, [number, number]> = { pull: [9, 9], bonnet: [9, 3], gant: [22, 22] };
    for (const p of e.pieces) {
      const g = new THREE.BufferGeometry(), pos = (o: number) => { const s = new Uint16Array(b, d + o, p.n * 4), q = new Float32Array(p.n * 3); for (let i = 0; i < p.n; i++) for (let k = 0; k < 3; k++) q[i * 3 + k] = p.min[k]! + s[i * 4 + k]! / 65535 * p.taille[k]!; return new THREE.BufferAttribute(q, 3); }, nor = (o: number) => { const s = new Int8Array(b, d + o, p.n * 4), q = new Float32Array(p.n * 3); for (let i = 0; i < p.n; i++) for (let k = 0; k < 3; k++) q[i * 3 + k] = s[i * 4 + k]! / 127; return new THREE.BufferAttribute(q, 3); };
      const f = motif[p.nom] ?? [1, 1], u = new Uint16Array(b, d + p.uv, p.n * 2), uv = new Float32Array(p.n * 2); for (let i = 0; i < p.n * 2; i++) uv[i] = u[i]! / 65535 * f[i % 2]!;
      g.setAttribute("position", pos(p.position)); g.setAttribute("normal", nor(p.normal)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, d + p.index, p.i), 1));
      if (p.os !== undefined) {
        g.setAttribute("skinIndex", new THREE.BufferAttribute(new Uint8Array(b, d + p.os, p.n * 4), 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(new Uint8Array(b, d + p.poids!, p.n * 4), 4, true));
        if (p.position2 !== undefined) { g.morphAttributes.position = [pos(p.position2)]; g.morphAttributes.normal = [nor(p.normal2!)]; }
        const o = new THREE.SkinnedMesh(g, matieres[p.nom]!); o.castShadow = p.nom !== "poils" && p.nom !== "yeux"; o.receiveShadow = true; o.frustumCulled = false; this.groupe.add(o); if (p.nom === "peau") this.peau = o; o.bind(squelette, new THREE.Matrix4());
      } else {
        g.morphAttributes.position = [pos(p.position2!)]; g.morphAttributes.normal = [nor(p.normal2!)]; if (p.position3 !== undefined) { g.morphAttributes.position.push(pos(p.position3)); g.morphAttributes.normal.push(nor(p.normal3!)); } const o = new THREE.Mesh(g, matieres[p.nom]!); o.frustumCulled = false; o.receiveShadow = false; this.main.add(o); if (p.nom === "gant") this.doigts = o;
      }
    }
    this.monTalkie.groupe.quaternion.copy(tourner(v3(0, 1, 0), v3(0, 0, 1), this.poing, vec(e.mains.joueur.face))); this.main.add(this.monTalkie.groupe); this.pret = true;
  }
  /** Main du joueur ouverte (0) ou refermée (1) : autour du talkie s'il est là, en poing sinon. */
  serrer(k: number): void { if (!this.doigts) return; const i = this.doigts.morphTargetInfluences!, plein = this.monTalkie.groupe.visible; i[0] = 1 - k; i[1] = plein ? 0 : k; }
  /** Comment tourner la main du joueur pour que l'antenne pointe vers « haut » et que la face regarde « face ». */
  prise(haut: THREE.Vector3, face: THREE.Vector3, gauche: boolean): THREE.Quaternion { return tourner(this.poing, v3(gauche ? 1 : -1, 0, 0), haut, face); }
  /** Le talkie glisse dans la main du joueur, le long de l'antenne (en mètres). */
  glisser(d: number): void { this.monTalkie.groupe.position.copy(this.poing).multiplyScalar(d); }

  private monde(n: string): THREE.Quaternion { const q = new THREE.Quaternion(); for (let o: THREE.Object3D | null = this.os.get(n)!; o && o !== this.groupe; o = o.parent) q.premultiply(o.quaternion); return q; }
  private place(n: string): THREE.Vector3 { const p = new THREE.Vector3(); for (let o: THREE.Object3D | null = this.os.get(n)!; o && o !== this.groupe; o = o.parent) p.applyQuaternion(o.quaternion).add(o.position); return p; }
  private orienter(n: string, q: THREE.Quaternion): void { const o = this.os.get(n)!; o.quaternion.copy(this.monde(o.parent!.name).invert().multiply(q)); }

  /** Amène une main à sa cible : l'épaule et le coude suivent. */
  private bouger(c: Cote, b: Bras): void {
    const r = (n: string) => this.repos.get(n + c)!, S = this.place("bras" + c), e0 = r("avant").clone().sub(r("bras")), w0 = r("main").clone().sub(r("avant")), l1 = e0.length(), l2 = w0.length(), D = b.cible.clone().sub(S), d = Math.min(D.length(), (l1 + l2) * .995); D.normalize();
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), k = b.coude.clone().addScaledVector(D, -b.coude.dot(D)).normalize(), e1 = D.clone().multiplyScalar(a).addScaledVector(k, h), w1 = D.clone().multiplyScalar(d).sub(e1), arriere = v3(0, 0, -1);
    this.orienter("bras" + c, tourner(e0, arriere, e1, k)); const avant = tourner(w0, arriere, w1, k); this.orienter("avant" + c, avant);
    const m = this.mains[c], main = tourner(vec(m.doigts), vec(m.paume), b.doigts, b.paume), rel = avant.clone().invert().multiply(main), axe = w0.clone().normalize(), t = 2 * Math.atan2(rel.x * axe.x + rel.y * axe.y + rel.z * axe.z, rel.w), tors = Math.atan2(Math.sin(t), Math.cos(t));
    this.orienter("poignet" + c, avant.multiply(new THREE.Quaternion().setFromAxisAngle(axe, tors * .55))); this.orienter("main" + c, main);
  }
  /** Le talkie suit la main qui le tient. */
  private tenir(c: Cote, o: THREE.Object3D): void { const t = this.mains[c].talkie, q = this.monde("main" + c); o.position.copy(vec(t.o).applyQuaternion(q)).add(this.place("main" + c)); o.quaternion.copy(q).multiply(tourner(v3(0, 1, 0), v3(0, 0, 1), vec(t.haut), vec(t.face))); }

  /** Il respire, cligne des yeux et suit le joueur du regard. */
  animer(t: number, dt: number, joueur: THREE.Vector3): void {
    if (!this.pret || !this.groupe.visible) return; const o = (n: string) => this.os.get(n)!, r = Math.sin(t * 1.5), g = this.geste, l = this.groupe.worldToLocal(joueur.clone()), loin = Math.hypot(l.x, l.z);
    const vise = loin < 14 ? Math.atan2(l.x, l.z) : Math.sin(t * .23) * .5, cap = Math.abs(vise) > 1.9 ? 0 : THREE.MathUtils.clamp(vise, -1.15, 1.15), tang = loin < 14 ? THREE.MathUtils.clamp(-Math.atan2(l.y - 1.66, Math.max(.6, loin)), -.45, .4) : 0, k = 1 - Math.exp(-dt * 3.4);
    this.cap += (cap - this.cap) * k; this.tangage += (tang - this.tangage) * k;
    o("bassin").rotation.set(0, Math.sin(t * .31) * .025, Math.sin(t * .43) * .008); o("dos").rotation.set(.02 + r * .006, this.cap * .12, 0); o("torse").rotation.set(.03 + r * .012 + g.tendre * .06, this.cap * .14, 0); o("epauleG").rotation.z = r * .012; o("epauleD").rotation.z = -r * .012;
    o("cou").rotation.set(.02 + this.tangage * .35, this.cap * .3, 0); o("tete").rotation.set(this.tangage * .6 + Math.sin(t * .9) * .012 + g.parler * .05, this.cap * .4 - g.parler * .06, Math.sin(t * .37) * .02);
    this.clin -= dt; if (this.clin < -.16) this.clin = 1.6 + (Math.sin(t * 17) + 1) * 2; const c = this.clin < 0 ? Math.sin(-this.clin / .16 * Math.PI) : 0; o("paupiereG").rotation.x = o("paupiereD").rotation.x = c * .5;
    o("oeilG").rotation.set(0, this.cap * .06, 0); o("oeilD").rotation.copy(o("oeilG").rotation);
    this.bavard = Math.max(0, this.bavard - dt); this.machoire += ((this.voix !== null ? .2 * this.voix : this.bavard ? .05 + .07 * Math.abs(Math.sin(t * 8.3) + .6 * Math.sin(t * 13.1)) : 0) - this.machoire) * (1 - Math.exp(-dt * 26)); o("machoire").rotation.x = this.machoire;
    const mel = (a: Bras, b: Bras, q: number): Bras => q <= 0 ? a : { cible: a.cible.clone().lerp(b.cible, q), coude: a.coude.clone().lerp(b.coude, q), doigts: a.doigts.clone().lerp(b.doigts, q).normalize(), paume: a.paume.clone().lerp(b.paume, q).normalize() };
    const souffle = v3(0, r * .003, 0), D = mel(mel(POSES.repos, this.tenues.tendre, doux(g.tendre)), POSES.signe, doux(g.signe)), G = mel(this.tenues.porte, this.tenues.parler, doux(g.parler)); D.cible = D.cible.clone().add(souffle); G.cible = G.cible.clone().add(souffle); if (g.signe > .5) D.cible.x += Math.sin(t * 7) * .07 * g.signe;
    this.bouger("D", D); this.bouger("G", G); this.tenir("G", this.sien.groupe); if (this.peau) this.peau.morphTargetInfluences![0] = this.tendu.groupe.visible ? 0 : 1; if (this.tendu.groupe.visible) this.tenir("D", this.tendu.groupe); this.sien.temoin(this.parle);
  }
}

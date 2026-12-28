/** Les instruments de géométrie, en plexiglas et en métal : ils se posent sur la plaque, à l'échelle, et tracent vraiment là où ils sont. */
import * as T from "three";
import type { P } from "../moteur/geo.ts";
import { DISQUE, type Outil } from "../moteur/outils.ts";
const ENCRE = "#12151f", ROUGE = "#ff3b1f", OR = "#ffc21a", BLEU = "#185cff", VIOLET = "#7e4cff", H = .1, EP = .07;
const v3 = (a: P, h = 0): T.Vector3 => new T.Vector3(a.x, h, -a.y), angle = (a: P, b: P): number => Math.atan2(b.y - a.y, b.x - a.x);
const mat = (k: string, m = .1, r = .4): T.MeshStandardMaterial => new T.MeshStandardMaterial({ color: k, roughness: r, metalness: m, emissive: k, emissiveIntensity: .18 });

/** Ce que l'élève pose et attrape : un piège, un ressort, ou une poignée. */
export function objetPose(sorte: "piege" | "boule" | "ressort", couleur: string): T.Group {
  const g = new T.Group(); if (sorte === "boule") { const b = new T.Mesh(new T.SphereGeometry(.2, 20, 14), mat(couleur, 0)), a = new T.Mesh(new T.TorusGeometry(.3, .045, 10, 32), mat("#ffffff", 0)); b.position.y = .22; a.rotation.x = Math.PI / 2; a.position.y = .06; b.castShadow = true; g.add(b, a); return g; }
  const a = new T.Mesh(new T.TorusGeometry(.4, .06, 10, 40), mat(couleur, 0)), f = new T.Mesh(new T.CircleGeometry(.4, 36), new T.MeshBasicMaterial({ color: couleur, transparent: true, opacity: .28, depthWrite: false })), o = new T.Mesh(new T.CircleGeometry(.07, 20), new T.MeshBasicMaterial({ color: couleur })); a.rotation.x = f.rotation.x = o.rotation.x = -Math.PI / 2; a.position.y = .05; f.position.y = .03; o.position.y = .035; f.renderOrder = 5; g.add(a, f, o);
  if (sorte === "piege") for (let i = 0; i < 8; i++) { const d = new T.Mesh(new T.ConeGeometry(.06, .2, 8), mat("#ffffff", 0)); d.position.set(Math.cos(i * Math.PI / 4) * .4, .14, Math.sin(i * Math.PI / 4) * .4); g.add(d); } else for (let i = 0; i < 3; i++) { const s = new T.Mesh(new T.TorusGeometry(.2, .03, 8, 24), mat(OR, 0)); s.rotation.x = Math.PI / 2; s.position.y = .08 + i * .07; g.add(s); } return g;
}
/** Une plaque de plexiglas : corps translucide, chant plus vif, gravure blanche. */
function plaque(s: T.Shape, couleur: string, opacite = .34): T.Group {
  const g = new T.Group(), geo = new T.ExtrudeGeometry(s, { depth: EP, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelOffset: -.018, bevelSegments: 2, curveSegments: 48 }), corps = new T.Mesh(geo, new T.MeshStandardMaterial({ color: couleur, roughness: .12, metalness: 0, transparent: true, opacity: opacite, emissive: couleur, emissiveIntensity: .25, depthWrite: false })); corps.renderOrder = 10;
  const pts = (l: T.Vector2[]): T.Line => { const o = new T.LineLoop(new T.BufferGeometry().setFromPoints(l.map((q) => new T.Vector3(q.x, q.y, EP + .022))), new T.LineBasicMaterial({ color: couleur })); o.renderOrder = 12; return o; }; g.add(corps, pts(s.getPoints(48))); for (const h of s.holes) g.add(pts(h.getPoints(48))); g.rotation.x = -Math.PI / 2; const e = new T.Group(); e.add(g); return e;
}
function gravure(l: number, h: number, dx: number, dy: number, px: number, dessin: (x: CanvasRenderingContext2D, u: number) => void): T.Mesh {
  const c = document.createElement("canvas"); c.width = Math.round(l * px); c.height = Math.round(h * px); const x = c.getContext("2d")!; dessin(x, px); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(dx, EP + .03, -dy); m.renderOrder = 13; return m;
}
const poly = (l: [number, number][]): T.Shape => new T.Shape(l.map(([x, y]) => new T.Vector2(x, y)));
/** Le bord utile est l'axe des x ; la règle est du côté des y négatifs. */
function regle(L: number): T.Group {
  const g = plaque(poly([[-L / 2, 0], [L / 2, 0], [L / 2, -.78], [-L / 2, -.78]]), "#ffb400", .42); g.add(gravure(L, .78, 0, -.39, 96, (x, u) => { x.fillStyle = ENCRE; for (let i = 1; i < L * 10; i++) { const n = i % 10 === 0 ? .3 : i % 5 === 0 ? .22 : .13; x.fillRect(i * u / 10 - 1, 0, i % 10 === 0 ? 3 : 2, n * u); } })); return g;
}
const EQ = { long: 3.5, court: 2.1 };
/** L'angle droit est à l'origine ; le grand côté suit x, le petit suit y. */
function equerre(couleur = BLEU): T.Group {
  const s = poly([[0, 0], [EQ.long, 0], [0, EQ.court]]), t = new T.Path([[.5, .42], [1.95, .42], [.5, 1.29]].map(([x, y]) => new T.Vector2(x, y))); s.holes.push(t); const g = plaque(s, couleur); g.add(gravure(EQ.long, EQ.court, EQ.long / 2, EQ.court / 2, 96, (x, u) => { const h = EQ.court * u; x.fillStyle = "#fff"; for (let i = 1; i < 30; i++) { const n = i % 5 ? .1 : .19; x.fillRect(i * u / 10 - 1, h - n * u, 2, n * u); } for (let i = 1; i < 16; i++) { const n = i % 5 ? .1 : .19; x.fillRect(0, h - i * u / 10 - 1, n * u, 2); } x.strokeStyle = "#fff"; x.lineWidth = 5; x.strokeRect(-4, h - .3 * u, .3 * u + 4, .3 * u + 4); })); return g;
}
/** Un disque gradué de 0 à 180 des deux côtés du zéro : c'est à l'élève de choisir le sens. */
function rapporteur(): T.Group {
  const s = new T.Shape(); s.absarc(0, 0, DISQUE, 0, Math.PI * 2, false); const t = new T.Path(); t.absarc(0, 0, DISQUE * .56, 0, Math.PI * 2, true); s.holes.push(t); const g = plaque(s, VIOLET, .3), D = DISQUE * 2; g.add(gravure(D, D, 0, 0, 220, (x, u) => {
    const R = DISQUE * u; x.translate(R, R); x.lineCap = "butt"; for (let a = 0; a < 360; a += 5) { const w = -a * Math.PI / 180, n = a % 30 === 0 ? .26 : a % 10 === 0 ? .19 : .1; x.strokeStyle = ENCRE; x.lineWidth = a % 30 === 0 ? 5 : 3; x.beginPath(); x.moveTo(Math.cos(w) * R * .985, Math.sin(w) * R * .985); x.lineTo(Math.cos(w) * (R * .985 - n * u), Math.sin(w) * (R * .985 - n * u)); x.stroke(); }
    x.textAlign = "center"; x.textBaseline = "middle"; for (let a = 0; a < 360; a += 30) { const w = -a * Math.PI / 180, v = a > 180 ? 360 - a : a; x.save(); x.translate(Math.cos(w) * R * .72, Math.sin(w) * R * .72); x.rotate(w + Math.PI / 2); x.font = `800 ${Math.round(.3 * u)}px Figtree, sans-serif`; x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 12; x.lineJoin = "round"; x.strokeText(String(v), 0, 0); x.fillStyle = v ? ENCRE : ROUGE; x.fillText(String(v), 0, 0); x.restore(); }
    x.strokeStyle = ROUGE; x.lineWidth = 6; x.beginPath(); x.moveTo(.12 * u, 0); x.lineTo(R * .56, 0); x.stroke(); x.beginPath(); x.arc(0, 0, .1 * u, 0, 7); x.stroke();
  })); return g;
}
/** Le bras rouge du rapporteur, avec sa boule à attraper. */
function bras(): T.Group { const g = new T.Group(), b = new T.Mesh(new T.BoxGeometry(DISQUE + .02, .03, .05), mat(ROUGE, 0)), o = objetPose("boule", ROUGE); b.position.set(DISQUE / 2, EP + .07, 0); o.position.set(DISQUE + .08, .02, 0); g.add(b, o); return g; }
const JAMBE = 2.7;
class Compas {
  g = new T.Group(); private a = this.jambe(false); private b = this.jambe(true); private tete = new T.Group(); private mine = new T.Group();
  constructor() { const n = new T.Mesh(new T.SphereGeometry(.17, 20, 14), mat("#39415a", .5, .3)), c = new T.Mesh(new T.CylinderGeometry(.065, .065, .42, 14), mat("#cfd6e4", .5, .3)), k = new T.Mesh(new T.TorusGeometry(.13, .045, 10, 24), mat(ROUGE, 0)); c.position.y = .32; k.rotation.x = Math.PI / 2; k.position.y = .14; this.tete.add(n, c, k); this.g.add(this.a, this.b, this.tete, this.mine); this.g.traverse((o) => { o.castShadow = true; o.renderOrder = 14; }); }
  /** De la charnière (y = JAMBE) à la pointe (y = 0). */
  private jambe(crayon: boolean): T.Group {
    const g = new T.Group(), met = (geo: T.BufferGeometry, m: T.Material, y: number): void => { const o = new T.Mesh(geo, m); o.position.y = y; g.add(o); }; met(new T.CylinderGeometry(.1, .075, JAMBE - .85, 12), mat("#39415a", .5, .3), .85 + (JAMBE - .85) / 2);
    if (crayon) { met(new T.CylinderGeometry(.075, .075, .72, 6), mat(OR, 0), .58); met(new T.CylinderGeometry(.075, .02, .17, 6), mat("#f2dcb8", 0), .14); met(new T.ConeGeometry(.024, .08, 8).rotateX(Math.PI), mat(ENCRE, 0), .035); met(new T.CylinderGeometry(.11, .11, .16, 14), mat(ROUGE, 0), .92); } else met(new T.CylinderGeometry(.045, .004, .88, 10), mat("#dfe5f0", .6, .25), .44); return g;
  }
  placer(c: P, q: P): void {
    const A = v3(c, .05), B = v3(q, .05), r = A.distanceTo(B), m = A.clone().lerp(B, .5), d = B.clone().sub(A); if (r < .01) d.set(1, 0, 0); d.normalize(); const n = new T.Vector3(d.z, 0, -d.x), h = Math.sqrt(Math.max(.2, JAMBE ** 2 - (Math.min(r, 5.2) / 2) ** 2)), haut = n.multiplyScalar(Math.sin(.95)).add(new T.Vector3(0, Math.cos(.95), 0)), S = m.addScaledVector(haut, h);
    for (const [g, X] of [[this.a, A], [this.b, B]] as const) { g.position.copy(X); const u = S.clone().sub(X), l = u.length(); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u.normalize()); g.scale.set(1, l / JAMBE, 1); } this.tete.position.copy(S); this.tete.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), haut);
  }
}
function crayon(): T.Group { const g = new T.Group(), met = (geo: T.BufferGeometry, k: string, y: number): void => { const o = new T.Mesh(geo, mat(k, 0)); o.position.y = y; o.castShadow = true; o.renderOrder = 15; g.add(o); }; met(new T.CylinderGeometry(.09, .09, 1.5, 6), OR, 1.02); met(new T.CylinderGeometry(.09, .025, .22, 6), "#f2dcb8", .17); met(new T.ConeGeometry(.03, .08, 8).rotateX(Math.PI), ENCRE, .04); met(new T.CylinderGeometry(.095, .095, .12, 12), "#cfd6e4", 1.82); met(new T.CylinderGeometry(.09, .09, .16, 12), ROUGE, 1.95); g.rotation.set(-.5, 0, -.62); const e = new T.Group(); e.add(g); return e; }

export type Pose = { o: "regle"; a: P; b: P } | { o: "equerre"; pied: P; vers: P } | { o: "parallele"; ref: P; pied: P; vers: P } | { o: "compas"; c: P; q: P } | { o: "rapporteur"; c: P; zero: P; repere?: P };
export class Instruments {
  private g = new T.Group(); private r?: T.Group; private e?: T.Group; private d?: T.Group; private bras?: T.Group; private c?: Compas; private stylo?: T.Group; private images: Partial<Record<string, string>> | null = null;
  constructor(scene: T.Scene) { scene.add(this.g); this.g.position.y = H; }
  private voir(l: (T.Object3D | undefined)[]): void { for (const o of this.g.children) o.visible = l.includes(o); }
  private avec(k: "r" | "e" | "d" | "bras" | "stylo", f: () => T.Group): T.Group { let o = this[k]; if (!o) { o = this[k] = f(); this.g.add(o); } return o; }
  poser(p: Pose | null, avecStylo = false): void {
    if (!p) { this.voir([]); return; } const s = avecStylo ? this.stylo : undefined, ici = (g: T.Object3D, a: P, w: number): void => { g.position.copy(v3(a)); g.rotation.y = w; };
    switch (p.o) {
      case "regle": { const g = this.avec("r", () => regle(8)), m = { x: (p.a.x + p.b.x) / 2, y: (p.a.y + p.b.y) / 2 }; let w = angle(p.a, p.b); if (Math.cos(w) < -.001) w += Math.PI; ici(g, m, w); this.voir([g, s]); break; }
      case "equerre": { const g = this.avec("e", () => equerre()); ici(g, p.pied, angle(p.pied, p.vers)); g.scale.x = Math.max(1, (Math.hypot(p.vers.x - p.pied.x, p.vers.y - p.pied.y) + .4) / EQ.long); this.voir([g, s]); break; }
      case "parallele": { const g = this.avec("e", () => equerre()), r = this.avec("r", () => regle(8)), w = angle(p.pied, p.vers); g.scale.x = 1; ici(g, p.pied, w); const m = { x: (p.pied.x + p.ref.x) / 2, y: (p.pied.y + p.ref.y) / 2 }; ici(r, m, w - Math.PI / 2); this.voir([g, r, s]); break; }
      case "compas": { this.c ??= new Compas(); if (!this.c.g.parent) this.g.add(this.c.g); this.c.placer(p.c, p.q); this.voir([this.c.g]); break; }
      case "rapporteur": { const g = this.avec("d", rapporteur), b = this.avec("bras", bras); ici(g, p.c, angle(p.c, p.zero)); if (p.repere) ici(b, p.c, angle(p.c, p.repere)); this.voir([g, p.repere ? b : undefined, s]); break; }
    }
  }
  /** La pointe du crayon. */
  ecrire(q: P): void { const s = this.avec("stylo", crayon); s.position.copy(v3(q, -.04)); s.visible = true; }
  /** Les vignettes de la trousse : les mêmes objets, photographiés une seule fois. */
  vignettes(): Partial<Record<Outil | "piege" | "ressort", string>> {
    if (this.images) return this.images; const l: Partial<Record<string, string>> = {}, r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(144, 144, false);
    const photo = (nom: string, o: T.Object3D, demi: number, cx = 0, cy = 0, pente = 1.05): void => { const s = new T.Scene(), c = new T.OrthographicCamera(-demi, demi, demi, -demi, .1, 40), k = new T.DirectionalLight("#fff4e0", 2.4); k.position.set(-2, 5, 3); s.add(k, new T.HemisphereLight("#ffffff", "#c3cce4", 2.2), o); c.position.set(cx, Math.sin(pente) * 12, -cy + Math.cos(pente) * 12); c.lookAt(cx, 0, -cy); r.render(s, c); l[nom] = r.domElement.toDataURL("image/png"); };
    const tour = (o: T.Object3D, w: number): T.Group => { const g = new T.Group(); o.rotation.y = w; g.add(o); return g; }; photo("regle", tour(regle(2.7), .7), 1.12, .22, -.27); photo("equerre", tour(equerre(), .3), 1.62, 1.33, 1.35);
    { const g = new T.Group(), a = equerre(), b = regle(4.4); b.rotation.y = -Math.PI / 2; b.position.set(0, 0, -.7); g.add(a, b); photo("parallele", g, 1.95, 1.2, .75); } { const k = new Compas(); k.g.traverse((o) => { if ((o as T.Mesh).isMesh) { o.scale.x *= 1.7; o.scale.z *= 1.7; } }); k.placer({ x: -.85, y: -1.2 }, { x: .85, y: -1.2 }); photo("compas", k.g, 1.5, 0, .45, .8); } photo("rapporteur", rapporteur(), 2.1); for (const n of ["piege", "ressort"] as const) photo(n, objetPose(n, "#1aa7ff"), .58, 0, .06, .9);
    r.dispose(); r.forceContextLoss(); return this.images = l;
  }
}

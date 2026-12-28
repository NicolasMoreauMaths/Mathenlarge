/** La ville entière : ses quartiers sur une maquette. Effacé, un quartier n'est plus qu'un plan bleu ; chaque chantier relevé lui rend ses couleurs. */
import * as T from "three";
import { type P, p } from "../moteur/geo.ts";
import type { Foule } from "./foule.ts";
import { SOLS, dalle } from "./sols.ts";
import { QUARTIERS } from "../moteur/missions.ts";

export interface Teintes { mur: string; detail: string; verre: string; accent: string; lueur: number }
/** Un objet posé sur la maquette. « part » : la hauteur déjà construite, de 0 à 1. */
export interface Objet { t: string; x: number; y: number; part?: number }
export interface PlanQ { ouvert: boolean; fini: boolean; objets: Objet[]; futurs: P[]; foyers: P[] }
export interface Fourni { geos: Record<string, T.BufferGeometry>; habits(u: P, nom: string): Teintes; anim(d: number, f: (t: number) => void): Promise<void>; foule: Foule; fontaine(): T.Object3D; objet(nom: string, largeur: number): T.Mesh }
const CENTRES: [number, number][] = [[0, 0], [0, 4.9], [-8.6, 4.9], [8.6, 4.9], [-8.6, -4.9], [0, -4.9], [8.6, -4.9], [0, 14.7], [-8.6, 14.7]];
/** En 6e et en 5e, leurs quartiers sont les voisins du premier ; sinon, ils sont derrière, et seulement s'ils ont été commencés. */
const PLACES = CENTRES.map((c) => [...c] as [number, number]);
export const DEMI = { x: 13.2, z: 9.1 };
const BLEU = ["#4f80f2", "#4676ec"], FERME = ["#3059c4", "#2b52ba"], NOMS: Record<string, string> = { garage: "immeuble-h", ecole: "immeuble-d", mairie: "immeuble-e", kiosque: "detail-parasol-b" };
const HAUT: Record<string, number> = { "tree-large": 1.05, "tree-small": .72, planter: .32, "fence-low": .3, "light-curved": 1, "light-square": .85, "detail-parasol-a": .7, "detail-parasol-b": .7, "water-tower": 1.35, "solar-panel-landscape-group": .4, windmill: 1.9, "chimney-large": 1.5, "detail-tank-large": .6, "construction-cone": .26, "construction-barrier": .2, "shipping-container-a": .62, "shipping-container-b": .62, "shipping-container-c": .62, "immeuble-h": 1, "immeuble-d": 1.1, "immeuble-e": .95, kiosque: .95 };
const HABITS: Record<string, Teintes> = { mairie: { mur: "#fff6e2", detail: "#d9483b", verre: "#4a90c9", accent: "#ffc21a", lueur: 0 }, kiosque: { mur: "#ffffff", detail: "#12276e", verre: "#ff3b1f", accent: "#ff3b1f", lueur: 0 }, "construction-cone": { mur: "#ffffff", detail: "#ff7a2e", verre: "#ff7a2e", accent: "#ff7a2e", lueur: 0 }, "construction-barrier": { mur: "#ffffff", detail: "#ff7a2e", verre: "#ff7a2e", accent: "#ff7a2e", lueur: 0 } };
const doux = (a: number, b: number, v: number): number => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

interface Quart { g: T.Group; sol: T.InstancedMesh; plans: T.InstancedMesh; bati: T.Mesh | null; jet: T.Object3D | null; neufs: T.Mesh[]; plan: PlanQ | null; vif: boolean[] }
export class Carte {
  groupe = new T.Group(); origine = new T.Vector3(); private f: Fourni; private q: Quart[] = []; private mat = new T.MeshLambertMaterial({ vertexColors: true }); private bateaux: T.Mesh[] = []; private tram: T.Mesh | null = null; private pret = false; bateau = false; ligne = false;
  constructor(f: Fourni) { this.f = f; this.groupe.visible = false; }
  /** Le socle et les dallages : construits une seule fois. */
  private batir(): void {
    if (this.pret) return; this.pret = true; const g = this.groupe, blanc = (k: string): T.MeshLambertMaterial => new T.MeshLambertMaterial({ color: k }); const boite = (w: number, h: number, d: number, x: number, y: number, z: number, m: T.Material, ombre = false): T.Mesh => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; b.castShadow = ombre; g.add(b); return b; };
    const plateau = blanc("#e3e8f2"), bord = blanc("#ffffff"), quai = blanc("#ffffff"); const W = DEMI.x * 2;
    for (const s of [1, -1]) { boite(W, .7, 8.1, 0, -.45, s * 5.02, plateau); boite(W + .3, .5, 8.3, 0, -.75, s * 5.05, bord); boite(W + .3, .14, .16, 0, -.06, s * .98, quai); }
    boite(W + .3, .3, 2.4, 0, -.95, 0, bord); const eau = boite(W + .28, .06, 1.95, 0, -.5, 0, new T.MeshStandardMaterial({ color: "#58bfe6", roughness: .22, metalness: .1 })); eau.castShadow = false;
    const tirets = new T.InstancedMesh(new T.BoxGeometry(1, .012, 1), blanc("#ffffff"), 60), m = new T.Matrix4(); let n = 0; for (const x of [-4.3, 4.3]) for (let z = -8.4; z < 8.8; z += .8) if (Math.abs(z) > 1.2) tirets.setMatrixAt(n++, m.makeScale(.06, 1, .4).setPosition(x, -.09, z)); tirets.count = n; g.add(tirets);
    for (const x of [-4.3, 4.3]) { boite(1.15, .12, 2.5, x, -.03, 0, blanc("#f5f7fb"), true); for (const s of [-.55, .55]) boite(.07, .2, 2.5, x + s, .1, 0, bord, true); boite(.9, .5, .22, x, -.3, 0, plateau); }
    const motif = document.createElement("canvas"); motif.width = motif.height = 96; const c = motif.getContext("2d")!; c.strokeStyle = "#fff"; c.lineWidth = 6; c.setLineDash([13, 9]); c.strokeRect(6, 6, 84, 84); c.lineWidth = 3; c.setLineDash([]); c.globalAlpha = .55; c.beginPath(); c.moveTo(8, 8); c.lineTo(88, 88); c.moveTo(88, 8); c.lineTo(8, 88); c.stroke(); const tx = new T.CanvasTexture(motif); tx.anisotropy = 4;
    const plus = this.plus = new T.Group(); g.add(plus); for (const [w, h, y, m2] of [[W, .7, -.45, plateau], [W + .3, .5, -.75, bord]] as const) { const b = new T.Mesh(new T.BoxGeometry(w, h, w > W ? 9.9 : 9.7), m2); b.position.set(0, y, 13.9); b.receiveShadow = true; plus.add(b); }
    for (let k = 1; k <= QUARTIERS.length; k++) {
      const q = new T.Group(); q.position.set(CENTRES[k]![0], 0, CENTRES[k]![1]); g.add(q); const S = SOLS[QUARTIERS[k - 1]!.ciel]!; const b = new T.Mesh(new T.BoxGeometry(7.24, .5, 7.24), blanc("#f7f9fd")); b.position.y = -.29; b.receiveShadow = true; q.add(b); // le liseré clair entre les dalles : le quadrillage du plan
      const sol = new T.InstancedMesh(dalle(S.sorte), new T.MeshStandardMaterial({ color: "#fff", roughness: .85 }), 49); sol.receiveShadow = true; for (let i = 0; i < 49; i++) { const a = Carte.caseDe(i); sol.setMatrixAt(i, m.makeTranslation(a.x, 0, -a.y)); sol.setColorAt(i, new T.Color(FERME[0]!)); } q.add(sol);
      const pl = new T.InstancedMesh(new T.PlaneGeometry(.86, .86).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), 14); pl.count = 0; pl.renderOrder = 1; pl.frustumCulled = false; q.add(pl); this.q[k] = { g: q, sol, plans: pl, bati: null, jet: null, neufs: [], plan: null, vif: [] };
    }
    for (let i = 0; i < 2; i++) { const b = this.f.objet(i ? "boat-tug-a" : "boat-fishing-small", i ? 1.15 : 1); b.geometry.rotateY(Math.PI / 2); g.add(b); this.bateaux.push(b); } this.tram = new T.Mesh(this.cuire([{ t: "tram", x: 0, y: 0 }], .62), this.mat); this.tram.castShadow = true; g.add(this.tram);
  }
  private static caseDe = (i: number): P => p(i % 7 - 3, Math.floor(i / 7) - 3);

  /** Fond plusieurs modèles en un seul maillage coloré : un quartier entier ne coûte qu'un dessin. */
  private cuire(l: Objet[], hauteur = 0): T.BufferGeometry {
    const src = l.map((o) => { const nom = this.f.geos[o.t] ? o.t : NOMS[o.t] ?? "", geo = this.f.geos[nom]; return { o, nom, geo }; }).filter((s) => s.geo); let nv = 0, ni = 0; for (const s of src) { nv += s.geo!.getAttribute("position").count; ni += s.geo!.index!.count; } const P3 = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni); let v0 = 0, i0 = 0;
    for (const { o, nom, geo } of src) {
      const g = geo!, a = g.getAttribute("position"), no = g.getAttribute("normal"), co = g.getAttribute("color"), ix = g.index!; g.computeBoundingBox(); const b = g.boundingBox!, sx = b.max.x - b.min.x, sy = b.max.y - b.min.y, sz = b.max.z - b.min.z, h = hauteur || (HAUT[o.t] ?? HAUT[nom] ?? (nom.startsWith("tour-") ? 2.4 : nom.startsWith("maison-") ? .95 : 1.35)), k = Math.min(h / sy, (nom === "tram" ? 1.6 : nom.startsWith("maison-") ? .9 : .84) / Math.max(sx, sz)), mx = (b.min.x + b.max.x) / 2, mz = (b.min.z + b.max.z) / 2, coupe = (o.part ?? 1) * sy;
      const t = HABITS[o.t] ?? (nom === "tram" ? { mur: "#ffffff", detail: "#ffc21a", verre: "#2b3a66", accent: "#ffc21a" } : this.f.habits(p(Math.round(o.x), Math.round(o.y)), NOMS[o.t] ? o.t : nom)), [cm, cd, cv, ca] = [t.mur, t.detail, t.verre, t.accent].map((x) => new T.Color(x)) as [T.Color, T.Color, T.Color, T.Color];
      for (let i = 0; i < a.count; i++) { const j = (v0 + i) * 3; P3[j] = o.x + (a.getX(i) - mx) * k; P3[j + 1] = Math.min(a.getY(i) - b.min.y, coupe) * k; P3[j + 2] = -o.y + (a.getZ(i) - mz) * k; N[j] = no.getX(i); N[j + 1] = no.getY(i); N[j + 2] = no.getZ(i); const r = co.getX(i), w = Math.min(1, co.getY(i)), u = Math.min(1, co.getZ(i)), e = doux(.62, .9, r), y = .72 + .28 * r; for (const [d, c] of ["r", "g", "b"].entries() as IterableIterator<[number, "r" | "g" | "b"]>) { let x = cd[c] + (cm[c] - cd[c]) * e; x += (cv[c] * y - x) * w; C[j + d] = x + (ca[c] - x) * u; } }
      for (let i = 0; i < ix.count; i++) I[i0 + i] = ix.getX(i) + v0; v0 += a.count; i0 += ix.count;
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P3, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("color", new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
  }
  private teinte(n: number, i: number, vif: boolean): T.Color { const a = Carte.caseDe(i), S = SOLS[QUARTIERS[n - 1]!.ciel]!, pair = (a.x + a.y + 20) % 2, l = this.q[n]!.plan!.ouvert ? BLEU : FERME; const c = new T.Color(vif ? S.tons[pair ? 0 : Math.abs(a.x * 3 + a.y * 7) % (S.tons.length - 1) + 1]! : l[pair]!); return vif && S.sorte === "metal" ? c.lerp(new T.Color("#ffffff"), .25) : c; }
  private vives(pl: PlanQ): boolean[] { return Array.from({ length: 49 }, (_, i) => { const a = Carte.caseDe(i); return pl.fini || pl.foyers.some((f) => Math.hypot(f.x - a.x, f.y - a.y) < 1.5); }); }
  /** Au début, un seul bout de ville : le reste est encore une page blanche. 0 : tout se voit. */
  isoler(n: number): void { this.q.forEach((q, k) => { q.g.visible = n ? k === n : CENTRES[k]![1] < 10 || this.commences.includes(k); }); }
  /** Le rang du fond : des quartiers d'une autre année. */
  private plus: T.Group | null = null; private commences: number[] = []; get fond(): boolean { return this.commences.some((k) => CENTRES[k]![1] > 10); }
  private ranger(petits: boolean, commences: number[]): void { const l = petits ? [0, 1, 8, 7, 4, 5, 6, 3, 2] : [0, 1, 2, 3, 4, 5, 6, 7, 8]; l.forEach((n, i) => { CENTRES[n] = [...PLACES[i]!]; }); this.commences = commences; CENTRES[0] = [0, this.fond ? 4.7 : 0]; this.q.forEach((q, k) => q.g.position.set(CENTRES[k]![0], 0, CENTRES[k]![1])); this.plus!.visible = this.fond; }
  montrer(l: PlanQ[], petits = false, commences: number[] = []): void { this.batir(); this.ranger(petits, commences); this.groupe.visible = true; l.forEach((pl, i) => this.dessiner(i + 1, pl)); }
  /** Redessine un quartier. « onde » : la couleur revient en vague depuis cette case. */
  dessiner(n: number, pl: PlanQ, onde: P | null = null): void {
    const q = this.q[n]!; q.plan = pl; for (const m of q.neufs) { q.g.remove(m); m.geometry.dispose(); } q.neufs = []; if (q.bati) { q.g.remove(q.bati); q.bati.geometry.dispose(); q.bati = null; }
    const rues: Objet[] = pl.ouvert ? [[-3, "tree-small"], [-1, "tree-small"], [1, "tree-small"], [3, "tree-small"]].flatMap(([x, t]) => (pl.fini ? [-1, 1] : [n < 4 ? -1 : 1]).map((s) => ({ t: t as string, x: x as number, y: s * 3.84 }))) : []; if (pl.fini) for (const x of [-2, 0, 2]) rues.push({ t: "light-curved", x, y: 3.84 }, { t: "light-curved", x, y: -3.84 });
    const l = [...pl.objets, ...rues, ...pl.objets.filter((o) => (o.part ?? 1) < 1).flatMap((o) => [{ t: "construction-cone", x: o.x + .44, y: o.y - .42 }, { t: "construction-barrier", x: o.x - .4, y: o.y - .44 }])]; if (l.length) { q.bati = new T.Mesh(this.cuire(l), this.mat); q.bati.castShadow = q.bati.receiveShadow = true; q.g.add(q.bati); }
    if (q.jet) q.g.remove(q.jet); q.jet = null; const jet = pl.objets.find((o) => o.t === "fontaine"); if (jet) { q.jet = this.jets[n] ??= this.f.fontaine(); q.jet.position.set(jet.x, 0, -jet.y); q.g.add(q.jet); }
    const m = new T.Matrix4(); q.plans.count = Math.min(14, pl.futurs.length); pl.futurs.slice(0, 14).forEach((a, i) => q.plans.setMatrixAt(i, m.makeTranslation(a.x, .025, -a.y))); q.plans.instanceMatrix.needsUpdate = true;
    const avant = q.vif, vif = q.vif = this.vives(pl); const peindre = (i: number, v: boolean): void => { q.sol.setColorAt(i, this.teinte(n, i, v)); }; if (!onde || !avant.length) { for (let i = 0; i < 49; i++) { peindre(i, vif[i]!); q.sol.setMatrixAt(i, m.makeTranslation(Carte.caseDe(i).x, 0, -Carte.caseDe(i).y)); } q.sol.instanceMatrix.needsUpdate = true; q.sol.instanceColor!.needsUpdate = true; return; }
    const ch = vif.map((v, i) => ({ i, v, a: Carte.caseDe(i), d: Math.hypot(Carte.caseDe(i).x - onde.x, Carte.caseDe(i).y - onde.y) })).filter((k) => k.v !== avant[k.i]), R = Math.max(1, ...ch.map((k) => k.d)); for (const k of ch) peindre(k.i, !k.v); q.sol.instanceColor!.needsUpdate = true;
    void this.f.anim(.5 + R * .16, (t) => { for (const k of ch) { const u = Math.max(0, Math.min(1, (t * (.5 + R * .16) - k.d * .16) / .5)); if (u >= .5) peindre(k.i, k.v); q.sol.setMatrixAt(k.i, m.makeTranslation(k.a.x, Math.sin(u * Math.PI) * .22, -k.a.y)); } q.sol.instanceMatrix.needsUpdate = true; q.sol.instanceColor!.needsUpdate = true; });
  }
  /** Un seul objet, à part : pour le faire sortir de terre, ou le reprendre. */
  poser(n: number, o: Objet): T.Mesh { const q = this.q[n]!, m = new T.Mesh(this.cuire([{ ...o, x: 0, y: 0 }]), this.mat); m.geometry.dispose(); m.geometry = this.cuire([o]); m.geometry.translate(-o.x, 0, o.y); m.position.set(o.x, 0, -o.y); m.castShadow = m.receiveShadow = true; q.g.add(m); q.neufs.push(m); return m; }
  async pousser(m: T.Mesh, duree = .7): Promise<void> { await this.f.anim(duree, (t) => { const e = 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, s = 1 + Math.sin(t * Math.PI * 3) * (1 - t) * .12; m.scale.set(s, Math.max(.01, e), s); }); m.scale.setScalar(1); }
  async abattre(n: number, m: T.Mesh): Promise<void> { m.geometry.computeBoundingBox(); const H = m.geometry.boundingBox!.max.y; await this.f.anim(.6, (t) => { m.position.y = -t * t * H * 1.1; m.rotation.z = Math.sin(t * 22) * .05; }); this.oter(n, m); }
  oter(n: number, m: T.Mesh): void { const q = this.q[n]!; q.g.remove(m); m.geometry.dispose(); q.neufs = q.neufs.filter((k) => k !== m); }

  /** L'endroit regardé passe à l'origine : on retrouve là les mêmes outils que sur un plan de jeu. */
  centrer(n: number): T.Vector3 { const c = CENTRES[n]!, v = new T.Vector3(c[0], 0, c[1]), d = v.clone().sub(this.origine); this.origine.copy(v); this.groupe.position.copy(v).negate(); this.f.foule.groupe.position.copy(this.groupe.position); return d; }
  point(n: number, a: P, h = 0): T.Vector3 { const c = CENTRES[n]!; return new T.Vector3(c[0] + a.x, h, c[1] - a.y).sub(this.origine); }
  /** Le quartier sous un point du sol, 0 si c'est la rue ou l'eau. */
  quartierA(v: T.Vector3): number { for (let k = 1; k <= QUARTIERS.length; k++) if (this.q[k]?.g.visible && Math.abs(v.x + this.origine.x - CENTRES[k]![0]) < 4.2 && Math.abs(v.z + this.origine.z - CENTRES[k]![1]) < 4.2) return k; return 0; }
  retirer(lieu: string): void { this.f.foule.retirer(lieu); }
  pion(n: number, x: number, z: number, lieu: string, couleur = "", taille = 1.25, type = ""): ReturnType<Foule["ajouter"]> { return this.f.foule.ajouter(CENTRES[n]![0] + x, CENTRES[n]![1] + z, lieu, couleur, taille, type); }
  relatif(n: number, x: number, z: number): [number, number] { return [x - CENTRES[n]![0], z - CENTRES[n]![1]]; }
  absolu(n: number, x: number, z: number): [number, number] { return [x + CENTRES[n]![0], z + CENTRES[n]![1]]; }
  private autos: T.Mesh[] = []; private jets: Record<number, T.Object3D> = {};
  vivre(t: number): void {
    if (this.groupe.visible) for (const j of Object.values(this.jets)) (j.userData["vivre"] as (t: number) => void)(t);
    if (!this.groupe.visible || !this.pret) return; this.bateaux.forEach((b, i) => { b.visible = this.bateau; const L = DEMI.x * 2 - 1, k = (t * (.5 + i * .13) + i * 11) % (2 * L), aller = k < L; b.position.set((aller ? k : 2 * L - k) - L / 2, -.46 + Math.sin(t * 1.7 + i) * .02, i ? -.42 : .42); b.rotation.y = aller ? 0 : Math.PI; const pont = Math.abs(Math.abs(b.position.x) - 4.3) < .9; b.scale.y = pont ? .6 : 1; });
    // La circulation revient avec le tram : deux avenues, chacun à sa droite
    if (!this.autos.length) for (const n of ["taxi", "delivery", "sedan"]) { const a = this.f.objet(n, .62); this.groupe.add(a); this.autos.push(a); } this.autos.forEach((a, i) => { a.visible = this.ligne; const L = 15, k = (t * (1 + i * .12) + i * 9) % (2 * L), va = k < L, z = (va ? k : 2 * L - k) - L / 2; a.position.set(-4.3 + (va ? -.24 : .24), Math.abs(z) < 1.3 ? .04 : -.08, z); a.rotation.y = va ? 0 : Math.PI; });
    if (this.tram) { this.tram.visible = this.ligne; const L = 15, k = (t * .9) % (2 * L + 6), z = k < L ? k : k < L + 3 ? L : k < 2 * L + 3 ? 2 * L + 3 - k : 0; this.tram.position.set(4.3, Math.abs(z - L / 2) < 1.3 ? .04 : -.08, z - L / 2); }
  }
}

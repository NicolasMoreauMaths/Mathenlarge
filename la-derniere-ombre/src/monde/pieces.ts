import * as THREE from "three";
import { CASIER, HAUT as H0, PORTE_H, boite, placeCasier } from "../plan.ts";
import type { Boite, Piece, Porte } from "../plan.ts";
import { fondre, images, objet } from "./modeles.ts";
import type { Modeles } from "./modeles.ts";
import { Chantier, GRAS, habiller, lueur, peindre, plastique, toile, v } from "./outils.ts";

/** Une lampe du décor. Trois vraies lumières suivent les plus proches. « vie » : 0 éteinte, 1 allumée. */
export interface Source { p: THREE.Vector3; c: number; force: number; portee: number; nom: string; vie: number; but: number; tremble: number; halo: THREE.Sprite; tube: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null }
export interface Battant { pivot: THREE.Group; sens: number }
export interface PorteMobile { d: Porte; battants: Battant[]; b: Boite; ouverte: number; but: number; vite: number }
export interface Casier { pivot: THREE.Group; ouvert: number; but: number }
type Trou = { cote: "x0" | "x1" | "z0" | "z1"; a: number; b: number; haut?: number; cadre?: boolean };

/** Les outils communs aux deux histoires : pièces, lampes, meubles, affiches, pupitres et portes, d'après un plan. */
export function outillage<NP extends string, NO extends string>(M: Modeles, PIECES: Record<NP, Piece>, PORTES: Record<NO, Porte>) {
  const trouDe = (n: NO, cote: Trou["cote"]): Trou => { const p: Porte = PORTES[n], c = p.axe === "x" ? p.z : p.x; return { cote, a: c - p.demi, b: c + p.demi, haut: PORTE_H, cadre: p.genre === "bois" }; };
  const solides: Boite[] = [], groupe = new THREE.Group(), sources: Source[] = [], zones: { g: THREE.Group; p: Piece }[] = [];
  const lampe = (g: THREE.Object3D, nom: string, x: number, z: number, c: number, force: number, portee: number, o: { vie?: number; tremble?: number; y?: number; tube?: boolean; tourne?: boolean } = {}) => {
    const y = o.y ?? H0 - .08, halo = lueur(c, 1.5, .35); halo.position.set(x, y - .05, z); let tube: Source["tube"] = null; const vie = o.vie ?? 1;
    if (o.tube !== false) { tube = new THREE.Mesh(new THREE.BoxGeometry(o.tourne ? 1.3 : .16, .06, o.tourne ? .16 : 1.3), new THREE.MeshBasicMaterial({ color: c })); tube.position.set(x, y, z); g.add(tube); }
    g.add(halo); sources.push({ p: v(x, y - .35, z), c, force, portee, nom, vie, but: vie, tremble: o.tremble ?? 0, halo, tube });
  };
  const meuble: THREE.Object3D[] = [], mettre = (o: THREE.Object3D, solide?: readonly [number, number, number]) => { meuble.push(o); if (solide) solides.push(boite(o.position.x, o.position.y, o.position.z, ...solide)); }; // objets immobiles : fondus à la fin de chaque pièce
  const plat = { r: 0, solide: false, ombre: false } as const;
  /** Une pièce : sol carrelé, plafond en dalles, et ses quatre murs vus de l'intérieur, percés de portes. */
  function piece(nom: NP, trous: Trou[], f: (g: THREE.Group, c: Chantier, p: Piece) => void, o: { mur?: string; bas?: string; /** Hauteur sous plafond. */ haut?: number; /** Plafond nu, sans dalles ; ou pas de plafond du tout. */ plafond?: "nu" | "aucun"; sol?: string } = {}): void {
    const p: Piece = PIECES[nom], HAUT = o.haut ?? H0, g = new THREE.Group(), c = new Chantier(solides), L = p.x1 - p.x0, P = p.z0 - p.z1, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2;
    c.bloc(cx, -.3, cz, L + .4, .3, P + .4, o.sol ?? "sol", plat);
    if (o.plafond !== "aucun") c.bloc(cx, HAUT, cz, L + .4, .2, P + .4, "plafond", plat); if (!o.plafond) { for (let x = p.x0 + 1; x < p.x1; x += 1) c.bloc(x, HAUT - .015, cz, .03, .02, P, "fonce", plat); for (let z = p.z0 - 1; z > p.z1; z -= 1) c.bloc(cx, HAUT - .015, z, L, .02, .03, "fonce", plat); }
    for (const cote of ["x0", "x1", "z0", "z1"] as const) {
      const vert = cote[0] === "x", s = cote === "x0" || cote === "z1" ? -1 : 1, u = p[cote] + s * .1, a0 = vert ? p.z1 - .2 : p.x0 - .2, b0 = vert ? p.z0 + .2 : p.x1 + .2, ts = trous.filter((t) => t.cote === cote).sort((a, b) => a.a - b.a); let q = a0;
      const pan = (a: number, b: number, y0: number, y1: number, k: string, e = .2, r = 0) => { if (b - a < .01) return; if (vert) c.bloc(u - s * r, y0, (a + b) / 2, e, y1 - y0, b - a, k, plat); else c.bloc((a + b) / 2, y0, u - s * r, b - a, y1 - y0, e, k, plat); };
      const plein = (a: number, b: number) => { if (b - a < .01) return; pan(a, b, 0, 1.15, o.bas ?? "bas"); pan(a, b, 1.15, HAUT, o.mur ?? "mur"); pan(a, b, 1.13, 1.2, "bande", .2, .012); pan(a, b, 0, .14, "plinthe", .2, .015); solides.push(vert ? { x0: u - .1, x1: u + .1, y0: -.2, y1: HAUT, z0: a, z1: b } : { x0: a, x1: b, y0: -.2, y1: HAUT, z0: u - .1, z1: u + .1 }); };
      for (const t of ts) { plein(q, t.a); const h = t.haut ?? HAUT; if (h < HAUT) { pan(t.a, t.b, h, HAUT, o.mur ?? "mur"); if (!t.cadre) { for (const [a, b] of [[t.a - .09, t.a], [t.b, t.b + .09]] as const) pan(a, b, 0, h + .09, "fonce", .2, .03); pan(t.a - .09, t.b + .09, h, h + .09, "fonce", .2, .03); } else { for (const x of [t.a, t.b]) pan(x - .03, x + .03, 0, h, "porte", .24, -.02); pan(t.a, t.b, h - .03, h + .02, "porte", .24, -.02); } } q = t.b; } plein(q, b0);
    }
    f(g, c, p); g.add(c.finir(), fondre(meuble.splice(0))); groupe.add(g); zones.push({ g, p });
  }
  const poser = (g: THREE.Object3D, nom: string, x: number, y: number, z: number, cap = 0, k = 1, solide = true) => { const m = M.meuble(nom, x, y, z, cap, k); g.add(m); if (solide) { m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m); solides.push({ x0: b.min.x, x1: b.max.x, y0: b.min.y, y1: b.max.y, z0: b.min.z, z1: b.max.z }); } return m; };
  /** Une affiche ou une pancarte peinte. */
  function affiche(g: THREE.Object3D, x: number, y: number, z: number, l: number, h: number, cap: number, dessin: (k: CanvasRenderingContext2D, L: number, H: number) => void, allume = false): THREE.Mesh {
    const t = toile(Math.round(l * 260), Math.round(h * 260), dessin), m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), allume ? new THREE.MeshBasicMaterial({ map: t, transparent: true }) : new THREE.MeshStandardMaterial({ map: t, roughness: .8, transparent: true })); m.position.set(x, y, z); m.rotation.y = cap; m.receiveShadow = true; g.add(m); return m;
  }
  /** Une affiche imprimée sur du vieux papier. */
  const papier = (n: string, f: (k: CanvasRenderingContext2D, L: number, H: number) => void) => (k: CanvasRenderingContext2D, L: number, H: number) => { k.drawImage(images.get(n)!, 0, 0, L, H); f(k, L, H); };
  const pancarte = (texte: string, fond: string, encre: string) => (k: CanvasRenderingContext2D, L: number, H: number) => { k.fillStyle = fond; k.fillRect(0, 0, L, H); k.strokeStyle = encre; k.lineWidth = H * .05; k.strokeRect(H * .1, H * .1, L - H * .2, H * .8); k.fillStyle = encre; k.textAlign = "center"; k.textBaseline = "middle"; let s = H * .5; do k.font = `${s}px ${GRAS}`; while (k.measureText(texte).width > L * .82 && (s -= 2) > 8); k.fillText(texte, L / 2, H / 2 + s * .05); };
  const D = Math.PI / 2;
  /** Un pupitre d'élève et sa chaise, en blocs. La chaise est à part : on la déplacera. */
  const chaises: THREE.Group[] = [], modeleChaise = (() => { const c = new Chantier([]); c.bloc(0, .43, 0, .42, .05, .42, "bois", { r: .02 }); c.bloc(0, .62, .2, .42, .3, .04, "bois", { r: .02 }); for (const [x, z] of [[-.18, -.18], [.18, -.18], [-.18, .19], [.18, .19]] as const) c.bloc(x, 0, z, .035, z > 0 ? .9 : .43, .035, "fer", { r: 0 }); return c.finir(); })();
  function pupitre(g: THREE.Group, c: Chantier, x: number, z: number): void {
    c.bloc(x, .7, z, .7, .045, .52, "bois", { r: .015 }); c.bloc(x, .56, z, .6, .03, .42, "fer", { r: 0 }); for (const sx of [-.31, .31]) for (const sz of [-.22, .22]) c.bloc(x + sx, 0, z + sz, .04, .7, .04, "fer", { r: 0, solide: false }); solides.push(boite(x, 0, z, .7, .75, .52));
    const q = modeleChaise.clone(); q.position.set(x, 0, z + .5); g.add(q); chaises.push(q);
  }
  /** Les 36 casiers du couloir, avec ce qui est écrit sur chacun. */
  function rangerCasiers(g: THREE.Group, c: Chantier, nom: (i: number) => string): Casier[] {
    const r: Casier[] = [];
    const tole = (k: string) => habiller(peindre(new THREE.BoxGeometry(CASIER.l - .02, CASIER.h - .1, .03).translate(CASIER.l / 2, 0, 0), k), k), fer = tole("casier"), fer2 = tole("casier2"), fentes = (() => { const k = new Chantier([]); for (let i = 0; i < 4; i++) k.bloc(CASIER.l / 2, .5 + i * .05, .017, .24, .018, .01, "noir", { r: 0 }); k.bloc(CASIER.l - .08, -.08, .03, .03, .14, .03, "blanc", { r: 0 }); for (const y of [-.72, .72]) k.bloc(.012, y, .02, .02, .12, .02, "fonce", { r: 0 }); for (const x of [.06, CASIER.l - .06]) k.bloc(x, -.8, .016, .008, 1.18, .006, "fonce", { r: 0 }); return k.finir(); })();
    for (let i = 0; i < 36; i++) {
      const q = placeCasier(i), z1 = q.z - CASIER.pas / 2, dos = q.x - q.cote * CASIER.p * .46; c.bloc(dos, .06, q.z, .03, CASIER.h, CASIER.pas, "noir", plat); for (const dz of [-.5, .5]) c.bloc(q.x, .06, q.z + dz * CASIER.pas, CASIER.p, CASIER.h, .016, "casier2", { r: 0, solide: false }); c.bloc(q.x, CASIER.h * .7, q.z, CASIER.p - .04, .015, CASIER.pas, "casier2", { r: 0, solide: false });
      const pivot = new THREE.Group(); pivot.position.set(q.x + q.cote * CASIER.p / 2, CASIER.h / 2 + .06, q.cote > 0 ? q.z + CASIER.pas / 2 - .01 : z1 + .01); pivot.rotation.y = q.cote * D; const m = new THREE.Mesh(i % 3 ? fer : fer2, plastique); m.castShadow = m.receiveShadow = true; pivot.add(m, fentes.clone());
      const n = new THREE.Mesh(new THREE.PlaneGeometry(.2, .13), new THREE.MeshStandardMaterial({ roughness: .6, map: toile(120, 78, (k) => { k.drawImage(images.get("page")!, 60, 60, 420, 273, 0, 0, 120, 78); k.fillStyle = "#1b1f22"; k.textAlign = "center"; k.textBaseline = "middle"; let s = 58; const t = nom(i); do k.font = `${s}px ${GRAS}`; while (k.measureText(t).width > 108 && (s -= 4) > 10); k.fillText(t, 60, 43); }) })); n.position.set(CASIER.l / 2, .28, .0175); pivot.add(n); g.add(pivot); r.push({ pivot, ouvert: 0, but: 0 });
    }
    for (const s of [0, 18]) { const a = placeCasier(s), b = placeCasier(s + 17), z = (a.z + b.z) / 2, l = a.z - b.z + CASIER.pas; c.bloc(a.x, 0, z, CASIER.p, .06, l, "noir", { r: 0, solide: false }); c.bloc(a.x, CASIER.h + .06, z, CASIER.p + .02, .05, l + .04, "fonce", { r: .01, solide: false }); solides.push(boite(a.x, 0, z, CASIER.p, 2.1, l)); }
    return r;
  }
  /** Des rayonnages pleins de livres : une colonne par x, un meuble par rang. */
  function rayonnages(c: Chantier, xs: readonly number[], rangs: readonly (readonly [number, number])[]): void {
    for (const x of xs) for (const [z0, z1] of rangs) { // rayonnages pleins de livres
      const L = z0 - z1, zm = (z0 + z1) / 2; c.bloc(x, 0, zm, .1, 2.15, L, "bois2", { r: 0 }); for (const y of [0, .52, 1.04, 1.56, 2.1]) c.bloc(x, y, zm, .56, .05, L, "bois2", { r: 0, solide: false }); for (const z of [z0, zm, z1]) c.bloc(x, 0, z, .56, 2.15, .06, "bois2", { r: 0, solide: false }); solides.push(boite(x, 0, zm, .56, 2.15, L));
      for (const s of [-1, 1]) for (const y of [.05, .57, 1.09, 1.61]) for (let z = z0 - .1, i = 0; z > z1 + .12; i++) { const e = .035 + ((i * 37 + Math.round(x * 10) + Math.round(y * 10)) % 5) * .011, h = .26 + ((i * 53 + Math.round(y * 7)) % 7) * .022, k = ["rouge", "bleu", "vert", "creme", "bois", "violet", "fonce", "orange"][(i * 29 + Math.round(y * 9) + s + 8) % 8]!; if ((i * 31 + s * 7 + Math.round(y * 11)) % 11) c.bloc(x + s * .15, y, z - e / 2, .2, h, e, k, plat); z -= e + .004; }
    }
  }
  /** Les portes, à bâtir après les pièces. */
  function batirPortes(): Record<NO, PorteMobile> {
    const portes = {} as Record<NO, PorteMobile>;
    for (const n of Object.keys(PORTES) as NO[]) {
      const d: Porte = PORTES[n], l = d.double ? d.demi : d.demi * 2, battants: Battant[] = [];
      for (const s of d.double ? [-1, 1] : [-1]) {
        const c = new Chantier([]), o = { r: .012, solide: false }, w = l - .02; // le battant est dessiné vers +x depuis la charnière
        if (d.genre === "grille") { for (let i = 0; i <= 8; i++) c.bloc(.04 + i * (w - .08) / 8, 0, 0, .035, PORTE_H - .03, .035, "fonce", o); for (const y of [.05, .7, 1.4, 2.08]) c.bloc(w / 2, y, 0, w, .06, .05, "fonce", o); }
        else if (d.genre === "bois") { const y = 1.695, h = .41, a = w * .27, b = w * .74; for (const [x, yy, l0, h0] of [[(a + b) / 2, y - .03, b - a + .06, .04], [(a + b) / 2, y + h, b - a + .06, .04], [a, y, .035, h], [b, y, .035, h]] as const) c.bloc(x, yy, 0, l0, h0, .075, "porte", o); }
        else for (const z of [.05, -.05]) { c.bloc(w / 2, .93, z, w * .72, .05, .04, "rouge", o); for (const x of [.2, .8]) c.bloc(w * x, .91, z * .8, .05, .09, .06, "fonce", o); c.bloc(w / 2, .02, z * .7, w - .04, .22, .006, "fonce", { ...o, r: 0 }); }
        const g = c.finir(); if (d.genre !== "grille") g.add(objet(d.genre === "bois" ? "porte" : "porte_fer", 0, PORTE_H / 2, 0, [w / 3.98, (PORTE_H - .02) / 8.037, .32])); if (d.genre === "bois") { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * .44, .4), new THREE.MeshStandardMaterial({ color: 0x8fb0b0, transparent: true, opacity: .16, roughness: .2, side: THREE.DoubleSide })); m.position.set(w / 2, 1.9, 0); g.add(m); }
        const pivot = new THREE.Group(); pivot.add(g); if (s > 0) g.scale.x = 1; if (d.axe === "z") { pivot.position.set(d.x + s * d.demi, 0, d.z); if (s > 0) g.rotation.y = Math.PI; } else { pivot.position.set(d.x, 0, d.z - d.demi); g.rotation.y = -D; } groupe.add(pivot); battants.push({ pivot, sens: s > 0 ? -1 : 1 });
      }
      if (d.genre === "bois") for (const s of [-.2, .2]) groupe.add(objet("porte_cadre", d.x + s, (PORTE_H + .03) / 2, d.z, [d.demi * 2 / 3.86, (PORTE_H + .03) / 8.401, .5], D)); const b = d.axe === "x" ? boite(d.x, 0, d.z, .3, H0, d.demi * 2) : boite(d.x, 0, d.z, d.demi * 2, H0, .3); solides.push(b); portes[n] = { d, battants, b, ouverte: 0, but: 0, vite: 1.1 };
    }
    return portes;
  }
  return { solides, groupe, sources, zones, trouDe, lampe, mettre, plat, piece, poser, affiche, papier, pancarte, chaises, pupitre, batirPortes, rangerCasiers, rayonnages, D };
}

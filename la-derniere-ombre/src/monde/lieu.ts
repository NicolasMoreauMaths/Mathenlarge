import * as THREE from "three";
import { CASIER, HAUT, PIECES, PORTES, PORTE_H, boite, placeCasier } from "../plan.ts";
import type { Boite, NomPiece, NomPorte, Piece, Porte } from "../plan.ts";
import type { Modeles } from "./modeles.ts";
import { Chantier, GRAS, MAIN, POLICE, lueur, peindre, plastique, toile, v } from "./outils.ts";

/** Une lampe du décor. Trois vraies lumières suivent les plus proches. « vie » : 0 éteinte, 1 allumée. */
export interface Source { p: THREE.Vector3; c: number; force: number; portee: number; nom: string; vie: number; but: number; tremble: number; halo: THREE.Sprite; tube: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null }
export interface Battant { pivot: THREE.Group; sens: number }
export interface PorteMobile { d: Porte; battants: Battant[]; b: Boite; ouverte: number; but: number; vite: number }
export interface Lieu { groupe: THREE.Group; solides: Boite[]; sources: Source[]; zones: { g: THREE.Group; p: Piece }[]; portes: Record<NomPorte, PorteMobile>; casiers: { pivot: THREE.Group; ouvert: number; but: number }[]; chaises: THREE.Group[]; bascule: THREE.Object3D; tele: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> }

type Trou = { cote: "x0" | "x1" | "z0" | "z1"; a: number; b: number; haut?: number };
const trouDe = (n: NomPorte, cote: Trou["cote"]): Trou => { const p: Porte = PORTES[n], c = p.axe === "x" ? p.z : p.x; return { cote, a: c - p.demi, b: c + p.demi, haut: PORTE_H }; };

export function batir(M: Modeles): Lieu {
  const solides: Boite[] = [], groupe = new THREE.Group(), sources: Source[] = [], zones: Lieu["zones"] = [];
  const lampe = (g: THREE.Object3D, nom: string, x: number, z: number, c: number, force: number, portee: number, o: { vie?: number; tremble?: number; y?: number; tube?: boolean; tourne?: boolean } = {}) => {
    const y = o.y ?? HAUT - .08, halo = lueur(c, 1.5, .35); halo.position.set(x, y - .05, z); let tube: Source["tube"] = null; const vie = o.vie ?? 1;
    if (o.tube !== false) { tube = new THREE.Mesh(new THREE.BoxGeometry(o.tourne ? 1.3 : .16, .06, o.tourne ? .16 : 1.3), new THREE.MeshBasicMaterial({ color: c })); tube.position.set(x, y, z); g.add(tube); }
    g.add(halo); sources.push({ p: v(x, y - .35, z), c, force, portee, nom, vie, but: vie, tremble: o.tremble ?? 0, halo, tube });
  };
  const plat = { r: 0, solide: false, ombre: false } as const;
  /** Une pièce : sol carrelé, plafond en dalles, et ses quatre murs vus de l'intérieur, percés de portes. */
  function piece(nom: NomPiece, trous: Trou[], f: (g: THREE.Group, c: Chantier, p: Piece) => void, o: { mur?: string; bas?: string; sol?: [string, string] } = {}): void {
    const p: Piece = PIECES[nom], g = new THREE.Group(), c = new Chantier(solides), L = p.x1 - p.x0, P = p.z0 - p.z1, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, [s1, s2] = o.sol ?? ["sol", "sol2"];
    c.bloc(cx, -.3, cz, L + .4, .3, P + .4, s1, plat); { const n = Math.round(L), m = Math.round(P), dx = L / n, dz = P / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i + j) % 2) c.dalle(p.x0 + (i + .5) * dx, .002, p.z0 - (j + .5) * dz, dx, dz, s2); }
    c.bloc(cx, HAUT, cz, L + .4, .2, P + .4, "plafond", plat); for (let x = p.x0 + 1; x < p.x1; x += 1) c.bloc(x, HAUT - .015, cz, .03, .02, P, "fonce", plat); for (let z = p.z0 - 1; z > p.z1; z -= 1) c.bloc(cx, HAUT - .015, z, L, .02, .03, "fonce", plat);
    for (const cote of ["x0", "x1", "z0", "z1"] as const) {
      const vert = cote[0] === "x", s = cote === "x0" || cote === "z1" ? -1 : 1, u = p[cote] + s * .1, a0 = vert ? p.z1 - .2 : p.x0 - .2, b0 = vert ? p.z0 + .2 : p.x1 + .2, ts = trous.filter((t) => t.cote === cote).sort((a, b) => a.a - b.a); let q = a0;
      const pan = (a: number, b: number, y0: number, y1: number, k: string, e = .2, r = 0) => { if (b - a < .01) return; if (vert) c.bloc(u - s * r, y0, (a + b) / 2, e, y1 - y0, b - a, k, plat); else c.bloc((a + b) / 2, y0, u - s * r, b - a, y1 - y0, e, k, plat); };
      const plein = (a: number, b: number) => { if (b - a < .01) return; pan(a, b, 0, 1.15, o.bas ?? "bas"); pan(a, b, 1.15, HAUT, o.mur ?? "mur"); pan(a, b, 1.13, 1.2, "bande", .2, .012); pan(a, b, 0, .14, "plinthe", .2, .015); solides.push(vert ? { x0: u - .1, x1: u + .1, y0: -.2, y1: HAUT, z0: a, z1: b } : { x0: a, x1: b, y0: -.2, y1: HAUT, z0: u - .1, z1: u + .1 }); };
      for (const t of ts) { plein(q, t.a); const h = t.haut ?? HAUT; if (h < HAUT) { pan(t.a, t.b, h, HAUT, o.mur ?? "mur"); for (const [a, b] of [[t.a - .09, t.a], [t.b, t.b + .09]] as const) pan(a, b, 0, h + .09, "fonce", .2, .03); pan(t.a - .09, t.b + .09, h, h + .09, "fonce", .2, .03); } q = t.b; } plein(q, b0);
    }
    f(g, c, p); g.add(c.finir()); groupe.add(g); zones.push({ g, p });
  }
  const poser = (g: THREE.Object3D, nom: string, x: number, y: number, z: number, cap = 0, k = 1, solide = true) => { const m = M.meuble(nom, x, y, z, cap, k); g.add(m); if (solide) { m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m); solides.push({ x0: b.min.x, x1: b.max.x, y0: b.min.y, y1: b.max.y, z0: b.min.z, z1: b.max.z }); } return m; };
  /** Une affiche ou une pancarte peinte. */
  function affiche(g: THREE.Object3D, x: number, y: number, z: number, l: number, h: number, cap: number, dessin: (k: CanvasRenderingContext2D, L: number, H: number) => void, allume = false): THREE.Mesh {
    const t = toile(Math.round(l * 260), Math.round(h * 260), dessin), m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), allume ? new THREE.MeshBasicMaterial({ map: t, transparent: true }) : new THREE.MeshStandardMaterial({ map: t, roughness: .8, transparent: true })); m.position.set(x, y, z); m.rotation.y = cap; m.receiveShadow = true; g.add(m); return m;
  }
  const pancarte = (texte: string, fond: string, encre: string) => (k: CanvasRenderingContext2D, L: number, H: number) => { k.fillStyle = fond; k.fillRect(0, 0, L, H); k.strokeStyle = encre; k.lineWidth = H * .05; k.strokeRect(H * .1, H * .1, L - H * .2, H * .8); k.fillStyle = encre; k.textAlign = "center"; k.textBaseline = "middle"; let s = H * .5; do k.font = `${s}px ${GRAS}`; while (k.measureText(texte).width > L * .82 && (s -= 2) > 8); k.fillText(texte, L / 2, H / 2 + s * .05); };
  const D = Math.PI / 2;
  /** Un pupitre d'élève et sa chaise, en blocs. La chaise est à part : on la déplacera. */
  const chaises: THREE.Group[] = [], modeleChaise = (() => { const c = new Chantier([]); c.bloc(0, .43, 0, .42, .05, .42, "bois", { r: .02 }); c.bloc(0, .62, .2, .42, .3, .04, "bois", { r: .02 }); for (const [x, z] of [[-.18, -.18], [.18, -.18], [-.18, .19], [.18, .19]] as const) c.bloc(x, 0, z, .035, z > 0 ? .9 : .43, .035, "fer", { r: 0 }); return c.finir(); })();
  function pupitre(g: THREE.Group, c: Chantier, x: number, z: number): void {
    c.bloc(x, .7, z, .7, .045, .52, "bois", { r: .015 }); c.bloc(x, .56, z, .6, .03, .42, "fer", { r: 0 }); for (const sx of [-.31, .31]) for (const sz of [-.22, .22]) c.bloc(x + sx, 0, z + sz, .04, .7, .04, "fer", { r: 0, solide: false }); solides.push(boite(x, 0, z, .7, .75, .52));
    const q = modeleChaise.clone(); q.position.set(x, 0, z + .5); g.add(q); chaises.push(q);
  }

  /* ── La classe B12 ── */
  piece("classe", [trouDe("classe", "x1")], (g, c, p) => {
    for (const x of [-11.4, -9.3, -7.2, -5.1]) for (const z of [.2, 1.8, 3.4, 5]) if (!(x === -7.2 && z === 5)) pupitre(g, c, x, z - .45);
    c.bloc(-8.5, .85, p.z1 + .03, 5.3, 1.5, .06, "bois2", { r: .02, solide: false }); c.bloc(-8.5, .8, p.z1 + .1, 5.3, .05, .14, "bois2", { r: 0, solide: false });
    poser(g, "desk", -11.6, 0, -2.2, 0); poser(g, "chairDesk", -11.7, 0, -3, .4, 1, false); poser(g, "bookcaseClosedDoors", -12.6, 0, .8, D); poser(g, "bookcaseOpen", -12.6, 0, 1.8, D); poser(g, "trashcan", -4.4, 0, -3.5); poser(g, "coatRackStanding", -2.8, 0, 5.5);
    for (const z of [3.8, -.6]) { // fenêtres : la nuit derrière
      c.bloc(p.x0 + .02, 1.05, z, .05, 1.6, 1.8, "blanc", plat); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 1.44), new THREE.MeshBasicMaterial({ color: 0x20364f, fog: false })); m.rotation.y = D; m.position.set(p.x0 + .055, 1.85, z); g.add(m); c.bloc(p.x0 + .06, 1.05, z, .05, 1.6, .06, "blanc", plat); c.bloc(p.x0 + .06, 1.82, z, .05, .06, 1.8, "blanc", plat); lampe(g, "lune", p.x0 + 1.4, z, 0x6d93cf, 5, 7, { y: 2.2, tube: false });
    }
    affiche(g, p.x1 - .01, 1.75, .8, .9, 1.2, -D, (k, l, h) => { k.fillStyle = "#c9bd99"; k.fillRect(0, 0, l, h); k.fillStyle = "#2b2f33"; k.textAlign = "center"; k.font = `${l * .13}px ${GRAS}`; k.fillText("SILENCE", l / 2, h * .17); k.beginPath(); k.ellipse(l / 2, h * .52, l * .26, h * .25, 0, 0, 7); k.fill(); k.fillStyle = "#c9bd99"; for (const s of [-1, 1]) { k.beginPath(); k.arc(l / 2 + s * l * .1, h * .47, l * .035, 0, 7); k.fill(); } k.fillStyle = "#2b2f33"; k.font = `${l * .085}px ${POLICE}`; k.fillText("Elle écoute.", l / 2, h * .92); });
    affiche(g, -4.3, 1.8, p.z1 + .012, .75, 1, 0, (k, l, h) => { k.fillStyle = "#b8b29c"; k.fillRect(0, 0, l, h); k.fillStyle = "#30363a"; k.font = `${l * .1}px ${GRAS}`; k.textAlign = "center"; k.fillText("RÈGLEMENT", l / 2, h * .12); k.font = `${l * .068}px ${POLICE}`; k.textAlign = "left"; ["1. Je ne cours pas.", "2. Je ne crie pas.", "3. Je réponds", "    à l'appel.", "4. Je ne reste pas", "    après 18 h."].forEach((t, i) => k.fillText(t, l * .09, h * (.27 + i * .11))); });
    lampe(g, "classe", -8, 2, 0xffd9a0, 0, 8, { vie: 0 });
  });

  /* ── Le couloir ── */
  const casiers: Lieu["casiers"] = [];
  piece("couloir", [trouDe("classe", "x0"), trouDe("local", "x1"), trouDe("feu", "z1")], (g, c, p) => {
    for (const s of [-1, 1]) { c.bloc(s * .66, 0, p.z0 - .06, 1.28, PORTE_H + .1, .1, "fer", { r: .02 }); c.bloc(s * .2, 1, p.z0 - .14, .06, .4, .06, "fonce", { r: .02, solide: false }); } for (let i = 0; i < 7; i++) c.bloc(-.27 + i * .09, 1.08 + (i % 2) * .05, p.z0 - .19, .1, .05, .05, "blanc", { r: .02, solide: false });
    affiche(g, 0, 1.75, p.z0 - .12, 1.1, .34, Math.PI, pancarte("FERMÉ LA NUIT", "#7d1f1b", "#e6dcc3"));
    const fer = peindre(new THREE.BoxGeometry(CASIER.l - .02, CASIER.h - .1, .03).translate(CASIER.l / 2, 0, 0), "casier"), fer2 = peindre(new THREE.BoxGeometry(CASIER.l - .02, CASIER.h - .1, .03).translate(CASIER.l / 2, 0, 0), "casier2"), fentes = (() => { const k = new Chantier([]); for (let i = 0; i < 4; i++) k.bloc(CASIER.l / 2, .5 + i * .05, .017, .24, .018, .01, "noir", { r: 0 }); k.bloc(CASIER.l - .08, -.08, .03, .03, .14, .03, "blanc", { r: 0 }); return k.finir(); })();
    for (let i = 0; i < 36; i++) {
      const q = placeCasier(i), z1 = q.z - CASIER.pas / 2, dos = q.x - q.cote * CASIER.p * .46; c.bloc(dos, .06, q.z, .03, CASIER.h, CASIER.pas, "noir", plat); for (const dz of [-.5, .5]) c.bloc(q.x, .06, q.z + dz * CASIER.pas, CASIER.p, CASIER.h, .016, "casier2", { r: 0, solide: false }); c.bloc(q.x, CASIER.h * .7, q.z, CASIER.p - .04, .015, CASIER.pas, "casier2", { r: 0, solide: false });
      const pivot = new THREE.Group(); pivot.position.set(q.x + q.cote * CASIER.p / 2, CASIER.h / 2 + .06, q.cote > 0 ? q.z + CASIER.pas / 2 - .01 : z1 + .01); pivot.rotation.y = q.cote * D; const m = new THREE.Mesh(i % 3 ? fer : fer2, plastique); m.castShadow = m.receiveShadow = true; pivot.add(m, fentes.clone());
      const n = new THREE.Mesh(new THREE.PlaneGeometry(.2, .13), new THREE.MeshStandardMaterial({ roughness: .6, map: toile(120, 78, (k) => { k.fillStyle = "#d9d3bb"; k.fillRect(0, 0, 120, 78); k.fillStyle = "#1b1f22"; k.font = `58px ${GRAS}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(String(12 + i), 60, 43); }) })); n.position.set(CASIER.l / 2, .28, .0175); pivot.add(n); g.add(pivot); casiers.push({ pivot, ouvert: 0, but: 0 });
    }
    for (const s of [0, 18]) { const a = placeCasier(s), b = placeCasier(s + 17), z = (a.z + b.z) / 2, l = a.z - b.z + CASIER.pas; c.bloc(a.x, 0, z, CASIER.p, .06, l, "noir", { r: 0, solide: false }); c.bloc(a.x, CASIER.h + .06, z, CASIER.p + .02, .05, l + .04, "fonce", { r: .01, solide: false }); solides.push(boite(a.x, 0, z, CASIER.p, 2.1, l)); }
    c.bloc(1.97, 1, 3.6, .05, 1.1, 1.7, "bois", { r: .01, solide: false }); affiche(g, 1.94, 1.55, 3.6, 1.6, 1, -D, (k, l, h) => { k.fillStyle = "#8a6a45"; k.fillRect(0, 0, l, h); for (let i = 0; i < 900; i++) { k.fillStyle = i % 2 ? "rgba(60,40,20,.25)" : "rgba(200,160,110,.18)"; k.fillRect(Math.random() * l, Math.random() * h, 3, 3); } const f = (x: number, y: number, a: number, L: number, H: number, t: string[], c0 = "#cfc8b0") => { k.save(); k.translate(x * l, y * h); k.rotate(a); k.fillStyle = c0; k.fillRect(-L / 2, -H / 2, L, H); k.fillStyle = "#2b2f33"; k.textAlign = "center"; k.font = `15px ${POLICE}`; t.forEach((s, i) => k.fillText(s, 0, -H / 2 + 26 + i * 20)); k.restore(); }; f(.17, .3, -.05, 118, 90, ["AVIS", "Un élève manque", "à l'appel."]); f(.8, .28, .06, 120, 84, ["Cantine", "Menu : purée"]); f(.8, .74, -.04, 124, 100, ["3e B", "Photo de classe", "Qui est derrière ?"]); });
    poser(g, "bench", -1.65, 0, 1.4, D); poser(g, "trashcan", 1.7, 0, 1.6); poser(g, "pottedPlant", -1.6, 0, 6.4); poser(g, "cardboardBoxClosed", 1.55, 0, -11.2, .3); poser(g, "cardboardBoxOpen", -1.5, 0, -15.6, -.4); poser(g, "books", -.9, 0, -9.6, .8, 1, false); poser(g, "bench", -1.65, 0, -18, D);
    affiche(g, 1.99, 2.45, -19, 1.4, .3, -D, pancarte("LOCAL ÉLECTRIQUE", "#8b7422", "#15191c")); affiche(g, -1.99, 2.45, -2.6, .8, .28, D, pancarte("B12", "#2f5650", "#d8dcd2")); affiche(g, 0, 2.55, p.z1 + .012, 1.6, .34, 0, pancarte("HALL", "#2f5650", "#d8dcd2"));
    for (const [n, z] of [["c1", 3], ["c2", -5], ["c3", -12.5], ["c4", -19.5]] as const) lampe(g, n, 0, z, 0xdfe9c8, 9, 7.5, { vie: 0, tremble: n === "c3" ? 1 : 0 });
    lampe(g, "secours", 0, p.z1 + .5, 0x39d07a, 2.6, 5, { y: 2.85, tube: false }); affiche(g, 0, 2.86, p.z1 + .03, .5, .2, 0, (k, l, h) => { k.fillStyle = "#1c9c56"; k.fillRect(0, 0, l, h); k.fillStyle = "#eafff2"; k.font = `${h * .56}px ${GRAS}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("SORTIE", l / 2, h * .54); }, true);
  });

  /* ── Le local électrique ── */
  piece("local", [trouDe("local", "x0")], (g, c, p) => {
    for (const z of [-17, -21.2]) c.bloc(p.x1 - .2, 0, z, .36, 2, .7, "fer", { r: .02 }); for (const [z, k] of [[-17.8, "rouge"], [-17.95, "bleu"], [-20.4, "rouge"], [-20.55, "fonce"]] as const) c.bloc(p.x1 - .05, 0, z, .06, HAUT, .06, k, { r: .02, solide: false }); c.bloc(p.x1 - .06, 2.45, -19, .07, .07, 5, "fonce", { r: .02, solide: false }); c.bloc(4.4, 2.8, -19, .1, .1, 5, "fer", { r: .03, solide: false });
    poser(g, "cardboardBoxClosed", 3, 0, -21, .2); poser(g, "cardboardBoxClosed", 3.05, .5, -21, .6, .75, false); poser(g, "sideTableDrawers", 3, 0, -17, 0); poser(g, "bear", 3, .55, -17, .5, 1, false);
    lampe(g, "local", 4.4, -19, 0xff5b3a, 6, 6, { tremble: 1 });
  }, { mur: "fer", bas: "fonce" });

  /* ── Le hall ── */
  let bascule!: THREE.Object3D;
  piece("hall", [trouDe("feu", "z0"), trouDe("labo", "x0"), trouDe("cdi", "x1"), trouDe("sortie", "z1")], (g, c, p) => {
    c.bloc(4.7, 0, -26.6, 2.6, 1, .6, "bois2", { r: .03 }); c.bloc(4.7, 1, -26.6, 2.8, .06, .8, "bois", { r: .02, solide: false }); c.bloc(5.8, 0, -25.6, .5, 1, 1.4, "bois2", { r: .03 }); affiche(g, 4.7, .55, -26.91, 1.6, .4, Math.PI, pancarte("ACCUEIL", "#2f5650", "#d8dcd2")); poser(g, "chairDesk", 4.5, 0, -25.5, 2.6); poser(g, "lampSquareTable", 5.7, 1.06, -26.5, 0, 1, false);
    for (const x of [-3.2, 3.2]) for (const z of [-28.6, -34]) c.bloc(x, 0, z, .5, HAUT, .5, "mur", { r: .03 });
    poser(g, "bench", -6.4, 0, -27.4, D); poser(g, "pottedPlant", -6.4, 0, -25.1); poser(g, "pottedPlant", 6.3, 0, -37.3); poser(g, "bench", 6.4, 0, -34.6, -D); bascule = poser(g, "loungeChair", 1.2, 0, -31.8, .6); poser(g, "speaker", -6.5, 0, -37.4, .4); poser(g, "cardboardBoxOpen", 5.6, 0, -37, .3);
    affiche(g, p.x0 + .012, 2.45, -31.3, 1.3, .3, D, pancarte("LABO DE SVT", "#2f5650", "#d8dcd2")); affiche(g, p.x1 - .012, 2.45, -31.3, .8, .3, -D, pancarte("CDI", "#2f5650", "#d8dcd2")); affiche(g, 0, 2.52, p.z1 + .012, 1.9, .36, 0, pancarte("SORTIE DE NUIT", "#7d1f1b", "#e6dcc3"));
    for (const [n, x, z] of [["h1", -3, -27], ["h2", 3, -31], ["h3", -3, -35.6]] as const) lampe(g, n, x, z, 0xdfe9c8, 10, 9, { vie: 0, tremble: n === "h2" ? 1 : 0, tourne: true }); lampe(g, "accueil", 5.7, -26.6, 0xffb765, 5, 6, { y: 1.75, tube: false });
  });

  /* ── Le labo de SVT ── */
  piece("labo", [trouDe("labo", "x1")], (g, c, p) => {
    for (const x of [-15, -10.6]) for (const z of [-28.4, -31.3]) { c.bloc(x, 0, z, 2.5, .84, .9, "bas", { r: .02 }); c.bloc(x, .84, z, 2.7, .05, 1.05, "blanc", { r: .01, solide: false }); for (const s of [-.7, .7]) { c.bloc(x + s, .45, z + .85, .34, .05, .34, "bois", { r: .02, solide: false }); c.bloc(x + s, 0, z + .85, .06, .46, .06, "fer", { r: 0, solide: false }); } }
    c.bloc(-12.4, 0, p.z1 + .42, 9.4, .86, .84, "bas", { r: .02 }); for (const [x, y, z, k] of [[-15.2, .89, -28.3, "vert"], [-15, .89, -28.5, "orange"], [-10.8, .89, -31.2, "bleu"], [-10.4, .89, -28.6, "violet"], [-10.2, .89, -28.3, "vert"]] as const) { c.bloc(x, y, z, .11, .2, .11, k, { r: .03, solide: false }); c.bloc(x, y + .2, z, .05, .08, .05, "verre", { r: .01, solide: false }); }
    poser(g, "bookcaseClosedDoors", -17, 0, -29, D); poser(g, "bookcaseOpen", -17, 0, -30.2, D); poser(g, "trashcan", -7.9, 0, -36); poser(g, "sideTableDrawers", -7.8, 0, -27, -D);
    affiche(g, -10, 1.8, p.z0 - .012, 1, 1.4, Math.PI, (k, l, h) => { k.fillStyle = "#c6bfa6"; k.fillRect(0, 0, l, h); k.strokeStyle = "#7d1f1b"; k.lineWidth = 4; k.beginPath(); k.ellipse(l / 2, h * .48, l * .34, h * .2, 0, 0, 7); k.stroke(); k.fillStyle = "#26302e"; k.beginPath(); k.arc(l / 2, h * .48, l * .16, 0, 7); k.fill(); k.textAlign = "center"; k.font = `${l * .11}px ${GRAS}`; k.fillText("L'ŒIL", l / 2, h * .14); k.font = `${l * .062}px ${POLICE}`; k.fillText("Il s'habitue au noir.", l / 2, h * .83); k.fillText("Elle aussi.", l / 2, h * .9); });
    lampe(g, "labo", -12.4, -33, 0x9fd6c0, 7, 8, { tremble: 1, tourne: true }); lampe(g, "labo2", -12.4, -28.4, 0x9fd6c0, 5, 7, { tourne: true });
  }, { mur: "blanc", bas: "bas" });

  /* ── Le CDI ── */
  let tele!: Lieu["tele"];
  piece("cdi", [trouDe("cdi", "x0")], (g, c, p) => {
    for (const x of [10.7, 13.3, 15.9]) for (const [z0, z1] of [[-26.6, -30.2], [-32.4, -36.4]] as const) { // rayonnages pleins de livres
      const L = z0 - z1, zm = (z0 + z1) / 2; c.bloc(x, 0, zm, .1, 2.15, L, "bois2", { r: 0 }); for (const y of [0, .52, 1.04, 1.56, 2.1]) c.bloc(x, y, zm, .56, .05, L, "bois2", { r: 0, solide: false }); for (const z of [z0, zm, z1]) c.bloc(x, 0, z, .56, 2.15, .06, "bois2", { r: 0, solide: false }); solides.push(boite(x, 0, zm, .56, 2.15, L));
      for (const s of [-1, 1]) for (const y of [.05, .57, 1.09, 1.61]) for (let z = z0 - .1, i = 0; z > z1 + .12; i++) { const e = .035 + ((i * 37 + Math.round(x * 10) + Math.round(y * 10)) % 5) * .011, h = .26 + ((i * 53 + Math.round(y * 7)) % 7) * .022, k = ["rouge", "bleu", "vert", "creme", "bois", "violet", "fonce", "orange"][(i * 29 + Math.round(y * 9) + s) % 8]!; if ((i * 31 + s * 7 + Math.round(y * 11)) % 11) c.bloc(x + s * .15, y, z - e / 2, .2, h, e, k, plat); z -= e + .004; }
    }
    poser(g, "desk", 18.6, 0, -26, -D); poser(g, "chairDesk", 17.8, 0, -26.1, 1.9, 1, false); poser(g, "table", 9.1, 0, -34.6, 0); poser(g, "chair", 9.1, 0, -33.9, Math.PI, 1, false); poser(g, "books", 9, .55, -34.6, .3, 1, false); poser(g, "sideTableDrawers", 8.2, 0, -37.5, 0); const t = poser(g, "televisionVintage", 8.2, .5, -37.5, Math.PI, 1, false); t.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(t);
    tele = new THREE.Mesh(new THREE.PlaneGeometry((b.max.x - b.min.x) * .57, (b.max.y - b.min.y) * .72), new THREE.MeshBasicMaterial({ color: 0x9fb8c8 })); tele.position.set(b.min.x + (b.max.x - b.min.x) * .385, b.min.y + (b.max.y - b.min.y) * .57, b.max.z + .008); g.add(tele);
    poser(g, "pottedPlant", 18.9, 0, -37.4); poser(g, "loungeChair", 8.3, 0, -26, 2.4); affiche(g, p.x0 + .012, 1.8, -28, 1, .7, D, (k, l, h) => { k.fillStyle = "#c9bd99"; k.fillRect(0, 0, l, h); k.fillStyle = "#26302e"; k.textAlign = "center"; k.font = `${h * .15}px ${GRAS}`; k.fillText("AU CDI,", l / 2, h * .3); k.fillText("ON CHUCHOTE", l / 2, h * .5); k.font = `${h * .1}px ${POLICE}`; k.fillText("Pas besoin de crier. Elle entend.", l / 2, h * .76); });
    lampe(g, "cdi", 12, -31.3, 0xffc07a, 5, 8, { tremble: 1 }); lampe(g, "cdi2", 17.7, -31.3, 0xffc07a, 5, 7); lampe(g, "tele", 8.2, -36.9, 0xa9d0ff, 2.6, 5, { y: 1.3, tube: false, tremble: 2 });
  });

  /* ── Le passage de la fuite ── */
  const obstacle = (g: THREE.Object3D, x: number, z: number, cap: number) => { const m = poser(g, "table", x, 0, z, cap); m.rotation.z = 0; return m; };
  piece("passage", [trouDe("sortie", "z0"), { cote: "x1", a: -55.6, b: -52.4 }], (g, c) => {
    obstacle(g, -1, -42.5, .2); poser(g, "cardboardBoxClosed", 1.1, 0, -46, .4); poser(g, "bench", -1.1, 0, -49.6, D); for (const z of [-41, -46.5, -52]) { c.bloc(-1.55, .4, z, .05, 2.2, .09, "rouge", { r: .01, solide: false }); }
    affiche(g, 1.588, 1.6, -44, 1.6, .9, -D, (k, l, h) => { k.fillStyle = "#8a1812"; k.font = `${h * .5}px ${MAIN}`; k.textAlign = "center"; k.fillText("COURS", l / 2, h * .62); }); affiche(g, 0, 1.6, -55.588, 1.5, .8, 0, (k, l, h) => { k.strokeStyle = "#8a1812"; k.lineWidth = h * .1; k.lineCap = "round"; k.beginPath(); k.moveTo(l * .12, h * .5); k.lineTo(l * .86, h * .5); k.moveTo(l * .64, h * .2); k.lineTo(l * .87, h * .5); k.lineTo(l * .64, h * .8); k.stroke(); });
    for (const [n, z] of [["f1", -41], ["f2", -47], ["f3", -53.6]] as const) lampe(g, n, 0, z, 0xff3b2a, 9, 8, { tremble: 3 });
  }, { mur: "fer", bas: "fonce" });
  piece("coude", [{ cote: "x0", a: -55.6, b: -52.4 }, { cote: "z1", a: 5.8, b: 9 }], (g) => { poser(g, "cardboardBoxClosed", 4.2, 0, -55, .2); poser(g, "cardboardBoxOpen", 5.6, 0, -52.9, .5); lampe(g, "f4", 6.8, -54, 0xff3b2a, 9, 8, { tremble: 3 }); }, { mur: "fer", bas: "fonce" });
  piece("fond", [{ cote: "z0", a: 5.8, b: 9 }, trouDe("dehors", "z1")], (g, c, p) => { obstacle(g, 6.5, -60, .1); poser(g, "bench", 8.5, 0, -64.4, D); lampe(g, "f5", 7.4, -61.5, 0xff3b2a, 9, 8, { tremble: 3 }); lampe(g, "f6", 7.4, -70.6, 0x39d07a, 7, 8, { tremble: 0 }); affiche(g, 7.4, 2.5, p.z1 + .02, .9, .3, 0, (k, l, h) => { k.fillStyle = "#1c9c56"; k.fillRect(0, 0, l, h); k.fillStyle = "#eafff2"; k.font = `${h * .56}px ${GRAS}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("SORTIE", l / 2, h * .54); }, true); c.bloc(p.x0 + .1, 2.8, -64, .1, .1, 15, "fonce", { r: .03, solide: false }); }, { mur: "fer", bas: "fonce" });

  /* ── Les portes ── */
  const portes = {} as Lieu["portes"];
  for (const n of Object.keys(PORTES) as NomPorte[]) {
    const d: Porte = PORTES[n], l = d.double ? d.demi : d.demi * 2, battants: Battant[] = [];
    for (const s of d.double ? [-1, 1] : [-1]) {
      const c = new Chantier([]), o = { r: .012, solide: false }, w = l - .02; // le battant est dessiné vers +x depuis la charnière
      if (d.genre === "grille") { for (let i = 0; i <= 8; i++) c.bloc(.04 + i * (w - .08) / 8, 0, 0, .035, PORTE_H - .03, .035, "fonce", o); for (const y of [.05, .7, 1.4, 2.08]) c.bloc(w / 2, y, 0, w, .06, .05, "fonce", o); }
      else { const k = d.genre === "bois" ? "bois2" : "fer"; if (d.genre === "bois") { c.bloc(w / 2, 0, 0, w, 1.7, .06, k, o); c.bloc(w / 2, 2.1, 0, w, PORTE_H - 2.12, .06, k, o); for (const x of [w * .14, w * .86]) c.bloc(x, 1.7, 0, w * .28, .4, .06, k, o); } else { c.bloc(w / 2, 0, 0, w, PORTE_H - .02, .07, k, o); c.bloc(w / 2, 1, .045, w * .7, .06, .05, "rouge", o); c.bloc(w / 2, 1, -.045, w * .7, .06, .05, "rouge", o); } if (d.genre === "bois") for (const z of [-.05, .05]) c.bloc(w - .1, 1, z, .12, .035, .05, "jaune", o); }
      const g = c.finir(); if (d.genre === "bois") { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * .44, .4), new THREE.MeshStandardMaterial({ color: 0x8fb0b0, transparent: true, opacity: .16, roughness: .2, side: THREE.DoubleSide })); m.position.set(w / 2, 1.9, 0); g.add(m); }
      const pivot = new THREE.Group(); pivot.add(g); if (s > 0) g.scale.x = 1; if (d.axe === "z") { pivot.position.set(d.x + s * d.demi, 0, d.z); if (s > 0) g.rotation.y = Math.PI; } else { pivot.position.set(d.x, 0, d.z - d.demi); g.rotation.y = -D; } groupe.add(pivot); battants.push({ pivot, sens: s > 0 ? -1 : 1 });
    }
    const b = d.axe === "x" ? boite(d.x, 0, d.z, .3, HAUT, d.demi * 2) : boite(d.x, 0, d.z, d.demi * 2, HAUT, .3); solides.push(b); portes[n] = { d, battants, b, ouverte: 0, but: 0, vite: 1.1 };
  }
  return { groupe, solides, sources, zones, portes, casiers, chaises, bascule, tele };
}

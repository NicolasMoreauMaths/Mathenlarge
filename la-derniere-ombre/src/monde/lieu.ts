import * as THREE from "three";
import { DEMI, ECRAN, ETOILES, GRILLE_X, HAUT, PORTE, REGLE, ROUE, SAUTS, SORTIE, VITRE, Z, boite } from "../plan.ts";
import type { Boite } from "../plan.ts";
import type { Modeles } from "./modeles.ts";
import { COULEURS, Chantier, POLICE, lueur, peindre, plastique, toile, v } from "./outils.ts";

/** Une lampe du décor. Trois vraies lumières suivent les plus proches de l'élève. */
export interface Source { p: THREE.Vector3; c: number; force: number; portee: number; tremble?: number; halo?: THREE.Sprite }
export interface Lieu { groupe: THREE.Group; solides: Boite[]; sources: Source[]; zones: { g: THREE.Object3D; z0: number; z1: number }[]; blocs: { m: THREE.Object3D; s: Boite; x: number; va: number; l: number }[]; secours: { g: THREE.Object3D; s: Boite }; etoiles: THREE.Object3D[] }

const CASIERS = ["rouge", "jaune", "turquoise", "bleu", "orange", "violet"];

export function batir(M: Modeles): Lieu {
  const solides: Boite[] = [], groupe = new THREE.Group(), sources: Source[] = [], zones: Lieu["zones"] = [];
  const mur = (x0: number, x1: number, z0: number, z1: number, y0 = -.2, y1 = HAUT + .2) => solides.push({ x0, x1, y0, y1, z0, z1 });
  const lampe = (g: THREE.Object3D, x: number, y: number, z: number, c: number, force: number, portee: number, tremble = 0) => { const halo = lueur(c, 2.2, .5); halo.position.set(x, y, z); g.add(halo); sources.push({ p: v(x, y - .3, z), c, force, portee, tremble, halo }); };

  /** Murs d'un tronçon : soubassement coloré, bande, mur, plinthe ; sol en plaques à tenons ; plafond. */
  function troncon(c: Chantier, demi: number, z0: number, z1: number, o: { sol?: boolean; murs?: number; trouDroite?: [number, number]; tenons?: boolean } = {}): void {
    const p = z0 - z1, zm = (z0 + z1) / 2;
    for (const s of [-1, 1]) {
      const morceaux: [number, number][] = s > 0 && o.trouDroite ? [[z0, o.trouDroite[0]], [o.trouDroite[1], z1]] : [[o.murs ?? z0, z1]];
      for (const [a, b] of morceaux) { const x = s * (demi + .2), m = (a + b) / 2, d = a - b; c.bloc(x, 0, m, .4, 1.3, d, "bas", { r: 0, solide: false, ombre: false }); c.bloc(x - s * .03, 1.3, m, .42, .12, d, "jaune", { r: 0, solide: false, ombre: false }); c.bloc(x, 1.42, m, .4, HAUT - 1.42, d, "mur", { r: 0, solide: false, ombre: false }); c.bloc(x - s * .04, 0, m, .42, .22, d, "plinthe", { r: 0, solide: false, ombre: false }); mur(Math.min(x - .2, x + .2), Math.max(x - .2, x + .2), b, a); }
      if (morceaux.length > 1) c.bloc(s * (demi + .2), SORTIE.haut, SORTIE.z, .4, HAUT - SORTIE.haut, SORTIE.demi * 2, "mur", { r: 0, solide: false, ombre: false });
    }
    c.bloc(0, HAUT, zm, demi * 2 + .8, .3, p, "plafond", { r: 0, solide: false, ombre: false });
    if (o.sol !== false) sol(c, demi, z0, z1, o.tenons !== false);
  }
  function sol(c: Chantier, demi: number, z0: number, z1: number, tenons: boolean): void {
    c.bloc(0, -.4, (z0 + z1) / 2, demi * 2, .4, z0 - z1, "sol", { r: 0, ombre: false }); if (!tenons) return;
    const n = Math.floor((z0 - z1) / 2), l = Math.floor(demi); for (let i = 0; i < n; i++) for (let j = 0; j < l; j++) { const x = (j - (l - 1) / 2) * 2, z = z0 - 1 - i * 2; if ((i + j) % 2) c.bloc(x, -.02, z, 1.96, .04, 1.96, "sol2", { r: 0, solide: false, ombre: false }); c.semer(x, .0, z, 2, 2, (i + j) % 2 ? "sol2" : "sol"); }
  }
  /** Une cloison en travers, percée d'une ouverture. */
  function cloison(c: Chantier, demi: number, z: number, ox0: number, ox1: number, haut: number, coul = "mur", e = .4): void {
    const zz = z - e / 2; for (const [a, b] of [[-demi - .4, ox0], [ox1, demi + .4]] as const) if (b - a > .02) { c.bloc((a + b) / 2, 0, zz, b - a, 1.3, e, "bas", { r: 0, solide: false, ombre: false }); c.bloc((a + b) / 2, 1.3, zz, b - a, HAUT - 1.3, e, coul, { r: 0, solide: false, ombre: false }); mur(a, b, z - e, z); }
    c.bloc((ox0 + ox1) / 2, haut, zz, ox1 - ox0, HAUT - haut, e, coul, { r: 0, solide: false, ombre: false }); mur(ox0, ox1, z - e, z, haut, HAUT);
  }
  function casiers(c: Chantier, cote: number, demi: number, z: number, n: number, graine: number): void {
    for (let i = 0; i < n; i++) { const x = cote * (demi - .28), zz = z - i * .62, k = CASIERS[(i * 5 + graine) % 6]!; c.bloc(x, .1, zz, .56, 2.05, .6, k, { r: .06 }); const f = x - cote * .29; for (const y of [1.72, 1.82, 1.92]) c.bloc(f, y, zz, .02, .04, .3, "fonce", { r: 0, solide: false, ombre: false }); c.bloc(f, 1.1, zz + .2, .06, .16, .05, "blanc", { r: .015, solide: false, ombre: false }); }
    c.bloc(cote * (demi - .28), 0, z - (n - 1) * .31, .5, .1, n * .62, "fonce", { r: 0, solide: false }); c.bloc(cote * (demi - .28), 2.15, z - (n - 1) * .31, .6, .08, n * .62, "blanc", { r: .03, solide: false });
  }
  function fenetre(g: THREE.Group, c: Chantier, demi: number, z: number): void { // la lune entre par la gauche
    const x = -demi + .02, l = 1.7, h = 1.6, y = 1.9; c.bloc(x, y, z, .04, h, l, "blanc", { r: 0, solide: false, ombre: false });
    const vitre = new THREE.Mesh(new THREE.PlaneGeometry(l - .2, h - .2), new THREE.MeshBasicMaterial({ color: 0x8fb8ff })); vitre.rotation.y = Math.PI / 2; vitre.position.set(x + .03, y + h / 2, z); g.add(vitre);
    c.bloc(x + .04, y, z, .05, h, .08, "blanc", { r: 0, solide: false, ombre: false }); c.bloc(x + .04, y + h / 2 - .04, z, .05, .08, l, "blanc", { r: 0, solide: false, ombre: false });
    const rai = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([x, y, z - .7, x, y, z + .7, x + 3.2, .03, z + .9, x, y + h, z - .7, x, y + h, z + .7, x + 5, .03, z + .9, x + 3.2, .03, z - .9, x + 5, .03, z - .9], 3)), new THREE.MeshBasicMaterial({ color: 0x7fa8ff, transparent: true, opacity: .05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); rai.geometry.setIndex([0, 1, 2, 0, 2, 6, 3, 4, 5, 3, 5, 7, 1, 4, 5, 1, 5, 2, 0, 3, 7, 0, 7, 6, 2, 5, 7, 2, 7, 6]); g.add(rai);
    sources.push({ p: v(x + 1.2, 2.2, z), c: 0x7fa8ff, force: 5, portee: 6 });
  }
  function panneau(g: THREE.Object3D, texte: string, x: number, y: number, z: number, l: number, h: number, fond: string, encre: string, cap = 0, allume = false): void {
    const t = toile(Math.round(l * 200), Math.round(h * 200), (k, L, H) => { k.fillStyle = fond; k.beginPath(); k.roundRect(0, 0, L, H, 22); k.fill(); k.lineWidth = 8; k.strokeStyle = encre; k.beginPath(); k.roundRect(12, 12, L - 24, H - 24, 14); k.stroke(); k.fillStyle = encre; k.textAlign = "center"; k.textBaseline = "middle"; let s = H * .56; do k.font = `${s}px ${POLICE}`; while (k.measureText(texte).width > L * .84 && (s -= 3) > 10); k.fillText(texte, L / 2, H / 2 + s * .05); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), allume ? new THREE.MeshBasicMaterial({ map: t, transparent: true }) : new THREE.MeshStandardMaterial({ map: t, roughness: .6, transparent: true })); m.position.set(x, y, z); m.rotation.y = cap; g.add(m);
  }
  const poser = (g: THREE.Object3D, nom: string, x: number, y: number, z: number, cap = 0, k = 1, solide = true) => { const m = M.meuble(nom, x, y, z, cap, k); g.add(m); if (solide) { m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m); solides.push({ x0: b.min.x, x1: b.max.x, y0: b.min.y, y1: b.max.y, z0: b.min.z, z1: b.max.z }); } return m; };
  const zone = (z0: number, z1: number, f: (g: THREE.Group, c: Chantier) => void) => { const g = new THREE.Group(), c = new Chantier(solides); f(g, c); g.add(c.finir()); groupe.add(g); zones.push({ g, z0, z1 }); };

  /* ── 1. Le couloir B ── */
  zone(Z.debut, Z.hall, (g, c) => {
    troncon(c, DEMI.couloir, Z.debut, Z.hall); cloison(c, DEMI.couloir, Z.debut + .4, -1.3, 1.3, 2.7);
    c.bloc(-.65, 0, Z.debut + .1, 1.26, 2.66, .16, "rouge", { r: .05 }); c.bloc(.65, 0, Z.debut + .1, 1.26, 2.66, .16, "rouge", { r: .05 }); c.bloc(0, 1.05, Z.debut - .03, 2.3, .12, .08, "gris", { solide: false }); // la porte d'entrée, fermée
    panneau(g, "FERMÉ", 0, 1.75, Z.debut - .02, 1.3, .4, "#fff0cf", "#c42c28", Math.PI);
    casiers(c, 1, DEMI.couloir, 4.8, 4, 0); casiers(c, 1, DEMI.couloir, -.6, 8, 3); casiers(c, -1, DEMI.couloir, -2.4, 5, 1); casiers(c, -1, DEMI.couloir, 5.6, 3, 4);
    fenetre(g, c, DEMI.couloir, 1.6); fenetre(g, c, DEMI.couloir, -8.2);
    poser(g, "desk", 2.55, 0, .75, -Math.PI / 2 + .25); poser(g, "chair", -1.5, 0, -3.4, 2.3, 1, false).rotation.x = 1.45; // chaise renversée
    poser(g, "trashcan", -2.9, 0, 3.2); poser(g, "pottedPlant", 2.9, 0, 6.1); poser(g, "books", 1.2, 0, -5.2, .7, 1, false); poser(g, "cardboardBoxClosed", 2.8, 0, -6.6, .3);
    c.bloc(-2.65, 0, -6.6, 1.1, .62, 1.1, "orange", { tenons: true }); c.bloc(-2.75, 0, -7.6, 1.1, 1.24, .9, "bleu", { tenons: true }); c.bloc(-2.6, 0, -5.55, .9, .34, .9, "vert", { tenons: true });
    panneau(g, "COULOIR B", 0, 3.75, Z.hall + .06, 2.6, .62, "#ffc928", "#28305e");
    lampe(g, 0, 4.4, 3.4, 0xffd9a0, 13, 8); lampe(g, 0, 4.4, -5.6, 0xffb765, 11, 8, 1);
  });
  cloisonHall();
  function cloisonHall(): void { const c = new Chantier(solides); cloison(c, DEMI.hall, Z.hall, -2.2, 2.2, 3.3); groupe.add(c.finir()); }

  /* ── 2. Le hall du lapin ── */
  zone(Z.hall - .4, Z.porte, (g, c) => {
    troncon(c, DEMI.hall, Z.hall, Z.porte, { tenons: false }); cloison(c, DEMI.hall, Z.porte, -PORTE.demi, PORTE.demi, PORTE.haut);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const x = s * (1.95 + j * 2), z = Z.hall - 1 - i * 2, k = (i + j) % 2 ? "sol2" : "sol"; c.bloc(x, -.02, z, 1.96, .04, 1.96, k, { r: 0, solide: false, ombre: false }); c.semer(x, 0, z, 2, 2, k); }
    // Le rail : une bande lisse, un repère tous les 50 cm
    c.bloc(0, -.03, -19.2, 1.5, .034, 9.6, "dalle", { r: 0, solide: false, ombre: false }); for (const s of [-1, 1]) c.bloc(s * .72, 0, -19.2, .07, .025, 9.6, "jaune", { r: 0, solide: false, ombre: false });
    for (const s of [-1, 1]) { c.bloc(s * (PORTE.demi + .16), 0, Z.porte + .1, .3, PORTE.haut + .14, .3, "violet", { r: .06, solide: false }); } c.bloc(0, PORTE.haut + .02, Z.porte + .1, PORTE.demi * 2 + .62, .3, .3, "violet", { r: .06, solide: false });
    casiers(c, 1, DEMI.hall, -12.2, 7, 2); casiers(c, -1, DEMI.hall, -19, 6, 5); fenetre(g, c, DEMI.hall, -15.6); fenetre(g, c, DEMI.hall, -23);
    poser(g, "bookcaseOpen", -4.7, 0, -10.75); poser(g, "bookcaseClosedDoors", -3.8, 0, -10.75); poser(g, "bench", 5.4, 0, -18.4, -Math.PI / 2); poser(g, "bench", 5.4, 0, -20, -Math.PI / 2); poser(g, "table", 4.6, 0, -22.6, .2); poser(g, "radio", 4.6, .66, -22.6, .5, 1, false); poser(g, "pottedPlant", -3.3, 0, -23.4); poser(g, "pottedPlant", 3.3, 0, -23.4); poser(g, "cardboardBoxOpen", 4.9, 0, -11, .4);
    lampe(g, -3.6, 4.4, -13, 0xff9d5c, 13, 9, 2); lampe(g, 3.6, 4.4, -20.5, 0x9a7bff, 15, 9);
  });

  /* ── 3. Le couloir effondré ── */
  const blocs: Lieu["blocs"] = []; let secours!: Lieu["secours"];
  zone(Z.porte - .4, Z.labo, (g, c) => {
    troncon(c, DEMI.couloir, Z.porte, Z.labo, { sol: false, murs: Z.porte - .4 }); sol(c, DEMI.couloir, Z.porte, Z.trou, true); sol(c, DEMI.couloir, Z.rebord, Z.labo, true);
    for (const s of [-1, 1]) c.bloc(s * (DEMI.couloir + .2), -7, (Z.trou + Z.rebord) / 2, .4, 7, Z.trou - Z.rebord, "plinthe", { r: 0, ombre: false }); for (const z of [Z.trou + .2, Z.rebord - .2]) c.bloc(0, -7, z, 6.8, 6.6, .4, "plinthe", { r: 0, ombre: false, solide: false });
    for (const z of [Z.trou, Z.rebord]) for (let i = 0; i < 9; i++) c.bloc(-3 + i * .75, -.02, z, .74, .06, .3, i % 2 ? "noir" : "jaune", { r: 0, solide: false, ombre: false });
    const fond = new THREE.Mesh(new THREE.PlaneGeometry(7, 15), new THREE.MeshBasicMaterial({ color: 0x5a2bd0, fog: false })); fond.rotation.x = -Math.PI / 2; fond.position.set(0, -7, (Z.trou + Z.rebord) / 2); g.add(fond);
    for (let i = 0; i < 5; i++) { const n = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 14), new THREE.MeshBasicMaterial({ color: 0x7a4dff, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); n.rotation.x = -Math.PI / 2; n.position.set(0, -6 + i * .85, (Z.trou + Z.rebord) / 2); g.add(n); }
    for (const s of SAUTS) { // chaque bloc est un objet à part : l'un d'eux bouge
      const k: Boite[] = [], b = new Chantier(k); b.bloc(0, -.5, 0, s.l, .5, s.p, s.c, { r: .07, tenons: true }); b.bloc(0, -.6, 0, s.l * .8, .1, s.p * .8, "blanc", { r: 0, solide: false, neon: true }); const m = b.finir(); m.position.set(s.x, s.y, s.z); g.add(m); const S = boite(s.x, s.y - .5, s.z, s.l, .5, s.p); solides.push(S); blocs.push({ m, s: S, x: s.x, va: s.va ?? 0, l: s.l }); const h = lueur(COULEURS[s.c]!, 2.6, .28); h.position.set(0, -.7, 0); m.add(h);
    }
    { const b = new Chantier([]); for (let i = 0; i < 14; i++) b.bloc((i % 2) * .1 - .05, -.12, Z.trou - .5 - i, 1.7, .12, .94, i % 2 ? "bois" : "orange", { r: .03 }); const p = b.finir(); p.visible = false; g.add(p); secours = { g: p, s: boite(0, -99, (Z.trou + Z.rebord) / 2, 1.7, .12, 14.4) }; solides.push(secours.s); }
    casiers(c, -1, DEMI.couloir, -42.2, 2, 1); panneau(g, "ATTENTION, SOL EFFONDRÉ", 0, 3.6, Z.trou + .1, 3.6, .55, "#ffc928", "#171a2b"); c.bloc(-1.5, 3.88, Z.trou + .1, .04, .74, .04, "gris", { r: 0, solide: false }); c.bloc(1.5, 3.88, Z.trou + .1, .04, .74, .04, "gris", { r: 0, solide: false });
    lampe(g, 0, 4.4, -26, 0x8fc4ff, 11, 7); lampe(g, 0, 4.4, -34.5, 0xb58cff, 17, 10); lampe(g, 0, 4.4, -42.6, 0xffc27a, 11, 7);
  });

  /* ── 4. Le labo photo ── */
  zone(Z.labo - .4, Z.salle, (g, c) => {
    troncon(c, DEMI.labo, Z.labo, Z.salle, { tenons: false }); cloison(c, DEMI.labo, Z.labo, -1.6, 1.6, 3.1);
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { const x = s * (1.95 + j * 2), z = Z.labo - 1 - i * 2, k = (i + j) % 2 ? "sol2" : "sol"; c.bloc(x, -.02, z, 1.96, .04, 1.96, k, { r: 0, solide: false, ombre: false }); c.semer(x, 0, z, 2, 2, k); }
    c.bloc(0, -.03, (Z.labo + Z.salle) / 2, 1.9, .034, Z.labo - Z.salle, "dalle", { r: 0, solide: false, ombre: false }); for (const s of [-1, 1]) c.bloc(s * .36, 0, -51.2, .07, .03, 8.4, "jaune", { r: 0, solide: false, ombre: false }); // le rail du chariot
    for (const s of [-1, 1]) c.bloc(s * 1.72, 0, Z.salle + .06, .24, 3.24, .3, "turquoise", { r: .05, solide: false }); c.bloc(0, 3.12, Z.salle + .06, 3.68, .24, .3, "turquoise", { r: .05, solide: false });
    // Paillasse : bacs de développement, agrandisseur, et des photos qui sèchent sur un fil
    for (const z of [-47.6, -49.4, -51.2]) poser(g, "table", 5.2, 0, z, Math.PI / 2); for (const [i, z] of [-47.4, -48.3, -49.6].entries()) { c.bloc(5.2, .66, z, .62, .1, .7, (["rouge", "blanc", "jaune"] as const)[i]!, { r: .03, solide: false }); c.bloc(5.2, .73, z, .5, .035, .58, "turquoise", { r: 0, solide: false, ombre: false }); }
    c.bloc(5.25, .66, -51.2, .5, .06, .6, "fonce", { r: .02, solide: false }); c.bloc(5.45, .7, -51.2, .08, .9, .08, "gris", { r: .02, solide: false }); c.bloc(5.2, 1.3, -51.2, .34, .36, .34, "rouge", { r: .05, solide: false }); c.bloc(5.2, 1.16, -51.2, .2, .16, .2, "fonce", { r: .03, solide: false });
    c.bloc(5.72, 2.62, -49.4, .02, .02, 5.4, "blanc", { r: 0, solide: false, ombre: false }); c.bloc(-5.72, 2.62, -51.2, .02, .02, 6.6, "blanc", { r: 0, solide: false, ombre: false });
    poser(g, "bookcaseOpen", -5.4, 0, -45.4, Math.PI / 2); poser(g, "bookcaseClosedDoors", -5.4, 0, -46.4, Math.PI / 2); poser(g, "cardboardBoxClosed", -5.3, 0, -57.4, .3); poser(g, "cardboardBoxOpen", 5, 0, -53.4, .5); poser(g, "chair", 4.1, 0, -48.4, 1.9); poser(g, "pottedPlant", 3, 0, -44.9); poser(g, "bench", 5.4, 0, -57.4, -Math.PI / 2);
    panneau(g, "LABO PHOTO", 0, 3.75, Z.labo + .06, 2.6, .62, "#c42c28", "#fff0cf"); panneau(g, "NE PAS ALLUMER", 0, 3.95, Z.salle + .06, 2.4, .42, "#28305e", "#ff9d8a");
    lampe(g, -3.4, 4.4, -47.4, 0xff4a38, 17, 10); lampe(g, 3.4, 4.4, -52, 0xff5a3c, 17, 10); lampe(g, 0, 4.4, -57.8, 0xb58cff, 14, 8);
  });

  /* ── 5. La salle de la vitre ── */
  zone(Z.salle - .4, Z.vitre - 10, (g, c) => {
    troncon(c, DEMI.salle, Z.salle, Z.vitre, { trouDroite: [SORTIE.z + SORTIE.demi, SORTIE.z - SORTIE.demi] }); cloison(c, DEMI.salle, Z.salle, -1.6, 1.6, 3.1);
    // Le mur du fond : vitre à gauche, règle au milieu, grille à droite
    const e = .3, z = Z.vitre - e / 2; const pan = (x0: number, x1: number, y0: number, y1: number, k: string) => c.bloc((x0 + x1) / 2, y0, z, x1 - x0, y1 - y0, e, k, { r: 0, solide: false, ombre: false });
    pan(-DEMI.salle, VITRE.x0, 0, HAUT, "mur"); pan(VITRE.x0, VITRE.x1, VITRE.haut, HAUT, "mur"); pan(VITRE.x1, GRILLE_X.x0, 0, HAUT, "mur"); pan(GRILLE_X.x0, GRILLE_X.x1, GRILLE_X.haut, HAUT, "mur"); pan(GRILLE_X.x1, DEMI.salle, 0, HAUT, "mur"); mur(-DEMI.salle, DEMI.salle, Z.vitre - .4, Z.vitre);
    for (const x of [VITRE.x0 - .06, VITRE.x1 - .03]) c.bloc(x, 0, Z.vitre + .06, .14, VITRE.haut + .1, .14, "turquoise", { r: .03, solide: false }); c.bloc((VITRE.x0 + VITRE.x1) / 2, VITRE.haut, Z.vitre + .06, VITRE.x1 - VITRE.x0 + .2, .14, .14, "turquoise", { r: .03, solide: false });
    for (let i = 0; i < 18; i++) c.bloc(REGLE + .02, i * .2, Z.vitre + .08, .24, .196, .16, i % 2 ? "blanc" : "rouge", { r: .02, solide: false }); // une brique = 20 cm
    for (let m = 1; m <= 3; m++) panneau(g, `${m} m`, REGLE + .36, m, Z.vitre + .02, .42, .24, "#28305e", "#ffffff");
    for (const s of [GRILLE_X.x0 - .06, GRILLE_X.x1 + .06]) c.bloc(s, 0, Z.vitre + .08, .2, GRILLE_X.haut + .12, .24, "jaune", { r: .04, solide: false }); c.bloc((GRILLE_X.x0 + GRILLE_X.x1) / 2, GRILLE_X.haut + .02, Z.vitre + .08, 2.24, .26, .26, "jaune", { r: .04, solide: false });
    // Derrière : une réserve noire
    c.bloc(0, -.4, Z.vitre - 5.3, 10, .4, 10, "noir", { r: 0, solide: false, ombre: false }); c.bloc(0, 0, Z.vitre - 10, 10, HAUT, .3, "noir", { r: 0, solide: false, ombre: false }); c.bloc(0, HAUT, Z.vitre - 5, 10, .3, 10, "noir", { r: 0, solide: false, ombre: false }); for (const s of [-5.1, 5.1]) c.bloc(s, 0, Z.vitre - 5, .3, HAUT, 10, "noir", { r: 0, solide: false, ombre: false }); c.bloc(1.3, 0, Z.vitre - 5, .2, HAUT, 9.4, "noir", { r: 0, solide: false, ombre: false });
    // Le poste de surveillance et la roue
    poser(g, "desk", ECRAN.x - .1, 0, ECRAN.z, Math.PI / 2); poser(g, "chair", -3.1, 0, -68.5, -1.2); poser(g, "computerKeyboard", ECRAN.x + .22, .77, ECRAN.z, Math.PI / 2, 1, false);
    c.bloc(ECRAN.x - .22, .77, ECRAN.z, .36, .9, 1.24, "fonce", { r: .07, solide: false }); c.bloc(ROUE.x, 0, ROUE.z, .7, .95, .7, "fonce", { r: .08 }); c.bloc(ROUE.x, .95, ROUE.z, .8, .1, .8, "jaune", { r: .04, solide: false });
    panneau(g, "SORTIE", DEMI.salle - .04, SORTIE.haut + .45, SORTIE.z, 1.5, .48, "#12a150", "#ffffff", -Math.PI / 2, true); panneau(g, "SURVEILLANCE", -DEMI.salle + .02, 2.5, ECRAN.z, 2, .42, "#28305e", "#8fe9ff", Math.PI / 2);
    casiers(c, 1, DEMI.salle, -67.4, 6, 3); casiers(c, -1, DEMI.salle, -60.8, 4, 0); poser(g, "bookcaseOpen", -4.5, 0, -73, Math.PI / 2); poser(g, "bookcaseClosedDoors", -4.5, 0, -72, Math.PI / 2); poser(g, "cardboardBoxClosed", -3.6, 0, -74.6, .5); poser(g, "cardboardBoxClosed", -3.5, .56, -74.6, .2, .8); poser(g, "table", 3.7, 0, -62.3, .1); poser(g, "books", 3.5, .66, -62.3, .5, 1, false); poser(g, "pottedPlant", -2.4, 0, -60.9);
    lampe(g, 0, 4.4, -63.2, 0x7be3ff, 15, 9); lampe(g, 2.7, 4.4, -72, 0xff8f5a, 9, 7, 1); const vert = lueur(0x35ff8a, 1.8, .35); vert.position.set(DEMI.salle - .3, SORTIE.haut + .45, SORTIE.z); g.add(vert); sources.push({ p: v(DEMI.salle - .8, 3, SORTIE.z), c: 0x3dff94, force: 4, portee: 5 });
  });

  /* ── Les étoiles à ramasser ── */
  const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .12 : .27; f[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } f.closePath();
  const forme = peindre(new THREE.ExtrudeGeometry(f, { depth: .06, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 2 }).center(), "jaune"), or = plastique.clone(); or.emissive.setHex(0xffb200); or.emissiveIntensity = .55;
  const etoiles = ETOILES.map(([x, y, z]) => { const m = new THREE.Mesh(forme, or), h = lueur(0xffc928, 1.3, .4); m.add(h); m.position.set(x, y, z); groupe.add(m); return m; });
  return { groupe, solides, sources, zones, blocs, secours, etoiles };
}

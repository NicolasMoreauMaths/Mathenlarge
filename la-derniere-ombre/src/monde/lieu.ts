import * as THREE from "three";
import { HAUT, PIECES, PORTES, PORTE_H, boite } from "../plan.ts";
import type { Boite, NomPorte, Piece } from "../plan.ts";
import { images, objet } from "./modeles.ts";
import type { Modeles } from "./modeles.ts";
import { GRAS, MAIN, POLICE } from "./outils.ts";
import { outillage } from "./pieces.ts";
import type { Casier, PorteMobile, Source } from "./pieces.ts";

export interface Lieu { groupe: THREE.Group; solides: Boite[]; sources: Source[]; zones: { g: THREE.Group; p: Piece }[]; portes: Record<NomPorte, PorteMobile>; casiers: Casier[]; chaises: THREE.Group[]; bascule: THREE.Object3D; tele: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> }

export function batir(M: Modeles): Lieu {
  const { solides, groupe, sources, zones, trouDe, lampe, mettre, plat, piece, poser, affiche, papier, pancarte, chaises, pupitre, batirPortes, rangerCasiers, rayonnages, D } = outillage(M, PIECES, PORTES);

  /* ── La classe B12 ── */
  piece("classe", [trouDe("classe", "x1")], (g, c, p) => {
    for (const x of [-11.4, -9.3, -7.2, -5.1]) for (const z of [.2, 1.8, 3.4, 5]) if (!(x === -7.2 && z === 5)) pupitre(g, c, x, z - .45);
    c.bloc(-8.5, .85, p.z1 + .03, 5.3, 1.5, .06, "bois2", { r: .02, solide: false }); c.bloc(-8.5, .8, p.z1 + .1, 5.3, .05, .14, "bois2", { r: 0, solide: false });
    poser(g, "desk", -11.6, 0, -2.2, 0); poser(g, "chairDesk", -11.7, 0, -3, .4, 1, false); poser(g, "bookcaseClosedDoors", -12.6, 0, .8, D); poser(g, "bookcaseOpen", -12.6, 0, 1.8, D); poser(g, "trashcan", -4.4, 0, -3.5); poser(g, "coatRackStanding", -2.8, 0, 5.5);
    for (const z of [3.8, -.6]) { // fenêtres : la nuit derrière
      c.bloc(p.x0 + .02, 1.05, z, .05, 1.6, 1.8, "blanc", plat); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 1.44), new THREE.MeshBasicMaterial({ color: 0x20364f, fog: false })); m.rotation.y = D; m.position.set(p.x0 + .055, 1.85, z); g.add(m); c.bloc(p.x0 + .06, 1.05, z, .05, 1.6, .06, "blanc", plat); c.bloc(p.x0 + .06, 1.82, z, .05, .06, 1.8, "blanc", plat); lampe(g, "lune", p.x0 + 1.4, z, 0x6d93cf, 5, 7, { y: 2.2, tube: false });
    }
    affiche(g, p.x1 - .01, 1.75, .8, .9, 1.2, -D, papier("page", (k, l, h) => { k.fillStyle = "#2b2f33"; k.textAlign = "center"; k.font = `${l * .13}px ${GRAS}`; k.fillText("SILENCE", l / 2, h * .17); k.beginPath(); k.ellipse(l / 2, h * .52, l * .26, h * .25, 0, 0, 7); k.fill(); k.fillStyle = "#c9bd99"; for (const s of [-1, 1]) { k.beginPath(); k.arc(l / 2 + s * l * .1, h * .47, l * .035, 0, 7); k.fill(); } k.fillStyle = "#2b2f33"; k.font = `${l * .085}px ${POLICE}`; k.fillText("Elle écoute.", l / 2, h * .92); }));
    affiche(g, -4.3, 1.8, p.z1 + .012, .75, 1, 0, papier("page", (k, l, h) => { k.fillStyle = "#30363a"; k.font = `${l * .1}px ${GRAS}`; k.textAlign = "center"; k.fillText("RÈGLEMENT", l / 2, h * .12); k.font = `${l * .068}px ${POLICE}`; k.textAlign = "left"; ["1. Je ne cours pas.", "2. Je ne crie pas.", "3. Je réponds", "    à l'appel.", "4. Je ne reste pas", "    après 18 h."].forEach((t, i) => k.fillText(t, l * .09, h * (.27 + i * .11))); }));
    lampe(g, "classe", -8, 2, 0xffd9a0, 0, 8, { vie: 0 });
  });

  /* ── Le couloir ── */
  const casiers: Lieu["casiers"] = [];
  piece("couloir", [trouDe("classe", "x0"), trouDe("local", "x1"), trouDe("feu", "z1")], (g, c, p) => {
    for (const s of [-1, 1]) { c.bloc(s * .66, 0, p.z0 - .06, 1.28, PORTE_H + .1, .1, "fer", { r: .02 }); c.bloc(s * .2, 1, p.z0 - .14, .06, .4, .06, "fonce", { r: .02, solide: false }); } for (let i = 0; i < 7; i++) c.bloc(-.27 + i * .09, 1.08 + (i % 2) * .05, p.z0 - .19, .1, .05, .05, "blanc", { r: .02, solide: false });
    affiche(g, 0, 1.75, p.z0 - .12, 1.1, .34, Math.PI, pancarte("FERMÉ LA NUIT", "#7d1f1b", "#e6dcc3"));
    casiers.push(...rangerCasiers(g, c, (i) => String(12 + i)));
    c.bloc(1.97, 1, 3.6, .05, 1.1, 1.7, "bois", { r: .01, solide: false }); affiche(g, 1.94, 1.55, 3.6, 1.6, 1, -D, (k, l, h) => { k.drawImage(images.get("carton")!, -l * .05, -h * .05, l * 1.1, h * 1.1); const f = (x: number, y: number, a: number, L: number, H: number, t: string[], n = "page") => { k.save(); k.translate(x * l, y * h); k.rotate(a); k.shadowColor = "rgba(0,0,0,.5)"; k.shadowBlur = 8; k.drawImage(images.get(n)!, -L / 2, -H / 2, L, H); k.shadowBlur = 0; k.fillStyle = "#2b2f33"; k.textAlign = "center"; k.font = `15px ${POLICE}`; t.forEach((s, i) => k.fillText(s, 0, -H / 2 + 26 + i * 20)); k.restore(); }; f(.17, .3, -.05, 118, 90, ["AVIS", "Un élève manque", "à l'appel."]); f(.8, .28, .06, 120, 84, ["Cantine", "Menu : purée"], "note"); f(.8, .74, -.04, 124, 100, ["3e B", "Photo de classe", "Qui est derrière ?"]); });
    poser(g, "bench", -1.65, 0, 1.4, D); poser(g, "trashcan", 1.7, 0, 1.6); poser(g, "pottedPlant", -1.6, 0, 6.4); poser(g, "cardboardBoxClosed", 1.55, 0, -11.2, .3); poser(g, "cardboardBoxOpen", -1.5, 0, -15.6, -.4); poser(g, "books", -.9, 0, -9.6, .8, 1, false); poser(g, "bench", -1.65, 0, -18, D); mettre(objet("extincteur", 1.86, .95, -14.6, 1, -D)); mettre(objet("extincteur", -1.86, .95, 3.6, 1, D));
    affiche(g, 1.99, 2.45, -19, 1.4, .3, -D, pancarte("LOCAL ÉLECTRIQUE", "#8b7422", "#15191c")); affiche(g, -1.99, 2.45, -2.6, .8, .28, D, pancarte("B12", "#2f5650", "#d8dcd2")); affiche(g, 0, 2.55, p.z1 + .012, 1.6, .34, 0, pancarte("HALL", "#2f5650", "#d8dcd2"));
    for (const [n, z] of [["c1", 3], ["c2", -5], ["c3", -12.5], ["c4", -19.5]] as const) lampe(g, n, 0, z, 0xdfe9c8, 9, 7.5, { vie: 0, tremble: n === "c3" ? 1 : 0 });
    lampe(g, "secours", 0, p.z1 + .5, 0x39d07a, 2.6, 5, { y: 2.85, tube: false }); affiche(g, 0, 2.86, p.z1 + .03, .5, .2, 0, (k, l, h) => { k.fillStyle = "#1c9c56"; k.fillRect(0, 0, l, h); k.fillStyle = "#eafff2"; k.font = `${h * .56}px ${GRAS}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("SORTIE", l / 2, h * .54); }, true);
  });

  /* ── Le local électrique ── */
  piece("local", [trouDe("local", "x0")], (g, c, p) => {
    mettre(objet("etagere", p.x1 - .3, 0, -17.35, 1, -D), [.5, 1.95, 1.3]); mettre(objet("gaz", p.x1 - .4, 0, -21, .9), [.55, 1.2, .55]); for (const [y, z, k] of [[.42, -17.1, 1], [.42, -17.62, 1], [1.13, -17.5, .9], [1.48, -17.1, .8]] as const) mettre(objet("bac", p.x1 - .3, y, z, k, D)); mettre(objet("tuyaux", p.x1 - .06, HAUT - 1, -18.6, [1, .95, .8], -D)); mettre(objet("extincteur", 2.55, .9, -20.2, 1, D)); for (const [z, k] of [[-20.3, "rouge"], [-20.45, "fonce"]] as const) c.bloc(p.x1 - .05, 0, z, .06, HAUT, .06, k, { r: .02, solide: false }); c.bloc(p.x1 - .06, 2.45, -19, .07, .07, 5, "fonce", { r: .02, solide: false }); c.bloc(4.4, 2.8, -19, .1, .1, 5, "fer", { r: .03, solide: false });
    poser(g, "cardboardBoxClosed", 3, 0, -21, .2); poser(g, "cardboardBoxClosed", 3.05, .5, -21, .6, .75, false); poser(g, "sideTableDrawers", 3, 0, -17, 0); poser(g, "bear", 3, .55, -17, .5, 1, false);
    lampe(g, "local", 4.4, -19, 0xff5b3a, 6, 6, { tremble: 1 });
  }, { mur: "fer", bas: "fonce" });

  /* ── Le hall ── */
  let bascule!: THREE.Object3D;
  piece("hall", [trouDe("feu", "z0"), trouDe("labo", "x0"), trouDe("cdi", "x1"), trouDe("sortie", "z1")], (g, c, p) => {
    c.bloc(4.7, 0, -26.6, 2.6, 1, .6, "bois2", { r: .03 }); c.bloc(4.7, 1, -26.6, 2.8, .06, .8, "bois", { r: .02, solide: false }); c.bloc(5.8, 0, -25.6, .5, 1, 1.4, "bois2", { r: .03 }); affiche(g, 4.7, .55, -26.91, 1.6, .4, Math.PI, pancarte("ACCUEIL", "#2f5650", "#d8dcd2")); poser(g, "chairDesk", 4.5, 0, -25.5, 2.6); poser(g, "lampSquareTable", 5.7, 1.06, -26.5, 0, 1, false);
    for (const x of [-3.2, 3.2]) for (const z of [-28.6, -34]) c.bloc(x, 0, z, .5, HAUT, .5, "mur", { r: .03 });
    poser(g, "bench", -6.4, 0, -27.4, D); poser(g, "pottedPlant", -6.4, 0, -25.1); poser(g, "pottedPlant", 6.3, 0, -37.3); poser(g, "bench", 6.4, 0, -34.6, -D); bascule = poser(g, "loungeChair", 1.2, 0, -31.8, .6); poser(g, "speaker", -6.5, 0, -37.4, .4); poser(g, "cardboardBoxOpen", 5.6, 0, -37, .3); mettre(objet("extincteur", -6.86, .95, -29.4, 1, D)); mettre(objet("chariot", -5.9, 0, -33.6, 1, .5), [.8, .95, .7]);
    affiche(g, p.x0 + .012, 2.45, -31.3, 1.3, .3, D, pancarte("LABO DE SVT", "#2f5650", "#d8dcd2")); affiche(g, p.x1 - .012, 2.45, -31.3, .8, .3, -D, pancarte("CDI", "#2f5650", "#d8dcd2")); affiche(g, 0, 2.52, p.z1 + .012, 1.9, .36, 0, pancarte("SORTIE DE NUIT", "#7d1f1b", "#e6dcc3"));
    for (const [n, x, z] of [["h1", -3, -27], ["h2", 3, -31], ["h3", -3, -35.6]] as const) lampe(g, n, x, z, 0xdfe9c8, 10, 9, { vie: 0, tremble: n === "h2" ? 1 : 0, tourne: true }); lampe(g, "accueil", 5.7, -26.6, 0xffb765, 5, 6, { y: 1.75, tube: false });
  });

  /* ── Le labo de SVT ── */
  piece("labo", [trouDe("labo", "x1")], (g, c, p) => {
    const L = .7867; for (const x of [-15, -10.6]) for (const z of [-28.4, -31.3]) { for (const i of [-1, 0, 1]) mettre(objet("comptoir", x + i * L, 0, z)); solides.push(boite(x, 0, z, 3 * L, .87, .84)); for (const s of [-.7, .7]) { c.bloc(x + s, .45, z + .85, .34, .05, .34, "bois", { r: .02, solide: false }); c.bloc(x + s, 0, z + .85, .06, .46, .06, "fer", { r: 0, solide: false }); } }
    for (let i = -4; i < 8; i++) mettre(objet(i ? "comptoir" : "comptoir_evier", -13.38 + i * L, 0, p.z1 + .43)); solides.push(boite(-12.2, 0, p.z1 + .43, 9.44, .87, .84));
    for (const [n, x, z, a] of [["microscope", -15.7, -28.3, .4], ["eprouvettes", -14.9, -28.5, .1], ["erlen", -14.3, -28.3, 0], ["erlen_petit", -14.1, -28.5, 0], ["becher", -10.2, -28.3, .6], ["ballon", -10.5, -28.55, 0], ["plaque", -11.3, -28.4, -.2], ["centrifugeuse", -10.9, -31.3, .15], ["flacon", -10.2, -31.2, 0], ["bec", -14.6, -31.2, 0], ["pissette", -15.4, -31.4, 1], ["microscope", -15.8, -36.3, .3], ["eprouvettes", -15, -36.35, 0], ["flacon", -14.4, -36.45, 0], ["erlen", -9.2, -36.4, 0], ["becher", -8.8, -36.3, 2], ["bec", -8.3, -36.4, 0]] as const) mettre(objet(n, x, .87, z, 1, a));
    mettre(objet("chariot", -8, 0, -33.8, 1, .1), [.6, .95, .85]); mettre(objet("gaz", -16.9, 0, -27, 1), [.6, 1.25, .6]); mettre(objet("extincteur", -7.54, .95, -28.6, 1, -D)); for (const [x, y] of [[-15.6, 1.6], [-14.8, 1.6], [-9.2, 1.6]] as const) { mettre(objet("armoire", x, y, p.z1 + .19)); for (const [n, d, e] of [["flacon", -.2, 0], ["erlen_petit", 0, 0], ["flacon", .2, 0], ["becher", -.12, .4], ["erlen", .15, .4]] as const) mettre(objet(n, x + d, y + .03 + e, p.z1 + .18, .8)); }
    poser(g, "bookcaseClosedDoors", -17, 0, -29, D); poser(g, "bookcaseOpen", -17, 0, -30.2, D); poser(g, "trashcan", -7.9, 0, -36); poser(g, "sideTableDrawers", -7.8, 0, -27, -D);
    affiche(g, -10, 1.8, p.z0 - .012, 1, 1.4, Math.PI, papier("page", (k, l, h) => { k.strokeStyle = "#7d1f1b"; k.lineWidth = 4; k.beginPath(); k.ellipse(l / 2, h * .48, l * .34, h * .2, 0, 0, 7); k.stroke(); k.fillStyle = "#26302e"; k.beginPath(); k.arc(l / 2, h * .48, l * .16, 0, 7); k.fill(); k.textAlign = "center"; k.font = `${l * .11}px ${GRAS}`; k.fillText("L'ŒIL", l / 2, h * .14); k.font = `${l * .062}px ${POLICE}`; k.fillText("Il s'habitue au noir.", l / 2, h * .83); k.fillText("Elle aussi.", l / 2, h * .9); }));
    lampe(g, "labo", -12.4, -33, 0x9fd6c0, 7, 8, { tremble: 1, tourne: true }); lampe(g, "labo2", -12.4, -28.4, 0x9fd6c0, 5, 7, { tourne: true });
  }, { mur: "blanc", bas: "bas" });

  /* ── Le CDI ── */
  let tele!: Lieu["tele"];
  piece("cdi", [trouDe("cdi", "x0")], (g, c, p) => {
    rayonnages(c, [10.7, 13.3, 15.9], [[-26.6, -30.2], [-32.4, -36.4]]);
    poser(g, "desk", 18.6, 0, -26, -D); poser(g, "chairDesk", 17.8, 0, -26.1, 1.9, 1, false); poser(g, "table", 9.1, 0, -34.6, 0); poser(g, "chair", 9.1, 0, -33.9, Math.PI, 1, false); poser(g, "books", 9, .55, -34.6, .3, 1, false); poser(g, "sideTableDrawers", 8.2, 0, -37.5, 0); const t = poser(g, "televisionVintage", 8.2, .5, -37.5, Math.PI, 1, false); t.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(t);
    tele = new THREE.Mesh(new THREE.PlaneGeometry((b.max.x - b.min.x) * .57, (b.max.y - b.min.y) * .72), new THREE.MeshBasicMaterial({ color: 0x9fb8c8 })); tele.position.set(b.min.x + (b.max.x - b.min.x) * .385, b.min.y + (b.max.y - b.min.y) * .57, b.max.z + .008); g.add(tele);
    poser(g, "pottedPlant", 18.9, 0, -37.4); poser(g, "loungeChair", 8.3, 0, -26, 2.4); affiche(g, p.x0 + .012, 1.8, -28, 1, .7, D, papier("note", (k, l, h) => { k.fillStyle = "#26302e"; k.textAlign = "center"; k.font = `${h * .15}px ${GRAS}`; k.fillText("AU CDI,", l / 2, h * .3); k.fillText("ON CHUCHOTE", l / 2, h * .5); k.font = `${h * .1}px ${POLICE}`; k.fillText("Pas besoin de crier. Elle entend.", l / 2, h * .76); }));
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

  return { groupe, solides, sources, zones, portes: batirPortes(), casiers, chaises, bascule, tele };
}

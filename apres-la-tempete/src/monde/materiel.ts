import * as THREE from "three";
import { PONT } from "../plan.ts";
import { boite, maille, souder, tige, v3 } from "./outils.ts";
import type { Matieres } from "./matieres.ts";

/** Mire de géomètre : 2 m, un trait par décimètre, chiffres lisibles de loin. */
function mire(): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = 128; c.height = 2048; const x = c.getContext("2d")!, dm = 2048 / 20;
  x.fillStyle = "#f1eee4"; x.fillRect(0, 0, 128, 2048);
  for (let i = 0; i < 20; i++) { const y = 2048 - (i + 1) * dm; x.fillStyle = i < 10 ? "#c3261c" : "#16181a"; x.fillRect(i % 2 ? 0 : 74, y, 54, dm); for (let k = 0; k < 10; k += 2) x.fillRect(58, y + k * dm / 10, 12, dm / 10); }
  x.textAlign = "center"; x.font = "bold 58px Arial, sans-serif";
  for (let i = 1; i < 20; i++) { const y = 2048 - i * dm; x.fillStyle = i < 10 ? "#c3261c" : "#16181a"; x.fillText(i % 10 ? String(i) : "1 m", i % 2 ? 98 : 30, y + 74 - dm * .02, 60); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export interface Materiel {
  groupe: THREE.Group; caisse: THREE.Group; valise: THREE.Object3D[]; appareil: THREE.Group; lunette: THREE.Group; ruban: THREE.Mesh; crochet: THREE.Object3D; mireObj: THREE.Mesh;
  tendre: (x: number, z: number) => void; placerAppareil: (x: number, z: number, h: number, cap: number) => void;
}

export function construireMateriel(m: Matieres): Materiel {
  const G = new THREE.Group(), bois = m.matiere("bois", { taches: .4 }), clair = m.matiere("bois", { couleur: 0xffe2ae, taches: .2 }), noir = m.uni(0x15181a, { rugosite: .45, taches: .2 }), jaune = m.uni(0xe0a410, { rugosite: .42, taches: .25 }), acier = m.uni(0x9aa3a6, { rugosite: .3, metal: .9, taches: .4 }), vert = m.uni(0x3e5b46, { rugosite: .45, taches: .35 }), rougeP = m.uni(0xb5261a, { rugosite: .5, taches: .4 });

  // La prise au sol : le point de départ de toutes les mesures
  const cercle = maille(new THREE.RingGeometry(.3, .4, 48).rotateX(-Math.PI / 2), m.uni(0xe2ac12, { rugosite: .75, taches: .9 }), 0, PONT + .004, 0, false); G.add(cercle);
  for (let i = 0; i < 4; i++) { const o = maille(new THREE.PlaneGeometry(.055, .22).rotateX(-Math.PI / 2).translate(0, 0, .5), cercle.material as THREE.Material, 0, PONT + .004, 0, false); o.rotation.y = i * Math.PI / 2; G.add(o); }
  G.add(maille(new THREE.CylinderGeometry(.2, .22, .03, 32), acier, 0, PONT + .012, 0), maille(new THREE.CylinderGeometry(.075, .08, .05, 24), noir, 0, PONT + .03, 0), maille(new THREE.TorusGeometry(.075, .012, 8, 28).rotateX(Math.PI / 2), acier, 0, PONT + .055, 0));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; G.add(maille(new THREE.CylinderGeometry(.013, .013, .012, 6), acier, Math.sin(a) * .16, PONT + .03, Math.cos(a) * .16)); }

  // La mire, debout sur son trépied, tout contre la prise
  const mm = new THREE.MeshStandardMaterial({ map: mire(), roughness: .6 }), cotes = m.uni(0xe9e5da, { taches: .1 }), mireObj = maille(new THREE.BoxGeometry(.11, 2, .035), mm, -.62, PONT + 1, -.12); (mireObj as THREE.Mesh).material = [cotes, cotes, cotes, cotes, mm, cotes] as unknown as THREE.Material; G.add(mireObj);
  for (const a of [.5, 2.6, 4.7]) G.add(tige(v3(-.62 + Math.sin(a) * .34, PONT, -.17 + Math.cos(a) * .34), v3(-.62, PONT + .85, -.155), .011, noir, 6));

  // Caisse de matériel, à l'entrée de la jetée
  const caisse = new THREE.Group(); caisse.position.set(1.55, PONT, 86.6); caisse.rotation.y = -.5; G.add(caisse);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) caisse.add(maille(boite(1, .13, .025, 1.1, i * .3), bois, 0, .09 + i * .145, s * .3), maille(boite(.025, .13, .58, 1.1, i * .4), bois, s * .49, .09 + i * .145, 0)); caisse.add(maille(boite(1.02, .03, .64, 1.1), bois, 0, .6, 0));
  souder(caisse); const valise = new THREE.Group(); valise.position.y = .615; caisse.add(valise); valise.add(maille(new THREE.BoxGeometry(.46, .2, .34), jaune, -.2, .1, 0), maille(new THREE.BoxGeometry(.47, .012, .35), noir, -.2, .13, 0), maille(new THREE.TorusGeometry(.055, .012, 6, 14, Math.PI), noir, -.2, .2, 0));
  valise.add(maille(new THREE.CylinderGeometry(.12, .12, .05, 28), jaune, .25, .035, .05), maille(new THREE.CylinderGeometry(.05, .05, .06, 18), noir, .25, .04, .05));
  const pieds: THREE.Object3D[] = [];
  for (let i = 0; i < 3; i++) { const o = tige(v3(.46 + i * .05, .0, .42), v3(.4 + i * .03, 1.35, .3), .02, clair); caisse.add(o); pieds.push(o); }

  souder(valise);

  // Le théodolite : trépied en bois, cercle, lunette
  const appareil = new THREE.Group(); appareil.visible = false; G.add(appareil);
  const jambes = new THREE.Group(), tete = new THREE.Group(), lunette = new THREE.Group(); appareil.add(jambes, tete); tete.add(lunette);
  tete.add(maille(new THREE.CylinderGeometry(.085, .095, .025, 28), noir, 0, -.2, 0), maille(new THREE.CylinderGeometry(.062, .075, .05, 28), acier, 0, -.165, 0), maille(new THREE.CylinderGeometry(.07, .07, .035, 28), vert, 0, -.125, 0));
  for (const s of [-1, 1]) tete.add(maille(new THREE.BoxGeometry(.026, .19, .075), vert, s * .066, -.02, 0)); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; tete.add(maille(new THREE.CylinderGeometry(.013, .013, .045, 12), acier, Math.sin(a) * .07, -.165, Math.cos(a) * .07)); }
  lunette.add(maille(new THREE.CylinderGeometry(.027, .031, .2, 22).rotateX(Math.PI / 2), vert, 0, 0, -.01), maille(new THREE.CylinderGeometry(.034, .034, .03, 22).rotateX(Math.PI / 2), noir, 0, 0, -.12), maille(new THREE.CylinderGeometry(.017, .02, .05, 18).rotateX(Math.PI / 2), noir, 0, 0, .115), maille(new THREE.CylinderGeometry(.056, .056, .012, 32).rotateZ(Math.PI / 2), acier, .05, 0, 0), maille(new THREE.CylinderGeometry(.019, .019, .13, 18).rotateZ(Math.PI / 2), noir, 0, 0, 0));
  souder(tete, [lunette]); souder(lunette);
  const placerAppareil = (x: number, z: number, h: number, cap: number) => {
    appareil.position.set(x, PONT, z); appareil.visible = true; tete.position.y = h; tete.rotation.y = cap; jambes.clear();
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5, r = .46, p = v3(Math.sin(a) * r, 0, Math.cos(a) * r), t = v3(Math.sin(a) * .075, h - .215, Math.cos(a) * .075), c = v3(Math.cos(a) * .028, 0, -Math.sin(a) * .028), mi = p.clone().lerp(t, .42); jambes.add(tige(p, mi.clone().lerp(t, .1), .014, clair)); for (const s of [-1, 1]) jambes.add(tige(mi.clone().lerp(p, .2).addScaledVector(c, s * .8), t.clone().addScaledVector(c, s), .011, clair, 6)); jambes.add(maille(new THREE.BoxGeometry(.075, .035, .04), acier, mi.x, mi.y, mi.z), tige(p, p.clone().lerp(t, .05), .017, acier)); }
    jambes.add(tige(v3(0, h - .23, 0), v3(0, .16, 0), .0022, noir, 4), maille(new THREE.ConeGeometry(.017, .07, 12).rotateX(Math.PI), m.uni(0xb08a45, { metal: .9, rugosite: .3 }), 0, .125, 0));
  };

  // Ruban du mètre : posé à plat sur le quai, il part du centre de la prise
  const rt = document.createElement("canvas"); rt.width = 512; rt.height = 32; const rx = rt.getContext("2d")!; rx.fillStyle = "#e9b51c"; rx.fillRect(0, 0, 512, 32); rx.fillStyle = "#1b1b1b"; for (let i = 0; i < 100; i++) rx.fillRect(i * 5.12, 0, 1.4, i % 10 ? (i % 5 ? 8 : 12) : 20); rx.fillStyle = "#b3201a"; rx.fillRect(0, 0, 5, 32);
  const rtex = new THREE.CanvasTexture(rt); rtex.wrapS = THREE.RepeatWrapping; rtex.colorSpace = THREE.SRGBColorSpace; rtex.anisotropy = 8;
  const ruban = maille(new THREE.PlaneGeometry(1, .032).rotateX(-Math.PI / 2).translate(.5, 0, 0), new THREE.MeshStandardMaterial({ map: rtex, roughness: .5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), 0, PONT + .014, 0, false); ruban.visible = false; ruban.frustumCulled = false; G.add(ruban);
  const crochet = maille(new THREE.BoxGeometry(.05, .03, .04), rougeP, 0, PONT + .06, 0); crochet.visible = false; G.add(crochet);
  const tendre = (x: number, z: number) => { const d = Math.max(.01, Math.hypot(x, z)); ruban.scale.x = d; rtex.repeat.x = d; ruban.rotation.y = Math.atan2(-z, x); ruban.visible = crochet.visible = true; };
  return { groupe: G, caisse, valise: [valise, ...pieds], appareil, lunette, ruban, crochet, mireObj, tendre, placerAppareil };
}

/** Le câble : une ligne de points tirée depuis la poulie, avec sa fiche au bout. */
export class Cable {
  readonly groupe = new THREE.Group();
  readonly bout = new THREE.Vector3();
  private fiche = new THREE.Group();
  private mat: THREE.Material;
  private maille: THREE.Mesh | null = null;
  constructor(m: Matieres) {
    this.mat = m.uni(0x101214, { rugosite: .5, taches: .1 }); const acier = m.uni(0xb9bfc0, { rugosite: .25, metal: .9 }), orange = m.uni(0xd3541a, { rugosite: .5 });
    this.fiche.add(maille(new THREE.CylinderGeometry(.045, .032, .13, 18), orange, 0, .145, 0), maille(new THREE.CylinderGeometry(.05, .05, .05, 18), this.mat, 0, .06, 0), maille(new THREE.CylinderGeometry(.034, .034, .05, 18), acier, 0, .02, 0)); this.groupe.add(this.fiche);
  }
  /** Déroule `l` mètres depuis `haut` ; au-delà du sol, le reste s'enroule par terre. */
  dessiner(haut: THREE.Vector3, l: number, t: number, vent: number): void {
    const chute = haut.y - PONT, pts: THREE.Vector3[] = [], pend = Math.min(l, chute - .02), osc = vent * Math.min(1, l / 12);
    const libre = l < chute - .01, dx = libre ? Math.sin(t * 1.13) * .1 * osc + Math.sin(t * .47) * .07 * osc : 0, dz = libre ? Math.sin(t * .9 + 1) * .06 * osc : 0;
    for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(v3(haut.x + dx * u * u + (libre ? 0 : Math.sin(u * Math.PI) * Math.sin(t * 1.7) * .035 * vent), haut.y - pend * u, haut.z + dz * u * u)); }
    const reste = l - chute;
    if (reste > .02) { const tours = Math.min(reste, 34) / 2.1, n = Math.ceil(tours * 14); for (let i = 1; i <= n; i++) { const a = i / 14 * 6.283, r = Math.min(i / 9, 1) * (.3 + .07 * Math.sin(i * .37) + .05 * Math.sin(i * 1.1)); pts.push(v3(haut.x + .12 + Math.sin(a) * r, PONT + .03 + i / n * Math.min(.34, tours * .035) + .01 * Math.sin(i * 2.3), haut.z + .1 + Math.cos(a) * r - .1)); } }
    this.maille?.geometry.dispose(); if (this.maille) this.groupe.remove(this.maille);
    this.maille = maille(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 4, .017, 7), this.mat); this.groupe.add(this.maille);
    const f = pts.at(-1)!; this.bout.copy(f); this.fiche.position.copy(f); this.fiche.position.y -= .02; this.fiche.rotation.set(0, 0, reste > .02 ? 1.45 : dx * .4);
  }
}

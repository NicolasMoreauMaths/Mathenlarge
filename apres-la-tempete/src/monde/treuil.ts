import * as THREE from "three";
import { TREUIL } from "../plan.ts";
import { maille, souder, tige, v3 } from "./outils.ts";
import type { Matieres } from "./matieres.ts";

export interface Treuil { groupe: THREE.Group; regler: (longueur: number) => void; frein: (serre: number) => void }

/** Le treuil à main : on tourne la manivelle, le compteur affiche la longueur déroulée depuis la poulie. */
export function construireTreuil(m: Matieres, poulie: THREE.Vector3): Treuil {
  const G = new THREE.Group(), axe = .84, { x: X, z: Z } = TREUIL; G.position.set(X, 0, Z);
  const jaune = m.uni(0xd9a514, { rugosite: .42, taches: .55 }), noir = m.uni(0x0d0f10, { rugosite: .55, taches: .2 }), acier = m.uni(0x9aa3a6, { rugosite: .28, metal: .9, taches: .4 }), bois = m.matiere("bois", { couleur: 0xe0b07a, taches: .3 }), rouge = m.uni(0xa3231a, { rugosite: .4, taches: .3 });
  // Bâti : deux flasques en A, entretoises, boulons
  for (const x of [-.33, .33]) {
    G.add(tige(v3(x, 0, -.26), v3(x, axe + .02, -.03), .028, jaune, 10), tige(v3(x, 0, .26), v3(x, axe + .02, .03), .028, jaune, 10), tige(v3(x, .32, -.18), v3(x, .32, .18), .018, jaune, 8));
    G.add(maille(new THREE.CylinderGeometry(.075, .075, .05, 22).rotateZ(Math.PI / 2), jaune, x, axe, 0)); for (const z of [-.26, .26]) G.add(maille(new THREE.BoxGeometry(.13, .022, .12), jaune, x, .011, z), maille(new THREE.CylinderGeometry(.013, .013, .02, 6), acier, x, .03, z));
  }
  G.add(tige(v3(-.33, .32, .17), v3(.33, .32, .17), .018, jaune), tige(v3(-.33, .32, -.17), v3(.33, .32, -.17), .018, jaune));
  // Tambour et spires de câble
  const tambour = new THREE.Group(), spires = new THREE.Group(); tambour.position.y = axe; G.add(tambour); tambour.add(spires);
  tambour.add(maille(new THREE.CylinderGeometry(.09, .09, .54, 22).rotateZ(Math.PI / 2), acier)); for (const x of [-.26, .26]) { tambour.add(maille(new THREE.CylinderGeometry(.25, .25, .018, 36).rotateZ(Math.PI / 2), jaune, x, 0, 0)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; tambour.add(maille(new THREE.CylinderGeometry(.028, .028, .021, 12).rotateZ(Math.PI / 2), noir, x, Math.sin(a) * .185, Math.cos(a) * .185)); } }
  for (let i = 0; i < 14; i++) spires.add(maille(new THREE.TorusGeometry(.15, .0185, 8, 30).rotateY(Math.PI / 2), noir, -.235 + i * .0362, 0, 0)); souder(spires); souder(tambour, [spires]);
  // Manivelle, à main droite de celui qui regarde la mer
  const manivelle = new THREE.Group(); manivelle.position.set(-.4, axe, 0); G.add(manivelle);
  manivelle.add(maille(new THREE.CylinderGeometry(.024, .024, .14, 14).rotateZ(Math.PI / 2), acier, .03, 0, 0), maille(new THREE.BoxGeometry(.022, .34, .042), acier, -.045, .15, 0), maille(new THREE.CylinderGeometry(.012, .012, .2, 10).rotateZ(Math.PI / 2), acier, -.14, .3, 0), maille(new THREE.CylinderGeometry(.024, .02, .14, 16).rotateZ(Math.PI / 2), bois, -.155, .3, 0)); souder(manivelle);
  // Frein à levier
  const levier = new THREE.Group(); levier.position.set(.4, axe - .02, 0); levier.add(tige(v3(0, 0, 0), v3(.02, .36, 0), .012, acier, 8), maille(new THREE.SphereGeometry(.03, 16, 12), rouge, .02, .38, 0)); souder(levier); G.add(levier);
  // Compteur mécanique
  const c = document.createElement("canvas"); c.width = 512; c.height = 176; const x = c.getContext("2d")!, t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const boitier = new THREE.Group(); boitier.position.set(0, axe + .4, -.02); boitier.rotation.set(-.62, Math.PI, 0, "YXZ"); G.add(boitier); boitier.add(maille(new THREE.BoxGeometry(.4, .17, .07), noir), maille(new THREE.PlaneGeometry(.36, .124), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false }), 0, 0, .0365, false));
  for (const s of [-.17, .17]) G.add(tige(v3(s, axe + .36, .02), v3(s * 1.9, axe + .03, .02), .012, jaune, 8));
  let vu = "";
  const regler = (l: number) => {
    tambour.rotation.x = manivelle.rotation.x = l * Math.PI * 2 / .95 + .35; spires.scale.set(1, .72 + .62 * (1 - l / 45), .72 + .62 * (1 - l / 45));
    const s = l.toFixed(1).padStart(4, "0"); if (s === vu) return; vu = s; x.fillStyle = "#15181a"; x.fillRect(0, 0, 512, 176); x.textAlign = "center"; x.textBaseline = "middle"; x.font = "bold 118px Arial, sans-serif";
    [s[0]!, s[1]!, s[3]!].forEach((n, i) => { const cx = 74 + i * 124 + (i === 2 ? 34 : 0), g = x.createLinearGradient(0, 16, 0, 160), d = i === 2; for (const [k, v] of [[0, .45], [.3, 1], [.7, 1], [1, .45]] as const) g.addColorStop(k, d ? `rgb(${190 * v},${48 * v},${36 * v})` : `rgb(${240 * v},${236 * v},${222 * v})`); x.fillStyle = g; x.fillRect(cx - 54, 16, 108, 144); x.fillStyle = d ? "#fff" : "#14181a"; x.fillText(n, cx, 93); });
    x.fillStyle = "#f0ecdf"; x.beginPath(); x.arc(273, 146, 9, 0, 7); x.fill(); x.fillRect(277, 146, 5, 18); x.font = "bold 74px Arial, sans-serif"; x.fillText("m", 455, 104); t.needsUpdate = true;
  };
  // Câble tendu du tambour à la poulie
  const fil = tige(v3(.12, axe + .19, .02), poulie.clone().sub(v3(X, 0, Z)).setY(2.25), .0165, noir, 7); G.add(fil);
  regler(0); return { groupe: G, regler, frein: (s) => { levier.rotation.x = -.5 + s * .95; } };
}

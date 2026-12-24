// Ce qui aide à jouer : case choisie, coups possibles, prises, dernier coup, échec, indice, curseur du clavier.
import { CanvasTexture, GreaterDepth, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";

const dessin = f => { const c = document.createElement("canvas"); c.width = c.height = 256; f(c.getContext("2d")); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
const aplat = (coul, bord) => dessin(x => { x.fillStyle = coul; x.fillRect(0, 0, 256, 256); if (bord) { x.strokeStyle = bord; x.lineWidth = 16; x.strokeRect(8, 8, 240, 240); } });
const DESSINS = {
  dernier: () => aplat("rgba(240,188,70,.62)", "rgba(255,214,110,.55)"),
  choisie: () => aplat("rgba(222,112,40,.66)", "rgba(255,196,140,.95)"),
  coup: () => dessin(x => { x.beginPath(); x.arc(128, 128, 43, 0, 7); x.fillStyle = "rgba(58,26,8,.82)"; x.fill(); x.lineWidth = 11; x.strokeStyle = "rgba(255,240,208,.95)"; x.stroke(); }),
  prise: () => dessin(x => { x.fillStyle = "rgba(196,58,30,.42)"; x.fillRect(0, 0, 256, 256); x.lineWidth = 17; x.strokeStyle = "rgba(196,48,24,.98)"; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.stroke(); x.lineWidth = 5; x.strokeStyle = "rgba(255,232,205,.95)"; x.beginPath(); x.arc(128, 128, 121, 0, 7); x.stroke(); }),
  echec: () => dessin(x => { x.fillStyle = "rgba(214,40,28,.6)"; x.fillRect(0, 0, 256, 256); const g = x.createRadialGradient(128, 128, 50, 128, 128, 150); g.addColorStop(0, "rgba(255,60,40,0)"); g.addColorStop(1, "rgba(255,40,24,.95)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }),
  indice: () => aplat("rgba(255,214,70,.5)", "rgba(255,221,84,1)"),
  curseur: () => dessin(x => { x.lineWidth = 26; x.strokeStyle = "rgba(20,60,120,.95)"; x.strokeRect(13, 13, 230, 230); x.lineWidth = 10; x.strokeStyle = "#fff"; x.strokeRect(13, 13, 230, 230); }),
  vise: () => dessin(x => { x.lineWidth = 20; x.strokeStyle = "rgba(255,246,220,.95)"; x.strokeRect(10, 10, 236, 236); }),
};
const ORDRE = ["dernier", "indice", "echec", "choisie", "prise", "coup", "vise", "curseur"];

export class Marques {
  constructor(groupe) {
    this.g = groupe; this.geo = new PlaneGeometry(.985, .985); this.geo.rotateX(-Math.PI / 2); this.mat = {}; this.libres = {}; this.vus = [];
    for (const n of ORDRE) {
      const k = ORDRE.indexOf(n), o = { map: DESSINS[n](), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1 - k, polygonOffsetUnits: -1 - k };
      this.mat[n] = [new MeshBasicMaterial(o)];
      // un point caché derrière une grande pièce se devine encore à travers elle
      if (n === "coup" || n === "curseur" || n === "vise") this.mat[n].push(new MeshBasicMaterial({ ...o, opacity: .3, depthFunc: GreaterDepth }));
      this.libres[n] = [];
    }
  }
  /** liste : [["coup", 36], …] */
  montre(liste) {
    for (const [n, m] of this.vus) { m.visible = false; this.libres[n].push(m); } this.vus = [];
    for (const [n, i] of liste) {
      let m = this.libres[n].pop();
      if (!m) { m = new Group(); this.mat[n].forEach(x => { const q = new Mesh(this.geo, x); q.renderOrder = 1 + ORDRE.indexOf(n); m.add(q); }); this.g.add(m); }
      m.visible = true; m.position.set(i % 8 - 3.5, .004, Math.floor(i / 8) - 3.5); this.vus.push([n, m]);
    }
  }
}

/** Le sol de chaque quartier : sa matière, sa bordure, et ce qui pousse là où le plateau s'arrête. */
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
type Sorte = "pave" | "bois" | "herbe" | "beton" | "terre" | "metal";
interface Habit { mur: string; detail: string; verre: string; accent: string; lueur: number }
export interface Sol { sorte: Sorte; tons: string[]; bord: string; socle: string; eau?: string; quai?: string; objets: [string, number][]; habits: Habit[]; densite: number; obstacle: string }
const uni = (k: string, d = k): Habit => ({ mur: k, detail: d, verre: d, accent: d, lueur: 0 });
export const SOLS: Record<string, Sol> = {
  matin: { sorte: "pave", tons: ["#fdfcf9", "#e9edf5", "#e3e9f3"], bord: "#ffffff", socle: "#c3cbd9", eau: "#7cc7ec", quai: "#dbe2ec", objets: [], habits: [uni("#ffffff", "#c9d3e2")], densite: 0, obstacle: "water-tower" },
  canal: { sorte: "bois", tons: ["#f3e6cf", "#e6d3b3", "#e0cba8"], bord: "#a9764a", socle: "#8a5d3a", eau: "#2fa6cf", quai: "#efe3cd", objets: [], habits: [uni("#c98d55")], densite: 0, obstacle: "shipping-container-b" },
  midi: { sorte: "herbe", tons: ["#d6eeb4", "#c8e6a2", "#cfeaab"], bord: "#f4ead2", socle: "#a8835a", objets: [["tree-small", .75], ["planter", .4], ["tree-small", .6]], habits: [uni("#c98d55")], densite: 7, obstacle: "tree-large" },
  brume: { sorte: "beton", tons: ["#dfe5ed", "#d3dbe5", "#d9e0e9"], bord: "#f0b429", socle: "#6b7a90", eau: "#5f83a6", quai: "#8a97a8", objets: [], habits: [uni("#d2663a")], densite: 0, obstacle: "shipping-container-c" },
  soir: { sorte: "terre", tons: ["#ffe9d2", "#fbdcc0", "#f7e2cb"], bord: "#e8894f", socle: "#a8563a", objets: [["construction-cone", .36], ["construction-barrier", .4]], habits: [uni("#ff7a2e", "#ffffff")], densite: 5, obstacle: "water-tower" },
  nuit: { sorte: "metal", tons: ["#6a74c4", "#5d67b6", "#636dbd"], bord: "#ffc21a", socle: "#1f2560", objets: [], habits: [uni("#5a63b8")], densite: 0, obstacle: "solar-panel-landscape-group" },
  verre: { sorte: "metal", tons: ["#eef6fb", "#dfeaf6", "#f3e8f4"], bord: "#7fc9dc", socle: "#8f8fc4", eau: "#a8e0ec", quai: "#d3dcf0", objets: [], habits: [uni("#7fd3df", "#ffb3c4")], densite: 0, obstacle: "immeuble-h" },
  moulin: { sorte: "terre", tons: ["#fbe7b0", "#f3d993", "#f7e0a2"], bord: "#c98d55", socle: "#8a6a3a", objets: [["tree-small", .7], ["fence-low", .3], ["planter", .4]], habits: [uni("#c98d55")], densite: 6, obstacle: "water-tower" },
};
/** Une plaque aux coins ronds, posée sous la surface de jeu. */
function plaque(w: number, d: number, x = 0, z = 0, k = .07, haut = 0): T.BufferGeometry {
  const f = new T.Shape(), a = w / 2, b = d / 2; f.moveTo(-a + k, -b); f.lineTo(a - k, -b); f.quadraticCurveTo(a, -b, a, -b + k); f.lineTo(a, b - k); f.quadraticCurveTo(a, b, a - k, b); f.lineTo(-a + k, b); f.quadraticCurveTo(-a, b, -a, b - k); f.lineTo(-a, -b + k); f.quadraticCurveTo(-a, -b, -a + k, -b);
  const g = new T.ExtrudeGeometry(f, { depth: .5, bevelEnabled: true, bevelSize: .015, bevelThickness: .02, bevelSegments: 1, curveSegments: 3 }); g.rotateX(-Math.PI / 2); g.translate(x, -.52 + haut, z); return g;
}
export function dalle(s: Sorte): T.BufferGeometry {
  const g = s === "bois" ? mergeGeometries([-.309, 0, .309].map((z) => plaque(.92, .272, 0, z, .012)))! : s === "pave" ? plaque(.94, .94) : s === "beton" ? plaque(.96, .96, 0, 0, .02) : s === "metal" ? plaque(.93, .93, 0, 0, .16) : s === "herbe" ? plaque(.97, .97, 0, 0, .12) : plaque(.94, .94, 0, 0, .04);
  return g;
}

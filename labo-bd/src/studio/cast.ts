// La distribution : chaque personnage est un modèle libre de Quaternius (CC0), rhabillé d'après sa fiche (heroes.json).
// Repère d'un personnage : pieds en y = 0, regard vers +z, sommet du crâne à 1,75 m, sa main droite du côté x < 0.
import * as THREE from "three";
import { ball, block, box, flat, load } from "./kit.ts";
import { TAILOR, type Tailor } from "./ink.ts";

type V = [number, number, number];
type Limb = [V, V];
type Mouth = "smile" | "talk" | "grin" | "o" | "flat" | "wavy" | "frown" | "none";
export interface PoseSpec {
  /** Bras droit et gauche : direction du bras, puis de l'avant-bras. */
  R: Limb; L: Limb; legR?: Limb; legL?: Limb;
  lean?: number; twist?: number; head?: V; yaw?: number; tip?: number; lift?: number;
  mouth?: Mouth; brow?: number; browUp?: number; eye?: number; look?: [number, number]; wind?: number;
}
const DOWN: Limb = [[-0.18, -1, 0.05], [0, -1, 0.18]], DOWN_L: Limb = [[0.18, -1, 0.05], [0, -1, 0.18]];
/** Toutes les poses de rules.json (BD) et celles de la scène jouée. */
export const POSE: Record<string, PoseSpec> = {
  neutre: { R: DOWN, L: DOWN_L, mouth: "smile", yaw: 18 },
  parle: { R: [[-0.35, -0.75, 0.35], [-0.35, 0.45, 0.8]], L: [[0.3, -0.9, 0.1], [0.25, -0.3, 0.8]], mouth: "talk", yaw: 22, head: [0.03, 0.06, 0.05], browUp: 0.25 },
  pointe: { L: [[0.9, 0.08, 0.3], [0.95, 0.16, 0.25]], R: [[-0.55, -0.7, -0.1], [0.75, -0.35, 0.35]], legR: [[-0.12, -1, 0.3], [-0.05, -1, -0.12]], legL: [[0.2, -1, -0.15], [0.12, -1, -0.25]], mouth: "talk", yaw: 24, brow: 0.35, lean: 0.06 },
  court: { R: [[-0.25, -0.55, 0.8], [0.1, 0.55, 0.85]], L: [[0.25, -0.5, -0.85], [0.05, -0.75, 0.5]], legR: [[-0.05, -0.75, -0.55], [0, -0.35, -0.95]], legL: [[0.05, -0.55, 0.85], [0, -0.95, 0.12]], lean: 0.3, yaw: 58, mouth: "grin", brow: 0.35, wind: 0.8 },
  vole: { R: [[-0.12, 0.8, 0.7], [0, 0.75, 0.7]], L: [[0.35, -0.75, -0.35], [0.12, -0.9, -0.1]], legR: [[-0.08, -1, -0.12], [0, -0.75, -0.65]], legL: [[0.1, -1, 0.1], [0.05, -1, -0.2]], tip: 0.85, lift: 0.35, yaw: 52, head: [-0.45, 0, 0], mouth: "grin", brow: 0.4, wind: 1 },
  accroupi: { R: [[-0.4, -0.75, 0.55], [0.2, -0.35, 0.95]], L: [[0.35, -0.8, 0.45], [-0.15, -0.75, 0.65]], legR: [[-0.3, -0.12, 0.95], [-0.02, -1, -0.12]], legL: [[0.4, -0.55, 0.65], [0.05, -0.55, -0.85]], lean: 0.35, yaw: 32, head: [-0.2, 0, 0], mouth: "flat", brow: 0.1, look: [0.15, -0.35] },
  surpris: { R: [[-0.75, -0.1, 0.45], [-0.25, 0.95, 0.25]], L: [[0.75, -0.1, 0.45], [0.25, 0.95, 0.25]], legR: [[-0.22, -1, 0.05], [-0.1, -1, -0.05]], legL: [[0.22, -1, 0.05], [0.1, -1, -0.05]], lean: -0.12, yaw: 14, mouth: "o", brow: -0.35, browUp: 1, eye: 1.25 },
  victoire: { R: [[-0.42, 0.75, 0.15], [-0.12, 1, 0.12]], L: [[0.65, -0.6, 0.05], [-0.75, -0.4, 0.3]], legR: [[-0.22, -1, 0.05], [-0.1, -1, 0]], legL: [[0.22, -1, 0.08], [0.1, -1, -0.02]], lean: -0.06, yaw: 14, head: [-0.12, 0, 0.05], mouth: "grin", brow: 0.12, browUp: 0.3, wind: 0.3 },
  "réfléchit": { R: [[-0.2, -0.75, 0.5], [0.55, 0.85, 0.55]], L: [[0.2, -0.9, 0.25], [-0.85, 0.12, 0.45]], mouth: "flat", yaw: 24, head: [0.05, 0.12, 0.12], brow: 0.15, browUp: 0.35, look: [0.35, 0.45] },
  "en-garde": { R: [[-0.6, -0.45, 0.3], [0.2, 0.55, 0.85]], L: [[0.6, -0.4, 0.4], [-0.3, 0.6, 0.8]], legR: [[-0.5, -1, 0.35], [-0.12, -1, -0.12]], legL: [[0.5, -1, -0.05], [0.18, -1, -0.3]], lean: 0.1, yaw: 26, mouth: "frown", brow: 0.6, wind: 0.35 },
  abattu: { R: [[-0.12, -1, 0.2], [0.05, -1, 0.15]], L: [[0.12, -1, 0.2], [-0.05, -1, 0.15]], lean: 0.24, yaw: 20, head: [0.38, 0, 0], mouth: "wavy", brow: -0.55, eye: 0.8, look: [0, -0.4] },
  // Scène jouée.
  pas1: { R: [[-0.15, -0.9, 0.42], [0, -0.75, 0.65]], L: [[0.15, -0.9, -0.42], [0, -0.95, 0.12]], legR: [[-0.04, -0.9, -0.42], [0, -0.75, -0.65]], legL: [[0.04, -0.88, 0.5], [0, -1, -0.05]], lean: 0.08, yaw: 58, mouth: "smile", wind: 0.35 },
  pas2: { R: [[-0.15, -1, 0.12], [0, -0.95, 0.3]], L: [[0.15, -1, -0.12], [0, -0.95, 0.2]], legR: [[-0.04, -0.85, 0.45], [0, -0.7, -0.75]], legL: [[0.04, -1, 0.02], [0, -1, -0.04]], lean: 0.05, yaw: 58, mouth: "smile", wind: 0.25 },
  pas3: { R: [[-0.15, -0.9, -0.42], [0, -0.95, 0.12]], L: [[0.15, -0.9, 0.42], [0, -0.75, 0.65]], legR: [[-0.04, -0.88, 0.5], [0, -1, -0.05]], legL: [[0.04, -0.9, -0.42], [0, -0.75, -0.65]], lean: 0.08, yaw: 58, mouth: "smile", wind: 0.35 },
  pas4: { R: [[-0.15, -1, -0.12], [0, -0.95, 0.2]], L: [[0.15, -1, 0.12], [0, -0.95, 0.3]], legR: [[-0.04, -1, 0.02], [0, -1, -0.04]], legL: [[0.04, -0.85, 0.45], [0, -0.7, -0.75]], lean: 0.05, yaw: 58, mouth: "smile", wind: 0.25 },
  debout: { R: DOWN, L: DOWN_L, mouth: "smile", yaw: 42 },
  dit: { R: [[-0.35, -0.75, 0.35], [-0.35, 0.45, 0.8]], L: DOWN_L, mouth: "talk", yaw: 42, browUp: 0.25 },
};

interface Face { skin: string; iris?: string; lash?: boolean; brows?: string; paint?: (g: CanvasRenderingContext2D) => void; over?: (g: CanvasRenderingContext2D) => void; blank?: boolean; tash?: string; cheeks?: string }
interface Body { model: string; paint: Record<string, string>; tailor?: Record<string, Tailor>; hide?: string[]; face: Face; /** Ajoute les accessoires : `on` accroche un objet, placé au repos, à un os. */
  wear?: (on: (bone: string, o: THREE.Object3D) => void, p: PoseSpec, pose: string) => void; build?: [number, number, number]; tall?: number }

const INK = "#17121f";
function drawFace(f: Face, p: PoseSpec): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = 640; c.height = 480; const g = c.getContext("2d")!; g.lineCap = g.lineJoin = "round";
  f.paint?.(g);
  if (f.blank) return c;
  const e = p.eye ?? 1, [lx, ly] = p.look ?? [0.2, 0];
  for (const s of [-1, 1]) {
    const x = 320 + s * 92, y = 205, h = 62 * e, w = 40;
    g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = f.iris ?? "#2b2233"; g.beginPath(); g.ellipse(x + lx * 26, y - ly * 30 + 3, 23, 31, 0, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x + lx * 26 - 7, y - ly * 30 - 10, 9, 0, 7); g.fill();
    if (f.lash) { g.lineWidth = 10; g.beginPath(); g.moveTo(x + s * 30, y - h * 0.65); g.lineTo(x + s * 58, y - h * 0.95); g.stroke(); }
    const by = y - h - 24 - (p.browUp ?? 0) * 24, b = (p.brow ?? 0) * 46; g.strokeStyle = f.brows ?? INK; g.lineWidth = 19; g.beginPath(); g.moveTo(x - s * 38, by + b); g.quadraticCurveTo(x, by - 12, x + s * 44, by - b * 0.45 + 4); g.stroke();
    if (f.cheeks) { g.fillStyle = f.cheeks; g.beginPath(); g.ellipse(320 + s * 158, 300, 34, 20, 0, 0, 7); g.fill(); }
  }
  g.strokeStyle = INK; g.lineWidth = 12; const mx = 320 + lx * 14, my = 338;
  const lips = () => { g.fillStyle = "#6b1f2f"; g.fill(); g.save(); g.clip(); g.fillStyle = "#e5646f"; g.beginPath(); g.ellipse(mx, my + 52, 46, 30, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(mx - 90, my - 32, 180, 22); g.restore(); g.stroke(); };
  g.beginPath();
  switch (p.mouth ?? "smile") {
    case "smile": g.moveTo(mx - 52, my); g.quadraticCurveTo(mx, my + 38, mx + 52, my - 4); g.stroke(); break;
    case "talk": g.moveTo(mx - 52, my - 14); g.quadraticCurveTo(mx, my - 24, mx + 54, my - 16); g.quadraticCurveTo(mx + 34, my + 58, mx, my + 56); g.quadraticCurveTo(mx - 36, my + 54, mx - 52, my - 14); g.closePath(); lips(); break;
    case "grin": g.moveTo(mx - 74, my - 24); g.quadraticCurveTo(mx, my - 4, mx + 74, my - 26); g.quadraticCurveTo(mx + 40, my + 54, mx, my + 54); g.quadraticCurveTo(mx - 42, my + 54, mx - 74, my - 24); g.closePath(); lips(); break;
    case "o": g.ellipse(mx, my + 14, 26, 36, 0, 0, 7); g.fillStyle = "#6b1f2f"; g.fill(); g.stroke(); break;
    case "flat": g.moveTo(mx - 34, my + 8); g.lineTo(mx + 38, my); g.stroke(); break;
    case "wavy": g.moveTo(mx - 50, my + 18); g.bezierCurveTo(mx - 20, my - 14, mx + 14, my + 34, mx + 50, my + 8); g.stroke(); break;
    case "frown": g.moveTo(mx - 46, my + 18); g.quadraticCurveTo(mx, my - 14, mx + 48, my + 14); g.stroke(); break;
    case "none": break;
  }
  if (f.tash) { g.fillStyle = f.tash; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(mx, my - 30); g.bezierCurveTo(mx + 40, my - 62, mx + 96, my - 26, mx + 116, my + 14); g.bezierCurveTo(mx + 70, my + 18, mx + 30, my + 14, mx, my - 4); g.bezierCurveTo(mx - 30, my + 14, mx - 70, my + 18, mx - 116, my + 14); g.bezierCurveTo(mx - 96, my - 26, mx - 40, my - 62, mx, my - 30); g.fill(); g.stroke(); }
  f.over?.(g);
  return c;
}
/** Un masque souple plaqué sur la tête du modèle (rayons lancés depuis le centre du crâne), sur lequel on dessine. */
const moulds = new Map<string, Float32Array>();
function facePatch(c: HTMLCanvasElement, head: THREE.Object3D, key: string): THREE.Mesh {
  const w = 2.75, h = 2.06, nx = 44, ny = 34, g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position!, center = new THREE.Vector3(0, 1.42, 0);
  if (!moulds.has(key)) {
    const out = new Float32Array(p.count * 3), ray = new THREE.Raycaster(), skins: THREE.Mesh[] = []; head.traverse((o) => { if ((o as THREE.Mesh).isMesh) skins.push(o as THREE.Mesh); });
    const reach: number[] = [], dirs: THREE.Vector3[] = [];
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) * w, b = p.getY(i) * h - 0.04, dir = new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); dirs.push(dir);
      ray.set(center.clone().addScaledVector(dir, 0.6), dir.clone().negate()); ray.far = 0.5;
      const hit = ray.intersectObjects(skins, false).find((x) => { const m = x.object as THREE.Mesh, mat = Array.isArray(m.material) ? m.material[x.face!.materialIndex]! : m.material; return !/Hair|Hat|Helmet|Face/.test(mat.name); });
      reach.push(hit ? 0.6 - hit.distance : 0.27);
    }
    // Un peu de lissage : les facettes ne doivent pas plier le regard.
    for (let i = 0; i < p.count; i++) { const x = i % (nx + 1), y = Math.floor(i / (nx + 1)); let sum = 0, n = 0, top = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X > nx || Y > ny) continue; const r = reach[Y * (nx + 1) + X]!; sum += r; n++; top = Math.max(top, r); } center.clone().addScaledVector(dirs[i]!, Math.max(sum / n, reach[i]!, top - 0.012) + 0.007).toArray(out, i * 3); }
    moulds.set(key, out);
  }
  (p.array as Float32Array).set(moulds.get(key)!); g.computeVertexNormals();
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, transparent: true, side: THREE.DoubleSide })); m.receiveShadow = true;
  return m;
}
export function emblem(w: number, h: number, at: V, draw: (g: CanvasRenderingContext2D) => void, bend = 0.26): THREE.Mesh {
  const c = document.createElement("canvas"); c.width = 400; c.height = Math.round((400 * h) / w); draw(c.getContext("2d")!);
  const g = new THREE.PlaneGeometry(w, h, 16, 4), p = g.attributes.position!; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sqrt(Math.max(0, bend * bend - p.getX(i) ** 2)) - bend); g.computeVertexNormals();
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, transparent: true, side: THREE.DoubleSide })); m.position.set(...at); m.receiveShadow = true; return m;
}
export function cape(color: string, long: number, wind: number, o: { wide?: number; round?: boolean; draw?: (g: CanvasRenderingContext2D) => void; lining?: string } = {}): THREE.Mesh {
  const wide = o.wide ?? 0.62, g = new THREE.PlaneGeometry(1, 1, 18, 22), p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = 0.5 - p.getY(i), half = 0.36 + (wide - 0.36) * Math.sqrt(v), end = o.round ? Math.sqrt(Math.max(0, 1 - (u * 1.6) ** 2)) * 0.35 + 0.65 : 1, a = u * 1.9;
    // Prise sur les épaules, puis plis qui s'ouvrent vers le bas.
    const x = Math.sin(a) * half * (0.62 + 0.38 * v), z = -0.1 - Math.cos(a) * 0.09 - v * (0.1 + wind * 0.75) - Math.sin(u * 15 + v * 2) * 0.035 * v, y = 1.1 - v * long * end * (1 - wind * 0.35);
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  const mat = flat(color); if (o.draw) { const c = document.createElement("canvas"); c.width = 512; c.height = 512; const q = c.getContext("2d")!; q.fillStyle = color; q.fillRect(0, 0, 512, 512); o.draw(q); mat.map = new THREE.CanvasTexture(c); mat.map.colorSpace = THREE.SRGBColorSpace; mat.color.set("#fff"); }
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
const ring = (R: number, r: number, color: string, at: V, squash = 1, tilt = Math.PI / 2) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, 40), flat(color)); m.rotation.x = tilt; m.scale.set(1, squash, 1); m.position.set(...at); m.castShadow = m.receiveShadow = true; return m; };
const dome = (r: number, color: string, at: V, part = 0.5, stretch: V = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 18, 0, 7, 0, Math.PI * part), flat(color)); m.scale.set(...stretch); m.position.set(...at); m.castShadow = m.receiveShadow = true; return m; };
const drum = (r: number, h: number, color: string, at: V, axis: "x" | "y" | "z" = "y", r2 = r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 28), flat(color)); if (axis === "x") m.rotation.z = Math.PI / 2; if (axis === "z") m.rotation.x = Math.PI / 2; m.position.set(...at); m.castShadow = m.receiveShadow = true; return m; };
const glued = (o: THREE.Object3D, rx = 0, ry = 0, rz = 0) => { o.rotation.set(rx, ry, rz); return o; };
type On = (bone: string, o: THREE.Object3D) => void;
const beanie = (on: On, color: string, band = color) => { on("Head", dome(0.325, color, [0, 1.53, -0.03], 0.5, [1, 0.92, 1.06])); on("Head", ring(0.305, 0.042, band, [0, 1.56, -0.03], 1.06)); on("Head", ball(0.07, band, [0, 1.85, -0.04])); };
const visorCap = (on: On, color: string, brim: string) => { on("Head", dome(0.35, color, [0, 1.5, -0.03], 0.5, [1, 0.95, 1.05])); on("Head", ring(0.335, 0.03, brim, [0, 1.55, -0.03], 1.05)); const b = drum(0.2, 0.03, brim, [0, 1.56, 0.31]); b.scale.z = 0.75; b.rotation.x = 0.18; on("Head", b); };
const gloves = (on: On, color: string, r: number) => { for (const [b, s] of [["FistR", -1], ["FistL", 1]] as const) { const m = ball(r, color, [s * 0.29, 0.42, 0.04]); m.scale.set(0.9, 1.1, 1); on(b, m); } };
const mask = (color: string, line = INK) => (g: CanvasRenderingContext2D) => { g.fillStyle = color; g.strokeStyle = line; g.lineWidth = 10; g.beginPath(); g.moveTo(10, 150); g.bezierCurveTo(120, 80, 260, 112, 320, 150); g.bezierCurveTo(380, 112, 520, 80, 630, 150); g.bezierCurveTo(620, 250, 540, 310, 420, 292); g.bezierCurveTo(370, 284, 345, 252, 320, 250); g.bezierCurveTo(295, 252, 270, 284, 220, 292); g.bezierCurveTo(100, 310, 20, 250, 10, 150); g.fill(); g.stroke(); };
const glasses = (rim: string, lens: string) => (g: CanvasRenderingContext2D) => { for (const s of [-1, 1]) { g.globalAlpha = 0.3; g.fillStyle = lens; g.beginPath(); g.roundRect(320 + s * 92 - 74, 122, 148, 160, 34); g.fill(); g.globalAlpha = 1; g.strokeStyle = INK; g.lineWidth = 32; g.stroke(); g.strokeStyle = rim; g.lineWidth = 18; g.stroke(); } g.lineWidth = 18; g.strokeStyle = rim; g.beginPath(); g.moveTo(302, 180); g.lineTo(338, 180); g.stroke(); };
const surgical = (color: string) => (g: CanvasRenderingContext2D) => { g.fillStyle = color; g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.moveTo(130, 296); g.quadraticCurveTo(320, 250, 510, 296); g.lineTo(500, 430); g.quadraticCurveTo(320, 500, 140, 430); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 6; for (const y of [345, 390]) { g.beginPath(); g.moveTo(150, y); g.quadraticCurveTo(320, y - 22, 490, y); g.stroke(); } };
const shoes = (color: string, top = 0.12): NonNullable<Tailor["parts"]>[number] => ({ color, y1: top });
const sleeve = (color: string, from = 0.56): NonNullable<Tailor["parts"]>[number] => ({ color, x: 0.17, y0: from, y1: 1.1 });
const hands = (color: string, to = 0.56): NonNullable<Tailor["parts"]>[number] => ({ color, x: 0.21, y0: 0.2, y1: to });
const legs = (color: string, to = 0.5): NonNullable<Tailor["parts"]>[number] => ({ color, y1: to, x: 0 });
/** Peau habillée : jambes, puis chaussures, puis manches. Les bras descendent plus bas que le short : on les distingue par |x|. */
const dressed = (o: { pants?: string; shoe: string; sleeves?: string; hand?: string; to?: number; sleeveTo?: number }, skin: string): Tailor => ({ parts: [...(o.pants ? [legs(o.pants, o.to ?? 0.5)] : []), { color: skin, x: 0.225, y0: 0.2, y1: 1.15 }, shoes(o.shoe), ...(o.sleeves ? [sleeve(o.sleeves, o.sleeveTo)] : []), ...(o.hand ? [hands(o.hand, o.sleeveTo)] : [])] });

const PX = "#F06A9B", SKIN = { rose: "#F2C1A0", miel: "#D99B6C", brun: "#8D5A3B", noir: "#6B4028", clair: "#F6CFB0", olive: "#C98F63" };
const comma = (g: CanvasRenderingContext2D) => { g.fillStyle = "#E63946"; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.arc(210, 130, 92, 0, 7); g.moveTo(300, 140); g.bezierCurveTo(310, 260, 240, 340, 130, 372); g.bezierCurveTo(190, 310, 210, 260, 196, 214); g.fill(); g.stroke(); g.beginPath(); g.fillStyle = "#E63946"; g.arc(210, 130, 86, 0, 7); g.fill(); };
const spiral = (g: CanvasRenderingContext2D) => { g.strokeStyle = "#F4F1DE"; g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); for (let a = 0; a < 15; a += 0.15) { const r = 8 + a * 10.5; g.lineTo(200 + Math.cos(a) * r, 200 + Math.sin(a) * r); } g.stroke(); };
const letter = (t: string, fill: string, plate: string) => (g: CanvasRenderingContext2D) => { g.fillStyle = plate; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.arc(200, 200, 176, 0, 7); g.fill(); g.stroke(); g.fillStyle = fill; g.font = "900 250px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 200, 214); };

export const WARDROBE: Record<string, Record<string, Body>> = {
  pixelle: {
    civil: { model: "Casual3_Female", paint: { Shirt: "#E5337A", Pants: "#3B2F63", Belt: "#E5337A", Hair: "#2B1B4D", Skin: SKIN.miel }, tailor: { Skin: dressed({ pants: "#3B2F63", shoe: "#FFFFFF", sleeves: "#E5337A" }, SKIN.miel) }, face: { skin: SKIN.miel, lash: true, iris: "#5a2a6b", cheeks: "#e5838a88" },
      wear: (on) => { beanie(on, "#FFD23F", "#F2A900"); const bag = block(0.38, 0.46, 0.2, "#6C4AB6", [0, 0.66, -0.25]); on("Torso", bag); for (const [x, y, c] of [[-0.09, 0.95, "#FFD23F"], [0.07, 0.88, "#80ED99"], [-0.03, 0.78, "#FF7AA8"]] as const) on("Torso", block(0.09, 0.09, 0.03, c, [x, y, -0.36])); for (const s of [-1, 1]) on("Torso", glued(block(0.05, 0.36, 0.03, "#6C4AB6", [s * 0.12, 0.76, 0.14]), 0, 0, 0)); on("Torso", emblem(0.17, 0.17, [0, 0.9, 0.165], (g) => { g.fillStyle = "#FFD23F"; g.strokeStyle = INK; g.lineWidth = 18; g.fillRect(60, 60, 280, 280); g.strokeRect(60, 60, 280, 280); g.fillStyle = "#E5337A"; g.fillRect(130, 130, 140, 140); })); } },
    "héros": { model: "Casual3_Female", paint: { Shirt: "#5B2FA8", Pants: "#5B2FA8", Belt: "#FFD23F", Hair: "#2B1B4D", Skin: SKIN.miel }, tailor: { Skin: { ...dressed({ pants: "#5B2FA8", shoe: PX, sleeves: "#5B2FA8", hand: PX, sleeveTo: 0.6 }, SKIN.miel), pattern: undefined }, Shirt: { pattern: { kind: "crumble", color: PX, color2: "#FFD23F", size: 0.055 } }, Pants: { pattern: { kind: "crumble", color: PX, color2: "#2B1B4D", size: 0.055 } } }, face: { skin: SKIN.miel, lash: true, iris: "#5a2a6b", over: glasses("#FFD23F", "#FFE98A") },
      wear: (on, p) => { on("Torso", emblem(0.24, 0.24, [0, 0.92, 0.165], (g) => { g.strokeStyle = INK; g.lineWidth = 14; for (const [x, y, s, c] of [[90, 90, 220, "#FFD23F"], [40, 250, 80, PX], [285, 45, 70, PX], [290, 280, 60, "#fff"]] as const) { g.fillStyle = c; g.fillRect(x, y, s, s); g.strokeRect(x, y, s, s); } g.fillStyle = "#5B2FA8"; g.fillRect(155, 155, 90, 90); })); const w = p.wind ?? 0; for (let i = 0; i < 9; i++) { const s = 0.03 + ((i * 37) % 5) * 0.009, side = i % 2 ? 1 : -1; on("Torso", block(s, s, s, i % 3 ? PX : "#FFD23F", [side * (0.33 + ((i * 29) % 7) * 0.03), 0.5 + i * 0.075, -0.1 - w * 0.3 - ((i * 13) % 5) * 0.03])); } } },
    camouflage: { model: "Casual3_Female", paint: { Shirt: "#A7A3B5", Pants: "#A7A3B5", Belt: "#6E6A80", Hair: "#4A4460", Skin: SKIN.miel }, tailor: { Skin: { ...dressed({ pants: "#A7A3B5", shoe: "#6E6A80", sleeves: "#A7A3B5", hand: "#6E6A80" }, SKIN.miel) }, Shirt: { pattern: { kind: "checker", color: "#6E6A80", size: 0.07 } }, Pants: { pattern: { kind: "checker", color: "#6E6A80", size: 0.07 } } }, face: { skin: SKIN.miel, lash: true, iris: "#5a2a6b", paint: mask("#6E6A80") }, wear: (on) => on("Head", dome(0.35, "#8A86A0", [0, 1.46, -0.05], 0.55, [1, 1, 1.05])) },
  },
  "capitaine-boucle": {
    civil: { model: "Casual_Male", paint: { Shirt: "#1F7A8C", Pants: "#1F7A8C", Belt: "#F4F1DE", Hair: "#8A4B22", Skin: SKIN.clair }, tailor: { Skin: dressed({ pants: "#1F7A8C", shoe: "#F2542D", sleeves: "#1F7A8C" }, SKIN.clair) }, face: { skin: SKIN.clair, iris: "#22606e", brows: "#6b3717", cheeks: "#ef9a8088" },
      wear: (on) => { on("Torso", emblem(0.05, 0.42, [0, 0.88, 0.16], (g) => { g.fillStyle = "#F4F1DE"; g.fillRect(120, 0, 160, 4000); })); for (const s of [-1, 1]) on(s < 0 ? "FootR" : "FootL", ring(0.075, 0.022, "#C9CDD6", [s * 0.15, 0.03, 0.02])); } },
    "héros": { model: "Casual_Male", paint: { Shirt: "#1F7A8C", Pants: "#155A68", Belt: "#F2542D", Hair: "#8A4B22", Skin: SKIN.clair }, tailor: { Skin: dressed({ pants: "#155A68", shoe: "#F2542D", sleeves: "#1F7A8C", hand: "#F4F1DE", sleeveTo: 0.6 }, SKIN.clair) }, face: { skin: SKIN.clair, iris: "#22606e", brows: "#6b3717", paint: mask("#F2542D") },
      wear: (on, p) => { on("Torso", emblem(0.3, 0.3, [0, 0.9, 0.165], spiral)); for (let i = 0; i < 3; i++) on("Hips", ring(0.215, 0.02, i % 2 ? "#F4F1DE" : "#F2542D", [0, 0.57 + i * 0.038, 0], 0.72)); on("Torso", cape("#F2542D", 0.5, p.wind ?? 0, { round: true, wide: 0.56 })); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) on(s < 0 ? "FootR" : "FootL", ring(0.085, 0.018, "#C9CDD6", [s * 0.15, 0.02 + i * 0.04, 0.02])); } },
    camouflage: { model: "Casual_Male", paint: { Shirt: "#7A5B45", Pants: "#5D4433", Belt: "#3F2E23", Hair: "#8A4B22", Skin: SKIN.clair }, tailor: { Skin: dressed({ pants: "#5D4433", shoe: "#3F2E23", sleeves: "#7A5B45", hand: "#3F2E23" }, SKIN.clair), Shirt: { pattern: { kind: "rows", color: "#9C7A5E", size: 0.12 } }, Pants: { pattern: { kind: "rows", color: "#7A5B45", size: 0.12 } } }, face: { skin: SKIN.clair, iris: "#22606e", brows: "#6b3717", paint: mask("#3F2E23") }, wear: (on) => beanie(on, "#5D4433", "#3F2E23") },
  },
  "lady-trame": {
    civil: { model: "Doctor_Female_Young", paint: { Main: "#6A6D85", Black: "#E9E4F0", Brown: "#2C2E44", Hair: "#1E1B2C", Skin: SKIN.brun }, tailor: { Skin: dressed({ shoe: "#2C2E44", pants: "#2C2E44", to: 0.4 }, SKIN.brun) }, face: { skin: SKIN.brun, lash: true, iris: "#2b1a12" },
      wear: (on) => { on("Torso", ring(0.15, 0.06, "#E07A5F", [0, 1.09, 0.02], 0.9)); on("Torso", glued(block(0.1, 0.34, 0.04, "#E07A5F", [0.08, 0.78, 0.17]), 0, 0, 0.12)); on("LowerArmL", block(0.05, 0.24, 0.18, "#FFFFFF", [0.36, 0.5, 0.04])); } },
    "héros": { model: "Doctor_Female_Young", paint: { Main: "#3D405B", Black: "#3D405B", Brown: "#23253A", Hair: "#1E1B2C", Skin: SKIN.brun }, tailor: { Skin: dressed({ shoe: "#E07A5F", pants: "#23253A", to: 0.4, hand: "#E07A5F", sleeveTo: 0.5 }, SKIN.brun), Main: { pattern: { kind: "dots", color: "#E9E4F0", size: 0.075 } } }, face: { skin: SKIN.brun, lash: true, iris: "#2b1a12", paint: mask("#E07A5F") },
      wear: (on, p) => { for (const s of [-1, 1]) on(s < 0 ? "UpperArmR" : "UpperArmL", dome(0.12, "#E07A5F", [s * 0.23, 1.0, 0], 0.55)); on("Hips", ring(0.21, 0.03, "#E07A5F", [0, 0.6, 0], 0.75)); on("Torso", cape("#23253A", 0.85, p.wind ?? 0, { draw: (g) => { g.fillStyle = "#E9E4F0"; for (let y = 0; y < 16; y++) for (let x = 0; x < 17; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16, y * 34, 2 + y * 0.75, 0, 7); g.fill(); } } })); } },
    camouflage: { model: "Doctor_Female_Young", paint: { Main: "#8E8A9C", Black: "#8E8A9C", Brown: "#5B586B", Hair: "#5B586B", Skin: "#B8B4C4" }, tailor: { Skin: { ...dressed({ shoe: "#5B586B", pants: "#5B586B", to: 0.4 }, "#B8B4C4"), pattern: { kind: "dots", color: "#77738A", size: 0.045 } }, Main: { pattern: { kind: "dots", color: "#5B586B", size: 0.06 } }, Hair: { pattern: { kind: "dots", color: "#8E8A9C", size: 0.05 } } }, face: { skin: "#B8B4C4", lash: true, iris: "#2b1a12" } },
  },
  "turbo-virgule": {
    civil: { model: "Casual2_Male", paint: { Shirt: "#F2B705", Pants: "#1D3557", Belt: "#1D3557", Hair: "#2A1A14", Skin: SKIN.noir }, tailor: { Skin: dressed({ shoe: "#E63946" }, SKIN.noir), Shirt: {} }, face: { skin: SKIN.noir, iris: "#1d1310", brows: "#1a100c" }, wear: (on) => { on("Head", ring(0.3, 0.035, "#E63946", [0, 1.56, 0], 1.02, Math.PI / 2 - 0.08)); on("Torso", emblem(0.17, 0.2, [0, 0.9, 0.165], (g) => { g.fillStyle = "#1D3557"; g.font = "900 380px sans-serif"; g.textAlign = "center"; g.fillText("7", 200, 370); })); } },
    "héros": { model: "Casual2_Male", paint: { Shirt: "#F2B705", Pants: "#1D3557", Belt: "#E63946", Hair: "#2A1A14", Skin: SKIN.noir }, tailor: { Skin: dressed({ pants: "#1D3557", shoe: "#E63946", sleeves: "#1D3557", hand: "#F2B705", sleeveTo: 0.58 }, SKIN.noir) }, face: { skin: SKIN.noir, iris: "#1d1310", brows: "#1a100c", paint: mask("#1D3557", "#F2B705") },
      wear: (on, p) => { on("Torso", emblem(0.24, 0.27, [0, 0.89, 0.165], comma)); const w = p.wind ?? 0; on("Torso", ring(0.14, 0.05, "#E63946", [0, 1.1, 0.02], 0.9)); for (const s of [-1, 1]) on("Torso", glued(block(0.09, 0.03, 0.42, "#E63946", [s * 0.07, 1.03 + s * 0.03, -0.32]), -0.9 + w * 0.8, s * 0.25, 0)); on("Head", glued(emblem(0.14, 0.2, [0, 1.62, 0.29], (g) => { g.fillStyle = "#F2B705"; g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.moveTo(230, 20); g.lineTo(70, 320); g.lineTo(190, 320); g.lineTo(150, 560); g.lineTo(330, 230); g.lineTo(215, 230); g.closePath(); g.fill(); g.stroke(); }), -0.55)); } },
    camouflage: { model: "Ninja_Male", paint: { Main: "#8C8C94", Details: "#6E6E78", Grey: "#A5A5AD", Skin: SKIN.noir }, tailor: { Skin: dressed({ pants: "#6E6E78", shoe: "#4B4B55", sleeves: "#8C8C94", hand: "#4B4B55" }, SKIN.noir), Main: { pattern: { kind: "patches", color: "#7D7D87", color2: "#9D9DA6", size: 0.13 } } }, face: { skin: SKIN.noir, iris: "#1d1310", brows: "#6E6E78" } },
  },
  megaphonie: {
    civil: { model: "Casual_Female", paint: { Shirt: "#2A9D8F", Pants: "#264653", Belt: "#264653", Hair: "#B5472B", Skin: SKIN.rose }, tailor: { Skin: dressed({ pants: "#264653", shoe: "#F4A261", sleeves: "#2A9D8F" }, SKIN.rose) }, face: { skin: SKIN.rose, lash: true, iris: "#1d6b52", brows: "#8a3018", cheeks: "#ef8f8088" }, wear: (on) => { on("Torso", ring(0.16, 0.055, "#F4A261", [0, 1.08, 0.02], 0.9)); on("Torso", ring(0.18, 0.022, "#264653", [0, 1.13, 0.03], 0.95, Math.PI / 2 - 0.4)); for (const s of [-1, 1]) on("Torso", drum(0.07, 0.06, "#E9C46A", [s * 0.17, 1.08, 0.12], "z")); } },
    "héros": { model: "Casual_Female", paint: { Shirt: "#2A9D8F", Pants: "#264653", Belt: "#F4A261", Hair: "#B5472B", Skin: SKIN.rose }, tailor: { Skin: dressed({ pants: "#264653", shoe: "#2A9D8F", sleeves: "#264653", hand: "#F4A261", sleeveTo: 0.58 }, SKIN.rose) }, face: { skin: SKIN.rose, lash: true, iris: "#1d6b52", brows: "#8a3018" },
      wear: (on, p) => { on("Head", ring(0.33, 0.028, "#264653", [0, 1.42, 0], 1, 0)); for (const s of [-1, 1]) { on("Head", drum(0.11, 0.08, "#F4A261", [s * 0.32, 1.42, 0], "x")); on("Head", drum(0.06, 0.1, "#264653", [s * 0.33, 1.42, 0], "x")); on("Torso", drum(0.12, 0.1, "#264653", [s * 0.26, 1.1, 0.02], "z", 0.12)); on("Torso", drum(0.095, 0.11, "#F4A261", [s * 0.26, 1.1, 0.03], "z")); on("Torso", drum(0.04, 0.13, "#264653", [s * 0.26, 1.1, 0.03], "z")); }
        on("Torso", emblem(0.24, 0.22, [0, 0.9, 0.165], (g) => { g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.ellipse(200, 150, 170, 120, 0, 0.75, Math.PI * 2 + 0.4); g.lineTo(290, 340); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 20; g.strokeStyle = "#2A9D8F"; for (const r of [35, 75]) { g.beginPath(); g.arc(150, 150, r, -0.9, 0.9); g.stroke(); } })); on("Torso", cape("#FFFFFF", 0.78, p.wind ?? 0, { round: true, wide: 0.66, draw: (g) => { g.strokeStyle = "#2A9D8F"; g.lineWidth = 16; g.strokeRect(8, -30, 496, 512); } })); } },
    camouflage: { model: "Ninja_Female", paint: { Main: "#2B3A67", Details: "#1B2547", Grey: "#3E4F85", Hair: "#B5472B", Skin: SKIN.rose }, tailor: { Skin: dressed({ pants: "#1B2547", shoe: "#101733", sleeves: "#2B3A67", hand: "#101733" }, SKIN.rose) }, face: { skin: SKIN.rose, lash: true, iris: "#1d6b52", brows: "#8a3018", over: surgical("#CFE3EE") }, wear: (on, p) => { on("Torso", cape("#1B2547", 0.8, p.wind ?? 0)); } },
  },
  "grand-boulon": {
    civil: { model: "Worker_Male", build: [1.16, 1, 1.16], tall: 1.04, paint: { Shirt: "#EADFCB", Vest: "#D1495B", Pants: "#D1495B", Hat: "#EDAE49", Skin: SKIN.olive }, tailor: { Skin: dressed({ pants: "#D1495B", shoe: "#30343F" }, SKIN.olive), Pants: { pattern: { kind: "patches", color: "#B03A4C", color2: "#D1495B", size: 0.16 } } }, face: { skin: SKIN.olive, iris: "#3c2a1c", brows: "#2b1d14", tash: "#2b1d14" }, wear: (on) => { on("FistR", drum(0.024, 0.36, "#C9CDD6", [-0.29, 0.42, 0.18], "z")); on("FistR", ring(0.055, 0.024, "#C9CDD6", [-0.29, 0.42, 0.38], 1, Math.PI / 2)); } },
    "héros": { model: "Casual_Bald", build: [1.18, 1, 1.18], tall: 1.04, paint: { Shirt: "#D1495B", Pants: "#30343F", Belt: "#EDAE49", Hair: "#2b1d14", Skin: SKIN.olive }, tailor: { Skin: dressed({ pants: "#30343F", shoe: "#D1495B", sleeves: "#30343F", sleeveTo: 0.5 }, SKIN.olive) }, face: { skin: SKIN.olive, iris: "#3c2a1c", brows: "#2b1d14", tash: "#2b1d14", paint: mask("#30343F", "#EDAE49") },
      wear: (on) => { gloves(on, "#EDAE49", 0.145); for (const s of [-1, 1]) { on(s < 0 ? "UpperArmR" : "UpperArmL", dome(0.15, "#EDAE49", [s * 0.23, 0.99, 0], 0.55)); for (const y of [0.72, 1.02]) on("Torso", ball(0.026, "#EDAE49", [s * 0.14, y, 0.15])); } on("Torso", emblem(0.24, 0.24, [0, 0.88, 0.17], (g) => { g.fillStyle = "#EDAE49"; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(200 + Math.cos(i * 1.0472) * 180, 200 + Math.sin(i * 1.0472) * 180); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#30343F"; g.beginPath(); g.arc(200, 200, 84, 0, 7); g.fill(); g.stroke(); })); on("Head", dome(0.31, "#D1495B", [0, 1.5, -0.02], 0.5, [1, 0.92, 1.02])); on("Head", ring(0.31, 0.03, "#EDAE49", [0, 1.52, -0.02], 1.02)); } },
    camouflage: { model: "Casual_Bald", build: [1.2, 1, 1.2], tall: 1.04, paint: { Shirt: "#7C8088", Pants: "#5E626B", Belt: "#5E626B", Hair: "#2b1d14", Skin: SKIN.olive }, tailor: { Skin: dressed({ pants: "#5E626B", shoe: "#3D4048", sleeves: "#7C8088", hand: "#3D4048" }, SKIN.olive), Shirt: { pattern: { kind: "columns", color: "#8E929B", size: 0.18 } } }, face: { skin: SKIN.olive, iris: "#3c2a1c", brows: "#2b1d14", tash: "#2b1d14" }, wear: (on, p) => { beanie(on, "#5E626B", "#3D4048"); on("Torso", cape("#6C7079", 0.8, p.wind ?? 0, { wide: 0.7 })); } },
  },
  phylactere: Object.fromEntries((["bureau", "terrain"] as const).map((c): [string, Body] => [c, {
    model: c === "bureau" ? "Suit_Female" : "Doctor_Female_Old", tall: 1.03,
    paint: { Black: c === "bureau" ? "#7A1C55" : "#F6E7CB", Belt: "#3A0A27", Shirt: "#F6E7CB", Details: "#FB8B24", Main: "#7A1C55", Brown: "#3A0A27", Hair: "#C9C3CF", Skin: SKIN.brun },
    tailor: { Skin: dressed({ pants: "#3A0A27", shoe: "#1E1420", to: 0.4, ...(c === "terrain" ? { hand: "#3A0A27", sleeveTo: 0.5 } : {}) }, SKIN.brun) },
    face: { skin: SKIN.brun, lash: true, iris: "#3a1c10", brows: "#8f8896", over: (g) => { g.strokeStyle = "#FB8B24"; g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(320 + s * 92, 208, 66, 74, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(294, 196); g.lineTo(346, 196); g.stroke(); } },
    wear: (on, _p, pose) => {
      on("Head", ball(0.15, "#C9C3CF", [0, 1.72, -0.16])); const pencil = new THREE.Group(); pencil.add(drum(0.022, 0.5, "#FFB703", [0, 0, 0], "x"), Object.assign(new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.07, 12), flat("#F2D2A9")), {})); pencil.children[1]!.rotation.z = Math.PI / 2; pencil.children[1]!.position.x = -0.28; pencil.position.set(0, 1.74, -0.14); pencil.rotation.z = 0.35; on("Head", pencil);
      if (c === "terrain" && !["parle", "surpris", "réfléchit"].includes(pose)) { on("FistR", drum(0.035, 0.85, "#FFB703", [-0.29, 0.42, 0.08])); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.037, 0.12, 12), flat("#F2D2A9")); tip.rotation.x = Math.PI; tip.position.set(-0.29, -0.06, 0.08); on("FistR", tip); on("FistR", drum(0.04, 0.07, "#F06A9B", [-0.29, 0.88, 0.08])); }
    } }])),
  "papi-kiosque": { kiosque: { model: "Chef_Male", paint: { Clothes: "#8A9A5B", DarkClothes: "#606C38", Band: "#BC6C25", Shirt: "#FEFAE0", Pants: "#5A4632", Hair: "#E6E1D3", Skin: SKIN.clair }, tailor: { Skin: dressed({ pants: "#5A4632", shoe: "#3A2A1C", to: 0.4 }, SKIN.clair) }, face: { skin: SKIN.clair, brows: "#CFC8B5", tash: "#E6E1D3", cheeks: "#ef8a7088" },
    wear: (on) => { visorCap(on, "#606C38", "#4A5429"); on("Torso", emblem(0.36, 0.44, [0, 0.76, 0.175], (g) => { g.fillStyle = "#4F5A2C"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(20, 20, 360, 450, 40); g.fill(); g.stroke(); g.fillStyle = "#FEFAE0"; for (const x of [70, 215]) { g.fillRect(x, 220, 115, 110); g.strokeRect(x, 220, 115, 110); g.fillStyle = INK; for (let i = 0; i < 4; i++) g.fillRect(x + 14, 240 + i * 20, 80, 7); g.fillStyle = "#606C38"; g.fillRect(x - 12, 300, 140, 100); g.strokeRect(x - 12, 300, 140, 100); g.fillStyle = "#FEFAE0"; } })); } } },
  "brutus-cadenas": Object.fromEntries((["veille", "pause"] as const).map((c): [string, Body] => [c, { model: "Casual_Bald", hide: ["Hair"], build: [1.32, 1, 1.28], tall: 1.12, paint: { Shirt: "#5C6184", Pants: "#33364F", Belt: "#1F2133", Hair: "#33261f", Skin: SKIN.rose }, tailor: { Skin: dressed({ pants: "#33364F", shoe: "#1F2133", sleeves: "#5C6184", sleeveTo: 0.6 }, SKIN.rose) }, face: { skin: SKIN.rose, brows: "#33261f", tash: "#4A3628" },
    wear: (on) => { visorCap(on, "#33364F", "#1F2133"); on("Torso", emblem(0.16, 0.18, [0.1, 0.96, 0.155], (g) => { g.fillStyle = "#F2C14E"; g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(200, 20); g.lineTo(370, 90); g.quadraticCurveTo(370, 340, 200, 430); g.quadraticCurveTo(30, 340, 30, 90); g.closePath(); g.fill(); g.stroke(); })); on("Torso", emblem(0.07, 0.3, [0, 0.88, 0.165], (g) => { g.fillStyle = "#1F2133"; g.fillRect(90, 0, 220, 2000); }));
      if (c === "pause") { on("FistR", drum(0.075, 0.15, "#FFFFFF", [-0.29, 0.42, 0.14])); on("FistR", drum(0.062, 0.152, "#6B4028", [-0.29, 0.422, 0.14])); on("FistR", ring(0.045, 0.014, "#FFFFFF", [-0.37, 0.42, 0.14], 1, 0)); } else { on("FistL", drum(0.045, 0.28, "#2A2C3D", [0.29, 0.42, 0.14], "z", 0.045)); on("FistL", drum(0.075, 0.07, "#FFD23F", [0.29, 0.42, 0.3], "z", 0.075)); } } }])),
  "miss-meli-melo": { sabotage: { model: "Kimono_Female", paint: { Clothes: "#7B2CBF", Band: "#80ED99", Hair: "#E0AAFF", Skin: SKIN.clair }, tailor: { Clothes: { pattern: { kind: "patches", color: "#80ED99", color2: "#E0AAFF", size: 0.15 } }, Skin: { parts: [{ color: "#3C096C", y1: 0.5 }, { color: SKIN.clair, x: 0.225, y0: 0.2 }, { color: "#80ED99", y1: 0.12 }] } }, face: { skin: SKIN.clair, lash: true, iris: "#2f8f4e", brows: "#7B2CBF", cheeks: "#E0AAFFaa", paint: (g) => { g.strokeStyle = "#7B2CBF"; g.lineWidth = 12; g.beginPath(); g.moveTo(400, 285); g.lineTo(440, 340); g.moveTo(440, 285); g.lineTo(400, 340); g.stroke(); } },
    wear: (on) => { for (const s of [-1, 1]) { const loop = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 18), flat("#7B2CBF")); loop.rotation.z = s * Math.PI / 2; loop.scale.z = 0.5; loop.position.set(0.12 + s * 0.14, 1.78, 0.04); loop.castShadow = true; on("Head", loop); } on("Head", ball(0.055, "#5A189A", [0.12, 1.78, 0.06])); for (const [b, x] of [["FootR", -0.15], ["FootL", 0.15]] as const) on(b, block(0.14, 0.07, 0.22, x < 0 ? "#80ED99" : "#7B2CBF", [x, 0, 0.05])); } } },
  gommeur: {
    ombre: { model: "Suit_Male", tall: 1.3, build: [0.92, 1.12, 0.92], hide: ["Hair"], paint: { Black: "#7D848C", Belt: "#212529", Shirt: "#ADB5BD", Details: "#495057", Skin: "#CED4DA", Hair: "#ADB5BD" }, tailor: { Skin: { parts: [{ color: "#495057", y1: 0.5 }, { color: "#F8AD9D", x: 0.225, y0: 0.2, y1: 0.6 }, { color: "#212529", y1: 0.12 }] } }, face: { skin: "#CED4DA", blank: true, paint: (g) => { g.strokeStyle = "#9aa2aa"; g.lineWidth = 13; g.lineCap = "round"; g.globalAlpha = 0.9; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(170 + (i * 53) % 60, 130 + i * 27); g.quadraticCurveTo(320, 105 + i * 29, 470 - (i * 37) % 50, 138 + i * 26); g.stroke(); } } },
      wear: (on, p) => { on("Head", drum(0.42, 0.035, "#343A40", [0, 1.6, 0])); on("Head", drum(0.27, 0.3, "#343A40", [0, 1.76, 0], "y", 0.24)); on("Head", drum(0.275, 0.06, "#F8AD9D", [0, 1.65, 0])); for (const [b, s] of [["FistR", -1], ["FistL", 1]] as const) { on(b, block(0.15, 0.26, 0.13, "#F8AD9D", [s * 0.29, 0.26, 0.04])); on(b, block(0.158, 0.09, 0.138, "#5B8DEF", [s * 0.29, 0.42, 0.04])); } on("Torso", cape("#495057", 1.0, p.wind ?? 0.08, { wide: 0.6 })); } },
    achille: { model: "OldClassy_Male", hide: ["Hat"], paint: { Pants: "#6B705C", Shirt: "#EDE6D6", Detail: "#A98467", Belt: "#3A2F28", Hair: "#DAD7CD", Skin: SKIN.clair }, tailor: { Skin: dressed({ pants: "#6B705C", shoe: "#3A2F28", to: 0.4, hand: "#4a4560", sleeveTo: 0.42 }, SKIN.clair) }, face: { skin: SKIN.clair, brows: "#BDB9AE", tash: "#DAD7CD", over: (g) => { g.strokeStyle = "#6B705C"; g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.arc(320 + s * 92, 210, 70, 0, 7); g.stroke(); } } } },
  },
};

const REST = new WeakMap<THREE.BufferGeometry, true>();
/** Un bras ou une jambe vise une direction, donnée dans le repère du personnage. */
function aim(bone: THREE.Object3D, tip: THREE.Object3D, dir: V): void {
  const a = bone.getWorldPosition(new THREE.Vector3()), b = tip.getWorldPosition(new THREE.Vector3()), turn = new THREE.Quaternion().setFromUnitVectors(b.sub(a).normalize(), new THREE.Vector3(...dir).normalize());
  const world = turn.multiply(bone.getWorldQuaternion(new THREE.Quaternion())), parent = bone.parent!.getWorldQuaternion(new THREE.Quaternion()).invert();
  bone.quaternion.copy(parent.multiply(world)); bone.updateMatrixWorld(true);
}
const spin = (bone: THREE.Object3D, axis: V, angle: number) => { const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis), angle).multiply(bone.getWorldQuaternion(new THREE.Quaternion())); bone.quaternion.copy(bone.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); bone.updateMatrixWorld(true); };

/** Teinture d'une tenue gagnée : chaque couleur du costume trouve sa place dans le dégradé d'après sa clarté ; ceintures et gants prennent la couleur vive. */
export interface Dye { ramp: string[]; accent: string; pattern?: Tailor["pattern"] | undefined }
type Rgb = [number, number, number];
const rgb = (c: string): Rgb => { const n = parseInt(c.slice(1, 7).padEnd(6, "0"), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, full = (c: string) => (c.length === 4 ? `#${[...c.slice(1)].map((x) => x + x).join("")}` : c);
const far = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), light = (c: Rgb) => (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255;
function dyer(body: Body, dye: Dye): (c: Rgb) => Rgb {
  const keep = [body.face.skin, body.paint.Skin, body.paint.Hair].filter((x) => x !== undefined).map((x) => rgb(full(x))), own = rgb(full(body.paint.Belt ?? body.tailor?.Skin?.parts?.at(-1)?.color ?? "#ff00ff")), ramp = dye.ramp.map((x) => rgb(x)), accent = rgb(dye.accent);
  return (c) => { if (keep.some((k) => far(k, c) < 14) || light(c) < 0.1) return c; if (far(own, c) < 42) return accent; const t = Math.min(0.999, Math.max(0, (light(c) - 0.12) / 0.8)) * (ramp.length - 1), i = Math.floor(t), a = ramp[i]!, b = ramp[i + 1]!; return a.map((x, k) => Math.round(x + (b[k]! - x) * (t - i))) as Rgb; };
}
const hex = (c: Rgb) => `#${c.map((x) => x.toString(16).padStart(2, "0")).join("")}`;
/** Teint les pixels d'un dessin ; `was` : le même sans l'accessoire, dont les points inchangés sont laissés. */
function dyePixels(c: HTMLCanvasElement, f: (c: Rgb) => Rgb, was?: HTMLCanvasElement): void {
  const g = c.getContext("2d")!, d = g.getImageData(0, 0, c.width, c.height), q = d.data, w = was?.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
  for (let i = 0; i < q.length; i += 4) { if (!q[i + 3] || (w && w[i] === q[i] && w[i + 1] === q[i + 1] && w[i + 2] === q[i + 2] && w[i + 3] === q[i + 3])) continue; const r = f([q[i]!, q[i + 1]!, q[i + 2]!]); q[i] = r[0]; q[i + 1] = r[1]; q[i + 2] = r[2]; }
  g.putImageData(d, 0, 0);
}
function dyeBody(body: Body, dye: Dye): Body {
  const f = dyer(body, dye), c = (x: string) => hex(f(rgb(full(x)))), sew = (t: Tailor, main: boolean): Tailor => ({ ...t, ...(t.parts ? { parts: t.parts.map((q) => ({ ...q, color: c(q.color) })) } : {}), ...(main && dye.pattern ? { pattern: dye.pattern } : t.pattern ? { pattern: { ...t.pattern, color: c(t.pattern.color), ...(t.pattern.color2 ? { color2: c(t.pattern.color2) } : {}) } } : {}) });
  const cloth = Object.keys(body.paint).filter((k) => !["Skin", "Hair", "Face"].includes(k)), top = cloth.find((k) => ["Shirt", "Main"].includes(k)) ?? cloth[0]!, tailor: Record<string, Tailor> = Object.fromEntries(Object.entries(body.tailor ?? {}).map(([k, t]) => [k, sew(t, k === top)])); if (dye.pattern && !tailor[top]) tailor[top] = { pattern: dye.pattern };
  const wear = body.wear, mask = body.face.paint;
  return { ...body, ...(mask ? { face: { ...body.face, paint: (g: CanvasRenderingContext2D) => { mask(g); dyePixels(g.canvas, f); } } } : {}), paint: Object.fromEntries(Object.entries(body.paint).map(([k, x]) => [k, ["Skin", "Hair"].includes(k) ? x : c(x)])), tailor,
    ...(wear ? { wear: (on, p, pose) => wear((bone, o) => { o.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; const tint = (y: THREE.Material) => { const n = (y as THREE.MeshStandardMaterial).clone(), k = n.map?.image as unknown; if (k instanceof HTMLCanvasElement) { dyePixels(k, f); n.map!.needsUpdate = true; } else if (n.color) n.color.set(c(`#${n.color.getHexString()}`)); n.userData = { ...y.userData }; return n; }; m.material = Array.isArray(m.material) ? m.material.map(tint) : tint(m.material); }); on(bone, o); }, p, pose) } : {}) };
}

export interface Figure { group: THREE.Group; /** Bouche, dans le repère du monde. */ mouth: THREE.Vector3; height: number }
export async function figure(who: string, costume: string, pose: string, dye?: Dye): Promise<Figure> {
  if (who === "croquis") return croquis(costume, pose);
  if (who === "rature") return rature(costume, pose);
  const plain = WARDROBE[who]?.[costume], body = plain && dye ? dyeBody(plain, dye) : plain; if (!body || !plain) throw new Error(`Costume sans dessin : ${who} / ${costume}`);
  const spec = POSE[pose]; if (!spec) throw new Error(`Pose sans dessin : ${pose}`);
  const { root } = await load(`animated-characters-pack/${body.model}`), b = box(root), top = body.model.startsWith("OldClassy") ? 1.18 : body.model === "Worker_Male" ? 1.03 : 1, k = (1.75 * top) / (b.max.y - b.min.y);
  root.scale.multiplyScalar(k); root.position.y -= b.min.y * k; const inner = new THREE.Group(); inner.add(root); inner.updateMatrixWorld(true);
  const bones = new Map<string, THREE.Object3D>(); root.traverse((o) => { if ((o as THREE.Bone).isBone) bones.set(o.name, o); }); const B = (n: string) => bones.get(n) ?? (() => { throw new Error(`Os absent : ${n}`); })();
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    if (!REST.has(m.geometry)) { const p = m.geometry.attributes.position!, rest = new Float32Array(p.count * 3), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { m.getVertexPosition(i, v); m.localToWorld(v); v.toArray(rest, i * 3); } m.geometry.setAttribute("rest", new THREE.BufferAttribute(rest, 3)); const t = new THREE.BufferGeometry(); t.setAttribute("position", new THREE.BufferAttribute(rest, 3)); if (m.geometry.index) t.setIndex(m.geometry.index); t.computeVertexNormals(); m.geometry.setAttribute("restN", t.attributes.normal!); REST.set(m.geometry, true); }
    const dress = (mat: THREE.Material) => { const c = (mat as THREE.MeshPhongMaterial).clone(); c.map = null; c.color.set(body.paint[mat.name] ?? "#ff00ff"); if (mat.name === "Face" || body.hide?.includes(mat.name)) c.visible = false; const t = body.tailor?.[mat.name]; c.userData = t && (t.parts?.length || t.pattern) ? { [TAILOR]: t } : {}; return c; };
    m.material = Array.isArray(m.material) ? m.material.map(dress) : dress(m.material);
  });
  const on = (bone: string, o: THREE.Object3D) => { inner.add(o); o.updateMatrixWorld(true); o.traverse((x) => { x.castShadow = x.receiveShadow = true; }); B(bone).attach(o); };
  const looks = drawFace(body.face, spec); if (dye && body.face.over) dyePixels(looks, dyer(plain, dye), drawFace({ ...body.face, over: () => {} }, spec));
  const face = facePatch(looks, root, body.model); on("Head", face); face.castShadow = false;
  // Chaussures et mains : les modèles n'ont que des moignons.
  const parts = body.tailor?.Skin?.parts ?? [], shoe = parts.find((q) => (q.y1 ?? 9) <= 0.13)?.color ?? body.paint.Skin!, hand = parts.filter((q) => (q.y0 ?? 9) <= 0.4 && (q.x ?? 0) > 0.15).at(-1)?.color ?? body.paint.Skin!;
  for (const [s, x] of [["R", -1], ["L", 1]] as const) {
    const sole = ball(0.1, shoe, [x * 0.155, 0.055, 0.045]); sole.scale.set(0.92, 0.68, 1.5); on(`Foot${s}`, sole);
    const fist = ball(0.083, hand, [x * 0.292, 0.41, 0.045]); fist.scale.set(0.85, 1.05, 1); on(`Fist${s}`, fist);
  }
  if (pose === "pointe") on("FistL", drum(0.03, 0.17, hand, [0.292, 0.29, 0.06]));
  body.wear?.(on, spec, pose);
  const mouth = new THREE.Object3D(); mouth.position.set(0, 1.3, 0.3); on("Head", mouth);
  const ankle = (s: "R" | "L") => B(`LowerLeg${s}_end`).getWorldPosition(new THREE.Vector3()), gap = { R: B("FootR").getWorldPosition(new THREE.Vector3()).sub(ankle("R")), L: B("FootL").getWorldPosition(new THREE.Vector3()).sub(ankle("L")) };
  // Buste d'abord, puis bras, jambes et tête.
  if (spec.lean) { spin(B("Abdomen"), [1, 0, 0], spec.lean * 0.6); spin(B("Torso"), [1, 0, 0], spec.lean * 0.4); }
  if (spec.head) { spin(B("Head"), [1, 0, 0], spec.head[0] - (spec.lean ?? 0) * 0.8); spin(B("Head"), [0, 1, 0], spec.head[1]); spin(B("Head"), [0, 0, 1], spec.head[2]); } else if (spec.lean) spin(B("Head"), [1, 0, 0], -spec.lean * 0.8);
  for (const s of ["R", "L"] as const) {
    aim(B(`UpperArm${s}`), B(`LowerArm${s}`), spec[s][0]); aim(B(`LowerArm${s}`), B(`Fist${s}`), spec[s][1]);
    const leg = spec[`leg${s}`]; if (!leg) continue;
    aim(B(`UpperLeg${s}`), B(`LowerLeg${s}`), leg[0]); aim(B(`LowerLeg${s}`), B(`LowerLeg${s}_end`), leg[1]);
    const foot = B(`Foot${s}`), at = ankle(s).add(gap[s]), bend = Math.atan2(-leg[1][2], -leg[1][1]); foot.position.copy(foot.parent!.worldToLocal(at)); foot.updateMatrixWorld(true); spin(foot, [1, 0, 0], Math.max(-0.4, Math.min(1.3, bend * 0.9)));
  }
  const size = body.tall ?? 1, bulk = body.build ?? [1, 1, 1]; inner.scale.set(size * bulk[0], size * bulk[1], size * bulk[2]);
  const tip = new THREE.Group(); tip.add(inner); if (spec.tip) tip.rotation.x = spec.tip;
  const group = new THREE.Group(); group.add(tip); tip.updateMatrixWorld(true); const low = box(tip).min.y; tip.position.y = -low + (spec.lift ?? 0);
  group.rotation.y = THREE.MathUtils.degToRad(spec.yaw ?? 20); group.updateMatrixWorld(true);
  return { group, mouth: mouth.getWorldPosition(new THREE.Vector3()), height: 1.75 * size };
}

const ROBOT: Record<string, [clip: string, at: number, yaw: number]> = {
  neutre: ["Idle", 0.1, 24], parle: ["Wave", 0.45, 24], pointe: ["Punch", 0.42, 30], court: ["Running", 0.3, 55], vole: ["Jump", 0.5, 40], accroupi: ["Sitting", 0.98, 30], surpris: ["Jump", 0.35, 18], victoire: ["Dance", 0.3, 20], "réfléchit": ["No", 0.3, 26], "en-garde": ["Punch", 0.2, 30], abattu: ["Death", 0.35, 25],
  debout: ["Idle", 0.1, 42], dit: ["ThumbsUp", 0.5, 42], pas1: ["Walking", 0, 55], pas2: ["Walking", 0.25, 55], pas3: ["Walking", 0.5, 55], pas4: ["Walking", 0.75, 55],
};
/** Croquis : le robot libre de Quaternius, repeint, avec une lampe pour chapeau et des yeux qui s'allument. */
async function croquis(costume: string, pose: string): Promise<Figure> {
  const { root, clips } = await load("animated-lowpoly-robot/Robot"), on = costume !== "éteint", [name, at, yaw] = ROBOT[on ? pose : pose.startsWith("pas") || pose === "accroupi" ? pose : "neutre"]!;
  const b = box(root), k = 1.18 / (b.max.y - b.min.y); root.scale.multiplyScalar(k); root.position.y -= b.min.y * k; const inner = new THREE.Group(); inner.add(root); inner.updateMatrixWorld(true);
  const color: Record<string, string> = { Main: on ? "#8ECAE6" : "#7FA6B8", Grey: "#D7E3EA", Black: "#023047" };
  let head: THREE.Object3D | null = null; root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === "Head") head = o; const m = o as THREE.Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const p = (x: THREE.Material) => { const c = (x as THREE.MeshPhongMaterial).clone(); c.map = null; c.color.set(color[x.name] ?? "#fff"); return c; }; m.material = Array.isArray(m.material) ? m.material.map(p) : p(m.material); });
  const put = (o: THREE.Object3D) => { inner.add(o); o.updateMatrixWorld(true); o.traverse((x) => { x.castShadow = x.receiveShadow = true; }); head!.attach(o); };
  // Lampe d'architecte posée sur la tête.
  put(drum(0.05, 0.14, "#D7E3EA", [0, 1.22, 0])); put(drum(0.17, 0.13, "#FFB703", [0, 1.35, 0.02], "y", 0.07)); put(ball(0.085, on ? "#FFF3B0" : "#C7BFA6", [0, 1.3, 0.05], on ? 1.4 : 0));
  // Yeux du modèle, vus de face : on y pose des pastilles qui brillent.
  for (const [x, z] of [[-0.215, 0.345], [0.195, 0.345]] as const) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.072, 24), flat(on ? "#FFE36E" : "#44606e", on ? 1.3 : 0)); e.position.set(x, 1.0, z + 0.02); put(e); if (on) { const q = new THREE.Mesh(new THREE.CircleGeometry(0.03, 18), flat("#023047")); q.position.set(x + 0.012, 1.0, z + 0.03); put(q); } else { const lid = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.018), flat("#17121f")); lid.position.set(x, 0.99, z + 0.03); put(lid); } }
  const mouth = new THREE.Object3D(); mouth.position.set(0, 0.85, 0.35); put(mouth);
  const clip = clips.find((c) => c.name.endsWith(`Robot_${name}`))!, mixer = new THREE.AnimationMixer(root); mixer.clipAction(clip).play(); mixer.setTime(at * clip.duration * 0.999);
  const group = new THREE.Group(); group.add(inner); inner.updateMatrixWorld(true);
  if (costume === "bouclier") for (const a of [-0.75, 0.75]) { const r = new THREE.Group(), bar = block(0.13, 1.15, 0.03, "#FFB703", [0, -0.575, 0]); r.add(bar); for (let i = 0; i < 11; i++) r.add(block(i % 5 ? 0.03 : 0.06, 0.012, 0.012, "#17121f", [i % 5 ? -0.045 : -0.03, -0.5 + i * 0.1, 0.02])); r.position.set(0, 0.55, 0.62 + (a > 0 ? 0.04 : 0)); r.rotation.z = a; inner.add(r); r.traverse((x) => { x.castShadow = x.receiveShadow = true; }); }
  group.rotation.y = THREE.MathUtils.degToRad(yaw); group.updateMatrixWorld(true);
  return { group, mouth: mouth.getWorldPosition(new THREE.Vector3()), height: 1.4 };
}
/** Robot Rature : un vrai gribouillis, un œil, deux bras-gommes, sur les jambes d'un robot. */
async function rature(costume: string, pose: string): Promise<Figure> {
  const alert = costume === "alerte" || pose === "surpris", inner = new THREE.Group(), pts: THREE.Vector3[] = [];
  for (let i = 0; i < 95; i++) { const a = i * 2.399, u = Math.sin(i * 1.7) * 0.9, r = 0.3 + 0.05 * Math.sin(i * 3.1); pts.push(new THREE.Vector3(Math.cos(a) * Math.sqrt(1 - u * u) * r, 0.68 + u * r * 1.05, Math.sin(a) * Math.sqrt(1 - u * u) * r * 0.9)); }
  inner.add(Object.assign(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.022, 7), flat("#4A515A")))); inner.add(ball(0.27, "#22272D", [0, 0.68, 0]));
  inner.add(drum(0.17, 0.1, "#DEE2E6", [0, 0.72, 0.27], "z")); const eye = ball(0.13, alert ? "#FF4D4D" : "#AEB6BE", [0, 0.72, 0.29], alert ? 1.25 : 0); eye.scale.z = 0.55; inner.add(eye); const pupil = ball(0.05, "#17121f", [0.02, 0.72, 0.355]); pupil.scale.z = 0.4; inner.add(pupil);
  const phase = { pas1: 1, pas3: -1 }[pose] ?? 0, up = alert ? 1 : 0;
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * 0.12, 0.42, 0], [s * 0.19, 0.28, 0.05 + phase * s * 0.05], [s * 0.13, 0.14, phase * s * 0.12], [s * 0.15, 0.06, 0.02 + phase * s * 0.16]].map((p) => new THREE.Vector3(...p as V))), 24, 0.024, 8), flat("#4A515A")); inner.add(leg, block(0.15, 0.08, 0.22, "#DEE2E6", [s * 0.15, 0, 0.05 + phase * s * 0.16]));
    const hand: V = up ? [s * 0.58, 1.12, 0.12] : [s * 0.46, 0.4, 0.12]; inner.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * 0.28, 0.72, 0], [s * 0.45, up ? 0.78 : 0.68, 0.05], [s * (up ? 0.5 : 0.52), up ? 0.98 : 0.52, 0.1], hand].map((p) => new THREE.Vector3(...p as V))), 24, 0.024, 8), flat("#4A515A")));
    const gum = new THREE.Group(); gum.add(block(0.13, 0.2, 0.11, "#FF8FA3", [0, 0, 0]), block(0.136, 0.08, 0.116, "#5B8DEF", [0, -0.03, 0])); gum.position.set(hand[0], hand[1] - (up ? 0.02 : 0.18), hand[2]); gum.rotation.z = up ? -s * 0.35 : 0; inner.add(gum);
  }
  inner.traverse((x) => { x.castShadow = x.receiveShadow = true; });
  const group = new THREE.Group(); group.add(inner); group.rotation.y = THREE.MathUtils.degToRad(["debout", "dit", "pas1", "pas2", "pas3", "pas4"].includes(pose) ? 34 : 18); group.updateMatrixWorld(true);
  return { group, mouth: new THREE.Vector3(0.1, 0.6, 0.3), height: 1.05 };
}

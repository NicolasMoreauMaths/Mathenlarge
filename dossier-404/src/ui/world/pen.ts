// Petits outils de dessin, en cases : (0 ; 0) est le coin en haut à gauche de l'objet, et y négatif monte.
export type Ctx = CanvasRenderingContext2D;

const cache = new Map<string, string>();
/** k > 0 éclaircit la couleur, k < 0 l'assombrit */
export function shade(hex: string, k: number): string {
  const id = hex + k, known = cache.get(id);
  if (known) return known;
  const n = parseInt(hex.slice(1), 16), to = k > 0 ? 255 : 0, a = Math.abs(k);
  const out = "#" + [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (to - c) * a).toString(16).padStart(2, "0")).join("");
  cache.set(id, out);
  return out;
}
/** Un nombre de 0 à 1 qui a l'air dû au hasard, mais toujours le même au même endroit */
export function speck(x: number, y: number, s = 0): number {
  let h = Math.imul(x * 73856093 ^ y * 19349663 ^ s * 83492791, 0x5bd1e995);
  h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2d); h ^= h >>> 13;
  return (h >>> 0) / 2 ** 32;
}

export class Pen {
  readonly c: Ctx;
  constructor(c: Ctx) { this.c = c; }
  path(x: number, y: number, w: number, h: number, r: number): void {
    const { c } = this, k = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath(); c.moveTo(x + k, y);
    c.arcTo(x + w, y, x + w, y + h, k); c.arcTo(x + w, y + h, x, y + h, k); c.arcTo(x, y + h, x, y, k); c.arcTo(x, y, x + w, y, k); c.closePath();
  }
  rect(x: number, y: number, w: number, h: number, color: string | CanvasGradient, r = 0): void { this.c.fillStyle = color; if (r) { this.path(x, y, w, h, r); this.c.fill(); } else this.c.fillRect(x, y, w, h); }
  frame(x: number, y: number, w: number, h: number, color: string, t = 0.03, r = 0): void { this.c.strokeStyle = color; this.c.lineWidth = t; this.path(x, y, w, h, r); this.c.stroke(); }
  oval(x: number, y: number, rx: number, ry: number, color: string | CanvasGradient): void { this.c.fillStyle = color; this.c.beginPath(); this.c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); this.c.fill(); }
  line(points: number[], color: string, t = 0.04): void {
    const { c } = this;
    c.strokeStyle = color; c.lineWidth = t; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i]!, points[i + 1]!);
    c.stroke();
  }
  shape(points: number[], color: string | CanvasGradient): void {
    const { c } = this;
    c.fillStyle = color; c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i]!, points[i + 1]!);
    c.closePath(); c.fill();
  }
}

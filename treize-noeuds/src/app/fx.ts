// Particules, ondes et secousse. Rien n'est tiré au sort : un compteur suffit à varier les éclats.
import { type Ctx, dice, frames, sprite } from "./art.ts";

type Bit = { x: number; y: number; vx: number; vy: number; g: number; life: number; max: number; size: number; color: string };
type Anim = { name: string; x: number; y: number; t: number; pace: number };
type Ring = { x: number; y: number; r: number; v: number; t: number; max: number; color: string };
export class Fx {
  #bits: Bit[] = []; #anims: Anim[] = []; #rings: Ring[] = []; #n = 0;
  shake = 0; #shakePx = 0;
  calm = false;
  clear(): void { this.#bits = []; this.#anims = []; this.#rings = []; this.shake = 0; }
  #roll(): number { return dice(++this.#n, 77); }
  jolt(frames: number, px: number): void { this.shake = Math.max(this.shake, frames); this.#shakePx = px; }
  get offset(): { x: number; y: number } { const k = this.#shakePx * Math.min(1, this.shake / 6); return this.shake > 0 ? { x: Math.round(Math.sin(this.shake * 2.3) * k), y: Math.round(Math.cos(this.shake * 3.1) * k) } : { x: 0, y: 0 }; }
  /** Éclats dans une direction (dx, dy), ou tout autour si elle est nulle. */
  burst(x: number, y: number, n: number, colors: string[], o: { dx?: number; dy?: number; speed?: number; spread?: number; life?: number; g?: number; size?: number } = {}): void {
    const { dx = 0, dy = 0, speed = 2, spread = Math.PI * 2, life = 24, g = 0.06, size = 3 } = o, base = Math.atan2(dy, dx), all = dx || dy ? spread : Math.PI * 2;
    if (this.calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) { const a = base + (this.#roll() - 0.5) * all, v = speed * (0.35 + this.#roll() * 0.9), l = life * (0.6 + this.#roll() * 0.6); this.#bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, life: l, max: l, size: this.#roll() > 0.6 ? size + 1 : size - 1, color: colors[i % colors.length]! }); }
    if (this.#bits.length > 400) this.#bits.splice(0, this.#bits.length - 400);
  }
  anim(name: string, x: number, y: number, pace = 3): void { this.#anims.push({ name, x, y, t: 0, pace }); }
  ring(x: number, y: number, color: string, v = 2.4, max = 18, r = 4): void { this.#rings.push({ x, y, r, v, t: 0, max, color }); }
  tick(): void {
    if (this.shake > 0) this.shake--;
    for (const b of this.#bits) { b.x += b.vx; b.y += b.vy; b.vy += b.g; b.vx *= 0.94; b.vy *= 0.97; b.life--; }
    this.#bits = this.#bits.filter((b) => b.life > 0);
    for (const a of this.#anims) a.t++;
    this.#anims = this.#anims.filter((a) => a.t < frames(a.name) * a.pace);
    for (const r of this.#rings) { r.t++; r.r += r.v; r.v *= 0.93; }
    this.#rings = this.#rings.filter((r) => r.t < r.max);
  }
  draw(g: Ctx): void {
    for (const r of this.#rings) { const q = 1 - r.t / r.max; g.globalAlpha = q; g.strokeStyle = r.color; g.lineWidth = 1 + 4 * q; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 7); g.stroke(); }
    for (const b of this.#bits) { g.globalAlpha = Math.min(1, (b.life / b.max) * 1.6); g.fillStyle = b.color; const s = Math.max(1, Math.round(b.size * (0.4 + (0.6 * b.life) / b.max))); g.fillRect(Math.round(b.x - s / 2), Math.round(b.y - s / 2), s, s); }
    g.globalAlpha = 1;
    for (const a of this.#anims) { const k = Math.floor(a.t / a.pace); sprite(g, a.name, k, a.x - 20, a.y - 20); }
  }
}

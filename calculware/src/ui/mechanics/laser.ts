import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot, Tok } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink } from "./draw.ts";

const MELT_SEC = 0.42, SPREAD = 1.05;

/** Un rayon frappe un miroir : on tourne le miroir, et on garde le rayon sur la bonne cible. */
export class Laser extends Arena {
  #sheet = this.sheet("over");
  #source: HTMLElement;
  #beam: string;
  #a = 0;
  #want: number | null = null;
  #heat: { t: Tok; k: number } | null = null;
  #on = false;
  #keys = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"laser">;
    super(d, "laser", skin.item);
    this.#beam = skin.beam;
    this.#source = this.prop(skin.source, "source");
    this.el.style.setProperty("--beam", skin.beam);
    this.follow({ down: (p) => { this.#on = true; this.#want = this.#toward(p); }, move: (p) => { this.#want = this.#toward(p); }, up: () => { this.#on = false; } });
    window.addEventListener("keyup", this.#stop);
  }
  get #mirror(): Spot { return { x: this.w / 2, y: this.hgt * 0.88 }; }
  #toward(p: Spot): number { const o = this.#mirror; return clamp(Math.atan2((p.x - o.x) / (this.w * 0.4), Math.max(0.05, (o.y - p.y) / (this.hgt * 0.7))) * 1.05, -1.25, 1.25); }
  #slot(i: number): number { const n = this.toks.length; return -SPREAD + 2 * SPREAD * i / Math.max(1, n - 1); }
  #point(a: number): Spot { const o = this.#mirror; return { x: o.x + this.w * 0.405 * Math.sin(a) / Math.sin(SPREAD), y: o.y - this.hgt * 0.68 * (0.42 + 0.58 * Math.cos(a)) }; }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(Math.min(this.hgt * 0.26, this.w / n * 0.58), this.w / n * 0.98);
    for (const t of this.toks) { const p = this.#point(this.#slot(t.i)); this.settle(t, p.x, p.y); }
    this.pose(this.#source, this.w * 0.08, this.hgt * 0.88, "rotate(90deg)");
    this.#draw();
  }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    if (this.#keys) this.#a = clamp(this.#a + this.#keys * dt * 1.9, -1.25, 1.25);
    else if (this.#want !== null) this.#a += (this.#want - this.#a) * Math.min(1, dt * 14);
    const gap = 2 * SPREAD / Math.max(1, this.toks.length - 1), t = this.#on ? this.toks.find((x) => Math.abs(this.#slot(x.i) - this.#a) < gap * 0.32) ?? null : null;
    if (!t) this.#heat = null; else if (this.#heat?.t !== t) this.#heat = { t, k: 0 };
    if (this.#heat && (this.#heat.k += dt / MELT_SEC) >= 1) { const { t: done } = this.#heat; this.#heat = null; this.pick(done); }
    for (const x of this.toks) { x.el.classList.toggle("hot", x === t); x.el.style.setProperty("--heat", String(x === t ? this.#heat?.k ?? 0 : 0)); }
    this.#draw();
  }
  #draw(): void {
    const o = this.#mirror, p = this.#point(this.#a), x0 = this.w * 0.08 + this.s * 0.3, turn = this.#a * 90 / Math.PI - 45, r = Math.min(this.hgt * 0.1, 48);
    // Éteint, le rayon se devine : on sait où il ira.
    const ray = (d: string) => (this.#on ? `<path d="${d}" fill="none" stroke="${this.#beam}" stroke-width="20" opacity=".35" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${this.#beam}" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` : this.d.view.guides ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round" opacity=".6"/>` : "");
    this.#sheet.innerHTML = `${ray(`M${x0} ${o.y}L${o.x} ${o.y}L${p.x} ${p.y}`)}<g transform="translate(${o.x} ${o.y}) rotate(${turn})"><rect x="${-r * 1.15}" y="-3" width="${r * 2.3}" height="17" rx="7" fill="#C9F1FF" ${ink(5)}/></g><circle cx="${o.x}" cy="${o.y + 7}" r="9" fill="#FFD23F" ${ink(4)}/>`;
  }
  #stop = (e: KeyboardEvent): void => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") this.#keys = 0; if (e.key === " ") this.#on = false; };
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === " " || key === "Enter") { this.begin(); this.#on = true; return true; }
    if (key !== "ArrowLeft" && key !== "ArrowRight") return false;
    this.begin(); this.#want = null; this.#keys = (key === "ArrowLeft") !== this.d.view.mirror ? -1 : 1;
    return true;
  }
  destroy(): void { window.removeEventListener("keyup", this.#stop); super.destroy(); }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { h } from "../dom.ts";
import { Arena, shuffled } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";

/** Creuser un tunnel jusqu'à ce que l'on cherche, sans déterrer le reste. */
export class Dig extends Arena {
  #digger: HTMLElement;
  #tunnel = h("canvas", { class: "soil-canvas" }) as HTMLCanvasElement;
  #p: Spot = { x: 0, y: 0 };
  #goal: Spot | null = null;
  #keys = { x: 0, y: 0 };
  #soil: string;
  #order: number[];
  #way = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"dig">;
    super(d, "dig", skin.item);
    this.#soil = skin.soil;
    this.stage.append(this.#tunnel);
    this.#digger = this.prop(skin.digger, "digger");
    this.el.append(this.#digger);
    this.#order = shuffled(this.toks.map((_, i) => i));
    this.follow({ down: (p) => { this.#goal = p; }, move: (p, held) => { if (held) this.#goal = p; }, up: () => { this.#goal = null; } });
    window.addEventListener("keyup", this.#stop);
  }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(Math.min(this.hgt * 0.23, this.w * 0.14), this.w * 0.29);
    // Deux profondeurs, en quinconce : on passe toujours entre deux étiquettes.
    this.toks.forEach((t) => { const k = this.#order[t.i]!, deep = k % 2; this.settle(t, this.w * (k + 0.5) / n + (n > 4 ? 0 : 0), this.hgt * (deep ? 0.8 : 0.47)); });
    if (!this.#p.x) this.#p = { x: this.w / 2, y: this.hgt * 0.1 };
    const c = this.#tunnel;
    c.width = Math.round(this.w); c.height = Math.round(this.hgt);
    const g = c.getContext("2d")!;
    g.fillStyle = this.#soil; g.fillRect(0, this.hgt * 0.2, c.width, c.height);
    g.fillStyle = "#14101C"; g.fillRect(0, this.hgt * 0.2 - 5, c.width, 6);
    // Des cailloux semés dans la terre.
    for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? "#14101c26" : "#ffffff2e"; g.beginPath(); g.ellipse((i * 137.5) % c.width, this.hgt * 0.24 + (i * 89.3) % (this.hgt * 0.76), 5 + i % 5, 4 + i % 3, i, 0, 7); g.fill(); }
    this.#draw();
  }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    const v = Math.min(this.w, this.hgt * 1.8) * 0.72 * dt, g = this.#goal, was = { ...this.#p };
    let dx = this.#keys.x, dy = this.#keys.y;
    if (g) { dx = g.x - this.#p.x; dy = g.y - this.#p.y; }
    const far = Math.hypot(dx, dy);
    if (far > (g ? 3 : 0)) {
      const k = Math.min(g ? far : v, v) / far;
      this.#p.x = Math.min(this.w - 8, Math.max(8, this.#p.x + dx * k)); this.#p.y = Math.min(this.hgt - 8, Math.max(this.hgt * 0.08, this.#p.y + dy * k));
      const c = this.#tunnel.getContext("2d")!;
      c.globalCompositeOperation = "destination-out"; c.lineCap = "round"; c.lineWidth = this.s * 0.72;
      c.beginPath(); c.moveTo(this.fx(was.x), was.y); c.lineTo(this.fx(this.#p.x) + 0.1, this.#p.y); c.stroke();
      c.globalCompositeOperation = "source-over";
      this.#way += v;
      if (this.#way > this.s * 0.5) { this.#way = 0; this.d.cue("slider_move"); }
    }
    const t = this.nearest(this.#p, this.s * 0.56);
    if (t) this.pick(t);
    this.#draw();
  }
  #draw(): void { this.pose(this.#digger, this.#p.x, this.#p.y, `rotate(${this.#goal || this.#keys.x || this.#keys.y ? Math.sin(this.#way) * 8 : 0}deg)`); }
  #stop = (e: KeyboardEvent): void => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") this.#keys.x = 0; if (e.key === "ArrowUp" || e.key === "ArrowDown") this.#keys.y = 0; };
  key(key: string): boolean {
    if (this.locked || !key.startsWith("Arrow")) return false;
    this.begin();
    if (key === "ArrowLeft" || key === "ArrowRight") this.#keys.x = (key === "ArrowLeft") !== this.d.view.mirror ? -1 : 1; else this.#keys.y = key === "ArrowUp" ? -1 : 1;
    return true;
  }
  destroy(): void { window.removeEventListener("keyup", this.#stop); super.destroy(); }
}

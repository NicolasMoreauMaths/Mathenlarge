import type { SkinOf } from "../../schemas/scenes.ts";
import { Arena, SPACE } from "./arena.ts";
import type { Tok } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink, rect } from "./draw.ts";

const SHOT_SEC = 0.2, RELOAD_SEC = 0.3, SPREAD = 1.02;

/** Le canon se balance tout seul : on tire quand il vise la bonne cible. */
export class Cannon extends Arena {
  #sheet = this.sheet();
  #ball: HTMLElement;
  #color: string;
  #phase = Math.random() * 6;
  #aim = 0;
  #shot: { a: number; t: number; hit: Tok | null } | null = null;
  #rest = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"cannon">;
    super(d, "cannon", skin.item);
    this.#color = skin.barrel;
    this.#ball = this.prop(skin.ammo, "shell-ball");
    this.follow({ down: () => this.#fire() });
  }
  /** Angle de chaque cible, réparti en éventail. */
  #slot(i: number): number { const n = this.toks.length; return n === 1 ? 0 : -SPREAD + 2 * SPREAD * i / (n - 1); }
  #point(a: number, k = 1) { return { x: this.w / 2 + this.w * 0.41 * Math.sin(a) / Math.sin(SPREAD) * k, y: this.hgt * 0.93 - this.hgt * 0.7 * (Math.cos(a) * 0.72 + 0.28) * k }; }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(Math.min(this.hgt * 0.27, this.w / n * 0.62), this.w / n * 0.98);
    for (const t of this.left) { const p = this.#point(this.#slot(t.i)); this.settle(t, p.x, p.y); }
    this.#draw();
  }
  #aimed(): Tok | null {
    const gap = SPREAD * 2 / Math.max(1, this.toks.length - 1);
    return this.left.find((t) => Math.abs(this.#slot(t.i) - this.#aim) < gap * 0.42) ?? null;
  }
  #fire(): void {
    if (this.#shot || this.#rest > 0) return;
    this.#shot = { a: this.#aim, t: 0, hit: this.#aimed() };
    this.d.cue("cut");
  }
  tick(dt: number): void {
    if (!this.w) return;
    this.#rest -= dt;
    if (!this.#shot && !this.locked) { this.#phase += dt * this.d.view.speed * 5.6 / (this.toks.length * 0.8 + 0.6); this.#aim = Math.sin(this.#phase) * (SPREAD + 0.12); }
    const s = this.#shot;
    if (s) {
      s.t += dt / SHOT_SEC;
      if (s.t >= 1) { this.#shot = null; this.#rest = RELOAD_SEC; if (s.hit) this.pick(s.hit); }
    }
    this.#draw();
  }
  after(dt: number): void { if (!this.el.classList.contains("solved")) this.tick(dt); }
  #draw(): void {
    const o = this.#point(0, 0), p = this.#point(this.#aim), turn = Math.atan2(p.x - o.x, o.y - p.y) * 180 / Math.PI, size = Math.min(this.hgt * 0.2, 110), s = this.#shot;
    for (const t of this.toks) t.el.classList.toggle("hot", this.d.view.guides && !s && t === this.#aimed());
    this.#sheet.innerHTML = `${this.d.view.guides ? `<path d="M${o.x} ${o.y}L${p.x} ${p.y}" stroke="${INK}" stroke-width="5" stroke-dasharray="2 15" stroke-linecap="round" opacity=".55"/>` : ""}<g transform="translate(${o.x} ${o.y}) rotate(${turn})"><g transform="translate(0 ${s ? (1 - s.t) * 14 : 0})">${rect(-size * 0.27, -size * 1.05, size * 0.54, size * 1.15, 14, this.#color, 6)}${rect(-size * 0.34, -size * 1.12, size * 0.68, size * 0.24, 9, this.#color, 6)}</g></g><circle cx="${o.x}" cy="${o.y + size * 0.08}" r="${size * 0.44}" fill="#fff" ${ink(6)}/><circle cx="${o.x}" cy="${o.y + size * 0.08}" r="${size * 0.14}" fill="${INK}"/>`;
    this.#ball.classList.toggle("on", !!s);
    if (s) { const b = this.#point(s.a, s.t); this.pose(this.#ball, b.x, b.y, `rotate(${s.t * 400}deg)`); }
  }
  key(key: string): boolean { if (this.locked || !SPACE.includes(key)) return false; this.begin(); this.#fire(); return true; }
}

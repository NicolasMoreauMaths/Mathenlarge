import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, h } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Deps } from "./base.ts";

const EVERY_SEC = 0.32, SHOT_SEC = 0.42;

/** Ils descendent en se dandinant : on se place dessous et on tire. */
export class Invaders extends Arena {
  #ship: HTMLElement;
  #x = 0;
  #want: number | null = null;
  #keys = 0;
  #shots: { el: HTMLElement; x: number; y: number }[] = [];
  #wait = 0;
  #time = 0;
  #fire = false;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"invaders">;
    super(d, "invaders", skin.item);
    this.el.style.setProperty("--sky", skin.sky);
    this.el.style.setProperty("--shot", skin.shot);
    this.#ship = this.prop(skin.ship, "ship");
    this.follow({ down: (p) => { this.#want = p.x; this.#fire = true; }, move: (p) => { this.#want = p.x; } });
    window.addEventListener("keyup", this.#stop);
  }
  protected arrange(): void {
    this.resize(Math.min(this.hgt * 0.22, this.w * 0.14), this.w * 0.29);
    this.#x ||= this.w / 2;
    this.#march();
  }
  #march(): void {
    const n = this.toks.length, top = n > 3 ? Math.ceil(n / 2) : n;
    const sway = Math.sin(this.#time * 1.1) * this.w * 0.07, low = Math.min(this.hgt * 0.14, this.#time * this.hgt * 0.013);
    for (const t of this.left) { const row = t.i < top ? 0 : 1, inRow = row ? n - top : top, col = row ? t.i - top : t.i; this.put(t, this.w * (0.09 + 0.82 * (col + 0.5) / inRow) + sway * (row ? -1 : 1), this.hgt * (row ? 0.44 : 0.14) + low, `rotate(${Math.sin(this.#time * 6 + t.i) * 5}deg)`); }
  }
  tick(dt: number): void {
    if (!this.w) return;
    if (!this.locked) this.#time += dt * this.d.view.speed;
    this.#wait -= dt;
    if (this.#keys) { this.#want = null; this.#x += this.#keys * this.w * 0.95 * dt; } else if (this.#want !== null) this.#x += (this.#want - this.#x) * Math.min(1, dt * 22);
    this.#x = clamp(this.#x, this.s * 0.4, this.w - this.s * 0.4);
    this.#march();
    if ((this.#fire || this.held) && this.#wait <= 0 && !this.locked && (this.#want === null || Math.abs(this.#want - this.#x) < this.w * 0.03)) {
      this.#fire = false; this.#wait = EVERY_SEC;
      const el = h("div", { class: "bolt-shot" }); this.stage.append(el);
      this.#shots.push({ el, x: this.#x, y: this.hgt * 0.82 });
      this.d.cue("slider_move");
    }
    for (const s of [...this.#shots]) {
      s.y -= this.hgt / SHOT_SEC * dt;
      const hit = this.locked ? null : this.left.filter((t) => Math.abs(t.x - s.x) < Math.max(this.s * 0.6, t.el.offsetWidth * 0.45) && s.y < t.y + this.s * 0.5 && s.y > t.y - this.s * 0.7).sort((a, b) => b.y - a.y)[0];
      if (hit || s.y < -20) { s.el.remove(); this.#shots.splice(this.#shots.indexOf(s), 1); }
      if (hit) { this.pick(hit); continue; }
      this.pose(s.el, s.x, s.y);
    }
    this.pose(this.#ship, this.#x, this.hgt * 0.86);
  }
  after(dt: number): void { if (!this.el.classList.contains("solved")) this.tick(dt); }
  #stop = (e: KeyboardEvent): void => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") this.#keys = 0; };
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === " " || key === "Enter" || key === "ArrowUp") { this.begin(); this.#fire = true; return true; }
    if (key !== "ArrowLeft" && key !== "ArrowRight") return false;
    this.begin(); this.#keys = (key === "ArrowLeft") !== this.d.view.mirror ? -1 : 1;
    return true;
  }
  destroy(): void { window.removeEventListener("keyup", this.#stop); super.destroy(); }
}

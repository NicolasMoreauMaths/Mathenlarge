import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, h } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Tok } from "./arena.ts";
import type { Deps } from "./base.ts";

const STAY_SEC = 0.6;

/** Niveau à bulle : on penche, la bulle glisse, et il faut la tenir sur la bonne réponse. */
export class Level extends Arena {
  #bubble: HTMLElement;
  #x = 0;
  #v = 0;
  #push = 0;
  #keys = 0;
  #lean = 0;
  #stay: { t: Tok; k: number } | null = null;
  #tube = h("i", { class: "tube" });
  #marks: HTMLElement[];

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"level">;
    super(d, "level", null);
    this.el.style.setProperty("--liquid", skin.liquid);
    this.stage.append(this.#tube);
    this.#marks = this.toks.map(() => { const m = h("i", { class: "slot-mark" }); this.stage.append(m); return m; });
    this.#bubble = this.prop(skin.bubble, "spirit");
    this.follow({ down: (p) => { this.#push = clamp((p.x - this.#x) / (this.w * 0.12), -1, 1); this.#aim = p.x; }, move: (p, held) => { if (held) this.#aim = p.x; }, up: () => { this.#aim = null; } });
    window.addEventListener("keyup", this.#stop);
  }
  #aim: number | null = null;
  /** Milieu de chaque case ; au centre, une place neutre d'où part la bulle. */
  #slot(i: number): number { const n = this.toks.length, left = Math.floor(n / 2); return this.w * (i < left ? 0.4 * (i + 0.5) / left : 0.6 + 0.4 * (i - left + 0.5) / (n - left)); }
  protected arrange(): void {
    const n = this.toks.length, most = Math.ceil(n / 2), cell = this.w * 0.4 / most;
    this.resize(this.hgt * 0.26, cell);
    this.toks.forEach((t) => { this.settle(t, this.#slot(t.i), this.hgt * 0.26); this.pose(this.#marks[t.i]!, this.#slot(t.i), this.hgt * 0.62); this.#marks[t.i]!.style.width = `${(t.i < Math.floor(n / 2) ? this.w * 0.4 / Math.floor(n / 2) : cell) * 0.84}px`; });
    this.#x ||= this.w / 2;
    this.#draw();
  }
  tilt(side: number): void { this.#lean = this.d.view.mirror ? -side : side; }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    this.#push = this.#keys || this.#lean || (this.#aim === null ? 0 : clamp((this.#aim - this.#x) / (this.w * 0.12), -1, 1));
    if (this.#push) this.begin();
    this.#v += (this.#push * 4.2 - this.#v * 4.4) * dt;
    this.#x += this.#v * this.w * dt;
    if (this.#x < this.w * 0.05 || this.#x > this.w * 0.95) { this.#x = clamp(this.#x, this.w * 0.05, this.w * 0.95); this.#v *= -0.3; }
    const n = this.toks.length, left = Math.floor(n / 2), t = this.toks.find((k) => Math.abs(this.#slot(k.i) - this.#x) < this.w * 0.2 / (k.i < left ? left : n - left) * 0.86) ?? null;
    if (!t || Math.abs(this.#v) > 0.5) this.#stay = null; else if (this.#stay?.t !== t) this.#stay = { t, k: 0 };
    if (this.#stay && (this.#stay.k += dt / STAY_SEC) >= 1) { const { t: done } = this.#stay; this.#stay = null; this.pick(done); }
    this.toks.forEach((k) => { const on = this.#stay?.t === k; k.el.classList.toggle("hot", on); this.#marks[k.i]!.style.setProperty("--fill", String(on ? this.#stay!.k : 0)); });
    this.#draw();
  }
  #draw(): void {
    const a = (this.d.view.mirror ? -1 : 1) * this.#push * 5;
    this.stage.style.transform = `rotate(${a}deg)`;
    this.pose(this.#bubble, this.#x, this.hgt * 0.62, `scale(${1 + Math.abs(this.#v) * 0.3}, 1)`);
  }
  reveal(): void { this.stage.style.transform = ""; super.reveal(); }
  #stop = (e: KeyboardEvent): void => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") this.#keys = 0; };
  key(key: string): boolean { if (this.locked || (key !== "ArrowLeft" && key !== "ArrowRight")) return false; this.begin(); this.#keys = (key === "ArrowLeft") !== this.d.view.mirror ? -1 : 1; return true; }
  destroy(): void { window.removeEventListener("keyup", this.#stop); super.destroy(); }
}

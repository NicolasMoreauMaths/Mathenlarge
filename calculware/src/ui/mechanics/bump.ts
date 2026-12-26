import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import { Arena, SPACE } from "./arena.ts";
import type { Tok } from "./arena.ts";
import type { Deps } from "./base.ts";

const JUMP_SEC = 0.2;

/** Des blocs suspendus : on court dessous, on saute, on cogne le bon avec la tête. */
export class Bump extends Arena {
  #hero: HTMLElement;
  #x = 0;
  #want: number | null = null;
  #keys = 0;
  /** Saut en cours : de 0 à 1 en montant, de 1 à 2 en retombant. */
  #jump: { t: number; hit: Tok | null } | null = null;
  #armed = false;
  #step = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"bump">;
    super(d, "bump", null);
    this.el.style.setProperty("--block", skin.block);
    this.el.style.setProperty("--ground", skin.ground);
    this.stage.append(Object.assign(document.createElement("i"), { className: "soil" }));
    this.#hero = this.prop(skin.hero, "lead");
    // Le doigt guide, le lâcher fait sauter. Un simple appui sous un bloc : il y court, puis saute.
    this.follow({ down: (p) => { this.#want = p.x; this.#armed = false; }, move: (p) => { this.#want = p.x; }, up: (p) => { this.#want = p.x; this.#armed = true; } });
    window.addEventListener("keyup", this.#stop);
  }
  get #ground() { return this.hgt * 0.87 - this.s * 0.62; }
  get #roof() { return this.hgt * 0.26; }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(Math.min(this.hgt * 0.26, this.w / n * 0.8), this.w / n * 0.98);
    this.el.style.setProperty("--fs", `${this.font(this.w / n * 0.8, Math.max(24, Math.min(this.hgt * 0.1, 60)))}px`);
    this.el.style.setProperty("--bw", `${this.w / n * 0.9}px`);
    this.el.style.setProperty("--soil", `${this.hgt * 0.13}px`);
    this.#x ||= this.w * (this.elsewhere() + 0.5) / n;
    this.toks.forEach((t) => this.put(t, this.w * (t.i + 0.5) / n, this.#roof));
    this.#draw();
  }
  #over(): Tok | null { const n = this.toks.length, t = this.toks[clamp(Math.floor(this.#x / this.w * n), 0, n - 1)]!; return this.picked.includes(t.label) ? null : t; }
  #leap(): void { if (!this.#jump) { this.#jump = { t: 0, hit: this.#over() }; this.d.cue("bounce"); } }
  tick(dt: number): void {
    if (!this.w) return;
    const v = this.w * 1.7 * dt;
    if (this.#keys) { this.#x += this.#keys * v * 0.6; this.#step += dt * 16; }
    else if (this.#want !== null && !this.#jump) {
      const gap = this.#want - this.#x;
      this.#x += clamp(gap, -v, v);
      if (Math.abs(gap) > 4) this.#step += dt * 16; else if (this.#armed) { this.#armed = false; this.#leap(); }
    }
    this.#x = clamp(this.#x, this.s * 0.4, this.w - this.s * 0.4);
    const j = this.#jump;
    if (j) {
      const was = j.t;
      j.t += dt / JUMP_SEC;
      if (was < 1 && j.t >= 1 && j.hit) this.pick(j.hit);
      if (j.t >= 2) this.#jump = null;
    }
    this.#draw();
  }
  after(dt: number): void { if (!this.el.classList.contains("solved")) this.tick(dt); }
  #draw(): void {
    const k = this.#jump ? 1 - (1 - this.#jump.t) ** 2 : 0, top = this.#roof + this.s * 0.72, y = this.#ground + (top - this.#ground) * Math.max(0, k);
    this.pose(this.#hero, this.#x, y, `rotate(${this.#jump ? 0 : Math.sin(this.#step) * 7}deg)`);
    const over = this.#jump ? this.#jump.hit : this.#over();
    for (const t of this.toks) t.el.classList.toggle("hot", t === over);
  }
  #stop = (e: KeyboardEvent): void => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") this.#keys = 0; };
  key(key: string): boolean {
    if (this.locked) return false;
    if (SPACE.includes(key) || key === "ArrowUp") { this.begin(); this.#want = null; this.#leap(); return true; }
    if (key !== "ArrowLeft" && key !== "ArrowRight") return false;
    this.begin(); this.#want = null; this.#keys = (key === "ArrowLeft") !== this.d.view.mirror ? -1 : 1;
    return true;
  }
  destroy(): void { window.removeEventListener("keyup", this.#stop); super.destroy(); }
}

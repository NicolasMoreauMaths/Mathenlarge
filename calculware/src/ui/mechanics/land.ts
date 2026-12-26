import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Deps } from "./base.ts";

/** Durée de la descente, à la vitesse 1 ; et accélération quand on plonge exprès. */
const FALL_SEC = 6, DIVE = 4.6;

/** Un parachute descend, le vent le pousse : on le guide jusqu'à la bonne piste. */
export class Land extends Arena {
  #pod: HTMLElement;
  #x = 0;
  #v = 0;
  #k = 0;
  #want: number | null = null;
  #keys = 0;
  #lean = 0;
  #dive = false;
  #time = Math.random() * 6;
  #down = false;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"land">;
    super(d, "land", skin.pad);
    this.el.style.setProperty("--ground", skin.ground);
    this.stage.append(Object.assign(document.createElement("i"), { className: "soil" }));
    this.#pod = this.prop("parachute", "pod", this.prop(skin.pod, "jumper"));
    const steer = (p: { x: number; y: number }) => { this.#want = p.x; this.#keys = 0; this.#dive = this.held && p.y > this.hgt * 0.68; };
    this.follow({ down: steer, move: steer, up: () => { this.#dive = false; } });
    window.addEventListener("keyup", this.#stop);
  }
  protected arrange(): void {
    const n = this.toks.length;
    this.resize(Math.min(this.hgt * 0.22, this.w / n * 0.72), this.w / n * 0.98);
    this.el.style.setProperty("--soil", `${this.hgt * 0.16}px`);
    this.#x ||= this.w * (this.elsewhere() + 0.5) / n;
    this.toks.forEach((t) => this.settle(t, this.w * (t.i + 0.5) / n, this.hgt - this.s * 0.72));
    this.#draw();
  }
  tilt(side: number): void { this.#lean = Math.abs(side) > 0.08 ? (this.d.view.mirror ? -side : side) : 0; }
  tick(dt: number): void {
    if (this.locked || !this.w || this.#down) return;
    this.#time += dt;
    const gust = Math.sin(this.#time * 1.7) * 0.22, push = this.#keys || this.#lean * 1.4 || (this.#want === null ? 0 : clamp((this.#want - this.#x) / (this.w * 0.09), -1.3, 1.3));
    this.#v += (push * 3.4 + gust - this.#v * 4.6) * dt;
    this.#x = clamp(this.#x + this.#v * this.w * dt, this.s * 0.5, this.w - this.s * 0.5);
    this.#k += dt * this.d.view.speed / FALL_SEC * (this.#dive ? DIVE : 1);
    this.#draw();
    if (this.#k < 1) return;
    this.#down = true;
    const n = this.toks.length;
    this.pick(this.toks[clamp(Math.floor(this.#x / this.w * n), 0, n - 1)]!);
  }
  #draw(): void {
    const n = this.toks.length, over = clamp(Math.floor(this.#x / this.w * n), 0, n - 1);
    this.pose(this.#pod, this.#x, this.s * 0.3 + (this.hgt - this.s * 2) * Math.min(1, this.#k), `rotate(${(this.d.view.mirror ? -1 : 1) * this.#v * 26}deg)`);
    this.toks.forEach((t, i) => t.el.classList.toggle("hot", i === over));
  }
  #stop = (e: KeyboardEvent): void => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") this.#keys = 0; if (e.key === "ArrowDown") this.#dive = false; };
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "ArrowDown" || key === " ") { this.begin(); this.#dive = true; return true; }
    if (key !== "ArrowLeft" && key !== "ArrowRight") return false;
    this.begin(); this.#want = null; this.#keys = (key === "ArrowLeft") !== this.d.view.mirror ? -1 : 1;
    return true;
  }
  destroy(): void { window.removeEventListener("keyup", this.#stop); super.destroy(); }
}

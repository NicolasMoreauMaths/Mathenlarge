import type { SkinOf } from "../../schemas/scenes.ts";
import type { Deps } from "./base.ts";
import { INK, ink, line } from "./draw.ts";
import { Track } from "./track.ts";

/** Quelqu'un va tomber du ciel à une position donnée : on glisse le matelas dessous, et il saute dès qu'on lâche. */
export class Rescue extends Track {
  #victim: HTMLElement;
  #cloud: HTMLElement;
  #skin: SkinOf<"rescue">;
  #time = Math.random() * 9;
  #lean = 0;
  #end = 0;

  constructor(d: Deps) {
    super(d, "rescue");
    this.#skin = d.skin as SkinOf<"rescue">;
    this.flySec = 0.42;
    this.value = (this.axis.min + this.axis.max) / 2;
    this.#victim = this.prop(this.#skin.victim, "victim");
    this.#cloud = this.prop(this.#skin.perch, "perch");
    // À la souris, le matelas suit sans cliquer ; au doigt, il suit le doigt.
    this.follow({ down: (p) => this.set(this.V(p.x)), move: (p) => this.set(this.V(p.x)), up: () => this.release() });
  }
  get #y() { return this.hgt * 0.76; }
  get #p() { return Math.min(this.hgt * 0.26, this.w * 0.17); }
  tilt(side: number): void { this.#lean = Math.abs(side) < 0.12 ? 0 : side; }
  protected live(dt: number): void {
    this.#time += dt;
    if (this.#lean) this.set(this.value + this.#lean * dt * (this.axis.max - this.axis.min) * 0.9);
    this.#sky();
  }
  protected settling(dt: number): void { this.#time += dt; if (this.fly !== null) { this.#end = Math.min(1, this.#end + dt / 0.5); this.paint(); } this.#sky(); }
  #sky(): void { this.pose(this.#cloud, this.w * (0.5 + Math.sin(this.#time * 0.9) * 0.3), this.hgt * 0.13); }
  protected arrange(): void { for (const el of [this.#victim, this.#cloud]) el.style.setProperty("--p", `${this.#p}px`); this.#cloud.style.setProperty("--p", `${this.#p * 1.5}px`); this.#sky(); this.paint(); }
  protected launched(): void { this.d.cue("throw"); }
  protected landed(): void { this.d.cue(this.hit ? "bounce" : "box_land"); }
  protected paint(): void {
    if (!this.w) return;
    const y = this.#y, x = this.X(this.value), half = Math.max(this.X(this.axis.min + this.tol) - this.X(this.axis.min), 14), k = this.fly, sag = k !== null && this.hit && k >= 1 ? Math.sin(this.#end * Math.PI) * 12 : 0;
    const top = y - Math.min(34, this.hgt * 0.1);
    this.ground.innerHTML = `<path d="M0 ${y}H${this.w}V${this.hgt}H0Z" fill="${this.#skin.ground}"/>${this.ruler(y)}`
      + line(x - half + 5, top, x - half + 5, y - 3, 7) + line(x + half - 5, top, x + half - 5, y - 3, 7)
      + `<path d="M${x - half} ${top}Q${x} ${top + 7 + sag * 2} ${x + half} ${top}" fill="none" ${ink(17)}/><path d="M${x - half} ${top}Q${x} ${top + 7 + sag * 2} ${x + half} ${top}" fill="none" stroke="${this.#skin.net}" stroke-width="9" stroke-linecap="round"/>`
      + `<path d="M${x} ${y - 4}l-9 -14h18Z" fill="${INK}"/>` + this.mark(y);
    const fall = k === null ? 0 : k * k, end = this.hit ? top - this.#p * 0.42 : y - this.#p * 0.3;
    this.#victim.style.opacity = k === null ? "0" : "1";
    const back = this.hit ? Math.sin(this.#end * Math.PI) * this.hgt * 0.3 : 0;
    this.pose(this.#victim, this.X(this.goal), this.hgt * 0.12 + (end - this.hgt * 0.12) * fall - back, k === null ? "" : this.hit ? `rotate(${this.#end * 360}deg)` : k >= 1 ? "rotate(90deg) scale(1, .8)" : `rotate(${k * 40}deg)`);
  }
}

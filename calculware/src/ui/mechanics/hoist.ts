import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, line, text, tickMark } from "./draw.ts";
import { Track, nice } from "./track.ts";

/** Un pavillon et sa corde : on tire vers le bas, plusieurs fois, et il monte sur le mât gradué. En bas, jamais. En haut, toujours. */
export class Hoist extends Track {
  #skin: SkinOf<"hoist">;
  #flag: HTMLElement;
  #from: number | null = null;
  #rope = 0;
  #wave = 0;

  constructor(d: Deps) {
    super(d, "hoist");
    this.#skin = d.skin as SkinOf<"hoist">;
    this.#flag = this.prop(this.#skin.flag, "pennant");
    this.flySec = 0.35;
    this.el.append(this.button(d.t("gesture.hoist_ok"), "do-it", () => this.release()));
    this.follow({
      down: (p) => { this.#from = p.y; },
      move: (p, held) => { if (!held || this.#from === null || this.busy) return; const by = p.y - this.#from; this.#from = p.y; this.#rope += by; this.set(this.value + by / (this.#low - this.#top) * 0.8 * (this.axis.max - this.axis.min)); },
      up: () => { this.#from = null; },
    });
  }
  get #low(): number { return this.hgt * 0.84; }
  get #top(): number { return this.hgt * 0.1; }
  get #mast(): Spot { return { x: this.w * (this.w > this.hgt * 1.05 ? 0.42 : 0.4), y: 0 }; }
  #y(v: number): number { const { min, max } = this.axis; return this.#low - (this.#low - this.#top) * (v - min) / (max - min); }
  protected live(dt: number): void { this.#wave += dt; this.paint(); }
  protected settling(dt: number): void { this.live(dt); }
  protected launched(): void { this.d.cue("even"); }
  protected arrange(): void { this.#flag.style.setProperty("--p", `${Math.min(this.hgt * 0.2, this.w * 0.2)}px`); this.paint(); }
  protected paint(): void {
    if (!this.w) return;
    const x = this.#mast.x, y = this.#y(this.value), s = this.#skin, { min, max, tick } = this.axis, major = this.kit("major"), fs = this.fs, n = Math.round((max - min) / tick), p = Math.min(this.hgt * 0.2, this.w * 0.2), rope = x - 26;
    let out = `<path d="M0 ${this.hgt * 0.93}q${this.w * 0.125} -${this.hgt * 0.05} ${this.w * 0.25} 0t${this.w * 0.25} 0t${this.w * 0.25} 0t${this.w * 0.25} 0V${this.hgt}H0Z" fill="${s.sea}" ${ink(5)}/>`
      + line(x, this.#low + 16, x, this.#top - 22, 22) + line(x, this.#low + 16, x, this.#top - 22, 12, s.mast) + `<circle cx="${x}" cy="${this.#top - 26}" r="11" fill="#FFD23F" ${ink(5)}/>`;
    for (let i = 0; i <= n; i++) {
      const v = min + i * tick, k = (v - min) / major, main = Math.abs(k - Math.round(k)) < 1e-6;
      if (!main && !this.d.view.guides) continue;
      out += line(x - (main ? 15 : 9), this.#y(v), x + (main ? 15 : 9), this.#y(v), main ? 6 : 4);
      if (main) out += text(rope - 20, this.#y(v), nice(v), fs * 1.15, "end", INK, `stroke="#fff" stroke-width="6" paint-order="stroke"`);
    }
    // La corde défile dans la main : ses nœuds descendent quand on tire.
    out += `<path d="M${rope} ${this.#top - 14}V${this.#low + 10}" ${ink(9)}/><path d="M${rope} ${this.#top - 14}V${this.#low + 10}" stroke="#E9B872" stroke-width="5" stroke-dasharray="13 9" stroke-dashoffset="${-this.#rope}"/>`;
    if (this.truth !== null) { const t = this.#y(this.truth); out += line(x - 16, t, this.w * 0.78, t, 7, GOOD, 'stroke-dasharray="3 12"') + tickMark(this.w * 0.82, t, 40); }
    this.ground.innerHTML = out;
    this.pose(this.#flag, x + p * 0.55 + 4, clamp(y, p * 0.4, this.#low - 4), `skewY(${(Math.sin(this.#wave * 5) * 4).toFixed(1)}deg)`);
  }
}

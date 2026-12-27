import { itemsOf } from "../../engine/math/solve.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, line, rect, text, tickMark } from "./draw.ts";
import { Track, nice } from "./track.ts";

/** Plusieurs réservoirs reliés par un tuyau : à quelle hauteur l'eau s'arrête-t-elle quand on ouvre ? */
export class Leveler extends Track {
  #skin: SkinOf<"leveler">;
  #levels: number[];

  constructor(d: Deps) {
    super(d, "leveler");
    this.#skin = d.skin as SkinOf<"leveler">;
    this.flySec = 0.7;
    this.#levels = itemsOf(d.view.microgame, d.params, d.view.kit.over as string).map((it) => it.env.value as number);
    this.follow({ down: (p) => this.set(this.#V(p.y)), move: (p, held) => { if (held) this.set(this.#V(p.y)); }, up: () => this.release() });
  }
  get #top() { return this.hgt * 0.14; }
  get #low() { return this.hgt * 0.84; }
  #Y(v: number): number { const { min, max } = this.axis; return this.#low - (this.#low - this.#top) * (v - min) / (max - min); }
  #V(y: number): number { const { min, max } = this.axis; return min + (this.#low - y) / (this.#low - this.#top) * (max - min); }
  protected launched(): void { this.d.cue("slider_move"); }
  protected landed(): void { this.d.cue(this.hit ? "even" : "piece_drop"); }
  protected paint(): void {
    if (!this.w) return;
    const { min, max, tick } = this.axis, major = this.kit("major"), fs = this.fs, n = this.#levels.length, x0 = this.w * 0.14, step = (this.w * 0.96 - x0) / n, tw = Math.min(step * 0.72, 170), k = this.fly === null ? 0 : 1 - (1 - this.fly) ** 2, s = this.#skin, pipe = Math.min(22, this.hgt * 0.06);
    let out = `<path d="M${x0 + step / 2} ${this.#low + pipe * 0.4}H${x0 + step * (n - 0.5)}" ${ink(pipe + 10)}/><path d="M${x0 + step / 2} ${this.#low + pipe * 0.4}H${x0 + step * (n - 0.5)}" stroke="${s.fill}" stroke-width="${pipe}" stroke-linecap="round"/>`;
    this.#levels.forEach((v, i) => {
      const x = x0 + step * (i + 0.5) - tw / 2, y = this.#Y(v + (this.goal - v) * k);
      out += rect(x, this.#top - 14, tw, this.#low - this.#top + 14, 12, "#ffffffb8", 0) + `<path d="M${x} ${y}H${x + tw}V${this.#low - 10}q0 10 -10 10H${x + 10}q-10 0 -10 -10Z" fill="${s.fill}"/><path d="M${x + 4} ${y}h${tw - 8}" stroke="#fff" stroke-width="6" opacity=".75"/><path d="M${x} ${this.#top - 14}V${this.#low - 10}q0 10 10 10H${x + tw - 10}q10 0 10 -10V${this.#top - 14}" fill="none" ${ink(7)}/>`;
      if (this.fly === null || this.truth !== null) out += text(x + tw / 2, Math.min(this.#Y(v / 2 + min / 2), this.#low - fs * 0.9), nice(v), fs * 1.25, "middle", "#fff", `stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round"`);
    });
    for (let i = 0, m = Math.round((max - min) / tick); i <= m; i++) {
      const v = min + i * tick, main = Math.abs((v - min) / major - Math.round((v - min) / major)) < 1e-6;
      if (!main && !this.d.view.guides) continue;
      out += line(x0 - (main ? 20 : 11), this.#Y(v), x0, this.#Y(v), main ? 5 : 3);
      if (main) out += text(x0 - 25, this.#Y(v), nice(v), fs, "end");
    }
    const y = this.#Y(this.touched ? this.value : max);
    out += `<path d="M${x0 - 4} ${y}H${this.w * 0.985}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${x0 - 4} ${y}H${this.w * 0.985}" stroke="#E5203A" stroke-width="6" stroke-dasharray="16 10"/>`;
    if (this.fly === null) out += `<g transform="translate(${this.w * 0.955} ${y})"><circle r="${fs}" fill="#FFD23F" ${ink(5)}/><path d="M-6 -4L0 -10L6 -4M-6 4L0 10L6 4" fill="none" ${ink(4)}/></g>`;
    if (this.truth !== null) out += line(x0, this.#Y(this.truth), this.w * 0.94, this.#Y(this.truth), 9, GOOD) + tickMark(this.w * 0.955, this.#Y(this.truth), 40);
    this.ground.innerHTML = out;
  }
}

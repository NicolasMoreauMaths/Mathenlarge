import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import { clamp } from "../dom.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, PAPER, ink, line, rect, text } from "./draw.ts";
import { Track, nice } from "./track.ts";

/** Une droite accrochée à l'origine : on l'incline jusqu'à ce qu'elle passe au bon endroit. */
export class Ray extends Track {
  #skin: SkinOf<"ray">;

  constructor(d: Deps) {
    super(d, "ray");
    this.#skin = d.skin as SkinOf<"ray">;
    this.flySec = 0.4;
    this.follow({ down: (p) => this.#lean(p), move: (p, held) => { if (held) this.#lean(p); }, up: () => this.release() });
  }
  get #box() { const fs = this.fs; return { x0: 24 + fs * 1.9, x1: this.w - 24, y0: this.hgt - 18 - fs * 1.7, y1: 20 + fs * 1.6 }; }
  #x(v: number): number { const b = this.#box; return b.x0 + v / this.kit("other_max") * (b.x1 - b.x0); }
  #y(v: number): number { const b = this.#box; return b.y0 - v / this.axis.max * (b.y0 - b.y1); }
  /** La hauteur de la droite au-dessus de « a », quand elle passe sous le doigt. */
  #lean(p: Spot): void {
    const b = this.#box, dx = Math.max(6, p.x - b.x0), dy = Math.max(0, b.y0 - p.y);
    this.set(dy / dx * (this.#x(this.kit("a")) - b.x0) / (b.y0 - b.y1) * this.axis.max);
  }
  protected landed(): void { this.d.cue(this.hit ? "even" : "box_land"); }
  protected paint(): void {
    if (!this.w) return;
    const b = this.#box, fs = this.fs, s = this.#skin, a = this.kit("a"), mx = this.kit("other_max"), tx = this.kit("other_tick"), { max, tick } = this.axis;
    let out = rect(6, 6, this.w - 12, this.hgt - 12, 16, PAPER, 4);
    const nx = Math.round(mx / tx), ny = Math.round(max / tick), ex = Math.max(1, Math.ceil(fs * 2 / ((b.x1 - b.x0) / nx))), ey = Math.max(1, Math.ceil(fs * 1.25 / ((b.y0 - b.y1) / ny)));
    for (let i = 0; i <= nx; i++) out += line(this.#x(i * tx), b.y0, this.#x(i * tx), b.y1, i ? 1.7 : 5, i ? "#AEB6CC" : INK) + (i % ex ? "" : text(this.#x(i * tx), b.y0 + fs * 0.95, nice(i * tx), fs));
    for (let i = 0; i <= ny; i++) out += line(b.x0, this.#y(i * tick), b.x1, this.#y(i * tick), i ? 1.7 : 5, i ? "#AEB6CC" : INK) + (i && i % ey === 0 ? text(b.x0 - 9, this.#y(i * tick), nice(i * tick), fs, "end") : "");
    out += text(b.x0 - 6, b.y1 - fs * 0.95, this.d.view.kit.y_name as string, fs * 0.95, "start") + text(b.x1, b.y0 - fs * 0.75, `${this.d.view.kit.x_name as string} →`, fs * 0.95, "end", INK, 'stroke="#fff" stroke-width="6" paint-order="stroke"');
    // Du coin jusqu'au bord du cadre.
    const beam = (v: number, color: string, w: number) => { const k = v / a, xe = k * mx > max ? max / k : mx, x = this.#x(xe), y = this.#y(k * xe); return `<path d="M${b.x0} ${b.y0}L${x} ${y}" ${ink(w + 6)}/><path d="M${b.x0} ${b.y0}L${x} ${y}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`; };
    const v = this.touched ? this.value : max * 0.06;
    out += beam(v, s.beam, 8);
    if (this.truth !== null) out += beam(this.truth, GOOD, 7) + line(this.#x(a), b.y0, this.#x(a), this.#y(this.truth), 5, GOOD, 'stroke-dasharray="4 11"') + line(b.x0, this.#y(this.truth), this.#x(a), this.#y(this.truth), 5, GOOD, 'stroke-dasharray="4 11"') + `<circle cx="${this.#x(a)}" cy="${this.#y(this.truth)}" r="12" fill="${GOOD}" ${ink(5)}/>`;
    else { const k = v / a, xe = Math.min(mx * 0.86, max * 0.92 / Math.max(k, 1e-6)); out += place(s.hero, this.#x(xe), this.#y(k * xe), clamp(this.hgt * 0.13, 36, 70)); }
    this.ground.innerHTML = out;
  }
}

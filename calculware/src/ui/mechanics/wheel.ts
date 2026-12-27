import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import type { Spot } from "./arena.ts";
import { ease } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, grip, ink, line, wedge } from "./draw.ts";
import { Track } from "./track.ts";

/** Une roue de loterie à régler : on ouvre l'éventail gagnant jusqu'à la bonne chance. Puis elle tourne. */
export class Wheel extends Track {
  #skin: SkinOf<"wheel">;
  #turn = 0;

  constructor(d: Deps) {
    super(d, "wheel");
    this.#skin = d.skin as SkinOf<"wheel">;
    this.flySec = 0.8;
    this.follow({ down: (p) => this.#to(p), move: (p, held) => { if (held) this.#to(p); }, up: () => this.release() });
  }
  get #r(): number { return Math.min(this.hgt * 0.4, this.w * 0.4); }
  get #c(): Spot { return { x: this.w / 2, y: this.hgt * 0.5 }; }
  #to(p: Spot): void {
    const c = this.#c;
    if (Math.hypot(p.x - c.x, p.y - c.y) < 12) return;
    let v = Math.atan2(p.x - c.x, c.y - p.y) / (2 * Math.PI);
    if (v < 0) v += 1;
    // On ne saute pas du tout au rien en passant par le haut.
    if (this.touched && v - this.value > 0.6) v = 0; else if (this.touched && this.value - v > 0.6) v = 1;
    this.set(v);
  }
  protected launched(): void { this.d.cue("wood_slide"); }
  protected landed(): void { this.d.cue(this.hit ? "even" : "box_land"); }
  protected paint(): void {
    if (!this.w) return;
    const { x, y } = this.#c, r = this.#r, s = this.#skin, v = this.touched ? this.value : 0.04, n = Math.round(1 / this.axis.tick);
    this.#turn = this.fly === null || this.truth !== null ? 0 : ease(this.fly) * 720;
    let out = `<path d="M${x - r * 0.62} ${this.hgt}L${x} ${y}L${x + r * 0.62} ${this.hgt}" fill="none" ${ink(26)}/><path d="M${x - r * 0.62} ${this.hgt}L${x} ${y}L${x + r * 0.62} ${this.hgt}" fill="none" stroke="${s.stand}" stroke-width="15"/>`
      + `<circle cx="${x}" cy="${y + 7}" r="${r * 1.1}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r * 1.1}" fill="${s.rim}" ${ink(6)}/><g transform="rotate(${this.#turn} ${x} ${y})"><circle cx="${x}" cy="${y}" r="${r}" fill="${s.lose}" ${ink(5)}/>`;
    if (v > 0.002) out += `<path d="${wedge(x, y, r, 0, v)}" fill="${s.win}" ${ink(6)}/>`;
    if (this.truth !== null) out += `<path d="${wedge(x, y, r * 0.8, 0, this.truth)}" fill="#8CEBB4" stroke="${GOOD}" stroke-width="8" stroke-linejoin="round"/>`;
    if (v > 0.12 && this.truth === null) { const a = v * Math.PI; out += place(s.prize, x + Math.sin(a) * r * 0.55, y - Math.cos(a) * r * 0.55, r * 0.4); }
    // Le bord gradué : autant d'intervalles que de parts égales.
    if (this.d.view.guides) for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, S = Math.sin(a), C = Math.cos(a); out += line(x + S * r * 0.9, y - C * r * 0.9, x + S * r * 1.02, y - C * r * 1.02, i % (n / 4) ? 4 : 8); }
    out += `</g><circle cx="${x}" cy="${y}" r="${r * 0.11}" fill="#fff" ${ink(5)}/>`;
    if (this.fly === null && this.truth === null) { const a = v * 2 * Math.PI; out += grip(x + Math.sin(a) * r, y - Math.cos(a) * r, Math.max(17, r * 0.13), "turn"); }
    this.ground.innerHTML = out;
  }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, grip, ink, line, rect } from "./draw.ts";
import { Track } from "./track.ts";

/** Cent boules au plus à l'écran, même pour mille tirages. */
const MOST = 100;

/** On répète cent fois : la cloison annonce combien tomberont à gauche. Puis il pleut des boules, à peu près comme prévu. */
export class Rain extends Track {
  #skin: SkinOf<"rain">;
  #kinds: boolean[] = [];

  constructor(d: Deps) {
    super(d, "rain");
    this.#skin = d.skin as SkinOf<"rain">;
    this.flySec = 1.5;
    this.follow({ down: (p) => this.set(this.V(p.x)), move: (p, held) => { if (held) this.set(this.V(p.x)); }, up: () => this.release() });
  }
  /** Un vrai hasard : jamais pile le nombre prévu, mais tout près. */
  protected launched(): void {
    const { max } = this.axis, n = Math.min(MOST, max), p = this.goal / max, room = Math.max(1, Math.round(this.tol / max * n * 0.7));
    const red = clamp(Math.round(p * n + (Math.random() * 2 - 1) * room), 1, n - 1);
    // Mélange qui avance régulièrement : les deux couleurs tombent tout du long.
    this.#kinds = Array.from({ length: n }, (_, i) => Math.floor((i + 1) * red / n) > Math.floor(i * red / n));
    this.d.cue("wood_slide");
  }
  protected landed(): void { this.d.cue(this.hit ? "even" : "collapse"); }
  protected pad = 0.09;
  protected paint(): void {
    if (!this.w) return;
    const s = this.#skin, x0 = this.X(this.axis.min), x1 = this.X(this.axis.max), low = this.hgt * 0.82, x = this.touched ? this.X(this.value) : x0 + 14, n = Math.min(MOST, this.axis.max);
    // Deux boules de large de plus ou de moins : bien réglées, les deux piles montent à la même hauteur.
    const r = Math.sqrt((x1 - x0) * Math.min(this.hgt * 0.4, (x1 - x0) * 0.5) / n) / 2.15, top = low - this.hgt * 0.56;
    let out = `<rect x="${x0}" y="${top}" width="${Math.max(0, x - x0)}" height="${low - top}" fill="${s.win}" opacity=".3"/><rect x="${x}" y="${top}" width="${Math.max(0, x1 - x)}" height="${low - top}" fill="${s.lose}" opacity=".3"/>`;
    if (this.#kinds.length) {
      const count = [0, 0], k = (this.fly ?? 1) * 1.25;
      this.#kinds.forEach((red, i) => {
        const side = red ? 0 : 1, a = side ? x : x0, b = side ? x1 : x, per = Math.max(1, Math.floor((b - a) / (2 * r))), at = count[side]!++, row = Math.floor(at / per), gap = (b - a) / per;
        const drop = clamp((k - i / n) / 0.22, 0, 1), y = low - r * (1.8 * row + 1);
        if (drop > 0) out += `<circle cx="${(a + gap * (at % per + 0.5) + (row % 2 ? r * 0.3 : 0)).toFixed(1)}" cy="${(-20 + (y + 20) * drop * drop).toFixed(1)}" r="${r.toFixed(1)}" fill="${red ? s.win : s.lose}" ${ink(2.5)}/>`;
      });
    }
    out += `<path d="M${x0} ${top}V${low}H${x1}V${top}" fill="none" ${ink(9)}/>` + rect(x - 6, top - 12, 12, low - top + 12, 5, s.wall, 4);
    if (this.fly === null && this.truth === null) out += grip(x, top + (low - top) * 0.45, clamp(this.hgt * 0.055, 17, 28), "x");
    if (this.truth !== null) out += line(this.X(this.truth), top - 14, this.X(this.truth), low, 8, GOOD, 'stroke-dasharray="16 12"');
    this.ground.innerHTML = out + this.ruler(low + 4, INK) + (this.truth !== null ? this.mark(top - 6, 6) : "");
  }
}

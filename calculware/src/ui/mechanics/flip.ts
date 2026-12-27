import type { SkinOf } from "../../schemas/scenes.ts";
import { h } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";

const PIPS: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };

/** Les faces d'un dé, rangées : on passe le doigt dessus et elles se retournent. */
export class Flip extends Arena {
  constructor(d: Deps) {
    super(d, "flip", null, { keys: true });
    const s = d.skin as SkinOf<"flip">, die = this.toks.length === 6;
    this.el.style.setProperty("--back", s.back);
    for (const t of this.toks) {
      const n = Number(t.label), front = h("div", { class: "tile-front" });
      if (die && PIPS[n]) front.innerHTML = `<svg viewBox="-50 -50 100 100" aria-hidden="true">${PIPS[n].map(([x, y]) => `<circle cx="${x * 25}" cy="${y * 25}" r="10" fill="#14101C"/>`).join("")}</svg>`;
      else front.textContent = t.label;
      t.el.firstElementChild!.prepend(h("div", { class: "tile" }, front, h("div", { class: "tile-back" }, t.label)));
    }
    this.follow({ down: (p) => this.#brush(p), move: (p, held) => { if (held) this.#brush(p); } });
  }
  /** Il faut passer bien au milieu : frôler une face ne la retourne pas. */
  #brush(p: Spot): void { const t = this.nearest(p, this.s * 0.46); if (t) this.pick(t); }
  protected arrange(): void {
    const n = this.toks.length, wide = this.w > this.hgt * 1.05, cols = wide ? (n > 8 ? Math.ceil(n / 2) : n) : n > 6 ? 3 : 2, rows = Math.ceil(n / cols);
    this.resize(Math.min(this.w / cols * 0.8, this.hgt / rows * 0.72, 170), this.w / cols * 0.8);
    this.toks.forEach((t) => { const r = Math.floor(t.i / cols), inRow = r === rows - 1 ? n - r * cols : cols; this.put(t, this.w / 2 + (t.i % cols - (inRow - 1) / 2) * Math.min(this.w / cols, this.s * 1.3), this.hgt / 2 + (r - (rows - 1) / 2) * Math.min(this.hgt / rows, this.s * 1.3)); });
  }
  key(key: string): boolean { const t = this.byKey(key); if (!t) return false; this.pick(t); return true; }
}

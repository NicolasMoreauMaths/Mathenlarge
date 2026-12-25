import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Tok } from "./arena.ts";
import type { Deps } from "./base.ts";

/** Temps pour regarder les cartes : un peu pour toutes, un peu par carte, un peu par lettre. */
const LOOK = { base: 0.5, card: 0.5, letter: 0.035 };

/** Les cartes se montrent, puis se retournent : il faut se souvenir d'où était la bonne. */
export class Memory extends Arena {
  #left: number;
  #hidden = false;
  #cw = 0;
  #ch = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"memory">;
    super(d, "memory", skin.item, { keys: true });
    for (const t of this.toks) t.el.append(h("div", { class: "card-back" }, icon(skin.back)));
    this.#left = LOOK.base + this.toks.reduce((n, t) => n + LOOK.card + t.label.length * LOOK.letter, 0);
    this.follow({ down: (p) => { const t = this.toks.find((x) => Math.abs(x.x - p.x) < this.#cw / 2 && Math.abs(x.y - p.y) < this.#ch / 2); if (t) this.#turn(t); } });
  }
  protected arrange(): void {
    const n = this.toks.length, cols = this.w > this.hgt * 1.15 ? (n <= 4 ? n : Math.ceil(n / 2)) : 2, rows = Math.ceil(n / cols);
    this.#cw = Math.min(this.w / cols * 0.86, 280); this.#ch = Math.min(this.hgt / rows * 0.84, this.#cw * 1.3);
    this.resize(Math.min(this.#ch * 0.5, this.#cw * 0.6), this.#cw * 0.98);
    this.el.style.setProperty("--cw", `${this.#cw}px`); this.el.style.setProperty("--chh", `${this.#ch}px`);
    this.toks.forEach((t, i) => { const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols; this.put(t, this.w * (i % cols + 0.5) / inRow, this.hgt * (r + 0.5) / rows); });
  }
  tick(dt: number): void {
    if (this.#hidden || this.locked || (this.#left -= dt) > 0) return;
    this.#hidden = true;
    this.el.classList.add("hidden-cards");
    this.d.cue("curtain");
  }
  #turn(t: Tok): void { if (this.#hidden) this.pick(t); }
  key(key: string): boolean { const t = this.byKey(key); if (!t) return false; this.#turn(t); return true; }
}

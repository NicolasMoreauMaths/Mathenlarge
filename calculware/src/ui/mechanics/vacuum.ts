import type { SkinOf } from "../../schemas/scenes.ts";
import { Arena, shuffled } from "./arena.ts";
import type { Spot, Tok } from "./arena.ts";
import type { Deps } from "./base.ts";

const SUCK_SEC = 0.32;

/** Un aspirateur : on reste au-dessus de ce qu'il faut avaler, et on évite le reste. */
export class Vacuum extends Arena {
  #tool: HTMLElement;
  #p: Spot | null = null;
  #pull: { t: Tok; k: number } | null = null;
  #time = 0;
  #home: Spot[];

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"vacuum">;
    super(d, "vacuum", skin.item, { keys: true });
    this.#tool = this.prop(skin.tool, "nozzle");
    this.el.append(this.#tool);
    this.#home = shuffled(this.toks.map((_, i) => ({ x: i, y: 0 })));
    this.follow({ down: (p) => { this.#p = p; }, move: (p) => { this.#p = p; } });
  }
  protected arrange(): void {
    this.resize(Math.min(this.hgt * 0.25, this.w * 0.15), this.w * 0.28);
    this.#p ??= { x: this.w / 2, y: this.hgt * 0.5 };
    this.#draw();
  }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    this.#time += dt;
    // On n'aspire qu'en appuyant : passer au-dessus ne coûte rien.
    const near = this.held ? this.nearest(this.#p!, this.s * 0.72) : null;
    if (!near) this.#pull = null; else if (this.#pull?.t !== near) { this.#pull = { t: near, k: 0 }; this.d.cue("slider_move"); }
    if (this.#pull && (this.#pull.k += dt / SUCK_SEC) >= 1) { const { t } = this.#pull; this.#pull = null; t.el.classList.add("sucked"); this.pick(t); }
    this.#draw();
  }
  #draw(): void {
    const n = this.toks.length, top = Math.ceil(n / 2);
    this.toks.forEach((t, i) => {
      if (t.el.classList.contains("sucked")) return;
      const k = this.#home[i]!.x, row = k < top ? 0 : 1, inRow = row ? n - top : top, col = row ? k - top : k;
      const x = this.w * (col + 0.5) / inRow + Math.sin(this.#time * 1.5 + i * 2) * 7, y = this.hgt * (row ? 0.76 : 0.25) + Math.cos(this.#time * 1.3 + i) * 6, pull = this.#pull?.t === t ? this.#pull.k : 0;
      this.put(t, x + (this.#p!.x - x) * pull * 0.6 + (pull ? Math.sin(this.#time * 90) * 4 : 0), y + (this.#p!.y - y) * pull * 0.6, `scale(${1 - pull * 0.35})`);
    });
    this.pose(this.#tool, this.#p!.x + this.s * 0.34, this.#p!.y + this.s * 0.34, this.held ? `rotate(${Math.sin(this.#time * 60) * 2}deg)` : "");
  }
  key(key: string): boolean { const t = this.byKey(key); if (!t) return false; this.begin(); this.#p = { x: t.x, y: t.y }; t.el.classList.add("sucked"); this.pick(t); return true; }
}

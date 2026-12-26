import type { SkinOf } from "../../schemas/scenes.ts";
import { Arena } from "./arena.ts";
import type { Deps } from "./base.ts";

/** Tout tourne autour du centre, à des vitesses différentes : on touche la bonne au passage. */
export class Orbit extends Arena {
  #sun: HTMLElement;
  #rings = this.sheet();
  #time = Math.random() * 20;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"orbit">;
    super(d, "orbit", skin.item, { keys: true });
    this.el.style.setProperty("--sky", skin.sky);
    this.#sun = this.prop(skin.sun, "sun");
    this.follow({ down: (p) => { const t = this.nearest(p, this.s * 0.95); if (t) this.pick(t); } });
  }
  #ring(k: number) { return { rx: this.w / 2 - Math.max(this.s * 0.8, this.w * 0.12) - k * this.w * 0.17, ry: this.hgt / 2 - this.s * 0.66 - k * this.hgt * 0.2 }; }
  protected arrange(): void {
    this.resize(Math.min(this.hgt * 0.23, this.w * 0.15), this.w * 0.27);
    this.pose(this.#sun, this.w / 2, this.hgt / 2);
    this.#rings.innerHTML = [0, 1].map((k) => { const { rx, ry } = this.#ring(k); return `<ellipse cx="${this.w / 2}" cy="${this.hgt / 2}" rx="${rx}" ry="${ry}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="3 14" stroke-linecap="round" opacity=".7"/>`; }).join("");
    this.#spin();
  }
  #spin(): void {
    const outer = this.toks.filter((t) => t.i % 2 === 0), inner = this.toks.filter((t) => t.i % 2 === 1);
    for (const [k, list] of [outer, inner].entries()) list.forEach((t, i) => {
      if (this.picked.includes(t.label)) return;
      const a = (k ? -1 : 1) * this.#time * (k ? 0.95 : 0.75) + i / list.length * 2 * Math.PI + k, { rx, ry } = this.#ring(k);
      this.put(t, this.w / 2 + Math.cos(a) * rx, this.hgt / 2 + Math.sin(a) * ry);
      t.el.style.zIndex = String(2 + Math.round(Math.sin(a) * 2) + (k ? 0 : 1));
    });
  }
  tick(dt: number): void { if (this.locked || !this.w) return; this.#time += dt * this.d.view.speed; this.#spin(); this.#sun.style.rotate = `${this.#time * 9}deg`; }
  key(key: string): boolean { const t = this.byKey(key); if (!t) return false; this.pick(t); return true; }
}

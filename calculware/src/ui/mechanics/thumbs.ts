import type { SkinOf } from "../../schemas/scenes.ts";
import { ease } from "./arena.ts";
import type { Deps } from "./base.ts";
import { Sorter } from "./sorter.ts";

const COME_SEC = 0.2;

/** Deux côtés, deux pouces. À la souris : clic gauche et clic droit. */
export class Thumbs extends Sorter {
  #k = 0;
  #gone: { el: HTMLElement; side: number; t: number } | null = null;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"thumbs">;
    super(d, "thumbs", skin.item, [skin.left_art, skin.right_art]);
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked) return;
      this.begin();
      // Un doigt répond par l'endroit où il se pose, une souris par le bouton enfoncé.
      if (e.pointerType === "mouse") { if (e.button !== 1) this.#flick(e.button === 2 ? 1 : 0); } else this.#flick(this.at(e).x > this.w / 2 ? 1 : 0);
    });
  }
  #flick(side: number): void {
    const t = this.now;
    if (this.locked || !t || this.#k < 0.6) return;
    this.#gone?.el.classList.add("away");
    this.#gone = { el: t.el, side, t: 0 };
    this.#k = 0;
    this.doors[side]!.classList.remove("push"); void this.el.offsetWidth; this.doors[side]!.classList.add("push");
    this.send(side);
  }
  protected arrange(): void { this.resize(Math.min(this.hgt * 0.44, this.w * 0.26), this.w * 0.42); this.#draw(); }
  tick(dt: number): void {
    if (!this.w) return;
    this.#k = Math.min(1, this.#k + dt / COME_SEC);
    if (this.#gone && (this.#gone.t += dt / 0.18) >= 1) { this.#gone.el.classList.add("away"); this.#gone = null; }
    this.#draw();
  }
  after(dt: number): void { this.tick(dt); }
  #draw(): void {
    for (const t of this.toks) {
      const q = this.queue.indexOf(t);
      if (this.#gone?.el === t.el) { this.put(t, this.w / 2 + (this.#gone.side ? 1 : -1) * this.w * 0.36 * this.#gone.t, this.hgt * (0.42 + 0.1 * this.#gone.t), `scale(${1 - this.#gone.t * 0.5}) rotate(${(this.#gone.side ? 1 : -1) * this.#gone.t * 40}deg)`); continue; }
      t.el.style.visibility = q === 0 ? "" : "hidden";
      // La suivante arrive du fond, de plus en plus grande.
      if (q === 0) this.put(t, this.w / 2, this.hgt * 0.42, `scale(${0.2 + 0.8 * ease(this.#k)})`);
    }
  }
  key(key: string): boolean { if (this.locked || (key !== "ArrowLeft" && key !== "ArrowRight")) return false; this.begin(); this.#flick((key === "ArrowRight") !== this.d.view.mirror ? 1 : 0); return true; }
}

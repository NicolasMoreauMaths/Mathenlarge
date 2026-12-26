import type { SkinOf } from "../../schemas/scenes.ts";
import { h } from "../dom.ts";
import { lerp } from "./arena.ts";
import type { Deps } from "./base.ts";
import { Sorter } from "./sorter.ts";

/** Chute jusqu'à la trappe, puis glissade jusqu'au bac. La première tombe doucement : on lit la question. */
const FIRST_SEC = 3.6, FALL_SEC = 1.8, SLIDE_SEC = 0.26, QUICK_SEC = 0.32;

/** Tout tombe par le même tuyau : la trappe envoie à gauche ou à droite. */
export class Chute extends Sorter {
  #flap = h("i", { class: "trapdoor" });
  #pipe = h("i", { class: "pipe" });
  #side = 0;
  #k = 0;
  #quick = false;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"chute">;
    super(d, "chute", skin.item, [skin.left_art, skin.right_art]);
    this.el.style.setProperty("--pipe", skin.pipe);
    this.stage.append(this.#pipe);
    this.el.append(this.#flap);
    this.follow({ down: (p) => this.#set(p.x > this.w / 2 ? 1 : 0) });
  }
  #set(side: number): void {
    // La trappe ne bouge plus quand ça glisse déjà dessus.
    if (this.locked || this.#k > 1) return;
    this.#side = side; this.#quick = true;
    this.d.cue("ui_click");
    this.#draw();
  }
  protected arrange(): void { this.resize(Math.min(this.hgt * 0.24, this.w * 0.14), this.w * 0.3); this.#draw(); }
  tick(dt: number): void {
    if (this.locked || !this.w || !this.now) return;
    const v = this.d.view.speed;
    this.#k += this.#k < 1 ? (this.#quick ? dt / QUICK_SEC : dt * v / (this.queue.length === this.toks.length ? FIRST_SEC : FALL_SEC)) : dt / SLIDE_SEC;
    if (this.#k >= 2) { this.now.el.classList.add("away"); this.#k = 0; this.#quick = false; this.send(this.#side); }
    this.#draw();
  }
  #draw(): void {
    const gate = this.hgt * 0.6;
    this.el.style.setProperty("--turn", `${(this.#side ? 1 : -1) * (this.d.view.mirror ? -1 : 1) * 32}deg`);
    this.toks.forEach((t) => {
      const q = this.queue.indexOf(t);
      t.el.style.visibility = q ? "hidden" : "";
      if (q === 0) { const f = Math.min(1, this.#k), g = Math.max(0, this.#k - 1); this.put(t, this.w / 2 + (this.#side ? 1 : -1) * this.w * 0.3 * g, lerp(this.s * 0.55, gate - this.s * 0.4, f * f) + this.hgt * 0.18 * g, `rotate(${(this.#side ? 1 : -1) * g * 30}deg)`); }
    });
  }
  key(key: string): boolean { if (this.locked || (key !== "ArrowLeft" && key !== "ArrowRight")) return false; this.begin(); this.#set((key === "ArrowRight") !== this.d.view.mirror ? 1 : 0); return true; }
}

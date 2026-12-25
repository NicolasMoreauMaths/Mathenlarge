import type { SkinOf } from "../../schemas/scenes.ts";
import { h, replay } from "../dom.ts";
import { Arena, SPACE, wrap } from "./arena.ts";
import type { Tok } from "./arena.ts";
import type { Deps } from "./base.ts";

/** Temps entre deux étiquettes sous le tampon, à la vitesse 1. */
const GAP_SEC = 0.95;

/** Un tapis roulant et un gros tampon : on frappe quand la bonne étiquette passe dessous. */
export class Stamp extends Arena {
  #press = h("div", { class: "press" }, h("i", { class: "press-arm" }), h("i", { class: "head" }));
  #belt = h("i", { class: "belt" });
  #time = 0;
  #gap = 1;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"stamp">;
    super(d, "stamp", skin.item);
    this.el.style.setProperty("--belt", skin.belt);
    this.el.style.setProperty("--inkpad", skin.ink);
    this.stage.append(this.#belt);
    this.el.append(this.#press);
    this.follow({ down: () => this.#hit() });
  }
  protected arrange(): void {
    this.resize(Math.min(this.hgt * 0.34, this.w * 0.2), this.w * 0.36);
    this.#gap = Math.max(this.s * 1.55, this.w * 0.34, (this.w + this.s * 2) / this.toks.length);
    this.#move();
  }
  #move(): void {
    const loop = this.#gap * this.toks.length, y = this.hgt * 0.68;
    for (const t of this.toks) this.put(t, this.w / 2 - loop / 2 + wrap(t.i * this.#gap + loop / 2 + this.#gap * 1.3 - this.#time / GAP_SEC * this.#gap, loop), y);
    this.#belt.style.backgroundPositionX = `${(this.d.view.mirror ? 1 : -1) * this.#time / GAP_SEC * this.#gap}px`;
    const near = this.#under();
    for (const t of this.toks) t.el.classList.toggle("hot", t === near);
  }
  #under(): Tok | null { return this.left.find((t) => Math.abs(t.x - this.w / 2) < this.#gap * 0.4) ?? null; }
  #hit(): void {
    if (this.locked) return;
    const t = this.#under();
    replay(this.#press, "slam");
    replay(this.el, "jolted");
    if (!t) { this.d.cue("key_press"); return; }
    t.el.append(h("i", { class: "ink-mark" }));
    this.pick(t);
  }
  tick(dt: number): void { if (this.locked || !this.w) return; this.#time += dt * this.d.view.speed; this.#move(); }
  key(key: string): boolean { if (this.locked || !SPACE.includes(key)) return false; this.begin(); this.#hit(); return true; }
}

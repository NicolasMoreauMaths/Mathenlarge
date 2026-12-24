import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { kbd, longest, plate, truths } from "./sign.ts";

/** Des bulles flottent : on les éclate dans le bon ordre. */
export class PopOrder extends Mechanic {
  #bubbles: { label: string; el: HTMLElement; x: number; y: number }[];
  #popped: string[] = [];
  #time = 0;
  #strip = h("div", { class: "strip" });

  constructor(d: Deps) {
    super(d, "pop-order");
    const skin = d.skin as SkinOf<"pop_order">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--len", String(longest(d.view.choices)));
    this.#bubbles = d.view.choices.map((label, i) => ({ label, x: 0, y: 0, el: h("button", { type: "button", class: "bubble-pop", "data-label": label, onpointerdown: () => this.#pop(i) }, h("i", { class: "shine" }), plate(label), icon(skin.burst, "burst"), kbd(i)) }));
    this.el.append(this.#strip, ...this.#bubbles.map((b) => b.el));
  }
  protected layout(): void {
    const n = this.#bubbles.length, cols = this.w > this.hgt * 1.15 ? Math.ceil(n / 2) : 2, rows = Math.ceil(n / cols), top = this.hgt * 0.17;
    const size = Math.min(this.w / cols * 0.86, (this.hgt - top) / rows * 0.86, 230);
    this.el.style.setProperty("--size", `${size}px`);
    this.#bubbles.forEach((b, i) => {
      const c = i % cols, r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols;
      b.x = this.w * (c + 0.5) / inRow + (r % 2 ? 1 : -1) * size * 0.1;
      b.y = top + (this.hgt - top) * (r + 0.5) / rows + (i % 2 ? 1 : -1) * size * 0.06;
    });
    this.#float();
  }
  #float(): void {
    this.#bubbles.forEach((b, i) => {
      const a = this.#time * 1.9 + i * 1.7;
      b.el.style.transform = `translate(${b.x + Math.sin(a) * 9}px, ${b.y + Math.cos(a * 0.8) * 8}px) translate(-50%, -50%)`;
    });
  }
  tick(dt: number): void { if (this.locked) return; this.#time += dt * this.d.view.speed; this.#float(); }
  #pop(i: number): void {
    const b = this.#bubbles[i];
    if (this.locked || !b || this.#popped.includes(b.label)) return;
    this.#popped.push(b.label);
    b.el.classList.add("popped");
    this.#strip.append(plate(b.label));
    this.d.cue("piece_drop");
    this.d.answer({ kind: "labels", labels: [...this.#popped] });
  }
  reveal(): void {
    const good = truths(this.d);
    this.el.classList.add("solved");
    this.#strip.replaceChildren(...good.map((l, i) => { const p = plate(l); p.classList.add(this.#popped[i] !== undefined && this.#popped[i] !== l ? "fixed" : "fine"); return p; }));
  }
  key(key: string): boolean { const i = Number(key) - 1; if (this.locked || !this.#bubbles[i]) return false; this.#pop(i); return true; }
}

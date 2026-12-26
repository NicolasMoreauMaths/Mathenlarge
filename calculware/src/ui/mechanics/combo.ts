import type { SkinOf } from "../../schemas/scenes.ts";
import { h, press } from "../dom.ts";
import { wrap } from "./arena.ts";
import type { Deps } from "./base.ts";
import { Composer } from "./dials.ts";
import { zoomOf } from "./sign.ts";

/** Cadenas à molettes : chaque chiffre se fait tourner, du doigt, à la roulette ou aux flèches. */
export class Combo extends Composer {
  #digits: number[];
  #wheels: HTMLElement[];
  #typed = 0;
  #spin: number[];

  constructor(d: Deps) {
    super(d, "combo", "gesture.combo_ok");
    const skin = d.skin as SkinOf<"combo">, n = (d.view.microgame.view as { digits: number }).digits;
    this.el.style.setProperty("--metal", skin.metal);
    this.#digits = Array.from({ length: n }, () => 0);
    this.#spin = this.#digits.map(() => 0);
    this.#wheels = this.#digits.map((_, i) => {
      const reel = h("div", { class: "reel-in" }), win = h("div", { class: "digit-win" }, reel);
      let from: { y: number; id: number; was: number } | null = null, moved = false;
      win.addEventListener("pointerdown", (e) => { if (this.locked) return; win.setPointerCapture(e.pointerId); from = { y: e.clientY, id: e.pointerId, was: this.#spin[i]! }; moved = false; });
      win.addEventListener("pointermove", (e) => {
        if (from?.id !== e.pointerId || this.locked) return;
        const step = Math.round((from.y - e.clientY) * zoomOf(this.el) / (win.offsetHeight * 0.42));
        if (step) moved = true;
        this.#turn(i, from.was + step);
      });
      // Un simple appui : en haut le chiffre d'avant, en bas celui d'après.
      win.addEventListener("pointerup", (e) => { if (!from) return; if (!moved) { const r = win.getBoundingClientRect(); this.#turn(i, this.#spin[i]! + (e.clientY > r.top + r.height / 2 ? 1 : -1)); } from = null; });
      win.addEventListener("pointercancel", () => { from = null; });
      win.addEventListener("wheel", (e) => { e.preventDefault(); if (this.locked || Math.abs(e.deltaY) < 2) return; const now = performance.now(); if (now - this.#rolled < 55) return; this.#rolled = now; this.#turn(i, this.#spin[i]! + Math.sign(e.deltaY)); }, { passive: false });
      return h("div", { class: "wheel-col" }, press(h("button", { type: "button", class: "nudge up", "aria-label": "−1" }), () => this.#turn(i, this.#spin[i]! - 1)), win, press(h("button", { type: "button", class: "nudge down", "aria-label": "+1" }), () => this.#turn(i, this.#spin[i]! + 1)));
    });
    this.el.append(h("div", { class: "combo-side" }, this.machine(skin.machine), d.view.unit ? h("i", { class: "unit" }, d.view.unit) : null), h("div", { class: "lock-body" }, ...this.#wheels), this.ok);
    this.#paint();
  }
  #rolled = 0;
  #turn(i: number, to: number): void {
    if (this.locked || to === this.#spin[i]) return;
    this.#spin[i] = to;
    this.#digits[i] = wrap(to, 10);
    this.d.cue("key_press");
    this.set(Number(this.#digits.join("")));
    this.#paint();
  }
  #paint(): void {
    this.#wheels.forEach((w, i) => {
      const at = this.#spin[i]!, reel = w.querySelector<HTMLElement>(".reel-in")!;
      reel.replaceChildren(...[-2, -1, 0, 1, 2].map((k) => h("b", { style: `--k:${k}`, class: k ? "" : "now" }, String(wrap(at + k, 10)))));
    });
  }
  protected show(): void {}
  reveal(): void {
    super.reveal();
    const want = String(this.truth).padStart(this.#digits.length, "0");
    this.#wheels.forEach((w, i) => { w.classList.add(this.#digits[i] === Number(want[i]) ? "good" : "bad"); this.#spin[i] = Number(want[i]); });
    this.#paint();
  }
  /** On tape les chiffres dans l'ordre ; Entrée ouvre. */
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter") { this.submit(); this.#typed = 0; return true; }
    if (key === "Backspace") { this.#typed = Math.max(0, this.#typed - 1); return true; }
    if (!/^\d$/.test(key)) return false;
    const i = this.#typed % this.#digits.length;
    this.#typed++;
    if (this.#digits[i] === Number(key)) this.set(this.value); else this.#turn(i, Number(key));
    return true;
  }
}

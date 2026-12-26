import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, h } from "../dom.ts";
import type { Deps } from "./base.ts";
import { Composer } from "./dials.ts";
import { spot } from "./sign.ts";

const BEADS = 9;

/** Boulier : une tige pour les centaines, une pour les dizaines, une pour les unités. */
export class Abacus extends Composer {
  #counts: number[];
  #rods: HTMLElement[];
  #typed = 0;

  constructor(d: Deps) {
    super(d, "abacus", "gesture.combo_ok");
    const skin = d.skin as SkinOf<"abacus">, n = (d.view.microgame.view as { rods: number }).rods;
    this.el.style.setProperty("--bead", skin.bead);
    this.#counts = Array.from({ length: n }, () => 0);
    this.#rods = this.#counts.map((_, i) => {
      const rod = h("div", { class: "rod" }, h("small", {}, d.t(`gesture.rod_${n - 1 - i}`)), h("div", { class: "wire" }, ...Array.from({ length: BEADS }, (_, k) => h("i", { class: "bead", style: `--k:${k}` }))), h("b", {}, "0"));
      const wire = rod.querySelector<HTMLElement>(".wire")!;
      let on = false, from = 0, was = 0;
      const to = (e: PointerEvent) => clamp(Math.ceil(spot(wire, e).x / wire.offsetWidth * (BEADS + 1.4) - 0.2), 0, BEADS);
      // Toucher la troisième boule en pousse trois ; retoucher la dernière la rend.
      wire.addEventListener("pointerdown", (e) => { if (this.locked) return; on = true; wire.setPointerCapture(e.pointerId); was = this.#counts[i]!; from = to(e); this.#slide(i, from === was ? was - 1 : from); });
      wire.addEventListener("pointermove", (e) => { if (!on) return; const v = to(e); if (v !== from) { from = v; this.#slide(i, v); } });
      const off = () => { on = false; };
      wire.addEventListener("pointerup", off); wire.addEventListener("pointercancel", off);
      return rod;
    });
    this.el.append(h("div", { class: "frame-box" }, ...this.#rods), h("div", { class: "abacus-side" }, this.machine(skin.machine), this.screen, this.ok));
    this.show();
  }
  #slide(i: number, n: number): void {
    const v = clamp(n, 0, BEADS);
    if (this.locked || v === this.#counts[i]) return;
    this.#counts[i] = v;
    this.d.cue("piece_drop");
    this.set(Number(this.#counts.join("")));
    this.#paint();
  }
  #paint(): void { this.#rods.forEach((r, i) => { r.querySelectorAll(".bead").forEach((b, k) => b.classList.toggle("in", k < this.#counts[i]!)); r.querySelector("b")!.textContent = String(this.#counts[i]); }); }
  reveal(): void { super.reveal(); this.#counts = String(this.truth).padStart(this.#counts.length, "0").split("").map(Number); this.#paint(); }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter") { this.submit(); this.#typed = 0; return true; }
    if (!/^\d$/.test(key)) return false;
    const i = this.#typed++ % this.#counts.length;
    if (this.#counts[i] === Number(key)) this.set(this.value); else this.#slide(i, Number(key));
    return true;
  }
}

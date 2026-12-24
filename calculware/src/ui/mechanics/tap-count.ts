import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";

/** Taper un nombre de fois exact, puis valider. */
export class TapCount extends Mechanic {
  #n = 0;
  #count = h("output", { class: "screen" });
  #big: HTMLElement;
  #burst: string;

  constructor(d: Deps) {
    super(d, "tap-count");
    const skin = d.skin as SkinOf<"tap_count">, { counter } = d.view.microgame.view as { counter: string };
    this.#burst = skin.burst;
    this.el.style.setProperty("--tint", skin.tint);
    this.#big = h("button", { type: "button", class: "big-tap", "aria-label": d.t("gesture.tap_count"), onpointerdown: (e: MouseEvent) => { e.preventDefault(); this.#tap(1); } }, icon(skin.machine));
    this.el.append(this.#big, h("div", { class: "tap-side" }, h("small", {}, counter), this.#count, h("div", { class: "row" },
      h("button", { type: "button", class: "key soft", "aria-label": d.t("play.erase"), onclick: () => this.#tap(-1) }, "−1"),
      h("button", { type: "button", class: "key ok", onclick: () => this.#done() }, d.t("play.validate")))));
    this.#show();
  }
  protected layout(): void {}
  #show(s = ""): void { this.#count.innerHTML = `${s}<b class="${this.#n ? "" : "empty"}">${this.#n}</b>`; }
  #tap(by: number): void {
    if (this.locked || this.#n + by < 0) return;
    this.#n += by;
    this.#show();
    this.d.cue(by > 0 ? "piece_drop" : "slider_move");
    replay(this.#big, "hit");
    if (by > 0) { const p = icon(this.#burst, "pop-bit"); p.style.setProperty("--a", `${(this.#n * 137) % 360}deg`); this.#big.append(p); setTimeout(() => p.remove(), 500); }
    this.d.draft({ kind: "value", value: this.#n });
  }
  #done(): void { if (this.locked) return; if (!this.#n) { replay(this.#count, "shake"); return; } this.d.answer({ kind: "value", value: this.#n }); }
  reveal(): void {
    if (this.d.solution.kind !== "number") return;
    const given = this.#n; this.#n = this.d.solution.value;
    this.el.classList.add("solved");
    this.#show(given && given !== this.#n ? `<s>${given}</s>` : "");
  }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === " " || key === "ArrowUp") this.#tap(1); else if (key === "Backspace" || key === "ArrowDown") this.#tap(-1); else if (key === "Enter") this.#done(); else return false;
    return true;
  }
}

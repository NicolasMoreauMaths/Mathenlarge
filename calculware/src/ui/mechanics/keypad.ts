import { formatNumber } from "../../engine/math/quantity.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { mathHtml } from "../math-text.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { FigureBox } from "./figures.ts";

const MAX_DIGITS = 7;

/** Pavé numérique : l'écran de la machine affiche ce que l'on tape. */
export class Keypad extends Mechanic {
  #digits = "";
  #minus = false;
  #screen = h("output", { class: "screen" });
  #keys = new Map<string, HTMLElement>();
  #figure: FigureBox | null;
  #signed: boolean;

  constructor(d: Deps) {
    super(d, "keypad");
    const skin = d.skin as SkinOf<"keypad_fast">, view = d.view.microgame.view as { allow_negative: boolean };
    this.#signed = view.allow_negative;
    this.el.style.setProperty("--tint", skin.tint);
    this.#figure = d.view.figure ? new FigureBox(d) : null;
    const key = (k: string, label: string, cls = "", aria = label) => {
      const b = h("button", { type: "button", class: `key ${cls}`, "aria-label": aria, onclick: () => this.#press(k) }, label);
      this.#keys.set(k, b);
      return b;
    };
    this.el.append(
      h("div", { class: "machine" }, this.#figure ? this.#figure.el : icon(skin.machine, "machine-art"), this.#screen),
      h("div", { class: `pad ${this.#signed ? "signed" : ""}` },
        ..."789456123".split("").map((k) => key(k, k)),
        ...(this.#signed ? [key("-", "+/−", "soft", "Changer le signe")] : []), key("0", "0", this.#signed ? "" : "wide"), key("Backspace", "⌫", "soft", d.t("play.erase")),
        key("Enter", d.t("play.validate"), "ok")));
    this.#show();
  }
  protected layout(): void { this.#figure?.render(); }

  get #value() { return this.#digits ? Number(this.#digits) * (this.#minus ? -1 : 1) : NaN; }
  #show(): void {
    const txt = (this.#minus ? "−" : "") + (this.#digits ? formatNumber(Number(this.#digits)) : "");
    const unit = this.d.view.unit;
    this.#screen.innerHTML = `<b class="${this.#digits ? "" : "empty"}">${txt || "?"}</b>${unit ? `<i>${mathHtml(unit)}</i>` : ""}`;
  }
  #press(k: string): void {
    if (this.locked) return;
    const btn = this.#keys.get(k);
    if (!btn) return;
    replay(btn, "hit");
    if (k === "Enter") {
      if (!this.#digits) { replay(this.#screen, "shake"); return; }
      this.d.answer({ kind: "value", value: this.#value });
      return;
    }
    this.d.cue("key_press");
    if (k === "Backspace") { if (this.#digits) this.#digits = this.#digits.slice(0, -1); else this.#minus = false; }
    else if (k === "-") this.#minus = !this.#minus;
    else if (this.#digits.length < MAX_DIGITS) this.#digits = this.#digits === "0" ? k : this.#digits + k;
    this.#show();
    this.d.draft({ kind: "value", value: this.#value });
  }
  reveal(): void {
    if (this.d.solution.kind !== "number") return;
    const v = this.d.solution.value;
    this.#figure?.solve();
    this.el.classList.add("solved");
    this.#screen.innerHTML = `${this.#digits && Math.abs(this.#value - v) > 1e-6 ? `<s>${this.#minus ? "−" : ""}${formatNumber(Number(this.#digits))}</s>` : ""}<b>${formatNumber(v)}</b>${this.d.view.unit ? `<i>${mathHtml(this.d.view.unit)}</i>` : ""}`;
  }
  key(key: string): boolean {
    const k = key === "−" ? "-" : key === "Delete" ? "Backspace" : key;
    if (this.locked || !this.#keys.has(k)) return false;
    this.#press(k);
    return true;
  }
  destroy(): void { this.#figure?.destroy(); super.destroy(); }
}

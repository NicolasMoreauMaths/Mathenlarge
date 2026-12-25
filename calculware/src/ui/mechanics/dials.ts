// Les instruments où l'on compose un nombre, puis où l'on valide : molettes, boulier, manivelle, bonds.

import { formatNumber } from "../../engine/math/quantity.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { mathHtml } from "../math-text.ts";
import { Arena } from "./arena.ts";
import type { Deps } from "./base.ts";

export abstract class Composer extends Arena {
  protected value = 0;
  protected truth: number | null = null;
  protected screen = h("output", { class: "screen" });
  protected ok: HTMLButtonElement;
  #touched = false;

  constructor(d: Deps, cls: string, ok: string) {
    super(d, `composer ${cls}`, null, { labels: [] });
    this.ok = h("button", { type: "button", class: "do-it", onclick: () => this.submit() }, d.t(ok)) as HTMLButtonElement;
  }
  /** La valeur a bougé : elle compte si le temps s'arrête. */
  protected set(v: number): void {
    if (this.locked) return;
    this.begin();
    this.value = v;
    this.#touched = true;
    this.d.draft({ kind: "value", value: v });
    this.show();
  }
  protected show(): void {
    const u = this.d.view.unit, n = (v: number) => formatNumber(v).replace("-", "−");
    this.screen.innerHTML = this.truth !== null && this.truth !== this.value ? `<s>${n(this.value)}</s><b>${n(this.truth)}</b>` : `<b>${n(this.value)}</b>${u ? `<i>${mathHtml(u)}</i>` : ""}`;
  }
  protected submit(): void {
    if (this.locked) return;
    if (!this.#touched) { replay(this.ok, "shake"); return; }
    replay(this.ok, "hit");
    this.d.answer({ kind: "value", value: this.value });
  }
  reveal(): void {
    if (this.d.solution.kind === "number") this.truth = this.d.solution.value;
    this.el.classList.add("told");
    this.show();
  }
  protected arrange(): void {}
  protected machine(art: string): HTMLElement { return icon(art, "machine-art"); }
}

import { evaluate } from "../../engine/math/expr.ts";
import { itemsOf, toEnv } from "../../engine/math/solve.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { mathHtml } from "../math-text.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { grade, kbd, longest, plate, truths } from "./sign.ts";

/** Faire le compte juste : on ajoute des étiquettes jusqu'à la cible, sans jamais dépasser. */
export class FillUp extends Mechanic {
  #cards = new Map<string, HTMLElement>();
  #values: Map<string, number>;
  #target: number;
  #in: string[] = [];
  #vessel: HTMLElement;

  constructor(d: Deps) {
    super(d, "fill-up");
    const skin = d.skin as SkinOf<"fill_up">, mg = d.view.microgame, rule = mg.validator_rule as { over: string; target: string };
    this.#values = new Map(itemsOf(mg, d.params, rule.over).map((it) => [it.label, it.env.value as number]));
    this.#target = evaluate(rule.target, toEnv(mg, d.params));
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--len", String(longest(d.view.choices)));
    this.#vessel = h("div", { class: "vessel" }, icon(skin.vessel, "vessel-art"), h("div", { class: "column" }, h("i", { class: "level" }), h("span", { class: "goal", html: mathHtml(d.view.goal!) })));
    this.el.append(this.#vessel, h("div", { class: "coins" }, ...d.view.choices.map((label, i) => {
      const card = h("button", { type: "button", class: "coin", "data-label": label, onclick: () => this.#toggle(label) }, icon(skin.card), plate(label), kbd(i));
      this.#cards.set(label, card);
      return card;
    })));
    this.#show();
  }
  protected layout(): void {}
  #show(): void { this.#vessel.style.setProperty("--p", String(this.#in.reduce((s, l) => s + this.#values.get(l)!, 0) / this.#target)); }
  #toggle(label: string): void {
    if (this.locked) return;
    const out = this.#in.includes(label);
    this.#in = out ? this.#in.filter((l) => l !== label) : [...this.#in, label];
    const card = this.#cards.get(label)!;
    card.classList.toggle("picked", !out);
    card.setAttribute("aria-pressed", String(!out));
    replay(card, "pressed");
    this.d.cue(out ? "slider_move" : "piece_drop");
    this.#show();
    if (this.#in.length) this.d.answer({ kind: "labels", labels: [...this.#in] });
  }
  reveal(): void {
    const good = truths(this.d);
    for (const [label, card] of this.#cards) { card.classList.remove("picked"); grade(card, good.includes(label), this.#in.includes(label)); }
    this.#in = good;
    this.#show();
  }
  key(key: string): boolean { const label = this.d.view.choices[Number(key) - 1]; if (this.locked || !label) return false; this.#toggle(label); return true; }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { mathHtml } from "../math-text.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { FigureBox, reach } from "./figures.ts";

/** Toucher la ou les bonnes étiquettes, ou un endroit de la figure. */
export class ClickTarget extends Mechanic {
  #picked: string[] = [];
  #cards = new Map<string, HTMLElement>();
  #figure: FigureBox | null = null;

  constructor(d: Deps) {
    super(d, "click-target");
    const skin = d.skin as SkinOf<"click_target">;
    this.el.style.setProperty("--tint", skin.tint);
    if (skin.card === null) {
      const fig = (this.#figure = new FigureBox(d));
      fig.el.classList.add("touch");
      fig.el.addEventListener("click", (e) => {
        const r = fig.el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        // Pas besoin de viser juste : le point ou le bâton le plus proche compte.
        const bars = d.view.figure!.type === "bars";
        const near = fig.panel.hot.map((p) => ({ label: p.label, far: bars ? Math.abs(p.x - x) : reach(p, x, y) })).sort((a, b) => a.far - b.far)[0];
        if (near && near.far < 70) this.#pick(near.label);
      });
      this.el.append(fig.el);
      return;
    }
    const n = d.view.choices.length, len = Math.max(4, ...d.view.choices.map((c) => c.length));
    this.el.append(h("div", { class: "cards", "data-n": n, style: `--n:${n};--len:${len}` }, ...d.view.choices.map((label, i) => {
      const card = h("button", { type: "button", class: "card", style: `--i:${i}`, onclick: () => this.#pick(label) }, icon(skin.card!), h("span", { class: "card-label", html: mathHtml(label) }), h("kbd", {}, String(i + 1)));
      this.#cards.set(label, card);
      return card;
    })));
  }
  protected layout(): void { this.#figure?.render(); }

  #pick(label: string): void {
    if (this.locked || this.#picked.includes(label)) return;
    this.#picked.push(label);
    this.d.cue("piece_drop");
    const card = this.#cards.get(label);
    if (card) { card.classList.add("picked"); card.setAttribute("aria-pressed", "true"); replay(card, "pressed"); }
    if (this.#figure) { this.#figure.marks = { given: [...this.#picked] }; this.#figure.render(); }
    this.d.answer({ kind: "labels", labels: [...this.#picked] });
  }
  reveal(): void {
    const truth = this.d.solution.kind === "labels" ? this.d.solution.labels : [];
    this.#figure?.solve();
    for (const [label, card] of this.#cards) { const ok = truth.includes(label); card.classList.add(ok ? "good" : this.#picked.includes(label) ? "bad" : "off"); if (ok) card.append(icon("coche", "mark")); }
  }
  key(key: string): boolean {
    const i = Number(key) - 1, label = this.d.view.choices[i];
    if (this.locked || !label) return false;
    this.#pick(label);
    return true;
  }
  destroy(): void { this.#figure?.destroy(); super.destroy(); }
}

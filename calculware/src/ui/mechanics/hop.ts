import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { grade, kbd, longest, plate, truths } from "./sign.ts";

/** Traverser de pierre en pierre : une bonne pierre par rangée, les autres coulent. */
export class Hop extends Mechanic {
  #rows: { label: string; el: HTMLElement }[][] = [];
  #path: string[] = [];
  #hopper: HTMLElement;
  #start = h("div", { class: "bank start" });

  constructor(d: Deps) {
    super(d, "hop");
    const skin = d.skin as SkinOf<"hop">, { row } = d.view.microgame.view as { row: number }, { choices } = d.view;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--len", String(longest(choices)));
    for (let i = 0; i < choices.length; i += row) {
      const n = i / row;
      this.#rows.push(choices.slice(i, i + row).map((label, k) => ({ label, el: h("button", { type: "button", class: "stone", "data-label": label, onclick: () => this.#jump(n, k) }, plate(label), kbd(k)) })));
    }
    this.#hopper = h("div", { class: "hopper" }, icon(skin.hopper));
    this.el.append(h("div", { class: "river" }, this.#start, ...this.#rows.map((r) => h("div", { class: "row-of" }, ...r.map((s) => s.el))), h("div", { class: "bank goal" }, icon(skin.goal))), this.#hopper);
    this.#mark();
  }
  protected layout(): void { this.#move(); }
  #mark(): void { this.#rows.forEach((r, i) => r.forEach((s) => { s.el.classList.toggle("next", i === this.#path.length); })); }
  #move(): void {
    const n = this.#path.length, at = n ? this.#rows[n - 1]!.find((s) => s.label === this.#path[n - 1])!.el : this.#start;
    // Position dans l'écran du jeu, sans dépendre des animations en cours.
    let x = at.offsetWidth / 2, y = at.offsetHeight / 2;
    for (let e: HTMLElement | null = at; e && e !== this.el; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
    this.#hopper.style.translate = `${x}px ${y}px`;
  }
  #jump(row: number, k: number): void {
    if (this.locked || row !== this.#path.length) return;
    const s = this.#rows[row]![k];
    if (!s) return;
    this.#path.push(s.label);
    s.el.classList.add("landed");
    this.#mark(); this.#move();
    replay(this.#hopper.firstElementChild!, "leap");
    this.d.cue("piece_drop");
    this.d.answer({ kind: "labels", labels: [...this.#path] });
  }
  reveal(): void {
    const good = truths(this.d);
    this.#hopper.classList.add("splash");
    for (const s of this.#rows.flat()) grade(s.el, good.includes(s.label), this.#path.includes(s.label));
  }
  key(key: string): boolean { const k = Number(key) - 1; if (this.locked || !this.#rows[this.#path.length]?.[k]) return false; this.#jump(this.#path.length, k); return true; }
}

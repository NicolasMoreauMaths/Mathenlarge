// Ce qu'ont en commun les tris où les étiquettes arrivent une par une : tuyau et deux boutons.

import { icon } from "../art.ts";
import { h } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Tok } from "./arena.ts";
import type { Deps } from "./base.ts";

export abstract class Sorter extends Arena {
  protected bins: string[][] = [[], []];
  protected queue: Tok[];
  protected doors: HTMLElement[];

  constructor(d: Deps, cls: string, art: string, sides: [string, string]) {
    super(d, `sorter ${cls}`, art);
    this.queue = [...this.toks];
    const { slots } = d.view.microgame.view as { slots: string[] };
    this.doors = slots.map((name, i) => h("div", { class: `half-door ${i ? "right" : "left"}` }, icon(sides[i]!), h("b", {}, name), h("kbd", {}, i ? "→" : "←"), h("span", { class: "caught" })));
    this.el.prepend(...(d.view.mirror ? [...this.doors].reverse() : this.doors));
  }
  protected get now(): Tok | null { return this.queue[0] ?? null; }
  /** La première de la file part de ce côté. */
  protected send(side: number): void {
    const t = this.queue.shift();
    if (!t || this.locked) return;
    this.bins[side]!.push(t.label);
    this.d.cue("piece_drop");
    this.d.answer({ kind: "bins", bins: this.bins.map((b) => [...b]) });
  }
  reveal(): void {
    const { solution } = this.d;
    if (solution.kind !== "bins") return;
    this.el.classList.add("solved");
    solution.bins.forEach((labels, i) => this.doors[i]!.querySelector(".caught")!.replaceChildren(...labels.map((l) => {
      const wrong = this.bins[1 - i]!.includes(l), p = h("span", { class: `card-label ${wrong ? "fixed" : this.bins[i]!.includes(l) ? "fine" : ""}` });
      p.innerHTML = this.toks.find((t) => t.label === l)!.el.querySelector(".card-label")!.innerHTML;
      return p;
    })));
  }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { Arena, shuffled } from "./arena.ts";
import type { Spot, Tok } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK } from "./draw.ts";
import { plate, truths } from "./sign.ts";
import { h } from "../dom.ts";

/** Relier les points d'un seul trait, dans l'ordre. Lever le doigt ne casse rien. */
export class Trace extends Arena {
  #sheet = this.sheet();
  #finger: Spot | null = null;
  #spots: Spot[];
  #color: string;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"trace">, n = d.view.choices.length;
    super(d, "trace", skin.item, { keys: true });
    this.el.style.setProperty("--sky", skin.sky);
    this.#color = skin.thread;
    // Sur un anneau : aucune étiquette n'est sur la route d'une autre.
    const turn = Math.random() * 6;
    this.#spots = shuffled(Array.from({ length: n }, (_, i) => { const a = turn + i / n * 2 * Math.PI, r = n > 4 && i % 2 ? 0.86 : 1; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; }));
    this.follow({ down: (p) => { this.#finger = p; this.#touch(p); }, move: (p, held) => { if (!held) return; this.#finger = p; this.#touch(p); this.#draw(); }, up: () => { this.#finger = null; this.#draw(); } });
  }
  protected arrange(): void {
    this.resize(Math.min(this.hgt * 0.24, this.w * 0.17), this.w * 0.3);
    for (const t of this.toks) { const p = this.#spots[t.i]!; this.settle(t, this.w / 2 + p.x * (this.w / 2 - Math.max(this.s * 0.9, this.w * 0.15)), this.hgt / 2 + p.y * (this.hgt / 2 - this.s * 0.68)); }
    this.#draw();
  }
  #touch(p: Spot): void { const t = this.nearest(p, Math.max(this.s * 0.6, 34)); if (t) this.#take(t); }
  #take(t: Tok): void { this.pick(t); this.#draw(); }
  #draw(): void {
    const pts: Spot[] = this.picked.map((l) => this.toks.find((t) => t.label === l)!);
    if (this.#finger && pts.length) pts.push(this.#finger);
    const path = pts.map((p) => `${p.x} ${p.y}`).join("L");
    this.#sheet.innerHTML = pts.length > 1 ? `<path d="M${path}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M${path}" fill="none" stroke="${this.#color}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` : "";
  }
  reveal(): void {
    this.el.classList.add("solved", "in-order");
    for (const t of this.toks) t.el.remove();
    this.el.append(h("div", { class: "row-right" }, ...truths(this.d).map((l, i) => { const p = plate(l); p.classList.add(this.picked[i] !== undefined && this.picked[i] !== l ? "fixed" : "fine"); return p; })));
  }
  key(key: string): boolean { const t = this.byKey(key); if (!t) return false; this.begin(); this.#take(t); return true; }
}

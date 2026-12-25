import type { SkinOf } from "../../schemas/scenes.ts";
import { replay } from "../dom.ts";
import { Arena, shuffled } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK } from "./draw.ts";

/** Entourer d'un trait : tout ce qui est dans la boucle est pris. On peut s'y reprendre à plusieurs fois. */
export class Lasso extends Arena {
  #sheet = this.sheet("over");
  #loop: Spot[] = [];
  #order: number[];
  #time = 0;
  #color: string;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"lasso">;
    super(d, "lasso", skin.item, { keys: true });
    this.#color = skin.rope;
    this.#order = shuffled(this.toks.map((_, i) => i));
    this.follow({ down: (p) => { this.#loop = [p]; }, move: (p, held) => { if (held) { this.#loop.push(p); this.#draw(); } }, up: () => this.#close() });
  }
  protected arrange(): void { this.resize(Math.min(this.hgt * 0.25, this.w * 0.14), this.w * 0.27); this.#graze(); }
  #graze(): void {
    const n = this.toks.length, top = Math.ceil(n / 2);
    for (const t of this.toks) { const k = this.#order[t.i]!, row = k < top ? 0 : 1, inRow = row ? n - top : top, col = row ? k - top : k; this.put(t, this.w * (col + 0.5) / inRow + Math.sin(this.#time * 0.9 + t.i * 2) * this.w * 0.012, this.hgt * (row ? 0.75 : 0.26) + Math.cos(this.#time * 1.1 + t.i) * this.hgt * 0.02); }
  }
  tick(dt: number): void { if (this.locked || !this.w) return; this.#time += dt; this.#graze(); }
  #inside(p: Spot): boolean { let yes = false; const l = this.#loop; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const a = l[i]!, b = l[j]!; if (a.y > p.y !== b.y > p.y && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) yes = !yes; } return yes; }
  #close(): void {
    const l = this.#loop, first = l[0]!, last = l.at(-1)!, size = l.reduce((m, p) => Math.max(m, Math.hypot(p.x - first.x, p.y - first.y)), 0);
    const caught = size > 30 ? this.left.filter((t) => this.#inside(t)) : [];
    this.#loop = [];
    // Une boucle restée grande ouverte ne prend rien.
    if (!caught.length || Math.hypot(first.x - last.x, first.y - last.y) > size * 0.8) { this.#draw(); replay(this.el, "nope"); return; }
    for (const t of caught) { this.picked.push(t.label); t.el.classList.add("got"); }
    this.#draw();
    this.d.cue("piece_drop");
    this.d.answer({ kind: "labels", labels: [...this.picked] });
  }
  #draw(): void {
    const d = this.#loop.map((p) => `${p.x} ${p.y}`).join("L"), end = this.#loop.at(-1);
    this.#sheet.innerHTML = this.#loop.length > 1 ? `<path d="M${d}" fill="${this.#color}33" stroke="${INK}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M${d}" fill="none" stroke="${this.#color}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M${end!.x} ${end!.y}L${this.#loop[0]!.x} ${this.#loop[0]!.y}" stroke="${this.#color}" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>` : "";
  }
  reveal(): void { this.#loop = []; this.#draw(); super.reveal(); }
  key(key: string): boolean { const t = this.byKey(key); if (!t) return false; this.pick(t); return true; }
}

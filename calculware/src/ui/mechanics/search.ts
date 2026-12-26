import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, h } from "../dom.ts";
import { Arena, shuffled } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";

/** Dans le noir : on promène la lumière, puis on touche ce qu'on a trouvé. */
export class Search extends Arena {
  #dark = h("i", { class: "darkness" });
  #p: Spot | null = null;
  #way = 0;
  #last: Spot | null = null;
  #order: number[];
  #junk: HTMLElement[];

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"search">;
    super(d, "search", skin.item);
    this.el.style.setProperty("--dark", skin.dark);
    this.el.append(this.#dark);
    // Les réponses et le bric-à-brac se partagent une grille de huit cases.
    this.#order = shuffled([0, 1, 2, 3, 4, 5, 6, 7]);
    this.#junk = Array.from({ length: 8 - this.toks.length }, (_, i) => this.prop(skin.clutter[i % 2]!, "junk"));
    this.follow({
      down: (p) => { this.#way = 0; this.#last = p; this.#shine(p); },
      move: (p) => { if (this.#last) this.#way += Math.hypot(p.x - this.#last.x, p.y - this.#last.y); this.#last = p; this.#shine(p); },
      // Promener la lumière n'est pas choisir : seul un appui net compte.
      up: (p) => { if (this.#way < 16) { const t = this.nearest(p, this.s * 0.9); if (t) this.pick(t); } },
    });
  }
  #cell(k: number): Spot { const wide = this.w > this.hgt * 0.95, cols = wide ? 4 : 2, rows = 8 / cols, r = Math.floor(k / cols); return { x: this.w * (k % cols + 0.5) / cols + (r % 2 ? 1 : -1) * this.w * 0.012, y: this.hgt * (r + 0.5) / rows }; }
  protected arrange(): void {
    const wide = this.w > this.hgt * 0.95;
    this.resize(Math.min(this.hgt / (wide ? 2 : 4) * 0.6, this.w / (wide ? 4 : 2) * 0.62), this.w / (wide ? 4 : 2) * 0.96);
    this.toks.forEach((t, i) => { const p = this.#cell(this.#order[i]!); this.put(t, p.x, p.y); });
    this.#junk.forEach((el, i) => { const p = this.#cell(this.#order[this.toks.length + i]!); this.pose(el, p.x, p.y, `rotate(${(i % 3 - 1) * 14}deg)`); });
    this.#shine(this.#p ?? { x: this.w / 2, y: this.hgt / 2 });
  }
  #shine(p: Spot): void {
    this.#p = p;
    this.#dark.style.setProperty("--lx", `${this.fx(clamp(p.x, 0, this.w))}px`);
    this.#dark.style.setProperty("--ly", `${clamp(p.y, 0, this.hgt)}px`);
    this.#dark.style.setProperty("--lr", `${Math.max(this.s * 1.35, 95)}px`);
  }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter" || key === " ") { const t = this.nearest(this.#p!, this.s); if (t) this.pick(t); return true; }
    const go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
    if (!go) return false;
    this.begin();
    this.#shine({ x: clamp(this.#p!.x + (this.d.view.mirror ? -go[0]! : go[0]!) * this.w / 8, 0, this.w), y: clamp(this.#p!.y + go[1]! * this.hgt / 5, 0, this.hgt) });
    return true;
  }
}

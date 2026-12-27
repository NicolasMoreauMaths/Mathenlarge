import type { SkinOf } from "../../schemas/scenes.ts";
import { icon, place } from "../art.ts";
import { h, replay } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, text } from "./draw.ts";

/** Deux boutons, un récipient : on verse couche par couche, chaque couche a la même épaisseur. */
export class Mix extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"mix">;
  #layers: (0 | 1)[] = [];
  #drop = 1;
  #ok: HTMLButtonElement;
  #truth = false;

  constructor(d: Deps) {
    super(d, "mix", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"mix">;
    const pans = d.view.pans!, s = this.#skin;
    const add = ([pans.left, pans.right] as const).map((name, i) => { const b = this.button(`+ ${name}`, `pour-one side-${i}`, () => this.#add(i as 0 | 1)); b.prepend(icon(i ? s.right_art : s.left_art)); b.style.setProperty("--c", i ? s.right : s.left); return b; });
    this.#ok = this.button(d.t("gesture.mix_ok"), "do-it", () => this.#send());
    this.el.append(...add, this.#ok);
    // Toucher le récipient retire la dernière couche.
    this.follow({ down: () => this.#undo() });
  }
  get #max(): number { return this.d.view.kit.max as number; }
  #count(side: 0 | 1): number { return this.#layers.filter((x) => x === side).length; }
  #changed(): void { this.d.draft({ kind: "point", x: this.#count(0), y: this.#count(1) }); this.#draw(); }
  #add(side: 0 | 1): void {
    if (this.#layers.length >= this.#max) { replay(this.el, "nope"); return; }
    this.#layers.push(side);
    this.#drop = 0;
    this.d.cue("piece_drop");
    this.#changed();
  }
  #undo(): void { if (!this.#layers.length) return; this.#layers.pop(); this.d.cue("throw"); this.#changed(); }
  #send(): void { if (!this.#layers.length) { replay(this.#ok, "shake"); return; } this.d.answer({ kind: "point", x: this.#count(0), y: this.#count(1) }); }
  tick(dt: number): void { if (this.#drop < 1) { this.#drop = Math.min(1, this.#drop + dt / 0.16); this.#draw(); } }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const s = this.#skin, wide = this.w > this.hgt * 1.05, gw = Math.min(this.w * (wide ? 0.24 : 0.42), 230), top = this.hgt * 0.07, low = this.hgt * (wide ? 0.78 : 0.6), x = this.w / 2 - gw / 2, lh = (low - top - 8) / this.#max, fs = Math.min(lh * 0.74, 24);
    let layers = this.#layers;
    if (this.#truth && this.d.solution.kind === "point") layers = [...Array<0 | 1>(this.d.solution.at.x).fill(0), ...Array<0 | 1>(this.d.solution.at.y).fill(1)];
    let out = `<path d="M${x} ${top}V${low - 14}q0 14 14 14H${x + gw - 14}q14 0 14 -14V${top}Z" fill="#ffffff9c"/>`;
    layers.forEach((side, i) => {
      const y = low - (i + 1) * lh - (i === layers.length - 1 ? (1 - this.#drop) * 40 : 0);
      out += `<rect x="${x + 5}" y="${y}" width="${gw - 10}" height="${lh}" fill="${side ? s.right : s.left}" stroke="${INK}" stroke-width="3" stroke-opacity=".4"/>` + (lh > 15 ? place(side ? s.right_art : s.left_art, x + gw / 2, y + lh / 2, Math.min(lh * 0.9, 44)) : "");
    });
    // Le bord gradué, sans nombres : on compte les couches.
    for (let i = 1; i < this.#max; i++) out += `<path d="M${x} ${low - i * lh}h${gw * 0.12}" ${ink(3)}/>`;
    out += `<path d="M${x} ${top}V${low - 14}q0 14 14 14H${x + gw - 14}q14 0 14 -14V${top}" fill="none" stroke="${this.#truth ? GOOD : INK}" stroke-width="8" stroke-linecap="round"/>`;
    if (this.#truth && this.d.solution.kind === "point") {
      const { x: a, y: b } = this.d.solution.at, big = Math.min(this.hgt * 0.1, 40), pans = this.d.view.pans!;
      out += text(this.w / 2, this.hgt * 0.89, `${a} ${pans.left} · ${b} ${pans.right}`, Math.min(big, this.w / (pans.left.length + pans.right.length + 8) * 1.7), "middle", GOOD, `stroke="#fff" stroke-width="8" paint-order="stroke"`);
    } else if (layers.length) out += text(x + gw + 10, low - layers.length * lh + fs * 0.4, "↶", 44, "start");
    this.#sheet.innerHTML = out;
  }
  reveal(): void { this.#truth = true; this.#drop = 1; this.el.classList.add("told"); this.#draw(); }
  key(key: string): boolean {
    if (this.locked) return false;
    const left = this.d.view.mirror ? "ArrowRight" : "ArrowLeft", right = this.d.view.mirror ? "ArrowLeft" : "ArrowRight";
    if (key === left || key === right) { this.begin(); this.#add(key === left ? 0 : 1); return true; }
    if (key === "Backspace" || key === "ArrowDown") { this.#undo(); return true; }
    if (key === "Enter") { this.#send(); return true; }
    return false;
  }
}

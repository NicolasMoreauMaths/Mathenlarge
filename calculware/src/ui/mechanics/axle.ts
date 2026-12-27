import type { SkinOf } from "../../schemas/scenes.ts";
import { h } from "../dom.ts";
import { Arena, ease, lerp } from "./arena.ts";
import type { Spot, Tok } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink, line, lotteryWheel, rect, text } from "./draw.ts";
import { nice } from "./track.ts";

/** Des résultats sont affichés, la roue qui les a donnés a roulé par terre : on la remonte sur son axe. */
export class Axle extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"axle">;
  #drag: Tok | null = null;
  #set: Tok | null = null;
  #fly = 0;
  #from: Spot = { x: 0, y: 0 };
  #turn = 0;
  #wheels: SVGSVGElement[] = [];

  constructor(d: Deps) {
    super(d, "axle", null, { keys: true });
    this.#skin = d.skin as SkinOf<"axle">;
    for (const t of this.toks) {
      const box = h("div", { class: "booth" });
      box.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"></svg>';
      this.#wheels.push(box.firstElementChild as SVGSVGElement);
      t.el.firstElementChild!.prepend(box);
      this.#wheel(t.i, 0);
    }
    this.follow({
      down: (p) => { if (!this.#set) this.#drag = this.nearest(p, this.s * 0.62); },
      move: (p, held) => { if (held && this.#drag && !this.#set) this.put(this.#drag, p.x, p.y); },
      up: (p) => { const t = this.#drag, a = this.#axis; this.#drag = null; if (!t || this.#set) return; if (Math.hypot(p.x - a.x, p.y - a.y) < Math.max(this.s * 0.75, 60)) this.#mount(t); else { this.d.cue("box_land"); this.arrange(); } },
    });
  }
  #wheel(i: number, turn: number): void { const [a, b] = this.toks[i]!.label.split("/").map(Number) as [number, number]; this.#wheels[i]!.innerHTML = lotteryWheel(50, 48, 43, a, b, this.#skin.win, this.#skin.lose, turn); }
  #mount(t: Tok): void { this.begin(); this.#set = t; this.#from = { x: t.x, y: t.y }; this.#fly = 0; this.d.cue("wood_slide"); this.d.draft({ kind: "labels", labels: [t.label] }); }
  get #wide(): boolean { return this.w > this.hgt * 1.05; }
  get #axis(): Spot { return this.#wide ? { x: this.w * 0.24, y: this.hgt * 0.36 } : { x: this.w * 0.27, y: this.hgt * 0.3 }; }
  tick(dt: number): void {
    if (!this.#set || this.locked) return;
    this.#fly = Math.min(1, this.#fly + dt / 0.5);
    const a = this.#axis, k = ease(Math.min(1, this.#fly * 3));
    this.put(this.#set, lerp(this.#from.x, a.x, k), lerp(this.#from.y, a.y, k));
    this.#turn = ease(this.#fly) * 1.5;
    this.#wheel(this.#set.i, this.#turn);
    if (this.#fly >= 1) this.pick(this.#set);
  }
  protected arrange(): void {
    const n = this.toks.length, wide = this.#wide;
    this.resize(wide ? Math.min(this.hgt * 0.36, this.w / n * 0.5) : Math.min(this.hgt * 0.25, this.w / n * 0.9), this.w / n);
    this.toks.forEach((t) => this.put(t, wide ? this.w * (0.5 + (t.i - (n - 1) / 2) * 0.27) : this.w * (t.i + 0.5) / n, this.hgt * 0.8));
    this.#draw();
  }
  #draw(): void {
    const a = this.#axis, s = this.#skin, wide = this.#wide, win = this.d.view.kit.a as number, all = this.d.view.kit.b as number, r = this.s * 0.56;
    // Le support vide, puis les bâtons des résultats.
    let out = `<path d="M${a.x - r * 0.7} ${a.y + r * 1.25}L${a.x} ${a.y}L${a.x + r * 0.7} ${a.y + r * 1.25}" fill="none" ${ink(22)}/><path d="M${a.x - r * 0.7} ${a.y + r * 1.25}L${a.x} ${a.y}L${a.x + r * 0.7} ${a.y + r * 1.25}" fill="none" stroke="${s.stand}" stroke-width="12"/>`
      + `<circle cx="${a.x}" cy="${a.y}" r="${r}" fill="#ffffff66" stroke="${INK}" stroke-width="5" stroke-dasharray="12 11"/><circle cx="${a.x}" cy="${a.y}" r="9" fill="${INK}"/>`;
    const x0 = wide ? this.w * 0.47 : this.w * 0.55, bw = wide ? this.w * 0.44 : this.w * 0.41, top = this.hgt * 0.07, fs = Math.min(this.hgt * 0.085, this.w * 0.055, 30), bh = Math.min(this.hgt * (wide ? 0.15 : 0.085), 60), unit = (bw - fs * 2.9) / Math.max(win, all - win);
    out += rect(x0 - 12, top, bw + 24, bh * 2 + fs * 2.9, 14, "#FFFDF5", 5) + text(x0 + bw / 2, top + fs * 0.95, this.d.t("gesture.axle_tally", { n: nice(all) }), fs * 0.92);
    [[win, s.win], [all - win, s.lose]].forEach(([n, fill], i) => { const y = top + fs * 1.9 + i * (bh + fs * 0.4), w = (n as number) * unit; out += rect(x0, y, w, bh, 6, fill as string, 4) + text(x0 + w + 8, y + bh / 2, nice(n as number), fs * 1.05, "start"); });
    out += line(x0, top + fs * 1.6, x0, top + fs * 2.4 + bh * 2, 6);
    this.#sheet.innerHTML = out;
  }
  key(key: string): boolean { const t = this.byKey(key); if (!t || this.#set) return false; this.#mount(t); return true; }
}

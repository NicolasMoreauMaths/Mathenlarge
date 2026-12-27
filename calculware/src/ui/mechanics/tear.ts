import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import { clamp, replay } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink, text } from "./draw.ts";

/** Une bande de coupons tous pareils : on attrape le bout et on tire vers le bas, elle se déchire au pointillé. */
export class Tear extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"tear">;
  /** Coupons au bout qui partent. */
  #n = 0;
  #from: Spot | null = null;
  #pull = 0;
  #fly: number | null = null;
  #told = false;

  constructor(d: Deps) {
    super(d, "tear", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"tear">;
    this.follow({
      down: (p) => { if (this.#fly !== null) return; this.#from = p; this.#pull = 0; this.#n = this.#count(p.x); this.d.cue("slider_move"); this.#draw(); },
      move: (p, held) => {
        if (!held || !this.#from || this.#fly !== null) return;
        // Tant qu'on ne tire pas, on peut encore changer de pointillé.
        if (this.#pull < 14) { const n = this.#count(p.x); if (n !== this.#n) { this.#n = n; this.d.cue("slider_move"); } }
        this.#pull = Math.max(0, p.y - this.#from.y);
        this.#draw();
        if (this.#pull > this.#need) this.#rip();
      },
      up: () => { this.#from = null; if (this.#fly !== null) return; if (this.#pull < 14) replay(this.el, "nope"); this.#pull = 0; this.#n = 0; this.#draw(); },
    });
  }
  get #all(): number { return this.d.view.kit.a as number; }
  get #need(): number { return Math.max(44, this.hgt * 0.17); }
  get #unit(): number { return this.w * 0.92 / this.#all; }
  #count(x: number): number { return clamp(this.#all - Math.floor((x - this.w * 0.04) / this.#unit), 1, this.#all); }
  #rip(): void { this.#fly = 0; this.d.cue("cut"); this.d.draft({ kind: "value", value: this.#n }); }
  tick(dt: number): void {
    if (this.#fly === null || this.locked) return;
    this.#fly = Math.min(1, this.#fly + dt / 0.4);
    this.#draw();
    if (this.#fly >= 1) this.d.answer({ kind: "value", value: this.#n });
  }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const s = this.#skin, all = this.#all, u = this.#unit, high = Math.min(this.hgt * 0.4, u * 2.3, 190), x0 = this.w * 0.04, y = this.hgt * (this.#told ? 0.3 : 0.28), k = this.#fly ?? 0, fs = clamp(this.hgt * 0.1, 22, 46);
    const coupon = (i: number, dy: number, fill: string, turn = 0) => {
      const x = x0 + i * u, r = u * 0.13;
      return `<g transform="translate(0 ${dy}) rotate(${turn} ${x} ${y})"><path d="M${x} ${y - high / 2}h${u}v${high / 2 - r}a${r} ${r} 0 0 0 0 ${2 * r}v${high / 2 - r}h${-u}v${-high / 2 + r}a${r} ${r} 0 0 0 0 ${-2 * r}Z" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-dasharray="7 5"/>${place(s.item, x + u / 2, y, u * 0.62)}</g>`;
    };
    let out = `<path d="M0 ${y - high / 2 - 14}H${this.w}" ${ink(9)}/>`;
    const gone = all - this.#n, bend = this.#fly === null ? Math.min(1, this.#pull / this.#need) : 1;
    for (let i = 0; i < all; i++) {
      const off = this.#n > 0 && i >= gone, slow = i - gone;
      out += coupon(i, this.#told ? (off ? this.hgt * 0.4 : 0) : off ? bend * 26 + k * k * this.hgt * 0.9 : 0, off ? (this.#told ? "#8CEBB4" : s.gone) : s.paper, off && !this.#told ? bend * 5 + k * 12 + slow * bend * 0.8 : 0);
    }
    if (this.#n > 0 && this.#fly === null) {
      const x = x0 + gone * u;
      if (!this.#told) out += `<path d="M${x} ${y - high / 2 - 12}V${y + high / 2 + 12}" stroke="#E5203A" stroke-width="7" stroke-dasharray="10 9"/>`;
    }
    // Rien n'est compté à la place de l'élève : une flèche dit seulement où tirer.
    if (!this.#told && this.#fly === null) { const ax = this.w - x0 - u * 0.9, ay = y + high / 2 + this.hgt * 0.13; out += `<path d="M${ax} ${ay - fs * 0.6}V${ay + fs * 0.6}l-${fs * 0.4} -${fs * 0.4}M${ax} ${ay + fs * 0.6}l${fs * 0.4} -${fs * 0.4}" fill="none" ${ink(9)} opacity=".8"/>`; }
    if (this.#told) out += text(this.w / 2, this.hgt * 0.95 - fs * 0.35, `${this.#n}/${all}`, fs * 0.8, "middle", INK, 'stroke="#fff" stroke-width="8" paint-order="stroke"');
    this.#sheet.innerHTML = out;
  }
  reveal(): void { this.#n = this.d.solution.kind === "number" ? this.d.solution.value : 0; this.#fly = null; this.#told = true; this.el.classList.add("told"); this.#draw(); }
  key(key: string): boolean {
    if (this.locked || this.#fly !== null) return false;
    const by = { ArrowLeft: 1, ArrowRight: -1 }[key];
    if (by) { this.begin(); this.#n = clamp(this.#n + (this.d.view.mirror ? -by : by), 1, this.#all); this.d.cue("slider_move"); this.#draw(); return true; }
    if ((key === "Enter" || key === " " || key === "ArrowDown") && this.#n) { this.#rip(); return true; }
    return false;
  }
}

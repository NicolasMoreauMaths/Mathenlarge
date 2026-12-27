import type { SkinOf } from "../../schemas/scenes.ts";
import { replay } from "../dom.ts";
import { Arena, lerp, shuffled } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, ink, text } from "./draw.ts";
import type { Spot } from "./arena.ts";

type Ball = { red: boolean; out: number; k: number };

/** Un sac de boules : on sort des boules d'une seule couleur, jusqu'à ce que la chance soit la bonne. */
export class Bag extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"bag">;
  #balls: Ball[];
  #gone: Ball[] = [];
  #told = false;

  constructor(d: Deps) {
    super(d, "bag", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"bag">;
    const a = d.view.kit.a as number, b = d.view.kit.b as number;
    this.#balls = shuffled(Array.from({ length: a + b }, (_, i) => i < a)).map((red) => ({ red, out: 0, k: 0 }));
    this.el.append(this.button(d.t("gesture.bag_ok"), "do-it", () => this.#send()));
    this.follow({ down: (p) => this.#touch(p) });
  }
  get #wide(): boolean { return this.w > this.hgt * 1.05; }
  get #r(): number { const n = this.#balls.length; return Math.min(this.#wide ? this.hgt * 0.1 : this.w * 0.075, 44, this.#wide ? this.w * 0.05 : 44, this.hgt * (n > 9 ? 0.075 : 0.085)); }
  /** Dans le sac : des rangées de quatre, un peu décalées. */
  #home(i: number): Spot {
    const r = this.#r, row = Math.floor(i / 4), n = Math.min(4, this.#balls.length - row * 4), cx = this.w * (this.#wide ? 0.32 : 0.5), low = this.hgt * (this.#wide ? 0.82 : 0.56);
    return { x: cx + (i % 4 - (n - 1) / 2) * r * 2.12 + (row % 2 ? r * 0.35 : -r * 0.25), y: low - r * 1.5 - row * r * 1.98 };
  }
  #away(k: number): Spot { const r = this.#r, per = this.#wide ? 4 : 5; return { x: this.w * (this.#wide ? 0.72 : 0.5) + (k % per - (per - 1) / 2) * r * 2.3, y: this.hgt * (this.#wide ? 0.3 : 0.68) + Math.floor(k / per) * r * 2.3 }; }
  #where(b: Ball, i: number): Spot { const h = this.#home(i), a = this.#away(b.k); return { x: lerp(h.x, a.x, b.out), y: lerp(h.y, a.y, b.out) - Math.sin(b.out * Math.PI) * this.hgt * 0.22 }; }
  #touch(p: Spot): void {
    let best = -1, gap = Math.max(this.#r * 1.25, 24);
    this.#balls.forEach((b, i) => { const s = this.#where(b, i), far = Math.hypot(s.x - p.x, s.y - p.y); if (far < gap) { gap = far; best = i; } });
    const ball = this.#balls[best];
    if (!ball) return;
    // La consigne ne parle que d'une couleur : l'autre reste collée au fond.
    if (ball.red) { replay(this.el, "nope"); this.d.cue("box_land"); return; }
    if (this.#gone.includes(ball)) { this.#gone = this.#gone.filter((x) => x !== ball); this.#gone.forEach((x, k) => { x.k = k; }); this.d.cue("piece_drop"); }
    else { ball.k = this.#gone.length; this.#gone.push(ball); this.d.cue("bounce"); }
    this.d.draft({ kind: "value", value: this.#gone.length });
  }
  #send(): void { if (!this.#gone.length) { replay(this.el, "nope"); return; } this.d.answer({ kind: "value", value: this.#gone.length }); }
  tick(dt: number): void { for (const b of this.#balls) b.out += ((this.#gone.includes(b) ? 1 : 0) - b.out) * Math.min(1, dt * 11); this.#draw(); }
  after(dt: number): void { this.tick(dt); }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const s = this.#skin, r = this.#r, cx = this.w * (this.#wide ? 0.32 : 0.5), low = this.hgt * (this.#wide ? 0.82 : 0.56), top = low - r * 8.2, hw = r * 5.1;
    const body = `M${cx - hw * 0.55} ${top}C${cx - hw * 0.5} ${top + r * 1.4} ${cx - hw * 1.12} ${low - r * 4} ${cx - hw} ${low - r * 0.8}Q${cx - hw * 0.94} ${low} ${cx - hw * 0.7} ${low}H${cx + hw * 0.7}Q${cx + hw * 0.94} ${low} ${cx + hw} ${low - r * 0.8}C${cx + hw * 1.12} ${low - r * 4} ${cx + hw * 0.5} ${top + r * 1.4} ${cx + hw * 0.55} ${top}Z`;
    let out = `<path d="${body}" fill="${s.cloth}" fill-opacity=".45" ${ink(7)}/>`;
    this.#balls.forEach((b, i) => { const p = this.#where(b, i), blank = this.#told && b.out > 0.5; out += `<g opacity="${blank ? 0.45 : 1}"><circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${b.red ? s.win : s.lose}" ${ink(5)}/><path d="M${p.x - r * 0.5} ${p.y - r * 0.2}a${r * 0.55} ${r * 0.55} 0 0 1 ${r * 0.42} -${r * 0.42}" fill="none" stroke="#fff" stroke-width="${r * 0.16}" stroke-linecap="round"/></g>`; });
    out += `<path d="M${cx - hw * 0.66} ${top + r * 0.5}Q${cx} ${top + r * 1.15} ${cx + hw * 0.66} ${top + r * 0.5}" fill="none" ${ink(17)}/><path d="M${cx - hw * 0.66} ${top + r * 0.5}Q${cx} ${top + r * 1.15} ${cx + hw * 0.66} ${top + r * 0.5}" fill="none" stroke="${s.string}" stroke-width="8" stroke-linecap="round"/>`;
    if (this.#told) { const red = this.#balls.filter((b) => b.red).length, all = this.#balls.length - this.#gone.length; out += text(this.#wide ? this.w * 0.72 : cx, this.hgt * (this.#wide ? 0.74 : 0.92), this.d.t("gesture.bag_told", { a: red, b: all }), Math.min(this.hgt * 0.1, this.w * 0.07, 38), "middle", GOOD, `stroke="#fff" stroke-width="8" paint-order="stroke"`); }
    this.#sheet.innerHTML = out;
  }
  reveal(): void {
    const want = this.d.solution.kind === "number" ? this.d.solution.value : 0, spare = this.#balls.filter((b) => !b.red);
    this.#gone = [...this.#gone, ...spare.filter((b) => !this.#gone.includes(b))].slice(0, want);
    this.#gone.forEach((b, k) => { b.k = k; });
    this.#told = true;
    this.el.classList.add("told");
    this.#draw();
  }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter") { this.#send(); return true; }
    const out = key === " " || key === "ArrowUp" || key === "ArrowRight", back = key === "Backspace" || key === "ArrowDown" || key === "ArrowLeft";
    const ball = out ? this.#balls.find((b) => !b.red && !this.#gone.includes(b)) : back ? this.#gone.at(-1) : undefined;
    if (!ball) return out || back;
    this.begin();
    this.#touch(this.#where(ball, this.#balls.indexOf(ball)));
    return true;
  }
}

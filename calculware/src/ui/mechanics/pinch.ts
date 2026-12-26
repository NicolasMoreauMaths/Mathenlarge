import { formatNumber } from "../../engine/math/quantity.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp, h, press, replay } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, grip, ink, line, text, tickMark } from "./draw.ts";

/** Étirer une image jusqu'à la bonne taille : deux doigts qui s'écartent, la molette, ou la poignée. */
export class Pinch extends Arena {
  #sheet = this.sheet("over");
  #art: HTMLElement;
  #ok: HTMLButtonElement;
  #v: number;
  #fingers = new Map<number, Spot>();
  #start: { far: number; v: number } | null = null;
  #touched = false;
  #truth: number | null = null;
  #lastTick = 0;

  constructor(d: Deps) {
    super(d, "pinch", null, { labels: [] });
    const { min, tick } = d.view.axis!;
    // Assez gros pour se voir, assez petit pour qu'il y ait un geste à faire.
    const goal = d.solution.kind === "number" ? d.solution.value : min;
    this.#v = min + tick * (Math.abs(goal - min - tick * 2) < tick * 1.1 ? 4 : 2);
    this.#art = this.prop((d.skin as SkinOf<"pinch">).item, "blow-up");
    this.#ok = press(h("button", { type: "button", class: "do-it" }, d.t("gesture.combo_ok")), () => this.#submit());
    this.el.append(this.#ok);
    this.el.addEventListener("pointerdown", (e) => {
      if (this.locked || (e.target as Element).closest("button")) return;
      this.el.setPointerCapture(e.pointerId);
      this.begin();
      this.#fingers.set(e.pointerId, this.at(e));
      this.#start = this.#fingers.size === 2 ? { far: this.#gap(), v: this.#v } : null;
      if (this.#fingers.size === 1) this.#single = this.at(e).x - this.#x(this.#v);
    });
    this.el.addEventListener("pointermove", (e) => {
      if (this.locked || !this.#fingers.has(e.pointerId)) return;
      const p = this.at(e);
      this.#fingers.set(e.pointerId, p);
      if (this.#start) this.#set(this.#start.v * this.#gap() / Math.max(30, this.#start.far));
      else if (this.#fingers.size === 1) this.#set(this.#value(p.x - this.#single));
    });
    const off = (e: PointerEvent) => { this.#fingers.delete(e.pointerId); this.#start = null; const [last] = this.#fingers.values(); if (last) this.#single = last.x - this.#x(this.#v); };
    this.el.addEventListener("pointerup", off);
    this.el.addEventListener("pointercancel", off);
    this.el.addEventListener("wheel", (e) => { e.preventDefault(); if (Math.abs(e.deltaY) > 1) { this.begin(); this.#set(this.#v - Math.sign(e.deltaY) * tick * 0.5); } }, { passive: false });
  }
  /** Écart entre le doigt et le bord de l'image quand il s'est posé : attraper n'importe où marche. */
  #single = 0;
  #gap(): number { const [a, b] = [...this.#fingers.values()]; return Math.hypot(a!.x - b!.x, a!.y - b!.y); }
  get #x0() { return this.w * 0.07; }
  get #len() { return this.w * 0.86; }
  #x(v: number): number { const { min, max } = this.d.view.axis!; return this.#x0 + this.#len * (v - min) / (max - min); }
  #value(x: number): number { const { min, max } = this.d.view.axis!; return min + (x - this.#x0) / this.#len * (max - min); }
  #set(v: number): void {
    if (this.locked) return;
    const { min, max, tick } = this.d.view.axis!;
    this.#v = clamp(v, min + tick * 0.3, max);
    this.#touched = true;
    const n = Math.floor((this.#v - min) / tick * 2);
    if (n !== this.#lastTick) { this.#lastTick = n; this.d.cue("slider_move"); }
    this.d.draft({ kind: "value", value: this.#v });
    this.#draw();
  }
  #submit(): void { if (this.locked) return; if (!this.#touched) { replay(this.#ok, "shake"); return; } this.d.answer({ kind: "value", value: this.#v }); }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const { min, max, tick } = this.d.view.axis!, base = this.hgt * 0.7, x = this.#x(this.#v), wide = x - this.#x0, high = Math.min(base - 14, wide * 1.02), fs = clamp(this.hgt * 0.055, 14, 25), n = Math.round((max - min) / tick), every = Math.max(1, Math.ceil(fs * 2.2 / (this.#len / n))), u = this.d.view.unit;
    this.#art.style.width = `${wide}px`; this.#art.style.height = `${high}px`;
    this.pose(this.#art, this.#x0 + wide / 2, base - high / 2);
    let out = `<path d="M${this.#x0 - 12} ${base}H${this.#x0 + this.#len + 12}V${base + fs * 2.5}H${this.#x0 - 12}Z" fill="#FFE9A8" ${ink(5)}/>`;
    for (let i = 0; i <= n; i++) { const v = min + i * tick, main = i === n || (i % every === 0 && n - i >= every); if (!main && !this.d.view.guides) continue; out += line(this.#x(v), base + 2, this.#x(v), base + (main ? 20 : 11), main ? 5 : 3); if (main) out += text(this.#x(v), base + 20 + fs * 0.75, formatNumber(v), fs); }
    if (u) out += text(this.#x0 + this.#len / n * 0.5, base + 13, "", fs);
    out += `<path d="M${x} ${base}V${base - high - 4}" stroke="${INK}" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round"/>${this.#truth === null ? grip(x, base - Math.min(high * 0.5, this.hgt * 0.3), Math.min(27, this.hgt * 0.075), "x") : ""}`;
    if (this.#truth !== null) out += line(this.#x(this.#truth), base + fs * 2.4, this.#x(this.#truth), base - this.hgt * 0.3, 9, GOOD) + tickMark(this.#x(this.#truth), base - this.hgt * 0.38, 42);
    this.#sheet.innerHTML = out;
  }
  reveal(): void { if (this.d.solution.kind === "number") this.#truth = this.d.solution.value; this.el.classList.add("told"); this.#draw(); }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter") { this.#submit(); return true; }
    const k = key === "ArrowRight" || key === "ArrowUp" ? 1 : key === "ArrowLeft" || key === "ArrowDown" ? -1 : 0;
    if (!k) return false;
    this.begin(); this.#set(this.#v + k * this.d.view.axis!.tick * 0.5);
    return true;
  }
}

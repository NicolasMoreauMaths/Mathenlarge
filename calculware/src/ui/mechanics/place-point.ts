import { formatNumber } from "../../engine/math/quantity.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import { clamp } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, badge, ink, line, rect, text, tickMark } from "./draw.ts";
import { spot } from "./sign.ts";

type P = { x: number; y: number };

/** Poser un point sur un croisement du quadrillage : on vise, on lâche. */
export class PlacePoint extends Mechanic {
  #svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  #at: P | null = null;
  #truth: P | null = null;
  #skin: SkinOf<"place_point">;

  constructor(d: Deps) {
    super(d, "aim place-point");
    this.#skin = d.skin as SkinOf<"place_point">;
    this.#svg.setAttribute("aria-hidden", "true");
    this.el.append(this.#svg);
    this.el.tabIndex = 0;
    let held = false;
    const follow = (e: PointerEvent) => {
      const p = spot(this.el, e), { min, max } = this.#g, { s, ox, oy } = this.#geo();
      const next = { x: clamp(Math.round((p.x - ox) / s), min, max), y: clamp(Math.round((oy - p.y) / s), min, max) };
      if (next.x !== this.#at?.x || next.y !== this.#at?.y) this.#move(next);
    };
    this.el.addEventListener("pointerdown", (e) => { if (this.locked) return; held = true; this.el.setPointerCapture(e.pointerId); follow(e); });
    this.el.addEventListener("pointermove", (e) => { if (held && !this.locked) follow(e); });
    this.el.addEventListener("pointerup", () => { if (held) { held = false; this.#send(); } });
    this.el.addEventListener("pointercancel", () => { held = false; });
  }
  get #g() { return this.d.view.grid!; }
  #geo() {
    const { min, max } = this.#g, s = Math.min(this.w - 20, this.hgt - 20) / (max - min + 1);
    return { s, ox: this.w / 2 - s * (min + max) / 2, oy: this.hgt / 2 - 3 + s * (min + max) / 2 };
  }
  protected layout(): void { this.#draw(); }
  #move(p: P): void { this.#at = p; this.d.cue("slider_move"); this.d.draft({ kind: "point", ...p }); this.#draw(); }
  #send(): void { if (this.locked || !this.#at) return; this.d.cue("piece_drop"); this.d.answer({ kind: "point", ...this.#at }); }
  reveal(): void { if (this.d.solution.kind === "point") this.#truth = this.d.solution.at; this.#draw(); }

  #draw(): void {
    if (!this.w) return;
    const { min, max, marks, guide } = this.#g, { s, ox, oy } = this.#geo(), X = (v: number) => ox + v * s, Y = (v: number) => oy - v * s;
    const fs = clamp(s * 0.36, 12, 20), a = X(min), b = X(max), t = Y(max), u = Y(min);
    let out = rect(a - s * 0.42, t - s * 0.42, b - a + s * 0.84, u - t + s * 0.84, 14, "#FFFDF5", 4);
    for (let v = min; v <= max; v++) out += line(X(v), t, X(v), u, 2, "#A9B8D6") + line(a, Y(v), b, Y(v), 2, "#A9B8D6");
    const zeroX = clamp(0, min, max), zeroY = clamp(0, min, max);
    const hot = (on: boolean) => (on ? ["#E5203A", 8] : [INK, 4.5]) as [string, number];
    const [ch, wh] = hot(guide === "axe-horizontal"), [cv, wv] = hot(guide === "axe-vertical");
    out += line(a, Y(zeroY), b + s * 0.34, Y(zeroY), wh, ch) + line(X(zeroX), u, X(zeroX), t - s * 0.34, wv, cv);
    // Seuls le zéro et le un sont écrits partout ; les repères complètent.
    for (let v = min; v <= max; v++) if (v !== 0 && (this.d.view.guides || v === 1)) out += text(X(v), Y(zeroY) + fs * 0.95, formatNumber(v), fs) + text(X(zeroX) - fs * 0.85, Y(v), formatNumber(v), fs);
    out += text(X(zeroX) - fs * 0.75, Y(zeroY) + fs * 0.95, "0", fs);
    if (guide === "centre") out += `<circle cx="${X(0)}" cy="${Y(0)}" r="${s * 0.24}" fill="#E5203A" ${ink(4)}/>`;
    for (const m of marks) out += `<circle cx="${X(m.x)}" cy="${Y(m.y)}" r="${clamp(s * 0.2, 7, 14)}" fill="${this.#skin.tint}" ${ink(4)}/>` + badge(X(m.x) + s * 0.45, Y(m.y) - s * 0.42, m.label, fs * 1.05);
    if (this.#at) {
      const { x, y } = this.#at;
      out += line(X(x), t, X(x), u, 3, "#FF5CA8", 'stroke-dasharray="6 8"') + line(a, Y(y), b, Y(y), 3, "#FF5CA8", 'stroke-dasharray="6 8"') + `<circle cx="${X(x)}" cy="${Y(y)}" r="${s * 0.24}" fill="#FF5CA8" ${ink(4)}/>` + place(this.#skin.tool, X(x), Y(y) - s * 0.55, clamp(s * 1.1, 40, 76));
    }
    if (this.#truth) out += `<circle cx="${X(this.#truth.x)}" cy="${Y(this.#truth.y)}" r="${s * 0.34}" fill="${GOOD}" ${ink(4)} class="truth"/>` + tickMark(X(this.#truth.x), Y(this.#truth.y), clamp(s * 0.8, 26, 44));
    this.#svg.setAttribute("viewBox", `0 0 ${this.w} ${this.hgt}`);
    this.#svg.innerHTML = out;
  }
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter" || key === " ") { this.#send(); return true; }
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[key];
    if (!move) return false;
    const { min, max } = this.#g, at = this.#at ?? { x: clamp(0, min, max), y: clamp(0, min, max) };
    this.#move({ x: clamp(at.x + move[0]!, min, max), y: clamp(at.y + move[1]!, min, max) });
    return true;
  }
}

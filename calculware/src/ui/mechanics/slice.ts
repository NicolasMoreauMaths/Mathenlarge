import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { h } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { grade, kbd, longest, plate, spot, truths } from "./sign.ts";

type Fly = { label: string; el: HTMLElement; t: number; on: boolean; cut: boolean; from: number; to: number };
const AIR_SEC = 2.9, EVERY_SEC = 0.8;

/** Des objets volent : on tranche les bons d'un coup de doigt. */
export class Slice extends Mechanic {
  #flies: Fly[];
  #queue: Fly[];
  #wait = 0;
  #count = 0;
  #cuts: string[] = [];
  #trail: { x: number; y: number }[] = [];
  #svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

  constructor(d: Deps) {
    super(d, "slice");
    const skin = d.skin as SkinOf<"slice">;
    this.el.style.setProperty("--tint", skin.tint);
    this.el.style.setProperty("--len", String(longest(d.view.choices)));
    this.#flies = d.view.choices.map((label, i) => ({ label, t: 0, on: false, cut: false, from: 0, to: 0, el: h("div", { class: "fly", "data-label": label }, icon(skin.item), plate(label), kbd(i)) }));
    this.#queue = [...this.#flies];
    this.#svg.setAttribute("aria-hidden", "true");
    this.el.append(...this.#flies.map((f) => f.el), this.#svg);
    this.el.addEventListener("pointerdown", (e) => { if (this.locked) return; this.el.setPointerCapture(e.pointerId); this.#trail = [spot(this.el, e)]; this.#blade(); });
    this.el.addEventListener("pointermove", (e) => { if (this.locked || !this.#trail.length) return; this.#trail = [...this.#trail, spot(this.el, e)].slice(-9); this.#blade(); });
    for (const t of ["pointerup", "pointercancel"] as const) this.el.addEventListener(t, () => { this.#trail = []; this.#svg.innerHTML = ""; });
  }
  protected layout(): void { this.#svg.setAttribute("viewBox", `0 0 ${this.w} ${this.hgt}`); this.#place(); }
  /** Où se trouve un objet : une cloche, d'un bas de l'écran à l'autre. */
  #pos(f: Fly) { const k = f.t / AIR_SEC; return { x: (f.from + (f.to - f.from) * k) * this.w, y: this.hgt * (1.14 - 3.4 * k * (1 - k)) }; }
  #place(): void { if (this.locked) return; for (const f of this.#flies) { const p = this.#pos(f); f.el.style.visibility = f.on || f.cut ? "visible" : "hidden"; if (!f.cut) f.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`; } }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    const t = dt * this.d.view.speed;
    this.#wait -= t;
    if (this.#wait <= 0 && this.#queue.length) {
      const f = this.#queue.shift()!, k = this.#count++;
      // Les départs se relaient pour que deux étiquettes ne se cachent pas.
      f.from = [0.2, 0.62, 0.38, 0.8][k % 4]!; f.to = [0.34, 0.74, 0.24, 0.62][k % 4]!; f.t = 0; f.on = true;
      this.#wait = EVERY_SEC;
    }
    for (const f of this.#flies) if (f.on && (f.t += t) > AIR_SEC) { f.on = false; this.#queue.push(f); }
    this.#place();
  }
  #blade(): void {
    const pts = this.#trail, b = pts.at(-1)!, a = pts.at(-2) ?? b;
    this.#svg.innerHTML = pts.length > 1 ? `<polyline points="${pts.map((p) => `${p.x},${p.y}`).join(" ")}" fill="none" stroke="#14101C" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><polyline points="${pts.map((p) => `${p.x},${p.y}`).join(" ")}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` : "";
    for (const f of this.#flies) {
      if (!f.on || f.cut) continue;
      const p = this.#pos(f), dx = b.x - a.x, dy = b.y - a.y, k = dx || dy ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))) : 0;
      // On compare à la vraie taille de l'étiquette : ce qui se voit se tranche, le vide non.
      if (Math.abs(p.x - a.x - k * dx) < f.el.offsetWidth * 0.46 && Math.abs(p.y - a.y - k * dy) < f.el.offsetHeight * 0.42) { this.#cut(f); if (this.locked) return; }
    }
  }
  #cut(f: Fly): void {
    f.cut = true; f.on = false;
    f.el.classList.add("cut");
    this.#cuts.push(f.label);
    this.d.cue("piece_drop");
    this.d.answer({ kind: "labels", labels: [...this.#cuts] });
  }
  reveal(): void {
    const good = truths(this.d);
    this.#svg.innerHTML = "";
    this.el.classList.add("solved");
    for (const f of this.#flies) { f.el.style.cssText = ""; f.el.classList.remove("cut"); grade(f.el, good.includes(f.label), this.#cuts.includes(f.label)); }
  }
  key(key: string): boolean { const f = this.#flies[Number(key) - 1]; if (this.locked || !f || !f.on || f.cut) return false; this.#cut(f); return true; }
}

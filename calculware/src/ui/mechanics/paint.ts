import type { SkinOf } from "../../schemas/scenes.ts";
import { icon } from "../art.ts";
import { clamp, h, press, replay } from "../dom.ts";
import { Mechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { spot } from "./sign.ts";

/** Colorier le bon nombre de cases d'un quadrillage : on glisse le doigt, puis on valide. */
export class Paint extends Mechanic {
  #cells: HTMLElement[];
  #on: Set<number> = new Set();
  #grid: HTMLElement;
  #ok: HTMLElement;
  #rows: number;
  #cols: number;

  constructor(d: Deps) {
    super(d, "paint");
    const skin = d.skin as SkinOf<"paint">, { rows, cols } = d.view.board!;
    this.#rows = rows; this.#cols = cols;
    this.el.style.cssText = `--tint:${skin.tint};--blank:${skin.blank};--rows:${rows};--cols:${cols}`;
    this.#cells = Array.from({ length: rows * cols }, () => h("i", { class: "cell" }));
    this.#grid = h("div", { class: "canvas", role: "img", "aria-label": d.view.prompt }, ...this.#cells);
    this.#ok = press(h("button", { type: "button", class: "key ok" }, d.t("play.validate")), () => this.#done());
    this.el.append(this.#grid, h("div", { class: "paint-side" }, icon(skin.tool), this.#ok));
    // Le premier geste décide : colorier si la case était vide, effacer sinon.
    let add = true, last = -1, held = false;
    const at = (e: PointerEvent) => { const p = spot(this.#grid, e), c = clamp(Math.floor(p.x / this.#grid.offsetWidth * cols), 0, cols - 1), r = clamp(Math.floor(p.y / this.#grid.offsetHeight * rows), 0, rows - 1); return r * cols + c; };
    this.#grid.addEventListener("pointerdown", (e) => { if (this.locked) return; this.#grid.setPointerCapture(e.pointerId); held = true; last = at(e); add = !this.#on.has(last); this.#set(last, add); });
    this.#grid.addEventListener("pointermove", (e) => { if (!held || this.locked) return; const i = at(e); if (i !== last) { last = i; this.#set(i, add); } });
    for (const t of ["pointerup", "pointercancel"] as const) this.#grid.addEventListener(t, () => { held = false; });
  }
  protected layout(): void {
    const side = this.w > this.hgt * 1.15, room = side ? { w: this.w * 0.76, h: this.hgt * 0.9 } : { w: this.w * 0.92, h: this.hgt - 92 };
    const cell = Math.min(room.w / this.#cols, room.h / this.#rows, 120);
    this.el.classList.toggle("broad", side);
    this.#grid.style.width = `${cell * this.#cols}px`;
    this.#grid.style.height = `${cell * this.#rows}px`;
  }
  #set(i: number, on: boolean): void {
    if (this.#on.has(i) === on) return;
    if (on) this.#on.add(i); else this.#on.delete(i);
    this.#cells[i]!.classList.toggle("on", on);
    this.d.cue("slider_move");
    this.d.draft({ kind: "value", value: this.#on.size });
  }
  #done(): void { if (this.locked) return; if (!this.#on.size) { replay(this.#grid, "shake"); return; } this.d.answer({ kind: "value", value: this.#on.size }); }
  reveal(): void {
    if (this.d.solution.kind !== "number") return;
    const n = this.d.solution.value;
    this.#cells.forEach((c, i) => { c.classList.toggle("on", false); c.classList.toggle("truth-cell", i < n); });
  }
  key(key: string): boolean {
    if (this.locked) return false;
    const n = this.#on.size;
    if (key === "ArrowRight" || key === " ") { const i = this.#cells.findIndex((_, k) => !this.#on.has(k)); if (i >= 0) this.#set(i, true); }
    else if (key === "ArrowDown") { let left = this.#cols; this.#cells.forEach((_, k) => { if (left && !this.#on.has(k)) { left--; this.#set(k, true); } }); }
    else if (key === "ArrowLeft" || key === "Backspace") { if (n) this.#set(Math.max(...this.#on), false); }
    else if (key === "Enter") this.#done();
    else return false;
    return true;
  }
}

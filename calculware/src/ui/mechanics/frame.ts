import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import { clamp } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, rect, text } from "./draw.ts";

type Box = { c0: number; r0: number; c1: number; r1: number };

/** Tracer un rectangle sur un quadrillage, d'un coin à l'autre : son aire, ou son tour, doit faire le compte. */
export class Frame extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"frame">;
  #box: Box | null = null;
  #start: { c: number; r: number } | null = null;
  #truth = false;

  constructor(d: Deps) {
    super(d, "frame", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"frame">;
    this.follow({
      down: (p) => { const s = this.#start = this.#cell(p); this.#set({ c0: s.c, r0: s.r, c1: s.c, r1: s.r }); },
      move: (p, held) => { if (!held || !this.#start) return; const s = this.#start, e = this.#cell(p); this.#set({ c0: Math.min(s.c, e.c), r0: Math.min(s.r, e.r), c1: Math.max(s.c, e.c), r1: Math.max(s.r, e.r) }); },
      up: () => { this.#start = null; this.#send(); },
    });
  }
  #kit(k: string): number { return this.d.view.kit[k] as number; }
  get #grid() { const cols = this.#kit("cols"), rows = this.#kit("rows"), u = Math.min(this.w * 0.94 / cols, this.hgt * 0.94 / rows); return { cols, rows, u, x: (this.w - cols * u) / 2, y: (this.hgt - rows * u) / 2 }; }
  #cell(p: Spot) { const g = this.#grid; return { c: clamp(Math.floor((p.x - g.x) / g.u), 0, g.cols - 1), r: clamp(Math.floor((p.y - g.y) / g.u), 0, g.rows - 1) }; }
  get #value(): number { const b = this.#box; if (!b) return 0; const w = b.c1 - b.c0 + 1, hh = b.r1 - b.r0 + 1; return this.d.view.kit.measure === "area" ? w * hh : 2 * (w + hh); }
  #set(b: Box): void {
    const was = this.#box;
    if (was && was.c0 === b.c0 && was.c1 === b.c1 && was.r0 === b.r0 && was.r1 === b.r1) return;
    this.#box = b;
    this.d.cue("slider_move");
    this.d.draft({ kind: "value", value: this.#value });
    this.#draw();
  }
  /** Une seule case : un appui par mégarde, on ne répond pas. */
  #send(): void { const b = this.#box; if (this.locked || !b) return; if (b.c0 === b.c1 && b.r0 === b.r1) { this.#box = null; this.d.draft({ kind: "value", value: 0 }); this.#draw(); return; } this.d.cue("box_land"); this.d.answer({ kind: "value", value: this.#value }); }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const g = this.#grid, s = this.#skin, b = this.#box, area = this.d.view.kit.measure === "area";
    let out = rect(g.x + 5, g.y + 6, g.cols * g.u, g.rows * g.u, 6, INK, 0);
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const on = !!b && c >= b.c0 && c <= b.c1 && r >= b.r0 && r <= b.r1, x = g.x + c * g.u, y = g.y + r * g.u;
      out += `<rect x="${x}" y="${y}" width="${g.u}" height="${g.u}" fill="${on ? (this.#truth ? "#8CEBB4" : s.chosen) : s.blank}" stroke="${INK}" stroke-width="2.5" stroke-opacity=".5"/>` + (on ? place(s.item, x + g.u / 2, y + g.u / 2, g.u * 0.66) : "");
    }
    out += rect(g.x, g.y, g.cols * g.u, g.rows * g.u, 6, "none", 5);
    if (b) {
      const x = g.x + b.c0 * g.u, y = g.y + b.r0 * g.u, w = (b.c1 - b.c0 + 1) * g.u, hh = (b.r1 - b.r0 + 1) * g.u, fs = clamp(g.u * 0.52, 15, 34);
      out += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="6" fill="none" stroke="${INK}" stroke-width="${area ? 11 : 17}"/><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="6" fill="none" stroke="${this.#truth ? GOOD : s.line}" stroke-width="${area ? 5 : 10}" ${area ? "" : 'stroke-dasharray="16 7"'}/>`;
      // La longueur de chaque côté, écrite le long du côté.
      const tag = (tx: number, ty: number, n: number) => `<circle cx="${tx}" cy="${ty}" r="${fs * 0.8}" fill="#fff" ${ink(4)}/>` + text(tx, ty, String(n), fs);
      out += tag(x + w / 2, clamp(y, fs, this.hgt), b.c1 - b.c0 + 1) + tag(clamp(x, fs, this.w), y + hh / 2, b.r1 - b.r0 + 1);
    }
    this.#sheet.innerHTML = out;
  }
  /** Un rectangle possible, le plus ramassé. */
  reveal(): void {
    const g = this.#grid, want = this.d.solution.kind === "number" ? this.d.solution.value : 0, area = this.d.view.kit.measure === "area";
    let best: Box | null = null, gap = Infinity;
    for (let w = 1; w <= g.cols; w++) for (let k = 1; k <= g.rows; k++) if ((area ? w * k : 2 * (w + k)) === want && Math.abs(w - k) < gap) { gap = Math.abs(w - k); const c0 = Math.floor((g.cols - w) / 2), r0 = Math.floor((g.rows - k) / 2); best = { c0, r0, c1: c0 + w - 1, r1: r0 + k - 1 }; }
    this.#truth = true; this.#box = best;
    this.el.classList.add("told");
    this.#draw();
  }
  /** Au clavier : les flèches agrandissent ou réduisent un rectangle parti d'un coin. */
  key(key: string): boolean {
    if (this.locked) return false;
    if (key === "Enter" || key === " ") { this.#send(); return true; }
    const g = this.#grid, b = this.#box ?? { c0: 0, r0: 0, c1: 0, r1: 0 }, side = this.d.view.mirror ? -1 : 1, dc = key === "ArrowRight" ? side : key === "ArrowLeft" ? -side : 0, dr = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0;
    if (!dc && !dr) return false;
    this.begin();
    this.#set({ ...b, c1: clamp(b.c1 + dc, b.c0, g.cols - 1), r1: clamp(b.r1 + dr, b.r0, g.rows - 1) });
    return true;
  }
}

import type { SkinOf } from "../../schemas/scenes.ts";
import { h } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot, Tok } from "./arena.ts";
import type { Deps } from "./base.ts";

const COLS = 7, ROWS = 5;
/** Part à gratter pour que la case s'ouvre d'un coup. */
const ENOUGH = 0.42;

/** Tickets à gratter : on découvre ce qui se cache dessous, puis on touche le bon. */
export class Scratch extends Arena {
  #foils: { cv: HTMLCanvasElement; dots: Set<number>; open: boolean }[];
  #foil: string;
  #last: Spot | null = null;
  #start: { tok: Tok | null; ready: boolean; far: number } = { tok: null, ready: false, far: 0 };
  #cw = 0;
  #ch = 0;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"scratch">;
    super(d, "scratch", skin.item, { keys: true });
    this.#foil = skin.foil;
    this.#foils = this.toks.map((t) => { const cv = h("canvas", {}) as HTMLCanvasElement; t.el.append(cv); return { cv, dots: new Set<number>(), open: false }; });
    this.follow({
      down: (p) => { const tok = this.#over(p); this.#start = { tok, ready: !!tok && this.#foils[tok.i]!.open, far: 0 }; this.#last = p; this.#rub(p, p); },
      move: (p, held) => { if (!held || !this.#last) return; this.#start.far += Math.hypot(p.x - this.#last.x, p.y - this.#last.y); this.#rub(this.#last, p); this.#last = p; },
      // Gratter n'est pas répondre : il faut toucher une case déjà ouverte.
      up: (p) => { const { tok, ready, far } = this.#start; this.#last = null; if (tok && ready && far < 14 && this.#over(p) === tok) this.pick(tok); },
    });
  }
  #over(p: Spot): Tok | null { return this.toks.find((t) => Math.abs(t.x - p.x) < this.#cw / 2 && Math.abs(t.y - p.y) < this.#ch / 2) ?? null; }
  protected arrange(): void {
    const n = this.toks.length, cols = this.w > this.hgt * 1.3 ? n : 2, rows = Math.ceil(n / cols);
    this.#cw = Math.min(this.w / cols * 0.88, 330); this.#ch = Math.min(this.hgt / rows * 0.84, this.#cw * 1.25);
    this.resize(Math.min(this.#ch * 0.46, this.#cw * 0.6), this.#cw * 0.96);
    this.el.style.setProperty("--cw", `${this.#cw}px`); this.el.style.setProperty("--chh", `${this.#ch}px`);
    this.toks.forEach((t, i) => {
      const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols;
      this.put(t, this.w * (i % cols + 0.5) / inRow, this.hgt * (r + 0.5) / rows);
      if (!this.#foils[i]!.open) this.#cover(i);
    });
  }
  #cover(i: number): void {
    const { cv, dots } = this.#foils[i]!, c = cv.getContext("2d")!;
    cv.width = Math.round(this.#cw); cv.height = Math.round(this.#ch); dots.clear();
    c.fillStyle = this.#foil; c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = "#ffffff55";
    for (let y = -cv.height; y < cv.width + cv.height; y += 34) { c.save(); c.translate(y, 0); c.transform(1, 0, -0.6, 1, 0, 0); c.fillRect(0, 0, 14, cv.height); c.restore(); }
    c.fillStyle = "#14101C"; c.font = `400 ${this.#ch * 0.42}px Titre`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", cv.width / 2, cv.height / 2);
  }
  #rub(a: Spot, b: Spot): void {
    const r = Math.min(this.#cw, this.#ch) * 0.2;
    let some = false;
    for (const t of this.toks) {
      const f = this.#foils[t.i]!, x0 = t.x - this.#cw / 2, y0 = t.y - this.#ch / 2;
      if (f.open || Math.min(Math.abs(b.x - t.x), Math.abs(a.x - t.x)) > this.#cw / 2 + r || Math.min(Math.abs(b.y - t.y), Math.abs(a.y - t.y)) > this.#ch / 2 + r) continue;
      const c = f.cv.getContext("2d")!, mx = (x: number) => (this.d.view.mirror ? this.#cw - (x - x0) : x - x0);
      c.globalCompositeOperation = "destination-out"; c.lineWidth = r * 2; c.lineCap = "round";
      c.beginPath(); c.moveTo(mx(a.x), a.y - y0); c.lineTo(mx(b.x) + 0.1, b.y - y0); c.stroke();
      c.globalCompositeOperation = "source-over";
      const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (r * 0.7)) || 1;
      for (let k = 0; k <= steps; k++) for (let q = 0; q < COLS * ROWS; q++) {
        const px = x0 + (q % COLS + 0.5) / COLS * this.#cw, py = y0 + (Math.floor(q / COLS) + 0.5) / ROWS * this.#ch;
        if (Math.hypot(a.x + (b.x - a.x) * k / steps - px, a.y + (b.y - a.y) * k / steps - py) < r * 1.1) f.dots.add(q);
      }
      some = true;
      if (f.dots.size >= COLS * ROWS * ENOUGH) this.#open(t);
    }
    if (some) this.d.cue("slider_move");
  }
  #open(t: Tok): void { this.#foils[t.i]!.open = true; t.el.classList.add("open"); this.d.cue("ui_click"); }
  reveal(): void { for (const t of this.toks) t.el.classList.add("open"); super.reveal(); }
  /** Au clavier : un appui gratte la case, le suivant la choisit. */
  key(key: string): boolean { const t = this.byKey(key); if (!t) return false; this.begin(); if (this.#foils[t.i]!.open) this.pick(t); else this.#open(t); return true; }
}

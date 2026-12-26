import type { SkinOf } from "../../schemas/scenes.ts";
import { Arena, shuffled } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK } from "./draw.ts";
import { truths } from "./sign.ts";

const COLS = 6, ROWS = 4, CELLS_PER_SEC = 17;
/** Le guide suit le doigt de proche en proche : au-delà de tant de cases, il attend. */
const LEASH = 4;
/** Plus long chemin accepté jusqu'à la bonne sortie. */
const FAR = 13;

/** Un labyrinthe : une sortie par réponse, une seule est la bonne. */
export class Maze extends Arena {
  #hero: HTMLElement;
  #walls = this.sheet();
  #trail = this.sheet();
  /** Cases reliées ; les sorties ont les numéros qui suivent la dernière case. */
  #links: number[][] = [];
  #exitRow: number[];
  #cell = 0;
  #path: number[] = [];
  #seen: number[] = [];
  #pos: Spot = { x: 0, y: 0 };
  #color: string;

  constructor(d: Deps) {
    const skin = d.skin as SkinOf<"maze">, n = d.view.choices.length;
    super(d, "maze", skin.exit);
    this.#color = skin.wall;
    this.#hero = this.prop(skin.hero, "lead");
    this.#exitRow = d.view.choices.map((_, i) => (n >= ROWS ? i : Math.round(i * (ROWS - 1) / Math.max(1, n - 1))));
    const goal = d.view.choices.findIndex((c) => truths(d).includes(c));
    // On rebat le labyrinthe jusqu'à ce que la bonne sortie ne soit pas au bout du monde.
    let far = 0;
    do { this.#dig(); far = this.#way(this.#cell, COLS * ROWS + goal)!.length; } while (far > FAR || far < 7);
    this.#seen = [this.#cell];
    this.follow({ down: (p) => this.#lead(p), move: (p, held) => { if (held) this.#lead(p); } });
  }
  #dig(): void {
    this.#links = Array.from({ length: COLS * ROWS + this.toks.length }, () => []);
    const done = new Set([this.#cell = COLS * Math.floor(ROWS / 2)]), stack = [this.#cell];
    while (stack.length) {
      const c = stack.at(-1)!, x = c % COLS, y = Math.floor(c / COLS);
      const next = shuffled([x > 0 ? c - 1 : -1, x < COLS - 1 ? c + 1 : -1, y > 0 ? c - COLS : -1, y < ROWS - 1 ? c + COLS : -1]).find((k) => k >= 0 && !done.has(k));
      if (next === undefined) { stack.pop(); continue; }
      this.#join(c, next); done.add(next); stack.push(next);
    }
    this.#exitRow.forEach((r, i) => this.#join(r * COLS + COLS - 1, COLS * ROWS + i));
  }
  #join(a: number, b: number): void { this.#links[a]!.push(b); this.#links[b]!.push(a); }
  /** Chemin de a à b, départ exclu. */
  #way(a: number, b: number): number[] | null {
    const from = new Map([[a, -1]]), queue = [a];
    for (const c of queue) for (const k of this.#links[c]!) if (!from.has(k)) { from.set(k, c); queue.push(k); }
    if (!from.has(b)) return null;
    const out: number[] = [];
    for (let c = b; c !== a; c = from.get(c)!) out.unshift(c);
    return out;
  }
  get #cw() { return this.w * 0.74 / COLS; }
  get #ch() { return this.hgt * 0.94 / ROWS; }
  #mid(c: number): Spot {
    const exit = c - COLS * ROWS, x = exit >= 0 ? COLS : c % COLS, y = exit >= 0 ? this.#exitRow[exit]! : Math.floor(c / COLS);
    return { x: this.w * 0.015 + this.#cw * (x + 0.5), y: this.hgt * 0.03 + this.#ch * (y + 0.5) };
  }
  protected arrange(): void {
    this.resize(Math.min(this.#ch * 0.6, this.w * 0.12), this.w * 0.24);
    for (const t of this.left) this.settle(t, this.w * 0.875, this.#mid(COLS * ROWS + t.i).y);
    this.#hero.style.setProperty("--p", `${Math.min(this.#cw, this.#ch) * 0.8}px`);
    this.#pos = this.#mid(this.#cell);
    const x0 = this.w * 0.015, y0 = this.hgt * 0.03, open = (a: number, b: number) => this.#links[a]!.includes(b);
    let path = "";
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const c = y * COLS + x, px = x0 + x * this.#cw, py = y0 + y * this.#ch;
      if (y === 0) path += `M${px} ${py}h${this.#cw}`;
      if (x === 0) path += `M${px} ${py}v${this.#ch}`;
      if (y === ROWS - 1 || !open(c, c + COLS)) path += `M${px} ${py + this.#ch}h${this.#cw}`;
      if (x === COLS - 1 ? !this.#exitRow.includes(y) : !open(c, c + 1)) path += `M${px + this.#cw} ${py}v${this.#ch}`;
    }
    this.#walls.innerHTML = `<path d="${path}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${this.#color}" stroke-width="8" stroke-linecap="round"/>`;
    this.#draw();
  }
  #lead(p: Spot): void {
    const x = Math.floor((p.x - this.w * 0.015) / this.#cw), y = Math.floor((p.y - this.hgt * 0.03) / this.#ch);
    if (x < 0 || y < 0 || y >= ROWS) return;
    const exit = x >= COLS ? this.#exitRow.indexOf(y) : -1;
    if (x >= COLS && exit < 0) return;
    this.#go(x >= COLS ? COLS * ROWS + exit : y * COLS + x);
  }
  #go(to: number): void { const from = this.#path.at(-1) ?? this.#cell, way = this.#way(from, to); if (way && way.length && way.length <= LEASH) this.#path.push(...way); }
  tick(dt: number): void {
    if (!this.w) return;
    let step = dt * CELLS_PER_SEC;
    while (this.#path.length && step > 0) {
      const to = this.#mid(this.#path[0]!), dx = (to.x - this.#pos.x) / this.#cw, dy = (to.y - this.#pos.y) / this.#ch, far = Math.hypot(dx, dy);
      if (far > step) { this.#pos.x += dx / far * step * this.#cw; this.#pos.y += dy / far * step * this.#ch; break; }
      step -= far; this.#pos = to; this.#cell = this.#path.shift()!;
      const back = this.#seen.indexOf(this.#cell);
      if (back >= 0) this.#seen.length = back + 1; else this.#seen.push(this.#cell);
      this.d.cue("slider_move");
      if (this.#cell >= COLS * ROWS) { this.#path = []; this.#draw(); this.pick(this.toks[this.#cell - COLS * ROWS]!); return; }
    }
    this.#draw();
  }
  #draw(): void {
    this.pose(this.#hero, this.#pos.x, this.#pos.y);
    const pts = [...this.#seen.map((c) => this.#mid(c)), this.#pos].map((p) => `${p.x} ${p.y}`).join("L");
    this.#trail.innerHTML = `<path d="M${pts}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 17"/>`;
  }
  key(key: string): boolean {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[key];
    if (this.locked || !step) return false;
    this.begin();
    const from = this.#path.at(-1) ?? this.#cell, side = this.d.view.mirror && Math.abs(step) === 1 ? -step : step;
    const exit = side === 1 && from % COLS === COLS - 1 ? this.#exitRow.indexOf(Math.floor(from / COLS)) : -1, to = exit >= 0 ? COLS * ROWS + exit : from + side;
    if (this.#links[from]?.includes(to)) this.#path.push(to);
    return true;
  }
}

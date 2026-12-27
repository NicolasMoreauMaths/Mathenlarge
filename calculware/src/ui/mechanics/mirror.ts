import type { SkinOf } from "../../schemas/scenes.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, rect } from "./draw.ts";
import { truths } from "./sign.ts";

/** Une moitié de dessin en carreaux : on allume les carreaux de l'autre moitié, par pliage ou par demi-tour. */
export class Mirror extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"mirror">;
  #given: { x: number; y: number }[];
  #told = false;
  /** Au clavier : la case visée. */
  #at: { c: number; r: number } | null = null;

  constructor(d: Deps) {
    super(d, "mirrored", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"mirror">;
    const rule = d.view.microgame.validator_rule;
    this.#given = d.params["over" in rule ? rule.over : ""] as { x: number; y: number }[];
    this.follow({ down: (p) => this.#tap(p) });
  }
  #kit(k: string): number { return this.d.view.kit[k] as number; }
  get #grid() { const cols = this.#kit("cols") * 2, rows = this.#kit("rows"), u = Math.min(this.w * 0.95 / cols, this.hgt * 0.92 / rows); return { cols, rows, u, x: (this.w - cols * u) / 2, y: (this.hgt - rows * u) / 2 }; }
  #tap(p: Spot): void { const g = this.#grid; this.#light(Math.floor((p.x - g.x) / g.u), Math.floor((p.y - g.y) / g.u)); }
  #light(c: number, r: number): void {
    const g = this.#grid, label = `${c};${r}`;
    // Seule la moitié vide se colorie.
    if (this.locked || c < g.cols / 2 || c >= g.cols || r < 0 || r >= g.rows || this.picked.includes(label)) return;
    this.begin();
    this.picked.push(label);
    this.d.cue("piece_drop");
    this.#draw();
    this.d.answer({ kind: "labels", labels: [...this.picked] });
  }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const g = this.#grid, s = this.#skin, good = truths(this.d), turn = this.d.view.kit.mode === "center", mx = g.x + g.cols / 2 * g.u, my = g.y + g.rows / 2 * g.u;
    let out = rect(g.x + 5, g.y + 6, g.cols * g.u, g.rows * g.u, 8, INK, 0);
    const lit = (c: number, r: number, fill: string) => { const x = g.x + c * g.u, y = g.y + r * g.u, m = g.u * 0.07; return `<rect x="${x + m}" y="${y + m}" width="${g.u - 2 * m}" height="${g.u - 2 * m}" rx="${g.u * 0.18}" fill="${fill}" ${ink(4)}/><path d="M${x + g.u * 0.26} ${y + g.u * 0.27}h${g.u * 0.22}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`; };
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const key = `${c};${r}`, mine = this.picked.includes(key), here = this.#at?.c === c && this.#at.r === r;
      out += `<rect x="${g.x + c * g.u}" y="${g.y + r * g.u}" width="${g.u}" height="${g.u}" fill="${here ? "#FFD23F" : c < g.cols / 2 ? s.wall : s.blank}" stroke="${INK}" stroke-width="2.5" stroke-opacity=".45"/>`;
      if (this.#given.some((q) => q.x === c && q.y === r)) out += lit(c, r, s.fill);
      else if (this.#told && good.includes(key)) out += lit(c, r, "#8CEBB4");
      else if (mine) out += lit(c, r, this.#told ? "#FF9AA8" : s.fill);
    }
    out += rect(g.x, g.y, g.cols * g.u, g.rows * g.u, 8, "none", 5);
    out += turn ? `<circle cx="${mx}" cy="${my}" r="${g.u * 0.2}" fill="#E5203A" ${ink(5)}/>` : `<path d="M${mx} ${g.y - 6}V${g.y + g.rows * g.u + 6}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${mx} ${g.y - 6}V${g.y + g.rows * g.u + 6}" stroke="#E5203A" stroke-width="7" stroke-linecap="round"/>`;
    // À la correction, un trait relie chaque carreau à son image.
    if (this.#told) out += this.#given.map((q) => { const c = g.cols - 1 - q.x, r = turn ? g.rows - 1 - q.y : q.y, P = (a: number, b: number) => `${g.x + (a + 0.5) * g.u} ${g.y + (b + 0.5) * g.u}`; return `<path d="M${P(q.x, q.y)}L${P(c, r)}" stroke="${GOOD}" stroke-width="5" stroke-dasharray="3 10" stroke-linecap="round"/>`; }).join("");
    this.#sheet.innerHTML = out;
  }
  reveal(): void { this.#told = true; this.#at = null; this.el.classList.add("told"); this.#draw(); }
  key(key: string): boolean {
    if (this.locked) return false;
    const g = this.#grid, at = this.#at ?? { c: g.cols / 2, r: 0 }, side = this.d.view.mirror ? -1 : 1;
    if (key === " " || key === "Enter") { if (this.#at) this.#light(at.c, at.r); return true; }
    const d = { ArrowRight: [side, 0], ArrowLeft: [-side, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[key];
    if (!d) return false;
    this.begin();
    this.#at = this.#at ? { c: Math.min(g.cols - 1, Math.max(g.cols / 2, at.c + d[0]!)), r: Math.min(g.rows - 1, Math.max(0, at.r + d[1]!)) } : at;
    this.#draw();
    return true;
  }
}

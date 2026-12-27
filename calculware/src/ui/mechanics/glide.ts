import { formatNumber } from "../../engine/math/quantity.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { clamp } from "../dom.ts";
import { Arena } from "./arena.ts";
import type { Spot } from "./arena.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, ink, rect, text } from "./draw.ts";

/** Colonnes du tableau : quatre rangs avant la virgule, trois après. */
export const BEFORE = 4, AFTER = 3;

/** Le glisse-nombre : les chiffres glissent d'une colonne à l'autre, la virgule ne bouge jamais. */
export class Glide extends Arena {
  #sheet = this.sheet();
  #skin: SkinOf<"glide">;
  #digits: { d: string; rank: number }[];
  #shift = 0;
  #shown = 0;
  #from: { p: Spot; v: number } | null = null;
  #sent = false;
  #truth: number | null = null;

  constructor(d: Deps) {
    // Un nombre ne se lit pas de droite à gauche : ce geste garde toujours la vue normale.
    super({ ...d, view: { ...d.view, mirror: false } }, "glider", null, { labels: [] });
    this.#skin = d.skin as SkinOf<"glide">;
    const [whole, part = ""] = String(this.#n).split(".");
    this.#digits = [...whole!].map((c, i) => ({ d: c, rank: whole!.length - 1 - i })).concat([...part].map((c, i) => ({ d: c, rank: -1 - i })));
    this.follow({ down: (p) => { this.#from = { p, v: this.#shift }; }, move: (p, held) => { if (held && this.#from) this.#to(this.#from.v + Math.round((this.#from.p.x - p.x) / this.#col)); }, up: () => { this.#from = null; if (this.#shift) this.#send(); } });
  }
  get #n(): number { return this.d.view.kit.number as number; }
  get #col(): number { return this.w * 0.96 / (BEFORE + AFTER); }
  /** Milieu de la colonne d'un rang : 0 pour les unités, 1 pour les dizaines, −1 pour les dixièmes. */
  #x(rank: number): number { return this.w * 0.02 + (BEFORE - 1 - rank + 0.5) * this.#col; }
  #value(shift = this.#shift): number { return Math.round(this.#n * 10 ** shift * 1e6) / 1e6; }
  #to(shift: number): void {
    const top = this.#digits[0]!.rank, low = this.#digits.at(-1)!.rank, s = clamp(shift, -AFTER - low, BEFORE - 1 - top);
    if (this.locked || this.#sent || s === this.#shift) return;
    this.begin();
    this.#shift = s;
    this.d.cue("wood_slide");
    this.d.draft({ kind: "value", value: this.#value() });
  }
  #send(): void { if (this.locked || this.#sent) return; this.#sent = true; this.d.cue("piece_drop"); this.d.answer({ kind: "value", value: this.#value() }); }
  tick(dt: number): void { this.#shown += (this.#shift - this.#shown) * Math.min(1, dt * 20); this.#draw(); }
  after(dt: number): void { this.tick(dt); }
  protected arrange(): void { this.#draw(); }
  #draw(): void {
    if (!this.w) return;
    const c = this.#col, s = this.#skin, y0 = this.hgt * 0.16, upright = c < 62, head = Math.min(this.hgt * (upright ? 0.22 : 0.16), upright ? 104 : 54), box = Math.min(this.hgt * 0.34, c * 1.5), y = y0 + head + box / 2 + this.hgt * 0.06, fs = Math.min(box * 0.72, c * 0.86), hf = clamp(c * 0.19, 9.5, 21), low = y0 + head + box + this.hgt * 0.12;
    let out = "";
    s.columns.forEach((name, i) => { const x = this.w * 0.02 + i * c, whole = i < BEFORE; out += `<rect x="${x}" y="${y0}" width="${c}" height="${low - y0}" fill="${whole ? "#fff" : s.part}" ${ink(4)}/><rect x="${x}" y="${y0}" width="${c}" height="${head}" fill="${whole ? s.whole : s.fraction}" ${ink(4)}/>` + (upright
      // Colonnes étroites : les noms montent le long de la colonne, pour rester lisibles.
      ? text(0, 0, name, 16, "middle", INK, `transform="translate(${x + c / 2} ${y0 + head / 2}) rotate(-90)"`) : text(x + c / 2, y0 + head / 2, name, hf)); });
    // La bande de chiffres et les zéros qui bouchent les trous.
    const at = this.#truth ?? this.#shown, ranks = this.#digits.map((g) => g.rank + at), hi = Math.max(...ranks), lo = Math.min(...ranks);
    out += rect(this.#x(hi) - c * 0.47, y - box / 2, (hi - lo + 0.94) * c, box, 12, this.#truth !== null ? "#8CEBB4" : s.strip, 6);
    const step = Math.round(at);
    if (Math.abs(at - step) < 0.12) {
      const h1 = this.#digits[0]!.rank + step, l1 = this.#digits.at(-1)!.rank + step;
      for (let r = 0; r < l1; r++) out += text(this.#x(r), y, "0", fs, "middle", "#8D99AE");
      for (let r = 0; r > h1; r--) out += text(this.#x(r), y, "0", fs, "middle", "#8D99AE");
    }
    for (const g of this.#digits) out += text(this.#x(g.rank + at), y, g.d, fs);
    // La virgule est clouée après les unités.
    const cx = this.w * 0.02 + BEFORE * c;
    out += `<path d="M${cx} ${y0 - 8}V${low + 8}" stroke="#E5203A" stroke-width="6"/><circle cx="${cx}" cy="${y + fs * 0.36}" r="${Math.max(9, c * 0.12)}" fill="#E5203A" ${ink(4)}/><path d="M${cx + 3} ${y + fs * 0.4}q2 ${c * 0.16} -${c * 0.1} ${c * 0.24}" fill="none" stroke="#E5203A" stroke-width="7" stroke-linecap="round"/>`;
    const u = this.d.view.unit, shown = `${formatNumber(this.#value(this.#truth ?? this.#shift))}${u && (this.#shift || this.#truth !== null) ? ` ${u}` : ""}`, rs = Math.min(this.hgt * 0.12, 40);
    if (this.#truth !== null) out += text(this.w / 2, (low + this.hgt) / 2, `${formatNumber(this.#n)} → ${shown}`, rs, "middle", GOOD, `stroke="#fff" stroke-width="7" paint-order="stroke"`);
    else out += `<g transform="translate(${this.w / 2} ${(low + this.hgt) / 2})"><path d="M-70 0H70M-70 0l16 -14M-70 0l16 14M70 0l-16 -14M70 0l-16 14" fill="none" ${ink(9)} opacity=".8"/></g>`;
    this.#sheet.innerHTML = out;
  }
  reveal(): void { if (this.d.solution.kind === "number") this.#truth = Math.round(Math.log10(this.d.solution.value / this.#n)); this.el.classList.add("told"); this.#draw(); }
  key(key: string): boolean {
    if (this.locked) return false;
    const side = this.d.view.mirror ? -1 : 1;
    if (key === "ArrowLeft" || key === "ArrowRight") { this.#to(this.#shift + (key === "ArrowLeft" ? side : -side)); return true; }
    if (key === "Enter" || key === " ") { if (this.#shift) this.#send(); return true; }
    return false;
  }
}

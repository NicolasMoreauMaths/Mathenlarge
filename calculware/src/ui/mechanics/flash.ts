import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import { Arena } from "./arena.ts";
import type { Deps } from "./base.ts";
import { INK, ink, line } from "./draw.ts";

/** Durée du premier coup d'œil, et de chaque nouveau. */
export const LOOK_SEC = 1.7, AGAIN_SEC = 1;

/** Un volet s'ouvre un instant sur une image, puis se referme : combien y en avait-il ? */
export class Flash extends Arena {
  #sheet = this.sheet("over");
  #skin: SkinOf<"flash">;
  #left = LOOK_SEC;
  #shut = 0;
  #again: HTMLButtonElement;
  #told = false;

  constructor(d: Deps) {
    super(d, "flash", null, { keys: true });
    this.#skin = d.skin as SkinOf<"flash">;
    this.#again = this.button(d.t("gesture.flash_again"), "do-it again", () => this.#look());
    this.el.append(this.#again);
    this.el.classList.add("looking");
    for (const t of this.toks) t.el.addEventListener("pointerdown", () => { if (this.#left <= 0) this.pick(t); });
  }
  #look(): void { if (this.locked || this.#left > 0) return; this.#left = AGAIN_SEC; this.d.cue("slider_move"); this.el.classList.add("looking"); }
  tick(dt: number): void {
    if (this.locked || !this.w) return;
    const was = this.#left;
    this.#left = Math.max(0, was - dt);
    if (was > 0 && !this.#left) { this.d.cue("box_land"); this.el.classList.remove("looking"); }
    const want = this.#left > 0 ? 0 : 1;
    this.#shut += (want - this.#shut) * Math.min(1, dt * 20);
    this.#draw();
  }
  protected arrange(): void {
    const n = this.toks.length, wide = this.w > this.hgt * 1.05, cols = wide ? n : 2, rows = Math.ceil(n / cols), room = this.w / cols * 0.86;
    this.resize(Math.min(this.hgt * 0.3, room), room);
    this.el.style.setProperty("--fs", `${this.font(room, Math.min(this.hgt * (wide ? 0.16 : 0.1), 72))}px`);
    this.toks.forEach((t) => { const r = Math.floor(t.i / cols), inRow = r === rows - 1 ? n - r * cols : cols; this.put(t, this.w * (t.i % cols + 0.5) / inRow, this.hgt * (wide ? 0.38 : 0.2 + r * 0.33)); });
    this.#draw();
  }
  #picture(cx: number, cy: number, W: number, H: number): string {
    const k = this.d.view.kit, a = k.a as number, b = k.b as number, s = this.#skin;
    if (k.picture === "pie") {
      const r = Math.min(W, H) * 0.48;
      let out = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" ${ink(6)}/>`;
      for (let i = 0; i < b; i++) { const t = i / b * 2 * Math.PI - Math.PI / 2, u = (i + 1) / b * 2 * Math.PI - Math.PI / 2; out += `<path d="M${cx} ${cy}L${cx + Math.cos(t) * r} ${cy + Math.sin(t) * r}A${r} ${r} 0 ${b === 1 ? 1 : 0} 1 ${cx + Math.cos(u) * r} ${cy + Math.sin(u) * r}Z" fill="${i < a ? s.fill : "#fff"}" ${ink(5)}/>`; }
      return out;
    }
    if (k.picture === "cubes") {
      // Des étages de a × b cubes, vus de trois quarts : ceux de derrière existent aussi.
      const c = k.c as number, u = Math.min(W / (a + b * 0.5), H / (c + b * 0.5)), dx = u * 0.5, dy = u * 0.5, w = a * u + b * dx, hh = c * u + b * dy, x0 = cx - w / 2, y0 = cy + hh / 2;
      const face = (d: string, fill: string) => `<path d="${d}Z" fill="${fill}" ${ink(4)}/>`;
      let out = "";
      for (let i = 0; i < a; i++) for (let j = 0; j < c; j++) out += face(`M${x0 + i * u} ${y0 - j * u}h${u}v${-u}h${-u}`, s.fill);
      for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) out += face(`M${x0 + i * u + j * dx} ${y0 - c * u - j * dy}h${u}l${dx} ${-dy}h${-u}`, "#fff");
      for (let i = 0; i < b; i++) for (let j = 0; j < c; j++) out += face(`M${x0 + a * u + i * dx} ${y0 - j * u - i * dy}v${-u}l${dx} ${-dy}v${u}`, s.dark);
      return out;
    }
    const u = Math.min(W / b, H / a), x0 = cx - b * u / 2, y0 = cy - a * u / 2;
    let out = "";
    for (let r = 0; r < a; r++) for (let c = 0; c < b; c++) out += place(s.item, x0 + (c + 0.5) * u, y0 + (r + 0.5) * u, u * 0.84);
    return out;
  }
  #draw(): void {
    if (!this.w) return;
    const s = this.#skin, open = 1 - this.#shut;
    if (this.#told) { this.#sheet.innerHTML = this.#picture(this.w / 2, this.hgt * 0.3, this.w * 0.7, this.hgt * 0.46); return; }
    if (open < 0.02) { this.#sheet.innerHTML = ""; return; }
    let out = `<g opacity="${Math.min(1, open * 2)}"><rect width="${this.w}" height="${this.hgt}" fill="${s.wall}"/>${this.#picture(this.w / 2, this.hgt * 0.5, this.w * 0.82, this.hgt * 0.8)}</g>`;
    // Le volet descend.
    const y = this.hgt * this.#shut;
    out += `<rect width="${this.w}" height="${y}" fill="${s.dark}"/>` + (y > 4 ? line(0, y, this.w, y, 9) : "");
    this.#sheet.innerHTML = out;
  }
  /** L'image revient, avec les étiquettes dessous. */
  reveal(): void {
    super.reveal();
    this.#told = true;
    this.el.classList.remove("looking");
    this.el.classList.add("told");
    this.#under();
  }
  #under(): void {
    const n = this.toks.length;
    this.resize(this.hgt * 0.2, this.w / n * 0.94);
    this.toks.forEach((t) => this.put(t, this.w * (t.i + 0.5) / n, this.hgt * 0.78));
    this.#draw();
  }
  protected layout(): void { super.layout(); if (this.#told) this.#under(); }
  key(key: string): boolean {
    if (key === " " || key === "Enter") { this.#look(); return !this.locked; }
    const t = this.byKey(key);
    if (!t || this.#left > 0) return false;
    this.pick(t);
    return true;
  }
}

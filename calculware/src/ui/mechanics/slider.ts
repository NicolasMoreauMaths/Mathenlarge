import { formatNumber } from "../../engine/math/quantity.ts";
import type { SkinOf } from "../../schemas/scenes.ts";
import { place } from "../art.ts";
import { clamp } from "../dom.ts";
import { ValueMechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { FigurePanel } from "./figures.ts";
import { GOOD, INK, grip, ink, line, rect, text, tickMark } from "./draw.ts";

/** Une jauge : verre, bol, thermomètre (de bas en haut) ou balance (de gauche à droite). */
export class Slider extends ValueMechanic {
  #skin: SkinOf<"slider_match">;
  #figure: FigurePanel | null;
  constructor(d: Deps) {
    super(d, "slider");
    this.#skin = d.skin as SkinOf<"slider_match">;
    this.#figure = d.view.figure ? new FigurePanel(d) : null;
  }
  get #flat() { return this.#skin.form === "scale"; }

  /** Zone de l'instrument (à côté ou au-dessous de la figure) et de la figure. */
  #zones() {
    const full = { x: 0, y: 0, w: this.w, h: this.hgt };
    if (!this.#figure) return { tool: full, fig: null };
    if (this.w > this.hgt * 1.05) { const fw = this.w * 0.62; return { fig: { ...full, w: fw }, tool: { ...full, x: fw, w: this.w - fw } }; }
    // Écran étroit : un coffre se range en colonne, et la jauge garde toute la hauteur pour viser vite.
    if (this.d.view.figure!.type === "chest") { const fw = this.w * 0.56; return { fig: { ...full, w: fw }, tool: { ...full, x: fw, w: this.w - fw } }; }
    const fh = this.hgt * 0.44; return { fig: { ...full, h: fh }, tool: { ...full, y: fh, h: this.hgt - fh } };
  }
  #track() {
    const { tool: z } = this.#zones();
    if (this.#flat) { const pad = clamp(z.w * 0.09, 34, 90); return { x: z.x + pad, y: z.y + z.h * 0.66, w: z.w - 2 * pad, h: 0 }; }
    const thermo = this.#skin.form === "thermometer", bowl = this.#skin.form === "bowl";
    const w = thermo ? 34 : clamp(z.w * (bowl ? 0.5 : 0.3), 110, bowl ? 340 : 200), top = z.y + (thermo ? 48 : Math.min(88, z.h * 0.2)), bottom = z.y + z.h - (thermo ? 62 : 24);
    // Colonne étroite : on garde à droite la place de la poignée et du doigt.
    return { x: thermo && z.w <= 220 ? z.x + z.w - w - 72 : z.x + z.w / 2 - w / 2 + (thermo ? 14 : 22), y: top, w, h: bottom - top };
  }
  reveal(): void { if (this.#figure) this.#figure.solved = true; super.reveal(); }

  protected valueAt(x: number, y: number): number {
    const t = this.#track(), { min, max } = this.axis;
    return min + (this.#flat ? (x - t.x) / t.w : 1 - (y - t.y) / t.h) * (max - min);
  }
  protected released(): void { this.d.cue("piece_drop"); }

  /** Sans repères, seules les deux extrémités restent écrites. */
  #labels(room: number, size: number): { v: number; label: string }[] {
    const all = this.ticks(), last = all.length - 1;
    const keepAll = this.d.view.guides || !this.d.view.microgame.visual_guides.includes("graduations");
    const every = Math.max(1, Math.ceil(size / (room / last)));
    return all.map((v, i) => {
      const nice = Math.abs(v * 10 - Math.round(v * 10)) < 1e-6 || Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
      const show = i === 0 || i === last || (keepAll && nice && i % every === 0 && last - i >= every);
      return { v, label: show ? formatNumber(v) : "" };
    }).filter((_, i) => keepAll || i === 0 || i === last);
  }

  protected draw(): string {
    const z = this.#zones(), fig = z.fig ? this.#figure!.draw(z.fig) : "";
    return fig + (this.#flat ? this.#scale(z.tool) : this.#vessel(z.tool));
  }

  #vessel(z: { x: number; y: number; w: number; h: number }): string {
    const t = this.#track(), { min, max } = this.axis, s = this.#skin, thermo = s.form === "thermometer";
    const at = (v: number) => t.y + t.h * (1 - (v - min) / (max - min)), ly = at(this.value), fs = clamp(z.h * 0.05, 14, 21);
    const cx = t.x + t.w / 2, r = thermo ? 17 : s.form === "bowl" ? 46 : 20;
    let out = `<defs><clipPath id="sl"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="${r}"/></clipPath></defs>`;
    if (thermo) {
      out += rect(t.x - 5, t.y - 16, t.w + 10, t.h + 30, 22, "#fff", 5) + `<circle cx="${cx}" cy="${t.y + t.h + 28}" r="27" fill="${s.fill}" ${ink(5)}/>`;
      out += `<rect x="${t.x + 8}" y="${ly}" width="${t.w - 16}" height="${t.y + t.h + 20 - ly}" fill="${s.fill}"/>` + (z.w > 220 ? place(s.tool, t.x - 74, t.y + 30, 64) : "");
    } else {
      out += `<rect x="${t.x}" y="${t.y - 14}" width="${t.w}" height="${t.h + 14}" rx="${r}" fill="#fff" opacity=".85"/>`;
      // Le filet coule du robinet jusqu'au niveau.
      if (s.tool === "robinet") out += `<rect class="stream" x="${cx - 7}" y="${t.y - 30}" width="14" height="${Math.max(0, ly - t.y + 34)}" fill="${s.fill}"/>`;
      out += `<g clip-path="url(#sl)"><path class="liquid" d="M${t.x - 40} ${ly}q20 -9 40 0${"t40 0".repeat(Math.ceil(t.w / 40) + 2)}V${t.y + t.h + 5}H${t.x - 40}Z" fill="${s.fill}"/></g>`;
      out += `<path d="M${t.x} ${t.y - 18}V${t.y + t.h - r}Q${t.x} ${t.y + t.h} ${t.x + r} ${t.y + t.h}H${t.x + t.w - r}Q${t.x + t.w} ${t.y + t.h} ${t.x + t.w} ${t.y + t.h - r}V${t.y - 18}" fill="none" ${ink(6)}/>`;
      out += `<path d="M${t.x + t.w - 18} ${t.y + 6}V${t.y + t.h * 0.5}" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".65"/>`;
      out += s.tool === "robinet" ? `<g transform="translate(${cx + 24} ${t.y - 52}) scale(1.15)">${place(s.tool, 0, 0, 72)}</g>` : place(s.tool, t.x + t.w * 0.25, ly - 6, 46);
    }
    for (const { v, label } of this.#labels(t.h, fs * 1.25)) {
      const y = at(v);
      out += line(t.x - (thermo ? 5 : 0), y, t.x + (label ? 20 : 13), y, 3.5);
      if (label) out += text(t.x - 14, y, label, fs, "end");
    }
    const { unit } = this.d.view;
    if (unit) out += text(t.x - 14, Math.max(z.y + fs * 0.8, t.y - (thermo ? 30 : 42)), unit, fs, "end", INK, 'opacity=".75"');
    if (this.truth !== null) out += line(t.x - 6, at(this.truth), t.x + t.w + 40, at(this.truth), 7, GOOD, 'class="truth"') + tickMark(Math.min(t.x + t.w + 84, z.x + z.w - 24), at(this.truth), 38);
    return out + line(t.x, ly, t.x + t.w + 26, ly, 4) + grip(t.x + t.w + 38, ly, 27, "y");
  }

  #scale(z: { x: number; y: number; w: number; h: number }): string {
    const t = this.#track(), { min, max } = this.axis, s = this.#skin, fs = clamp(t.w * 0.032, 15, 24);
    const at = (v: number) => t.x + t.w * (v - min) / (max - min), nx = at(this.value);
    const plate = t.y - clamp(z.h * 0.28, 70, 130), box = clamp(z.h * 0.34, 80, 150), panel = clamp(z.h * 0.2, 56, 92);
    let out = place(s.tool, z.x + z.w / 2, plate - box * 0.42, box);
    out += rect(z.x + z.w / 2 - clamp(t.w * 0.3, 80, 190), plate, clamp(t.w * 0.6, 160, 380), 16, 8, "#C3CBDD", 5) + rect(z.x + z.w / 2 - 14, plate + 16, 28, 24, 0, "#8D93AB", 5);
    out += rect(t.x - 30, t.y - panel * 0.62, t.w + 60, panel * 1.55, 22, s.fill, 5) + rect(t.x - 14, t.y - panel * 0.42, t.w + 28, panel * 0.98, 12, "#fff", 4);
    out += line(t.x, t.y, t.x + t.w, t.y, 4);
    // Petites graduations : cinq par grande, un repère que l'on peut cacher.
    if (this.d.view.guides) for (const v of this.ticks().slice(0, -1)) for (let i = 1; i < 5; i++) { const x = at(v + this.axis.tick * i / 5); out += line(x, t.y, x, t.y - 9, 2.5); }
    for (const { v, label } of this.#labels(t.w, fs * 2.1)) {
      out += line(at(v), t.y, at(v), t.y - 18, 4);
      if (label) out += text(at(v), t.y + fs * 0.95, label, fs);
    }
    if (this.d.view.unit) out += text(t.x + t.w + 18, t.y + panel * 0.76, this.d.view.unit, fs * 1.1, "end");
    if (this.truth !== null) out += line(at(this.truth), t.y - panel * 0.5, at(this.truth), t.y + 10, 8, GOOD, 'class="truth"') + tickMark(at(this.truth), t.y - panel * 0.5 - 16, 38);
    return out + line(nx, t.y - panel * 0.42, nx, t.y + 6, 6, "#E5203A") + line(nx, t.y + panel * 0.93, nx, t.y + panel * 1.1, 6) + grip(nx, Math.min(this.hgt - 32, t.y + panel * 1.1 + 22), 27, "x");
  }
}

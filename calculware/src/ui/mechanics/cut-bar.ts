import type { SkinOf } from "../../schemas/scenes.ts";
import { drawing, place } from "../art.ts";
import { clamp } from "../dom.ts";
import { ValueMechanic } from "./base.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, badge, grip, ink, line, rect, tickMark } from "./draw.ts";

/** Une barre à couper : baguette, gâteau ou verre couché. */
export class CutBar extends ValueMechanic {
  #skin: SkinOf<"cut_bar">;
  #cut = false;
  constructor(d: Deps) { super(d, "cut-bar"); this.#skin = d.skin as SkinOf<"cut_bar">; }

  #box() {
    const pad = clamp(this.w * 0.07, 30, 80), len = this.w - 2 * pad;
    const h = clamp(this.hgt * 0.34, 58, Math.min(170, len * 0.24));
    return { x: pad, y: this.hgt * 0.5 - h / 2, len, h };
  }
  protected valueAt(x: number): number {
    const b = this.#box(), { min, max } = this.axis;
    return min + (x - b.x) / b.len * (max - min);
  }
  protected released(): void { this.#cut = true; this.render(); if (this.#skin.material !== "glass") this.d.cue("cut"); }

  protected draw(): string {
    const { x, y, len, h } = this.#box(), s = this.#skin, { min, max } = this.axis;
    const at = (v: number) => x + (v - min) / (max - min) * len;
    const cx = at(this.value), gap = this.#cut && s.material !== "glass" ? clamp(len * 0.012, 5, 12) : 0;
    const id = "cb";
    const clip = (n: string, a: number, w: number) => `<clipPath id="${id}${n}"><rect x="${a}" y="0" width="${Math.max(0, w)}" height="${this.hgt}"/></clipPath>`;
    const body = (tint: string) => this.#body(x, y, len, h, tint);
    let out = `<defs>${clip("l", 0, cx)}${clip("r", cx, this.w - cx)}</defs>`;
    out += `<ellipse cx="${x + len / 2}" cy="${y + h + 12}" rx="${len / 2 + 14}" ry="9" fill="${INK}" opacity=".16"/>`;
    out += `<g transform="translate(${-gap} 0)"><g clip-path="url(#${id}l)">${body(s.left)}</g></g><g transform="translate(${gap} 0)"><g clip-path="url(#${id}r)">${body(s.right)}</g></g>`;
    if (this.d.view.guides) for (const v of this.ticks().slice(1, -1)) { const tx = at(v) + (v < this.value ? -gap : gap); out += line(tx, y + h * 0.66, tx, y + h, 8, "#FFFDF5") + line(tx, y + h * 0.66, tx, y + h, 4); }
    // Noms des deux morceaux, sous leur milieu.
    const v = this.d.view.microgame.view as { left: string; right: string }, size = clamp(h * 0.2, 15, 24), ly = y + h + size * 1.9;
    if (cx - x > 24) out += badge(clamp((x + cx) / 2, x + 34, this.w - 60), ly, v.left, size, s.left);
    if (x + len - cx > 24) out += badge(clamp((cx + x + len) / 2, 60, x + len - 20), ly, v.right, size, s.right);
    if (this.truth !== null) { const tx = at(this.truth); out += line(tx, y - 22, tx, y + h + 12, 8, GOOD, 'class="truth"') + tickMark(tx, y - 38, 40); }
    out += line(cx, y - h * 0.28, cx, y + h + 8, 4, INK, 'stroke-dasharray="2 9"');
    const tool = clamp(h * 1.05, 64, 130);
    out += s.tool === "couteau" ? `<g class="tool" transform="translate(${cx} ${y - tool * 0.44 + (this.#cut ? h * 0.35 : 0)}) rotate(90)">${place(s.tool, 0, 0, tool)}</g>` : place(s.tool, cx, y - tool * 0.3, tool * 0.6);
    return out + grip(cx, Math.min(this.hgt - 34, ly + size * 0.85 + 34), 27, "x");
  }

  #body(x: number, y: number, len: number, h: number, tint: string): string {
    const m = this.#skin.material;
    if (m === "bread") {
      // La baguette d'OpenMoji, couchée puis allongée ; les traits gardent leur épaisseur.
      return `<svg x="${x}" y="${y}" width="${len}" height="${h}" viewBox="1.96 26 68.08 20" preserveAspectRatio="none" overflow="visible" class="stretched"><g transform="rotate(45 36 36)">${drawing("baguette")}</g></svg>
        <rect x="${x}" y="${y}" width="${len}" height="${h}" rx="${h * 0.5}" fill="${tint}" opacity=".34"/>`;
    }
    if (m === "glass") {
      const r = h * 0.28, bubbles = [0.12, 0.3, 0.47, 0.66, 0.85].map((p, i) => `<circle cx="${x + p * len}" cy="${y + h * (0.3 + (i % 3) * 0.2)}" r="${3 + (i % 3) * 2}" fill="#fff" opacity=".55"/>`).join("");
      return rect(x, y, len, h, r, tint, 5) + bubbles + `<path d="M${x + 18} ${y + 13}H${x + len - 26}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>`;
    }
    const n = Math.max(6, Math.round(len / 46)), step = len / n, top = y + h * 0.3;
    let drip = `M${x} ${top}V${y + 14}Q${x} ${y} ${x + 14} ${y}H${x + len - 14}Q${x + len} ${y} ${x + len} ${y + 14}V${top}`;
    for (let i = n; i > 0; i--) drip += `Q${x + (i - 0.5) * step} ${top + (i % 2 ? h * 0.3 : h * 0.14)} ${x + (i - 1) * step} ${top}`;
    return rect(x, y + 4, len, h - 4, 10, "#FFE08A", 4) + `<rect x="${x}" y="${y + h * 0.62}" width="${len}" height="${h * 0.12}" fill="#fff" ${ink(3)}/>` + `<path d="${drip}Z" fill="${tint}" ${ink(4)}/>` +
      Array.from({ length: Math.floor(n / 2) }, (_, i) => place("fraise", x + (i * 2 + 1) * step, y - 9, 34)).join("");
  }
}

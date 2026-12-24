// Les quatre figures à lire : triangle, carte repérée, courbe, bâtons.

import { formatNumber } from "../../engine/math/quantity.ts";
import { place } from "../art.ts";
import { clamp, escapeHtml } from "../dom.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, PAPER, badge, ink, line, rect, text, tickMark } from "./draw.ts";

export type Zone = { x: number; y: number; w: number; h: number };
type Pt = { x: number; y: number };
/** Point à toucher : centre et étiquette. */
export type Hot = { label: string; x: number; y: number };
export type Marks = { given?: string[]; truth?: string[] };

export class FigurePanel {
  #d: Deps;
  #tint: string;
  /** Endroits à toucher, calculés au dernier dessin (carte et bâtons). */
  hot: Hot[] = [];

  constructor(d: Deps) { this.#d = d; this.#tint = "tint" in d.skin ? d.skin.tint : "#CFE6FF"; }

  draw(z: Zone, marks: Marks = {}): string {
    const { type, data } = this.#d.view.figure!;
    this.hot = [];
    if (type === "triangle") return this.#triangle(z, data as { a: number; b: number });
    if (type === "grid") return this.#grid(z, data.points as (Pt & { label: string })[], marks);
    if (type === "bars") return this.#bars(z, data.bars as { label: string; value: number }[], data.axis_step as number, marks);
    return this.#curve(z, data.points as Pt[]);
  }

  #paper(z: Zone, pad = 8): string {
    const r = { x: z.x + pad, y: z.y + pad, w: z.w - 2 * pad - 5, h: z.h - 2 * pad - 5 };
    return rect(r.x + 5, r.y + 6, r.w, r.h, 16, INK, 0) + rect(r.x, r.y, r.w, r.h, 16, PAPER, 4);
  }

  /** Une voile : les deux angles connus en bas, l'inconnu en haut. Les mesures sont respectées. */
  #triangle(z: Zone, { a, b }: { a: number; b: number }): string {
    const rad = Math.PI / 180, ta = Math.tan(a * rad), tb = Math.tan(b * rad);
    // Sommet pour une base de longueur 1 ; un angle obtus fait dépasser le sommet sur le côté.
    const x = a === 90 ? 0 : b === 90 ? 1 : tb / (ta + tb), y = a === 90 ? tb : ta * x;
    const x0 = Math.min(0, x), x1 = Math.max(1, x), pad = 46, high = clamp(z.h * 0.22, 40, 66);
    const k = Math.min((z.w - 2 * pad) / (x1 - x0), (z.h - 2 * high) / y);
    const ox = z.x + z.w / 2 - (x0 + x1) / 2 * k, oy = z.y + z.h / 2 + y * k / 2;
    const A = { x: ox, y: oy }, B = { x: ox + k, y: oy }, C = { x: ox + x * k, y: oy - y * k };
    const fs = clamp(Math.min(z.w, z.h) * 0.085, 17, 30);
    const path = `M${A.x} ${A.y}L${B.x} ${B.y}L${C.x} ${C.y}Z`;
    let out = `<path d="${path}" transform="translate(6 7)" fill="${INK}" ${ink(5)}/><path d="${path}" fill="${this.#tint}" ${ink(5)}/>`;
    const corner = (p: Pt, q: Pt, r: Pt, label: string, fill: string) => {
      const u = unit(p, q), v = unit(p, r), rr = Math.min(38, k * 0.16), open = Math.acos(clamp(u.x * v.x + u.y * v.y, -1, 1)) / rad;
      const s = { x: p.x + u.x * rr, y: p.y + u.y * rr }, e = { x: p.x + v.x * rr, y: p.y + v.y * rr };
      const sweep = u.x * v.y - u.y * v.x > 0 ? 1 : 0;
      const arc = Math.abs(open - 90) < 0.5 ? `M${s.x} ${s.y}L${s.x + v.x * rr} ${s.y + v.y * rr}L${e.x} ${e.y}` : `M${s.x} ${s.y}A${rr} ${rr} 0 0 ${sweep} ${e.x} ${e.y}`;
      const m = { x: u.x + v.x, y: u.y + v.y }, n = Math.hypot(m.x, m.y) || 1;
      // L'étiquette se pose dehors, dans le prolongement de l'angle.
      return `<path d="${arc}L${p.x} ${p.y}Z" fill="${fill}" ${ink(3.5)}/>` + badge(clamp(p.x - m.x / n * fs * 1.2, z.x + fs * 1.6, z.x + z.w - fs * 1.6), p.y - m.y / n * fs * 1.25, label, fs, fill);
    };
    out += corner(A, B, C, `${a}°`, "#FFB703") + corner(B, C, A, `${b}°`, "#FFB703");
    const shown = this.#d.solution.kind === "number" && this.solved ? `${formatNumber(this.#d.solution.value)}°` : "?";
    return out + corner(C, A, B, shown, this.solved ? "#8CEBB4" : "#fff");
  }
  /** Vrai quand la correction est affichée. */
  solved = false;

  #grid(z: Zone, points: (Pt & { label: string })[], marks: Marks): string {
    const max = Math.max(5, ...points.flatMap((p) => [Math.abs(p.x), Math.abs(p.y)])) + 0.6;
    const side = Math.min(z.w, z.h) - 34, u = side / (2 * max), cx = z.x + z.w / 2, cy = z.y + z.h / 2;
    const X = (x: number) => cx + x * u, Y = (y: number) => cy - y * u, n = Math.floor(max), fs = clamp(u * 0.42, 11, 18);
    let out = this.#paper({ x: cx - side / 2 - 17, y: cy - side / 2 - 17, w: side + 34, h: side + 34 }, 4).replace(PAPER, this.#tint);
    for (let i = -n; i <= n; i++) out += line(X(i), Y(-max), X(i), Y(max), 1.5, "#A98B4F") + line(X(-max), Y(i), X(max), Y(i), 1.5, "#A98B4F");
    const head = (x: number, y: number, r: number) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-10 -7L0 0L-10 7" fill="none" ${ink(4)}/>`;
    out += line(X(-max), cy, X(max), cy) + line(cx, Y(-max), cx, Y(max)) + head(X(max), cy, 0) + head(cx, Y(max), -90);
    // Toutes les graduations si elles tiennent, sinon une sur deux ; 1 et −1 restent toujours écrits.
    const every = u < 24 ? 2 : 1;
    for (let i = -n; i <= n; i++) {
      if (i === 0) continue;
      out += line(X(i), cy - 5, X(i), cy + 5, 3) + line(cx - 5, Y(i), cx + 5, Y(i), 3);
      if (Math.abs(i) !== 1 && i % every) continue;
      out += text(X(i), cy + fs * 1.05, formatNumber(i), fs) + text(cx - fs * 0.6, Y(i), formatNumber(i), fs, "end");
    }
    out += text(cx - fs * 0.6, cy + fs * 1.05, "0", fs, "end");
    const { truth } = this.#d.solution.kind === "labels" ? { truth: this.#d.solution.labels } : { truth: [] };
    for (const p of points) {
      const x = X(p.x), y = Y(p.y), good = marks.truth && truth.includes(p.label), bad = marks.given?.includes(p.label) && !truth.includes(p.label), s = 8;
      this.hot.push({ label: p.label, x, y });
      const color = good ? GOOD : "#E5203A";
      const lx = x + (p.x > max - 1.6 ? -1 : 1) * Math.max(20, u * 0.55), ly = y - Math.max(18, u * 0.5);
      out += `<g class="hot">${good ? line(x, cy, x, y, 4, GOOD, 'stroke-dasharray="2 8"') + line(cx, y, x, y, 4, GOOD, 'stroke-dasharray="2 8"') : ""}
        ${line(x - s, y - s, x + s, y + s, 10, INK) + line(x + s, y - s, x - s, y + s, 10, INK) + line(x - s, y - s, x + s, y + s, 5, color) + line(x + s, y - s, x - s, y + s, 5, color)}
        <circle cx="${lx}" cy="${ly}" r="14" fill="${good ? "#8CEBB4" : bad ? "#FF9AA8" : "#fff"}" ${ink(3)}/>${text(lx, ly + 1, p.label, 17)}</g>`;
    }
    return out;
  }

  /** Cadre commun aux bâtons et à la courbe : graduations verticales, unité, quadrillage. */
  #axes(z: Zone, lo: number, hi: number, step: number, unit: string) {
    const fs = clamp(Math.min(z.w, z.h) * 0.045, 12, 19), left = z.x + 24 + fs * 2.4, right = z.x + z.w - 30, top = z.y + 22 + fs * 1.6, bottom = z.y + z.h - 26 - fs * 1.7;
    const Y = (v: number) => bottom - (v - lo) / (hi - lo) * (bottom - top);
    let out = this.#paper(z), n = Math.round((hi - lo) / step);
    const every = Math.max(1, Math.ceil(fs * 1.25 / ((bottom - top) / n)));
    for (let i = 0; i <= n; i++) {
      const v = lo + i * step, zero = Math.abs(v) < 1e-9;
      out += line(left, Y(v), right, Y(v), zero ? 3.5 : 1.5, zero ? INK : "#B9BFD2");
      if (i % every === 0 || zero) out += text(left - 9, Y(v), formatNumber(v), fs, "end");
    }
    out += line(left, top - 6, left, bottom, 4) + text(left - 6, top - fs * 1.15, unit, fs, "start", INK, 'opacity=".8"');
    return { out, Y, fs, left, right, top, bottom };
  }

  #bars(z: Zone, bars: { label: string; value: number }[], step: number, marks: Marks): string {
    const hi = Math.ceil(Math.max(...bars.map((b) => b.value)) / step + 0.01) * step;
    const a = this.#axes(z, 0, hi, step, "mm"), col = (a.right - a.left) / bars.length, w = Math.min(col * 0.62, 84);
    const truth = this.#d.solution.kind === "labels" ? this.#d.solution.labels : [];
    const small = clamp(col * 0.19, 10, a.fs);
    let out = a.out;
    bars.forEach((b, i) => {
      const x = a.left + (i + 0.5) * col, y = a.Y(b.value), good = marks.truth && truth.includes(b.label), bad = marks.given?.includes(b.label) && !truth.includes(b.label);
      this.hot.push({ label: b.label, x, y: (y + a.bottom) / 2 });
      out += `<g class="hot"><rect x="${x - col / 2}" y="${a.top}" width="${col}" height="${a.bottom - a.top + 30}" fill="transparent"/>${rect(x - w / 2, y, w, a.bottom - y, 5, good ? GOOD : bad ? "#FF5D73" : this.#tint, 4)}
        <path d="M${x - w / 2 + 9} ${y + 11}V${Math.max(y + 11, a.bottom - 14)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>${text(x, a.bottom + a.fs, escapeHtml(b.label), small)}</g>`;
      if (good) out += line(a.left, y, x, y, 5, GOOD, 'stroke-dasharray="2 9"') + tickMark(x, y - 20, 34);
    });
    return out + line(a.left, a.bottom, a.right, a.bottom, 4);
  }

  #curve(z: Zone, points: Pt[]): string {
    const p = this.#d.params as { t_min?: number; t_max?: number; pas?: number; x?: number };
    const ys = points.map((q) => q.y), step = p.pas ?? 2;
    const lo = p.t_min ?? Math.floor((Math.min(...ys, 0) - 0.5) / step) * step, hi = p.t_max ?? Math.ceil((Math.max(...ys, 0) + 0.5) / step) * step;
    const a = this.#axes(z, lo, hi, step, "°C"), x0 = points[0]!.x, x1 = points[points.length - 1]!.x;
    const l = a.left + 12, r = a.right - 16, X = (x: number) => l + (x - x0) / (x1 - x0) * (r - l);
    let out = a.out;
    for (const q of points) out += line(X(q.x), a.top, X(q.x), a.bottom, 1.5, "#B9BFD2") + text(X(q.x), a.bottom + a.fs, `${q.x} h`, a.fs);
    const d = points.map((q, i) => `${i ? "L" : "M"}${X(q.x)} ${a.Y(q.y)}`).join("");
    out += `<path d="${d}" fill="none" ${ink(11)}/><path d="${d}" fill="none" stroke="#FF5D73" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    for (const q of points) out += `<circle cx="${X(q.x)}" cy="${a.Y(q.y)}" r="7" fill="#fff" ${ink(4)}/>`;
    if (this.solved && p.x !== undefined && this.#d.solution.kind === "number") {
      const y = a.Y(this.#d.solution.value);
      out += line(X(p.x), a.bottom, X(p.x), y, 6, GOOD, 'stroke-dasharray="2 10"') + line(a.left, y, X(p.x), y, 6, GOOD, 'stroke-dasharray="2 10"') + `<circle cx="${X(p.x)}" cy="${y}" r="9" fill="${GOOD}" ${ink(4)}/>`;
    }
    return out;
  }
}

function unit(p: Pt, q: Pt): Pt { const n = Math.hypot(q.x - p.x, q.y - p.y) || 1; return { x: (q.x - p.x) / n, y: (q.y - p.y) / n }; }

/** Une figure posée dans la page, qui se redessine à la bonne taille. */
export class FigureBox {
  readonly el: HTMLElement;
  readonly panel: FigurePanel;
  marks: Marks = {};
  #svg: SVGSVGElement;
  #watch: ResizeObserver;
  constructor(d: Deps) {
    this.panel = new FigurePanel(d);
    this.el = document.createElement("div");
    this.el.className = "figure";
    this.#svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.el.append(this.#svg);
    this.#watch = new ResizeObserver(() => this.render());
    this.#watch.observe(this.el);
  }
  render(): void {
    const { clientWidth: w, clientHeight: h } = this.el;
    if (!w || !h) return;
    this.#svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    this.#svg.innerHTML = this.panel.draw({ x: 0, y: 0, w, h }, this.marks);
  }
  solve(): void { this.panel.solved = true; this.marks = { ...this.marks, truth: [] }; this.render(); }
  destroy(): void { this.#watch.disconnect(); }
}

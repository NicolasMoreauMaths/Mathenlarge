// Les figures à lire : triangles, carte repérée, courbes, bâtons, coffre.

import { formatNumber } from "../../engine/math/quantity.ts";
import { place } from "../art.ts";
import { clamp, escapeHtml } from "../dom.ts";
import type { Deps } from "./base.ts";
import { GOOD, INK, PAPER, badge, ink, line, rect, text, tickMark } from "./draw.ts";

export type Zone = { x: number; y: number; w: number; h: number };
type Pt = { x: number; y: number };
/** Endroit à toucher : un point, ou un segment jusqu'à « to ». */
export type Hot = { label: string; x: number; y: number; to?: Pt };
/** Distance d'un doigt à cet endroit. */
export const reach = (p: Hot, x: number, y: number): number => {
  const dx = (p.to?.x ?? p.x) - p.x, dy = (p.to?.y ?? p.y) - p.y, t = p.to ? clamp(((x - p.x) * dx + (y - p.y) * dy) / (dx * dx + dy * dy || 1), 0, 1) : 0;
  return Math.hypot(p.x + t * dx - x, p.y + t * dy - y);
};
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
    if (type === "plot") return this.#grid(z, data.points as (Pt & { label: string })[], marks, true);
    if (type === "right_sides") return this.#rightSides(z, data as { droit: string; rot: number; phrase: string }, marks);
    if (type === "square") return this.#square(z, data as { a: number; phrase: string });
    if (type === "scale") return this.#scale(z, data as { k: number; a: number; phrase: string });
    if (type === "chest") return this.#chest(z, [data.a, data.b, data.c] as number[]);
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
  /** Triangle rectangle à toucher. Quand la consigne dit où est l'angle droit, il n'est codé qu'à la correction. */
  #rightSides(z: Zone, { droit, rot, phrase }: { droit: string; rot: number; phrase: string }, marks: Marks): string {
    const names = ["A", "B", "C"], at = names.indexOf(droit), turn = rot * Math.PI / 180;
    const raw = [{ x: 0, y: 0 }, { x: 1.35, y: 0 }, { x: 0, y: 0.9 }].map((p) => ({ x: p.x * Math.cos(turn) - p.y * Math.sin(turn), y: p.x * Math.sin(turn) + p.y * Math.cos(turn) }));
    const xs = raw.map((p) => p.x), ys = raw.map((p) => p.y), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, hgt = Math.max(...ys) - y0;
    const fs = clamp(Math.min(z.w, z.h) * 0.1, 18, 44), pad = fs * 1.7, k = Math.min((z.w - 2 * pad) / w, (z.h - 2 * pad) / hgt);
    const pts = raw.map((p) => ({ x: z.x + z.w / 2 + (p.x - x0 - w / 2) * k, y: z.y + z.h / 2 + (p.y - y0 - hgt / 2) * k }));
    // Le sommet de l'angle droit prend le nom demandé, les deux autres suivent.
    const P = names.map((_, i) => pts[(i - at + 3) % 3]!), path = `M${P.map((p) => `${p.x} ${p.y}`).join("L")}Z`, mid = { x: P.reduce((s, p) => s + p.x, 0) / 3, y: P.reduce((s, p) => s + p.y, 0) / 3 };
    const O = P[at]!, u = unit(O, P[(at + 1) % 3]!), v = unit(O, P[(at + 2) % 3]!), m = Math.min(34, k * 0.16);
    const coded = this.solved || /^\S+ l'hypoténuse/.test(phrase), truth = this.#d.solution.kind === "labels" ? this.#d.solution.labels : [];
    let out = `<path d="${path}" transform="translate(6 7)" fill="${INK}" ${ink(5)}/><path d="${path}" fill="${this.#tint}" ${ink(5)}/>`;
    if (coded) out += `<path d="M${O.x + u.x * m} ${O.y + u.y * m}L${O.x + (u.x + v.x) * m} ${O.y + (u.y + v.y) * m}L${O.x + v.x * m} ${O.y + v.y * m}" fill="none" ${ink(4)}/>`;
    names.forEach((_, i) => {
      const a = P[(i + 1) % 3]!, b = P[(i + 2) % 3]!, label = `[${[names[(i + 1) % 3]!, names[(i + 2) % 3]!].sort().join("")}]`;
      const good = marks.truth && truth.includes(label), bad = marks.given?.includes(label) && !truth.includes(label);
      this.hot.push({ label, x: a.x, y: a.y, to: b });
      out += `<g class="hot" data-label="${label}">${line(a.x, a.y, b.x, b.y, 15, INK) + line(a.x, a.y, b.x, b.y, 8, good ? GOOD : bad ? "#E5203A" : "#FFB703")}</g>`;
    });
    P.forEach((p, i) => { const n = unit(mid, p); out += `<circle cx="${p.x}" cy="${p.y}" r="7" fill="${INK}"/>` + text(p.x + n.x * fs * 0.95, p.y + n.y * fs * 0.95, names[i]!, fs); });
    return out;
  }

  /** Carré à compter : le côté est donné et l'aire cherchée, ou l'inverse. La correction montre le quadrillage. */
  #square(z: Zone, { a, phrase }: { a: number; phrase: string }): string {
    const sol = this.#d.solution, area = sol.kind === "number" && sol.value === a * a && a !== 1, fs = clamp(Math.min(z.w, z.h) * 0.12, 17, 46), plain = phrase.startsWith("√");
    const s = Math.min(z.w - fs * 5, z.h - fs * 2.4), x = z.x + z.w / 2 - s / 2 + fs * 0.9, y = z.y + z.h / 2 - s / 2 - fs * 0.6, u = plain ? "" : " m";
    let out = rect(x + 6, y + 7, s, s, 6, INK, 0) + rect(x, y, s, s, 6, this.#tint, 5);
    if (this.solved && a <= 15) for (let i = 1; i < a; i++) out += line(x + s * i / a, y + 3, x + s * i / a, y + s - 3, 1.5, "#14101C66") + line(x + 3, y + s * i / a, x + s - 3, y + s * i / a, 1.5, "#14101C66");
    const side = area ? `${formatNumber(a)}${u}` : this.solved ? `${formatNumber(a)}${u}` : "?", inner = area && !this.solved ? "?" : `${formatNumber(a * a)}${plain ? "" : " m²"}`;
    const seek = (hit: boolean) => (hit ? (this.solved ? "#8CEBB4" : "#FFD23F") : PAPER);
    return out + badge(x + s / 2, y + s * 0.42, inner, Math.min(fs, s * 0.17 + 5), seek(area)) + badge(x - fs * 0.8, y + s / 2, side, fs * 0.85, seek(!area)) + badge(x + s / 2, y + s + fs * 0.45, side, fs * 0.85, seek(!area));
  }

  /** Une voile et son agrandissement ; pour un volume, une caisse. La correction compte les petites dans la grande. */
  #scale(z: Zone, { k, a, phrase }: { k: number; a: number; phrase: string }): string {
    const sol = this.#d.solution, value = sol.kind === "number" ? sol.value : 0, box = value === k ** 3 && phrase.startsWith("Arêtes"), area = phrase.startsWith("Côtés"), factor = phrase.includes("devient");
    const fs = clamp(Math.min(z.w, z.h) * 0.1, 15, 38), shown = clamp(k, 2, 3.4), gap = fs * 3.4, big = Math.min((z.w - gap - fs * 2) / (1 + 1 / shown), z.h - fs * 2.6), small = big / shown;
    const base = z.y + z.h / 2 + (big + fs * 0.6) / 2 - fs * 0.3, x1 = z.x + z.w / 2 - (small + gap + big) / 2, x2 = x1 + small + gap;
    const shape = (x: number, s: number, cut: number, fill: string) => {
      const seam = (p: Pt, q: Pt) => line(p.x, p.y, q.x, q.y, 1.8, "#14101C80");
      let d: string, inside = "";
      if (box) {
        // Une caisse vue de trois quarts : face, dessus, côté.
        const f = s * 0.74, t = s - f, y = base - f;
        d = `M${x} ${y}h${f}v${f}h${-f}ZM${x} ${y}l${t} ${-t}h${f}l${-t} ${t}ZM${x + f} ${y}l${t} ${-t}v${f}l${-t} ${t}Z`;
        for (let i = 1; i < cut; i++) { const e = i / cut; inside += seam({ x: x + f * e, y: base }, { x: x + f * e, y }) + seam({ x: x + f * e, y }, { x: x + f * e + t, y: y - t }) + seam({ x, y: y + f * e }, { x: x + f, y: y + f * e }) + seam({ x: x + f, y: y + f * e }, { x: x + s, y: y + f * e - t }) + seam({ x: x + t * e, y: y - t * e }, { x: x + t * e + f, y: y - t * e }) + seam({ x: x + f + t * e, y: y - t * e }, { x: x + f + t * e, y: base - t * e }); }
      } else {
        const P = (i: number, j: number) => ({ x: x + s * i, y: base - s * j });
        d = `M${x} ${base}h${s}L${x} ${base - s}Z`;
        for (let i = 1; i < cut; i++) { const e = i / cut; inside += seam(P(e, 0), P(e, 1 - e)) + seam(P(0, e), P(1 - e, e)) + seam(P(e, 0), P(0, e)); }
      }
      return `<path d="${d}" transform="translate(5 6)" fill="${INK}" ${ink(4)}/><path d="${d}" fill="${fill}" ${ink(4)}/>` + inside;
    };
    const len = (v: number) => `${formatNumber(v)} m`, mark = this.solved ? "#8CEBB4" : "#FFD23F", cut = this.solved && (area || box) ? k : 1;
    const arrowY = base - small * 0.4, ax = x1 + small + gap * 0.16, bx = x2 - gap * 0.16;
    return shape(x1, small, 1, "#FFB703") + shape(x2, big, cut, this.#tint)
      + line(ax, arrowY, bx, arrowY, 5) + `<path d="M${bx - 12} ${arrowY - 10}L${bx} ${arrowY}L${bx - 12} ${arrowY + 10}" fill="none" ${ink(5)}/>`
      + badge((ax + bx) / 2, arrowY - fs * 1.3, factor && !this.solved ? "× ?" : `× ${k}`, fs, factor ? mark : PAPER)
      + (area || box ? badge(x2 + big * (box ? 0.4 : 0.3), base - big * 0.27, this.solved ? `× ${formatNumber(value)}` : "?", fs, mark)
        : badge(x1 + small / 2, base + fs * 0.75, len(a), fs * 0.9) + badge(x2 + big / 2, base + fs * 0.75, factor || this.solved ? len(a * k) : "?", fs * 0.9, factor ? PAPER : mark));
  }

  /** Un coffre ouvert et ce qu'il contient, rangé par sorte pour se compter vite. */
  #chest(z: Zone, counts: number[]): string {
    const art = "figure_art" in this.#d.skin ? this.#d.skin.figure_art ?? [] : [], total = counts.reduce((x, y) => x + y, 0);
    const pad = 14, w = z.w - 2 * pad, hgt = z.h - 2 * pad;
    const things = counts.flatMap((n, i) => Array.from({ length: n }, () => art[i] ?? ""));
    // Le nombre de colonnes qui donne les plus grands dessins.
    const cols = Array.from({ length: total }, (_, i) => i + 1).sort((x, y) => Math.min((w - 40) / y, (hgt - 40) / Math.ceil(total / y)) - Math.min((w - 40) / x, (hgt - 40) / Math.ceil(total / x)))[0]!;
    const rows = Math.ceil(total / cols), cell = Math.min((w - 40) / cols, (hgt - 40) / rows, Math.max(120, z.h * 0.24)), bw = cell * cols + 40, bh = cell * rows + 40, x0 = z.x + z.w / 2 - bw / 2, y0 = z.y + z.h / 2 - bh / 2;
    let out = rect(x0 + 5, y0 + 6, bw, bh, 18, INK, 0) + rect(x0, y0, bw, bh, 18, "#8A5A2B", 5) + rect(x0 + 12, y0 + 12, bw - 24, bh - 24, 9, "#38235C", 4);
    things.forEach((a, i) => { out += place(a, x0 + 20 + (i % cols + 0.5) * cell, y0 + 20 + (Math.floor(i / cols) + 0.5) * cell, cell * 0.94); });
    return out;
  }

  /** Vrai quand la correction est affichée. */
  solved = false;

  #grid(z: Zone, points: (Pt & { label: string })[], marks: Marks, curve = false): string {
    const max = Math.max(5, ...points.flatMap((p) => [Math.abs(p.x), Math.abs(p.y)])) + 0.6;
    // Carte : autant de chaque côté. Courbe : seulement la hauteur utile, pour des carreaux plus grands.
    const ys = points.map((p) => p.y), low = curve ? Math.min(-1, ...ys) - (z.h < 220 ? 1.5 : 1) : -max, high = curve ? Math.max(1, ...ys) + 1.3 : max;
    const pad = z.h < 220 ? 9 : 17, u = Math.min((z.w - 2 * pad) / (2 * max), (z.h - 2 * pad) / (high - low)), cx = z.x + z.w / 2, cy = z.y + z.h / 2 + (high + low) / 2 * u;
    const X = (x: number) => cx + x * u, Y = (y: number) => cy - y * u, n = Math.floor(max), fs = clamp(u * 0.42, 11, 24);
    let out = this.#paper({ x: X(-max) - pad, y: Y(high) - pad, w: 2 * max * u + 2 * pad, h: (high - low) * u + 2 * pad }, 4).replace(PAPER, this.#tint);
    const tall = (i: number) => i > low && i < high;
    for (let i = -n; i <= n; i++) out += line(X(i), Y(low), X(i), Y(high), 1.5, "#A98B4F") + (tall(i) ? line(X(-max), Y(i), X(max), Y(i), 1.5, "#A98B4F") : "");
    const head = (x: number, y: number, r: number) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-10 -7L0 0L-10 7" fill="none" ${ink(4)}/>`;
    out += line(X(-max), cy, X(max), cy) + line(cx, Y(low), cx, Y(high)) + head(X(max), cy, 0) + head(cx, Y(high), -90);
    // Toutes les graduations si elles tiennent, sinon une sur deux ; 1 et −1 restent toujours écrits.
    const every = u < (curve ? 17 : 24) ? 2 : 1;
    for (let i = -n; i <= n; i++) {
      if (i === 0) continue;
      const shown = Math.abs(i) === 1 || i % every === 0;
      out += line(X(i), cy - 5, X(i), cy + 5, 3) + (shown ? text(X(i), cy + fs * 1.05, formatNumber(i), fs) : "");
      if (tall(i)) out += line(cx - 5, Y(i), cx + 5, Y(i), 3) + (shown ? text(cx - fs * 0.6, Y(i), formatNumber(i), fs, "end") : "");
    }
    out += text(cx - fs * 0.6, cy + fs * 1.05, "0", fs, "end");
    if (curve) { const d = smooth(points.map((p) => ({ x: X(p.x), y: Y(p.y) }))); out += `<path d="${d}" fill="none" ${ink(9)}/><path d="${d}" fill="none" stroke="#7B3FE4" stroke-width="4.5" stroke-linecap="round"/>`; }
    const { truth } = this.#d.solution.kind === "labels" ? { truth: this.#d.solution.labels } : { truth: [] };
    const rr = clamp(u * 0.32, 10, 24);
    points.forEach((p, i) => {
      const x = X(p.x), y = Y(p.y), good = marks.truth && truth.includes(p.label), bad = marks.given?.includes(p.label) && !truth.includes(p.label), s = rr * 0.57;
      this.hot.push({ label: p.label, x, y });
      const color = good ? GOOD : "#E5203A";
      let lx = x + (p.x > max - 1.6 ? -1 : 1) * Math.max(20, u * 0.55), ly = y - Math.max(18, u * 0.5);
      if (curve) {
        // L'étiquette se met du côté que la courbe laisse libre : au-dessus d'une bosse, au-dessous d'un creux.
        const before = Math.sign(p.y - (points[i - 1]?.y ?? p.y)), after = Math.sign((points[i + 1]?.y ?? p.y) - p.y), far = rr + s + 5;
        const dip = before < 0 && after > 0, climb = before + after;
        lx = x + (dip || (before > 0 && after < 0) ? 0 : climb > 0 ? -far * 0.8 : far * 0.8); ly = y + (dip ? far : -far * (climb === 0 ? 1 : 0.75));
      }
      out += `<g class="hot">${good ? line(x, cy, x, y, 4, GOOD, 'stroke-dasharray="2 8"') + line(cx, y, x, y, 4, GOOD, 'stroke-dasharray="2 8"') : ""}
        ${line(x - s, y - s, x + s, y + s, 10, INK) + line(x + s, y - s, x - s, y + s, 10, INK) + line(x - s, y - s, x + s, y + s, 5, color) + line(x + s, y - s, x - s, y + s, 5, color)}
        <circle cx="${lx}" cy="${ly}" r="${rr}" fill="${good ? "#8CEBB4" : bad ? "#FF9AA8" : "#fff"}" ${ink(3)}/>${text(lx, ly + 1, p.label, rr * 1.22)}</g>`;
    });
    return out;
  }

  /** Cadre commun aux bâtons et à la courbe : graduations verticales, unité, quadrillage. */
  #axes(z: Zone, lo: number, hi: number, step: number, unit: string) {
    const fs = clamp(Math.min(z.w, z.h) * 0.045, 12, 26), left = z.x + 24 + fs * 2.4, right = z.x + z.w - 30, top = z.y + 22 + fs * 1.6, bottom = z.y + z.h - 26 - fs * 1.7;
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
    if (this.solved && this.#d.solution.kind === "number") out += line(a.left, a.Y(this.#d.solution.value), a.right, a.Y(this.#d.solution.value), 6, GOOD, 'stroke-dasharray="2 11"');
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

/** Courbe sans vague en trop entre deux points : une seule image par abscisse, et les bosses tombent sur les points. */
function smooth(p: Pt[]): string {
  const slope = p.slice(1).map((q, i) => (q.y - p[i]!.y) / (q.x - p[i]!.x));
  const m = p.map((_, i) => { const a = slope[i - 1], b = slope[i]; return a === undefined ? b! : b === undefined ? a : a * b <= 0 ? 0 : 2 * a * b / (a + b); });
  return p.map((q, i) => { if (!i) return `M${q.x} ${q.y}`; const o = p[i - 1]!, k = (q.x - o.x) / 3; return `C${o.x + k} ${o.y + m[i - 1]! * k} ${q.x - k} ${q.y - m[i]! * k} ${q.x} ${q.y}`; }).join("");
}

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

// Figures des questions, tracées par la bibliothèque JSXGraph (points, droites,
// secteurs, courbes…). On y répond directement : un doigt posé n'importe où
// choisit la graduation, la part ou le côté le plus proche — aucune visée
// précise n'est demandée. Tout est aussi faisable aux flèches du clavier et
// avec les boutons fléchés sous le dessin.

import JXG from "jsxgraph";
import { pickable } from "../schemas/figure.ts";
import type { Figure, FigureOf } from "../schemas/figure.ts";
import { esc, isWide } from "./dom.ts";
import { mathText } from "./mathview.ts";

const INK = "#1f2347", SOFT = "#6d76b5", GRID = "#c3d0e4", GRID2 = "#93a6c9", MINE = "#d7442f", GOOD = "#23806f", BAD = "#c23a26", PAPER = "#fffdf6";
const COLORS = { red: "#d7442f", teal: "#2f9c8f", violet: "#7c5cbf" } as const;
const FILL = "#f4c95d";

export type FigureOptions = {
  /** l'élève peut répondre sur le dessin */
  live?: boolean;
  /** un clavier s'affiche sous le dessin : il doit rester de la place */
  keypad?: boolean;
  /** la calculatrice peut s'ouvrir à côté : la réponse doit rester visible sous le dessin */
  beside?: boolean;
  /** hauteur à ne pas dépasser, quand le dessin partage sa colonne */
  max?: number;
  /** dessin ouvert en grand, par-dessus la question */
  big?: boolean;
  onChange?: (value: string) => void;
  /** correction : sa réponse et la bonne */
  mine?: string | undefined;
  right?: string | undefined;
};
export type FigureView = {
  /** déplacement aux flèches (dx, dy valent -1, 0 ou 1) */
  nudge: (dx: number, dy: number) => void;
  /** les flèches utiles : horizontales, verticales */
  arrows: { x: boolean; y: boolean };
  /** le dessin se lit avec des pointillés qui suivent le doigt ou la souris */
  guided: boolean;
  destroy: () => void;
};

type Board = ReturnType<typeof JXG.JSXGraph.initBoard>;
type Attr = Record<string, unknown>;
/** Une figure : comment la voir, où tombe un doigt, et comment montrer une réponse. */
type Painter = {
  /** cadre visible [gauche, haut, droite, bas] ; `ratio` : hauteur / largeur du dessin */
  box: [number, number, number, number]; ratio: number; square: boolean;
  /** tracé fixe */
  draw: (b: Board) => void;
  /** réponse la plus proche du point touché ; `first` : début du geste */
  locate?: (x: number, y: number, first: boolean, now: string | undefined) => string | undefined;
  nudge?: (now: string | undefined, dx: number, dy: number) => string;
  arrows?: { x: boolean; y: boolean };
  /** ce qu'on voit avant d'avoir touché le dessin (rien n'est encore choisi) */
  start?: string;
  /** montre une réponse dans une couleur ; renvoie de quoi l'effacer */
  show?: (b: Board, value: string, color: string) => void;
  /** pointillés à montrer quand le doigt ou la souris est là : le point visé, et où il se lit sur les axes */
  guide?: (x: number, y: number) => { at: Pt; to: Pt[] } | null;
};
type Pt = [number, number];

let count = 0;
/** les traits et les nombres grossissent avec le dessin */
let scale = 1;
const FIXED: Attr = { fixed: true, highlight: false, layer: 5 };
const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
const snap = (x: number, from: number, to: number, step: number): number => Math.round((from + Math.round((clamp(x, from, to) - from) / step) * step) * 1e6) / 1e6;
const fr = (x: number): string => String(Math.round(x * 1e6) / 1e6).replace(".", ",").replace("-", "−");
const str = (x: number): string => String(Math.round(x * 1e6) / 1e6);

const line = (b: Board, a: [number, number], c: [number, number], attr: Attr = {}): void => { b.create("segment", [a, c], { ...FIXED, strokeColor: INK, ...attr, strokeWidth: Number(attr.strokeWidth ?? 2) * (scale + 1) / 2 } as never); };
const dot = (b: Board, x: number, y: number, attr: Attr = {}): void => { b.create("point", [x, y], { ...FIXED, name: "", withLabel: false, face: "o", strokeColor: PAPER, strokeWidth: 1.5, fillColor: INK, layer: 9, ...attr, size: Number(attr.size ?? 4) * scale } as never); };
const write = (b: Board, x: number, y: number, html: string, attr: Attr = {}): void => { b.create("text", [x, y, html], { ...FIXED, anchorX: "middle", anchorY: "middle", strokeColor: INK, cssClass: "fig-t", highlightCssClass: "fig-t", layer: 9, ...attr, fontSize: Math.round(Number(attr.fontSize ?? 15) * scale) } as never); };

// ───────────── Droite graduée ─────────────

function axis(f: FigureOf<"axis">): Painter {
  const n = Math.round((f.to - f.from) / f.step), pad = (f.to - f.from) * 0.07;
  const marked = new Set(f.labels.map((l) => Math.round((l.at - f.from) / f.step)));
  return {
    box: [f.from - pad, 1.5, f.to + pad, -1.5], ratio: 0.3, square: false,
    draw: (b) => {
      b.create("arrow", [[f.from - pad * 0.8, 0], [f.to + pad * 0.9, 0]], { ...FIXED, strokeColor: INK, strokeWidth: 2.5 } as never);
      for (let i = 0; i <= n; i++) { const x = f.from + i * f.step, h = marked.has(i) ? 0.28 : 0.16; line(b, [x, -h], [x, h], { strokeWidth: marked.has(i) ? 2.5 : 1.5 }); }
      for (const l of f.labels) write(b, l.at, -0.78, mathText(l.text));
      for (const p of f.points ?? []) { dot(b, p.at, 0, { fillColor: COLORS.violet, size: 5 }); write(b, p.at, 0.72, `<b>${esc(p.name)}</b>`, { strokeColor: COLORS.violet }); }
    },
    locate: (x) => str(snap(x, f.from, f.to, f.step)),
    nudge: (now, dx, dy) => str(snap((now === undefined ? snap((f.from + f.to) / 2, f.from, f.to, f.step) : Number(now)) + (dx || dy) * f.step, f.from, f.to, f.step)),
    arrows: { x: true, y: false },
    show: (b, v, color) => { const x = Number(v); line(b, [x, 0], [x, 1.05], { strokeColor: color, strokeWidth: 3 }); dot(b, x, 0, { fillColor: color, size: 7 }); dot(b, x, 1.05, { fillColor: color, size: 9 }); },
  };
}

// ───────────── Repère ─────────────

function plane(f: FigureOf<"plane">, width: number): Painter {
  const [x0, x1] = f.x, [y0, y1] = f.y, sx = f.xstep ?? 1, sy = f.ystep ?? 1;
  const square = sx === sy && !f.xlabel && !f.ylabel;
  const px = (x1 - x0) * 0.06 + sx * 0.35, py = (y1 - y0) * 0.06 + sy * 0.35;
  const left = px + (x0 === 0 ? (x1 - x0) * 0.07 : 0), low = py + (y0 === 0 ? (y1 - y0) * 0.07 : 0), top = py + (f.ylabel ? (y1 - y0) * 0.09 : 0), bottom = low + (f.xlabel ? (y1 - y0) * 0.08 : 0);
  const w = x1 - x0 + left + px, h = y1 - y0 + top + bottom;
  const xs = f.curve?.through.map((p) => p[0]) ?? [], ys = f.curve?.through.map((p) => p[1]) ?? [];
  const nums = JXG.Math.Numerics as unknown as { splineDef: (x: number[], y: number[]) => number[]; splineEval: (t: number, x: number[], y: number[], F: number[]) => number };
  const F = f.curve?.smooth ? nums.splineDef(xs, ys) : [];
  const at = (x: number): number => {
    if (F.length) return nums.splineEval(clamp(x, xs[0]!, xs[xs.length - 1]!), xs, ys, F);
    const i = clamp(xs.findIndex((v) => v >= x), 1, xs.length - 1);
    return ys[i - 1]! + ((ys[i]! - ys[i - 1]!) * (x - xs[i - 1]!)) / (xs[i]! - xs[i - 1]!);
  };
  // beaucoup de graduations : on n'en écrit qu'une sur deux, sur cinq…
  const every = (n: number, max: number): number => [1, 2, 5, 10, 20].find((k) => n / k <= max) ?? 20;
  const most = width < 240 ? 6 : width < 560 ? 13 : 21, ex = every((x1 - x0) / sx, most), ey = every((y1 - y0) / sy, Math.min(most, 16));
  const cx = clamp(0, x0, x1), cy = clamp(0, y0, y1);
  const near = (x: number, y: number) => [...(f.points ?? [])].sort((a, b) => Math.hypot((a.x - x) / w, (a.y - y) / h) - Math.hypot((b.x - x) / w, (b.y - y) / h))[0]?.name;
  const lo = xs[0] ?? x0, hi = xs[xs.length - 1] ?? x1;
  return {
    box: [x0 - left, y1 + top, x1 + px, y0 - bottom], ratio: square ? h / w : 0.66, square,
    draw: (b) => {
      for (let i = 0; i <= Math.round((x1 - x0) / sx); i++) line(b, [x0 + i * sx, y0], [x0 + i * sx, y1], rule(Math.round((x0 + i * sx) / sx) % ex === 0));
      for (let i = 0; i <= Math.round((y1 - y0) / sy); i++) line(b, [x0, y0 + i * sy], [x1, y0 + i * sy], rule(Math.round((y0 + i * sy) / sy) % ey === 0));
      // un ou deux points à lire : ils sont déjà reliés aux axes
      if (!f.ask && (f.points?.length ?? 0) <= 2) for (const p of f.points ?? []) for (const a of [[p.x, cy], [cx, p.y]] as Pt[]) line(b, a, [p.x, p.y], { strokeColor: COLORS.violet, strokeWidth: 1.5, dash: 2, layer: 4 });
      b.create("arrow", [[x0, cy], [x1 + px * 0.75, cy]], { ...FIXED, strokeColor: INK, strokeWidth: 2, layer: 4 } as never);
      b.create("arrow", [[cx, y0], [cx, y1 + py * 0.75]], { ...FIXED, strokeColor: INK, strokeWidth: 2, layer: 4 } as never);
      for (let i = 0; i <= Math.round((x1 - x0) / sx); i++) { const x = x0 + i * sx; if (Math.round(x / sx) % ex === 0 && Math.abs(x - cx) > 1e-9) write(b, x, cy - h * 0.045, fr(x), { fontSize: 13 }); }
      for (let i = 0; i <= Math.round((y1 - y0) / sy); i++) { const y = y0 + i * sy; if (Math.round(y / sy) % ey === 0 && Math.abs(y - cy) > 1e-9) write(b, cx - w * 0.018, y, fr(y), { fontSize: 13, anchorX: "right" }); }
      write(b, cx - w * 0.012, cy - h * 0.045, "0", { fontSize: 13, anchorX: "right" });
      if (f.xlabel) write(b, x1 + px * 0.7, y0 - bottom + h * 0.035, esc(f.xlabel), { fontSize: 13, anchorX: "right" });
      if (f.ylabel) write(b, cx + w * 0.02, y1 + top - h * 0.03, esc(f.ylabel), { fontSize: 13, anchorX: "left" });
      for (const [a, c] of f.segments ?? []) line(b, a, c, { strokeColor: COLORS.violet, strokeWidth: 2.5 });
      if (f.curve) {
        if (F.length) b.create("functiongraph", [at, lo, hi], { ...FIXED, strokeColor: COLORS.violet, strokeWidth: 3 } as never);
        else b.create("curve", [xs, ys], { ...FIXED, strokeColor: COLORS.violet, strokeWidth: 3 } as never);
        if (f.curve.name) write(b, hi - (hi - lo) * 0.03, clamp(at(hi) + h * 0.06, y0, y1), `<i>${esc(f.curve.name)}</i>`, { strokeColor: COLORS.violet });
      }
      for (const p of f.points ?? []) { dot(b, p.x, p.y, { face: "x", strokeColor: COLORS.violet, strokeWidth: 3, size: 5 }); write(b, p.x + w * 0.04, p.y + h * 0.05, `<b>${esc(p.name)}</b>`, { strokeColor: COLORS.violet }); }
    },
    locate: (x, y) => (f.ask === "glide" ? str(snap(x, lo, hi, sx)) : f.ask === "pick" ? near(x, y) : `${str(snap(x, x0, x1, sx))} ; ${str(snap(y, y0, y1, sy))}`),
    nudge: (now, dx, dy) => {
      if (f.ask === "pick") return cycle(pickable(f), now, dx || dy);
      if (f.ask === "glide") return str(snap((now === undefined ? snap((lo + hi) / 2, lo, hi, sx) : Number(now)) + (dx || dy) * sx, lo, hi, sx));
      const [x, y] = now === undefined ? [cx, cy] : (now.split(";").map(Number) as [number, number]);
      return `${str(snap(x + dx * sx, x0, x1, sx))} ; ${str(snap(y + dy * sy, y0, y1, sy))}`;
    },
    arrows: { x: true, y: f.ask === "point" },
    show: (b, v, color) => {
      const p = f.points?.find((q) => q.name === v);
      const [x, y] = f.ask === "pick" ? [p?.x ?? 0, p?.y ?? 0] : f.ask === "glide" ? [Number(v), at(Number(v))] : (v.split(";").map(Number) as [number, number]);
      if (f.ask !== "pick") { line(b, [x, cy], [x, y], { strokeColor: color, strokeWidth: 1.5, dash: 2 }); line(b, [cx, y], [x, y], { strokeColor: color, strokeWidth: 1.5, dash: 2 }); }
      dot(b, x, y, { fillColor: color, size: 8 });
    },
    guide: (x, y) => {
      const near = (v: number, from: number, step: number, pull: number): number => { const g = from + Math.round((v - from) / step) * step; return Math.abs(v - g) <= pull * step ? g : v; };
      const p = [...(f.points ?? [])].sort((a, c) => Math.hypot((a.x - x) / w, (a.y - y) / h) - Math.hypot((c.x - x) / w, (c.y - y) / h))[0];
      const at2 = (u: number, v: number) => ({ at: [u, v] as Pt, to: [[u, cy], [cx, v]] as Pt[] });
      if (p && (!f.curve || Math.hypot((p.x - x) / w, (p.y - y) / h) < 0.12) && f.ask !== "point") return at2(p.x, p.y);
      if (f.curve) { const u = clamp(near(x, x0, sx, f.ask === "glide" ? 1 : 0.3), lo, hi); return at2(u, at(u)); }
      return at2(clamp(near(x, x0, sx, 1), x0, x1), clamp(near(y, y0, sy, 1), y0, y1));
    },
  };
}
/** Un trait du quadrillage : plus marqué quand son nombre est écrit. */
const rule = (strong: boolean): Attr => ({ strokeColor: strong ? GRID2 : GRID, strokeWidth: 1, dash: strong ? 0 : 1, layer: 1 });

// ───────────── Angle et rapporteur ─────────────

const rad = (deg: number): number => (deg * Math.PI) / 180;
const polar = (r: number, deg: number): [number, number] => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))];

function angle(f: FigureOf<"angle">): Painter {
  const turn = f.turn ?? 0, up = f.protractor || f.ask === "turn", [n1, o, n2] = f.names;
  /** direction d'une mesure comptée depuis le premier côté (qui part à droite, ou à gauche si `mirror`) */
  const dir = (a: number): number => turn + (f.mirror ? 180 - a : a);
  const side = (b: Board, deg: number, name: string, color: string) => {
    line(b, [0, 0], polar(1.09, deg), { strokeColor: color, strokeWidth: 3 });
    const [x, y] = polar(1.18, deg);
    write(b, x, y, `<b>${esc(name)}</b>`, { strokeColor: color });
  };
  const low = up && turn === 0 ? -0.2 : -0.5;
  return {
    box: [-1.27, 1.28, 1.27, low], ratio: (1.28 - low) / 2.54, square: true,
    draw: (b) => {
      if (f.protractor) {
        b.create("sector", [[0, 0], polar(1, turn), polar(1, turn + 180)], { ...FIXED, fillColor: "#8fb8de", fillOpacity: 0.22, strokeColor: SOFT, strokeWidth: 1.5, layer: 1, center: { visible: false }, radiusPoint: { visible: false }, anglePoint: { visible: false }, arc: { visible: false } } as never);
        for (let a = 0; a <= 180; a += 5) line(b, polar(a % 10 ? 0.96 : 0.92, turn + a), polar(1, turn + a), { strokeColor: SOFT, strokeWidth: a % 10 ? 1 : 1.6, layer: 2 });
        // comme sur un vrai rapporteur, deux graduations : une depuis la gauche (dehors), une depuis la droite (dedans)
        b.create("arc", [[0, 0], polar(0.775, turn), polar(0.775, turn + 180)], { ...FIXED, strokeColor: SOFT, strokeWidth: 0.8, layer: 2, center: { visible: false }, radiusPoint: { visible: false }, anglePoint: { visible: false } } as never);
        for (let a = 0; a <= 180; a += 10) {
          const at = clamp(a, 3.5, 176.5), size = a === 90 ? 12 : 10;
          const [x, y] = polar(0.85, turn + at), [u, v] = polar(0.69, turn + at);
          write(b, x, y, String(180 - a), { fontSize: size, layer: 2 });
          write(b, u, v, String(a), { fontSize: size - 1, strokeColor: COLORS.violet, layer: 2 });
        }
      }
      side(b, dir(0), n1, INK);
      if (f.ask !== "turn") side(b, dir(f.size), n2, INK);
      dot(b, 0, 0);
      write(b, ...(polar(0.13, up ? turn - 90 : dir(f.size / 2) + 180) as [number, number]), `<b>${esc(o)}</b>`);
    },
    locate: (x, y) => {
      let a = (Math.atan2(y, x) * 180) / Math.PI - turn;
      while (a < -90) a += 360;
      a = clamp(a, 0, 180);
      return str(snap(f.mirror ? 180 - a : a, 0, 180, 5));
    },
    nudge: (now, dx, dy) => str(snap((now === undefined ? f.size : Number(now)) + (dy || (f.mirror ? dx : -dx)) * 5, 0, 180, 5)),
    arrows: { x: true, y: false },
    show: (b, v, color) => {
      const a = Number(v), ends = [polar(0.3, dir(0)), polar(0.3, dir(a))];
      if (f.mirror) ends.reverse();
      if (a > 0) b.create("sector", [[0, 0], ...ends] as never, { ...FIXED, fillColor: color, fillOpacity: 0.25, strokeColor: color, strokeWidth: 1.5, center: { visible: false }, radiusPoint: { visible: false }, anglePoint: { visible: false } } as never);
      side(b, dir(a), n2, color);
      dot(b, ...polar(1, dir(a)), { fillColor: color, size: 8 });
    },
    ...(f.ask === "turn" ? { start: String(f.size) } : {}),
  };
}

// ───────────── Figure géométrique ─────────────

function shape(f: FigureOf<"shape">): Painter {
  const at = new Map(f.points.map((p) => [p.name, p])), P = (n: string): [number, number] => { const p = at.get(n)!; return [p.x, p.y]; };
  const xs = f.points.map((p) => p.x), ys = f.points.map((p) => p.y), span = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * 1.4);
  const pad = span * (f.sides.some((s) => s.text) ? 0.19 : 0.14), gx = xs.reduce((a, b) => a + b, 0) / xs.length, gy = ys.reduce((a, b) => a + b, 0) / ys.length;
  const box: Painter["box"] = [Math.min(...xs) - pad, Math.max(...ys) + pad, Math.max(...xs) + pad, Math.min(...ys) - pad];
  const toSide = (x: number, y: number, [a, c]: [string, string]): number => {
    const [ax, ay] = P(a), [cx, cy] = P(c), t = clamp(((x - ax) * (cx - ax) + (y - ay) * (cy - ay)) / ((cx - ax) ** 2 + (cy - ay) ** 2), 0, 1);
    return Math.hypot(x - ax - t * (cx - ax), y - ay - t * (cy - ay));
  };
  type Corner = NonNullable<typeof f.angles>[number];
  /** direction de la bissectrice d'un angle */
  const mid = ({ at: [a, o, c] }: Corner): [number, number] => {
    const [ox, oy] = P(o), u = P(a), v = P(c), lu = Math.hypot(u[0] - ox, u[1] - oy), lv = Math.hypot(v[0] - ox, v[1] - oy);
    const d: [number, number] = [(u[0] - ox) / lu + (v[0] - ox) / lv, (u[1] - oy) / lu + (v[1] - oy) / lv], l = Math.hypot(...d) || 1;
    return [d[0] / l, d[1] / l];
  };
  // arcs et mesures restent près de leur sommet quand un côté est court : deux mesures voisines ne se touchent pas
  const reach = Math.min(...(f.angles ?? []).flatMap(({ at: [a, o, c] }) => [a, c].map((q) => Math.hypot(P(q)[0] - P(o)[0], P(q)[1] - P(o)[1]))), Infinity);
  const R = Math.min(span * 0.1, reach * 0.24);
  const narrow = ({ at: [a, o, c] }: Corner): boolean => { const [ox, oy] = P(o), u = P(a), v = P(c); return Math.abs(Math.atan2((u[0] - ox) * (v[1] - oy) - (u[1] - oy) * (v[0] - ox), (u[0] - ox) * (v[0] - ox) + (u[1] - oy) * (v[1] - oy))) < 0.7; };
  const best = <T,>(l: T[], dist: (t: T) => number): T | undefined => [...l].sort((a, b) => dist(a) - dist(b))[0];
  const corner = (b: Board, g: Corner, color: string, strong: boolean) => {
    const ends = g.at.map((q) => b.create("point", P(q), { visible: false, fixed: true, name: "" } as never));
    b.create("nonreflexangle", ends as never, { ...FIXED, name: "", withLabel: false, radius: g.square ? R * 0.6 : R, orthoType: "square", type: "sector", fillColor: color, fillOpacity: strong ? 0.55 : g.square ? 0 : 0.22, strokeColor: color, strokeWidth: 2, layer: 3 } as never);
    const text = g.text ?? (f.among === "angles" ? g.name : undefined);
    if (text) { const [ox, oy] = P(g.at[1]), [dx, dy] = mid(g), far = R * (g.text ? (narrow(g) ? 2.4 : 1.95) : 1.75); write(b, ox + dx * far, oy + dy * far, mathText(text), { fontSize: 14 }); }
  };
  return {
    box, ratio: (box[1] - box[3]) / (box[2] - box[0]), square: true,
    draw: (b) => {
      for (const l of f.fill ?? []) b.create("polygon", l.map(P) as never, { ...FIXED, fillColor: "#8fb8de", fillOpacity: 0.2, borders: { visible: false }, vertices: { visible: false }, layer: 1 } as never);
      for (const g of f.angles ?? []) corner(b, g, COLORS[g.color ?? "teal"], false);
      for (const s of f.sides) {
        const [a, c] = s.between.map(P) as [[number, number], [number, number]];
        line(b, a, c, { strokeColor: s.color ? COLORS[s.color] : INK, strokeWidth: 3, dash: s.dash ? 2 : 0 });
        if (s.text) {
          // la longueur s'écrit du côté extérieur de la figure
          const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, l = Math.hypot(c[0] - a[0], c[1] - a[1]);
          let nx = -(c[1] - a[1]) / l, ny = (c[0] - a[0]) / l;
          if (nx * (mx - gx) + ny * (my - gy) < 0) { nx = -nx; ny = -ny; }
          write(b, mx + nx * span * 0.045, my + ny * span * 0.07, mathText(s.text), { fontSize: 14, anchorX: nx > 0.35 ? "left" : nx < -0.35 ? "right" : "middle" });
        }
      }
      for (const p of f.points) if (p.label !== false) {
        const l = Math.hypot(p.x - gx, p.y - gy) || 1;
        dot(b, p.x, p.y, { size: 2, strokeWidth: 0 });
        const [ux, uy] = p.below ? [0, -1] : [(p.x - gx) / l, (p.y - gy) / l];
        write(b, p.x + ux * span * 0.07, p.y + uy * span * 0.07, `<b>${esc(p.name)}</b>`);
      }
    },
    locate: (x, y) => {
      if (f.among === "points") return best(f.points.filter((p) => p.label !== false), (p) => Math.hypot(p.x - x, p.y - y))?.name;
      if (f.among === "angles") return best((f.angles ?? []).filter((g) => g.name), (g) => { const [ox, oy] = P(g.at[1]), [dx, dy] = mid(g); return Math.hypot(ox + dx * R - x, oy + dy * R - y); })?.name;
      return best(f.sides.filter((s) => s.name), (s) => toSide(x, y, s.between))?.name;
    },
    nudge: (now, dx, dy) => cycle(pickable(f), now, dx || dy),
    arrows: { x: true, y: false },
    show: (b, v, color) => {
      if (f.among === "points") { const [x, y] = P(v); dot(b, x, y, { fillColor: color, size: 9 }); return; }
      if (f.among === "angles") { const g = f.angles?.find((a) => a.name === v); if (g) corner(b, g, color, true); return; }
      const s = f.sides.find((x) => x.name === v);
      if (s) line(b, P(s.between[0]), P(s.between[1]), { strokeColor: color, strokeWidth: 8, layer: 8 });
    },
  };
}

// ───────────── Diagramme en barres ─────────────

function bars(f: FigureOf<"bars">): Painter {
  const n = f.values.length, every = [1, 2, 5, 10].find((k) => f.max / f.step / k <= 8) ?? 10;
  const bar = (b: Board, i: number, v: number, color: string, opacity: number) => {
    b.create("polygon", [[i + 0.18, 0], [i + 0.18, v], [i + 0.82, v], [i + 0.82, 0]] as never, { ...FIXED, fillColor: color, fillOpacity: opacity, borders: { ...FIXED, strokeColor: color, strokeWidth: 2 }, vertices: { visible: false }, layer: 3 } as never);
  };
  return {
    box: [-0.75, f.max * 1.13, n + 0.2, -f.max * 0.15], ratio: 0.62, square: false,
    draw: (b) => {
      for (let i = 0; i <= Math.round(f.max / f.step); i++) {
        line(b, [0, i * f.step], [n, i * f.step], rule(i % every === 0));
        if (i % every === 0) write(b, -0.08, i * f.step, fr(i * f.step), { fontSize: 13, anchorX: "right" });
      }
      f.values.forEach((v, i) => { if (!(f.ask === "raise" && i === f.bar)) bar(b, i, v, SOFT, 0.75); });
      line(b, [0, 0], [n, 0]); line(b, [0, 0], [0, f.max * 1.03]);
      f.labels.forEach((l, i) => write(b, i + 0.5, -f.max * 0.075, f.ask === "raise" && i === f.bar ? `<b>${esc(l)} ?</b>` : esc(l), { fontSize: n > 5 ? 11 : 13, strokeColor: f.ask === "raise" && i === f.bar ? MINE : INK }));
      if (f.ylabel) write(b, 0.05, f.max * 1.09, esc(f.ylabel), { fontSize: 13, anchorX: "left" });
    },
    locate: (x, y) => (f.ask === "raise" ? str(snap(y, 0, f.max, f.step)) : f.labels[clamp(Math.floor(x), 0, n - 1)]),
    nudge: (now, dx, dy) => (f.ask === "raise" ? str(snap(Number(now ?? 0) + (dy || dx) * f.step, 0, f.max, f.step)) : cycle(f.labels, now, dx || dy)),
    arrows: f.ask === "raise" ? { x: false, y: true } : { x: true, y: false },
    show: (b, v, color) => {
      const i = f.ask === "raise" ? f.bar! : f.labels.indexOf(v), top = f.ask === "raise" ? Number(v) : (f.values[i] ?? 0);
      bar(b, i, top, color, f.ask === "raise" ? 1 : 0.8);
      if (f.ask === "raise") dot(b, i + 0.5, top, { fillColor: color, size: 8 });
    },
    guide: (x, y) => {
      const i = clamp(Math.floor(x), 0, n - 1), v = f.ask === "raise" && i === f.bar ? snap(y, 0, f.max, f.step) : f.values[i]!;
      return { at: [i + 0.5, v], to: [[0, v]] };
    },
    ...(f.ask === "raise" ? { start: "0" } : {}),
  };
}

// ───────────── Parts à colorier ─────────────

function parts(f: FigureOf<"parts">): Painter {
  const n = f.count, rows = f.rows ?? 1, cols = n / rows, disk = f.shape === "disk";
  const fillPart = (b: Board, i: number, color: string, opacity: number) => {
    if (disk) {
      const a = 90 - (i * 360) / n, c = 90 - ((i + 1) * 360) / n;
      b.create("sector", [[0, 0], polar(1, c), polar(1, a)], { ...FIXED, fillColor: color, fillOpacity: opacity, strokeColor: INK, strokeWidth: 2, layer: 3, center: { visible: false }, radiusPoint: { visible: false }, anglePoint: { visible: false } } as never);
    } else {
      const x = i % cols, y = rows - 1 - Math.floor(i / cols);
      b.create("polygon", [[x, y], [x, y + 1], [x + 1, y + 1], [x + 1, y]] as never, { ...FIXED, fillColor: color, fillOpacity: opacity, borders: { ...FIXED, strokeColor: INK, strokeWidth: 2 }, vertices: { visible: false }, layer: 3 } as never);
    }
  };
  const index = (x: number, y: number): number | null => {
    if (disk) return Math.hypot(x, y) > 1.25 ? null : Math.floor((((90 - (Math.atan2(y, x) * 180) / Math.PI + 360) % 360) * n) / 360) % n;
    const c = Math.floor(x), l = rows - 1 - Math.floor(y);
    return c < 0 || c >= cols || l < 0 || l >= rows ? null : l * cols + c;
  };
  return {
    box: disk ? [-1.9, 1.06, 1.9, -1.06] : [-0.15, rows + 0.1, cols + 0.15, -0.1], ratio: disk ? 0.56 : clamp((rows / cols) * 1.1, 0.16, 0.6), square: disk,
    draw: (b) => { for (let i = 0; i < n; i++) fillPart(b, i, i < f.colored ? FILL : PAPER, 1); },
    // toucher une part colorie jusqu'à elle ; retoucher la dernière l'efface
    locate: (x, y, first, now) => {
      const i = index(x, y);
      if (i === null) return now;
      return String(first && now === String(i + 1) ? i : i + 1);
    },
    nudge: (now, dx, dy) => String(clamp(Number(now ?? 0) + (dx || dy), 0, n)),
    arrows: { x: true, y: false },
    show: (b, v, color) => { for (let i = 0; i < Number(v); i++) fillPart(b, i, color, 0.8); },
  };
}

const cycle = (list: string[], now: string | undefined, d: number): string => list[(Math.max(now === undefined ? (d > 0 ? -1 : 0) : list.indexOf(now), d > 0 ? -1 : 0) + d + list.length) % list.length]!;

/** `width` : dessin étroit, on écrit moins de nombres ; large, on en écrit plus */
const painter = (f: Figure, width = 400): Painter => {
  switch (f.kind) {
    case "axis": return axis(f);
    case "plane": return plane(f, width);
    case "angle": return angle(f);
    case "shape": return shape(f);
    case "bars": return bars(f);
    case "parts": return parts(f);
  }
};

/** Dessine une figure dans `host` (dont la largeur est déjà connue) et, si `live`, écoute les doigts. */
export function drawFigure(host: HTMLElement, f: Figure, opts: FigureOptions = {}): FigureView {
  let p = painter(f);
  const id = `figure-${++count}`;
  const el = document.createElement("div");
  el.id = id;
  el.className = `fig fig-${f.kind}${opts.live ? " live" : ""}`;
  host.append(el);
  const room = host.clientWidth || 320, tall = window.innerHeight, low = tall < 500, wide = isWide();
  // téléphone couché : le dessin prend ce qui reste sous l'énoncé, loupe comprise
  const sheet = host.closest(".sheet"), under = clamp(tall * 0.97 - (opts.beside ? 72 : 48) - (sheet ? host.getBoundingClientRect().top - sheet.getBoundingClientRect().top + sheet.scrollTop : 130), 130, 240);
  // sur grand écran, le dessin a sa colonne à lui : il prend presque toute la hauteur de la fenêtre
  const most = Math.min(opts.max ?? Infinity, opts.big ? tall - 110 : wide ? clamp(tall * 0.92 - 200, 240, 640) : Math.min(420, low && opts.live ? tall - 146 : tall * (opts.live ? 0.46 : low ? (opts.keypad ? under / tall : 0.5) : opts.keypad ? 0.31 : 0.4)));
  const width = Math.min(room, wide || opts.big ? 860 : 520, p.ratio * room > most ? Math.max(200, p.square ? most / p.ratio + 64 : (most / p.ratio) * 1.5) : room); // un graphique s'étale ; une figure garde un peu de marge pour ses mesures
  p = painter(f, width);
  const zoom = clamp(Math.max(width, Math.min(width * p.ratio, most)) / 430, 1, 1.5);
  scale = zoom;
  el.style.width = `${Math.round(width)}px`;
  const tallest = opts.big && !p.square && p.ratio > 0.5 ? Math.max(p.ratio, 1.1) : p.ratio;
  el.style.height = `${Math.round(Math.max(84, Math.min(width * tallest, most)))}px`;

  const b = JXG.JSXGraph.initBoard(id, {
    boundingbox: p.box, keepaspectratio: p.square, axis: false, grid: false, showCopyright: false, showNavigation: false, showInfobox: false,
    pan: { enabled: false }, zoom: { enabled: false, wheel: false, pinch: false } , keyboard: { enabled: false }, registerEvents: false, title: "", description: "",
  } as never);
  let now: string | undefined = opts.mine;
  let marks: unknown[] = [];
  const mark = (value: string, color: string) => {
    scale = zoom;
    const before = new Set(b.objectsList);
    p.show?.(b, value, color);
    marks.push(...b.objectsList.filter((o) => !before.has(o)));
  };
  b.suspendUpdate();
  p.draw(b);
  if (opts.mine !== undefined && opts.mine !== opts.right) mark(opts.mine, BAD);
  if (opts.right !== undefined) mark(opts.right, GOOD);
  if (opts.live && now === undefined && p.start !== undefined) mark(p.start, MINE);
  b.unsuspendUpdate();

  const set = (value: string | undefined) => {
    if (value === undefined || value === now) return;
    now = value;
    b.suspendUpdate();
    b.removeObject(marks as never);
    marks = [];
    mark(value, MINE);
    b.unsuspendUpdate();
    opts.onChange?.(value);
  };
  let held = false;
  const touch = (ev: PointerEvent, first: boolean) => {
    const r = el.getBoundingClientRect(), c = new JXG.Coords(JXG.COORDS_BY_SCREEN, [ev.clientX - r.left, ev.clientY - r.top], b as never).usrCoords as number[];
    set(p.locate?.(c[1]!, c[2]!, first, now));
  };
  if (opts.live) {
    el.addEventListener("pointerdown", (ev) => { held = true; el.setPointerCapture(ev.pointerId); ev.preventDefault(); touch(ev, true); });
    el.addEventListener("pointermove", (ev) => { if (held) touch(ev, false); });
    for (const t of ["pointerup", "pointercancel"] as const) el.addEventListener(t, () => { held = false; });
  }
  // les pointillés de lecture : un calque posé sur le dessin, qui suit le doigt ou la souris
  if (p.guide) {
    const over = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    over.setAttribute("class", "fig-guide");
    el.append(over);
    const px = (q: Pt): Pt => { const c = new JXG.Coords(JXG.COORDS_BY_USER, q as never, b as never).scrCoords as number[]; return [c[1]!, c[2]!]; };
    const follow = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect(), c = new JXG.Coords(JXG.COORDS_BY_SCREEN, [ev.clientX - r.left, ev.clientY - r.top], b as never).usrCoords as number[], g = p.guide!(c[1]!, c[2]!);
      if (!g) { over.innerHTML = ""; return; }
      const [x, y] = px(g.at);
      over.innerHTML = g.to.map(px).map(([u, v]) => `<path d="M${x} ${y}L${u} ${v}"/><circle cx="${u}" cy="${v}" r="${4 * zoom}"/>`).join("") + `<circle class="at" cx="${x}" cy="${y}" r="${5 * zoom}"/>`;
    };
    el.addEventListener("pointerdown", follow);
    el.addEventListener("pointermove", follow);
    el.addEventListener("pointerleave", (ev) => { if (ev.pointerType === "mouse") over.innerHTML = ""; });
  }
  return {
    guided: !!p.guide,
    nudge: (dx, dy) => { if (opts.live && p.nudge) set(p.nudge(now, dx, dy)); },
    arrows: p.arrows ?? { x: false, y: false },
    destroy: () => { JXG.JSXGraph.freeBoard(b); el.remove(); },
  };
}

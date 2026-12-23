// Une preuve en grand : tableau, ticket, note, courbe ou figure à l'échelle.
import type { Clue, InspectView, Item } from "../schemas/evidence.ts";
import { esc, h, svg } from "./dom.ts";
import { isPhone } from "./device.ts";
import { icon } from "./icons.ts";

type Graph = Extract<InspectView, { type: "graph" }>;
type Figure = Extract<InspectView, { type: "figure" }>;
const fr = (n: number) => String(Number(n.toFixed(6))).replace(".", ",").replace("-", "−");
const text = (x: number, y: number, s: string, cls = "", anchor = "middle") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" class="${cls}">${esc(s)}</text>`;

/** Repère gradué ; au survol, des pointillés rejoignent les axes pour aider à lire (sans donner la valeur) */
function graph(v: Graph): HTMLElement {
  const [W, H, L] = isPhone() ? [430, 400, 42] : [640, 420, 62], R = 18, T = 34, B = 56, { x_axis: a, y_axis: b } = v;
  const X = (x: number) => L + ((x - a.min) / (a.max - a.min)) * (W - L - R), Y = (y: number) => H - B - ((y - b.min) / (b.max - b.min)) * (H - T - B);
  const steps = (k: { min: number; max: number; step: number }, half = false) => { const out: number[] = [], s = half ? k.step / 2 : k.step; for (let i = 0; k.min + i * s <= k.max + 1e-9; i++) out.push(k.min + i * s); return out; };
  const colors = ["#a3312c", "#1f5f73", "#4d6b2f"], P = (d: string, cls: string) => `<path d="${d}" class="${cls}"/>`;
  const m = P(steps(a, true).map((x) => `M${X(x)} ${T}V${H - B}`).join("") + steps(b, true).map((y) => `M${L} ${Y(y)}H${W - R}`).join(""), "minor") + P(steps(a).map((x) => `M${X(x)} ${T}V${H - B}`).join("") + steps(b).map((y) => `M${L} ${Y(y)}H${W - R}`).join(""), "major")
    + P(`M${L} ${T - 8}V${H - B}H${W - R + 8}`, "axis") + steps(a).map((x) => text(X(x), H - B + 19, fr(x), "tick")).join("") + steps(b).map((y) => text(L - 9, Y(y) + 5, fr(y), "tick", "end")).join("")
    + text((L + W - R) / 2, H - 12, a.label, "axis-name") + text(12, 18, b.label, "axis-name", "start")
    + v.series.map((s, i) => `<polyline points="${s.points.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")}" class="curve" stroke="${colors[i % 3]}"/>`).join("") + `<g class="guide" visibility="hidden"><path/><circle r="5"/></g>`;
  const el = svg(`<svg viewBox="0 0 ${W} ${H}">${m}</svg>`, "graph"), root = el.firstElementChild as SVGSVGElement, guide = root.querySelector<SVGGElement>(".guide")!, pts = v.series[0]!.points;
  root.addEventListener("pointermove", (e) => {
    const r = root.getBoundingClientRect(), x = Math.min(pts.at(-1)![0], Math.max(pts[0]![0], a.min + ((((e.clientX - r.left) / r.width) * W - L) / (W - L - R)) * (a.max - a.min)));
    const i = Math.max(1, pts.findIndex((p) => p[0] >= x)), [x0, y0] = pts[i - 1]!, [x1, y1] = pts[i]!, y = y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    guide.setAttribute("visibility", "visible"); guide.querySelector("path")!.setAttribute("d", `M${L} ${Y(y)}H${X(x)}V${H - B}`); guide.querySelector("circle")!.setAttribute("cx", String(X(x))); guide.querySelector("circle")!.setAttribute("cy", String(Y(y)));
  });
  root.addEventListener("pointerleave", () => guide.setAttribute("visibility", "hidden"));
  return el;
}

function figure(v: Figure): HTMLElement {
  const all = Object.values(v.points).map((p) => p.at), min = [0, 1].map((i) => Math.min(...all.map((p) => p[i]!))), max = [0, 1].map((i) => Math.max(...all.map((p) => p[i]!)));
  const [w, h, mx] = isPhone() ? [270, 210, 105] : [430, 280, 125]; // téléphone : une figure plus petite, donc des mots plus grands
  const k = Math.min(w / (max[0]! - min[0]! || 1), h / (max[1]! - min[1]! || 1)), my = 52, narrow = (max[0]! - min[0]!) * k < w * 0.6, W = (max[0]! - min[0]!) * k + 2 * mx, H = (max[1]! - min[1]!) * k + 2 * my;
  const at = (n: string) => { const [x, y] = v.points[n]!.at; return { x: mx + (x - min[0]!) * k, y: H - my - (y - min[1]!) * k }; };
  // Un point sans trait est un simple signe posé sur le dessin
  const ends = (n: string) => v.segments.filter((g) => g.from === n || g.to === n), names = Object.keys(v.points).filter((n) => ends(n).length), marks = Object.keys(v.points).filter((n) => !ends(n).length);
  const mid = names.reduce((s, n) => { const p = at(n); return { x: s.x + p.x / names.length, y: s.y + p.y / names.length }; }, { x: 0, y: 0 });
  const out: string[] = [];
  const closed = names.length > 2 && names.every((n) => ends(n).length === 2);
  if (closed) out.push(`<polygon points="${names.map((n) => { const p = at(n); return `${p.x},${p.y}`; }).join(" ")}" class="inside"/>`);
  for (const g of v.angles) {
    const o = at(g.at), u = [g.from, g.to].map((n) => { const p = at(n), d = Math.hypot(p.x - o.x, p.y - o.y); return { x: (p.x - o.x) / d, y: (p.y - o.y) / d }; }) as [{ x: number; y: number }, { x: number; y: number }];
    if (!g.label) { const s = 15; out.push(`<path d="M${o.x + u[0].x * s} ${o.y + u[0].y * s}L${o.x + (u[0].x + u[1].x) * s} ${o.y + (u[0].y + u[1].y) * s}L${o.x + u[1].x * s} ${o.y + u[1].y * s}" class="angle"/>`); continue; }
    const r = g.degrees < 35 ? 62 : 34, sweep = u[0].x * u[1].y - u[0].y * u[1].x > 0 ? 1 : 0, b = { x: u[0].x + u[1].x, y: u[0].y + u[1].y }, l = Math.hypot(b.x, b.y), far = r + (g.degrees < 35 ? 26 : 22 + (g.label.includes(" ") ? 8 : Math.max(0, g.label.length - 4) * 3.4));
    const cut = g.label.indexOf(" "), lines = cut > 0 ? [g.label.slice(0, cut), g.label.slice(cut + 1)] : [g.label]; // un long mot d'angle tient sur deux lignes, contre son angle
    out.push(`<path d="M${o.x + u[0].x * r} ${o.y + u[0].y * r}A${r} ${r} 0 0 ${sweep} ${o.x + u[1].x * r} ${o.y + u[1].y * r}" class="angle"/>`, ...lines.map((t, i) => text(o.x + (b.x / l) * far, o.y + (b.y / l) * far + 5 + i * 19, t, "size")));
  }
  for (const s of v.segments) {
    const a = at(s.from), b = at(s.to), c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, d = Math.hypot(b.x - a.x, b.y - a.y);
    out.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="seg ${s.style}"/>`);
    if (!s.label) continue;
    let n = { x: -(b.y - a.y) / d, y: (b.x - a.x) / d };
    if (n.x * (c.x - mid.x) + n.y * (c.y - mid.y) < 0) n = { x: -n.x, y: -n.y };
    out.push(text(c.x + n.x * 14, c.y + n.y * (n.y > 0 ? 22 : 12) + 3, s.label, "size", Math.abs(n.x) < 0.35 ? "middle" : n.x > 0 ? "start" : "end"));
  }
  for (const n of names) {
    const p = at(n), dy = p.y >= mid.y ? 24 : -14, side = narrow && names.length > 2 && dy > 0 ? (p.x < mid.x ? -1 : 1) : 0; // figure étroite : les noms s'écartent du milieu
    out.push(`<circle cx="${p.x}" cy="${p.y}" r="3.500" class="dot"/>`);
    if (v.points[n]!.label && !closed && ends(n).length > 1) { const d = freeSide(p, v.segments.map((g) => [at(g.from), at(g.to)])); out.push(text(p.x + d.x * 16, p.y + d.y * 16 + 5, v.points[n]!.label!, "place", d.x < -0.4 ? "end" : d.x > 0.4 ? "start" : "middle")); continue; }
    if (v.points[n]!.label) out.push(text(side ? p.x - side * 6 : Math.min(W - 62, Math.max(62, p.x)), p.y + dy, v.points[n]!.label!, "place", side ? (side < 0 ? "end" : "start") : "middle"));
  }
  for (const n of marks) { const p = at(n); out.push(text(p.x, p.y + 8, v.points[n]!.label ?? "", "mark")); }
  return svg(`<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}">${out.join("")}</svg>`, "figure");
}
type XY = { x: number; y: number };
/** La direction la plus dégagée autour d'un point, entre les traits qui en partent ou qui le traversent */
function freeSide(p: XY, lines: XY[][]): XY {
  const away = lines.filter(([a, b]) => Math.hypot(a!.x - p.x, a!.y - p.y) + Math.hypot(b!.x - p.x, b!.y - p.y) - Math.hypot(a!.x - b!.x, a!.y - b!.y) < 0.5).flat().filter((q) => Math.hypot(q.x - p.x, q.y - p.y) > 1).map((q) => Math.atan2(q.y - p.y, q.x - p.x)).sort((a, b) => a - b);
  const gaps = away.map((a, i) => ({ a, size: (away[i + 1] ?? away[0]! + 2 * Math.PI) - a })), best = gaps.reduce((x, y) => (y.size > x.size + 0.01 ? y : x)), t = best.a + best.size / 2;
  return { x: Math.cos(t), y: Math.sin(t) };
}

export function documentOf(e: Clue | Item): HTMLElement {
  const v = e.inspect_view;
  const body = v.type === "table" ? h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, v.headers.map((x) => h("th", { scope: "col" }, x)))), h("tbody", {}, v.rows.map((r) => h("tr", {}, r.map((x) => h("td", {}, x)))))))
    : v.type === "ticket" ? h("dl", {}, [...v.lines, ...(v.total ? [v.total] : [])].map((l) => h("div", { class: l === v.total ? "total" : "" }, h("dt", {}, l.label), h("dd", {}, l.value))))
    : v.type === "note" ? h("div", {}, v.paragraphs.map((p) => h("p", {}, p)))
    : v.type === "graph" ? graph(v) : figure(v);
  return h("article", { class: "doc doc-" + v.type }, h("h3", {}, v.title), body, v.footnote && h("p", { class: "footnote" }, v.footnote));
}
/** Le document tel qu'on le lirait à voix haute ; une courbe ou une figure se regarde, on n'en lit que le titre */
export function documentText({ inspect_view: v }: Clue | Item): string {
  const line = (name: string, value: string) => `${name} : ${value}.`;
  const body = v.type === "table" ? v.rows.map((r) => line(r[0]!, r.slice(1).map((x, i) => `${v.headers[i + 1]}, ${x}`).join(" ; "))) : v.type === "ticket" ? [...v.lines, ...(v.total ? [v.total] : [])].map((l) => line(l.label, l.value)) : v.type === "note" ? v.paragraphs : [];
  return [v.title + ".", ...body, v.footnote].filter(Boolean).join(" ");
}
/** La petite carte d'une preuve, dans l'inventaire */
export function card(e: Clue | Item, more: Record<string, unknown> = {}): HTMLButtonElement {
  return h("button", { type: "button", class: "card", title: e.name, ...more }, icon(e.icon), h("span", {}, e.name));
}

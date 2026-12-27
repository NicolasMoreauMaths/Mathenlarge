// Les courbes et les barres, en SVG. Couleurs vérifiées pour les daltoniens ; chaque graphique a aussi son tableau.
import type { LedgerDay } from "../engine/dashboard.ts";
import type { Recipe } from "../schemas/index.ts";
import { eur, h, int, percent, pic, plural, s } from "./dom.ts";

type Series = { name: string; color: string; values: number[]; dash?: boolean };
/** Des graduations rondes : 0, 50, 100… */
function ticks(min: number, max: number, n = 4): number[] {
  const raw = (max - min || 1) / n, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((x) => x >= raw)!, out: number[] = [];
  for (let v = Math.floor(min / step) * step; v < max + step * 0.999; v += step) out.push(Number(v.toFixed(6)));
  return out;
}
const table = (head: string[], rows: string[][]) => h("div", { class: "table-wrap", tabindex: 0, role: "region", "aria-label": "Tableau des valeurs" }, h("table", null, h("thead", null, h("tr", null, head.map((x) => h("th", { scope: "col" }, x)))), h("tbody", null, rows.map((r) => h("tr", null, r.map((x, i) => (i ? h("td", null, x) : h("th", { scope: "row" }, x))))))));

/** Un graphique et son tableau, l'un ou l'autre */
function figure(title: string, note: string | null, chart: Element, values: Element): HTMLElement {
  const body = h("div", { class: "chart-body" }, chart); let shown = false;
  const swap = h("button", { type: "button", class: "chart-swap", "aria-pressed": "false" }, "Tableau");
  swap.addEventListener("click", () => { shown = !shown; swap.textContent = shown ? "Graphique" : "Tableau"; swap.setAttribute("aria-pressed", String(shown)); body.replaceChildren(shown ? values : chart); });
  return h("figure", { class: "chart" }, h("figcaption", null, h("strong", null, title), swap), note && h("p", { class: "chart-note" }, note), body);
}

function lines(series: Series[], labels: { short: string; long: string }[], width: number, describe: string, area = false, limit?: { value: number; name: string }): HTMLElement {
  const W = Math.max(280, width), H = Math.min(230, Math.max(180, W * 0.46)), all = series.flatMap((x) => x.values), grid = ticks(Math.min(0, ...all, limit?.value ?? 0), Math.max(1, ...all));
  const L = 14 + 7.4 * Math.max(...grid.map((v) => int(v).length)), R = 16, T = 14, B = 26, lo = grid[0]!, hi = grid.at(-1)!, n = labels.length;
  const x = (i: number) => (n < 2 ? (L + W - R) / 2 : L + 6 + (i * (W - R - L - 12)) / (n - 1)), y = (v: number) => T + ((hi - v) * (H - T - B)) / (hi - lo), every = Math.ceil(n / Math.floor((W - L - R) / 30));
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": describe, tabindex: 0 });
  for (const v of grid) svg.append(s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v === 0 ? "axis" : "grid" }), s("text", { x: L - 7, y: y(v) + 4, "text-anchor": "end" }, int(v)));
  labels.forEach((l, i) => { if (i % every === 0) svg.append(s("text", { x: x(i), y: H - 7, "text-anchor": "middle" }, l.short)); });
  if (limit) svg.append(s("line", { x1: L, x2: W - R, y1: y(limit.value), y2: y(limit.value), class: "limit" }), s("text", { x: W - R, y: y(limit.value) - 5, "text-anchor": "end", class: "limit-name" }, limit.name));
  for (const { values, color, dash } of series) {
    const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
    if (area && n > 1) svg.append(s("path", { d: `${d}L${x(n - 1)} ${y(0)}L${x(0)} ${y(0)}Z`, fill: color, opacity: 0.12 }));
    svg.append(s("path", { d, fill: "none", stroke: color, "stroke-width": 2.4, "stroke-linejoin": "round", "stroke-linecap": "round", "stroke-dasharray": dash ? "7 5" : null }));
    svg.append(s("circle", { cx: x(n - 1), cy: y(values.at(-1)!), r: 5, fill: color, class: "dot" }));
  }
  const cross = s("line", { y1: T, y2: H - B, class: "cross", visibility: "hidden" }), dots = series.map((c) => s("circle", { r: 5, fill: c.color, class: "dot", visibility: "hidden" })), tip = h("div", { class: "tip", hidden: true }); svg.append(cross, ...dots);
  const box = h("div", { class: "plot" }, svg, tip); let at = -1;
  const show = (i: number) => {
    at = i; const on = i >= 0; tip.hidden = !on; for (const el of [cross, ...dots]) el.setAttribute("visibility", on ? "visible" : "hidden");
    if (!on) return;
    cross.setAttribute("x1", String(x(i))); cross.setAttribute("x2", String(x(i))); dots.forEach((c, k) => { c.setAttribute("cx", String(x(i))); c.setAttribute("cy", String(y(series[k]!.values[i]!))); });
    tip.replaceChildren(h("span", null, labels[i]!.long), ...series.map((c) => h("b", null, h("i", { style: `background:${c.color}` }), eur(c.values[i]!), series.length > 1 && h("small", null, " " + c.name))));
    const p = (x(i) / W) * 100; tip.style.left = `clamp(0px, calc(${p}% - ${p > 50 ? 100 : 0} * 1% - ${p > 50 ? 10 : -10}px), 100%)`; tip.style.transform = p > 50 ? "translateX(-100%)" : ""; tip.style.left = `calc(${p}% + ${p > 50 ? -10 : 10}px)`;
  };
  svg.addEventListener("pointermove", (e) => { const r = svg.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W; show(labels.reduce((b, _, i) => (Math.abs(x(i) - px) < Math.abs(x(b) - px) ? i : b), 0)); });
  svg.addEventListener("pointerleave", () => show(-1)); svg.addEventListener("focus", () => at < 0 && svg.matches(":focus-visible") && show(n - 1)); svg.addEventListener("blur", () => show(-1));
  svg.addEventListener("keydown", (e) => { const k = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (k) { e.preventDefault(); show(Math.max(0, Math.min(n - 1, at + k))); } });
  return box;
}
const legend = (series: Series[]) => h("ul", { class: "legend" }, series.map((c) => h("li", null, h("i", { class: c.dash ? "dash" : "", style: `--c:${c.color}` }), c.name)));

export function cashChart(days: LedgerDay[], startingCash: number | null, overdraft: number | null, width: number): HTMLElement {
  const values = [...(startingCash == null ? [] : [startingCash]), ...days.map((d) => d.cash)], labels = [...(startingCash == null ? [] : [{ short: "0", long: "Au départ" }]), ...days.map((d) => ({ short: String(d.day), long: `Jour ${d.day}, ${d.name.toLowerCase()} soir` }))];
  return figure("Ta trésorerie", "L'argent en caisse chaque soir, en euros", lines([{ name: "Caisse", color: "#b06a24", values }], labels, width, `Trésorerie : de ${eur(values[0]!)} au départ à ${eur(values.at(-1)!)}`, true, overdraft && Math.min(...values) < overdraft ? { value: -overdraft, name: `Découvert autorisé : ${eur(-overdraft)}` } : undefined),
    table(["Jour", "Caisse le soir"], labels.map((l, i) => [l.long, eur(values[i]!)])));
}
export function revenueChart(days: LedgerDay[], width: number): HTMLElement {
  const income = days.some((d) => d.tips > 0) ? "Ventes et pourboires" : "Chiffre d'affaires";
  const series: Series[] = [{ name: income, color: "#6a9a5b", values: days.map((d) => d.revenue) }, { name: "Coûts", color: "#a83e22", values: days.map((d) => d.costs), dash: true }];
  const plot = h("div", null, legend(series), lines(series, days.map((d) => ({ short: String(d.day), long: `Jour ${d.day}, ${d.name.toLowerCase()}` })), width, `${income} et coûts de chaque journée`));
  return figure("Ce qui rentre, ce qui sort", "Quand la ligne verte passe au-dessus, la journée est bénéficiaire", plot, table(["Jour", days.some((d) => d.tips > 0) ? "Ventes et pourboires" : "Ventes", "Coûts", "Bénéfice"], days.map((d) => [`${d.day}. ${d.name}`, eur(d.revenue), eur(d.costs), eur(d.profit)])));
}
export function salesChart(sales: { recipe: Recipe; sold: number; share: number }[]): HTMLElement {
  const top = Math.max(1, ...sales.map((x) => x.sold));
  return figure("Tes ventes par article", "Le nombre vendu de chaque article", h("ul", { class: "bars" }, sales.map((x) => h("li", { title: `${x.recipe.name} : ${plural(x.sold, "vendu")}, soit ${percent(x.share)} des ventes` }, pic(x.recipe.id), h("span", { class: "bar-name" }, x.recipe.name), h("span", { class: "bar-track" }, h("i", { style: `width:${(x.sold / top) * 100}%` })), h("b", null, int(x.sold))))),
    table(["Article", "Vendus", "Part"], sales.map((x) => [x.recipe.name, int(x.sold), percent(x.share, 1)])));
}

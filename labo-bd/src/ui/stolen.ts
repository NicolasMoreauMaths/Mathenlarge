// La case volée : le Gommeur a effacé une case de chaque scène. Chaque petit niveau réussi en redessine un morceau.
import { isSketched } from "../engine/sketches.ts";
import type { Scene, Sketch } from "../schemas/index.ts";
import { place } from "./art.ts";
import { h, svg, tidyText } from "./dom.ts";
import type { Game } from "./game.ts";

const W = 160, H = 90, LEAN = 9;
/** Le morceau `i` sur `n` : une bande penchée, comme entre deux cases de BD. */
const strip = (i: number, n: number): string => { const a = i === 0 ? [-20, -20] : [(W * i) / n + LEAN / 2, (W * i) / n - LEAN / 2], b = i === n - 1 ? [W + 20, W + 20] : [(W * (i + 1)) / n + LEAN / 2, (W * (i + 1)) / n - LEAN / 2]; return `${a[0]},0 ${b[0]},0 ${b[1]},${H} ${a[1]},${H}`; };
/** L'image de la case. `fresh` : le niveau qui vient d'être réussi, dont le morceau se redessine sous nos yeux. */
export function stolenPanel(g: Game, of: Scene, fresh: Sketch | null = null): HTMLElement {
  const n = of.sketches.length, back = of.sketches.map((k) => k === fresh || isSketched(g.profile, of, k)), count = back.filter(Boolean).length, w = g.content.rules.sketches.erased, label = count === n ? w.whole : w.count.replace("{i}", String(count)).replace("{n}", String(n));
  return h("figure", { class: `case-volee ${count === n ? "entiere" : ""}`, role: "img", "aria-label": `${w.title} : ${label}` }, h("img", { src: place(of.comic_panels[0]!.backdrop), alt: "" }),
    svg("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", "aria-hidden": "true" }, ...of.sketches.flatMap((k, i) => (back[i] && k !== fresh ? [] : [svg("polygon", { points: strip(i, n), class: k === fresh ? "revient" : "efface" })]))), h("figcaption", null, count === n ? w.whole : fresh ? `${count}/${n}` : label));
}
/** La même, avec le Gommeur qui se moque, ou qui râle quand tout est redessiné. */
export function stolenCorner(g: Game, of: Scene): HTMLElement {
  const w = g.content.rules.sketches.erased, all = of.sketches.every((k) => isSketched(g.profile, of, k)), m = g.content.casting.cast.find((x) => x.id === w.who)!;
  return h("div", { class: "coin-vole" }, stolenPanel(g, of), h("div", { class: "moquerie" }, g.face(w.who, m.costumes[0]!.id, "parle"), h("p", null, tidyText(all ? w.beaten : w.taunts[of.id]!))));
}

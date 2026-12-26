// Le tableau de souvenirs : une photo par rencontre, selon le choix fait.
// Elle tombe de l'appareil, puis va se punaiser au mur du guichet.

import type { Content } from "../content/types.ts";
import type { Memory } from "../engine/story.ts";
import { dialog, fill, h } from "./dom.ts";

/** La planche images/souvenirs.webp */
export const COLUMNS = 9, ROWS = 5;

export function photo(m: Memory, tag: "figure" | "li" | "span" = "figure"): HTMLElement {
  const x = m.cell % COLUMNS, y = Math.floor(m.cell / COLUMNS);
  return h(tag, { class: "photo", style: `--turn:${((m.cell * 37) % 7) - 3}deg` },
    h("span", { class: "print", "aria-hidden": "true", style: `background-position:${(x * 100) / (COLUMNS - 1)}% ${(y * 100) / (ROWS - 1)}%` }), h("strong", {}, m.title), h("span", { class: "legend" }, m.text));
}

export function memoriesDialog(content: Content, list: Memory[]): void {
  const t = content.texts.memories, n = fill(t.count, { n: list.length }).replace("(s)", list.length > 1 ? "s" : "");
  dialog(list.length ? `${t.title} : ${n}` : t.title, [list.length ? h("ul", { class: "corkboard" }, list.map((m) => photo(m, "li"))) : h("p", { class: "corkboard bare" }, t.empty), list.length > 0 && h("p", { class: "small" }, t.hint)],
    [{ label: content.texts.common.close, primary: true }], "large-dialog board");
}

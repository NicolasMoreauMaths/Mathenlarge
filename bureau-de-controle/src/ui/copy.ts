// La copie d'élève : la même feuille sert sur le bureau et dans les corrections.

import type { Content } from "../content/types.ts";
import type { Dossier } from "../schemas/dossiers.ts";
import type { StampInput, StampResult } from "../schemas/save.ts";
import { arrows, fill, h, lineContent, rich } from "./dom.ts";

export const themeTitle = (content: Content, theme: string): string => content.banks.find((b) => b.theme === theme)?.title ?? theme;

export const lineNumber = (d: Dossier, id: string | null): number => d.lines.findIndex((l) => l.id === id) + 1;

/** En dessous, un calcul ne se lit plus bien : la phrase passe alors à la ligne. */
const SMALLEST = 14.5;
/**
 * Un calcul tient sur une ligne : s'il est trop long, toute la copie est écrite un peu plus petit,
 * et la ligne vraiment longue plus petit encore. En dernier recours, une phrase passe à la ligne
 * dans ses mots, jamais dans un calcul.
 */
export function oneLine(list: HTMLElement): void {
  const all = [...list.querySelectorAll<HTMLElement>(".tex")];
  if (!all[0]?.clientWidth) return;
  const ratio = (x: HTMLElement) => (x.scrollWidth <= x.clientWidth ? 1 : Math.floor(((x.clientWidth - 1) / x.scrollWidth) * 100) / 100);
  for (const x of all) { x.style.removeProperty("--one"); x.classList.add("single"); }
  const size = parseFloat(getComputedStyle(all[0]).fontSize), wide = all.map(ratio);
  const common = Math.min(1, ...wide.filter((k) => k >= 0.82));
  all.forEach((x, i) => {
    let k = Math.min(common, wide[i]!);
    if (k * size < SMALLEST && k < common) {
      x.classList.remove("single");
      k = Math.min(common, ratio(x));
    }
    if (k < 1) x.style.setProperty("--one", String(k));
  });
}
const resized = new ResizeObserver((all) => { for (const e of all) oneLine(e.target as HTMLElement); });

export function copySheet(content: Content, d: Dossier, pick?: (lineId: string) => void): HTMLElement {
  const t = content.texts;
  // méthode des flèches : elles s'écartent assez pour rester à l'extérieur de la plus longue équation qu'elles encadrent
  const around = d.lines.filter((l, i) => l.op_left || d.lines[i + 1]?.op_left).map((l) => l.text.length);
  const widest = Math.max(0, ...around), op = Math.max(0, ...d.lines.flatMap((l) => [l.op_left?.length ?? 0, l.op_right?.length ?? 0]));
  const list = h("ol", around.length ? { class: "lines balance", style: `--widest:${widest};--op:${op}` } : { class: "lines" }, d.lines.map((l, i) => {
    const ops = l.op_left && l.op_right ? { left: l.op_left, right: l.op_right } : null;
    const inside = [h("span", { class: "num", "aria-hidden": "true" }, String(i + 1)), h("span", { class: "tex", "aria-hidden": "true" }, ops && arrows(ops.left, ops.right), ops ? h("span", {}, lineContent(l)) : lineContent(l))];
    const label = `${fill(t.common.line, { n: i + 1 })} : ${ops ? `${fill(t.common.arrows, ops)} ` : ""}${l.text}`;
    return h("li", { "data-line": l.id }, pick
      ? h("button", { class: "line", type: "button", "aria-pressed": "false", "aria-label": label, onclick: () => pick(l.id) }, inside)
      : h("div", { class: "line", role: "img", "aria-label": label }, inside));
  }));
  resized.observe(list);
  return h("div", { class: "sheet" },
    h("header", { class: "sheet-head" },
      h("strong", { class: "alias" }, d.student_alias),
      h("span", {}, `${themeTitle(content, d.theme)} · ${d.level}`)),
    h("p", { class: "statement" }, h("span", { class: "typed" }, t.common.statement), rich(d.prompt)),
    list);
}

/** Annote la feuille au stylo rouge : ligne fautive, ligne choisie par l'élève. */
export function markSheet(content: Content, sheet: HTMLElement, d: Dossier, r: StampResult): void {
  const t = content.texts.feedback;
  const tag = (lineId: string | null, cls: string, text: string) => {
    const li = sheet.querySelector<HTMLElement>(`[data-line="${lineId}"]`);
    li?.classList.add(cls);
    li?.append(h("span", { class: "tag" }, text));
  };
  for (const b of sheet.querySelectorAll<HTMLButtonElement>("button.line")) b.disabled = true;
  if (r.exact_line) tag(d.fault_line_id, "found", t.fault_found);
  else {
    if (!d.is_valid) tag(d.fault_line_id, "fault", t.fault_here);
    if (r.line_id) tag(r.line_id, "mine", t.your_line);
  }
}

export function stampMark(content: Content, stamp: StampInput["stamp"]): HTMLElement {
  return h("span", { class: `mark ${stamp}` }, content.texts.common[stamp]);
}

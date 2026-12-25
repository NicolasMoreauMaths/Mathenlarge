// La copie d'élève : la même feuille sert sur le bureau et dans les corrections.

import type { Content } from "../content/types.ts";
import type { Dossier } from "../schemas/dossiers.ts";
import type { StampInput, StampResult } from "../schemas/save.ts";
import { arrows, fill, h, lineContent, rich } from "./dom.ts";

export const themeTitle = (content: Content, theme: string): string => content.banks.find((b) => b.theme === theme)?.title ?? theme;

export const lineNumber = (d: Dossier, id: string | null): number => d.lines.findIndex((l) => l.id === id) + 1;

export function copySheet(content: Content, d: Dossier, pick?: (lineId: string) => void): HTMLElement {
  const t = content.texts;
  // méthode des flèches : elles s'écartent assez pour rester à l'extérieur de la plus longue équation qu'elles encadrent
  const around = d.lines.filter((l, i) => l.op_left || d.lines[i + 1]?.op_left).map((l) => l.text.length);
  const widest = Math.max(0, ...around), op = Math.max(0, ...d.lines.flatMap((l) => [l.op_left?.length ?? 0, l.op_right?.length ?? 0]));
  return h("div", { class: "sheet" },
    h("header", { class: "sheet-head" },
      h("strong", { class: "alias" }, d.student_alias),
      h("span", {}, `${themeTitle(content, d.theme)} · ${d.level}`)),
    h("p", { class: "statement" }, h("span", { class: "typed" }, t.common.statement), rich(d.prompt)),
    h("ol", around.length ? { class: "lines balance", style: `--widest:${widest};--op:${op}` } : { class: "lines" }, d.lines.map((l, i) => {
      const ops = l.op_left && l.op_right ? { left: l.op_left, right: l.op_right } : null;
      const inside = [h("span", { class: "num", "aria-hidden": "true" }, String(i + 1)), h("span", { class: "tex", "aria-hidden": "true" }, ops && arrows(ops.left, ops.right), ops ? h("span", {}, lineContent(l)) : lineContent(l))];
      const label = `${fill(t.common.line, { n: i + 1 })} : ${ops ? `${fill(t.common.arrows, ops)} ` : ""}${l.text}`;
      return h("li", { "data-line": l.id }, pick
        ? h("button", { class: "line", type: "button", "aria-pressed": "false", "aria-label": label, onclick: () => pick(l.id) }, inside)
        : h("div", { class: "line", role: "img", "aria-label": label }, inside));
    })));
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

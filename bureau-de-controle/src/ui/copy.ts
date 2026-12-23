// La copie d'élève : la même feuille sert sur le bureau et dans les corrections.

import type { Content } from "../content/types.ts";
import type { Dossier } from "../schemas/dossiers.ts";
import type { StampInput, StampResult } from "../schemas/save.ts";
import { fill, h, lineContent, rich } from "./dom.ts";

export const themeTitle = (content: Content, theme: string): string => content.banks.find((b) => b.theme === theme)?.title ?? theme;

export const lineNumber = (d: Dossier, id: string | null): number => d.lines.findIndex((l) => l.id === id) + 1;

export function copySheet(content: Content, d: Dossier, extra?: string, pick?: (lineId: string) => void): HTMLElement {
  const t = content.texts;
  return h("div", { class: "sheet" },
    h("header", { class: "sheet-head" },
      h("strong", { class: "alias" }, d.student_alias),
      h("span", {}, [themeTitle(content, d.theme), d.level, extra].filter(Boolean).join(" · "))),
    h("p", { class: "statement" }, h("span", { class: "typed" }, t.common.statement), rich(d.prompt)),
    h("ol", { class: "lines" }, d.lines.map((l, i) => {
      const inside = [h("span", { class: "num", "aria-hidden": "true" }, String(i + 1)), h("span", { class: "tex", "aria-hidden": "true" }, lineContent(l))];
      const label = `${fill(t.common.line, { n: i + 1 })} : ${l.text}`;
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

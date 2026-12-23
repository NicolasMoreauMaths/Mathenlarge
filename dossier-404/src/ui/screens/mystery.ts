// Le dossier 404 : les pages trouvées dans les enquêtes, et ce qu'il en manque.
import type { Page } from "../../schemas/mystery.ts";
import { content, game, sheet, T } from "../app.ts";
import { h } from "../dom.ts";
import { icon } from "../icons.ts";
import { listenTo, speak } from "../voice.ts";

const leaf = (page: Page, number: number, ...more: (Node | false)[]) => h("article", { class: "page404" }, h("p", { class: "folio" }, T("mystery.folio", { number, total: content.mystery.pages.length })), h("p", { class: "handwritten" }, page.text), more);
const caseOf = (id: string) => content.cases.find((c) => c.id === id)!;
/** Ce qu'il reste à trouver avant la dernière enquête */
export function pagesLeft(): string {
  const left = content.mystery.needed - game.pages().length;
  return left > 0 ? T("mystery.left", { n: left }) : T("mystery.open");
}

/** On vient de trouver une page */
export function openPage(found: { page: Page; number: number; opens: boolean }, where: string, after: () => void): void {
  const s = sheet("page-found", T("mystery.found"), [
    h("p", { class: "eyebrow" }, T("mystery.where", { name: where })), h("h2", {}, T("mystery.found")),
    leaf(found.page, found.number, listenTo(found.page.text)),
    h("p", { class: "lead" }, found.opens ? T("mystery.opens") : pagesLeft()),
    h("button", { type: "button", class: "btn", autofocus: true, onclick: () => s.close() }, T("mystery.keep")),
  ], { onclose: after });
  speak(found.page.text);
}
/** Toutes les pages, dans l'ordre ; les absentes disent où chercher */
export function openPages(openLast: () => void): void {
  const found = game.pages(), last = game.overview().find((o) => o.case.id === content.mystery.final_case_id)!;
  const s = sheet("pages", T("mystery.title"), [
    h("h2", {}, T("mystery.title")), h("p", { class: "lead" }, T("mystery.intro")), h("p", { class: "count" }, icon("page"), T("mystery.count", { n: found.length, total: content.mystery.pages.length }), " · ", pagesLeft()),
    !last.locked && h("button", { type: "button", class: "btn", onclick: () => { s.close(); openLast(); } }, T(last.status === "new" ? "mystery.go" : last.status === "open" ? "title.resume" : "title.review")),
    h("ol", { class: "leaves" }, content.mystery.pages.map((page, i) => h("li", {}, found.some((f) => f.page === page) ? leaf(page, i + 1) : h("div", { class: "page404 missing" }, h("p", { class: "folio" }, T("mystery.folio", { number: i + 1, total: content.mystery.pages.length })), h("p", {}, T("mystery.missing", { level: caseOf(page.case_id).level_label, title: caseOf(page.case_id).title })))))),
  ].filter((x) => x !== false));
}

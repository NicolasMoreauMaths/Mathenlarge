// L'accusation, puis le bilan de l'affaire.
import type { Accusation } from "../../engine/investigation.ts";
import { notionReport } from "../../engine/notions.ts";
import type { Clue } from "../../schemas/evidence.ts";
import type { Statement } from "../../schemas/statement.ts";
import { compare, content, game, inv, sheet, T } from "../app.ts";
import { card, documentOf } from "../documents.ts";
import { fill, h } from "../dom.ts";
import { icon } from "../icons.ts";
import type { IconName } from "../icons.ts";
import { souvenirUrl } from "../images.ts";
import { portrait } from "../portrait.ts";
import { listenTo, speak } from "../voice.ts";
import { openEvidence } from "./evidence.ts";
import { confirmReplay } from "./menus.ts";
import { openOffice } from "./office.ts";
import { showTitle } from "./title.ts";

/** Ce que dit le suspect, face à ce que donne le calcul */
const versus = (x: Statement) => { const { claim, actual } = compare(x); return h("span", { class: "versus" }, claim, h("b", {}, "≠"), actual); };

export function openAccuse(after: () => void): void {
  document.querySelector(".toast.ready")?.remove();
  const { case: c, state } = inv(), pick: Partial<Accusation> = {}, message = h("div", { class: "message", role: "status" });
  const choice = <K extends keyof Accusation>(key: K, id: string, b: HTMLButtonElement, then: () => void = () => {}) => {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => { pick[key] = id; fill(message); for (const x of b.parentElement!.children) x.setAttribute("aria-pressed", String(x === b)); then(); });
    return b;
  };
  // La preuve choisie reste affichée : on juge le document, pas seulement son nom
  const proof = h("div", { class: "slot" }, h("p", {}, T("accuse.see_proof")));
  const look = (x: Clue) => { game.cue("page"); proof.classList.add("filled"); fill(proof, documentOf(x), h("button", { type: "button", class: "btn small ghostly", onclick: () => openEvidence(x.id) }, icon("zoom"), T("accuse.enlarge"))); };
  const solved = inv().contradictions().solved.map((id) => inv().statements.get(id)!);
  const s = sheet("accuse", T("accuse.title"), [
    h("h2", {}, T("accuse.title")), h("p", { class: "lead" }, T("accuse.intro")),
    h("div", { class: "accuse-grid" },
      h("section", {}, h("h3", {}, T("accuse.who")), h("div", { class: "picks people" }, c.suspects.map((x) => choice("culprit_id", x.id, h("button", { type: "button", class: "pick" }, portrait(x), h("span", {}, x.name)))))),
      h("section", {}, h("h3", {}, T("accuse.how")), h("div", { class: "picks" }, c.clues.filter((x) => state.evidence.includes(x.id)).map((x) => choice("method_clue_id", x.id, card(x), () => look(x)))), proof),
      h("section", {}, h("h3", {}, T("accuse.why")), h("div", { class: "picks quotes" }, solved.map((x) => choice("statement_id", x.statement.id, h("button", { type: "button", class: "pick quote" }, h("b", {}, x.suspect.name), h("q", {}, x.statement.text), versus(x.statement))))))),
    message,
    h("button", { type: "button", class: "btn big", onclick: () => {
      if (!pick.culprit_id || !pick.method_clue_id || !pick.statement_id) { fill(message, h("p", { class: "note info" }, T("accuse.incomplete"))); return; }
      const r = game.accuse(pick as Accusation);
      if (r.code === "solved") { s.close(); openClosing(after, true); return; }
      if (r.code !== "wrong") return;
      const who = c.suspects.find((x) => x.id === pick.culprit_id)!;
      fill(message, h("div", { class: "note bad" }, r.culprit_ok ? [h("p", {}, T("accuse.right_culprit")), !r.method_ok && h("p", {}, T("accuse.wrong_method")), !r.statement_ok && h("p", {}, T("accuse.wrong_statement"))] : [h("p", {}, h("b", {}, T("accuse.wrong_culprit", { name: who.name }))), h("p", {}, r.if_accused)], h("p", {}, T("confront.counted"))));
      message.scrollIntoView({ block: "nearest" });
      if (!r.culprit_ok && r.if_accused) speak(r.if_accused);
    } }, T("accuse.submit")),
  ], { music: "confront", onclose: after });
}

const STATUS_ICON = { solid: "check", practice: "pencil", review: "book", unseen: "help" } satisfies Record<string, IconName>;
/** Chaque notion de l'enquête, comment elle s'est passée, et la leçon du site à relire */
function notions(): HTMLElement {
  const { base, notions: lessons } = content.lessons, level = inv().case.level_label;
  return h("section", {}, h("h3", {}, T("closing.notions")), h("ul", { class: "notions" }, notionReport(inv(), content.rules).map(({ notion, status }) => {
    const lesson = lessons.find((x) => x.level === level && x.notion === notion)?.lesson;
    return h("li", { class: status }, h("b", {}, notion), h("span", { class: "tag" }, icon(STATUS_ICON[status]), T(`closing.${status}`)), lesson && h("a", { href: base + lesson.page, target: "_blank", rel: "noopener" }, T("closing.lesson", { title: lesson.title }), " ", h("small", {}, T("closing.new_tab"))));
  })));
}

/** Ce que l'affaire rapporte : le grade, le souvenir, et la page qui se cache peut-être encore */
function career(caseId: string, close: () => void): HTMLElement {
  const { rank, points, next } = game.standing(), souvenir = content.career.office.souvenirs.find((x) => x.case_id === caseId)!, hidden = game.hiddenPage() !== null;
  return h("section", { class: "spoils" }, h("img", { src: souvenirUrl(souvenir), alt: "" }), h("div", {},
    h("p", {}, h("b", {}, T("career.grade", { name: rank.name })), " ", next ? T("career.next", { n: next.points - points, name: next.name }) : T("career.last")),
    h("p", {}, T("career.souvenir", { name: souvenir.name })),
    hidden && h("p", { class: "page-here" }, icon("page"), T("mystery.shine")),
    h("button", { type: "button", class: "btn small ghostly", onclick: () => { close(); openOffice(); } }, icon("desk"), T("career.visit"))));
}

export function openClosing(after: () => void, impact = false): void {
  const { case: c, state } = inv(), score = inv().score(), rank = state.closed!.rank, culprit = c.suspects.find((x) => x.id === c.solution.culprit_id)!, k = inv().contradictions();
  const lies = [...inv().statements.values()].filter((x) => x.statement.is_contradictory);
  const stat = (v: string | number, name: string) => h("div", {}, h("dd", {}, v), h("dt", {}, name));
  const s = sheet("closing" + (impact ? " impact" : ""), T("closing.title"), [
    h("header", {}, h("div", {}, h("p", { class: "eyebrow" }, c.title), h("h2", {}, T("closing.title")), h("p", { class: "lead" }, T(`closing.${rank}`)),
      h("dl", { class: "stats" }, stat(score.errors, T("closing.errors", { n: score.errors })), stat(score.paid_hints, T("closing.hints", { n: score.paid_hints })), stat(T("closing.minutes", { n: Math.max(1, Math.round(state.elapsed_seconds / 60)) }), T("closing.time")))),
      h("div", { class: "rank rank-" + rank, role: "img", "aria-label": T("closing.rank", { rank }) }, rank)),
    h("section", { class: "story" }, h("h3", {}, T("closing.story")), h("div", { class: "reaction" }, portrait(culprit, "caught"), h("div", {}, h("p", { class: "eyebrow" }, culprit.name), h("div", { class: "said" }, h("p", {}, culprit.if_accused), listenTo(culprit.if_accused, culprit)))), h("div", { class: "said" }, h("p", {}, c.solution.final_explanation), listenTo(c.solution.final_explanation))),
    notions(),
    career(c.id, () => s.close()),
    h("section", {}, h("h3", {}, T("closing.list")), h("ul", { class: "recap" }, lies.map(({ statement: x, suspect }) => h("li", { class: k.solved.includes(x.id) ? "" : "missed" }, h("b", {}, suspect.name), h("q", {}, x.text), k.solved.includes(x.id) ? versus(x) : h("span", { class: "tag" }, T("closing.not_lifted")))))),
    h("footer", { class: "actions" }, h("button", { type: "button", class: "btn", onclick: () => { s.close(); showTitle(); } }, T("closing.others")), h("button", { type: "button", class: "btn ghostly", onclick: () => confirmReplay(c.id) }, T("closing.replay")), h("button", { type: "button", class: "btn ghostly", onclick: () => s.close() }, T("closing.stay"))),
  ], { music: "closing", onclose: after });
  if (impact) { speak(culprit.if_accused, culprit); speak(c.solution.final_explanation); }
}

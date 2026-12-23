// L'interrogatoire.
import type { Statement } from "../../schemas/statement.ts";
import { compare, game, inv, sheet, T, typeOut } from "../app.ts";
import { fill, h } from "../dom.ts";
import { coach } from "../guide.ts";
import { icon } from "../icons.ts";
import { portrait } from "../portrait.ts";
import { openConfront } from "./confront.ts";

/** Une déclaration : la citation, son état, et de quoi la vérifier */
export function statementRow(s: Statement, refresh: () => void): HTMLElement {
  const judged = inv().state.judged[s.id], lie = s.is_contradictory;
  const status = !judged ? T("status.open") : judged === "revealed" ? T(lie ? "status.revealed" : "status.verified_revealed") : T(lie ? "status.found" : "status.verified");
  return h("li", { class: "statement " + (judged ? (lie ? "lie" : "true") : "open") }, h("q", {}, s.text),
    h("div", { class: "statement-foot" }, h("span", { class: "tag" }, judged && icon(lie ? "close" : "check"), status), judged && lie && h("span", { class: "versus" }, compare(s).claim, h("b", {}, "≠"), compare(s).actual),
      h("button", { type: "button", class: judged ? "btn small ghostly" : "btn small", onclick: () => openConfront(s.id, refresh) }, judged ? T("talk.review") : T("talk.confront"))));
}

export function openTalk(id: string, after: () => void): void {
  const { suspect, statements, fresh, waiting } = game.talk(id);
  const speech = h("p", { class: "speech", "aria-live": "polite" }), list = h("ul", { class: "statements" }), note = waiting && h("p", { class: "aside" }, T("talk.waiting"));
  const face = () => portrait(suspect, statements.some((s) => s.is_contradictory && inv().state.judged[s.id]) ? "uneasy" : "calm");
  const frame = h("div", { class: "mugshot" }, face());
  const guide = coach("talk");
  let skip = () => {}, all = false;
  const rows = () => fill(list, statements.map((s) => statementRow(s, refresh)));
  const refresh = () => { fill(frame, face()); rows(); guide.update(); after(); };
  const skipper = h("button", { type: "button", class: "btn small ghostly", onclick: () => { all = true; skip(); } }, T("talk.skip"));
  /** Le salut, puis les nouvelles déclarations, l'une après l'autre */
  const say = (i: number): void => {
    const s = statements[i];
    if (!s) { skipper.remove(); guide.update(); return; }
    const row = statementRow(s, refresh);
    list.append(row);
    if (all || !fresh.includes(s.id)) { say(i + 1); return; }
    row.classList.add("speaking");
    skip = typeOut(row.querySelector("q")!, s.text, () => { row.classList.remove("speaking"); say(i + 1); });
  };
  sheet("talk", suspect.name, [
    h("div", { class: "who" }, frame, h("div", {}, h("h2", {}, suspect.name), h("p", { class: "role" }, suspect.role), h("p", { class: "aside" }, suspect.bio))),
    h("div", { class: "words" }, speech, h("h3", {}, T("talk.statements")), guide.el, list, note, skipper),
  ], { music: "talk", onclose: () => { game.endTalk(); after(); } });
  skip = typeOut(speech, suspect.greeting, () => say(0));
}

// La confrontation : une preuve ET une valeur calculée, face à une déclaration.
import type { ConfrontOutcome } from "../../engine/investigation.ts";
import type { Clue } from "../../schemas/evidence.ts";
import { calm, compare, content, game, inv, reader, sheet, T, toast } from "../app.ts";
import { card, documentOf } from "../documents.ts";
import { draggable, fill, h, nb } from "../dom.ts";
import { isTouch } from "../device.ts";
import { coach } from "../guide.ts";
import { icon } from "../icons.ts";
import { portrait } from "../portrait.ts";
import { scratchpad } from "../scratchpad.ts";
import { listenTo, speak } from "../voice.ts";

export function openConfront(id: string, after: () => void): void {
  const { statement, suspect } = inv().statements.get(id)!, m = statement.math_check, was = inv().accusation().ready;
  const body = h("div", { class: "confront-body" });
  const s = sheet("confront", T("confront.title"), [body], { music: "confront", onclose: () => { after(); if (!was && inv().accusation().ready) toast("ready", icon("gavel"), h("p", {}, T("hud.accuse_ready"))); } });
  const verdict = (impact: boolean) => { fill(body, verdictOf(id, impact, () => s.close())); if (impact) { reader.stop(); speak(statement.reaction, suspect); speak(statement.explanation); } };
  if (inv().state.judged[id]) { verdict(false); return; }

  const guide = coach("confront"); game.guideNote("confronting");
  let proof: string | null = null;
  const clues = inv().evidence().filter((e): e is Clue => inv().case.clues.some((c) => c.id === e.id));
  const slot = h("div", { class: "slot", "data-drop": "proof" }), message = h("div", { class: "message", role: "status" }), tray = h("div", { class: "tray" });
  const choose = (c: Clue) => {
    proof = c.id; fill(message); fill(slot, documentOf(c)); slot.classList.add("filled"); game.cue("page"); game.guideNote("proof_chosen"); guide.update();
    for (const b of tray.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.id === c.id));
  };
  fill(slot, h("p", {}, clues.length ? T(isTouch() ? "confront.drop_touch" : "confront.drop") : T("confront.no_clue")));
  for (const c of clues) { const b = card(c, { "data-id": c.id, "aria-pressed": "false", onclick: () => choose(c) }); draggable(b, () => choose(c)); tray.append(b); }

  const hour = m.unit === "heure", spoken = hour || ["min", "h", "s", "°C"].includes(m.unit);
  const answer = h("input", { id: "answer", type: "text", inputmode: spoken ? "text" : "decimal", autocomplete: "off", spellcheck: "false", enterkeyhint: "send" });
  const say = (kind: string, ...lines: (string | HTMLElement)[]) => { fill(message, h("div", { class: "note " + kind }, lines.map((l) => (typeof l === "string" ? h("p", {}, l) : l)))); message.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }); };
  const tip = (t?: string | null) => (t ? [h("p", { class: "tip" }, nb(t), listenTo(t))] : []);
  const submit = () => {
    if (!proof) { say("info", T("confront.need_proof")); return; }
    if (!answer.value.trim()) { say("info", T("confront.need_answer")); answer.focus(); return; }
    game.guideNote("answered"); guide.update();
    const r: ConfrontOutcome = game.confront(id, proof, answer.value);
    if (r.code === "contradiction" || r.code === "verified") { verdict(true); return; }
    if (r.code === "wrong_clue") say("bad", h("q", {}, r.reply), T("confront.wrong_clue"), T("confront.counted"));
    else if (r.code === "wrong_value") say("bad", T(r.tip ? "confront.near" : r.is_claim ? "confront.is_claim" : "confront.wrong_value"), ...tip(r.tip), T(r.counted ? "confront.counted" : "confront.free"));
    else if (r.code === "unreadable") say("info", T(hour ? "confront.unreadable_hour" : "confront.unreadable"));
    else if (r.code === "wrong_unit") say("info", T("confront.wrong_unit", { unit: m.unit }));
    else if (r.code === "already_tried") say("info", ...tip(r.tip), T("confront.already_tried"));
    else if (r.code !== "already_judged") say("info", T(`confront.${r.code}`));
    if (r.code === "wrong_clue") speak(r.reply, suspect); else if ("tip" in r && r.tip) speak(r.tip);
    if ((r.code === "wrong_clue" || r.code === "wrong_value") && !calm()) { body.classList.remove("shake"); void body.offsetWidth; body.classList.add("shake"); }
  };

  const hints = h("section", { class: "hints" });
  const showHints = (missing = false) => {
    const opened = inv().openedHints(id), left = inv().hintsLeft(id), free = opened.length < content.rules.scoring.free_hints;
    fill(hints, h("h3", {}, T("hints.title")), opened.length > 0 && h("ol", {}, opened.map((t) => h("li", {}, t, listenTo(t)))), missing && h("p", { class: "note info" }, T("hints.missing")),
      h("button", { type: "button", class: "btn small ghostly", onclick: () => {
        if (left > 0) { const r = game.hint(id); showHints(); if (r.code === "hint") speak(r.text); return; }
        if (game.reveal(id).code === "revealed") verdict(true); else showHints(true);
      } }, icon("bulb"), T(left > 0 ? (free ? "hints.free" : "hints.paid") : "hints.reveal")));
  };
  showHints();

  // Sur PC tout est visible d'un coup ; sur téléphone, un onglet à la fois au-dessus de la réponse (voir phone.css)
  const grid = h("div", { class: "confront-grid", "data-tab": "proof" }), tabs = h("div", { class: "tabs small", role: "tablist" });
  const open = (tab: "proof" | "calc" | "hints") => { grid.dataset.tab = tab; fill(tabs, (["proof", "calc", "hints"] as const).map((t) => h("button", { type: "button", role: "tab", "aria-selected": String(t === tab), onclick: () => open(t) }, T(`confront.tab_${t}`)))); };
  open("proof");
  fill(grid, tabs, h("section", { class: "proofs" }, h("h3", {}, T("confront.proof")), tray), h("section", { class: "proof" }, slot),
    h("form", { class: "answer", onsubmit: (e: Event) => { e.preventDefault(); submit(); } }, h("h3", {}, T("confront.answer")),
      h("label", { for: "answer" }, T("confront.compute", { what: m.quantity }), m.answer_decimals != null && h("span", {}, " (" + T("confront.rounded", { digits: T(`confront.digits_${m.answer_decimals as 0 | 1 | 2}`) }) + ")")),
      h("div", { class: "answer-line" }, answer, h("span", { class: "unit" }, hour ? T("confront.hour") : m.unit), h("button", { class: "btn", type: "submit" }, T("confront.submit"))), message),
    hints, scratchpad((v) => { answer.value = v; if (!isTouch()) answer.focus(); game.cue("click"); }));
  fill(body,
    h("header", { class: "claim" }, portrait(suspect), h("div", {}, h("p", { class: "eyebrow" }, T("confront.says", { name: suspect.name })), h("div", { class: "said" }, h("q", {}, statement.text), listenTo(statement.text, suspect)), h("p", { class: "notion" }, m.notion, h("span", {}, statement.math_check_hint)))),
    guide.el, grid);
  guide.update();
}

/** Le face-à-face des deux nombres */
function verdictOf(id: string, impact: boolean, close: () => void): HTMLElement {
  const { statement, suspect } = inv().statements.get(id)!, lie = statement.is_contradictory, { claim, actual } = compare(statement);
  return h("div", { class: `verdict ${lie ? "lie" : "true"} ${impact ? "impact" : ""}` },
    h("h2", {}, T(lie ? "verdict.contradiction" : "verdict.verified")),
    h("div", { class: "face-off" }, h("div", { class: "side" }, h("span", {}, T("verdict.claim")), h("strong", {}, claim)), h("div", { class: "sign", "aria-hidden": "true" }, lie ? "≠" : icon("check")), h("div", { class: "side" }, h("span", {}, T("verdict.actual")), h("strong", {}, actual))),
    !lie && h("p", { class: "lead" }, T("verdict.verified_text")),
    h("div", { class: "reaction" }, portrait(suspect, lie ? "caught" : "calm"), h("div", {}, h("p", { class: "eyebrow" }, suspect.name), h("div", { class: "said" }, h("q", {}, statement.reaction), listenTo(statement.reaction, suspect)))),
    h("section", { class: "calculation" }, h("h3", {}, T("verdict.calculation")), h("div", { class: "said" }, h("p", {}, statement.explanation), listenTo(statement.explanation))),
    h("button", { type: "button", class: "btn", autofocus: true, onclick: close }, T("common.continue")));
}

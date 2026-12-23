// Le carnet : l'affaire, les suspects, les notes et le tableau de liens.
import { calm, game, inv, roomName, sheet, T } from "../app.ts";
import { board } from "../board.ts";
import { fill, h } from "../dom.ts";
import { icon } from "../icons.ts";
import { portrait } from "../portrait.ts";
import { briefingText } from "./menus.ts";
import { statementRow } from "./talk.ts";

const TABS = ["case", "people", "notes", "board"] as const;
type Tab = (typeof TABS)[number];
let tab: Tab = "people";

export function openNotebook(after: () => void): void {
  const page = h("div", { class: "page", role: "tabpanel" }), tabs = h("div", { class: "tabs", role: "tablist" });
  const show = (turn = false) => {
    fill(tabs, TABS.map((t) => h("button", { type: "button", role: "tab", "aria-selected": String(t === tab), onclick: () => { tab = t; game.cue("page"); show(true); } }, T(`notebook.${t}`))));
    page.className = "page page-" + tab;
    fill(page, { case: caseTab, people: () => peopleTab(show), notes: notesTab, board }[tab]());
    if (turn && !calm()) { page.classList.add("turn"); }
  };
  sheet("notebook", T("notebook.title"), [tabs, page], { onclose: () => { game.commit(); after(); } });
  show(); game.cue("page");
}

function caseTab(): HTMLElement[] {
  const { case: c, state } = inv(), page = game.overview().find((o) => o.case.id === c.id)!.page, k = inv().contradictions(), line = (key: "rooms" | "clues" | "contradictions", n: number, total: number) => h("li", {}, h("progress", { max: total, value: n, "aria-hidden": "true" }), T(`notebook.${key}`, { n, total }));
  return [h("h2", {}, c.title), ...briefingText(), h("ul", { class: "gauges" }, line("rooms", state.rooms.length, c.rooms.length), line("clues", c.clues.filter((x) => state.evidence.includes(x.id)).length, c.clues.length), line("contradictions", k.solved.length, k.total)), h("p", { class: "aside" }, T("notebook.score", { rank: inv().score().rank })), ...(page === "none" ? [] : [h("p", { class: "aside page-here" }, icon("page"), T(page === "found" ? "mystery.have" : "mystery.here"))])];
}
function peopleTab(refresh: () => void): HTMLElement[] {
  const { case: c, state } = inv(), places = game.scene!.suspects;
  return [h("ul", { class: "files" }, c.suspects.map((s) => {
    const met = state.met.includes(s.id), room = roomName(c, places.find((x) => x.id === s.id)!.room_id), told = s.statements.filter((x) => state.heard.includes(x.id));
    return h("li", { class: met ? "" : "unmet" }, h("header", {}, portrait(s), h("div", {}, h("h3", {}, s.name), h("p", { class: "role" }, s.role), h("p", { class: "where" }, h("i", { style: `background:${s.avatar_color}` }), met ? T("notebook.where", { room }) : T("notebook.unknown", { place: room })))), told.length > 0 && h("ul", { class: "statements" }, told.map((x) => statementRow(s, x, refresh))));
  }))];
}
function notesTab(): HTMLElement[] {
  let timer = 0;
  return [h("textarea", { class: "handwritten lined", "aria-label": T("notebook.notes_label"), placeholder: T("notebook.notes_placeholder"), value: inv().state.notes, oninput: (e: Event) => { inv().state.notes = (e.target as HTMLTextAreaElement).value; clearTimeout(timer); timer = window.setTimeout(() => { if (game.investigation) game.commit(); }, 600); } }), h("p", { class: "aside" }, icon("check"), T("notebook.saved"))];
}

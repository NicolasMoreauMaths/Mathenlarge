// Une preuve : au moment où on la trouve, puis en grand depuis l'inventaire.
import type { Clue, Item } from "../../schemas/evidence.ts";
import type { RoomObject } from "../../schemas/room.ts";
import { game, inv, reader, roomName, sheet, T } from "../app.ts";
import { documentOf, documentText } from "../documents.ts";
import { fill, h } from "../dom.ts";
import { icon } from "../icons.ts";
import { listenTo, speak } from "../voice.ts";
import { scratchpad } from "../scratchpad.ts";

const isClue = (e: Clue | Item) => inv().case.clues.some((c) => c.id === e.id);

export function openFound(object: RoomObject, e: Clue | Item, after: () => void): void {
  const flip = h("div", { class: "flip" }, h("div", { class: "flip-back" }, icon(e.icon)), h("div", { class: "flip-face" }, documentOf(e)));
  const text = [object.description, documentText(e), e.description].join(" ");
  const s = sheet("found", e.name, [
    h("p", { class: "eyebrow" }, T(isClue(e) ? "found.clue" : "found.item")), h("h2", {}, e.name),
    h("p", { class: "lead" }, object.description), flip, h("p", { class: "aside" }, e.description), listenTo(text),
    h("button", { type: "button", class: "btn", autofocus: true, onclick: () => s.close() }, T("found.keep")),
  ], { onclose: after });
  speak(text);
}

export function openEvidence(id: string): void {
  let zoom = false;
  const main = h("div", { class: "doc-stage" }), about = h("header"), side = h("div", { class: "drawer" }, scratchpad()), pen = h("button", { type: "button", class: "btn small draft", "aria-expanded": "false", onclick: () => { const on = side.classList.toggle("open"); pen.setAttribute("aria-expanded", String(on)); fill(pen, icon("pencil"), T(on ? "scratch.close" : "scratch.title")); } }, icon("pencil"), T("scratch.title"));
  const show = (e: Clue | Item) => {
    reader.stop();
    const all = inv().evidence(), i = all.findIndex((x) => x.id === e.id), go = (d: number) => { game.cue("page"); show(all[(i + d + all.length) % all.length]!); };
    fill(about, h("p", { class: "eyebrow" }, T("found.place", { room: roomName(inv().case, e.room_id) })), h("h2", {}, e.name), h("p", { class: "aside" }, e.description));
    const doc = documentOf(e), scale = h("button", { type: "button", class: "round", "aria-label": T("evidence.zoom"), "aria-pressed": String(zoom), onclick: () => { zoom = !zoom; doc.classList.toggle("zoomed", zoom); scale.setAttribute("aria-pressed", String(zoom)); scale.setAttribute("aria-label", T(zoom ? "evidence.unzoom" : "evidence.zoom")); } }, icon("zoom"));
    doc.classList.toggle("zoomed", zoom); doc.classList.add("turn");
    fill(main, h("div", { class: "doc-scroll" }, doc), h("div", { class: "doc-tools" }, all.length > 1 && h("button", { type: "button", class: "round", "aria-label": T("evidence.previous"), onclick: () => go(-1) }, icon("back")), scale, listenTo(documentText(e)), pen, all.length > 1 && h("button", { type: "button", class: "round", "aria-label": T("evidence.next"), onclick: () => go(1) }, icon("next"))));
  };
  show(inv().evidence().find((x) => x.id === id)!);
  game.cue("inspect");
  sheet("inspector", T("hud.inventory"), [h("div", { class: "inspector-grid" }, h("div", {}, about, main), side)]);
}

// Le bureau du joueur : on s'y promène parmi les souvenirs de ses enquêtes, et on choisit son allure.
import type { Target } from "../../engine/scene.ts";
import { Scene } from "../../engine/scene.ts";
import { Touches } from "../../engine/touch.ts";
import { audio, content, game, setBaseMusic, sheet, sheetOpen, T } from "../app.ts";
import { isPhone } from "../device.ts";
import { $, fill, h } from "../dom.ts";
import { icon } from "../icons.ts";
import { textureUrl } from "../images.ts";
import { shake, stageParts, startWalk, walkKey } from "../world/walk.ts";
import { openSettings } from "./menus.ts";
import { applySettings, caption, leavePlay } from "./play.ts";
import { showTitle } from "./title.ts";

export function openOffice(at?: { x: number; y: number }): void {
  leavePlay(); document.body.dataset.screen = "play"; setBaseMusic("explore");
  const { plan, things, earned } = game.office(), { stage, parts, veil } = stageParts("office.stage"), touches = new Touches(), { rank } = game.standing();
  const objects = plan.rooms[0]!.objects, scene = new Scene(plan, content.rules, at), titleOf = (id: string) => content.cases.find((c) => c.id === id)!.title;
  scene.sensitivity = game.settings.move_sensitivity;
  fill($("play"), stage,
    h("header", { class: "hud-top" }, h("button", { type: "button", class: "round", "aria-label": T("hud.menu"), title: T("hud.menu"), onclick: openSettings }, icon("menu")), h("div", { class: "place" }, h("small", {}, rank.name), h("strong", { id: "room" }, T("office.title"))), h("button", { type: "button", class: "round", id: "mute", onclick: () => game.changeSettings({ muted: !game.settings.muted }) })),
    ...parts, h("div", { id: "caption", role: "status", hidden: true }), veil,
    h("footer", { class: "hud-bottom office" }, h("p", {}, T("office.count", { n: earned, total: content.career.office.souvenirs.length })), h("div", { class: "hud-actions" }, h("button", { type: "button", class: "btn", id: "ranks", onclick: openRanks }, icon("star"), T("office.ranks")), h("button", { type: "button", class: "btn", onclick: showTitle }, icon("folder"), T("office.leave")))));
  applySettings(); audio.setAmbience(plan.ambience.sounds);
  const act = (t: Target) => {
    const o = objects.find((x) => x.id === t.id)!, thing = things.get(o.id)!, text = touches.touch(o);
    game.cue(o.reaction?.sound ?? (thing.kind === "souvenir" ? "chime" : "inspect"));
    if (thing.kind === "style") { openStyles(() => openOffice({ x: scene.player.x, y: scene.player.y })); return; }
    if (thing.kind === "box") { caption(o.name, T("office.box", { title: titleOf(thing.souvenir.case_id) })); return; }
    caption(o.name, text);
    if (o.reaction?.move === "shake" || thing.kind === "souvenir") shake(o.id);
  };
  startWalk({
    plan: { ...plan, rooms: plan.rooms.map((r) => ({ ...r, objects: r.objects.map((o) => (things.get(o.id)!.kind === "box" ? { ...o, name: T("office.box_name") } : o)) })) },
    scene, act, tick: (seconds) => { const events = scene.update(seconds); for (const e of events) if (e.type === "step") game.cue("step"); return events; },
    look: () => ({ zoom: isPhone() ? 1 : 0.84, shift: 0, lift: 0, mark: () => "done", visited: () => true, glint: (o) => things.get(o.id)!.kind === "style", off: (o) => touches.isOff(o) }),
    verb: (t) => (things.get(t.id)!.kind === "style" ? { word: "office.change", icon: "desk" } : { word: "hud.inspect", icon: "magnifier" }),
  });
}

/** Les grades, du premier au dernier */
function openRanks(): void {
  const { ranks } = content.career, { index, points, next } = game.standing();
  sheet("ranks", T("office.ranks"), [h("h2", {}, T("office.ranks")), h("p", { class: "lead" }, next ? T("career.next", { n: next.points - points, name: next.name }) : T("career.last")),
    h("ol", { class: "medals" }, ranks.map((r, i) => h("li", { class: i <= index ? "done" : "" }, h("span", { class: "medal" }, icon(i < index ? "check" : i === index ? "star" : "lock")), h("div", {}, h("h3", {}, r.name), h("p", {}, r.text), h("p", { class: "tag" }, T("career.points", { n: r.points })))))),
    h("p", { class: "aside" }, T("career.rule", content.career.points))]);
}
function openStyles(after: () => void): void {
  const { styles } = game.office(), rankAt = (points: number) => content.career.ranks.find((r) => r.points === points)!.name;
  const tile = (name: string) => `background-image:url("${textureUrl(name)}")`;
  const s = sheet("styles", T("office.style"), [h("h2", {}, T("office.style")), h("p", { class: "lead" }, T("office.style_text")),
    h("ul", { class: "swatches" }, styles.map(({ style, open, chosen }) => h("li", {}, h("button", { type: "button", class: "swatch", disabled: !open, "aria-pressed": String(chosen), onclick: () => { s.close(); if (!chosen) { game.chooseStyle(style.id); after(); } } },
      h("i", { class: "wall", style: tile(style.look.wall) }), h("i", { class: "floor", style: tile(style.look.floor) }), h("b", {}, style.name), h("small", {}, open ? T(chosen ? "office.chosen" : "office.choose") : [icon("lock"), T("office.from", { name: rankAt(style.points) })])))))]);
}
export function listenOffice(): void {
  window.addEventListener("keydown", (e) => {
    if (document.body.dataset.screen !== "play" || game.investigation || sheetOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (walkKey(e) || e.repeat) return;
    if (e.code === "Escape") { e.preventDefault(); openSettings(); }
  });
}

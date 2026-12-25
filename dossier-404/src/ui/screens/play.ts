// L'écran de jeu : le plan, les commandes, la mini-carte et l'inventaire.
import type { Target } from "../../engine/scene.ts";
import type { RoomObject } from "../../schemas/room.ts";
import { audio, calm, game, inv, reader, roomName, setBaseMusic, sheet, sheetOpen, T, toast, typeOut } from "../app.ts";
import { card } from "../documents.ts";
import { $, esc, fill, h, svg } from "../dom.ts";
import { buzz, isPhone } from "../device.ts";
import { coach } from "../guide.ts";
import { icon } from "../icons.ts";
import type { Mark } from "../world/view.ts";
import { shake, stageParts, startWalk, stopWalk, toggleTorch, torchLit, walkKey } from "../world/walk.ts";
import { openAccuse, openClosing } from "./ending.ts";
import { openEvidence, openFound } from "./evidence.ts";
import { speak } from "../voice.ts";
import { openBriefing, openSettings } from "./menus.ts";
import { openPage } from "./mystery.ts";
import { openNotebook } from "./notebook.ts";
import { openTalk } from "./talk.ts";

let bubble: ReturnType<typeof coach> | null = null, hideCaption = 0;

export function openCase(id: string, replay = false): void {
  const v = replay ? game.replay(id) : game.open(id), fresh = v.state.elapsed_seconds === 0 && !v.state.met.length && !v.state.evidence.length;
  document.body.dataset.screen = "play";
  build(); setBaseMusic("explore"); arrive(false);
  startWalk({
    plan: v.case, scene: game.scene!, act, tick: (seconds) => game.tick(seconds), onroom: enter, look,
    verb: (t) => (t.kind === "suspect" ? { word: "hud.talk", icon: "talk" } : { word: "hud.inspect", icon: "magnifier" }),
    after: (paused) => { moveDots(); moveTorch(); if (!paused) bubble?.update(); bubble?.el.classList.toggle("away", paused); },
  });
  if (!game.save.persistent) toast("plain", h("p", {}, T("hud.saved_off")));
  if (v.state.closed) openClosing(refresh); else if (fresh) openBriefing();
}
export function leavePlay(): void { stopWalk(); game.leave(); }

function build(): void {
  const c = inv().case; bubble = coach("map");
  const { stage, parts, veil } = stageParts("hud.stage");
  fill($("play"), stage,
    h("header", { class: "hud-top" }, h("button", { type: "button", class: "round", "aria-label": T("hud.menu"), title: T("hud.menu"), onclick: openSettings }, icon("menu")), h("div", { class: "place" }, h("small", {}, c.title), h("strong", { id: "room", "aria-live": "polite" })), h("button", { type: "button", class: "round", id: "torch", hidden: true, onclick: toggleTorch }, icon("torch")), h("button", { type: "button", class: "round", id: "mute", onclick: () => game.changeSettings({ muted: !game.settings.muted }) })),
    h("button", { type: "button", id: "map", class: "minimap", title: T("hud.map"), "aria-label": T("hud.map"), onclick: openMap }),
    ...parts,
    bubble.el, h("div", { id: "caption", role: "status", hidden: true }),
    veil,
    h("footer", { class: "hud-bottom" }, h("div", { class: "bag", id: "bag", role: "group", "aria-label": T("hud.inventory") }), h("div", { class: "hud-actions" }, h("button", { type: "button", class: "btn", id: "sack", onclick: openSack }), h("button", { type: "button", class: "btn", id: "notebook", onclick: () => openNotebook(refresh) }, icon("book"), T("hud.notebook"), h("kbd", {}, "C")), h("button", { type: "button", class: "btn accuse", id: "accuse", onclick: accuse }))));
  fill($("map"), svg(minimap()));
  refresh();
}
/** Le sac, sur téléphone : toutes les trouvailles en grand */
function openSack(): void {
  const items = inv().evidence();
  sheet("sack", T("hud.inventory"), [h("h2", {}, T("hud.inventory")), items.length ? h("div", { class: "sack-grid" }, items.map((e) => card(e, { onclick: () => openEvidence(e.id) }))) : h("p", { class: "lead" }, T("hud.empty"))]);
}
/** Le plan en grand : on y lit les noms, et on peut choisir où aller */
function openMap(): void {
  const c = inv().case, { rooms, met } = inv().state, scene = game.scene!, w = Math.max(...c.rooms.map((r) => r.x + r.w)) + 1, hh = Math.max(...c.rooms.map((r) => r.y + r.h)) + 1;
  const s = sheet("atlas", T("hud.map"), [h("h2", {}, T("hud.map")), h("p", { class: "aside" }, T("hud.map_go")),
    h("div", { class: "atlas-map", style: `aspect-ratio:${w}/${hh}` }, c.rooms.map((r) => { const seen = rooms.includes(r.id), here = scene.room_id === r.id, who = c.suspects.filter((x) => met.includes(x.id) && scene.suspects.find((y) => y.id === x.id)!.room_id === r.id);
      return h("button", { type: "button", disabled: !seen || here, class: here ? "here" : seen ? "seen" : "", style: `left:${r.x / w * 100}%;top:${r.y / hh * 100}%;width:${r.w / w * 100}%;height:${r.h / hh * 100}%`, onclick: () => { s.close(); scene.walkTo({ x: r.x + r.w / 2, y: r.y + r.h / 2 }); } }, h("b", {}, seen ? r.name : "?"), who.length > 0 && h("span", {}, who.map((x) => h("i", { style: `background:${x.avatar_color}`, title: x.name }, x.name[0]!)))); }))]);
}
function minimap(): string {
  const c = inv().case, w = Math.max(...c.rooms.map((r) => r.x + r.w)) + 1, hh = Math.max(...c.rooms.map((r) => r.y + r.h)) + 1;
  return `<svg viewBox="0 0 ${w} ${hh}" role="img" aria-label="${esc(T("hud.map"))}">${c.rooms.map((r) => `<rect data-room="${r.id}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx=".5"><title>${esc(r.name)}</title></rect>`).join("")}${c.rooms.flatMap((r) => r.doors).map((d) => `<rect class="door" x="${d.x - 0.1}" y="${d.y - 0.1}" width="1.200" height="1.200"/>`).join("")}${c.suspects.map((s) => `<g data-who="${s.id}"><circle r="1.150" fill="${s.avatar_color}"/><text y=".55">${esc(s.name[0]!)}</text><title>${esc(s.name)}</title></g>`).join("")}<circle class="me" r=".95"/></svg>`;
}

/** Remet à jour tout ce qui dépend de l'état de l'enquête */
export function refresh(): void {
  if (!game.investigation || document.body.dataset.screen !== "play") return;
  const { case: c, state } = inv(), k = inv().contradictions(), a = inv().accusation(), items = inv().evidence();
  fill($("sack"), icon("bag"), T("hud.sack"), h("b", {}, String(items.length)));
  fill($("bag"), items.length ? items.map((e, i) => { const b = card(e, { onclick: () => openEvidence(e.id) }); if (i < 9) b.append(h("kbd", {}, String(i + 1))); return b; }) : h("p", {}, T("hud.empty")));
  fill($("accuse"), icon("gavel"), state.closed ? T("hud.review") : T("hud.accuse"), h("span", { class: "pips", role: "img", "aria-label": T("hud.progress", { n: k.solved.length, total: k.total }) }, Array.from({ length: k.total }, (_, i) => h("i", { class: i < k.solved.length ? "on" : "" }))), h("kbd", {}, "A"));
  $("accuse").classList.toggle("ready", a.ready);
  for (const r of $("map").querySelectorAll("[data-room]")) r.setAttribute("class", state.rooms.includes(r.getAttribute("data-room")!) ? "seen" : "");
  for (const g of $("map").querySelectorAll("[data-who]")) g.setAttribute("visibility", state.met.includes(g.getAttribute("data-who")!) ? "visible" : "hidden");
  $("room").textContent = roomName(c, game.scene!.room_id);
  applySettings();
}
export function applySettings(): void {
  document.documentElement.dataset.calm = String(calm());
  if (document.body.dataset.screen !== "play") return;
  if (game.investigation) $("map").hidden = !game.settings.minimap;
  const m = $("mute"), label = T(game.settings.muted ? "hud.unmute" : "hud.mute"); fill(m, icon(game.settings.muted ? "mute" : "sound")); m.setAttribute("aria-label", label); m.title = label;
}
const enter = (): void => arrive(true);
function arrive(announce: boolean): void {
  const c = inv().case, r = c.rooms.find((x) => x.id === game.scene!.room_id)!;
  audio.setAmbience(r.sounds ?? c.ambience.sounds);
  if (announce) refresh();
}
function accuse(): void {
  if (inv().state.closed) { openClosing(refresh); return; }
  const a = inv().accusation();
  if (a.ready) openAccuse(refresh); else caption(null, T("hud.accuse_locked", { n: Math.max(1, a.needed - a.solved) }));
}
export function caption(name: string | null, text: string, locked = false): void {
  const el = $("caption"), p = h("p");
  el.hidden = false; fill(el, name && h("strong", {}, locked && icon("lock"), name), p); clearTimeout(hideCaption); reader.stop(); speak(text);
  typeOut(p, text, () => { hideCaption = window.setTimeout(() => { el.hidden = true; }, 2500 + text.length * 45); });
}

function act(t: Target): void {
  if (t.kind === "suspect") { $("caption").hidden = true; openTalk(t.id, refresh); return; }
  const r = game.inspect(t.id);
  if (r.code === "found") { buzz(35); $("caption").hidden = true; openFound(r.object, r.evidence!, refresh); refresh(); }
  else if (r.code === "locked") caption(r.object.name, r.text, true);
  else if (r.evidence) openEvidence(r.evidence.id);
  else if (r.page) { buzz(35); $("caption").hidden = true; openPage(r.page, r.object.name, refresh); }
  else { caption(r.object.name, r.text); if (r.object.reaction?.move === "shake") shake(r.object.id); }
}

const available = (s: { required_item_id?: string | undefined }) => !s.required_item_id || inv().has(s.required_item_id);
function mark(id: string): Mark {
  const told = inv().case.suspects.find((s) => s.id === id)!.statements.filter(available), { heard, judged } = inv().state;
  return told.some((s) => !heard.includes(s.id)) ? "new" : told.every((s) => judged[s.id]) ? "done" : "talk";
}

function look() {
  const { state } = inv(), talking = !!document.querySelector("dialog.talk"), hidden = state.closed ? game.hiddenPage() : null;
  return {
    zoom: talking ? 1.22 : 1, shift: talking && !isPhone() ? 0.2 : 0, lift: !isPhone() ? 0 : talking ? 0.3 : bubble?.el.hidden === false ? -0.08 : 0, mark,
    visited: (id: string) => state.rooms.includes(id), off: (o: RoomObject) => inv().isOff(o),
    // Une fois l'affaire classée, la page du dossier 404 brille à son tour
    glint: (o: RoomObject) => { const id = o.clue_id ?? o.item_id; return id ? !inv().has(id) : o.id === hidden; },
  };
}
let shownTorch: boolean | null | undefined;
function moveTorch(): void {
  const lit = torchLit(), b = $("torch");
  if (lit === shownTorch && b.hidden === (lit === null)) return;
  shownTorch = lit; b.hidden = lit === null; b.setAttribute("aria-pressed", String(!!lit));
  const label = T(lit ? "hud.torch_off" : "hud.torch_on"); b.setAttribute("aria-label", label); b.title = `${label} (F)`;
}
function moveDots(): void {
  const { player, suspects, room_id } = game.scene!, map = $("map");
  if (map.hidden) return;
  map.querySelector(".me")!.setAttribute("transform", `translate(${player.x.toFixed(1)} ${player.y.toFixed(1)})`);
  for (const s of suspects) map.querySelector(`[data-who="${s.id}"]`)!.setAttribute("transform", `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`);
  for (const r of map.querySelectorAll("[data-room]")) r.toggleAttribute("data-here", r.getAttribute("data-room") === room_id);
}

/* Commandes communes à toute la page */
export function listen(): void {
  window.addEventListener("keydown", (e) => {
    if (!game.investigation || sheetOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (walkKey(e) || e.repeat) return;
    if (e.code === "KeyC") openNotebook(refresh);
    else if (e.code === "KeyQ") accuse(); // la touche A d'un clavier français
    else if (e.key.toLowerCase() === "m") openMap();
    else if (e.code === "KeyF") toggleTorch();
    else if (/^Digit[1-9]$/.test(e.code)) { const it = inv().evidence()[Number(e.code[5]) - 1]; if (it) openEvidence(it.id); }
    else if (e.code === "Escape") { e.preventDefault(); openSettings(); } // sinon la même touche referme aussitôt la fenêtre
  });
  const save = () => { if (game.investigation) game.commit(); };
  window.addEventListener("pagehide", save); document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
}

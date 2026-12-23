// L'écran de jeu : le plan, les commandes, la mini-carte et l'inventaire.
import type { Target } from "../../engine/scene.ts";
import { audio, calm, game, inv, reader, roomName, setBaseMusic, sheet, sheetOpen, T, toast, typeOut } from "../app.ts";
import { card } from "../documents.ts";
import { $, esc, fill, h, svg } from "../dom.ts";
import { buzz, isPhone, isTouch, touchStage } from "../device.ts";
import { coach } from "../guide.ts";
import { icon } from "../icons.ts";
import { loadCase } from "../images.ts";
import { View } from "../world/view.ts";
import type { Mark } from "../world/view.ts";
import { openAccuse, openClosing } from "./ending.ts";
import { openEvidence, openFound } from "./evidence.ts";
import { speak } from "../voice.ts";
import { openBriefing, openSettings } from "./menus.ts";
import { openNotebook } from "./notebook.ts";
import { openTalk } from "./talk.ts";

const MOVES: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const held = new Set<string>();
let bubble: ReturnType<typeof coach> | null = null;
let view: View | null = null, near: Target | null = null, ready = false, last = 0, loop = 0, odd = 0, hideCaption = 0;

export function openCase(id: string, replay = false): void {
  const v = replay ? game.replay(id) : game.open(id), fresh = v.state.elapsed_seconds === 0 && !v.state.met.length && !v.state.evidence.length;
  held.clear(); document.body.dataset.screen = "play";
  build(); setBaseMusic("explore"); enter(false);
  view = new View($<HTMLCanvasElement>("stage"), v.case);
  const mine = view, veil = $("veil"); ready = false;
  void loadCase(v.case, (share) => { veil.style.setProperty("--share", String(share)); }).then(() => { if (view !== mine) return; mine.repaint(); ready = true; last = performance.now(); veil.classList.add("gone"); setTimeout(() => veil.remove(), 500); });
  cancelAnimationFrame(loop); last = performance.now(); loop = requestAnimationFrame(frame);
  if (!game.save.persistent) toast("plain", h("p", {}, T("hud.saved_off")));
  if (v.state.closed) openClosing(refresh); else if (fresh) openBriefing();
}
export function leavePlay(): void { cancelAnimationFrame(loop); view = null; near = null; game.leave(); }

function build(): void {
  const c = inv().case; bubble = coach("map");
  const stage = h("canvas", { id: "stage", tabindex: "0", role: "application", "aria-label": T("hud.stage") });
  fill($("play"), stage,
    h("header", { class: "hud-top" }, h("button", { type: "button", class: "round", "aria-label": T("hud.menu"), title: T("hud.menu"), onclick: openSettings }, icon("menu")), h("div", { class: "place" }, h("small", {}, c.title), h("strong", { id: "room", "aria-live": "polite" })), h("button", { type: "button", class: "round", id: "mute", onclick: () => game.changeSettings({ muted: !game.settings.muted }) })),
    h("button", { type: "button", id: "map", class: "minimap", title: T("hud.map"), "aria-label": T("hud.map"), onclick: openMap }),
    h("button", { type: "button", id: "prompt", hidden: true, onclick: () => { if (near) act(near); stage.focus({ preventScroll: true }); } }),
    h("div", { id: "hover", hidden: true }), h("div", { id: "stick", hidden: true }, h("i")),
    bubble.el, h("div", { id: "caption", role: "status", hidden: true }),
    h("div", { id: "veil" }, h("p", {}, T("hud.loading")), h("i", {})),
    h("footer", { class: "hud-bottom" }, h("div", { class: "bag", id: "bag", role: "group", "aria-label": T("hud.inventory") }), h("div", { class: "hud-actions" }, h("button", { type: "button", class: "btn", id: "sack", onclick: openSack }), h("button", { type: "button", class: "btn", id: "notebook", onclick: () => openNotebook(refresh) }, icon("book"), T("hud.notebook"), h("kbd", {}, "C")), h("button", { type: "button", class: "btn accuse", id: "accuse", onclick: accuse }))));
  fill($("map"), svg(minimap()));
  controls(stage);
  refresh();
}
/** Souris : cliquer pour aller, maintenir pour être suivi, molette pour le zoom. Doigt : voir device.ts. */
function controls(stage: HTMLCanvasElement): void {
  let down: { x: number; y: number } | null = null, again = 0;
  const hover = $("hover"), mouse = (e: PointerEvent) => e.pointerType === "mouse" && game.settings.controls !== "keyboard" && !sheetOpen();
  const at = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const go = (x: number, y: number) => { const t = view!.pick(game.scene!, x, y); if (!t || !game.scene!.approach(t)) game.scene!.walkTo(view!.toMap(x, y)); return !!t; };
  stage.addEventListener("pointerdown", (e) => { if (e.button || !mouse(e)) return; if (go(at(e).x, at(e).y)) return; down = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", (e) => {
    if (!view || !mouse(e)) return;
    const p = at(e);
    if (down) { if (e.timeStamp - again > 160 && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 14) { again = e.timeStamp; game.scene!.walkTo(view.toMap(p.x, p.y)); } return; }
    const t = view.pick(game.scene!, p.x, p.y); stage.style.cursor = t ? "pointer" : ""; hover.hidden = !t || same(t, near);
    if (t) { hover.textContent = nameOf(t); hover.style.transform = `translate(${Math.min(p.x + 16, stage.clientWidth - hover.offsetWidth - 8)}px, ${p.y + 18}px)`; }
  });
  for (const x of ["pointerup", "pointercancel", "pointerleave"]) stage.addEventListener(x, () => { down = null; hover.hidden = true; });
  stage.addEventListener("wheel", (e) => { e.preventDefault(); view?.magnify(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
  stick = [0, 0];
  touchStage(stage, $("stick"), { tap: (x, y) => { if (go(x, y)) buzz(8); }, steer: (x, y) => { stick = [x, y]; }, pinch: (r) => view?.magnify(r) });
}
const same = (a: Target | null, b: Target | null) => !!a && a.kind === b?.kind && a.id === b.id;
const nameOf = (t: Target) => (t.kind === "suspect" ? inv().case.suspects : inv().case.rooms.flatMap((r) => r.objects)).find((x) => x.id === t.id)!.name;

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
let stick: [number, number] = [0, 0];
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
  if (!game.investigation) return;
  $("map").hidden = !game.settings.minimap;
  const m = $("mute"), label = T(game.settings.muted ? "hud.unmute" : "hud.mute"); fill(m, icon(game.settings.muted ? "mute" : "sound")); m.setAttribute("aria-label", label); m.title = label;
}
function enter(announce = true): void {
  const c = inv().case, r = c.rooms.find((x) => x.id === game.scene!.room_id)!;
  audio.setAmbience(r.sounds ?? c.ambience.sounds);
  if (announce) refresh();
}
function accuse(): void {
  if (inv().state.closed) { openClosing(refresh); return; }
  const a = inv().accusation();
  if (a.ready) openAccuse(refresh); else caption(null, T("hud.accuse_locked", { n: Math.max(1, a.needed - a.solved) }));
}
function caption(name: string | null, text: string, locked = false): void {
  const el = $("caption"), p = h("p");
  el.hidden = false; fill(el, name && h("strong", {}, locked && icon("lock"), name), p); clearTimeout(hideCaption); reader.stop(); speak(text);
  typeOut(p, text, () => { hideCaption = window.setTimeout(() => { el.hidden = true; }, 2500 + text.length * 45); });
}

function act(t: Target): void {
  held.clear(); stick = [0, 0]; game.scene!.stop(); buzz();
  if (t.kind === "suspect") { $("caption").hidden = true; openTalk(t.id, refresh); return; }
  const r = game.inspect(t.id);
  if (r.code === "found") { buzz(35); $("caption").hidden = true; openFound(r.object, r.evidence!, refresh); refresh(); }
  else if (r.code === "locked") caption(r.object.name, r.text, true);
  else if (r.evidence) openEvidence(r.evidence.id);
  else { caption(r.object.name, r.text); if (r.object.reaction?.move === "shake") view!.shake(r.object.id); }
}

const available = (s: { required_item_id?: string | undefined }) => !s.required_item_id || inv().has(s.required_item_id);
function mark(id: string): Mark {
  const told = inv().case.suspects.find((s) => s.id === id)!.statements.filter(available), { heard, judged } = inv().state;
  return told.some((s) => !heard.includes(s.id)) ? "new" : told.every((s) => judged[s.id]) ? "done" : "talk";
}

function frame(now: number): void {
  loop = requestAnimationFrame(frame);
  if (!view || !game.scene || !ready) return;
  const seconds = Math.min(0.1, (now - last) / 1000), paused = sheetOpen(), scene = game.scene;
  if (paused && ++odd % 3) return; // derrière une fenêtre, le décor peut tourner au ralenti
  last = now;
  if (!paused) {
    const d = [0, 0];
    if (game.settings.controls !== "pointer") for (const k of held) { d[0]! += MOVES[k]![0]; d[1]! += MOVES[k]![1]; }
    if (!d[0] && !d[1]) { d[0] = stick[0]; d[1] = stick[1]; }
    if (d[0] || d[1] || steering) scene.setInput(d[0]!, d[1]!);
    steering = !!(d[0] || d[1]);
    for (const e of game.tick(seconds)) { if (e.type === "room") enter(); if (e.type === "arrived" && e.target) act(e.target); }
  }
  if (!game.scene) return;
  near = sheetOpen() ? null : scene.nearby();
  const { state } = inv(), talking = !!document.querySelector("dialog.talk");
  view.draw(scene, { seconds, near, calm: calm(), zoom: talking ? 1.22 : 1, shift: talking && !isPhone() ? 0.2 : 0, lift: !isPhone() ? 0 : talking ? 0.3 : bubble?.el.hidden === false ? -0.08 : 0, mark, visited: (id) => state.rooms.includes(id), glint: (o) => { const id = o.clue_id ?? o.item_id; return !!id && !inv().has(id); }, off: (o) => inv().isOff(o) });
  prompt(); moveDots(); if (!paused) bubble?.update(); bubble?.el.classList.toggle("away", paused);
}
let steering = false, shown = "";
function prompt(): void {
  const el = $("prompt"), key = near ? near.kind + near.id : "";
  if (key !== shown) {
    shown = key; el.hidden = !near;
    if (near) { const talk = near.kind === "suspect", name = nameOf(near); $("hover").hidden = true; fill(el, icon(talk ? "talk" : "magnifier"), h("span", {}, h("small", {}, T(talk ? "hud.talk" : "hud.inspect")), name), h("kbd", {}, "E")); }
  }
  if (!near) return;
  if (isTouch()) { el.style.transform = ""; return; } // au doigt : un gros bouton toujours à la même place
  const o = near.kind === "object" ? inv().case.rooms.flatMap((r) => r.objects).find((x) => x.id === near!.id)! : null, s = o ? null : game.scene!.suspects.find((x) => x.id === near!.id)!;
  const at = o ? view!.toScreen(o.x + o.w / 2, o.y + o.h) : view!.toScreen(s!.x, s!.y + 0.35), w = $("play").clientWidth, half = el.offsetWidth / 2 + 8;
  // Sous la cible, sauf si le joueur s'y trouve : alors au-dessus
  const p = view!.toScreen(game.scene!.player.x, game.scene!.player.y), below = !(p.y > at.y - 30 && Math.abs(p.x - at.x) < half + 20), y = below ? at.y + 10 : (o ? view!.toScreen(0, o.y - 1).y : view!.toScreen(0, s!.y - 1.7).y) - el.offsetHeight - 6;
  el.style.transform = `translate(${Math.round(Math.min(w - half, Math.max(half, at.x)) - el.offsetWidth / 2)}px, ${Math.round(Math.max(70, y))}px)`;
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
    if (document.body.dataset.screen !== "play" || sheetOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    const button = (e.target as HTMLElement).closest?.("button, a, input");
    if (MOVES[e.code]) { held.add(e.code); e.preventDefault(); }
    else if (e.code === "KeyE" || (!button && (e.code === "Space" || e.code === "Enter"))) { e.preventDefault(); if (near && !e.repeat) act(near); }
    else if (e.repeat) return;
    else if (e.code === "KeyC") openNotebook(refresh);
    else if (e.code === "KeyQ") accuse(); // la touche A d'un clavier français
    else if (e.key.toLowerCase() === "m") openMap();
    else if (/^Digit[1-9]$/.test(e.code)) { const it = inv().evidence()[Number(e.code[5]) - 1]; if (it) openEvidence(it.id); }
    else if (e.code === "Escape") { e.preventDefault(); openSettings(); } // sinon la même touche referme aussitôt la fenêtre
  });
  window.addEventListener("keyup", (e) => held.delete(e.code));
  window.addEventListener("blur", () => held.clear());
  window.addEventListener("resize", () => view?.resize());
  const save = () => { if (game.investigation) game.commit(); };
  window.addEventListener("pagehide", save); document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
}

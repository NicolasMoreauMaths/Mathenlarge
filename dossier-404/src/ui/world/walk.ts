// Marcher sur un plan : clavier, souris ou doigt, l'étiquette de ce qui est à portée, et l'image à chaque instant.
// Sert aux enquêtes et au bureau du joueur.
import type { Scene, SceneEvent, Target } from "../../engine/scene.ts";
import type { Plan } from "../../schemas/case.ts";
import { calm, game, sheetOpen, T } from "../app.ts";
import type { TextKey } from "../app.ts";
import { buzz, isTouch, touchStage } from "../device.ts";
import { $, fill, h } from "../dom.ts";
import { icon } from "../icons.ts";
import { loadPlan } from "../images.ts";
import { View } from "./view.ts";
import type { Frame, Way } from "./view.ts";

const MOVES: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };

export type Walk = {
  plan: Plan; scene: Scene;
  /** le mot du bouton d'action et l'icône qui va avec */
  verb: (t: Target) => { word: TextKey; icon: Parameters<typeof icon>[0] };
  act: (t: Target) => void;
  tick: (seconds: number) => SceneEvent[];
  /** ce qui change dans l'image selon l'écran */
  look: () => Omit<Frame, "seconds" | "near" | "calm" | "effects" | "torch">;
  /** après chaque image */
  after?: (paused: boolean) => void;
  onroom?: () => void;
};
let now: Walk | null = null, view: View | null = null, near: Target | null = null, ready = false, last = 0, loop = 0, odd = 0, steering = false, shown = "";
let stick: [number, number] = [0, 0];
// La lampe de poche : elle suit la souris, sinon le regard du détective
let torch = true, angle = Math.PI / 2, aim: { x: number; y: number } | null = null;
const FACE = { down: Math.PI / 2, up: -Math.PI / 2, left: Math.PI, right: 0 };
const effects = () => game.settings.effects !== false;
// Les passages : une étiquette par passage, montrée quand on s'en approche ou que la souris passe dessus
const NEAR_WAY = 3.2;
let tags: { way: Way; el: HTMLButtonElement; state: string }[] = [], pointed: Way | null = null;
const held = new Set<string>();

/** Les éléments communs aux deux écrans, à placer dans la page avant d'appeler startWalk */
export function stageParts(label: TextKey): { stage: HTMLCanvasElement; parts: HTMLElement[]; veil: HTMLElement } {
  const stage = h("canvas", { id: "stage", tabindex: "0", role: "application", "aria-label": T(label) });
  return {
    stage, veil: h("div", { id: "veil" }, h("p", {}, T("hud.loading")), h("i", {})),
    parts: [h("button", { type: "button", id: "prompt", hidden: true, onclick: () => { if (near) act(near); stage.focus({ preventScroll: true }); } }), h("div", { id: "hover", hidden: true }), h("div", { id: "ways" }), h("div", { id: "stick", hidden: true }, h("i"))],
  };
}
export function startWalk(w: Walk): void {
  stopWalk(); now = w;
  const mine = view = new View($<HTMLCanvasElement>("stage"), w.plan), veil = $("veil");
  void loadPlan(w.plan, (share) => { veil.style.setProperty("--share", String(share)); }).then(() => { if (view !== mine) return; mine.repaint(); ready = true; last = performance.now(); veil.classList.add("gone"); setTimeout(() => veil.remove(), 500); });
  const stage = $<HTMLCanvasElement>("stage");
  tags = mine.ways.map((way) => ({ way, state: "", el: h("button", { type: "button", class: "way", hidden: true, onclick: () => { through(way); stage.focus({ preventScroll: true }); }, onpointerleave: () => { pointed = null; } }) }));
  fill($("ways"), tags.map((x) => x.el));
  controls(stage);
  last = performance.now(); loop = requestAnimationFrame(frame);
}
export function stopWalk(): void { cancelAnimationFrame(loop); view?.close(); now = null; view = null; aim = null; near = null; ready = false; shown = ""; held.clear(); stick = [0, 0]; tags = []; pointed = null; }
export const shake = (id: string): void => view?.shake(id);
/** null : pas de lampe ici */
export const torchLit = (): boolean | null => (view?.dark && view.lit ? torch : null);
export function toggleTorch(): void { if (torchLit() !== null) { torch = !torch; game.cue("click"); } }
export const walking = (): boolean => now !== null;

/** Souris : cliquer pour aller, maintenir pour être suivi, molette pour le zoom. Doigt : voir device.ts. */
function controls(stage: HTMLCanvasElement): void {
  let down: { x: number; y: number } | null = null, again = 0;
  const hover = $("hover"), mouse = (e: PointerEvent) => now && e.pointerType === "mouse" && game.settings.controls !== "keyboard" && !sheetOpen();
  const at = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const go = (x: number, y: number) => {
    const { scene } = now!, t = view!.pick(scene, x, y), way = t ? null : view!.pickWay(x, y);
    if (way) through(way); else if (!t || !scene.approach(t)) scene.walkTo(view!.toMap(x, y));
    return !!t || !!way;
  };
  stage.addEventListener("pointerdown", (e) => { if (e.button || !mouse(e)) return; if (go(at(e).x, at(e).y)) return; down = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") aim = at(e);
    if (!view || !mouse(e)) return;
    const p = at(e);
    if (down) { if (e.timeStamp - again > 160 && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 14) { again = e.timeStamp; now!.scene.walkTo(view.toMap(p.x, p.y)); } return; }
    const t = view.pick(now!.scene, p.x, p.y); pointed = t ? null : view.pickWay(p.x, p.y); stage.style.cursor = t || pointed ? "pointer" : ""; hover.hidden = !t || same(t, near);
    if (t) { hover.textContent = nameOf(t); hover.style.transform = `translate(${Math.min(p.x + 16, stage.clientWidth - hover.offsetWidth - 8)}px, ${p.y + 18}px)`; }
  });
  for (const x of ["pointerup", "pointercancel", "pointerleave"]) stage.addEventListener(x, (e) => { down = null; hover.hidden = true; if (x !== "pointerup" && !onTag((e as PointerEvent).relatedTarget)) pointed = null; });
  stage.addEventListener("wheel", (e) => { e.preventDefault(); view?.magnify(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
  touchStage(stage, $("stick"), { tap: (x, y) => { if (now && go(x, y)) buzz(8); }, steer: (x, y) => { stick = [x, y]; }, pinch: (r) => view?.magnify(r) });
}
/** La souris passe du passage à son étiquette : l'étiquette doit rester là, sinon on ne pourrait pas cliquer dessus */
const onTag = (to: EventTarget | null) => tags.some((x) => to instanceof Node && x.el.contains(to));
const same = (a: Target | null, b: Target | null) => !!a && a.kind === b?.kind && a.id === b.id;
const objects = () => now!.plan.rooms.flatMap((r) => r.objects);
const nameOf = (t: Target) => (t.kind === "suspect" ? now!.plan.suspects : objects()).find((x) => x.id === t.id)!.name;
/** Franchir un passage : on va se poser de l'autre côté. Vu de loin (ni d'un côté ni de l'autre), on va jusqu'au seuil. */
function through(d: Way): void {
  const { scene } = now!, to = d.rooms.find((id) => id !== scene.room_id), step = to && d.rooms.includes(scene.room_id) ? view!.side(d, to) : { x: 0, y: 0 };
  scene.walkTo({ x: d.x + 0.5 + step.x, y: d.y + 0.5 + step.y });
}
/** Les étiquettes des passages : « Aller vers » et le nom du lieu, posées sur le mur, à côté du passage */
function ways(paused: boolean): void {
  if (!tags.length) return;
  const { scene, plan } = now!, me = scene.player, visited = now!.look().visited, stage = view!.canvas, W = stage.clientWidth, H = stage.clientHeight;
  for (const x of tags) {
    const d = x.way, here = d.rooms.includes(scene.room_id), to = d.rooms.find((id) => id !== scene.room_id)!;
    // sur le seuil, l'étiquette n'apprend plus rien et cacherait la tête du détective
    const gap = Math.hypot(me.x - d.x - 0.5, me.y - d.y - 0.5), show = !paused && here && gap > 0.8 && (pointed === d || gap < NEAR_WAY), state = show ? to + visited(to) : "";
    if (state !== x.state) {
      x.state = state; x.el.hidden = !show;
      if (show) { const fresh = !visited(to); x.el.classList.toggle("fresh", fresh); fill(x.el, icon("door"), h("span", {}, h("small", {}, T(fresh ? "hud.way_new" : "hud.way")), plan.rooms.find((r) => r.id === to)!.name)); }
    }
    if (!show) continue;
    // Du côté du mur : sous un passage qui descend, au-dessus des autres. En bas de l'écran, les boutons prennent
    // la place : l'étiquette se range alors à droite du cadre, pour ne pas cacher le détective qui arrive.
    const out = view!.side(d, to), w = x.el.offsetWidth, hh = x.el.offsetHeight, floor = H - hh - 88, down = d.upright && out.y > 0;
    const under = view!.toScreen(d.x + 0.5, d.y + 1.12), over = view!.toScreen(d.x + 0.5, d.y - (d.upright ? 0.7 : 0.12)), beside = view!.toScreen(d.x + 1.18, d.y + 0.45);
    const aside = down && under.y > floor, top = aside ? beside.y - hh / 2 : down ? under.y : over.y - hh;
    const left = aside ? beside.x : d.upright ? over.x - w / 2 : out.x < 0 ? view!.toScreen(d.x + 1, 0).x - w : view!.toScreen(d.x, 0).x;
    let px = Math.min(W - w - 8, Math.max(8, left)), py = Math.min(floor, Math.max(68, top));
    // Sur un écran étroit, un nom long arriverait sur le détective : l'étiquette monte au-dessus de sa tête
    const man = view!.toScreen(me.x, me.y), u = view!.toScreen(me.x + 1, me.y).x - man.x, head = man.y - 1.4 * u;
    if (px < man.x + 0.4 * u && px + w > man.x - 0.4 * u && py < man.y && py + hh > head && head - hh >= 68) py = head - hh;
    // Le bouton « Inspecter » ou « Parler à » garde sa place : l'étiquette passe au-dessus, ou à sa gauche s'il n'y a pas de place
    if (near) { const b = $("prompt").getBoundingClientRect(), s = stage.getBoundingClientRect(), bx = b.left - s.left, by = b.top - s.top; if (px < bx + b.width + 6 && px + w > bx - 6 && py < by + b.height + 6 && py + hh > by - 6) { if (by - hh - 8 >= 68) py = by - hh - 8; else px = Math.max(8, bx - w - 8); } }
    x.el.style.transform = `translate(${Math.round(px)}px, ${Math.round(py)}px)`;
  }
}
function act(t: Target): void { held.clear(); stick = [0, 0]; now!.scene.stop(); buzz(); now!.act(t); }

function frame(time: number): void {
  loop = requestAnimationFrame(frame);
  if (!view || !now || !ready) return;
  const seconds = Math.min(0.1, Math.max(0, (time - last) / 1000)), paused = sheetOpen(), w = now, { scene } = w;
  if (paused && ++odd % 3) return; // derrière une fenêtre, le décor peut tourner au ralenti
  last = time;
  if (!paused) {
    const d = [0, 0];
    if (game.settings.controls !== "pointer") for (const k of held) { d[0]! += MOVES[k]![0]; d[1]! += MOVES[k]![1]; }
    if (!d[0] && !d[1]) { d[0] = stick[0]; d[1] = stick[1]; }
    if (d[0] || d[1] || steering) scene.setInput(d[0]!, d[1]!);
    steering = !!(d[0] || d[1]);
    for (const e of w.tick(seconds)) { if (e.type === "room") w.onroom?.(); if (e.type === "arrived" && e.target) act(e.target); }
  }
  if (now !== w) return; // on vient de changer d'écran
  near = sheetOpen() ? null : scene.nearby();
  if (!paused) view.adapt(seconds);
  const me = scene.player, to = aim && view.toMap(aim.x, aim.y), want = to && Math.hypot(to.x - me.x, to.y - me.y) > 0.4 ? Math.atan2(to.y - me.y, to.x - me.x) : FACE[me.facing];
  angle += Math.atan2(Math.sin(want - angle), Math.cos(want - angle)) * (calm() ? 1 : 1 - Math.exp(-11 * seconds));
  view.draw(scene, { ...w.look(), seconds, near, calm: calm(), effects: effects(), torch: view.dark && torch ? angle : null });
  prompt(); ways(paused); w.after?.(paused);
}
function prompt(): void {
  const el = $("prompt"), key = near ? near.kind + near.id : "", { scene } = now!;
  if (key !== shown) {
    shown = key; el.hidden = !near;
    if (near) { const v = now!.verb(near); $("hover").hidden = true; fill(el, icon(v.icon), h("span", {}, h("small", {}, T(v.word)), nameOf(near)), h("kbd", {}, "E")); }
  }
  if (!near) return;
  if (isTouch()) { el.style.transform = ""; return; } // au doigt : un gros bouton toujours à la même place
  const o = near.kind === "object" ? objects().find((x) => x.id === near!.id)! : null, s = o ? null : scene.suspects.find((x) => x.id === near!.id)!;
  const at = o ? view!.toScreen(o.x + o.w / 2, o.y + o.h) : view!.toScreen(s!.x, s!.y + 0.35), w = $("play").clientWidth, half = el.offsetWidth / 2 + 8;
  // Sous la cible, sauf si le joueur s'y trouve : alors au-dessus
  const p = view!.toScreen(scene.player.x, scene.player.y), below = !(p.y > at.y - 30 && Math.abs(p.x - at.x) < half + 20), y = below ? at.y + 10 : (o ? view!.toScreen(0, o.y - 1).y : view!.toScreen(0, s!.y - 1.7).y) - el.offsetHeight - 6;
  el.style.transform = `translate(${Math.round(Math.min(w - half, Math.max(half, at.x)) - el.offsetWidth / 2)}px, ${Math.round(Math.max(70, y))}px)`;
}

/** Une touche appuyée pendant la marche ; true si elle a servi à marcher ou à agir */
export function walkKey(e: KeyboardEvent): boolean {
  if (MOVES[e.code]) { held.add(e.code); e.preventDefault(); return true; }
  const button = (e.target as HTMLElement).closest?.("button, a, input");
  if (e.code !== "KeyE" && (button || (e.code !== "Space" && e.code !== "Enter"))) return false;
  e.preventDefault(); if (near && !e.repeat) act(near);
  return true;
}
export function listenWalk(): void {
  window.addEventListener("keyup", (e) => held.delete(e.code));
  window.addEventListener("blur", () => held.clear());
  window.addEventListener("resize", () => view?.resize());
}

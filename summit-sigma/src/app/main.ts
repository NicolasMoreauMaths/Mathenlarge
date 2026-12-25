// Point d'entrée : charge les images, relie les scènes, les menus et le son, et fait tourner la boucle.
import contentJson from "virtual:content";
import type { Content } from "../content/types.ts";
import { siteXp } from "../engine/achievements.ts";
import { AudioEngine, followFocus } from "../engine/audio/audio-engine.ts";
import { resetProfile } from "../engine/profile.ts";
import type { FaceRef } from "../engine/profile.ts";
import { browserStore, SaveStorage } from "../engine/storage.ts";
import type { Store } from "../engine/storage.ts";
import { type Ctx, fit, loadArt, sheet, view } from "./art.ts";
import { Controls, touchPad } from "./controls.ts";
import type { Nav } from "./controls.ts";
import { MapScene } from "./map.ts";
import { hush, Menus, toast } from "./menus.ts";
import { hole, Play } from "./play.ts";
import { TitleScene } from "./title.ts";

declare const ESSAI: boolean;
declare const FILES: Record<string, string> | null;
declare global { interface Window { mlXpAteliers?: { crediter(game: string, wins: Record<string, number>): number } } }

const content = contentJson as unknown as Content, root = document.getElementById("menus")!, screen = document.getElementById("ecran") as HTMLCanvasElement;
/** La version d'essai a sa propre partie : elle n'abîme jamais la vraie. */
const own = (s: Store | null): Store | null => (s && ESSAI ? { getItem: (k) => s.getItem(`essai:${k}`), setItem: (k, v) => s.setItem(`essai:${k}`, v), removeItem: (k) => s.removeItem(`essai:${k}`) } : s);
const save = new SaveStorage(content, own(browserStore())); let profile = save.load().profile;
const audio = new AudioEngine(content.audio, profile.settings), controls = new Controls(), pad = touchPad(controls, document.body), wide = matchMedia("(prefers-reduced-motion: reduce)");
const calm = () => profile.settings.reduced_motion === "on" || (profile.settings.reduced_motion === "auto" && wide.matches);
const credit = () => { if (!ESSAI) window.mlXpAteliers?.crediter("summit-sigma", siteXp(content, profile)); };
followFocus(audio);

type Where = "title" | "map" | "play" | "summit";
let where: Where = "title", play: Play | null = null, map!: MapScene, title!: TitleScene, buf = sheet(640, 352), known: string[] = [];
/** Passage d'une scène à l'autre : le décor se referme en rond, puis se rouvre. */
let wipe: { t: number; x: number; y: number; then: (() => void) | null } | null = null;
const HALF = 18;
function change(x: number, y: number, then: () => void): void { if (wipe?.then) return; if (calm()) { then(); return; } wipe = { t: 0, x, y, then }; }

const menus = new Menus({
  root, content, profile: () => profile, free: ESSAI, device: () => controls.device, sound: (c) => { audio.unlock(); audio.cue(c); },
  changed: () => { audio.setSettings(profile.settings); audio.setSpeed(profile.settings.assist["game-speed"] / 100); play?.refresh(); save.save(profile); },
  reset: (keep) => { profile = resetProfile(content, profile, keep); save.clearGhosts(); save.save(profile); menus.clear(); toTitle(); },
});
const bar = document.getElementById("barre")!;
const full = document.documentElement.requestFullscreen ? () => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); } : null;

function toTitle(): void { where = "title"; play = null; title.summit = false; title.back(); audio.setSpeed(1); audio.playMenu(); setup(); menus.title({ onPlay: () => { menus.clear(); title.leave(); audio.cue("dash"); setTimeout(() => change(view.w * 0.8, view.h - 60, () => toMap()), calm() ? 0 : 260); }, onFull: full }); }
function toMap(spot?: Parameters<MapScene["goTo"]>[0]): void { menus.clear(); where = "map"; play = null; audio.setSpeed(1); map.goTo(spot ?? profile.resume); audio.playMenu(); setup(); }
function start(at: FaceRef, room?: string): void {
  menus.clear(); const wins: string[] = []; known = Menus.opened(content, profile); where = "play";
  play = new Play({ content, profile, save, audio, controls, calm, free: ESSAI, onAchievement: (a) => { wins.push(a.name); toast(a.name, a.site_xp); credit(); }, onEnd: (s, rooms) => {
    const at2 = { chapter: s.chapter, face: s.face }, opened = Menus.opened(content, profile).filter((n) => !known.includes(n)), end = content.chapters.at(-1)!;
    const recap = () => { toMap({ ...at2, room: content.chapters.find((c) => c.id === s.chapter)!.faces.find((f) => f.id === s.face)!.rooms.at(-1)!.id }); menus.summary(s, rooms, { opened, wins, onAgain: () => change(view.w / 2, view.h / 2, () => start(at2)), onMap: () => { menus.clear(); if (opened.length && s.face === "a") map.flip(1); } }); setup(); };
    if (s.chapter === end.id && s.face === "a") { where = "summit"; play = null; title.summit = true; audio.playMenu(); setup(); menus.summit(() => change(view.w / 2, view.h / 2, recap)); } else recap();
    hush(); save.save(profile); wipe = { t: HALF, x: view.w / 2, y: view.h / 2, then: null };
  } }, at, room);
  audio.setSpeed(profile.settings.assist["game-speed"] / 100); setup();
}
function pause(): void {
  if (!play || menus.open || wipe?.then) return;
  const c = play.climb; controls.release(); audio.setWaiting(true); audio.cue("menu-ok");
  menus.pause({ room: c.room.name, deaths: c.deaths, onResume: () => { controls.release(); audio.setWaiting(play?.waiting ?? false); setup(); }, onRetry: () => play?.retry(), onLeave: () => { const s = { ...c.at, room: c.room.id }; save.save(profile); change(view.w / 2, view.h / 2, () => toMap(s)); } });
  setup();
}
/** Boutons de coin et boutons tactiles, selon la scène. */
function setup(): void {
  document.body.dataset.scene = where; pad.show(where === "play" && !menus.open);
  for (const b of bar.querySelectorAll<HTMLElement>("[data-dans]")) b.hidden = !b.dataset.dans!.includes(where);
}
for (const b of bar.querySelectorAll<HTMLElement>("button")) b.addEventListener("click", () => {
  audio.unlock(); const a = b.dataset.action; b.blur();
  if (a === "pause") return pause();
  audio.cue("menu-ok");
  if (a === "titre") change(view.w / 2, view.h / 2, toTitle); if (a === "carnet") menus.notebook(); if (a === "reglages") menus.settings(); if (a === "plein") full?.();
});
if (!full) bar.querySelector<HTMLElement>("[data-action=plein]")?.remove();

const NAV: Record<string, Nav> = { left: "left", right: "right", up: "up", down: "down", jump: "ok", pause: "back" };
controls.onPress = (a, from) => {
  audio.unlock();
  if (menus.open) { const n = a === "dash" && from === "pad" ? "back" : NAV[a]; if (n && !(from === "key" && a === "jump" && document.activeElement instanceof HTMLButtonElement)) menus.nav(n); else if (n) (document.activeElement as HTMLElement).click(); return; }
  if (where === "play") { if (a === "pause") pause(); if (a === "retry") play?.retry(); return; }
  if (where === "map" && NAV[a] && !wipe) map.nav(NAV[a]);
};
addEventListener("keydown", (e) => { if (e.code !== "Enter" && e.code !== "NumpadEnter") return; audio.unlock(); if (!menus.open && where === "map" && !wipe) { e.preventDefault(); map.nav("ok"); } });
// La barre d'espace valide déjà le bouton choisi : on évite le double clic du navigateur.
addEventListener("keyup", (e) => { if (e.code === "Space" && e.target instanceof HTMLButtonElement) e.preventDefault(); });
const spot = (e: PointerEvent): [number, number] => { const r = screen.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * view.w, ((e.clientY - r.top) / r.height) * view.h]; };
screen.addEventListener("pointerdown", (e) => { audio.unlock(); if (where === "map" && !menus.open && !wipe) map.point(...spot(e), true); });
screen.addEventListener("pointermove", (e) => { screen.style.cursor = where === "map" && map.point(...spot(e), false) ? "pointer" : where === "play" ? "none" : ""; });
addEventListener("pointerdown", () => audio.unlock());
addEventListener("blur", () => { if (where === "play" && play && !play.waiting) pause(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) save.save(profile); });
addEventListener("contextmenu", (e) => { if (e.target === screen) e.preventDefault(); });

// ── Taille ─────────────────────────────────────────────────────
function resize(): void {
  const w = innerWidth, h = innerHeight, dpr = Math.min(3, devicePixelRatio || 1); fit(w, h);
  const css = Math.max(w / view.w, h / view.h), k = Math.max(1, Math.min(5, Math.ceil(css * dpr - 0.05)));
  buf = sheet(view.w, view.h); screen.width = view.w * k; screen.height = view.h * k;
  screen.style.width = `${view.w * css}px`; screen.style.height = `${view.h * css}px`; screen.style.left = `${(w - view.w * css) / 2}px`; screen.style.top = `${(h - view.h * css) / 2}px`;
  document.documentElement.style.fontSize = `${Math.min(w / 640, h / 352) * 7.5}px`;
}
addEventListener("resize", resize);

function draw(g: Ctx): void {
  if (where === "play" && play) play.draw(g); else if (where === "map") map.draw(g, menus.open); else title.draw(g);
  if (wipe) { const k = wipe.t < HALF ? 1 - wipe.t / HALF : (wipe.t - HALF) / HALF; hole(g, wipe.x, wipe.y, k * k, "#120B26"); }
}
function tick(): void {
  if (wipe) { wipe.t++; if (wipe.t === HALF) { const f = wipe.then; wipe.then = null; wipe.x = view.w / 2; wipe.y = view.h / 2; f?.(); } if (wipe && wipe.t >= HALF * 2) wipe = null; if (where === "play") return; }
  if (where === "play") { if (!menus.open) play?.tick(); } else if (where === "map") map.tick(); else title.tick();
}
let last = 0, due = 0;
/** Pas fixe : la vitesse du jeu ne dépend jamais de l'écran (60, 120 ou 144 Hz). Après un gel, on ne rattrape pas. */
function frame(now: number): void {
  const speed = where === "play" && !wipe ? profile.settings.assist["game-speed"] / 100 : 1;
  due = Math.min(due + ((now - last) / 1000) * 60 * speed, 5); last = now; controls.poll(); document.body.classList.toggle("menu", menus.open);
  for (; due >= 1; due--) tick();
  buf.g.setTransform(1, 0, 0, 1, 0, 0); buf.g.globalAlpha = 1; buf.g.imageSmoothingEnabled = false; draw(buf.g);
  const g = screen.getContext("2d")!; g.imageSmoothingEnabled = false; g.drawImage(buf.c, 0, 0, screen.width, screen.height);
  requestAnimationFrame(frame);
}

try {
  await loadArt((p) => FILES?.[p] ?? `public/${p}`);
  title = new TitleScene(calm);
  map = new MapScene({ content, profile: () => profile, calm, free: ESSAI, onPlay: (s) => { audio.cue("menu-ok"); change(view.w / 2, view.h / 2, () => start(s, s.room)); }, onMove: () => audio.cue("menu-move"), onStep: () => audio.cue("menu-move"), onBack: () => { audio.cue("menu-back"); change(view.w / 2, view.h / 2, toTitle); } });
  resize(); credit(); toTitle(); document.body.classList.add("pret"); requestAnimationFrame((t) => { last = t; frame(t); });
} catch (e) { document.getElementById("attente")!.textContent = "Le jeu n'a pas pu se charger. Recharge la page."; throw e; }
Object.assign(globalThis, { summit: { get play() { return play; }, get where() { return where; }, get map() { return map; }, menus, start, toMap, audio, controls, get profile() { return profile; } } });
if (!ESSAI && "serviceWorker" in navigator && location.protocol.startsWith("http")) void navigator.serviceWorker.register("sw.js").catch(() => {});

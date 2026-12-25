// Point d'entrée : charge les images, relie la partie, les menus et le son, et fait tourner la boucle.
import contentJson from "virtual:content";
import type { Content } from "../engine/load.ts";
import { AudioEngine, followFocus } from "../engine/audio/audio-engine.ts";
import { browserStore, Keeper, newSave } from "../engine/save.ts";
import controlsJson from "../data/controls.json";
import { fit, loadArt, sheet, view } from "./art.ts";
import { ACTIONS, Controls, touchPad } from "./controls.ts";
import type { ActionId, Nav } from "./controls.ts";
import { Game } from "./game.ts";
import { Ui } from "./ui.ts";

declare const ESSAI: boolean;
declare const FILES: Record<string, string> | null;

const content = contentJson as unknown as Content, root = document.getElementById("menus")!, screen = document.getElementById("ecran") as HTMLCanvasElement, bar = document.getElementById("barre")!;
const keeper = new Keeper(browserStore(), ESSAI ? "essai:treize-noeuds" : "treize-noeuds:partie"), controls = new Controls(), pad = touchPad(controls, document.body), still = matchMedia("(prefers-reduced-motion: reduce)");
let save = keeper.load(), game!: Game, playing = false, buf = sheet(640, 352);
const levels = () => ({ music_volume: save.settings.music, sfx_volume: save.settings.sfx, ambience_volume: save.settings.wind, muted: false }), audio = new AudioEngine(content.audio, levels());
followFocus(audio);
const keyName = (a: string): string => { const m = controls.device === "pad" ? controlsJson.pad_names : controls.device === "touch" ? controlsJson.touch_names : null; return m ? m[a as ActionId] : ACTIONS.find((x) => x.id === a)!.keys[0]!; };
const ui = new Ui({ root, story: content.story, key: keyName, sound: (c) => { audio.unlock(); audio.cue(c === "page" ? "berry-flown" : c); } });
const full = bar.querySelector<HTMLElement>("[data-action=plein]")!;
const store = () => keeper.save(save), setup = () => { pad.show(playing && !ui.open); for (const b of bar.querySelectorAll<HTMLElement>("[data-action=pause]")) b.hidden = !playing; full.hidden = playing; };

function open(): Game { return new Game({ content, save, store, audio, controls, ui, calm: () => save.settings.calm || still.matches, onEnd: (flies) => { playing = false; setup(); setTimeout(() => ui.end(flies, () => { ui.clear(); save.fire = ""; title(); }), 1400); } }); }
const settings = () => ui.settings({ values: save.settings, keys: ACTIONS, changed: () => { audio.setSettings(levels()); store(); } });
function title(): void {
  playing = false; ui.hint(""); if (save.done) save = { ...newSave(save.settings), done: false }; game = open(); game.music(true); setup();
  ui.title({ saved: save.seen.length > 0, start, settings, restart: () => { save = newSave(save.settings); store(); game = open(); game.music(true); start(); } });
}
function start(): void { controls.release(); playing = true; setup(); }
function pause(): void {
  if (!playing || ui.open) return;
  controls.release(); audio.cue("menu-ok"); playing = false; const back = () => { controls.release(); playing = true; setup(); };
  ui.pause({ resume: back, settings, book: () => ui.book(game.letters, save.choices), home: () => { store(); ui.clear(); title(); } }); setup();
}
bar.querySelector("[data-action=pause]")!.addEventListener("click", (e) => { (e.currentTarget as HTMLElement).blur(); audio.unlock(); pause(); });
if (document.documentElement.requestFullscreen) full.addEventListener("click", () => { full.blur(); if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); }); else full.remove();

const NAV: Partial<Record<ActionId, Nav>> = { left: "left", right: "right", up: "up", down: "down", jump: "ok", rope: "ok", pause: "back" };
controls.onPress = (a, from) => {
  audio.unlock(); ui.redraw();
  if (!ui.open) { if (a === "pause") pause(); return; }
  const n = a === "dash" && from === "pad" ? "back" : NAV[a]; if (!n) return;
  ui.nav(n); controls.read();
};
addEventListener("keydown", (e) => { if (e.code !== "Enter" && e.code !== "NumpadEnter") return; audio.unlock(); if (ui.open && !e.repeat && !(document.activeElement instanceof HTMLButtonElement)) ui.nav("ok"); });
// La barre d'espace valide déjà le bouton choisi : on évite le double clic du navigateur.
addEventListener("keyup", (e) => { if (e.code === "Space" && e.target instanceof HTMLButtonElement) e.preventDefault(); });
addEventListener("pointerdown", () => audio.unlock());
addEventListener("blur", () => pause());
document.addEventListener("visibilitychange", () => { if (document.hidden) store(); });
addEventListener("contextmenu", (e) => { if (e.target === screen) e.preventDefault(); });

function resize(): void {
  const w = innerWidth, h = innerHeight, dpr = Math.min(3, devicePixelRatio || 1); fit(w, h);
  const css = Math.max(w / view.w, h / view.h), k = Math.max(1, Math.min(5, Math.ceil(css * dpr - 0.05)));
  buf = sheet(view.w, view.h); screen.width = view.w * k; screen.height = view.h * k;
  screen.style.width = `${view.w * css}px`; screen.style.height = `${view.h * css}px`; screen.style.left = `${(w - view.w * css) / 2}px`; screen.style.top = `${(h - view.h * css) / 2}px`;
  document.documentElement.style.fontSize = `${Math.min(w / 640, h / 352) * 7.5}px`;
}
addEventListener("resize", resize);

let last = 0, due = 0;
/** Pas fixe : la vitesse du jeu ne dépend jamais de l'écran (60, 120 ou 144 Hz). Après un gel, on ne rattrape pas. */
function frame(now: number): void {
  due = Math.min(due + ((now - last) / 1000) * 60, 5); last = now; controls.poll();
  for (; due >= 1; due--) if (playing) game.tick(); else { game.clock++; game.fx.tick(); ui.tick(); }
  const g = buf.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; game.draw(g);
  document.body.classList.toggle("scene", playing && game.busy); pad.show(playing && !ui.open && !game.busy, game.aim?.ring.data.genre ?? null);
  const s = screen.getContext("2d")!; s.imageSmoothingEnabled = false; s.drawImage(buf.c, 0, 0, screen.width, screen.height);
  requestAnimationFrame(frame);
}
try {
  await loadArt((p) => FILES?.[p] ?? `public/${p}`);
  resize(); title(); document.body.classList.add("pret"); requestAnimationFrame((t) => { last = t; frame(t); });
} catch (e) { document.getElementById("attente")!.textContent = "Le jeu n'a pas pu se charger. Recharge la page."; throw e; }
Object.assign(globalThis, { noeuds: { get game() { return game; }, get save() { return save; }, ui, audio, controls, start, open: (f: string, seen: string[]) => { save.fire = f; save.seen = seen; ui.clear(); game = open(); game.music(true); start(); } } });
if (!ESSAI && "serviceWorker" in navigator && location.protocol.startsWith("http")) void navigator.serviceWorker.register("sw.js").catch(() => {});

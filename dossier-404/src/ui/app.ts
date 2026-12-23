// Ce que tous les écrans partagent : le contenu, le jeu, le son, les mots, les fenêtres.
import encoded from "virtual:content";
import { AudioEngine } from "../audio/engine.ts";
import { Reader } from "../audio/reader.ts";
import type { Content } from "../content/validate.ts";
import { Game } from "../engine/game.ts";
import type { MusicScreen } from "../schemas/audio.ts";
import type { Case } from "../schemas/case.ts";
import type { Statement } from "../schemas/statement.ts";
import type texts from "../data/texts.json";
import { h, nb } from "./dom.ts";
import { icon } from "./icons.ts";

export type TextKey = keyof typeof texts;
export const content = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)))) as Content;

/** Le mot de l'interface ; avec un nombre {n}, choisit entre « un | plusieurs » */
export function T(key: TextKey, values: Record<string, string | number> = {}): string {
  const forms = content.texts[key]!.split(" | "), text = forms.length > 1 && !(typeof values.n === "number" && values.n < 2) ? forms[1]! : forms[0]!;
  return nb(text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? "")));
}

const KEY = "dossier404.v1.settings";
function storage(): Storage | null { try { const s = window.localStorage; s.getItem(KEY); return s; } catch { return null; } }
const store = storage(), first = !store?.getItem(KEY);
export const game = new Game(content, store);
if (first && matchMedia("(prefers-reduced-motion: reduce)").matches) game.changeSettings({ reduced_motion: true });
export const audio = new AudioEngine(content.audio);
export const reader = new Reader(content.voices);
export const inv = () => game.investigation!;
export const calm = () => game.settings.reduced_motion;

/* ── Fenêtres ── */
export type Sheet = { el: HTMLDialogElement; close: () => void };
const open: { el: HTMLDialogElement; music: MusicScreen | null }[] = [];
let base: MusicScreen = "title";
export const sheetOpen = () => open.length > 0;
export function setBaseMusic(screen: MusicScreen): void { base = screen; refreshMusic(); }
function refreshMusic(): void { audio.setMusic([...open].reverse().find((s) => s.music)?.music ?? base, game.investigation?.case.ambience.music_mood); }

/** Une fenêtre par-dessus le jeu. Échap, la croix ou un clic à côté la ferment. */
export function sheet(name: string, label: string, body: Node[], options: { music?: MusicScreen; onclose?: () => void; closable?: boolean } = {}): Sheet {
  const closable = options.closable ?? true;
  const el = h("dialog", { class: "sheet " + name, "aria-label": label }, h("div", { class: "sheet-body" }, closable && h("button", { class: "x", type: "button", "aria-label": T("common.close"), onclick: () => close() }, icon("close")), body));
  const entry = { el, music: options.music ?? null };
  let closed = false;
  const close = () => { if (closed) return; closed = true; reader.stop(); open.splice(open.indexOf(entry), 1); el.close(); el.remove(); placeToasts(); refreshMusic(); options.onclose?.(); };
  el.addEventListener("cancel", (e) => { e.preventDefault(); if (closable) close(); });
  el.addEventListener("close", close);
  let down: EventTarget | null = null;
  el.addEventListener("pointerdown", (e) => { down = e.target; });
  el.addEventListener("click", (e) => { if (closable && e.target === el && down === el) close(); });
  reader.stop();
  document.body.append(el); open.push(entry); el.showModal(); placeToasts(); refreshMusic();
  return { el, close };
}
export function closeSheets(): void { for (const s of [...open].reverse()) s.el.dispatchEvent(new Event("close")); }

/* ── Annonces ── */
const toasts = h("div", { class: "toasts", role: "status", "aria-live": "polite" });
/** Les annonces doivent rester au-dessus de la fenêtre ouverte */
function placeToasts(): void { (open.at(-1)?.el ?? document.body).append(toasts); }
export function toast(className: string, ...children: (Node | string)[]): void {
  const el = h("div", { class: "toast " + className }, children);
  if (!toasts.isConnected) placeToasts();
  toasts.append(el);
  setTimeout(() => { el.classList.add("leaving"); setTimeout(() => el.remove(), 400); }, 5200);
}

/* ── Texte qui s'écrit ── */
const SPEED = { slow: 26, normal: 48, fast: 95 };
/** Écrit le texte lettre à lettre ; appeler le résultat pour tout montrer d'un coup */
export function typeOut(el: HTMLElement, text: string, done: () => void = () => {}): () => void {
  const full = nb(text), { typewriter, text_speed } = game.settings;
  let i = 0, timer = 0;
  // Le texte entier est là dès le départ (lecteurs d'écran, mise en page stable) : on découvre seulement la suite
  const shown = h("span"), rest = h("span", { class: "untyped" }, full);
  el.replaceChildren(shown, rest);
  const finish = () => { if (i < 0) return; i = -1; cancelAnimationFrame(timer); el.replaceChildren(full); done(); };
  if (!typewriter) { finish(); return finish; }
  let last = performance.now(), due = 0;
  const step = (now: number) => {
    if (!el.isConnected) return;
    due += ((now - last) / 1000) * SPEED[text_speed]; last = now;
    if (due >= 1) { i = Math.min(full.length, i + Math.floor(due)); due %= 1; shown.textContent = full.slice(0, i); rest.textContent = full.slice(i); if (!reader.reading) game.cue("type"); }
    if (i >= full.length) finish(); else timer = requestAnimationFrame(step);
  };
  timer = requestAnimationFrame(step);
  return finish;
}

/* ── Nombres ── */
export function value(v: number, unit: string, decimals = 2): string {
  if (unit === "heure") return nb(`${Math.floor(v / 60)} h ${String(Math.round(v % 60)).padStart(2, "0")}`);
  const n = v.toLocaleString("fr-FR", { maximumFractionDigits: decimals }).replace(/[\u202f\u00a0 ]/g, "\u00a0").replace("-", "−");
  return unit ? n + (unit === "°" ? "" : "\u00a0") + unit : n;
}
/** Ce que le suspect affirme, et ce que l'on trouve */
export function compare(s: Statement): { claim: string; actual: string } {
  const { exact, claim } = inv().statements.get(s.id)!, m = s.math_check, said = value(claim, m.unit, m.answer_decimals);
  return { claim: m.relation === "=" ? said : T(m.relation === "<=" ? "compare.most" : "compare.least", { v: said }), actual: value(exact, m.unit, m.answer_decimals) };
}
export const roomName = (c: Case, id: string) => c.rooms.find((r) => r.id === id)!.name;

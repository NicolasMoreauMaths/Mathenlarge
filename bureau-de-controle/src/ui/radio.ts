// La radio, posée sur le bureau : elle suit la caméra ; un clic la prend en
// main pour régler la station et le volume.

import type { Settings } from "../schemas/save.ts";
import type { Content } from "../content/types.ts";
import { picture } from "../scene/decor.ts";
import { fill, h, reducedMotion } from "./dom.ts";
import { STATIONS, sound } from "./sound.ts";

/** Une place : coin en haut à gauche, échelle, angle. */
type Place = { x: number; y: number; z: number; r: number };
const W = 600, H = 430;
const dial = (mhz: number) => ((mhz - 86.6) / 21.4) * 100;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export type Radio = {
  parts: HTMLElement[];
  /** `t` : 0 au guichet, 1 penché sur la table */
  follow: (t: number) => void;
  replace: (places: () => { desk: Place; table: Place; hand: Place }, animate?: boolean) => void;
  putDown: () => void;
  /** le mode d'emploi, dit une seule fois */
  hint: (say?: (text: string) => void) => void;
  take: () => void;
  refresh: () => void;
  destroy: () => void;
};

export function createRadio(content: Content, settings: () => Settings, change: (part: Partial<Settings>) => void): Radio {
  const t = content.texts.radio, img = (name: string, cls = "") => h("img", { src: picture(name), alt: "", draggable: "false", class: cls });
  const marks = h("span", { class: "marks" }, STATIONS.map((s) => h("i", { style: `left:${dial(s.mhz)}%` })));
  const needle = img("aiguille", "needle"), label = h("b", {});
  const knob = (name: string, max: number, min = 1) => h("button", { type: "button", class: "knob", role: "slider", "aria-label": name, "aria-valuemin": min, "aria-valuemax": max }, h("span", {}, img("repere")));
  const window_ = h("button", { type: "button", class: "dial", tabindex: "-1", "aria-hidden": "true" }, marks, needle, label);
  const station = knob(t.station, STATIONS.length), volume = knob(t.volume, 100, 0);
  station.classList.add("station"); volume.classList.add("volume");
  const power = h("button", { type: "button", class: "power", "aria-label": t.power }, img("touche-0"), img("touche-1"));
  const take = h("button", { type: "button", class: "take", onclick: () => hold(true) }), back = h("button", { type: "button", class: "tag", onclick: () => hold(false) }, t.put_down);
  const lit = img("radio-on", "lit");
  const el = h("div", { class: "radio", role: "group", "aria-label": t.label }, img("radio-off", "off"), lit, window_, station, power, volume,
    h("p", { class: "engraved", style: "left:55.7%" }, t.station), h("p", { class: "engraved", style: "left:68.4%" }, t.power), h("p", { class: "engraved", style: "left:81%" }, t.volume), take, back);
  const veil = h("div", { class: "veil", onclick: () => hold(false) }), says = h("p", { class: "radio-says", "aria-live": "polite" });
  let held = false, at = 0, last = "", places: (() => { desk: Place; table: Place; hand: Place }) | null = null, timer = 0, gone = false;

  function pose(animate = false) {
    if (!places) return;
    const { desk: a, table: b, hand } = places(), p = held ? hand : { x: a.x + (b.x - a.x) * at, y: a.y + (b.y - a.y) * at, z: a.z * (b.z / a.z) ** at, r: a.r + (b.r - a.r) * at };
    const s = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${p.z.toFixed(4)}) rotate(${p.r.toFixed(2)}deg)`;
    if (s !== last) { el.classList.toggle("moving", animate); el.style.transform = last = s; }
    if (says.classList.contains("on")) {
      const w = says.offsetWidth;
      says.style.left = `${clamp(p.x + (W * p.z - w) / 2, 8, Math.max(8, innerWidth - w - 8))}px`;
      says.style.top = `${Math.max(8, p.y - 4 - says.offsetHeight + H * p.z * 0.06)}px`;
    }
  }
  function refresh() {
    const s = settings(), on = s.radio && !s.muted, now = STATIONS[s.station] ?? STATIONS[0], i = STATIONS.indexOf(now);
    el.classList.toggle("on", on);
    label.textContent = on ? now.name : "";
    needle.style.left = `${dial(now.mhz)}%`;
    (station.firstElementChild as HTMLElement).style.rotate = `${-125 + (i / (STATIONS.length - 1)) * 250}deg`;
    (volume.firstElementChild as HTMLElement).style.rotate = `${-135 + s.music * 2.7}deg`;
    const value = (b: HTMLElement, n: number, text: string) => { b.setAttribute("aria-valuenow", String(n)); b.setAttribute("aria-valuetext", text); };
    value(station, i + 1, `${now.name}, ${now.genre}`);
    value(volume, s.music, `${s.music}\u00a0%`);
    power.setAttribute("aria-pressed", String(on));
    take.setAttribute("aria-label", fill(t.take, { name: on ? now.name : t.off }));
  }
  /** Un petit papier annonce la station, puis disparaît. */
  function announce(more = "") {
    if (held) return;
    const now = STATIONS[settings().station] ?? STATIONS[0];
    says.replaceChildren(h("b", {}, now.name), ` · ${now.genre}`, ...(more ? [h("br"), more] : []));
    says.classList.add("on");
    pose();
    clearTimeout(timer);
    timer = window.setTimeout(() => says.classList.remove("on"), more ? 5200 : 2200);
  }
  // tourner un bouton rallume la radio, même si le son du jeu était coupé
  const tune = (i: number) => {
    const n = (i + STATIONS.length) % STATIONS.length, s = settings();
    if (n === s.station && s.radio && !s.muted) return;
    sound.effect("cran", { v: 0.8 });
    change({ station: n, radio: true, muted: false });
    refresh();
    announce();
  };
  const turnUp = (v: number) => {
    const s = settings(), n = clamp(Math.round(v), 0, 100);
    if (Math.floor(n / 10) !== Math.floor(s.music / 10)) sound.effect("cran", { v: 0.35, pitch: 1.25 });
    change(n ? { music: n, radio: true, muted: false } : { music: 0 });
    refresh();
  };
  function hold(yes: boolean) {
    if (yes === held) return;
    held = yes;
    el.classList.toggle("held", yes);
    veil.classList.toggle("on", yes);
    says.classList.remove("on");
    sound.effect(yes ? "tampon-prend" : "tampon-pose", { v: 0.8 });
    pose(true);
    if (yes) station.focus({ preventScroll: true });
    else if (el.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
  }

  /** Un bouton se tourne en glissant ; un simple clic avance d'un cran. */
  function turn(b: HTMLElement, step: number, act: (n: number, how: "drag" | "click" | "key") => void) {
    let d: { x: number; y: number; n: number; moved: boolean } | null = null, wheel = 0;
    b.addEventListener("pointerdown", (e) => { if (e.button) return; d = { x: e.clientX, y: e.clientY, n: 0, moved: false }; b.setPointerCapture(e.pointerId); });
    b.addEventListener("pointermove", (e) => { if (!d) return; const n = Math.trunc((e.clientX - d.x - (e.clientY - d.y)) / step); if (n !== d.n) { act(n - d.n, "drag"); d.n = n; d.moved = true; } });
    b.addEventListener("pointerup", () => { if (d && !d.moved) act(1, "click"); d = null; });
    b.addEventListener("pointercancel", () => { d = null; });
    b.addEventListener("keydown", (e) => { const n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Enter: 1, " ": 1 }[e.key]; if (n) { e.preventDefault(); e.stopPropagation(); act(n, "key"); } });
    b.addEventListener("wheel", (e) => { e.preventDefault(); if (Math.abs(e.deltaY) > 3 && performance.now() - wheel > 130) { wheel = performance.now(); act(e.deltaY < 0 ? 1 : -1, "key"); } }, { passive: false });
  }
  turn(station, 34, (n) => tune(settings().station + Math.sign(n)));
  turn(volume, 4, (n, how) => { const v = settings().music; turnUp(how === "click" ? (v > 98 ? 20 : v + 20) : v + n * (how === "drag" ? 2.5 : 10)); });
  window_.addEventListener("click", (e) => {
    const z = window_.getBoundingClientRect(), x = ((e.clientX - z.left) / z.width) * 100;
    tune(STATIONS.reduce((m, s, i) => (Math.abs(dial(s.mhz) - x) < Math.abs(dial(STATIONS[m]!.mhz) - x) ? i : m), 0));
  });
  power.addEventListener("click", () => { sound.effect("interrupteur"); const s = settings(), on = s.radio && !s.muted; change(on ? { radio: false } : { radio: true, muted: false, music: s.music || 50 }); refresh(); });
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
    if (e.key === "Escape") hold(false);
    else if (e.key.toLowerCase() === "t" && !e.repeat) tune(settings().station + 1);
  };
  document.addEventListener("keydown", onKey);
  let told = false, plays = false;
  sound.onRadio = () => { plays = true; };
  /** le mode d'emploi, une fois, quand l'élève a les mains libres : jamais par-dessus quelqu'un qui parle */
  const hint = (say?: (text: string) => void) => {
    if (!plays || told) return;
    told = true;
    (say ?? announce)(window.matchMedia("(pointer: coarse)").matches ? t.hint_touch : t.hint);
  };
  // le cadran éclairé bat doucement avec la musique
  let k = 0;
  (function beat() {
    if (gone) return;
    requestAnimationFrame(beat);
    if (++k % 3 || !settings().radio || reducedMotion()) return;
    lit.style.opacity = (0.8 + 0.2 * sound.pulse()).toFixed(2);
  })();
  refresh();
  return {
    parts: [veil, el, says], refresh, hint,
    follow: (x) => { if (at === x && last) return; at = x; if (!held) pose(); },
    replace: (f, animate = false) => { places = f; last = ""; pose(animate); },
    putDown: () => hold(false), take: () => hold(true),
    destroy: () => { gone = true; clearTimeout(timer); document.removeEventListener("keydown", onKey); sound.onRadio = () => {}; },
  };
}

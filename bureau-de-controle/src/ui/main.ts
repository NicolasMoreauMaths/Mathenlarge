// Chef d'orchestre : quel écran afficher, quand sauvegarder, faire tourner le chrono.

import raw from "virtual:content";
import { validateContent } from "../content/validate.ts";
import type { Content } from "../content/types.ts";
import { closeDay, isCareerOver, newCareer, openDay, rewind, setMode } from "../engine/career.ts";
import { applyPay, currentDossier, directiveOf, isDayOver, netPay, stamp, tick, timeLeft } from "../engine/day.ts";
import { activeCodes, freshCodes } from "../engine/eligibility.ts";
import { eveningOf, settleEvening } from "../engine/evening.ts";
import { recordDay, recordEnding, recordStamp, unlock } from "../engine/profile.ts";
import { busyVisitors, choose, encounterNow, morningOf, optionsOf, outcomeOf, progressOf } from "../engine/story.ts";
import { createStore } from "../engine/store.ts";
import { castDay } from "../scene/casting.ts";
import { createScene } from "../scene/scene.ts";
import type { Career, Profile, Settings } from "../schemas/save.ts";
import { boothScreen, workstation } from "./desk.ts";
import type { Booth } from "./desk.ts";
import { dialog, dialogOpen, fill, h, iconButton } from "./dom.ts";
import { encounterStation, personOf } from "./encounter.ts";
import { eveningPage, nightPage } from "./evening.ts";
import { briefingPage, homePage, ticketPage } from "./pages.ts";
import { applySettings, settingsDialog } from "./settings.ts";
import { sound } from "./sound.ts";
import { endingPage, endingsDialog, introPage, morningPage } from "./story.ts";
import { announce, trophiesDialog } from "./trophies.ts";
import { creditSite } from "./site.ts";

const store = createStore(() => window.localStorage);
const root = document.getElementById("app")!;

const content: Content = validateContent(raw).content!; // déjà vérifié à la construction
let notice: string | null = null;
let career: Career | null;
let cleanup = () => {};
/** l'élève est-il en train de contrôler une copie ? (sinon le chrono attend) */
let working = false;
let clock: HTMLElement | null = null;
/** le guichet de la journée : il reste affiché d'une copie à l'autre */
let booth: Booth | null = null;

career = store.loadCareer(content);
let profile: Profile = store.loadProfile();
creditSite(content.achievements.filter((a) => profile.achievements.includes(a.id))); // les succès déjà gagnés comptent aussi
let settings: Settings = store.loadSettings();
applySettings(settings);
sound.listen();

/** Enregistre les compteurs, puis annonce les succès gagnés (`quiet` : plus tard, pour ne rien trahir). */
function track(p: Profile, quiet = false) {
  const won = quiet ? { profile: p, fresh: [] } : unlock(content, p, career);
  profile = won.profile;
  store.saveProfile(profile);
  announce(content, won.fresh);
}

function setSettings(s: Settings) {
  settings = s;
  store.saveSettings(s);
  applySettings(s);
  for (const b of document.querySelectorAll(".btn.sound")) paintMute(b);
}
const openSettings = () => settingsDialog(content, settings, setSettings, () => {
  store.clearAll();
  career = null;
  profile = store.loadProfile();
  setSettings(store.loadSettings());
  home();
});
function paintMute(b: Element) {
  b.classList.toggle("off", settings.muted);
  b.setAttribute("aria-label", settings.muted ? content.texts.settings.sound_off : content.texts.settings.sound_on);
}
const toggleMute = () => setSettings({ ...settings, muted: !settings.muted });
/** boutons « son » et « réglages » de la barre du bureau */
function barButtons(): HTMLElement[] {
  const mute = iconButton("sound", "", toggleMute);
  paintMute(mute);
  return [mute, iconButton("gear", content.texts.settings.title, openSettings)];
}
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() !== "m" || e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.target as HTMLElement).matches("input[type=text]")) return;
  toggleMute();
});
document.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest?.(".btn, summary, .option")) sound.effect("click"); }, true);

function save() {
  if (career && !store.saveCareer(career)) notice = content.texts.common.no_storage;
}
const update = (c: Career) => { career = c; save(); };

function show(el: HTMLElement, stop: () => void = () => {}) {
  cleanup();
  cleanup = stop;
  root.replaceChildren(el);
  focusTop(el);
}
function focusTop(el: HTMLElement) {
  window.scrollTo(0, 0);
  el.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
}

const t = () => content.texts;

function help() {
  dialog(t().help.title, [h("ol", { class: "steps" }, t().help.steps.map((s) => h("li", {}, h("strong", {}, s.title), h("span", {}, s.text)))), h("p", { class: "small" }, t().help.keyboard)],
    [{ label: t().common.close, primary: true }]);
}

// ── accueil ──
/** `fresh` : montrer directement le formulaire d'une nouvelle partie */
function home(fresh = false) {
  working = false;
  sound.play("title");
  show(homePage(content, career, career && progressOf(content, career), profile, notice, fresh, {
    start: (o) => {
      const go = () => { update(newCareer(content, { ...o, returning: profile.endings.length > 0 })); show(introPage(content, { done: () => morning(1) })); };
      if (!career?.history.length && !career?.current?.stamped.length || outcomeOf(content, career!)) go();
      else dialog(t().home.replace_title, [h("p", {}, t().home.replace_text)], [{ label: t().home.replace_ok, primary: true, act: go }, { label: t().common.cancel }]);
    },
    resume: () => (career!.current ? desk() : career!.evening !== null ? evening() : morning(career!.next_day)),
    replay: briefing,
    setMode: (m) => update(setMode(content, career!, m)),
    setStrict: (strict) => update({ ...career!, strict }),
    help, rewind: goBack, ending, settings: openSettings,
    endings: () => endingsDialog(content, profile), achievements: () => trophiesDialog(content, profile),
  }));
}

/** Repartir du matin d'un jour déjà joué. */
function goBack(day: number) {
  dialog(fill(t().home.rewind_title, { n: day }), [h("p", {}, t().home.rewind_text)],
    [{ label: t().home.rewind, primary: true, act: () => { update(rewind(career!, day)); morning(day); } }, { label: t().common.cancel }]);
}

function morning(day: number) {
  working = false;
  sound.play("title");
  sound.effect("page");
  show(morningPage(content, morningOf(content, career!, day), progressOf(content, career!), { next: () => briefing(day), home: () => home() }));
}

function briefing(day: number) {
  working = false;
  show(briefingPage(content, career!, directiveOf(content, day), () => { update(openDay(content, career!, day)); desk(); }, () => home()));
}

// ── le bureau ──
function openBooth(c: Career): Booth {
  const today = c.current!, directive = directiveOf(content, today.day);
  const before = content.directives.filter((d) => d.day < today.day).reduce((n, d) => n + d.dossier_count, 0);
  const guests = castDay(content.visitors, { seed: c.seed, day: today.day, count: today.pile.length, before, run: c.history.length + c.story.tries, busy: today.day === c.next_day ? busyVisitors(content, today.day) : [] });
  const scene = createScene(content, guests, content.visitors.souvenirs.filter((s) => c.home.souvenirs.includes(s.kind)), (s) => sound.voice(s.name, s.look.head, s.text));
  clock = timeLeft(today) === null ? null : h("p", { class: "clock" });
  const b = boothScreen(content, scene, {
    day: fill(t().common.day, { n: today.day }), title: directive.title, clock, help, extras: barButtons(), home: () => { save(); home(); },
  });
  show(b.el, () => { b.destroy(); booth = null; });
  return b;
}

function desk() {
  const c = career!, today = c.current!;
  const meeting = encounterNow(content, c), dossier = currentDossier(content, today);
  working = false;
  if (!meeting && !dossier) { ticket(); return; }
  sound.play("office");
  if (!booth) sound.effect("shutter", .15);
  const directive = directiveOf(content, today.day), counted = today.day === c.next_day;
  booth ??= openBooth(c);
  showClock();
  if (meeting) {
    booth.place(encounterStation({
      content, scene: booth.scene, encounter: meeting, options: optionsOf(content, c, meeting), timed: timeLeft(today) !== null && dossier !== null, next: desk,
      choose: (choice) => { update(choose(content, career!, meeting, choice)); track(profile); },
    }));
    sound.effect(meeting.document.fake_stamp ? "mystery" : "bell");
    booth.scene.visit({ ...personOf(content, meeting), text: meeting.says }, today.stamped.length);
    focusTop(booth.el);
    return;
  }
  if (!dossier) return;
  booth.place(workstation({
    content, dossier, directive, scene: booth.scene, level: today.level,
    codes: activeCodes(content, directive, today.level),
    fresh: today.day > 1 ? freshCodes(content, directive) : [],
    strict: c.strict,
    status: () => {
      const s = career!.current!;
      // en mode strict, un solde qui bouge donnerait la correction
      const money = c.strict || !counted ? c.balance : applyPay(c.balance, netPay(s.stamped) + s.extra, content.minBalance);
      return { done: s.stamped.length, total: s.pile.length, money, note: !counted ? t().desk.training : c.strict ? t().desk.strict : null };
    },
    stamp: (input) => {
      const out = stamp(content, career!.current!, input);
      if (out.ok) {
        working = false;
        update({ ...career!, current: out.state });
        track(recordStamp(profile, out.result), c.strict);
      }
      return out;
    },
    nextLabel: () => (isDayOver(career!.current!) && !encounterNow(content, career!) ? t().desk.finish : t().desk.next),
    next: desk,
  }));
  sound.effect("bell");
  booth.scene.call(today.stamped.length);
  focusTop(booth.el);
  working = true;
}

function showClock() {
  const left = career?.current ? timeLeft(career.current) : null;
  if (!clock || left === null) return;
  const s = Math.ceil(left / 1000), low = s <= 60;
  const time = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  if (clock.dataset.time === time) return;
  clock.dataset.time = time;
  if (working && s <= 10) sound.effect("tick");
  clock.classList.toggle("low", low);
  clock.replaceChildren(h("span", {}, low ? t().desk.clock_low : t().desk.clock), h("strong", {}, time));
}

let last = performance.now();
setInterval(() => {
  const now = performance.now(), ms = now - last;
  last = now;
  if (!working || !career?.current || document.hidden || dialogOpen() || timeLeft(career.current) === null) return;
  const before = career.current;
  // un gros écart vient d'une mise en veille de l'appareil : on ne le compte pas
  career = { ...career, current: tick(before, Math.min(ms, 1000)) };
  if (Math.floor(before.elapsed_ms / 5000) !== Math.floor(career.current!.elapsed_ms / 5000)) save();
  showClock();
  if (isDayOver(career.current!)) { save(); sound.effect("shutter"); desk(); }
}, 250);
window.addEventListener("pagehide", save);

// ── fin de journée ──
function ticket() {
  working = false;
  // la journée n'est close qu'en quittant le ticket : recharger la page le réaffiche
  const { summary, career: closed } = closeDay(content, career!);
  const strict = career!.strict;
  sound.effect("print");
  sound.effect("pay", .8);
  const leave = (then: () => void) => () => { update(closed); track(recordDay(profile, summary, strict)); then(); };
  const due = summary.counted && closed.evening !== null, canContinue = !isCareerOver(content, closed);
  show(ticketPage(content, summary, career!.current!.stamped, career!.current!.level, {
    evening: due ? leave(evening) : null,
    next: summary.counted && !due && canContinue ? leave(() => morning(closed.next_day)) : null,
    replay: leave(() => briefing(summary.day)),
    home: leave(() => home()),
  }));
}

// ── le soir ──
function evening() {
  working = false;
  sound.play("home");
  sound.effect("door");
  const e = eveningOf(content, career!, career!.evening!);
  show(eveningPage(content, e, {
    settle: (choice) => {
      const { career: c, report } = settleEvening(content, career!, choice);
      update(c);
      track(profile);
      // les pièces du jour : ce qui a changé depuis le point de reprise de ce matin
      const start = c.checkpoints.find((x) => x.day === e.day), progress = progressOf(content, c);
      const today = start ? progress.pieces - progressOf(content, { ...c, history: start.history, story: start.story }).pieces : 0;
      if (today > 0) sound.effect("build", .5);
      const over = isCareerOver(content, c);
      show(nightPage(content, report, c.home.situations, [...e.required, ...e.optional.filter((x) => choice.expenses.includes(x.id))], { progress, today }, {
        next: over ? ending : () => morning(c.next_day), label: over ? t().evening.last_night : fill(t().ticket.next_day, { n: c.next_day }), home: () => home(),
      }));
    },
    home: () => home(),
  }));
}

// ── la fin ──
function ending() {
  working = false;
  const c = career!, outcome = outcomeOf(content, c), progress = progressOf(content, c);
  if (!outcome) { home(); return; }
  const isNew = !profile.endings.includes(outcome.ending.id);
  sound.play(progress.done || c.home.goal > 0 ? "end" : "home");
  if (progress.done) sound.effect("whistle", .4);
  track(recordEnding(profile, outcome.ending.id));
  show(endingPage(content, c, outcome, progress, { isNew, count: profile.endings.length }, {
    rewind: goBack, home: () => home(), endings: () => endingsDialog(content, profile),
    restart: () => home(true),
  }));
}

home();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});

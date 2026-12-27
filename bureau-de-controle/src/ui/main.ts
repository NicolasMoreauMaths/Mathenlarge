// Chef d'orchestre : quel écran afficher, quand sauvegarder, faire tourner le chrono.

import raw from "virtual:content";
import { validateContent } from "../content/validate.ts";
import type { Content } from "../content/types.ts";
import { closeDay, isCareerOver, newCareer, openDay, rewind, setMode } from "../engine/career.ts";
import { applyPay, currentDossier, directiveOf, isDayOver, netPay, stamp, tick, timeLeft } from "../engine/day.ts";
import { activeCodes, freshCodes, proposedCodes } from "../engine/eligibility.ts";
import { eveningOf, settleEvening } from "../engine/evening.ts";
import { recordDay, recordEnding, recordStamp, unlock } from "../engine/profile.ts";
import { busyVisitors, choose, encounterNow, memoriesOf, memoryOf, morningOf, optionsOf, outcomeOf, progressOf } from "../engine/story.ts";
import type { Encounter } from "../schemas/story.ts";
import { createStore } from "../engine/store.ts";
import { castDay } from "../scene/casting.ts";
import type { Guest } from "../scene/casting.ts";
import { prepareOffice } from "../scene/office.ts";
import type { Person } from "../scene/office.ts";
import { riverWindow } from "../scene/river.ts";
import type { Career, Profile, Settings } from "../schemas/save.ts";
import { Desk, ruleCard } from "./desk.ts";
import { dialog, dialogOpen, fill, h, icon, iconButton } from "./dom.ts";
import { eveningPage, nightPage } from "./evening.ts";
import { briefingPage, homePage, ticketPage } from "./pages.ts";
import { applySettings, settingsDialog } from "./settings.ts";
import { sound } from "./sound.ts";
import { endingPage, endingsDialog, introPage, morningPage } from "./story.ts";
import { memoriesDialog } from "./memories.ts";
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
/** le guichet de la journée : il reste affiché d'une copie à l'autre */
let booth: { desk: Desk; guests: Guest[] } | null = null;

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
  for (const b of document.querySelectorAll(".icon-btn.sound")) paintMute(b);
  booth?.desk.refresh();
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
/** Le petit menu en haut à gauche des pages : le même partout. */
function corner(atHome: boolean): HTMLElement {
  const mute = iconButton("sound", "", toggleMute);
  paintMute(mute);
  return h("nav", { class: "corner" }, !atHome && iconButton("home", content.texts.common.home, () => home()), !atHome && iconButton("help", content.texts.common.help, help), mute, !atHome && iconButton("gear", content.texts.settings.title, openSettings));
}
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() !== "m" || e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.target as HTMLElement).matches("input[type=text]")) return;
  toggleMute();
});
document.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest?.(".btn, summary, .option, .tile, .corner button, .strip button, .more")) sound.effect("click"); }, true);

function save() {
  if (career && !store.saveCareer(career)) notice = content.texts.common.no_storage;
}
const update = (c: Career) => { career = c; save(); };

function show(el: HTMLElement, stop: () => void = () => {}) {
  cleanup();
  cleanup = stop;
  root.replaceChildren(el);
  document.documentElement.classList.toggle("at-desk", el.classList.contains("office"));
  focusTop(el);
}
/** Une page hors du guichet, avec le petit menu dans le coin. */
function page(el: HTMLElement, stop?: () => void, atHome = false) {
  el.prepend(corner(atHome));
  show(el, stop);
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
  page(homePage(content, career, career && progressOf(content, career), profile, notice, fresh, {
    start: (o) => {
      const go = () => { update(newCareer(content, { ...o, returning: profile.endings.length > 0 })); page(introPage(content, { done: () => morning(1) })); };
      if (!career?.history.length && !career?.current?.stamped.length || outcomeOf(content, career!)) go();
      else dialog(t().home.replace_title, [h("p", {}, t().home.replace_text)], [{ label: t().home.replace_ok, primary: true, act: go }, { label: t().common.cancel }]);
    },
    resume: () => (career!.current ? desk() : career!.evening !== null ? evening() : morning(career!.next_day)),
    replay: briefing,
    setMode: (m) => update(setMode(content, career!, m)),
    setStrict: (strict) => update({ ...career!, strict }),
    help, rewind: goBack, ending, settings: openSettings,
    memories: showMemories, endings: () => endingsDialog(content, profile), achievements: () => trophiesDialog(content, profile),
  }), undefined, true);
}

/** Le tableau de liège, en grand. */
function showMemories() { memoriesDialog(content, career ? memoriesOf(content, career) : []); }

/** Repartir du matin d'un jour déjà joué. */
function goBack(day: number) {
  dialog(fill(t().home.rewind_title, { n: day }), [h("p", {}, t().home.rewind_text)],
    [{ label: t().home.rewind, primary: true, act: () => { update(rewind(career!, day)); morning(day); } }, { label: t().common.cancel }]);
}

function morning(day: number) {
  working = false;
  sound.play("title");
  sound.effect("fiche");
  prepareOffice(); // le guichet se charge pendant la lecture du journal
  const m = morningPage(content, morningOf(content, career!, day), progressOf(content, career!), { next: () => briefing(day) });
  page(m.el, m.stop);
}

function briefing(day: number) {
  working = false;
  prepareOffice();
  page(briefingPage(content, career!, directiveOf(content, day), () => { update(openDay(content, career!, day)); desk(); }));
}

// ── le bureau ──
/** L'inconnu au masque, Monsieur Presque ou un habitant : son portrait, son nom, sa voix. */
function personOf(e: Encounter): Person {
  const v = content.visitors.visitors.find((x) => x.id === e.who), p = content.story.people.find((x) => x.id === e.who);
  if (v) return { portrait: e.portrait ?? v.portrait ?? v.id, name: v.name, voice: v.voice };
  if (p) return { portrait: e.portrait ?? p.id, name: p.name, voice: "human" };
  return { portrait: "cheffe", name: content.texts.scene.chief, voice: "human" };
}

function openBooth(c: Career): { desk: Desk; guests: Guest[] } {
  const today = c.current!, directive = directiveOf(content, today.day), counted = today.day === c.next_day;
  const before = content.directives.filter((d) => d.day < today.day).reduce((n, d) => n + d.dossier_count, 0);
  const guests = castDay(content.visitors, { seed: c.seed, day: today.day, count: today.pile.length, before, run: c.history.length + c.story.tries, busy: counted ? busyVisitors(content, today.day) : [] });
  const people = guests.slice(today.stamped.length).map((g) => g.visitor.portrait ?? g.visitor.id), meeting = encounterNow(content, c);
  const d = new Desk({
    content, day: today.day, title: directive.title, timed: timeLeft(today) !== null,
    souvenirs: content.visitors.souvenirs.filter((s) => c.home.souvenirs.includes(s.kind)),
    settings: () => settings, change: (part) => setSettings({ ...settings, ...part }),
    status: () => {
      const now = career!, s = now.current!;
      // en mode strict, un solde qui bouge donnerait la correction
      const money = now.strict || !counted ? now.balance : applyPay(now.balance, netPay(s.stamped) + s.extra, content.minBalance);
      return { done: s.stamped.length, total: s.pile.length, money, note: !counted ? t().desk.training : now.strict ? t().desk.strict : null };
    },
    memories: memoriesOf(content, c),
    menu: {
      home: () => { save(); home(); }, help, mute: toggleMute, settings: openSettings, memories: showMemories,
      rules: () => dialog(t().desk.notebook, [h("ul", { class: "rule-list" }, activeCodes(content, directive, today.level).map((x) => ruleCard(content, x, today.day > 1 && freshCodes(content, directive).includes(x), today.level)))], [{ label: t().common.close, primary: true }], "large-dialog"),
    },
  }, people, meeting ? personOf(meeting).portrait : people[0] ?? null, today.stamped.length / Math.max(1, today.pile.length));
  // par les fenêtres du hall, on voit le pont tel qu'il est ce matin
  const start = c.checkpoints.find((x) => x.day === today.day);
  void riverWindow(progressOf(content, start ? { ...c, current: null, history: start.history, story: start.story } : { ...c, current: null }).pieces).then((v) => d.office.decor.put("river", v));
  const el = d.office.el;
  show(el, () => { d.destroy(); booth = null; });
  for (const b of el.querySelectorAll(".icon-btn.sound")) paintMute(b);
  return { desk: d, guests };
}

async function desk() {
  const c = career!, today = c.current!;
  const meeting = encounterNow(content, c), dossier = currentDossier(content, today);
  working = false;
  if (!meeting && !dossier) { ticket(); return; }
  sound.play("office");
  if (!booth) sound.effect("shutter", 0.15);
  const directive = directiveOf(content, today.day), { desk: d, guests } = (booth ??= openBooth(c)), i = today.stamped.length;
  showClock();
  await d.opened;
  if (d.gone) return;
  const part = i / Math.max(1, today.pile.length - 1), portraitOf = (g: Guest | undefined) => (g ? g.visitor.portrait ?? g.visitor.id : null);
  if (meeting) {
    void d.meet({
      encounter: meeting, person: personOf(meeting), options: optionsOf(content, c, meeting), timed: timeLeft(today) !== null && dossier !== null, part, next: desk,
      choose: (choice) => { update(choose(content, career!, meeting, choice)); track(profile); return memoryOf(content, meeting, meeting.choices.indexOf(choice)); },
    });
    return;
  }
  void d.inspect({
    dossier: dossier!, directive, guest: guests[i]!, part, nextPortrait: portraitOf(guests[i + 1]),
    codes: proposedCodes(content, dossier!, activeCodes(content, directive, today.level)), fresh: today.day > 1 ? freshCodes(content, directive) : [], strict: c.strict,
    ready: () => { working = true; },
    stamp: (input) => {
      const out = stamp(content, career!.current!, input);
      if (out.ok) {
        working = false;
        update({ ...career!, current: out.state });
        track(recordStamp(profile, out.result), c.strict);
      }
      return out;
    },
    next: desk,
  });
}

function showClock() {
  const left = career?.current ? timeLeft(career.current) : null, clock = booth?.desk.clock;
  if (!clock || left === null) return;
  const s = Math.ceil(left / 1000), low = s <= 60;
  const time = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  if (clock.dataset.time === time) return;
  clock.dataset.time = time;
  if (working && s <= 10) sound.effect("tick");
  clock.classList.toggle("low", low);
  clock.replaceChildren(icon("clock"), h("span", { class: "unseen" }, low ? t().desk.clock_low : t().desk.clock), h("strong", {}, time));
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
  if (isDayOver(career.current!)) { save(); sound.effect("shutter"); void desk(); }
}, 250);
window.addEventListener("pagehide", save);

// ── fin de journée ──
function ticket() {
  working = false;
  // la journée n'est close qu'en quittant le ticket : recharger la page le réaffiche
  const { summary, career: closed } = closeDay(content, career!);
  const strict = career!.strict, c = career!, start = c.checkpoints.find((x) => x.day === summary.day);
  const leave = (then: () => void) => () => { update(closed); track(recordDay(profile, summary, strict)); then(); };
  const due = summary.counted && closed.evening !== null, canContinue = !isCareerOver(content, closed);
  const now = progressOf(content, c), before = start ? progressOf(content, { ...c, current: null, history: start.history, story: start.story }).pieces : now.pieces;
  sound.play("home");
  const p = ticketPage(content, summary, c.current!.stamped, c.current!.level, strict, { before, after: now.pieces, target: now.target }, {
    evening: due ? leave(evening) : null,
    next: summary.counted && !due ? leave(canContinue ? () => morning(closed.next_day) : ending) : null,
    replay: leave(() => briefing(summary.day)),
  });
  page(p.el, p.stop);
}

// ── le soir ──
function evening() {
  working = false;
  sound.play("home");
  sound.effect("door");
  const e = eveningOf(content, career!, career!.evening!);
  page(eveningPage(content, e, progressOf(content, career!).pieces, {
    settle: (choice) => {
      const { career: c, report } = settleEvening(content, career!, choice);
      update(c);
      track(profile);
      const over = isCareerOver(content, c);
      page(nightPage(content, report, c.home.situations, [...e.required, ...e.optional.filter((x) => choice.expenses.includes(x.id))], progressOf(content, c), {
        next: over ? ending : () => morning(c.next_day), label: over ? t().evening.last_night : fill(t().ticket.next_day, { n: c.next_day }),
      }));
    },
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
  page(endingPage(content, c, outcome, progress, { isNew, count: profile.endings.length }, {
    rewind: goBack, endings: () => endingsDialog(content, profile),
    restart: () => home(true),
  }));
}

home();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});

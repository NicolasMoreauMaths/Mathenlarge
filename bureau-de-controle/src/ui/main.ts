// Chef d'orchestre : quel écran afficher, quand sauvegarder, faire tourner le chrono.

import raw from "virtual:content";
import { validateContent } from "../content/validate.ts";
import type { Content } from "../content/types.ts";
import { closeDay, isCareerOver, newCareer, openDay, setMode } from "../engine/career.ts";
import { applyPay, currentDossier, directiveOf, isDayOver, netPay, stamp, tick, timeLeft } from "../engine/day.ts";
import { activeCodes, freshCodes } from "../engine/eligibility.ts";
import { eveningOf, settleEvening } from "../engine/evening.ts";
import { createStore } from "../engine/store.ts";
import { castDay } from "../scene/casting.ts";
import { createScene } from "../scene/scene.ts";
import type { Career } from "../schemas/save.ts";
import { boothScreen, workstation } from "./desk.ts";
import type { Booth } from "./desk.ts";
import { dialog, dialogOpen, fill, h } from "./dom.ts";
import { eveningPage, nightPage } from "./evening.ts";
import { briefingPage, homePage, ticketPage } from "./pages.ts";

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
function home() {
  working = false;
  show(homePage(content, career, notice, {
    start: (o) => {
      const go = () => { update(newCareer(content, o)); briefing(1); };
      if (!career?.history.length && !career?.current?.stamped.length) go();
      else dialog(t().home.replace_title, [h("p", {}, t().home.replace_text)], [{ label: t().home.replace_ok, primary: true, act: go }, { label: t().common.cancel }]);
    },
    resume: () => (career!.current ? desk() : career!.evening !== null ? evening() : briefing(career!.next_day)),
    replay: briefing,
    setMode: (m) => update(setMode(content, career!, m)),
    setStrict: (strict) => update({ ...career!, strict }),
    help,
  }));
}

function briefing(day: number) {
  working = false;
  show(briefingPage(content, career!, directiveOf(content, day), () => { update(openDay(content, career!, day)); desk(); }, home));
}

// ── le bureau ──
function openBooth(c: Career): Booth {
  const today = c.current!, directive = directiveOf(content, today.day);
  const before = content.directives.filter((d) => d.day < today.day).reduce((n, d) => n + d.dossier_count, 0);
  const guests = castDay(content.visitors, { seed: c.seed, day: today.day, count: today.pile.length, before, run: c.history.length });
  const scene = createScene(content, guests, content.visitors.souvenirs.filter((s) => c.home.souvenirs.includes(s.kind)));
  clock = timeLeft(today) === null ? null : h("p", { class: "clock" });
  const b = boothScreen(content, scene, {
    day: fill(t().common.day, { n: today.day }), title: directive.title, clock, help, home: () => { save(); home(); },
  });
  show(b.el, () => { b.destroy(); booth = null; });
  return b;
}

function desk() {
  const c = career!, today = c.current!;
  const dossier = currentDossier(content, today);
  if (!dossier) { ticket(); return; }
  const directive = directiveOf(content, today.day), counted = today.day === c.next_day;
  booth ??= openBooth(c);
  showClock();
  booth.place(workstation({
    content, dossier, directive, scene: booth.scene,
    codes: activeCodes(content, directive, today.level),
    fresh: today.day > 1 ? freshCodes(content, directive) : [],
    strict: c.strict,
    status: () => {
      const s = career!.current!;
      // en mode strict, un solde qui bouge donnerait la correction
      const money = c.strict || !counted ? c.balance : applyPay(c.balance, netPay(s.stamped), content.minBalance);
      return { done: s.stamped.length, total: s.pile.length, money, note: !counted ? t().desk.training : c.strict ? t().desk.strict : null };
    },
    stamp: (input) => {
      const out = stamp(content, career!.current!, input);
      if (out.ok) { working = false; update({ ...career!, current: out.state }); }
      return out;
    },
    nextLabel: () => (isDayOver(career!.current!) ? t().desk.finish : t().desk.next),
    next: desk,
  }));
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
  if (isDayOver(career.current!)) { save(); ticket(); }
}, 250);
window.addEventListener("pagehide", save);

// ── fin de journée ──
function ticket() {
  working = false;
  // la journée n'est close qu'en quittant le ticket : recharger la page le réaffiche
  const { summary, career: closed } = closeDay(content, career!);
  const leave = (then: () => void) => () => { update(closed); then(); };
  const due = summary.counted && closed.evening !== null, canContinue = !isCareerOver(content, closed);
  show(ticketPage(content, summary, career!.current!.stamped, {
    evening: due ? leave(evening) : null,
    next: summary.counted && !due && canContinue ? leave(() => briefing(closed.next_day)) : null,
    replay: leave(() => briefing(summary.day)),
    home: leave(home),
  }));
}

// ── le soir ──
function evening() {
  working = false;
  const e = eveningOf(content, career!, career!.evening!);
  show(eveningPage(content, e, {
    settle: (choice) => {
      const { career: c, report } = settleEvening(content, career!, choice);
      update(c);
      show(nightPage(content, report, c.home.situations, [...e.required, ...e.optional.filter((x) => choice.expenses.includes(x.id))], {
        next: isCareerOver(content, c) ? null : () => briefing(c.next_day), home,
      }));
    },
    home,
  }));
}

home();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});

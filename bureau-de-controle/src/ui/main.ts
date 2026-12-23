// Chef d'orchestre : quel écran afficher, quand sauvegarder, faire tourner le chrono.

import raw from "virtual:content";
import { validateContent } from "../content/validate.ts";
import type { Content } from "../content/types.ts";
import type { BankData } from "../engine/bank/import.ts";
import { closeDay, isCareerOver, newCareer, openDay, setMode } from "../engine/career.ts";
import { applyPay, currentDossier, directiveOf, isDayOver, netPay, stamp, tick, timeLeft } from "../engine/day.ts";
import { activeCodes, freshCodes } from "../engine/eligibility.ts";
import { sandboxDirective } from "../engine/sandbox.ts";
import type { DossierFilter } from "../engine/sandbox.ts";
import { createStore } from "../engine/store.ts";
import { judge, stampProblem } from "../engine/verdict.ts";
import type { Career } from "../schemas/save.ts";
import { deskScreen } from "./desk.ts";
import { dialog, dialogOpen, fill, h } from "./dom.ts";
import type { Child } from "./dom.ts";
import { briefingPage, homePage, ticketPage } from "./pages.ts";
import { teacherPage } from "./teacher.ts";

const store = createStore(() => window.localStorage);
const root = document.getElementById("app")!;

let custom: BankData[] = store.loadBanks();
let content!: Content;
let notice: string | null = null;
let career: Career | null;
let cleanup = () => {};
/** l'élève est-il en train de contrôler une copie ? (sinon le chrono attend) */
let working = false;
let clock: HTMLElement | null = null;

function loadContent() {
  const all = validateContent({ ...raw, banks: [...raw.banks, ...custom] });
  if (all.content) { content = all.content; return; }
  // des banques ajoutées devenues incompatibles ne doivent pas empêcher de jouer
  content = validateContent(raw).content!;
  notice = content.texts.teacher.banks_dropped;
}
loadContent();
career = store.loadCareer(content);

function save() {
  if (career && !store.saveCareer(career)) notice = content.texts.common.no_storage;
}
const update = (c: Career) => { career = c; save(); };

function show(el: HTMLElement, stop: () => void = () => {}) {
  cleanup();
  cleanup = stop;
  root.replaceChildren(el);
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
    resume: () => (career!.current ? desk() : briefing(career!.next_day)),
    replay: briefing,
    setMode: (m) => update(setMode(content, career!, m)),
    setStrict: (strict) => update({ ...career!, strict }),
    help,
    teacher: () => teacher(),
  }));
}

function briefing(day: number) {
  working = false;
  show(briefingPage(content, career!, directiveOf(content, day), () => { update(openDay(content, career!, day)); desk(); }, home));
}

// ── le bureau ──
function desk() {
  const c = career!, today = c.current!;
  const dossier = currentDossier(content, today);
  if (!dossier) { ticket(); return; }
  const directive = directiveOf(content, today.day), counted = today.day === c.next_day;
  clock = timeLeft(today) === null ? null : h("p", { class: "clock" });
  showClock();
  const { el, destroy } = deskScreen({
    content, dossier, directive, clock, help,
    heading: `${fill(t().common.day, { n: today.day })} · ${directive.title}`,
    codes: activeCodes(content, directive, today.level),
    fresh: today.day > 1 ? freshCodes(content, directive) : [],
    strict: c.strict,
    leave: { label: t().common.home, act: () => { save(); home(); } },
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
  });
  show(el, destroy);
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
  const canContinue = !isCareerOver(content, closed);
  show(ticketPage(content, summary, career!.current!.stamped, {
    next: summary.counted && canContinue ? leave(() => briefing(closed.next_day)) : null,
    replay: leave(() => briefing(summary.day)),
    home: leave(home),
  }));
}

// ── espace enseignant ──
const filter: DossierFilter = {};
function teacher(report: Child[] = []) {
  working = false;
  show(teacherPage({
    content, builtin: raw, custom, filter, report, home,
    setReport: teacher,
    setCustom: (banks) => {
      custom = banks;
      const saved = store.saveBanks(banks);
      loadContent();
      career = store.loadCareer(content);
      return saved;
    },
    tryDossier,
  }));
}

function tryDossier(id: string) {
  const dossier = content.dossiers.find((d) => d.id === id)!;
  const directive = sandboxDirective(content);
  const codes = activeCodes(content, directive, dossier.level);
  let done = 0;
  const { el, destroy } = deskScreen({
    content, dossier, directive, codes, fresh: [], strict: false, clock: null, help,
    heading: `${t().desk.sandbox} · ${id}`,
    leave: { label: t().home.teacher, act: () => teacher() },
    status: () => ({ done, total: 1, money: null, note: null }),
    stamp: (input) => {
      const problem = stampProblem(dossier, input, directive, codes);
      if (problem) return { ok: false, problem };
      done = 1;
      return { ok: true, result: judge(dossier, input, directive) };
    },
    nextLabel: () => t().desk.back_to_teacher,
    next: () => teacher(),
  });
  show(el, destroy);
}

home();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});

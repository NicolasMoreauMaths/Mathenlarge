// Accueil, directives du jour, chantier et reçu de fin de journée.

import type { Content } from "../content/types.ts";
import { isCareerOver } from "../engine/career.ts";
import { activeCodes, freshCodes } from "../engine/eligibility.ts";
import { isHalf } from "../engine/verdict.ts";
import { LEVELS } from "../schemas/common.ts";
import type { Level } from "../schemas/common.ts";
import type { Directive } from "../schemas/directives.ts";
import type { Career, DaySummary, Profile, StampResult } from "../schemas/save.ts";
import type { Progress } from "../engine/story.ts";
import { River } from "../scene/river.ts";
import { copySheet, markSheet, stampMark } from "./copy.ts";
import { ruleCard } from "./desk.ts";
import { confetti, dialog, fill, h, icon, reducedMotion, rich, signed } from "./dom.ts";
import { paper, place, portrait, says } from "./place.ts";
import { sound } from "./sound.ts";
import { goals } from "./story.ts";

type Choice<V extends string> = { value: V; label: string; note?: string };

function choices<V extends string>(name: string, title: string, list: Choice<V>[], current: V, change: (v: V) => void, note?: string): HTMLElement {
  return h("fieldset", { class: "choices" }, h("legend", {}, title),
    h("div", { class: "options" }, list.map((c) => h("label", { class: "option" },
      h("input", { type: "radio", name, value: c.value, checked: c.value === current, onchange: () => change(c.value) }),
      h("span", {}, h("strong", {}, c.label), c.note && h("small", {}, c.note))))),
    note && h("p", { class: "small" }, note));
}
const button = (label: string, act: () => void, cls = "") => h("button", { class: `btn ${cls}`, type: "button", onclick: act }, label);

export type HomeActions = {
  start: (o: Pick<Career, "level" | "mode" | "strict"> & { seed?: string }) => void;
  resume: () => void;
  replay: (day: number) => void;
  setMode: (m: Career["mode"]) => void;
  setStrict: (s: boolean) => void;
  help: () => void;
  rewind: (day: number) => void;
  ending: () => void;
  endings: () => void;
  memories: () => void;
  achievements: () => void;
  settings: () => void;
};

export function homePage(content: Content, career: Career | null, progress: Progress | null, profile: Profile, notice: string | null, fresh: boolean, act: HomeActions): HTMLElement {
  const t = content.texts;
  const form = { level: career?.level ?? LEVELS[0] as Level, mode: career?.mode ?? "bureau" as Career["mode"], strict: career?.strict ?? false };
  const seed = h("input", { id: "seed", type: "text", maxlength: 40, autocomplete: "off", spellcheck: "false" });

  const options = (live: boolean) => [
    choices("mode", t.home.mode_title, [
      { value: "bureau", label: t.home.mode_bureau, note: t.home.mode_bureau_note }, { value: "zen", label: t.home.mode_zen, note: t.home.mode_zen_note },
    ], form.mode, (v) => { form.mode = v; if (live) act.setMode(v); }),
    choices("strict", t.home.feedback_title, [
      { value: "now", label: t.home.feedback_now, note: t.home.feedback_now_note }, { value: "strict", label: t.home.feedback_strict, note: t.home.feedback_strict_note },
    ], form.strict ? "strict" : "now", (v) => { form.strict = v === "strict"; if (live) act.setStrict(form.strict); }),
  ];

  // pas de vrai <form> : certains ENT affichent la page dans un cadre qui bloque l'envoi de formulaires
  const begin = () => act.start({ ...form, seed: seed.value.trim() || undefined });
  seed.addEventListener("keydown", (e) => { if (e.key === "Enter") begin(); });
  const newForm = () => h("section", { class: "form" },
    h("h2", {}, t.home.form_title),
    choices("level", t.home.level_title, LEVELS.map((l) => ({ value: l, label: l })), form.level, (v) => { form.level = v; }, t.home.level_note),
    options(false),
    h("details", { class: "field" }, h("summary", {}, t.home.seed_title), h("label", { for: "seed", class: "unseen" }, t.home.seed_title), seed, h("small", {}, t.home.seed_note)),
    button(t.home.start, begin, "primary big"));

  // la dernière fois que chaque jour a été joué
  const daysDialog = (c: Career) => {
    const days = [...new Map(c.history.map((s) => [s.day, s])).values()].sort((a, b) => a.day - b.day);
    dialog(t.home.register_title, [h("ul", { class: "register" }, days.map((s) => h("li", {},
      h("span", {}, fill(t.home.register_line, { n: s.day, correct: s.correct, total: s.total })),
      h("button", { class: "btn quiet", type: "button", onclick: (e: Event) => { closeBox(e); act.replay(s.day); } }, t.home.replay),
      c.checkpoints.some((x) => x.day === s.day) && h("button", { class: "btn", type: "button", onclick: (e: Event) => { closeBox(e); act.rewind(s.day); } }, t.home.rewind)))),
      h("p", { class: "small" }, t.home.register_note)], [{ label: t.common.close, primary: true }]);
  };
  const closeBox = (e: Event) => (e.currentTarget as HTMLElement).closest("dialog")!.close();

  const existing = (c: Career) => {
    const over = isCareerOver(content, c) && !c.current && c.evening === null;
    const box: HTMLElement = h("section", { class: "form" },
      h("h2", {}, t.home.resume_title),
      h("p", { class: "state" }, h("span", {}, icon("papers"), h("b", {}, c.level)), h("span", {}, icon("coin"), h("b", {}, fill(t.common.money, { n: signed(c.balance) }))), h("span", {}, icon("lock"), h("b", {}, c.seed))),
      progress && goals(content, progress),
      over ? h("p", {}, t.home.resume_done) : null,
      over ? button(t.home.new_game, () => box.replaceWith(newForm()), "primary big")
        : button(c.evening !== null && !c.current ? fill(t.home.resume_evening, { n: c.evening }) : fill(t.home.resume, { n: c.current?.day ?? c.next_day }), act.resume, "primary big"),
      over && button(t.home.see_ending, act.ending, "big"),
      h("div", { class: "row pair" },
        // rejouer ferait perdre la journée en cours : on attend qu'elle soit finie
        c.history.length > 0 && !c.current && button(t.home.days, () => daysDialog(c)),
        !over && button(t.home.options, () => dialog(t.home.options, options(true), [{ label: t.common.close, primary: true }])),
        !over && button(t.home.new_game, () => box.replaceWith(newForm()))));
    return box;
  };
  const tiles = [["guide", t.common.help, "", act.help], ["trophy", t.achievements.title, `${profile.achievements.length}\u00a0/\u00a0${content.achievements.length}`, act.achievements],
    ["film", fill(t.home.endings, { n: profile.endings.length, total: content.story.endings.length }), "", act.endings], ["board", t.memories.title, "", act.memories], ["gears", t.home.settings, "", act.settings]] as const;
  return place("side", "bureau", paper("home",
    h("header", {}, h("h1", { tabindex: "-1" }, t.title), h("p", {}, t.tagline)),
    notice && h("p", { class: "notice", role: "status" }, notice),
    career && !fresh ? existing(career) : newForm(),
    h("nav", { class: "tiles", "aria-label": t.home.menu }, tiles.map(([i, label, n, go]) => h("button", { class: "tile", type: "button", onclick: go }, icon(i), h("span", {}, label, n && ` ${n}`)))),
    t.site && h("a", { class: "back", href: t.site.url }, `← ${t.site.label}`)));
}

export function briefingPage(content: Content, career: Career, directive: Directive, open: () => void): HTMLElement {
  const t = content.texts, b = t.briefing;
  const codes = activeCodes(content, directive, career.level), fresh = freshCodes(content, directive);
  // les nouveautés en tête ; le premier jour tout est nouveau, donc rien n'est signalé
  const isNew = (c: string) => directive.day > 1 && fresh.includes(c);
  const limit = career.mode === "zen" ? undefined : directive.time_limit_sec;
  const row = (label: string, value: string) => h("div", {}, h("dt", {}, label), h("dd", {}, value));
  const money = (n: number) => fill(t.common.money, { n: signed(n, true) });
  const news = codes.filter(isNew), known = codes.filter((c) => !isNew(c));
  const rules = (list: string[]) => h("ul", { class: `rule-list ${list.length > 6 ? "many" : ""}` }, list.map((c) => ruleCard(content, c, isNew(c), career.level)));
  return place("wide", "salle", h("div", { class: "speaker" }, portrait("cheffe"), says(b.chief, directive.briefing)),
    paper("briefing",
      h("header", {}, h("p", { class: "typed" }, fill(b.title, { n: directive.day })), h("h1", { tabindex: "-1" }, directive.title)),
      directive.day !== career.next_day && h("p", { class: "notice" }, b.training),
      h("section", {}, h("h2", {}, b.rules),
        rules(news.length ? news : codes),
        // les règles déjà vues, à portée de main : sur téléphone, dix-neuf fiches repoussaient le bouton trop loin
        news.length > 0 && known.length > 0 && h("details", { class: "known-rules" }, h("summary", {}, fill(b.known, { n: known.length })), rules(known))),
      h("footer", {}, h("dl", { class: "order" },
        row(b.count, String(directive.dossier_count)),
        row(b.time, limit ? fill(b.minutes, { n: String(Math.round(limit / 6) / 10).replace(".", ",") }) : b.no_time),
        row(b.reason, directive.reason_required ? b.reason_required : b.reason_free),
        row(b.pay_right, money(directive.reward_per_valid)), row(b.pay_half, money(Math.floor(directive.reward_per_valid / 2))), row(b.pay_wrong, money(-directive.penalty_per_error)), row(b.pay_bonus, money(directive.bonus_exact_reason))),
        button(b.open, open, "primary big"))));
}

/** `evening` : rentrer régler le budget du soir ; sinon `next` passe au jour suivant. */
export type TicketActions = { evening: (() => void) | null; next: (() => void) | null; replay: () => void };

/** Fin de journée : les grues posent les pièces du jour, puis le reçu arrive. `site` : pièces avant et après. */
export function ticketPage(content: Content, s: DaySummary, stamped: StampResult[], level: Level, strict: boolean, site: { before: number; after: number; target: number }, act: TicketActions): { el: HTMLElement; stop: () => void } {
  const t = content.texts, k = t.ticket;
  const row = (label: string, value: string, cls = "") => h("div", { class: cls }, h("dt", {}, label), h("dd", {}, value));
  const money = (n: number, plus = false) => fill(t.common.money, { n: signed(n, plus) });
  const review = Object.entries(s.to_review).sort((a, b) => b[1] - a[1]);
  const mood = s.correct === s.total ? k.perfect : s.correct * 2 >= s.total ? k.good : k.keep_going;
  const wrong = stamped.filter((r) => !r.correct).length;

  const after = h("dd", {}, money(s.balance_after));
  const corrections = () => dialog(k.corrections, [
    review.length > 0 && [h("h3", {}, k.review_title), h("ul", { class: "rule-list" }, review.map(([c]) => ruleCard(content, c, false, level)))],
    stamped.map((r) => {
      const d = content.dossiers.find((x) => x.id === r.dossier_id)!;
      const sheet = copySheet(content, d);
      markSheet(content, sheet, d, r);
      return h("details", { class: "correction", open: !r.correct },
        h("summary", {}, h("span", { class: "alias" }, d.student_alias), stampMark(content, r.stamp), h("span", { class: r.correct ? "yes" : "no" }, r.correct ? k.judged_right : isHalf(r) ? k.judged_half : k.judged_wrong)),
        sheet, h("p", { class: "explain" }, !d.is_valid && h("strong", {}, `${content.faultCodes[d.fault_code]!.label}. `), rich(d.explanation)));
    }),
  ], [{ label: t.common.close, primary: true }], "large-dialog");

  const receipt = h("section", { class: "receipt" },
    h("h1", { tabindex: "-1" }, fill(k.title, { n: s.day })), h("p", { class: "center-text" }, k.header),
    h("dl", {}, row(k.correct, `${s.correct} / ${s.total}`),
      s.caught > 0 && [row(k.reasons, `${s.exact_reasons} / ${s.caught}`), row(k.lines, `${s.exact_lines} / ${s.caught}`)],
      s.false_alarms > 0 && row(k.false_alarms, String(s.false_alarms))),
    h("dl", {}, row(k.rewards, money(s.rewards, true)), row(k.bonuses, money(s.bonuses, true)), row(k.fines, money(-s.fines)), s.extra !== 0 && row(k.extra, money(s.extra, true)), row(k.net, money(s.net + s.extra, true), "sum")),
    s.counted ? h("dl", {}, row(k.before, money(s.balance_before)), h("div", { class: "sum" }, h("dt", {}, k.after), after)) : h("p", { class: "center-text" }, k.training));
  const panel = paper("ticket-panel", h("div", { class: "speaker small-speaker" }, portrait("cheffe", s.correct * 2 >= s.total ? 1 : 0), says(content.texts.briefing.chief, s.timed_out ? k.timed_out : mood)),
    receipt, h("div", { class: "row pair" },
      act.evening && button(k.go_home, act.evening, "primary big"), act.next && button(fill(k.next_day, { n: s.day + 1 }), act.next, "primary big"),
      stamped.length > 0 && h("button", { class: `btn ${strict && wrong ? "alert" : ""}`, type: "button", onclick: corrections }, k.open_corrections, wrong > 0 && h("em", {}, fill(k.mistakes, { n: wrong }))),
      button(k.replay, act.replay)));

  const moves = s.counted && River.shown(site.before) !== River.shown(site.after);
  const river = new River("soir", moves ? site.before : site.after, k.site);
  const counter = h("strong", {}), bar = h("i"), note = h("span", {});
  const count = (n: number) => { counter.textContent = fill(k.site_state, { n, target: site.target }); bar.style.setProperty("--v", String(Math.min(1, n / site.target))); note.textContent = n >= site.target ? k.site_ready : ""; };
  count(moves ? site.before : site.after);
  const skip = button(k.skip, () => { river.skip(); skip.disabled = true; });
  const sign = h("div", { class: "site-sign", role: "status" }, icon("bridge"), h("div", {}, counter, bar, note), moves && skip);
  const el = place("side", river.el, sign, panel);
  el.classList.add("payday");
  const arrive = () => {
    skip.remove();
    el.classList.remove("building", "house");
    count(site.after);
    sound.effect("ticket");
    sound.effect("pay", 0.8);
    if (s.counted) countUp(s.balance_before, s.balance_after, (n) => { after.textContent = money(n); });
    panel.querySelector<HTMLElement>("h1")!.focus({ preventScroll: true });
    if (s.correct === s.total) confetti(el);
  };
  if (moves) {
    el.classList.add("building");
    const sign_ = site.after > site.before ? 1 : -1;
    void river.build(site.after, (n) => count(site.before + sign_ * n), () => { el.classList.add("house"); note.textContent = k.house_lit; }).then(arrive);
  } else queueMicrotask(arrive);
  return { el, stop: () => river.stop() };
}

/** Fait défiler un nombre jusqu'à sa valeur finale. */
function countUp(from: number, to: number, show: (n: number) => void): void {
  if (reducedMotion()) return;
  const start = performance.now() + 700, length = 700;
  const frame = (now: number) => {
    const x = Math.min(1, Math.max(0, (now - start) / length));
    show(Math.round(from + (to - from) * x));
    if (x < 1) requestAnimationFrame(frame);
  };
  frame(performance.now());
}

// Accueil, directives du jour et ticket de fin de journée.

import type { Content } from "../content/types.ts";
import { isCareerOver } from "../engine/career.ts";
import { activeCodes, freshCodes } from "../engine/eligibility.ts";
import { LEVELS } from "../schemas/common.ts";
import type { Level } from "../schemas/common.ts";
import type { Directive } from "../schemas/directives.ts";
import type { Career, DaySummary, StampResult } from "../schemas/save.ts";
import { copySheet, markSheet, stampMark } from "./copy.ts";
import { chiefSays, facade } from "../scene/scene.ts";
import { souvenirArt } from "../scene/souvenirs.ts";
import { souvenirsFor } from "../scene/casting.ts";
import { ruleCard } from "./desk.ts";
import { fill, h, rich, signed } from "./dom.ts";

type Choice<V extends string> = { value: V; label: string; note?: string };

function choices<V extends string>(name: string, title: string, list: Choice<V>[], current: V, change: (v: V) => void, note?: string): HTMLElement {
  return h("fieldset", { class: "choices" }, h("legend", {}, title),
    h("div", { class: "options" }, list.map((c) => h("label", { class: "option" },
      h("input", { type: "radio", name, value: c.value, checked: c.value === current, onchange: () => change(c.value) }),
      h("span", {}, h("strong", {}, c.label), c.note && h("small", {}, c.note))))),
    note && h("p", { class: "small" }, note));
}

export type HomeActions = {
  start: (o: Pick<Career, "level" | "mode" | "strict"> & { seed?: string }) => void;
  resume: () => void;
  replay: (day: number) => void;
  setMode: (m: Career["mode"]) => void;
  setStrict: (s: boolean) => void;
  help: () => void;
};

export function homePage(content: Content, career: Career | null, notice: string | null, act: HomeActions): HTMLElement {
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
  const newForm = () => h("section", { class: "paper form" },
    h("h2", {}, t.home.form_title),
    choices("level", t.home.level_title, LEVELS.map((l) => ({ value: l, label: l })), form.level, (v) => { form.level = v; }, t.home.level_note),
    options(false),
    h("p", { class: "field" }, h("label", { for: "seed" }, t.home.seed_title), seed, h("small", {}, t.home.seed_note)),
    h("button", { class: "btn primary big", type: "button", onclick: begin }, t.home.start));

  const existing = (c: Career) => {
    const over = isCareerOver(content, c) && !c.current;
    // la dernière fois que chaque jour a été joué
    const days = [...new Map(c.history.map((s) => [s.day, s])).values()].sort((a, b) => a.day - b.day);
    const box = h("section", { class: "paper form" },
      h("h2", {}, t.home.resume_title),
      h("p", { class: "typed" }, fill(t.home.resume_state, { level: c.level, balance: fill(t.common.money, { n: signed(c.balance) }), seed: c.seed })),
      over ? h("p", {}, t.home.resume_done)
        : h("button", { class: "btn primary big", type: "button", onclick: act.resume }, fill(t.home.resume, { n: c.current?.day ?? c.next_day })),
      options(true),
      days.length > 0 && [h("h3", {}, t.home.register_title), h("ul", { class: "register" }, days.map((s) => h("li", {},
        h("span", {}, fill(t.home.register_line, { n: s.day, correct: s.correct, total: s.total })),
        // rejouer ferait perdre la journée en cours : on attend qu'elle soit finie
        !c.current && h("button", { class: "btn", type: "button", onclick: () => act.replay(s.day) }, t.home.replay))))],
      h("button", { class: "btn quiet dark", type: "button", onclick: () => box.replaceWith(newForm()) }, t.home.new_career));
    return box;
  };

  return h("div", { class: "page home" },
    facade(content),
    h("header", { class: "title" }, h("p", {}, t.tagline),
      h("button", { class: "btn", type: "button", onclick: act.help }, t.common.help)),
    notice && h("p", { class: "notice", role: "status" }, notice),
    h("main", {}, career ? existing(career) : newForm()),
    h("footer", {}, t.site && h("a", { href: t.site.url }, `← ${t.site.label}`)));
}

export function briefingPage(content: Content, career: Career, directive: Directive, open: () => void, home: () => void): HTMLElement {
  const t = content.texts, b = t.briefing;
  const codes = activeCodes(content, directive, career.level), fresh = freshCodes(content, directive);
  // les nouveautés en tête ; le premier jour tout est nouveau, donc rien n'est signalé
  const isNew = (c: string) => directive.day > 1 && fresh.includes(c);
  const limit = career.mode === "zen" ? undefined : directive.time_limit_sec;
  const row = (label: string, value: string) => h("div", {}, h("dt", {}, label), h("dd", {}, value));
  const money = (n: number) => fill(t.common.money, { n: signed(n, true) });
  return h("div", { class: "page" }, chiefSays(content, directive.briefing, "neutral"),
    h("main", { class: "paper briefing" },
      h("p", { class: "typed" }, fill(b.title, { n: directive.day })),
      h("h1", { tabindex: "-1" }, directive.title),
      directive.day !== career.next_day && h("p", { class: "notice" }, b.training),
      h("h2", {}, b.rules),
      h("ul", { class: "rule-list" }, [...codes].sort((x, y) => Number(isNew(y)) - Number(isNew(x))).map((c) => ruleCard(content, c, isNew(c)))),
      h("h2", {}, b.file_title),
      h("dl", { class: "order" },
        row(b.count, String(directive.dossier_count)),
        row(b.time, limit ? fill(b.minutes, { n: String(Math.round(limit / 6) / 10).replace(".", ",") }) : b.no_time),
        row(b.reason, directive.reason_required ? b.reason_required : b.reason_free),
        row(b.pay_right, money(directive.reward_per_valid)), row(b.pay_wrong, money(-directive.penalty_per_error)), row(b.pay_bonus, money(directive.bonus_exact_reason))),
      h("div", { class: "row" }, h("button", { class: "btn primary big", type: "button", onclick: open }, b.open), h("button", { class: "btn quiet dark", type: "button", onclick: home }, t.common.home))));
}

export type TicketActions = { next: (() => void) | null; replay: () => void; home: () => void };

/** `past` : soldes déjà atteints avant cette journée, pour savoir quels cadeaux sont nouveaux. */
export function ticketPage(content: Content, s: DaySummary, stamped: StampResult[], past: number[], act: TicketActions): HTMLElement {
  const t = content.texts, k = t.ticket;
  const row = (label: string, value: string, cls = "") => h("div", { class: cls }, h("dt", {}, label), h("dd", {}, value));
  const money = (n: number, plus = false) => fill(t.common.money, { n: signed(n, plus) });
  const review = Object.entries(s.to_review).sort((a, b) => b[1] - a[1]);
  const mood = s.correct === s.total ? k.perfect : s.correct * 2 >= s.total ? k.good : k.keep_going;

  const before = souvenirsFor(content.visitors, past), after = souvenirsFor(content.visitors, [...past, s.balance_after]);
  const gifts = after.owned.slice(before.owned.length);
  const giftBox = (gifts.length > 0 || after.next) && h("div", { class: "gifts" },
    gifts.map((g) => h("p", { class: "paper gift" }, souvenirArt(g.kind), h("strong", {}, fill(t.scene.souvenir, { label: g.label })))),
    after.next && h("p", { class: "small" }, fill(t.scene.next_souvenir, { balance: fill(t.common.money, { n: after.next.from }) })));

  const receipt = h("section", { class: "receipt-wrap" }, h("div", { class: "receipt" },
    h("p", { class: "center-text" }, t.short_title), h("p", { class: "center-text" }, k.header),
    h("h1", { tabindex: "-1" }, fill(k.title, { n: s.day })),
    h("dl", {}, row(k.treated, `${s.treated} / ${s.total}`), row(k.correct, `${s.correct} / ${s.treated}`),
      s.caught > 0 && [row(k.reasons, `${s.exact_reasons} / ${s.caught}`), row(k.lines, `${s.exact_lines} / ${s.caught}`)],
      s.false_alarms > 0 && row(k.false_alarms, String(s.false_alarms))),
    h("dl", {}, row(k.rewards, money(s.rewards, true)), row(k.bonuses, money(s.bonuses, true)), row(k.fines, money(-s.fines)), row(k.net, money(s.net, true), "sum")),
    s.counted ? h("dl", {}, row(k.before, money(s.balance_before)), row(k.after, money(s.balance_after), "sum")) : h("p", { class: "center-text" }, k.training),
    h("p", { class: "center-text" }, k.thanks)));

  const corrections = stamped.map((r) => {
    const d = content.dossiers.find((x) => x.id === r.dossier_id)!;
    const sheet = copySheet(content, d);
    markSheet(content, sheet, d, r);
    return h("details", { class: "paper correction", open: !r.correct },
      h("summary", {}, h("span", { class: "alias" }, d.student_alias), stampMark(content, r.stamp), h("span", { class: r.correct ? "yes" : "no" }, r.correct ? k.judged_right : k.judged_wrong)),
      sheet, h("p", { class: "explain" }, !d.is_valid && h("strong", {}, `${content.faultCodes[d.fault_code]!.label}. `), rich(d.explanation)));
  });

  return h("div", { class: "page ticket" },
    h("div", { class: "ticket-side" }, receipt,
      h("div", { class: "row" },
        act.next && h("button", { class: "btn primary big", type: "button", onclick: act.next }, fill(k.next_day, { n: s.day + 1 })),
        h("button", { class: "btn", type: "button", onclick: act.replay }, k.replay), h("button", { class: "btn", type: "button", onclick: act.home }, t.common.home))),
    h("main", {},
      chiefSays(content, s.timed_out ? k.timed_out : mood, s.correct * 2 >= s.total ? "happy" : "neutral"),
      giftBox,
      !act.next && s.counted && h("p", { class: "mood" }, k.all_done),
      review.length > 0 && [h("h2", {}, k.review_title), h("ul", { class: "rule-list" }, review.map(([c]) => ruleCard(content, c, false)))],
      corrections.length > 0 && [h("h2", {}, k.corrections), corrections]));
}

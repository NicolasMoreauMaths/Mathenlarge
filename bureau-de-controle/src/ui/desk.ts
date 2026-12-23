// Le poste de travail : carnet à gauche, copie au centre, tampons à droite.
// `boothScreen` est le cadre de la journée (barre et guichet) ; `workstation`
// s'occupe de la copie posée devant l'élève. main.ts gère la journée.

import type { Content } from "../content/types.ts";
import { hintsFor } from "../engine/eligibility.ts";
import type { StampProblem } from "../engine/verdict.ts";
import type { Level } from "../schemas/common.ts";
import type { Directive } from "../schemas/directives.ts";
import type { Dossier } from "../schemas/dossiers.ts";
import type { StampInput, StampResult } from "../schemas/save.ts";
import { copySheet, lineNumber, markSheet, stampMark } from "./copy.ts";
import { deskThings } from "../scene/scene.ts";
import type { Scene } from "../scene/scene.ts";
import { sound } from "./sound.ts";
import { dialogOpen, fill, h, reducedMotion, rich, signed } from "./dom.ts";

export type Status = { done: number; total: number; money: number | null; note: string | null };

export type DeskProps = {
  content: Content;
  scene: Scene;
  dossier: Dossier;
  directive: Directive;
  /** motifs proposés, et parmi eux les nouveautés du jour */
  codes: string[];
  level: Level;
  fresh: string[];
  strict: boolean;
  status: () => Status;
  stamp: (input: StampInput) => { ok: true; result: StampResult } | { ok: false; problem: StampProblem | "day_over" };
  nextLabel: () => string;
  next: () => void;
};

const STAMPS = ["approve", "reject"] as const;
/** Petit et moyen écran : une seule colonne (même seuil que la feuille de style). */
const narrow = () => window.matchMedia("(max-width: 899px)").matches;

export type Booth = { el: HTMLElement; scene: Scene; place: (w: Workstation) => void; destroy: () => void };
export type Workstation = { parts: HTMLElement[]; destroy: () => void };

export function boothScreen(content: Content, scene: Scene, p: { day: string; title: string; clock: HTMLElement | null; home: () => void; help: () => void; /** réglages et son */ extras: HTMLElement[] }): Booth {
  const t = content.texts;
  const el = h("div", { class: "desk" },
    h("header", { class: "bar" },
      h("button", { class: "btn quiet", type: "button", onclick: p.home, "aria-label": t.common.home }, "←", h("span", { class: "wide" }, `\u00a0${t.common.home}`)),
      h("h1", { tabindex: "-1" }, p.day, h("span", {}, ` · ${p.title}`)), p.clock, p.extras,
      h("button", { class: "btn quiet", type: "button", onclick: p.help, "aria-label": t.common.help }, h("span", { class: "wide" }, t.common.help), h("span", { class: "tiny" }, "?"))),
    scene.el);
  let current: Workstation | null = null;
  const clear = () => { current?.destroy(); current?.parts.forEach((x) => x.remove()); };
  return { el, scene, destroy: clear, place(w) { clear(); current = w; el.append(...w.parts); } };
}

export function workstation(p: DeskProps): Workstation {
  const { content, dossier } = p;
  const t = content.texts;
  let line: string | null = null, reason: string | null = null, stamped = false;
  let timer = 0;

  // ── la copie ──
  const hint = h("p", { class: "hint", "aria-live": "polite" }, t.desk.highlight_hint);
  const sheet = copySheet(content, dossier, pickLine);
  const zone = h("div", { class: "zone" }, h("span", { class: "typed" }, t.desk.zone), h("span", { class: "zone-hint" }, t.desk.zone_hint));
  const copy = h("article", { class: "folder enter" }, h("div", { class: "paper copy" }, sheet, zone, hint));

  function pickLine(id: string) {
    if (stamped) return;
    line = line === id ? null : id;
    sound.effect("pen");
    for (const li of sheet.querySelectorAll<HTMLElement>("[data-line]")) li.querySelector("button")!.setAttribute("aria-pressed", String(li.dataset.line === line));
    hint.textContent = line ? fill(t.desk.highlighted, { n: lineNumber(dossier, line) }) : t.desk.highlight_hint;
  }

  // ── le carnet ──
  const statusBox = h("section", { class: "status" });
  function showStatus() {
    const s = p.status();
    statusBox.replaceChildren(
      h("div", { class: "gauge-label" }, h("span", {}, t.desk.progress), h("strong", {}, `${s.done} / ${s.total}`)),
      h("div", { class: "gauge", "aria-hidden": "true" }, Array.from({ length: s.total }, (_, i) => h("i", { class: i < s.done ? "on" : "" }))),
      ...(s.money === null ? [] : [h("div", { class: "gauge-label" }, h("span", {}, t.desk.balance), h("strong", {}, fill(t.common.money, { n: signed(s.money) })))]),
      ...(s.note ? [h("p", { class: "small" }, s.note)] : []),
    );
  }
  showStatus();
  const rules = h("details", { class: "rules", open: !narrow() },
    h("summary", {}, t.desk.notebook),
    h("ul", {}, p.codes.map((c) => ruleCard(content, c, p.fresh.includes(c), p.level))));

  // ── les tampons ──
  const alert = h("p", { class: "alert", role: "alert", hidden: true });
  const radio = (value: string | null, label: string) => h("label", { class: "reason" },
    h("input", { type: "radio", name: "reason", value: value ?? "", checked: value === reason, onchange: () => { reason = value; alert.hidden = true; } }), h("span", {}, label));
  const reasons = h("fieldset", { class: "reasons" },
    h("legend", {}, t.desk.reason_title, h("small", {}, p.directive.reason_required ? t.desk.reason_required : t.desk.reason_optional)),
    !p.directive.reason_required && radio(null, t.desk.reason_none),
    p.codes.map((c) => radio(c, content.faultCodes[c]!.label)), alert);
  const stampBar = h("div", { class: "stamps", role: "group", "aria-label": t.desk.stamp_title }, STAMPS.map(stampButton));
  const tools = h("aside", { class: "tools" }, reasons, h("p", { class: "small stamp-hint" }, t.desk.stamp_hint), stampBar);

  function stampButton(kind: StampInput["stamp"]): HTMLElement {
    const b = h("button", { class: `stamp ${kind}`, type: "button", onclick: () => { if (!dragged) press(kind); dragged = false; } },
      h("i", { class: "handle", "aria-hidden": "true" }), h("span", {}, t.common[kind]));
    let dragged = false;
    b.addEventListener("pointerdown", (down) => {
      if (stamped || down.button !== 0) return;
      dragged = false;
      let ghost: HTMLElement | null = null;
      const move = (e: PointerEvent) => {
        if (e.pointerId !== down.pointerId) return;
        if (!ghost && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 8) {
          dragged = true;
          ghost = b.cloneNode(true) as HTMLElement;
          ghost.classList.add("ghost");
          ghost.style.width = `${b.offsetWidth}px`;
          document.body.append(ghost);
          b.classList.add("lifted");
          copy.classList.add("target");
        }
        if (ghost) {
          ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -70%)`;
          copy.classList.toggle("over", isOver(e));
        }
      };
      const isOver = (e: PointerEvent) => {
        const r = copy.getBoundingClientRect();
        // sur téléphone, la barre des tampons recouvre le bas de la copie : y relâcher le tampon, c'est le reposer
        return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && !insideBar(e);
      };
      const insideBar = (e: PointerEvent) => {
        const r = stampBar.getBoundingClientRect();
        return e.clientY > r.top && e.clientY < r.bottom && e.clientX > r.left && e.clientX < r.right;
      };
      const up = (e: PointerEvent) => {
        if (e.pointerId !== down.pointerId) return;
        for (const [name, fn] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]] as const) window.removeEventListener(name, fn);
        ghost?.remove();
        b.classList.remove("lifted");
        copy.classList.remove("target", "over");
        if (ghost && e.type === "pointerup" && isOver(e)) press(kind);
        // le clic qui suit un glisser est ignoré ; s'il ne vient pas, le prochain clic doit marcher
        if (ghost) setTimeout(() => { dragged = false; }, 0);
      };
      for (const [name, fn] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]] as const) window.addEventListener(name, fn);
    });
    return b;
  }

  function press(kind: StampInput["stamp"]) {
    if (stamped) return;
    const out = p.stamp({ stamp: kind, reason, line_id: line });
    if (!out.ok) {
      sound.effect("oops");
      alert.textContent = t.problems[out.problem];
      alert.hidden = false;
      reasons.classList.remove("shake");
      void reasons.offsetWidth; // relance l'animation
      reasons.classList.add("shake");
      reasons.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" });
      return;
    }
    stamped = true;
    sound.effect("stamp", .06);
    zone.append(stampMark(content, kind));
    copy.classList.remove("enter");
    copy.classList.add("hit");
    for (const b of sheet.querySelectorAll<HTMLButtonElement>("button.line")) b.disabled = true;
    showStatus();
    const echo = p.scene.react(out.result, p.strict);
    if (p.strict) {
      if (narrow()) zone.scrollIntoView({ block: "center" });
      tools.replaceChildren(h("p", { class: "filed", role: "status" }, t.feedback.filed));
      timer = window.setTimeout(leaveCopy, 1700);
    } else {
      const { correct, bonus } = out.result;
      sound.effect(!correct ? "wrong" : bonus ? "bonus" : "right", .34);
      showFeedback(out.result, echo);
    }
  }

  function showFeedback(r: StampResult, echo: HTMLElement | null) {
    const f = t.feedback;
    markSheet(content, sheet, dossier, r);
    hint.hidden = true;
    const label = (c: string) => content.faultCodes[c]!.label;
    const check = (ok: boolean | null, yes: string, no: string, none: string) =>
      h("li", { class: ok ? "yes" : ok === false ? "no" : "none" }, ok ? yes : ok === false ? no : none);
    const caught = r.correct && !dossier.is_valid;
    const next = h("button", { class: "btn primary next", type: "button", onclick: leaveCopy }, p.nextLabel());
    const gain = r.reward + r.bonus - r.fine;
    tools.replaceChildren(...(echo ? [echo] : []), h("section", { class: `paper feedback ${r.correct ? "right" : "wrong"}`, role: "status" },
      h("h2", {}, r.correct ? f.right : f.wrong, h("span", { class: "gain" }, fill(t.common.money, { n: signed(gain, true) }))),
      h("p", {}, h("strong", {}, dossier.is_valid ? f.was_valid : fill(f.was_invalid, { label: label(dossier.fault_code).toLowerCase() }))),
      caught && h("ul", { class: "checks" },
        check(r.exact_reason, f.reason_right, fill(f.reason_wrong, { label: label(dossier.fault_code).toLowerCase() }), f.reason_none),
        check(r.exact_line, f.line_right, fill(f.line_wrong, { n: lineNumber(dossier, dossier.fault_line_id) }), f.line_none)),
      h("p", { class: "explain" }, rich(dossier.explanation)),
      caught && !r.bonus && h("p", { class: "small" }, f.bonus_hint)), next);
    if (narrow()) tools.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
    next.focus({ preventScroll: true });
  }

  let leaving = false;
  function leaveCopy() {
    if (leaving) return;
    leaving = true;
    sound.effect("paper");
    p.scene.dismiss();
    if (reducedMotion()) { p.next(); return; }
    copy.classList.remove("hit");
    copy.classList.add("leave");
    timer = window.setTimeout(p.next, 240);
  }

  // ── clavier ──
  function onKey(e: KeyboardEvent) {
    if (stamped || dialogOpen() || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const n = Number(e.key);
    if (n >= 1 && dossier.lines[n - 1]) pickLine(dossier.lines[n - 1]!.id);
    else if (e.key.toLowerCase() === "v") press("approve");
    else if (e.key.toLowerCase() === "r") press("reject");
  }
  document.addEventListener("keydown", onKey);

  return {
    parts: [h("aside", { class: "notebook" }, statusBox, rules), h("main", { class: "center" }, copy, deskThings()), tools],
    destroy: () => { document.removeEventListener("keydown", onKey); clearTimeout(timer); },
  };
}

export function ruleCard(content: Content, code: string, isNew: boolean, level: Level): HTMLElement {
  const c = content.faultCodes[code]!;
  return h("li", { class: isNew ? "rule new" : "rule" },
    h("strong", {}, c.label, isNew && h("em", {}, content.texts.briefing.new_badge)), hintsFor(c, level).map((x) => h("span", {}, x)));
}

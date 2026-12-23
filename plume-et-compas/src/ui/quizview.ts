// Tiroir de question : énoncé, saisie (QCM ou clavier de maths), indice
// consultable AVANT de valider, puis correction en étapes. L'exercice vient
// d'une banque ; la vérification est faite par engine/math/check.ts.

import type { Content } from "../content/types.ts";
import { checkAnswer } from "../engine/math/check.ts";
import { tryParse, variablesOf } from "../engine/math/expr.ts";
import type { Exercise } from "../schemas/math-bank.ts";
import { $, esc, icon, isWide, num, reducedMotion } from "./dom.ts";
import { answerHtml, exprHtml, mathText } from "./mathview.ts";
import { cue } from "./audio.ts";
import { on } from "./prefs.ts";

export type Outcome = "correct" | "hinted" | "wrong";
export type QuizContext = {
  /** ce qui pose la question (nom de la carte, de la rencontre…) */
  title: string;
  icon?: string;
  /** effet annoncé selon l'issue (« Précis ! ×1,25 ») */
  preview?: (o: Outcome) => { label: string; multiplier: number } | null;
  /** mode essai (éditeur de banque) : pas d'enjeu */
  practice?: boolean;
};

const pickOne = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)]!;
function shuffled<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}

let closeCurrent: (() => void) | null = null;
export const quizOpen = (): boolean => closeCurrent !== null;

export function openQuiz(content: Content, ex: Exercise, ctx: QuizContext, done: (outcome: Outcome) => void): void {
  closeCurrent?.();
  const t = content.texts.quiz;
  const theme = content.rules.themes.find((th) => th.id === ex.theme);
  const root = document.createElement("div");
  root.className = "sheet-wrap quiz-wrap";
  $("#overlay")!.append(root);

  const choices = ex.type === "qcm" ? shuffled(ex.choices ?? []) : [];
  const letters = ex.type === "expression"
    ? [...new Set([...variablesOf(tryParse(String(ex.answer)) ?? { k: "pi" }), ...(ex.accept ?? []).flatMap((a) => [...variablesOf(tryParse(String(a)) ?? { k: "pi" })])])].sort()
    : [];
  let input = "";
  let hint = false;
  let tries = 0;
  let message = "";
  let result: Outcome | null = null;
  let timer = 0;

  const keypad = (): string => {
    if (ex.type === "qcm") return "";
    const key = (k: string, label = k, cls = "") => `<button type="button" class="key ${cls}" data-key="${esc(k)}">${label}</button>`;
    const rows = [
      ["7", "8", "9", "⌫"], ["4", "5", "6", "−"], ["1", "2", "3", "/"], ["0", ",", ...(ex.type === "expression" ? ["(", ")"] : ["", ""])],
    ].map((r) => r.map((k) => (k === "" ? "<span></span>" : k === "⌫" ? key("back", icon("ui-effacer"), "fn") : k === "/" ? key("/", '<span class="m-frac"><span>a</span><span>b</span></span>', "op") : k === "−" ? key("-", "−", "op") : key(k, k, /\d/.test(k) ? "" : "op"))).join(""));
    const extra = ex.type === "expression"
      ? `<div class="keys keys-x">${letters.map((l) => key(l, `<i>${l}</i>`, "var")).join("")}${key("+", "+", "op")}${key("*", "×", "op")}${key("²", "x²", "op")}${key("^", "<span>x<sup>n</sup></span>", "op")}</div>`
      : "";
    return `${extra}<div class="keys">${rows.join("")}</div>`;
  };

  const field = (): string => {
    if (ex.type === "qcm") {
      return `<div class="choices">${choices.map((c, i) => `<button type="button" class="choice ${input === c ? "on" : ""}" data-choice="${i}">${mathText(c)}</button>`).join("")}</div>`;
    }
    const shown = input ? (tryParse(input) ? exprHtml(input) : `<span class="m">${esc(input.replace(/\*/g, "×").replace(/-/g, "−"))}</span>`) : '<span class="ph">Ta réponse</span>';
    return `<div class="answer"><div class="field" data-field>${shown}<span class="caret"></span></div>${ex.unit ? `<span class="unit">${esc(ex.unit)}</span>` : ""}</div>`;
  };

  const correction = (open: boolean): string =>
    `<details class="corr" ${open ? "open" : ""}><summary>${esc(t.correction)}</summary>` +
    `<p class="expected">${esc(t.expected)} <b>${answerHtml(ex.answer, ex.type)}${ex.unit && ex.type !== "qcm" ? ` ${esc(ex.unit)}` : ""}</b></p>` +
    `<ol>${ex.solution_steps.map((s) => `<li>${mathText(s)}</li>`).join("")}</ol></details>`;

  const render = (): void => {
    const head =
      `<header class="q-head" style="--theme:${theme?.color ?? "#3b4275"}">${icon(ctx.icon ?? theme?.icon ?? "ui-indice")}` +
      `<span class="q-title">${esc(ctx.title)}</span><span class="q-theme">${esc(theme?.short ?? ex.theme)} · ${"●".repeat(ex.difficulty)}${"○".repeat(5 - ex.difficulty)}</span></header>`;
    const prompt = `<p class="q-prompt">${mathText(ex.prompt)}</p>`;
    if (result === null) {
      // La fenêtre n'est construite qu'une fois : ensuite, seules les zones qui changent sont réécrites
      // (sinon chaque touche relancerait l'animation d'ouverture et ferait sauter la fenêtre).
      const slots: Record<string, string> = {
        field: field(),
        msg: message ? `<p class="q-msg">${esc(message)}</p>` : "",
        hint: hint ? `<p class="q-hint">${icon("ui-indice")}<span>${mathText(ex.hint)}</span></p>` : "",
        note: hint && !ctx.practice ? `<p class="q-note">${esc(t.hint_note)}</p>` : "",
      };
      if (!root.querySelector(".sheet.quiz:not(.done)")) {
        const slot = (k: string) => `<div class="q-slot" data-slot="${k}"></div>`;
        root.innerHTML =
          `<div class="sheet quiz" role="dialog" aria-modal="true" aria-label="Question">${head}${prompt}${slot("field")}${slot("msg")}${slot("hint")}` +
          keypad() +
          `<div class="q-actions"><button type="button" class="btn ghost" data-q="hint">${icon("ui-indice")}Indice</button>` +
          `<button type="button" class="btn primary" data-q="ok">Valider</button></div>${slot("note")}</div>`;
      }
      for (const [k, html] of Object.entries(slots)) {
        const el = root.querySelector<HTMLElement>(`[data-slot="${k}"]`);
        if (el && el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
      }
      root.querySelector<HTMLButtonElement>("[data-q=hint]")!.disabled = hint;
      root.querySelector<HTMLButtonElement>("[data-q=ok]")!.disabled = !input;
      root.classList.add("still");
    } else {
      const pv = ctx.preview?.(result);
      const good = result !== "wrong";
      const words = pickOne(result === "correct" ? t.correct : result === "hinted" ? t.hinted : t.wrong);
      root.innerHTML =
        `<div class="sheet quiz done ${good ? "good" : "bad"}" role="dialog" aria-modal="true" aria-label="Correction">${head}${prompt}` +
        `<div class="verdict">${icon(good ? "ui-ok" : "ui-fermer")}<div><b>${esc(words)}</b>` +
        (pv && pv.label ? `<span class="effect">${esc(pv.label)} · effet ×${num(pv.multiplier)}</span>` : "") +
        `</div></div>` +
        (good ? "" : `<p class="yours">Ta réponse : <s>${ex.type === "qcm" ? mathText(input) : exprHtml(input)}</s></p>`) +
        correction(!good || isWide()) +
        `<div class="q-actions"><button type="button" class="btn primary wide" data-q="next">Continuer</button></div></div>`;
      cue(good ? (pv && pv.multiplier > 1 ? "quiz.combo" : "quiz.correct") : "quiz.wrong");
      if (good && !ctx.practice && !reducedMotion() && on("auto_continue")) {
        root.querySelector(".sheet")!.classList.add("auto");
        timer = window.setTimeout(finish, 1500);
      }
      (root.querySelector("[data-q=next]") as HTMLElement | null)?.focus({ preventScroll: true });
    }
  };

  const finish = (): void => {
    if (result === null) return;
    const r = result;
    close();
    done(r);
  };
  const close = (): void => {
    window.clearTimeout(timer);
    document.removeEventListener("keydown", onKey);
    root.remove();
    if (closeCurrent === close) closeCurrent = null;
  };
  closeCurrent = close;

  const validate = (): void => {
    if (!input || result !== null) return;
    const check = checkAnswer(ex, input);
    if (check.status === "invalid") { message = check.detail ? `${t.unreadable} ${check.detail}` : t.unreadable; render(); return; }
    if (check.status === "incomplete" && tries === 0) { tries++; message = `${check.detail ?? ""} ${t.retry}`.trim(); render(); return; }
    result = check.status === "correct" ? (hint ? "hinted" : "correct") : "wrong";
    render();
  };
  const press = (k: string): void => {
    if (result !== null || ex.type === "qcm") return;
    if (k === "back") input = input.slice(0, -1);
    else if (input.length < 28) input += k;
    message = "";
    cue("quiz.key");
    render();
  };

  root.addEventListener("click", (ev) => {
    const el = (ev.target as HTMLElement).closest<HTMLElement>("[data-key],[data-choice],[data-q],summary");
    if (!el) return;
    if (result !== null) { window.clearTimeout(timer); root.querySelector(".sheet")?.classList.remove("auto"); }
    if (el.dataset.key !== undefined) press(el.dataset.key);
    else if (el.dataset.choice !== undefined && result === null) { input = choices[Number(el.dataset.choice)]!; message = ""; cue("quiz.key"); render(); }
    else if (el.dataset.q === "hint") { hint = true; cue("quiz.hint"); render(); }
    else if (el.dataset.q === "ok") validate();
    else if (el.dataset.q === "next") finish();
  });

  const onKey = (ev: KeyboardEvent): void => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === "Enter") { ev.preventDefault(); result === null ? validate() : finish(); return; }
    if (result !== null) return;
    if (ex.type === "qcm") {
      const i = "1234".indexOf(ev.key);
      if (i >= 0 && choices[i]) { input = choices[i]!; cue("quiz.key"); render(); }
      return;
    }
    if (ev.key === "Backspace") { ev.preventDefault(); press("back"); return; }
    const k = ev.key === "." ? "," : ev.key === ":" ? "/" : ev.key;
    const allowed = ex.type === "expression" ? /^[0-9,+\-*/^()²]$/.test(k) || letters.includes(k) : /^[0-9,\-/]$/.test(k);
    if (allowed) { ev.preventDefault(); press(k); }
  };
  document.addEventListener("keydown", onKey);
  cue("quiz.open");
  render();
}

// Tiroir de question : énoncé, saisie (QCM ou clavier de maths), indice
// consultable AVANT de valider, puis correction en étapes. L'exercice vient
// d'une banque ; la vérification est faite par engine/math/check.ts.

import type { Content } from "../content/types.ts";
import { checkAnswer, goodWheels, parseNumeric } from "../engine/math/check.ts";
import { tryParse, variablesOf } from "../engine/math/expr.ts";
import type { Exercise } from "../schemas/math-bank.ts";
import { $, esc, icon, isWide, num, reducedMotion } from "./dom.ts";
import { answerHtml, exprHtml, mathText, promptHtml, tableHtml } from "./mathview.ts";
import { fmt } from "./describe.ts";
import { needsCalculator } from "../engine/math/calculator.ts";
import { openCalculator } from "./calculator.ts";
import type { CalculatorView } from "./calculator.ts";
import { drawFigure } from "./figure.ts";
import type { FigureView } from "./figure.ts";
import { cue } from "./audio.ts";
import { on } from "./prefs.ts";

export type Outcome = "correct" | "hinted" | "wrong";
export type QuizContext = {
  /** ce qui pose la question (nom de la carte, de la rencontre…) */
  title: string;
  icon?: string;
  /** effet annoncé selon l'issue (« Précis ! ×1,25 ») */
  preview?: (o: Outcome) => { label: string; multiplier: number; /** ce qu'un état change à la carte, avec son dessin */ twist?: { text: string; icon: string; back: boolean } } | null;
  /** une antisèche rend l'indice gratuit */
  freeHint?: boolean;
  /** mode essai (éditeur de banque) : pas d'enjeu */
  practice?: boolean;
};

/** Un cadenas laisse trois essais. */
const CODE_TRIES = 3;
const pickOne = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)]!;
function shuffled<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}

/** Où se trouve la bonne réponse sur le dessin (« 9/7 » → 1,2857…). */
export function positionOf(ex: Exercise): string {
  if (ex.figure?.ask === "pick") return String(ex.answer);
  return String(ex.answer).split(";").map((x) => String(parseNumeric(x)?.value ?? x)).join(" ; ");
}

/** Figures des questions « À revoir » : tracées quand on déplie la question (avant, elles n'ont pas de largeur). */
export function mountFigures(root: ParentNode, find: (id: string) => Exercise | null | undefined): void {
  for (const host of root.querySelectorAll<HTMLElement>("details [data-figure]")) {
    const ex = find(host.dataset.figure!);
    host.closest("details")!.addEventListener("toggle", () => {
      if (ex?.figure && !host.hasChildNodes()) drawFigure(host, ex.figure, { max: 360, ...(ex.figure.ask ? { right: positionOf(ex) } : {}) });
    });
  }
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

  const onFigure = ex.type === "figure" && !!ex.figure?.ask;
  const choices = ex.type === "qcm" ? shuffled(ex.choices ?? []) : [];
  const letters = ex.type === "expression"
    ? [...new Set([...variablesOf(tryParse(String(ex.answer)) ?? { k: "pi" }), ...(ex.accept ?? []).flatMap((a) => [...variablesOf(tryParse(String(a)) ?? { k: "pi" })])])].sort()
    : [];
  const locked = ex.type === "code", wheels = String(ex.answer).length;
  let input = locked ? "0".repeat(wheels) : "";
  let wheel = 0;
  let hint = false;
  let tries = 0;
  let message = "";
  let result: Outcome | null = null;
  let timer = 0;
  let figure: FigureView | null = null;
  const calculator = needsCalculator(content.rules, ex);
  let calc: CalculatorView | null = null;

  const keypad = (): string => {
    if (ex.type === "qcm" || onFigure || locked) return "";
    const key = (k: string, label = k, cls = "") => `<button type="button" class="key ${cls}" data-key="${esc(k)}">${label}</button>`;
    // avec un dessin ou un tableau, pavé plus bas (trois rangées) pour que tout tienne sur un téléphone
    const low = ex.type === "numeric" && (ex.figure || ex.table) && !isWide();
    const rows = (low ? [["7", "8", "9", "/", "⌫"], ["4", "5", "6", "−", ","], ["1", "2", "3", "0"]] : [
      ["7", "8", "9", "⌫"], ["4", "5", "6", "−"], ["1", "2", "3", "/"], ["0", ",", ...(ex.type === "expression" ? ["(", ")"] : ["", ""])],
    ]).map((r) => r.map((k) => (k === "" ? "<span></span>" : k === "⌫" ? key("back", icon("ui-effacer"), "fn") : k === "/" ? key("/", '<span class="m-frac"><span>a</span><span>b</span></span>', "op") : k === "−" ? key("-", "−", "op") : key(k, k, /\d/.test(k) ? "" : "op"))).join(""));
    const extra = ex.type === "expression"
      ? `<div class="keys keys-x">${letters.map((l) => key(l, `<i>${l}</i>`, "var")).join("")}${key("+", "+", "op")}${key("*", "×", "op")}${key("²", "x²", "op")}${key("^", "<span>x<sup>n</sup></span>", "op")}</div>`
      : "";
    return `${extra}<div class="keys${low ? " low" : ""}">${rows.join("")}</div>`;
  };

  const field = (): string => {
    if (onFigure) {
      const arrow = (d: string, label: string, cls: string) => `<button type="button" class="key fig-key ${cls}" data-nudge="${d}" aria-label="${label}">${icon("ui-fleche")}</button>`;
      return `<div class="fig-zone"><p class="fig-do">${esc(t.figure[ex.figure!.ask!])}</p><div data-figure="live"></div>` +
        `<div class="fig-nav">${arrow("-1,0", "Vers la gauche", "left x")}${arrow("0,-1", "Vers le bas", "down y")}${arrow("0,1", "Vers le haut", "up y")}${arrow("1,0", "Vers la droite", "x")}</div></div>`;
    }
    if (locked) {
      const turn = (i: number, by: number, label: string) => `<button type="button" class="key wheel-key ${by > 0 ? "up" : "down"}" data-turn="${i},${by}" aria-label="${esc(`${fmt(t.code.wheel, { n: i + 1 })} : ${label}`)}">${icon("ui-fleche")}</button>`;
      return `<div class="lock" role="group" aria-label="${esc(t.code.open)}">${[...input].map((c, i) =>
        `<div class="wheel ${i === wheel ? "on" : ""}">${turn(i, 1, t.code.up)}<b aria-live="polite">${c}</b>${turn(i, -1, t.code.down)}</div>`).join("")}</div>`;
    }
    if (ex.type === "qcm") {
      return `<div class="choices">${choices.map((c, i) => `<button type="button" class="choice ${input === c ? "on" : ""}" data-choice="${i}">${mathText(c)}</button>`).join("")}</div>`;
    }
    const shown = input ? (tryParse(input) ? exprHtml(input) : `<span class="m">${esc(input.replace(/\*/g, "×").replace(/-/g, "−"))}</span>`) : '<span class="ph">Ta réponse</span>';
    return `<div class="answer"><div class="field" data-field>${shown}<span class="caret"></span></div>${ex.unit ? `<span class="unit">${esc(ex.unit)}</span>` : ""}</div>`;
  };

  const correction = (open: boolean): string =>
    `<details class="corr" ${open ? "open" : ""}><summary>${esc(t.correction)}</summary>` +
    `<p class="expected">${esc(t.expected)} <b>${answerHtml(ex.answer, ex.type)}${ex.unit && ex.type !== "qcm" ? ` ${esc(ex.unit)}` : ""}</b></p>` +
    (ex.solution_table ? tableHtml(ex.solution_table) : "") +
    `<ol>${ex.solution_steps.map((s) => `<li>${mathText(s)}</li>`).join("")}</ol></details>`;

  const render = (): void => {
    const head =
      `<header class="q-head" style="--theme:${theme?.color ?? "#3b4275"}">${icon(ctx.icon ?? theme?.icon ?? "ui-indice")}` +
      `<span class="q-title">${esc(ctx.title)}</span><span class="q-theme">${esc(theme?.short ?? ex.theme)} · ${"●".repeat(ex.difficulty)}${"○".repeat(5 - ex.difficulty)}</span></header>`;
    const prompt = `<div class="q-prompt">${promptHtml(ex, !onFigure || result !== null)}</div>`;
    if (result === null) {
      // La fenêtre n'est construite qu'une fois : ensuite, seules les zones qui changent sont réécrites
      // (sinon chaque touche relancerait l'animation d'ouverture et ferait sauter la fenêtre).
      const slots: Record<string, string> = {
        field: field(),
        msg: message ? `<p class="q-msg">${esc(message)}</p>` : locked ? `<p class="q-msg calm">${esc(fmt(t.code.tries, { n: CODE_TRIES }))}</p>` : "",
        hint: hint ? `<p class="q-hint">${icon("ui-indice")}<span>${mathText(ex.hint)}</span></p>` : "",
        note: hint && ctx.preview ? `<p class="q-note">${esc(ctx.freeHint ? t.hint_free : t.hint_note)}</p>` : "",
      };
      if (!root.querySelector(".sheet.quiz:not(.done)")) {
        const slot = (k: string) => `<div class="q-slot" data-slot="${k}"></div>`;
        root.innerHTML =
          `<div class="sheet quiz${onFigure ? " on-figure" : locked ? " on-lock" : ex.figure || ex.table ? " with-figure" : ""}" role="dialog" aria-modal="true" aria-label="Question">${head}${locked ? prompt.replace(/<\/div>$/, `${slot("hint")}</div>`) : prompt}${slot("field")}${slot("msg")}${locked ? "" : slot("hint")}` +
          keypad() +
          `<div class="q-actions"><button type="button" class="btn ghost" data-q="hint">${icon("ui-indice")}Indice</button>` +
          (calculator ? `<button type="button" class="btn ghost calc-open" data-q="calc" aria-label="${esc(t.calculator.open)}" title="${esc(t.calculator.open)}">${icon("relic-calculatrice")}<span>${esc(t.calculator.title)}</span></button>` : "") +
          `<button type="button" class="btn primary" data-q="ok">${locked ? esc(t.code.open) : "Valider"}</button></div>${slot("note")}</div>`;
      }
      const fresh = !root.querySelector("[data-slot=field]")!.hasChildNodes();
      for (const [k, html] of Object.entries(slots)) {
        const el = root.querySelector<HTMLElement>(`[data-slot="${k}"]`);
        if (el && el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
      }
      if (fresh) draw();
      root.querySelector<HTMLButtonElement>("[data-q=hint]")!.disabled = hint;
      root.querySelector<HTMLButtonElement>("[data-q=ok]")!.disabled = !input;
      root.classList.add("still");
    } else {
      const pv = ctx.preview?.(result);
      const good = result !== "wrong";
      const words = pickOne(locked ? (good ? t.code.right : t.code.wrong) : result === "correct" ? t.correct : result === "hinted" ? t.hinted : pv?.twist?.back ? [content.texts.legendary.taken_back] : t.wrong);
      root.innerHTML =
        `<div class="sheet quiz done ${good ? "good" : "bad"}${locked ? " on-lock" : ""}${ex.figure || ex.table ? " with-figure" : ""}" role="dialog" aria-modal="true" aria-label="Correction">${head}${prompt}` +
        `<div class="verdict">${icon(good ? "ui-ok" : "ui-fermer")}<div><b>${esc(words)}</b>` +
        (pv && pv.label && !pv.twist?.back ? `<span class="effect">${esc(pv.label)} · effet ×${num(pv.multiplier)}</span>` : "") +
        `</div></div>` +
        (pv?.twist ? `<p class="twist">${icon(pv.twist.icon)}<b>${esc(pv.twist.text)}</b></p>` : "") +
        (good || locked ? "" : `<p class="yours">${onFigure ? esc(t.figure_wrong) : `Ta réponse : <s>${ex.type === "qcm" ? mathText(input) : exprHtml(input)}</s>`}</p>`) +
        correction(!good || isWide()) +
        `<div class="q-actions"><button type="button" class="btn primary wide" data-q="next">Continuer</button></div></div>`;
      draw();
      cue(good ? (pv && pv.multiplier > 1 ? "quiz.combo" : "quiz.correct") : "quiz.wrong");
      if (good && !ctx.practice && !reducedMotion() && on("auto_continue")) {
        root.querySelector(".sheet")!.classList.add("auto");
        timer = window.setTimeout(finish, 1500);
      }
      (root.querySelector("[data-q=next]") as HTMLElement | null)?.focus({ preventScroll: true });
    }
  };

  /** Trace la figure à sa place : à lire, à toucher, ou corrigée. */
  const draw = (): void => {
    const host = root.querySelector<HTMLElement>("[data-figure]");
    figure?.destroy();
    figure = null;
    if (!host || !ex.figure) return;
    if (!onFigure) {
      figure = drawFigure(host, ex.figure, { beside: calculator, keypad: result === null && ex.type !== "qcm" && !locked && !isWide(), ...(locked && isWide() ? { max: window.innerHeight * 0.45 } : {}) });
      const foot = document.createElement("p");
      foot.className = "fig-foot";
      foot.innerHTML = `${figure.guided ? `<span>${esc(isWide() ? t.guide : t.guide_touch)}</span>` : ""}${isWide() ? "" : `<button type="button" class="btn ghost small" data-q="zoom">${icon("supply-loupe")}${esc(t.zoom)}</button>`}`;
      if (foot.hasChildNodes()) host.append(foot);
      return;
    }
    if (result !== null) { figure = drawFigure(host, ex.figure, { mine: input, right: positionOf(ex) }); return; }
    figure = drawFigure(host, ex.figure, { live: true, onChange: (v) => { const first = !input; input = v; message = ""; cue("quiz.key"); if (first) render(); } });
    const { x, y } = figure.arrows;
    for (const el of root.querySelectorAll<HTMLElement>("[data-nudge]")) el.hidden = !(el.classList.contains("x") ? x : y);
  };

  /** Sur un petit écran : le même dessin en grand, par-dessus la question. */
  const enlarge = (): void => {
    const over = document.createElement("div");
    over.className = "fig-zoom";
    over.innerHTML = `<div data-figure="zoom"></div><button type="button" class="btn primary" data-q="unzoom">${esc(t.zoom_close)}</button>`;
    root.append(over);
    const big = drawFigure(over.querySelector<HTMLElement>("[data-figure=zoom]")!, ex.figure!, { big: true });
    over.querySelector("button")!.addEventListener("click", (ev) => { ev.stopPropagation(); big.destroy(); over.remove(); });
  };
  const toggleCalc = (): void => {
    if (calc) { calc.el.remove(); calc = null; root.classList.remove("with-calc"); return; }
    calc = openCalculator(root, t.calculator, toggleCalc);
    root.classList.add("with-calc");
    cue("ui.open");
  };

  const finish = (): void => {
    if (result === null) return;
    const r = result;
    close();
    done(r);
  };
  const close = (): void => {
    window.clearTimeout(timer);
    figure?.destroy();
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
    if (locked && check.status === "wrong" && ++tries < CODE_TRIES) {
      const n = goodWheels(ex, input);
      message = `${n ? fmt(t.code.close, { n }) : t.code.none} ${fmt(t.code.left, { n: CODE_TRIES - tries })}`;
      cue("quiz.wrong");
      render();
      return;
    }
    if (calc) toggleCalc();
    result = check.status === "correct" ? (hint ? "hinted" : "correct") : "wrong";
    render();
  };
  /** Cadenas : fait tourner une roue, ou y inscrit un chiffre tapé au clavier. */
  const setWheel = (i: number, digit: number): void => {
    input = [...input].map((c, j) => (j === i ? String((digit + 10) % 10) : c)).join("");
    wheel = i;
    message = "";
    cue("quiz.key");
    render();
  };
  const press = (k: string): void => {
    if (result !== null || ex.type === "qcm" || onFigure) return;
    if (k === "back") input = input.slice(0, -1);
    else if (input.length < 28) input += k;
    message = "";
    cue("quiz.key");
    render();
  };

  root.addEventListener("click", (ev) => {
    const el = (ev.target as HTMLElement).closest<HTMLElement>("[data-key],[data-turn],[data-nudge],[data-choice],[data-q],summary");
    calc?.active(false);
    if (!el) return;
    if (result !== null) { window.clearTimeout(timer); root.querySelector(".sheet")?.classList.remove("auto"); }
    if (el.dataset.nudge !== undefined) { const [dx, dy] = el.dataset.nudge.split(",").map(Number); figure?.nudge(dx!, dy!); }
    else if (el.dataset.turn !== undefined) { const [i, by] = el.dataset.turn.split(",").map(Number); setWheel(i!, Number(input[i!]) + by!); root.querySelector<HTMLElement>(`[data-turn="${i},${by}"]`)?.focus({ preventScroll: true }); }
    else if (el.dataset.key !== undefined) press(el.dataset.key);
    else if (el.dataset.choice !== undefined && result === null) { input = choices[Number(el.dataset.choice)]!; message = ""; cue("quiz.key"); render(); }
    else if (el.dataset.q === "hint") { hint = true; cue("quiz.hint"); render(); if (locked) root.querySelector(".q-hint")?.scrollIntoView({ block: "nearest" }); }
    else if (el.dataset.q === "calc") toggleCalc();
    else if (el.dataset.q === "zoom") enlarge();
    else if (el.dataset.q === "ok") validate();
    else if (el.dataset.q === "next") finish();
  });

  const onKey = (ev: KeyboardEvent): void => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (calc?.key(ev.key)) { ev.preventDefault(); return; }
    if (ev.key === "Enter") { ev.preventDefault(); result === null ? validate() : finish(); return; }
    if (result !== null) return;
    if (onFigure) {
      const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>)[ev.key];
      if (d) { ev.preventDefault(); figure?.nudge(...d); }
      return;
    }
    if (locked) {
      const move = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[ev.key], by = ({ ArrowUp: 1, ArrowDown: -1 } as Record<string, number>)[ev.key];
      if (move) { ev.preventDefault(); wheel = (wheel + move + wheels) % wheels; render(); }
      else if (by) { ev.preventDefault(); setWheel(wheel, Number(input[wheel]) + by); }
      else if (/^\d$/.test(ev.key)) { setWheel(wheel, Number(ev.key)); wheel = Math.min(wheels - 1, wheel + 1); render(); }
      return;
    }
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

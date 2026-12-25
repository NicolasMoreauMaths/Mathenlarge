// Calculatrice posée à côté de la question. Elle ne remplit jamais la réponse :
// arrondir et recopier fait partie de l'exercice.

import { calculate, display } from "../engine/math/calculator.ts";
import type { Texts } from "../schemas/texts.ts";
import { cue } from "./audio.ts";
import { esc, icon } from "./dom.ts";

const TRIG = ["cos", "sin", "tan"];
const ROWS = [["cos", "sin", "tan", "inv", "back"], ["√", "²", "(", ")", "÷"], ["7", "8", "9", "π", "×"], ["4", "5", "6", "ans", "−"], ["1", "2", "3", "C", "+"], ["0", ",", "="]];
/** Ce qu'écrit une touche du clavier. */
const TYPED: Record<string, string> = { "*": "×", "/": "÷", ":": "÷", "-": "−", ".": ",", Enter: "=", Backspace: "back", Delete: "C" };

export type CalculatorView = { el: HTMLElement; /** vrai : la touche était pour la calculatrice */ key: (k: string) => boolean; /** les touches du clavier lui sont destinées */ active: (on: boolean) => void };

export function openCalculator(host: HTMLElement, t: Texts["quiz"]["calculator"], onClose: () => void): CalculatorView {
  const el = document.createElement("section");
  el.className = "calc active";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", t.title);
  let line = "", shown = "", last = "", inverse = false, fresh = false;
  const label = (k: string): string => (k === "back" ? icon("ui-effacer") : k === "inv" ? "arc" : k === "ans" ? "Rép" : k === "√" ? "√" : k === "²" ? "x²" : TRIG.includes(k) && inverse ? `<small>arc</small>${k}` : k);
  const aria: Record<string, string> = { back: "Effacer", C: t.clear, inv: t.inverse, ans: "Dernier résultat", "²": "au carré", "√": "racine carrée" };
  const draw = (): void => {
    el.innerHTML =
      `<header><b>${esc(t.title)}</b><button type="button" class="hud-btn" data-calc="close" aria-label="${esc(t.close)}">${icon("ui-fermer")}</button></header>` +
      `<div class="screen"><span class="line">${esc(line) || "&nbsp;"}</span><output aria-live="polite">${esc(shown) || "&nbsp;"}</output></div>` +
      `<div class="calc-keys">${ROWS.flat().map((k) => `<button type="button" class="key ${/^[\d,]$/.test(k) ? "" : k === "=" ? "eq" : k === "back" || k === "C" ? "fn" : "op"}${k === "inv" && inverse ? " held" : ""}" data-calc="${k}" ${aria[k] ? `aria-label="${esc(aria[k])}" title="${esc(aria[k])}"` : ""}>${label(k)}</button>`).join("")}</div>` +
      `<p class="calc-note">${esc(t.note)}</p>`;
    const l = el.querySelector(".line")!; l.scrollLeft = l.scrollWidth;
  };
  const press = (k: string): void => {
    cue("quiz.key");
    if (k === "=") {
      const v = line ? calculate(line) : null;
      if (line) { shown = v === null ? t.error : `= ${display(v)}`; if (v !== null) { last = String(Number(v.toPrecision(12))).includes("e") ? "" : String(Number(v.toPrecision(12))).replace(".", ",").replace("-", "−"); fresh = true; } }
    } else if (k === "C") { line = ""; shown = ""; fresh = false; }
    else if (k === "inv") inverse = !inverse;
    else if (k === "back") { line = line.replace(/(?:arc)?(?:cos|sin|tan)\($|√\($|.$/, ""); shown = ""; fresh = false; }
    else {
      // après « = » : un signe continue le calcul, un chiffre en commence un autre
      if (fresh) { line = /^[+−×÷²]$/.test(k) ? last : ""; fresh = false; }
      shown = "";
      if (line.length < 40) line += TRIG.includes(k) ? `${inverse ? "arc" : ""}${k}(` : k === "√" ? "√(" : k === "ans" ? (last.startsWith("−") ? `(${last})` : last) : k;
      if (TRIG.includes(k)) inverse = false;
    }
    draw();
  };
  draw();
  host.append(el);
  el.addEventListener("click", (ev) => {
    ev.stopPropagation();
    el.classList.add("active");
    const k = (ev.target as HTMLElement).closest<HTMLElement>("[data-calc]")?.dataset.calc;
    if (k === "close") onClose(); else if (k) press(k);
  });
  return {
    el,
    active: (on) => { el.classList.toggle("active", on); },
    key: (raw) => {
      if (!el.classList.contains("active")) return false;
      if (raw === "Escape") { onClose(); return true; }
      const k = TYPED[raw] ?? raw;
      if (!/^[\d,+−×÷²()=]$|^back$|^C$/.test(k)) return false;
      press(k);
      return true;
    },
  };
}

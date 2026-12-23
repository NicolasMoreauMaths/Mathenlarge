// Le brouillon : calculatrice, notes rapides et convertisseur. Il accompagne chaque preuve et chaque confrontation.
import { calculate, convert } from "../engine/calculator.ts";
import { content, game, inv, T, value } from "./app.ts";
import { fill, h } from "./dom.ts";
import { icon } from "./icons.ts";

const KEYS = ["7", "8", "9", "÷", "(", "4", "5", "6", "×", ")", "1", "2", "3", "−", "⌫", "0", ",", "=", "+", "C"];
let tab: "calculator" | "notes" | "converter" = "calculator";
const tape: { text: string; result: string }[] = [];

/** onUse : reçoit un résultat à reporter dans la réponse */
export function scratchpad(onUse?: (v: string) => void): HTMLElement {
  const body = h("div", { class: "pad-body" }), tabs = h("div", { class: "tabs small", role: "tablist" });
  const show = () => {
    fill(tabs, (["calculator", "notes", "converter"] as const).map((t) => h("button", { type: "button", role: "tab", "aria-selected": String(t === tab), onclick: () => { tab = t; show(); } }, T(`scratch.${t}`))));
    fill(body, tab === "calculator" ? calculator(onUse) : tab === "notes" ? quickNotes() : converter(onUse));
  };
  show();
  return h("section", { class: "pad", "aria-label": T("scratch.title") }, tabs, body);
}

function calculator(onUse?: (v: string) => void): HTMLElement {
  const screen = h("input", { class: "calc-screen", type: "text", "aria-label": T("scratch.screen"), autocomplete: "off", spellcheck: "false", placeholder: "0" }), error = h("p", { class: "calc-error", role: "status" }), list = h("ol", { class: "tape" });
  const lines = () => { fill(list, tape.slice(-6).map((l) => h("li", {}, h("span", {}, `${l.text} =`), h("button", { type: "button", onclick: () => insert(l.result) }, l.result), onUse && h("button", { type: "button", class: "use", title: T("scratch.use"), "aria-label": `${T("scratch.use")} : ${l.result}`, onclick: () => onUse(l.result) }, icon("next"))))); list.scrollTop = list.scrollHeight; };
  const insert = (s: string) => { const a = screen.selectionStart ?? screen.value.length, b = screen.selectionEnd ?? a; screen.value = screen.value.slice(0, a) + s + screen.value.slice(b); screen.setSelectionRange(a + s.length, a + s.length); fill(error); };
  const run = () => {
    if (!screen.value.trim()) return;
    const r = calculate(screen.value);
    if (r === null) { fill(error, T("scratch.bad")); return; }
    const result = value(r, "", 6);
    tape.push({ text: screen.value.trim(), result }); screen.value = result; fill(error); lines();
  };
  const press = (k: string) => {
    if (k === "=") run(); else if (k === "C") { screen.value = ""; fill(error); }
    else if (k === "⌫") { const a = screen.selectionStart ?? screen.value.length, b = screen.selectionEnd ?? a, from = a === b ? Math.max(0, a - 1) : a; screen.value = screen.value.slice(0, from) + screen.value.slice(b); screen.setSelectionRange(from, from); }
    else insert(k);
  };
  screen.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); run(); } });
  const names: Record<string, string> = { "⌫": T("scratch.erase"), C: T("scratch.clear"), "=": T("scratch.equals") };
  const extra = content.tools.calculator_extra_keys[inv().case.level_label];
  lines();
  return h("div", { class: "calc" }, list, screen, error,
    extra.length > 0 && h("div", { class: "keys extras" }, extra.map((k) => h("button", { type: "button", class: "extra", onclick: () => insert(k.insert) }, k.label))),
    h("div", { class: "keys" }, KEYS.map((k) => h("button", { type: "button", class: k === "=" ? "equals" : /\d|,/.test(k) ? "digit" : "", "aria-label": names[k], onclick: () => press(k) }, k))));
}

function quickNotes(): HTMLElement {
  return h("textarea", { class: "handwritten", "aria-label": T("scratch.notes"), placeholder: T("scratch.placeholder"), value: inv().state.scratch, oninput: (e: Event) => { inv().state.scratch = (e.target as HTMLTextAreaElement).value; }, onchange: () => game.commit() });
}

function converter(onUse?: (v: string) => void): HTMLElement {
  const families = content.tools.converter, out = h("output", { class: "converted" }), use = h("button", { type: "button", class: "btn small ghostly" }, T("scratch.use"));
  const family = h("select", { "aria-label": T("scratch.family") }, families.map((f) => h("option", { value: f.id }, f.label))), from = h("select"), to = h("select");
  const amount = h("input", { type: "text", inputmode: "decimal", "aria-label": T("scratch.amount"), value: "1", autocomplete: "off" });
  let result = "";
  const compute = () => {
    const v = calculate(amount.value), r = v === null ? null : convert(v, family.value, from.value, to.value, content.tools);
    result = r === null ? "" : value(r, "", 6); fill(out, r === null ? "…" : `${result} ${to.value}`); use.hidden = !onUse || r === null;
  };
  const units = () => { const u = families.find((f) => f.id === family.value)!.units; for (const s of [from, to]) fill(s, u.map((x) => h("option", { value: x.symbol }, x.symbol))); to.selectedIndex = 1; compute(); };
  family.addEventListener("change", units); for (const x of [from, to]) x.addEventListener("change", compute); amount.addEventListener("input", compute); use.addEventListener("click", () => onUse?.(result));
  units();
  return h("div", { class: "convert" }, family, h("label", {}, T("scratch.from"), h("span", {}, amount, from)), h("label", {}, T("scratch.to"), h("span", {}, out, to)), use);
}

// La calculatrice de Monsieur Victor. On y voit le calcul en entier pendant qu'on le tape, puis son résultat en dessous.
// Elle respecte les priorités (× et ÷ avant + et −, parenthèses), écrit les nombres avec une virgule, et s'utilise aussi au clavier.
import { calculate, round } from "../content/calc.ts";
import { h } from "./dom.ts";

/** expr : le calcul tel qu'il est tapé (chiffres, virgule, + − × ÷ et parenthèses) ; result : rempli après « = » ; about : le résultat affiché est arrondi */
export type Calc = { open: boolean; expr: string; result: string; about?: boolean; error: string };
export const newCalc = (): Calc => ({ open: false, expr: "", result: "", error: "" });
const OPS = "+−×÷", MAX = 36;
const isDigit = (c: string | undefined) => !!c && c >= "0" && c <= "9";
/** Le dernier nombre en cours de frappe a-t-il déjà sa virgule ? */
const hasComma = (expr: string) => /,\d*$/.test(expr);
const depth = (expr: string) => [...expr].reduce((n, c) => n + (c === "(" ? 1 : c === ")" ? -1 : 0), 0);
/** Un nombre écrit à la française : virgule, et jusqu'à 6 décimales utiles */
export const shown = (value: number) => { const [int, dec] = String(Math.abs(round(value, 6))).split("."); return (round(value, 6) < 0 ? "−" : "") + int!.replace(/\B(?=(\d{3})+$)/g, "\u202f") + (dec ? "," + dec : ""); };
/** Le calcul, aéré pour être relu : « 12,5 × (3 + 4) » */
export const pretty = (expr: string) => [...expr].map((c, i) => (OPS.includes(c) && (c !== "−" || isDigit(expr[i - 1]) || expr[i - 1] === ")" || expr[i - 1] === ",") ? ` ${c} ` : c)).join("");

/** Ce que vaut le calcul tapé, ou pourquoi on ne peut pas le finir */
export function evaluate(expr: string): { value: number } | { error: string } {
  if (!expr) return { error: "" };
  if (depth(expr) > 0) return { error: "Il manque une parenthèse à fermer." };
  if (OPS.includes(expr.at(-1)!) || expr.endsWith("(")) return { error: "Le calcul n'est pas fini." };
  if (/÷0+(,0*)?(?![\d,])/.test(expr)) return { error: "On ne peut pas diviser par zéro." };
  try {
    const value = calculate(expr.replace(/,(?!\d)/g, "").replaceAll(",", ".").replaceAll("×", "*").replaceAll("÷", "/").replaceAll("−", "-"), {});
    return Number.isFinite(value) ? { value } : { error: "On ne peut pas diviser par zéro." };
  } catch (e) { return { error: /zéro/.test(String(e)) ? "On ne peut pas diviser par zéro." : "Ce calcul n'est pas complet." }; }
}

/** Une touche : chiffre, « , », + − × ÷, parenthèses, « ⌫ » (efface un caractère), « C » (efface tout), « = » */
export function press(c: Calc, key: string): Calc {
  const done = c.result !== "", last = c.expr.at(-1), next = (expr: string): Calc => ({ ...c, expr: expr.length > MAX ? c.expr : expr, result: "", error: expr.length > MAX ? "Ce calcul est trop long : fais-le en deux fois." : "" });
  if (key === "C") return { ...c, expr: "", result: "", error: "" };
  if (key === "⌫") return done ? { ...c, result: "", error: "" } : next(c.expr.slice(0, -1));
  if (key === "=") { if (done) return c; const r = evaluate(c.expr); return "value" in r ? { ...c, result: shown(r.value), about: Math.abs(r.value - round(r.value, 6)) > 1e-10, error: "" } : { ...c, error: r.error }; }
  if (isDigit(key)) return next(done ? key : last === ")" ? c.expr + "×" + key : c.expr + key);
  if (key === ",") return done ? next("0,") : hasComma(c.expr) ? c : next(isDigit(last) ? c.expr + "," : last === ")" ? c.expr + "×0," : c.expr + "0,");
  if (key === "(") return next(done ? "(" : isDigit(last) || last === ")" || last === "," ? c.expr + "×(" : c.expr + "(");
  if (key === ")") return depth(c.expr) > 0 && (isDigit(last) || last === ")") ? next(c.expr + ")") : c;
  if (OPS.includes(key)) {
    // Après un résultat, on continue le calcul avec lui
    const base = done ? c.result.replace(/\u202f/g, "") : c.expr, end = base.at(-1);
    if (!base || end === "(") return key === "−" ? next(base + "−") : c; // un calcul peut commencer par un nombre négatif
    if (OPS.includes(end!)) return base.length === 1 || base.at(-2) === "(" ? c : next(base.slice(0, -1) + key);
    return next(base + key);
  }
  return c;
}
/** La touche du clavier qui correspond, ou null */
export const keyOf = (e: KeyboardEvent): string | null => {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  const k = e.key;
  return isDigit(k) && k.length === 1 ? k : k === "," || k === "." ? "," : k === "+" ? "+" : k === "-" || k === "−" ? "−" : k === "*" || k === "x" || k === "X" || k === "×" ? "×" : k === "/" || k === ":" || k === "÷" ? "÷" : k === "(" || k === ")" ? k : k === "Enter" || k === "=" ? "=" : k === "Backspace" ? "⌫" : k === "Delete" || k === "c" || k === "C" ? "C" : null;
};

const KEYS = ["7", "8", "9", "÷", "⌫", "4", "5", "6", "×", "C", "1", "2", "3", "−", "(", "0", ",", "=", "+", ")"];
const NAMES: Record<string, string> = { "÷": "divisé par", "×": "fois", "−": "moins", "+": "plus", "⌫": "effacer le dernier caractère", C: "tout effacer", "=": "égal", ",": "virgule", "(": "ouvrir une parenthèse", ")": "fermer la parenthèse" };
/** Le bouton qui la sort ou la range ; `then` est appelé une fois l'état changé */
export const calcToggle = (c: Calc, then: () => void) => h("button", { type: "button", class: `btn small ${c.open ? "cuivre" : "creme"}`, "data-key": "calc-toggle", "aria-expanded": c.open ? "true" : "false", on: { click: () => { c.open = !c.open; then(); } } }, c.open ? "Ranger la calculatrice" : "Calculatrice");
/** La calculatrice, posée dans la page : elle ne recouvre rien. `state` est modifié sur place, pour survivre aux réaffichages. */
export function calculator(state: Calc, sound: () => void): HTMLElement {
  const line = h("p", { class: "calc-expr" }), big = h("p", { class: "calc-result", "aria-live": "polite" }), note = h("p", { class: "calc-note", role: "status" });
  const screen = h("div", { class: "calc-screen", tabindex: 0, role: "group", "data-key": "calc-screen", "aria-label": "Écran de la calculatrice. Tu peux taper ton calcul au clavier." }, line, big);
  const draw = () => { line.textContent = state.expr ? pretty(state.expr) + (state.result ? (state.about ? " ≈" : " =") : "") : "Tape ton calcul"; line.classList.toggle("empty", !state.expr); big.textContent = state.result; note.textContent = state.error; };
  const hit = (key: string) => { Object.assign(state, press(state, key)); sound(); draw(); };
  const box = h("section", { class: "calc", "aria-label": "Calculatrice", on: { keydown: (e: KeyboardEvent) => { const k = keyOf(e); if (!k) return; e.preventDefault(); e.stopPropagation(); hit(k); } } }, screen,
    h("div", { class: "calc-keys" }, KEYS.map((k) => h("button", { type: "button", class: `calc-key${isDigit(k) || k === "," ? "" : k === "=" ? " equal" : k === "C" || k === "⌫" ? " wipe" : " op"}`, "data-key": `calc-${k}`, "aria-label": NAMES[k] ?? k, on: { click: () => hit(k) } }, k))), note);
  draw(); return box;
}

// Les claviers du jeu sur téléphone. Ceux du système s'ouvrent selon le bord du téléphone et cachent la moitié de l'écran : ici, tout reste dans le sens de la page.
import { button, h, icon, tidyText } from "./dom.ts";
import { phone } from "./phone.ts";

export interface Asking { label: string; tick?: () => void; dialog: (el: HTMLElement, label: string) => () => void }
const LETTERS = ["azertyuiop", "qsdfghjklm", "⇧wxcvbn'⌫"], SIGNS = ["1234567890", "éèêàâçùûîô", "ïëœ.:;-()⌫"];
const NAMES: Record<string, string> = { "⌫": "Effacer", "⇧": "Majuscule", "−": "Moins", ",": "Virgule", " ": "Espace", "'": "Apostrophe" };

/** Une touche répond dès que le doigt se pose : on tape vite, même à deux pouces. */
const key = (k: string, press: (k: string) => void, face: Node | string = k, cls = "") => h("button", { type: "button", class: `btn b-papier ${cls}`, tabindex: -1, "data-k": k, "aria-label": NAMES[k] ?? k, onpointerdown: (e: PointerEvent) => { e.preventDefault(); if (!e.button) press(k); }, onclick: (e: MouseEvent) => { if (!e.detail && !(e as PointerEvent).pointerType) press(k); } }, face);

/** Une case se remplit dans une grande fiche : un pavé pour les nombres, des lettres pour les textes. */
export function bigField(input: HTMLInputElement, o: Asking & { number: boolean; negative?: boolean; done: (v: string) => void }): void {
  if (!phone) return; input.readOnly = true; input.inputMode = "none"; const most = input.maxLength > 0 ? input.maxLength : o.number ? 8 : 40;
  input.addEventListener("click", (e) => {
    // Un bloc en main : toucher la case, c'est l'y poser, pas ouvrir le clavier.
    if (input.classList.contains("possible")) return;
    e.stopPropagation(); let close = () => {}, v = input.value, fresh = v !== "", capital = !v, signs = /^-?\d+([.,]\d+)?$/.test(v); // Une case qui contient un nombre s'ouvre sur les chiffres.
   
    // Le texte déjà là est surligné : la première touche le remplace. Le toucher permet de le compléter.
    const field = h("div", { class: "grand-champ", role: "textbox", tabindex: 0, autofocus: true, "aria-label": o.label, onclick: () => { fresh = false; show(); }, onkeydown: (k: KeyboardEvent) => { if (k.key === "Enter") { k.preventDefault(); ok(); } else if (k.key === "Backspace") type("⌫"); else if (k.key.length === 1 && !k.ctrlKey && !k.metaKey) { k.preventDefault(); if (!o.number || /[\d,.-]/.test(k.key)) type(k.key === "." && o.number ? "," : k.key === "-" && o.number ? "−" : k.key); } if (k.key !== "Escape") k.stopPropagation(); } });
    const show = () => { field.replaceChildren(h("span", { class: fresh ? "surligne" : "" }, v), h("i", { class: "curseur" })); field.scrollTop = field.scrollHeight; };
    const ok = () => { close(); o.done(o.number ? v : v.trim()); };
    const type = (k: string) => {
      o.tick?.(); if (k === "⌫") v = fresh ? "" : v.slice(0, -1); else if (k === "−" && o.number) v = fresh ? "-" : v.startsWith("-") ? v.slice(1) : `-${v}`; else { const next = (fresh ? "" : v) + k; if (next.length <= most) v = next; }
      fresh = false; const caps = capital; capital = !v || /[?!.] $/.test(v); show(); if (caps !== capital) letters();
    };
    const box = h("div", { class: o.number ? "pave" : "clavier" });
    const letters = () => {
      if (o.number) return; const up = capital && !signs, press = (k: string) => { if (k === "⇧") { capital = !capital; letters(); } else type(up ? k.toUpperCase() : k); };
      box.replaceChildren(...(signs ? SIGNS : LETTERS).map((r) => h("div", null, [...r].map((k) => key(k, press, k === "⌫" ? icon("backspace") : k === "⇧" ? icon("arrow-fat-up") : up ? k.toUpperCase() : k, k === "⇧" ? `large ${capital ? "mise" : ""}` : k === "⌫" ? "large" : "")))),
        h("div", null, key("alt", () => { signs = !signs; letters(); }, signs ? "abc" : "123 éà", "tres-large"), key(",", type), key(" ", type, "espace", "espace"), key("?", type), key("!", type), button("Valider", ok, { look: "vert", icon: "check", cls: "valider" })));
    };
    if (o.number) box.append(...[..."123456789", o.negative ? "−" : ",", "0", "⌫"].map((k) => key(k, type, k === "⌫" ? icon("backspace") : k))); else letters(); show();
    close = o.dialog(h("div", { class: `feuille saisie ${o.number ? "nombre" : "texte"}` }, h("p", null, tidyText(o.label)), field, box, o.number && button("Valider", ok, { look: "vert", big: true, icon: "check" })), o.label);
  });
}

export interface Choice { value: string; label: string }
/** Un menu déroulant devient un bouton qui ouvre la liste des choix. */
export function bigChoice(name: string, now: string, choices: readonly Choice[], o: Asking & { done: (v: string) => void }): HTMLButtonElement {
  return h("button", { type: "button", class: "liste", "aria-label": name, "aria-haspopup": "dialog", onclick: (e: MouseEvent) => {
    e.stopPropagation(); let close = () => {}; close = o.dialog(h("div", { class: "feuille choisir" }, h("h2", null, tidyText(o.label)), h("div", { class: `choix-menu ${choices.some((c) => c.label.length > 14) ? "longs" : ""}` }, choices.map((c) => h("button", { type: "button", class: `btn ${c.value === now ? "b-jaune" : "b-papier"}`, "aria-pressed": String(c.value === now), autofocus: c.value === now, onclick: () => { o.tick?.(); close(); if (c.value !== now) o.done(c.value); } }, h("span", null, c.label))))), o.label);
  } }, h("span", null, choices.find((c) => c.value === now)?.label ?? now));
}

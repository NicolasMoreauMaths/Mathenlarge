// « Nouveau ! » : ce que le chemin vient d'ouvrir, en grand, avant de commencer la matinée.
import type { PathStep } from "../schemas/index.ts";
import type { App } from "./app.ts";
import { h, pic, reducedMotion } from "./dom.ts";

/** gift : l'objectif n'était pas atteint, la tante l'ouvre quand même */
export function showNovelty(app: App, step: PathStep, gift: boolean, end: () => void) {
  const close = () => { document.removeEventListener("keydown", stay); root.classList.add("out"); app.audio.play("page"); setTimeout(() => { if (root.isConnected) { root.remove(); end(); } }, reducedMotion() ? 0 : 220); }, go = h("button", { type: "button", class: "btn vert", "data-novelty": "end", on: { click: close } }, "Voir ça");
  const root = h("div", { class: "scene novelty", role: "dialog", "aria-modal": "true", "aria-label": `Nouveau : ${step.reward.title}` },
    h("div", { class: "nov" }, h("p", { class: "nov-tag" }, "Nouveau !"), h("div", { class: "nov-pic" }, h("i", { class: "nov-rays" }), pic(step.reward.icon)), h("h2", null, step.reward.title), h("p", null, step.reward.text), gift && h("p", { class: "nov-gift" }, "L'objectif n'est pas atteint, mais Tante Odette te fait confiance."), go));
  const stay = (e: KeyboardEvent) => { if (!root.isConnected || document.querySelector("dialog[open]")) return; if (e.key === "Tab") { e.preventDefault(); go.focus(); } else if (e.key === "Escape") close(); };
  document.addEventListener("keydown", stay); document.body.append(root); app.audio.play("unlock"); go.focus({ preventScroll: true });
}

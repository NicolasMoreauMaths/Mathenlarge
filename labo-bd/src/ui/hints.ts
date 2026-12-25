// Les rappels : on les demande, ils ne donnent jamais la réponse. Le premier est gratuit, le prix des suivants est annoncé.
import { nextHint, openedHints, openHint, type Session } from "../engine/session.ts";
import type { Scene } from "../schemas/index.ts";
import { ui } from "./art.ts";
import { button, h, iconButton, plural } from "./dom.ts";
import type { Game } from "./game.ts";

export function hintButton(g: Game, scene: Scene, get: () => Session, set: (s: Session) => void, /** Dans un hors-série, il n'y a pas de bilan : les indices ne coûtent rien. */ free = false): HTMLButtonElement {
  return iconButton("lightbulb", "Demander un indice", () => {
    const draw = () => {
      const s = get(), open = openedHints(scene, s), next = nextHint(scene, s), later = !next && s.hints < scene.graduated_hints.length;
      box.replaceChildren(h("h2", null, h("img", { src: ui("ampoule"), alt: "" }), "Indices"), open.length ? h("ol", null, open.map((x) => h("li", null, h("small", null, x.about), h("p", null, g.text(x.text))))) : h("p", null, "Bloqué ? Demande un indice : il te met sur la piste, sans donner la réponse."),
        next ? button(h("span", null, open.length ? "Un autre indice" : "Un indice", h("small", null, next.cost && !free ? `coûte ${plural(next.cost, "point")} au bilan` : "gratuit")), () => { g.cue("hint_open"); set(openHint(scene, get())); draw(); }, { look: "jaune", big: true, icon: "lightbulb" }) : h("p", { class: "note" }, later ? "Les autres indices parlent du script : ils s'ouvriront dans l'atelier." : "Tu as tous les indices de cette scène."), button("Retour au jeu", () => g.closeDialog(), { icon: "arrow-left" }));
    };
    const box = h("div", { class: "feuille petite indices" }); g.coach.hide(); g.cue("panel_in"); g.dialog(box, { label: "Indices", bare: true }); draw(); (box.querySelector("button") as HTMLElement).focus();
  }, { look: "jaune", tip: "hint", key: "I", cls: "indice" });
}
/** Compte le temps passé, page visible seulement. */
export function stopwatch(tick: (seconds: number) => void): () => void { let last = performance.now(); const id = setInterval(() => { const now = performance.now(); if (!document.hidden) tick(Math.min(2, (now - last) / 1000)); last = now; }, 1000); return () => clearInterval(id); }

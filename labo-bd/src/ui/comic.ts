// Lecture d'une planche : les cases se dessinent l'une après l'autre.
import type { ComicPanel, Scene } from "../schemas/index.ts";
import { place, preload } from "./art.ts";
import { button, h, iconButton, steps, tidyText } from "./dom.ts";
import type { Game, Screen, ScreenMaker } from "./game.ts";
import { topBar } from "./hud.ts";
import { comicPage, storyMesh } from "./page.ts";
import { crossPage, stains } from "./noir.ts";
import { shake } from "./effects.ts";
import { comicPanel, panelImages } from "./panel.ts";
import { arcScreen } from "./arcs.ts";
import { narrow, phone, slideTo, tall } from "./phone.ts";

export const comicScreen = (panels: readonly ComicPanel[], scene: Scene | null, title: string, done: () => void, o: { /** Dernier bouton. */ last?: string; back?: () => void; sub?: string } = {}): ScreenMaker => (g: Game): Screen => {
  if (scene) g.darken(g.arcOf(scene)); const noir = scene ? g.dark?.noir : undefined, ghost = noir && scene && noir.crosses.includes(scene.id) ? noir : null; let walked = 0;
  const views = panels.map((p, i) => comicPanel(g, p, scene, i + 1)); let shown = 0;
  void preload(panels.flatMap((p) => panelImages(g, p, scene)));
  // Rangées de six sixièmes ; une rangée incomplète est élargie.
  const rows: number[][] = [[]]; let left = 6; panels.forEach((p, i) => { if (p.layout.span > left) { rows.push([]); left = 6; } rows.at(-1)!.push(i); left -= p.layout.span; });
  const next = button("Suite", () => advance(), { look: "jaune", big: true, icon: "arrow-right", tip: "next-panel", key: "Espace" });
  const spans = rows.map((r) => r.map((i) => panels[i]!.layout.span)), wide = panels.map((p) => 0.8 + p.layout.span * 0.075);
  const book = comicPage(views.map((v, i) => ({ el: v.el, over: v.over, cls: panels[i]!.flashback ? "souvenir" : "", place: (poly) => v.layout(poly) })), () => (phone ? storyMesh([wide], title.length, 5 / panels.length) : narrow() ? storyMesh(panels.map(() => [1]), 1) : rows.length === 1 && tall() ? storyMesh(panels.map(() => [1]), title.length) : storyMesh(spans, title.length)), { cls: "histoire" });
  if (noir) book.el.insertBefore(stains(3, title.length), book.el.querySelector(".dessus-case")); book.el.style.setProperty("--cases", String(phone ? wide.reduce((a, b) => a + b, 0) : panels.length)); const page = h("div", { class: "page", onclick: () => advance() }, book.el);
  const reveal = () => { const v = views[shown]!; for (const e of [v.el, v.over, book.frames[shown]!]) e.classList.add("visible"); v.layout(); shown++; g.cue(shown === 1 ? "panel_in" : "page_turn"); if (panels[shown - 1]!.onomatopoeia) { g.cue("splash"); setTimeout(() => shake(book.el, true), 420); } if (phone) slideTo(v.el, g.calm); else if (narrow()) v.el.scrollIntoView({ behavior: g.calm ? "auto" : "smooth", block: "center" }); if (shown === views.length) { if (ghost) walked = window.setTimeout(() => crossPage(g, book.el, ghost, title.length), g.calm ? 0 : 900); next.replaceChildren(...button(o.last ?? (scene ? "À l'enquête !" : "Fermer l'album"), () => {}, { icon: scene ? "magnifying-glass" : o.last ? "arrow-right" : "check" }).childNodes); next.classList.add("pret"); } };
  let last = 0;
  function advance(): void { if (performance.now() - last < 220) return; last = performance.now(); if (shown < views.length) reveal(); else { g.cue("ui_click"); done(); } }
  const back = o.back ?? (() => void g.go(arcScreen(scene ? g.arcOf(scene) : g.content.arcs.find((a) => a.finale_panels === panels)!)));
  const el = h("main", { class: "ecran-bd avec-barre", style: { "--decor": `url(${place(panels[0]!.backdrop)})` } }, topBar(g, { back: { label: "Quitter la scène", go: back }, title: tidyText(title), sub: o.sub ?? (scene ? steps("histoire") : "Dernière page") }), h("div", { class: "contenu" }, page), h("footer", null, views.length > 1 && iconButton("skip-forward", "Montrer toute la planche", () => { while (shown < views.length) reveal(); }), next));
  return { el, back, leave: () => { clearTimeout(walked); book.watch.disconnect(); }, ready: () => { void document.fonts.ready.then(() => { book.layout(); reveal(); g.tip("comic"); }); }, key: (e) => { if ([" ", "Enter", "ArrowRight"].includes(e.key) && !(e.target instanceof HTMLButtonElement && e.target !== next && e.key !== "ArrowRight")) { advance(); return true; } if (e.key === "Escape") { back(); return true; } } };
};

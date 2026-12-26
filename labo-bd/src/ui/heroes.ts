// Choix du héros : six cases inclinées, une fiche. Tous ont les mêmes capacités, seul le style change.
import { arcsScreen } from "./arcs.ts";
import { castFigure, place } from "./art.ts";
import { button, h, tidyText } from "./dom.ts";
import type { Game, Screen } from "./game.ts";
import { topBar } from "./hud.ts";
import { titleScreen } from "./title.ts";
import { pow } from "./bubbles.ts";

export function heroScreen(g: Game): Screen {
  g.audio.playTheme(g.content.audio.screens.title); g.audio.playBackdrop("vestiaire");
  const heroes = g.content.casting.heroes; let now = g.profile.hero_id ? g.hero : heroes[0]!;
  const strips = heroes.map((x) => { const f = castFigure(x.id, "héros", "neutre"); return h("button", { type: "button", role: "radio", class: "bande", "aria-label": x.name, style: { "--c1": x.colors.main, "--c2": x.colors.second, "--c3": x.colors.accent }, onclick: () => { if (now === x) return; now = x; g.cue("costume"); paint(); } }, h("span", { class: "dedans" }, h("i", { class: "rayons" }), h("img", { src: f.src, alt: "", style: { "--h": f.h } }), h("b", null, x.name))); });
  const card = h("article", { class: "fiche", "aria-live": "polite" });
  const choose = () => { g.save({ ...g.profile, hero_id: now.id }); g.cue("lock_open"); void g.go(arcsScreen(), { word: now.power.onomatopoeia }); };
  const paint = () => {
    strips.forEach((s, i) => { const on = heroes[i] === now; s.setAttribute("aria-checked", String(on)); s.tabIndex = on ? 0 : -1; });
    const f = castFigure(now.id, "héros", "pointe");
    card.style.setProperty("--c1", now.colors.main); card.style.setProperty("--c2", now.colors.second);
    card.replaceChildren(h("div", { class: "pose" }, h("i", { class: "rayons" }), h("img", { src: f.src, alt: "", style: { "--h": f.h } }), pow(now.power.onomatopoeia, "eclair", 3)), h("div", { class: "texte" }, h("h2", null, now.name), h("p", { class: "devise" }, tidyText(`« ${now.lines.select} »`)), h("p", null, tidyText(now.bio)), h("p", { class: "pouvoir" }, h("b", null, now.power.name), " ", tidyText(now.power.visual)), button(`Jouer avec ${now.name}`, choose, { look: "jaune", big: true, icon: "play" })));
  };
  paint();
  const el = h("main", { class: "ecran-heros avec-barre", style: { "--decor": `url(${place("vestiaire")})` } }, topBar(g, { back: { label: "Écran titre", go: () => void g.go(titleScreen) }, title: "Choisis ton héros", sub: "Mêmes blocs pour tous : seul le style change." }), h("div", { class: "contenu" }, h("div", { class: "bandes", role: "radiogroup", "aria-label": "Héros" }, strips), card));
  return { el, back: () => void g.go(titleScreen), ready: () => strips[heroes.indexOf(now)]!.focus({ preventScroll: true }), key: (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { const i = (heroes.indexOf(now) + d + heroes.length) % heroes.length; strips[i]!.click(); strips[i]!.focus(); return true; }
    if (e.key === "Enter" && !(document.activeElement?.classList.contains("btn"))) { choose(); return true; } if (e.key === "Escape") { void g.go(titleScreen); return true; } } };
}

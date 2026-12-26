// Écran titre : la couverture de l'album.
import { nextScene } from "../engine/profile.ts";
import { isSketched, nextSketch } from "../engine/sketches.ts";
import { playNext } from "./sketches.ts";
import { arcScreen, arcsScreen } from "./arcs.ts";
import { castFigure, place, ui } from "./art.ts";
import { pow } from "./bubbles.ts";
import { button, h, icon, iconButton, tidyText } from "./dom.ts";
import type { Game, Screen } from "./game.ts";
import { heroScreen } from "./heroes.ts";
import { muteButton, openMenu } from "./hud.ts";
import { openingScreen } from "./opening.ts";
import { studioScreen } from "./studio.ts";
import { wardrobeScreen } from "./wardrobe.ts";
import { trophiesScreen } from "./trophies.ts";

export function titleScreen(g: Game): Screen {
  g.audio.playTheme(g.content.audio.screens.title); g.audio.playBackdrop("toit");
  const p = g.profile, started = p.hero_id !== null, others = g.content.casting.heroes.filter((x) => x.id !== g.hero.id);
  // La partie à reprendre : une scène commencée, sinon la suite du dernier arc entamé.
  const all = g.content.arcs.flatMap((a) => a.scenes), draft = all.filter((s) => p.drafts[s.id]).at(-1), arc = [...g.content.arcs].reverse().find((a) => a.scenes.some((s) => p.scenes[s.id]?.done || s.sketches.some((k) => isSketched(p, s, k))) && nextScene(p, a)), next = started ? draft ?? (arc ? nextScene(p, arc) : null) : null;
  const who = (id: string, costume: string, pose: string, cls: string) => { const f = castFigure(id, costume, pose); return h("img", { class: `vedette ${cls}`, src: f.src, alt: "", style: { "--h": f.h } }); };
  const go = () => { g.cue("arc_start"); void g.go(started ? arcsScreen() : openingScreen, started ? {} : { word: "VLAN !" }); };
  const el = h("main", { class: "ecran-titre", onpointermove: (e: PointerEvent) => { el.style.setProperty("--px", String(e.clientX / innerWidth - 0.5)); el.style.setProperty("--py", String(e.clientY / innerHeight - 0.5)); } },
    h("img", { class: "ciel", src: place("toit"), alt: "" }), h("i", { class: "rayons" }), h("i", { class: "ombre" }), pow("BOUM !", "splash", 4), pow("ZAP !", "eclair", 9), pow("VLAN !", "metal", 2), who("gommeur", "ombre", "en-garde", "geant"),
    h("div", { class: "equipe" }, who(others[1]!.id, "héros", "pointe", "p1"), who(others[2]!.id, "héros", "en-garde", "p2"), who(others[0]!.id, "héros", "vole", "p4"), who(g.hero.id, "héros", "victoire", "p3"), who("croquis", "allumé", "victoire", "p5")),
    h("div", { class: "affiche" }, h("img", { class: "logo", src: ui("titre"), alt: "Labo BD : Code-Héros" }), h("p", { class: "accroche" }, tidyText("Fouille les cases. Trouve la règle. Programme la suite.")),
      h("nav", null, next && button(h("span", null, "Continuer", h("small", null, tidyText((nextSketch(p, next) ?? next).title))), () => { g.cue("arc_start"); playNext(g, next, g.arcOf(next).scenes.indexOf(next) + 1); }, { look: "jaune", big: true, icon: "play" }), button(started ? "Les albums" : "Jouer", go, { look: next ? "papier" : "jaune", big: true, icon: next ? "map-trifold" : "play" }), h("div", { class: "petits" }, started && button("Changer de héros", () => void g.go(heroScreen), { icon: "users-three" }), started && button("Vestiaire", () => void g.go(wardrobeScreen()), { icon: "t-shirt" }), started && button("Atelier libre", () => { g.cue("arc_start"); void g.go(studioScreen); }, { icon: "paint-brush", look: "rouge" }), started && button("Succès", () => void g.go(trophiesScreen), { icon: "trophy" })))),
    // Le jeu est un atelier du site : on revient à son accueil d'ici.
    h("a", { class: "btn vers-site", href: "../index.html", "aria-label": "Retour au site Mathenlarge" }, icon("arrow-left"), h("span", null, "Mathenlarge")), h("div", { class: "coin" }, muteButton(g), iconButton("gear-six", "Menu et réglages", () => openMenu(g))));
  void arcScreen;
  return { el, key: (e) => { if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) { (el.querySelector("nav .btn") as HTMLButtonElement).click(); return true; } if (e.key.toLowerCase() === "m") { (el.querySelector(".son") as HTMLButtonElement).click(); return true; } } };
}

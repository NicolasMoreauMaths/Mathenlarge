// Le mur des succès.
import { progressOf } from "../engine/achievements.ts";
import { bestRank } from "../engine/profile.ts";
import { RANKS } from "../schemas/index.ts";
import { arcsScreen } from "./arcs.ts";
import { place, ui } from "./art.ts";
import { h, tidyText } from "./dom.ts";
import type { Game, Screen } from "./game.ts";
import { topBar } from "./hud.ts";

export function trophiesScreen(g: Game): Screen {
  g.audio.playTheme(g.content.audio.screens.summary); g.audio.playBackdrop("hall-labo");
  const p = g.profile, list = g.content.achievements, won = list.filter((a) => p.achievements.includes(a.id)).length, ranks = g.content.arcs.flatMap((a) => a.scenes).map((s) => bestRank(g.content, p.scenes[s.id]));
  const tiles = list.map((a) => {
    const got = p.achievements.includes(a.id), { value, goal } = progressOf(g.content, p, a), hidden = a.secret && !got;
    return h("li", { class: got ? "gagne" : "" }, h("img", { src: ui(`succes-${a.id}${got ? "" : "-gris"}`), alt: "" }), h("div", null, h("b", null, hidden ? "Succès secret" : tidyText(a.name)), h("p", null, hidden ? "Il se révèle quand on le gagne." : tidyText(a.description)), !got && !hidden && goal > 1 && h("span", { class: "barre-progres", role: "img", "aria-label": `${value} sur ${goal}`, style: { "--q": Math.min(1, value / goal) } }, h("small", null, `${Math.min(value, goal)}/${goal}`))));
  });
  const el = h("main", { class: "ecran-succes avec-barre", style: { "--decor": `url(${place("hall-labo")})` } }, topBar(g, { back: { label: "Les albums", go: () => void g.go(arcsScreen()) }, title: "Succès", sub: `${won} sur ${list.length}`, right: h("div", { class: "rangs" }, RANKS.map((r) => h("span", null, h("img", { src: ui(`rang-${r}`), alt: `Rang ${r}` }), `× ${ranks.filter((x) => x === r).length}`))) }), h("div", { class: "contenu" }, h("ul", null, tiles)));
  return { el, back: () => void g.go(arcsScreen()), key: (e) => { if (e.key === "Escape") { void g.go(arcsScreen()); return true; } } };
}

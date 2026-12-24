// L'écran titre et le choix du scénario.
import type { Scenario } from "../schemas/index.ts";
import { cafeToKeep, campaignOf } from "../engine/session.ts";
import type { App } from "./app.ts";
import { eur, h, pic, plural } from "./dom.ts";

const COVER: Record<number, string> = { 1: "espresso", 2: "ev-cafe_plus_cher", 3: "attente" }, OPEN = "am-grande_salle";
export function titleScreen(app: App): HTMLElement[] {
  const { engine, save } = app, { profile } = save, going = campaignOf(save);
  const card = (sc: Scenario) => {
    const best = profile.best[sc.id], here = going?.scenario_id === sc.id, mine = cafeToKeep(save, sc.id), day = mine && (mine.free ? mine.day : mine.day + 1);
    const begin = () => (going ? app.dialogs.confirm("Commencer une nouvelle partie ?", `Ta partie « ${engine.scenarioOf(going).title} » (jour ${going.day}) sera remplacée. Tes succès, eux, restent.`, "Nouvelle partie", () => app.start(sc.id)) : app.dialogs.intro(sc));
    return h("li", { class: `scenario${here ? " here" : ""}` },
      h("div", { class: "scenario-top" }, pic(sc.upgrades.length === engine.content.upgrades.length ? OPEN : COVER[sc.level]!, "cover"), h("div", null, h("p", { class: "tag" }, sc.level_label), h("h2", null, sc.title), h("p", { class: "sub" }, sc.subtitle)), best && h("div", { class: "best", title: `Meilleur résultat : rang ${best.rank}, ${eur(best.net_profit)}` }, pic(`rang-${best.rank}`, "", `Meilleur rang : ${best.rank}`))),
      !(here && mine) && h("ul", { class: "notions" }, sc.notions.map((n) => h("li", null, n))),
      h("div", { class: "scenario-foot" }, here && h("button", { type: "button", class: "btn cuivre", "data-key": "resume", on: { click: () => app.resume(sc.id, "campaign") } }, "Reprendre", h("small", null, `jour ${going!.day}`)),
        mine && h("button", { type: "button", class: `btn ${here ? "creme" : "cuivre"}`, "data-key": "mine", title: "Ton café en mode libre, sans date de fin", on: { click: () => app.resume(sc.id, "free") } }, "Mon café", h("small", null, `jour ${day}`)),
        h("button", { type: "button", class: here || mine ? "btn creme small" : "btn vert", "data-scenario": sc.id, on: { click: begin } }, here ? "Recommencer" : best ? "Rejouer" : "Jouer"), !here && !mine && h("span", { class: "days" }, plural(sc.duration_days, "jour"))));
  };
  const small = (icon: string, label: string, act: () => void) => h("button", { type: "button", class: "btn bois", on: { click: act } }, pic(icon), label);
  return [h("div", { class: "title" },
    h("header", { class: "logo" }, pic("logo"), h("h1", null, h("span", null, "Espresso"), h("em", null, "&"), h("span", null, "Équations"))),
    h("p", { class: "pitch" }, "Tiens ton café, fixe tes prix, remplis ta réserve… et fais parler les chiffres."),
    h("ol", { class: "scenarios" }, engine.content.scenarios.map(card)),
    h("nav", { class: "title-nav", "aria-label": "Menu" }, small("succes", `Succès ${profile.achievements.length}/${engine.content.achievements.length}`, () => app.dialogs.achievements()), small("lexique", "Lexique", () => app.dialogs.lexicon()), small("radio", "Radio", () => app.dialogs.radio()), small("reglages", "Réglages", () => app.dialogs.settings()), app.dialogs.home()))];
}

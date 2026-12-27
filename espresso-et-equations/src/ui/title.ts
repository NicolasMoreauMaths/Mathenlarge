// L'écran titre : les quatre cafés, et où en est l'histoire de chacun.
import type { Scenario } from "../schemas/index.ts";
import { cafeToKeep, campaignOf, kioskFor } from "../engine/session.ts";
import type { App } from "./app.ts";
import { eur, h, int, pic, plural } from "./dom.ts";

const coverOf = (sc: Scenario) => (sc.staff.length > 4 ? OPEN : COVER[sc.level]!);
const COVER: Record<number, string> = { 1: "espresso", 2: "ev-cafe_plus_cher", 3: "attente" }, OPEN = "am-grande_salle";
export function titleScreen(app: App): HTMLElement[] {
  const { engine, save } = app, { profile } = save, cafes = engine.content.scenarios.filter((s) => !s.prologue), going = cafes.filter((sc) => campaignOf(engine, save, sc.id)).length;
  const card = (sc: Scenario) => {
    const best = profile.best[sc.id], now = campaignOf(engine, save, sc.id), mine = cafeToKeep(save, sc.id), day = mine && (mine.free ? mine.day : mine.day + 1), kiosk = kioskFor(engine, sc.id);
    const begin = () => (now ? app.dialogs.confirm("Recommencer cette histoire ?", `Ton histoire « ${sc.title} » repart du début${kiosk && !profile.nest_egg ? ", au kiosque" : ""}. Ce que tu y as fait sera remplacé. Tes autres cafés, tes succès et ta déco restent.`, "Recommencer", () => app.start(sc.id)) : app.dialogs.intro(sc));
    /** Où en est cette histoire : le lieu, le jour, l'argent */
    const state = now && (now.stage === "keys" ? [pic("etoile"), h("b", null, "Kiosque fini"), h("span", null, `${eur(Math.max(0, now.run.cash))} pour ta caisse`)]
      : [pic(now.stage === "kiosk" ? "espresso" : "calendrier"), h("b", null, `${now.stage === "kiosk" ? "Au kiosque, jour" : "Jour"} ${int(now.run.day)} sur ${int(engine.scenarioOf(now.run).duration_days)}`), h("span", null, pic("pieces"), eur(now.run.cash)), now.stage === "cafe" && engine.opened(now.run).features.includes("reputation") && h("span", null, pic("reputation"), int(now.run.reputation))]);
    return h("li", { class: `scenario${now ? " here" : ""}`, "data-cafe": sc.id },
      h("div", { class: "scenario-top" }, pic(coverOf(sc), "cover"), h("div", null, h("p", { class: "tag" }, sc.level_label), h("h2", null, sc.title), h("p", { class: "sub" }, sc.subtitle)), best && h("div", { class: "best", title: `Meilleur résultat : rang ${best.rank}, ${eur(best.net_profit)}` }, pic(`rang-${best.rank}`, "", `Meilleur rang : ${best.rank}`))),
      state ? h("p", { class: "scenario-state", "data-stage": now!.stage }, state) : !mine && h("ul", { class: "notions" }, sc.notions.map((n) => h("li", null, n))),
      h("div", { class: "scenario-foot" },
        now && (now.stage === "keys" ? h("button", { type: "button", class: "btn vert", "data-key": `keys-${sc.id}`, on: { click: () => app.keys(sc.id) } }, "Prendre les clés")
          : h("button", { type: "button", class: "btn cuivre", "data-key": `resume-${sc.id}`, on: { click: () => app.resume(sc.id, "campaign") } }, "Reprendre")),
        mine && h("button", { type: "button", class: `btn ${now ? "creme" : "cuivre"}`, "data-key": `mine-${sc.id}`, title: "Ton café en mode libre, sans date de fin", on: { click: () => app.resume(sc.id, "free") } }, "Mon café", h("small", null, `jour ${day}`)),
        h("button", { type: "button", class: now || mine ? "btn creme small" : "btn vert", "data-scenario": sc.id, on: { click: begin } }, now ? "Recommencer" : best ? "Rejouer" : "Jouer"), !now && !mine && h("span", { class: "days" }, plural(sc.duration_days, "jour"))));
  };
  const small = (icon: string, label: string, act: () => void) => h("button", { type: "button", class: "btn bois", on: { click: act } }, pic(icon), label);
  return [h("div", { class: "title" },
    h("header", { class: "logo" }, pic("logo"), h("h1", null, h("span", null, "Espresso"), h("em", null, "&"), h("span", null, "Équations"))),
    h("p", { class: "pitch" }, going > 1 ? `${int(going)} histoires en cours : chacune garde sa caisse et son jour.` : going || profile.scenarios_finished ? "Tiens ton café, fixe tes prix, remplis ta réserve… et fais parler les chiffres." : "Choisis le café de ta classe. Chaque histoire commence par cinq jours au kiosque."),
    h("ol", { class: "scenarios" }, cafes.map(card)),
    h("nav", { class: "title-nav", "aria-label": "Menu" }, small("succes", `Succès ${profile.achievements.length}/${engine.content.achievements.length}`, () => app.dialogs.achievements()), small("lexique", "Lexique", () => app.dialogs.lexicon()), small("radio", "Radio", () => app.dialogs.radio()), small("reglages", "Réglages", () => app.dialogs.settings()), app.dialogs.home()))];
}

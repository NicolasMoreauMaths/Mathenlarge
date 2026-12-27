// Le café à ton goût : son nom, ses couleurs, ses meubles (gratuits), et ses objets : chacun a un prix, et apporte un bonus pour toujours, dans tous tes cafés.
import { cafeOf, ownsDecor } from "../engine/session.ts";
import type { App } from "./app.ts";
import { eur, h, pic, word } from "./dom.ts";
import { effectText } from "./team.ts";

export function decorPanel(app: App): HTMLElement {
  const { engine, save, run, draft } = app, d = engine.content.decor, cafe = cafeOf(engine, save), active = engine.decorOf(engine.setupAfter(run, draft)), tips = engine.effect(engine.setupAfter(run, draft), "tips_percent").reduce((a, b) => a + b, 0), sample = (id: string) => h("img", { src: `images/deco/${id}.webp`, alt: "", draggable: "false", decoding: "async" });
  const name = h("input", { type: "text", id: "cafe-name", value: cafe.name, maxlength: d.name.max_length, autocomplete: "off", spellcheck: "false", "data-key": "cafe-name", on: { input: () => app.stage.set({ cafe: { ...cafeOf(engine, app.save), name: name.value || " " } }), change: () => app.decorate({ name: name.value }), keydown: (e: KeyboardEvent) => { if (e.key === "Enter") name.blur(); } } });
  const idea = () => { const others = d.name.ideas.filter((x) => x !== cafe.name); app.decorate({ name: others[Math.floor(Math.random() * others.length)]! }); };
  const choice = (key: "floor" | "walls" | "counter" | "furniture", title: string, list: readonly { id: string; name: string }[]) => h("fieldset", { class: `swatches ${key}` }, h("legend", null, title), h("div", null, list.map((x) => h("button", { type: "button", class: cafe[key] === x.id ? "on" : "", "aria-pressed": cafe[key] === x.id, "data-key": `${key}-${x.id}`, on: { click: () => app.decorate({ [key]: x.id }) } }, sample(`${key}-${x.id}`), h("span", null, x.name)))));
  return h("div", { class: "decor" },
    h("div", { class: "naming" }, h("label", { for: "cafe-name" }, "Le nom de ton café"), h("div", null, name, h("button", { type: "button", class: "btn small creme", "data-key": "name-idea", on: { click: idea } }, "Une idée"))),
    choice("walls", "Les murs", d.walls), choice("floor", "Le sol", d.floors), choice("counter", "Le comptoir", d.counters), choice("furniture", "Les tables et les chaises", d.furniture),
    h("fieldset", { class: "objects" }, h("legend", null, "Les objets"),
      h("p", { class: "objects-how" }, "Un objet se paie une seule fois, avec ta caisse, à l'ouverture. Ensuite il est à toi pour toujours, dans tous tes cafés, et son bonus compte tant qu'il est installé."),
      h("ul", null, d.items.map((x) => {
        const mine = ownsDecor(engine, save, x.id), on = mine && cafe.items.includes(x.id), buying = draft.buy_decor.includes(x.id), short = !mine && !buying && engine.checkDecisions(run, { ...draft, buy_decor: [...draft.buy_decor, x.id] }).length > 0;
        return h("li", { class: `object${on || buying ? " on" : ""}${mine ? " mine" : ""}`, "data-object": x.id }, sample(`item-${x.id}`),
          h("div", { class: "object-text" }, h("strong", null, x.name), h("p", { class: "gain" }, effectText(x.effect)), h("p", { class: "why-so" }, x.because)),
          h("div", { class: "object-pay" },
            mine ? [h("span", { class: `tag${on ? " ok" : ""}` }, on ? "Installé" : "Rangé : bonus arrêté"), h("button", { type: "button", class: "btn small creme", "data-key": `item-${x.id}`, "aria-pressed": on, on: { click: () => app.decorate({ items: on ? cafe.items.filter((i) => i !== x.id) : [...cafe.items, x.id] }) } }, on ? "Ranger" : "Installer")]
              : buying ? [h("span", { class: "tag ok" }, `Payé à l'ouverture : ${eur(x.price)}`), h("button", { type: "button", class: "btn small creme", "data-key": `item-${x.id}`, on: { click: () => app.buyDecor(x.id) } }, "Annuler")]
              : [h("b", null, eur(x.price)), h("button", { type: "button", class: "btn small vert", "data-key": `item-${x.id}`, disabled: short, title: short ? "Ta caisse ne suffit pas ce matin." : "", on: { click: () => app.buyDecor(x.id) } }, "Acheter"), short && h("small", null, "Caisse trop petite")]));
      }))),
    active.length > 0 && h("section", { class: "bonus-list", "aria-label": "Tes bonus" }, h("h3", null, pic("etoile"), "Tes bonus en ce moment"), h("ul", null, active.map((x) => h("li", null, h("b", null, effectText(x.effect)), h("span", null, x.name)))),
      tips > 0 && h("p", { class: "quiet" }, "Les ", word("pourboire", "pourboires", app.term), ` s'ajoutent sur ton ticket du soir. Tu peux vérifier : ${tips}\u00a0% de tes ventes, c'est tes ventes × ${tips} ÷ 100.`)),
    h("p", { class: "quiet" }, "Ta décoration te suit d'un café à l'autre."));
}

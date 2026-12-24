// Le café à ton goût : son nom, ses couleurs, ses meubles, ses objets. Tout est gratuit, et rien ne change les comptes.
import { cafeOf, ownsDecor } from "../engine/session.ts";
import type { App } from "./app.ts";
import { h, pic } from "./dom.ts";

export function decorPanel(app: App): HTMLElement {
  const { engine, save } = app, d = engine.content.decor, cafe = cafeOf(engine, save), sample = (id: string) => h("img", { src: `images/deco/${id}.webp`, alt: "", draggable: "false", decoding: "async" });
  const name = h("input", { type: "text", id: "cafe-name", value: cafe.name, maxlength: d.name.max_length, autocomplete: "off", spellcheck: "false", "data-key": "cafe-name", on: { input: () => app.stage.set({ cafe: { ...cafeOf(engine, app.save), name: name.value || " " } }), change: () => app.decorate({ name: name.value }), keydown: (e: KeyboardEvent) => { if (e.key === "Enter") name.blur(); } } });
  const idea = () => { const others = d.name.ideas.filter((x) => x !== cafe.name); app.decorate({ name: others[Math.floor(Math.random() * others.length)]! }); };
  const choice = (key: "floor" | "walls" | "counter" | "furniture", title: string, list: readonly { id: string; name: string }[]) => h("fieldset", { class: `swatches ${key}` }, h("legend", null, title), h("div", null, list.map((x) => h("button", { type: "button", class: cafe[key] === x.id ? "on" : "", "aria-pressed": cafe[key] === x.id, "data-key": `${key}-${x.id}`, on: { click: () => app.decorate({ [key]: x.id }) } }, sample(`${key}-${x.id}`), h("span", null, x.name)))));
  return h("div", { class: "decor" },
    h("div", { class: "naming" }, h("label", { for: "cafe-name" }, "Le nom de ton café"), h("div", null, name, h("button", { type: "button", class: "btn small creme", "data-key": "name-idea", on: { click: idea } }, "Une idée"))),
    choice("walls", "Les murs", d.walls), choice("floor", "Le sol", d.floors), choice("counter", "Le comptoir", d.counters), choice("furniture", "Les tables et les chaises", d.furniture),
    h("fieldset", { class: "swatches items-deco" }, h("legend", null, "Les objets"), h("div", null, d.items.map((x) => {
      const mine = ownsDecor(engine, save, x.id), on = cafe.items.includes(x.id), key = engine.content.achievements.find((a) => a.id === x.unlock_id);
      return h("button", { type: "button", class: `${on ? "on" : ""}${mine ? "" : " locked"}`, "aria-pressed": on, "aria-disabled": !mine, title: mine ? x.text : `Se débloque avec le succès « ${key?.title} » : ${key?.text}`, "data-key": `item-${x.id}`, on: { click: () => (mine ? app.decorate({ items: on ? cafe.items.filter((i) => i !== x.id) : [...cafe.items, x.id] }) : app.dialogs.locked(x.id)) } }, sample(`item-${x.id}`), !mine && pic("cadenas", "lock"), h("span", null, x.name));
    }))),
    h("p", { class: "quiet" }, "Ta décoration te suit d'une partie à l'autre."));
}

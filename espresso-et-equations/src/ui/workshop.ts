// L'atelier recette : on prépare une tasse en touchant les ingrédients, puis on met de côté les pièces qui les paient. Ce qui reste, c'est la marge.
import { checkCoins, coinsFor, coinsValue } from "../engine/till.ts";
import type { Coin } from "../engine/till.ts";
import type { App } from "./app.ts";
import { amount, h, pic, price, reducedMotion, word } from "./dom.ts";

/** help : le total du coût est affiché ; sinon, c'est à l'élève de l'additionner */
export function openWorkshop(app: App, recipeId: string, help: boolean, end: () => void) {
  const { engine, run, draft } = app, item = engine.quote(run, draft).items.find((i) => i.recipe.id === recipeId)!, { recipe } = item, parts = engine.partsOf(run, recipe), goods = engine.shelfOf(run).ingredients, still = reducedMotion();
  const title = h("h2", { tabindex: -1 }), say = h("p", { class: "ws-say", role: "status" }), stage = h("div", { class: "ws-stage" }), foot = h("div", { class: "ws-foot" }), root = h("div", { class: "workshop", role: "dialog", "aria-modal": "true", "aria-label": `Préparer : ${recipe.name}` }, h("div", { class: "ws-card" }, title, stage, say, foot)); document.body.append(root);
  const coinPic = (c: Coin) => pic(`piece_${c}`, `coin c${c}`, price(coinsValue([c])));
  /** Fait glisser une image d'un endroit à l'autre avant de redessiner */
  const fly = (from: Element, to: Element, name: string, then: () => void) => {
    if (still) return then(); const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), im = pic(name, "ws-fly"); im.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; root.append(im);
    im.animate([{ transform: "none" }, { transform: `translate(${(b.left - a.left + (b.width - a.width) / 2) / 2}px, ${(b.top - a.top) / 2 - 46}px) scale(1.1)`, offset: 0.5 }, { transform: `translate(${b.left - a.left + (b.width - a.width) / 2}px, ${b.top - a.top + (b.height - a.height) / 2}px) scale(.55)` }], { duration: 380, easing: "ease-in-out" }).finished.then(() => { im.remove(); then(); }, () => { im.remove(); then(); });
  };

  // 1. Composer la tasse
  const inside: string[] = [];
  function mix(first = false) {
    const full = inside.length === parts.length, cup = h("div", { class: `ws-cup${full ? " full" : ""}` }, pic(full ? recipe.id : "ing-gobelets", "", recipe.name));
    title.textContent = recipe.name;
    say.textContent = full ? "C'est prêt ! Regarde ce que cette tasse t'a coûté." : inside.length ? "Et avec ça ?" : "Touche les ingrédients, un par un, pour préparer la tasse.";
    stage.className = "ws-stage mix"; stage.replaceChildren(
      h("ul", { class: "ws-goods" }, parts.map((p) => { const i = goods.get(p.ingredient_id)!, used = inside.includes(i.id); return h("li", null, h("button", { type: "button", class: used ? "used" : "", disabled: used, "data-part": i.id, on: { click: (e: Event) => { if (inside.includes(i.id)) return; inside.push(i.id); const b = e.currentTarget as HTMLElement; app.audio.play(i.id === "cafe_grains" ? "steam" : "pose"); b.classList.add("used"); fly(b.querySelector(".pic")!, cup, `ing-${i.id}`, () => mix()); } } }, pic(`ing-${i.id}`), h("strong", null, i.unit === "pièce" ? "1 gobelet" : `${amount(p.quantity, i.unit)} de ${i.name.toLowerCase().replace(/ .*/, "")}`), h("b", null, price(p.cost)))); })), cup);
    foot.replaceChildren(full ? h("button", { type: "button", class: "btn vert", "data-ws": "sell", on: { click: () => { app.audio.play("page"); pay(); } } }, "Servir le client") : h("span"));
    if (full) { app.audio.play("cup"); foot.querySelector("button")!.focus({ preventScroll: true }); } else if (first) title.focus({ preventScroll: true });
  }

  // 2. Partager les pièces du client
  let counter: Coin[] = [], aside: Coin[] = [];
  function pay() { counter = coinsFor(item.price, item.cost); aside = []; app.audio.play("coin"); share(); }
  function share() {
    const state = checkCoins(aside, item.cost), over = state === "exact";
    title.textContent = `Le client paie ${price(item.price)}`;
    say.textContent = over ? "" : state === "more" ? "C'est trop. Touche une pièce mise de côté pour la reprendre." : aside.length ? "Pas encore assez pour racheter les ingrédients." : "Touche les pièces à mettre de côté pour racheter ces ingrédients.";
    const move = (from: Coin[], to: Coin[], k: number, dish: string) => (e: Event) => { const [c] = from.splice(k, 1); to.push(c!); app.audio.play("coin"); fly(e.currentTarget as Element, stage.querySelector(dish)!, `piece_${c}`, share); };
    const coins = (list: Coin[], to: Coin[], dish: string) => list.map((c, k) => h("button", { type: "button", disabled: over, "aria-label": `Pièce de ${price(coinsValue([c]))}`, "data-coin": c, on: { click: move(list, to, k, dish) } }, coinPic(c)));
    stage.className = `ws-stage share${over ? " over" : ""}`; stage.replaceChildren(
      h("ul", { class: "ws-bill", "aria-label": "Ce que la tasse a coûté" }, parts.map((p) => h("li", null, pic(`ing-${p.ingredient_id}`, "", goods.get(p.ingredient_id)!.name), price(p.cost))), help && h("li", { class: "sum" }, `= ${price(item.cost)}`)),
      h("div", { class: "ws-dish keep" }, h("h3", null, over ? "Ce qui te reste" : "Les pièces du client"), h("div", null, coins(counter, aside, ".pay > div")), over && h("b", null, price(coinsValue(counter)))),
      h("div", { class: "ws-dish pay" }, h("h3", null, "Pour les ingrédients"), h("div", null, coins(aside, counter, ".keep > div")), aside.length > 0 && h("b", null, price(coinsValue(aside)))));
    if (!over) { foot.replaceChildren(h("span")); return; }
    app.audio.play("right"); say.replaceChildren(...(help ? ["Il te reste ", h("strong", null, price(item.margin)), ". C'est ta ", word("marge_unitaire", "marge", app.term), " : ce que tu gagnes sur chaque tasse."] : [`Exact : cette tasse te coûte ${price(item.cost)}, et ta `, word("marge_unitaire", "marge", app.term), " est de ", h("strong", null, price(item.margin)), "."]));
    foot.replaceChildren(h("button", { type: "button", class: "btn vert", "data-ws": "end", on: { click: close } }, "À la carte !")); foot.querySelector("button")!.focus({ preventScroll: true });
  }
  function close() { document.removeEventListener("keydown", stay); root.classList.add("out"); app.audio.play("page"); setTimeout(() => { if (root.isConnected) { root.remove(); end(); } }, still ? 0 : 200); }
  const stay = (e: KeyboardEvent) => { if (e.key !== "Tab" || !root.isConnected || document.querySelector("dialog[open]")) return; const list = [...root.querySelectorAll<HTMLElement>("button:not(:disabled)")], i = list.indexOf(document.activeElement as HTMLElement); e.preventDefault(); list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length]?.focus(); };
  document.addEventListener("keydown", stay); mix(true);
}

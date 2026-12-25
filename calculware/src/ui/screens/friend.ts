// Chez un personnage : on lui offre ses bibelots en double, il se confie et change de tenue.

import { GOLD, friendGauge, friendLevel, give, giftKey, lookOf, ownsLook, spareCount, spares, tasteOf, wearLook } from "../../engine/friendship.ts";
import type { Given } from "../../engine/friendship.ts";
import { reward } from "../../engine/profile.ts";
import type { Collectible } from "../../schemas/collectibles.ts";
import type { App, Screen } from "../app.ts";
import { avatarPic } from "../avatar.ts";
import { icon } from "../art.ts";
import { h, replay } from "../dom.ts";
import { Heap } from "../physics/heap.ts";
import type { Thing } from "../physics/flat.ts";
import { sceneOf } from "../scene.ts";
import { trinket } from "../trinket.ts";
import { capsules } from "./capsules.ts";
import { hello } from "./setup.ts";

type Tab = "gifts" | "secrets" | "looks";

const list = new Intl.ListFormat("fr-FR", { type: "conjunction" });
/** La jauge d'amitié : le niveau, puis le chemin vers le suivant. */
export const friendMeter = (app: App, id: string): HTMLElement => {
  const { level, value, goal } = friendGauge(app.content, app.profile, id), { levels } = app.content.rules.friendship;
  return h("span", { class: "friend-meter" }, h("b", { class: "hearts-row", role: "img", "aria-label": app.t("friend.level_of", { n: level, m: levels.length }) }, ...levels.map((_, i) => icon("coeur", i < level ? "" : "to-win"))),
    h("span", { class: `meter ${goal ? "" : "full"}`, style: `--p:${goal ? value / goal : 1}` }, h("i"), h("span", {}, goal ? `${value} / ${goal}` : app.t("friend.top"))));
};
/** Le bouton qui mène chez un personnage, avec son amitié. */
export const visitButton = (app: App, id: string, from: () => Screen): HTMLElement =>
  h("button", { type: "button", class: "choice visit", "data-friend": id, onclick: () => app.go(() => friend(app, id, from)) }, icon("cadeau"), h("span", {}, h("b", {}, app.t("friend.visit")), friendMeter(app, id)));

/** Les cadeaux reçus s'entassent à ses pieds, avec un vrai poids. */
const SIZE = 1.45, MOST = 14;
class Pile {
  readonly el = h("div", { class: "gift-pile", "aria-hidden": "true" });
  /** Taille d'une unité à l'écran, et largeur du sol : fixée à l'ouverture, d'après la place. */
  #u = 0;
  #wide = 0;
  #heap = new Heap(30, (t, p) => { t.el.style.transform = `translate(${(p.x * this.#u).toFixed(1)}px, ${(-p.y * this.#u).toFixed(1)}px) translate(-50%, -50%) rotate(${(-p.a).toFixed(3)}rad)`; });
  #watch: ResizeObserver;
  #n = 0;

  constructor(gifts: Collectible[]) {
    this.#watch = new ResizeObserver(() => {
      const { clientWidth: w, parentElement: stage } = this.el;
      if (!w || !stage) return;
      if (!this.#wide) { this.#wide = w / Math.min(w / 9, stage.clientHeight / 8); this.#fill(gifts); }
      this.#u = w / this.#wide;
      this.el.style.setProperty("--u", `${this.#u}px`);
      this.#heap.draw();
    });
    this.#watch.observe(this.el);
  }
  #fill(gifts: Collectible[]): void {
    const { flat } = this.#heap, w = this.#wide, row = Math.floor(w / 1.3);
    flat.solid({ x: w / 2, y: -1, w: w * 2, h: 2, mass: 0 });
    for (const x of [-0.5, w + 0.5]) flat.solid({ x, y: 12, w: 1, h: 26, mass: 0 });
    gifts.slice(-MOST).forEach((g, i) => this.#add(g, 0.9 + (i % row) * 1.3, 1 + Math.floor(i / row) * 1.5));
    this.#heap.settle(1.8);
  }
  #add(g: Collectible, x: number, y: number): Thing {
    const el = h("span", { class: "gift" }, icon(g.visual_preset.drawing));
    this.el.append(el);
    return this.#heap.add({ x, y, w: SIZE * 0.72, h: SIZE * 0.72, mass: 1, bounce: 0.25, angle: ((this.#n++ * 1.3) % 1.6) - 0.8, el });
  }
  /** Un cadeau tombe sur le tas. */
  drop(g: Collectible, calm: boolean): void {
    const { things } = this.#heap.flat;
    if (things.length >= MOST) this.#heap.flat.drop(things[0]!);
    const t = this.#add(g, this.#wide / 2 + ((this.#n * 1.7) % 4) - 2, 8.5);
    t.body.angularVelocity.set(0, 0, this.#n % 2 ? 4 : -4);
    for (const x of things) x.body.wakeUp();
    if (calm) this.#heap.settle(2.2); else this.#heap.play(2.6);
  }
  stop(): void { this.#heap.stop(); this.#watch.disconnect(); }
}

export const friend = (app: App, id: string, from: () => Screen, start: Tab = "gifts"): Screen => {
  const { content, t } = app, c = app.character(id), f = c.friend, { levels, greeting_level } = content.rules.friendship, back = () => app.go(from);
  const count = (x: { [k: string]: number }, item: Collectible) => x[giftKey(id, item.id)] ?? 0;
  const pile = new Pile(content.collectibles.flatMap((x) => Array<Collectible>(Math.min(2, count(app.profile.gifts, x))).fill(x)));
  const pic = h("div", { class: "friend-pic" }), bubble = h("p", { class: "bubble on", "aria-live": "polite" }), stage = h("section", { class: "friend-stage" }, bubble, pic, pile.el);
  const crowd = h("nav", { class: "friend-crowd", "aria-label": t("friend.who") }), card = h("div", { class: "friend-card" }), tabs = h("div", { class: "tabs", role: "tablist" }), body = h("div", { class: "friend-list" });
  let tab = start, bust = app.bust(id, "joie"), said = 0;
  const owed = new Set<() => void>();
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, go: () => void) => { timers.push(setTimeout(go, ms)); };
  const pick = (lines: string[]) => lines[said++ % lines.length]!;
  const say = (line: string) => { bubble.textContent = line; replay(bubble, "pop"); };
  const dress = () => { bust = app.bust(id, "joie"); pic.replaceChildren(bust.el); };

  /** Ce que donne un niveau d'amitié, au-delà de sa confidence. */
  const prizes = (level: number) => ({
    looks: f.outfits.filter((o) => o.level === level),
    faces: content.avatars.filter((a) => a.condition?.type === "friend_of" && a.condition.character_id === id && a.condition.level === level),
    greets: level === greeting_level,
  });
  const drawCard = () => {
    const level = friendLevel(content, app.profile, id), next = level < levels.length ? prizes(level + 1) : null;
    const promise = next && [t("friend.gives_secret"), ...next.looks.map(() => t("friend.gives_look")), ...next.faces.map(() => t("friend.gives_face")), ...(next.greets ? [t("friend.gives_greeting")] : [])];
    card.replaceChildren(h("h2", {}, levels[level - 1]?.label ?? t("friend.stranger")), friendMeter(app, id), h("p", {}, promise ? t("friend.next", { list: list.format(promise) }) : t("friend.done")));
    crowd.replaceChildren(...content.characters.map((x) => {
      const n = friendLevel(content, app.profile, x.id), on = x.id === id;
      return h("button", { type: "button", class: `choice guest ${on ? "on" : ""}`, "aria-current": on ? "true" : undefined, "aria-label": `${x.name}, ${t("friend.level_of", { n, m: levels.length })}`, title: x.name, style: `--main:${x.archetype_color};--accent:${x.accent_color}`, onclick: () => { if (!on) app.go(() => friend(app, x.id, from, tab), { wipe: false }); } }, app.bust(x.id, on ? "joie" : "calme").el, n ? h("em", {}, icon("coeur"), String(n)) : null);
    }));
  };

  const gifts = () => {
    const p = app.profile, mine = spares(content, p), full = friendGauge(content, p, id).goal === null;
    const found = f.loves.filter((x) => p.gifts[giftKey(id, x)]).length;
    const intro = h("p", { class: "tastes" }, h("b", {}, t("friend.likes", { list: list.format(content.categories.filter((k) => f.likes.includes(k.id)).map((k) => k.label)) })), h("span", {}, icon("coeur"), t("friend.loves", { n: found, m: f.loves.length })));
    if (full || !mine.length) return [intro, h("div", { class: "friend-empty" }, h("p", {}, t(full ? "friend.full" : "friend.none")), app.button(t("friend.to_capsules"), () => app.go(() => capsules(app)), { cls: "go", art: content.scenes.menu.capsules }))];
    // Ce qu'on sait déjà de ses goûts passe devant.
    const known = (x: Collectible) => (count(p.gifts, x) && tasteOf(c, x) === "love" ? 2 : f.likes.includes(x.category) ? 1 : 0);
    return [intro, h("div", { class: "gift-grid" }, ...mine.sort((a, b) => known(b.item) - known(a.item)).map(({ item, n }) =>
      h("button", { type: "button", class: "choice gift-tile", "data-item": item.id, "data-rarity": item.rarity, "aria-label": t("friend.give", { name: item.name, n }), onclick: () => offer(item) },
        trinket(item), h("small", {}, item.name), n > 1 ? h("em", {}, `×${n}`) : null, known(item) ? h("span", { class: "known" }, ...Array.from({ length: known(item) }, () => icon("coeur"))) : null)))];
  };
  const offer = (item: Collectible) => {
    const g = give(content, app.profile, id, item.id);
    if (!g) return;
    // Enregistré tout de suite : fermer la page pendant la réaction ne fait rien perdre.
    const p = reward(content, g.profile);
    app.update(p.profile);
    pile.drop(item, app.calm);
    app.cue(g.taste === "love" ? "capsule_rare" : g.taste === "like" ? "capsule_open" : "piece_drop");
    bust.mood(({ love: "triomphe", like: "joie", plain: "malice" } as const)[g.taste], g.taste === "plain" ? "pop" : "jump");
    say(pick(f.thanks[g.taste]));
    float(g);
    drawCard(); render();
    // Le clavier reste dans la grille, sur le même bibelot s'il en reste.
    (body.querySelector<HTMLElement>(`[data-item="${item.id}"]`) ?? body.querySelector<HTMLElement>("button"))?.focus({ preventScroll: true });
    const tell = () => app.gain({ ...p, profile: app.profile }), level = g.reached;
    if (!level) return tell();
    // Quitter l'écran avant la fête n'empêche pas d'annoncer (et de compter) les succès.
    owed.add(tell);
    later(app.calm ? 100 : 850, () => cheer(level, () => { if (owed.delete(tell)) tell(); }));
  };
  const float = (g: Given) => {
    const many = { love: 9, like: 4, plain: 1 }[g.taste];
    const el = h("div", { class: "gift-hearts", "aria-hidden": "true" }, h("b", {}, `+${g.points}`), ...(app.calm ? [] : Array.from({ length: many }, (_, i) => { const x = icon("coeur"); x.style.cssText = `--x:${(i * 37) % 84}%;--d:${(i * 0.07).toFixed(2)}s;--s:${0.7 + ((i * 5) % 4) * 0.18}`; return x; })));
    stage.append(el);
    later(1500, () => el.remove());
  };
  /** Un niveau de plus : la confidence, et ce qui vient avec. */
  const cheer = (level: number, after: () => void) => {
    const { looks, faces, greets } = prizes(level);
    app.cue("achievement");
    const close = app.dialog(h("div", { class: "friend-up", style: `--main:${c.archetype_color};--accent:${c.accent_color}` },
      h("div", { class: "friend-up-pic" }, app.bust(id, "triomphe", looks[0]?.id).el), h("h2", {}, h("small", {}, t("friend.up", { name: c.name })), levels[level - 1]!.label), h("q", {}, f.secrets[level - 1]!),
      ...looks.map((o) => h("p", { class: "friend-prize" }, icon("masques"), t("friend.new_look", { name: o.name }), app.button(t("friend.wear"), () => { wear(o.id); close(); }, { cls: "go" }))),
      ...faces.map((a) => h("p", { class: "friend-prize" }, avatarPic(app, a), t("friend.new_face", { name: a.name }))),
      greets ? h("p", { class: "friend-prize" }, icon("cadeau"), t("friend.new_greeting")) : null), { cls: "wide", onclose: after });
  };

  const secrets = () => [h("ol", { class: "secrets" }, ...f.secrets.map((s, i) => {
    const open = friendLevel(content, app.profile, id) > i;
    return h("li", { class: open ? "" : "shut" }, icon(open ? "lettre-a-x" : "cadenas"), h("div", {}, h("small", {}, levels[i]!.label), h("p", {}, open ? s : t("friend.shut"))));
  }))];

  const wear = (look: string) => { app.update(wearLook(content, app.profile, id, look)); app.cue("ui_click"); dress(); replay(bust.el, "jump"); drawCard(); render(); body.querySelector<HTMLElement>(`[data-look="${look}"]`)?.focus({ preventScroll: true }); };
  const looks = () => {
    const now = lookOf(content, app.profile, id);
    const options = [{ id: "", name: t("friend.plain_look"), how: "" }, ...f.outfits.map((o) => ({ id: o.id, name: o.name, how: t("friend.look_at", { n: o.level }) })), { id: GOLD, name: t("gold.wear"), how: t("gold.help") }];
    return [h("div", { class: "looks" }, ...options.map((o) => {
      const got = ownsLook(content, app.profile, id, o.id), on = now === o.id;
      return h("button", { type: "button", class: `choice look ${on ? "on" : ""} ${got ? "" : "shut"}`, "data-look": o.id, "aria-pressed": on ? "true" : "false", disabled: !got, onclick: () => wear(o.id) }, app.bust(id, "calme", got ? o.id : "").el, h("b", {}, o.name), got ? null : h("small", {}, icon("cadenas"), o.how));
    }))];
  };

  const render = () => {
    const TABS: [Tab, string, string][] = [["gifts", t("friend.gifts"), "cadeau"], ["secrets", t("friend.secrets"), "lettre-a-x"], ["looks", t("friend.looks"), "masques"]], n = spareCount(content, app.profile);
    tabs.replaceChildren(...TABS.map(([k, label, art]) => h("button", { type: "button", class: `tab ${k === tab ? "on" : ""}`, role: "tab", "aria-selected": k === tab ? "true" : "false", onclick: () => { tab = k; render(); } }, icon(art), h("span", {}, label), k === "gifts" && n ? h("em", {}, String(n)) : null)));
    const y = body.scrollTop, same = body.dataset.tab === tab;
    body.dataset.tab = tab;
    body.replaceChildren(...(tab === "gifts" ? gifts() : tab === "secrets" ? secrets() : looks()));
    body.scrollTop = same ? y : 0;
  };
  dress(); drawCard(); render();
  bubble.textContent = hello(app, id);
  return {
    theme: app.audio.themeOfCharacter(id), back,
    el: h("main", { class: "screen friend", style: `--main:${c.archetype_color};--accent:${c.accent_color}` }, sceneOf(app, id), app.bar(c.name, back, false), stage, h("section", { class: "friend-side" }, crowd, card, tabs, body)),
    destroy: () => { timers.forEach(clearTimeout); pile.stop(); for (const tell of owed) tell(); },
  };
};

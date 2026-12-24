import { gameArt, goldCard, houseCard, setup } from "./setup.ts";
import { medalOf } from "../../engine/progress.ts";
import { exchange, exchangePrice, ownedCount } from "../../engine/capsules.ts";
import { progressOf } from "../../engine/achievements.ts";
import { reward } from "../../engine/profile.ts";
import { formatNumber } from "../../engine/math/quantity.ts";
import type { Collectible } from "../../schemas/collectibles.ts";
import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { clamp, h } from "../dom.ts";
import { placeOf } from "../scene.ts";
import { onSite } from "../site.ts";
import { trinket } from "../trinket.ts";
import { rarityKey } from "./capsules.ts";
import { visitButton } from "./friend.ts";
import { hub } from "./hub.ts";

type Tab = "items" | "album" | "people" | "success";

export const museum = (app: App, start: Tab = "items", open: string | null = null): Screen => {
  const { content, t } = app, back = () => app.go(() => hub(app));
  const body = h("div", { class: "museum-body" }), tabs = h("div", { class: "tabs", role: "tablist" }), points = h("span", { class: "purse points-purse" });
  let tab = start;

  /** L'étagère des trophées passe en premier. */
  const prized = (cat: string) => content.collectibles.some((c) => c.category === cat && c.won_by);
  const items = () => {
    const mine = app.profile.collection;
    points.replaceChildren(icon("etincelles"), h("b", {}, t("caps.points", { n: app.profile.points })));
    return h("div", { class: "cabinet-wall" }, h("p", { class: "wall-count" }, t("caps.owned", { n: ownedCount(content, app.profile), m: content.collectibles.length })), ...[...content.categories].sort((a, b) => Number(prized(b.id)) - Number(prized(a.id))).map((cat) => h("section", { class: `shelf ${prized(cat.id) ? "honors" : ""}` }, h("h2", {}, cat.label),
      h("div", { class: "shelf-row" }, ...content.collectibles.filter((c) => c.category === cat.id).map((c) => h("button", { type: "button", class: `choice spot ${mine[c.id] ? "" : "missing"}`, "data-rarity": c.rarity, "data-item": c.id, "aria-label": mine[c.id] ? c.name : `${t("museum.missing")} (${t(rarityKey(c.rarity))})`, onclick: () => inspect(c) }, trinket(c, !!mine[c.id]), h("small", {}, mine[c.id] ? c.name : "?")))))));
  };

  /** Vitrine : on tourne le bibelot du doigt, on s'approche. */
  const inspect = (c: Collectible) => {
    const prize = c.won_by;
    const copies = app.profile.collection[c.id] ?? 0, price = exchangePrice(content, c);
    let rx = 0, ry = 0, zoom = 1;
    const thing = trinket(c, copies > 0), stage = h("div", { class: "vitrine", style: `--main:${c.visual_preset.main_color};--accent:${c.visual_preset.accent_color}` }, thing);
    const pose = () => { thing.style.transform = `scale(${zoom}) rotateX(${rx}deg) rotateY(${ry}deg)`; thing.style.setProperty("--sheen", `${50 + ry * 1.2}%`); };
    const slider = h("input", { type: "range", min: 0.8, max: 1.9, step: 0.05, value: 1, "aria-label": t("museum.zoom") });
    slider.addEventListener("input", () => { zoom = Number(slider.value); pose(); });
    stage.addEventListener("pointerdown", (e) => { stage.setPointerCapture(e.pointerId); thing.classList.add("handled"); });
    stage.addEventListener("pointermove", (e) => { if (!stage.hasPointerCapture(e.pointerId)) return; ry = clamp(ry + e.movementX * 0.5, -55, 55); rx = clamp(rx - e.movementY * 0.5, -40, 40); pose(); });
    const release = () => { rx = 0; ry = 0; thing.classList.remove("handled"); pose(); };
    stage.addEventListener("pointerup", release); stage.addEventListener("pointercancel", release);
    stage.addEventListener("wheel", (e) => { e.preventDefault(); zoom = clamp(zoom - Math.sign(e.deltaY) * 0.1, 0.8, 1.9); slider.value = String(zoom); pose(); }, { passive: false });
    const lack = price - app.profile.points;
    const close = app.dialog(h("div", { class: "inspect" }, stage, h("div", { class: "inspect-text" },
      h("span", { class: "rarity", "data-rarity": c.rarity }, t(rarityKey(c.rarity))),
      h("h2", {}, copies ? c.name : t("museum.missing")), h("p", {}, copies ? c.quirky_note : prize ? t("museum.trophy_text", { name: app.character(prize.character_id).name, level: content.rules.difficulties.find((d) => d.id === prize.difficulty)!.label }) : t("museum.missing_text")),
      copies ? h("label", { class: "zoom" }, icon("loupe"), slider) : null,
      copies ? h("small", {}, prize ? t("museum.turn_help") : `${t("museum.turn_help")} · ${t("museum.copies", { n: copies })}`)
        : prize ? null : app.button(lack > 0 ? t("museum.not_enough", { n: lack }) : t("museum.exchange", { n: price }), () => {
          const p = exchange(content, app.profile, c.id);
          if (!p) return;
          close();
          app.gain(reward(content, p));
          app.cue("capsule_open");
          render();
          inspect(c);
        }, { cls: "gold", disabled: lack > 0, art: "etincelles" }))), { cls: "wide" });
  };

  /** L'album : tous les mini-jeux du jeu, avec leur médaille. Toucher une image relance ce mini-jeu. */
  const album = () => {
    const { mastery } = content.rules, st = app.profile.stats.microgames, found = content.microgames.filter((m) => st[m.id]?.won).length;
    return h("div", { class: "album" }, h("div", { class: "album-head" }, h("b", {}, t("museum.album_count", { n: found, m: content.microgames.length })), h("span", {}, t("museum.album_help", { a: mastery[1]!.wins, b: mastery[2]!.wins }))),
      ...content.characters.map((c) => h("section", { class: "album-page", style: `--main:${c.archetype_color};--accent:${c.accent_color}` }, h("h2", {}, c.name),
        h("div", { class: "stickers" }, ...content.microgames.filter((m) => m.character_id === c.id).map((m) => {
          const wins = st[m.id]?.won ?? 0, rank = medalOf(content, app.profile, m.id), next = mastery[rank], now = mastery[rank - 1];
          const b = h("button", { type: "button", class: `sticker ${wins ? "" : "missing"} ${m.is_boss ? "boss" : ""}`, "data-rank": rank, disabled: !wins, onclick: () => app.go(() => setup(app, { mode: "training", target: { kind: "microgame", id: m.id } }, () => museum(app, "album"))) },
            wins ? icon(gameArt(app, m.id)) : h("i", {}, "?"), h("small", {}, wins ? m.name : t("museum.album_unknown")),
            now ? icon(content.scenes.medals[now.id]!, "medal-dot", now.label) : null, wins && next ? h("em", {}, `${wins} / ${next.wins}`) : null);
          return b;
        })))));
  };

  const people = () => {
    const st = app.profile.stats;
    return h("div", { class: "people" }, ...content.characters.map((c) => {
      const s = st.characters[c.id], boss = st.bosses_beaten[c.boss_microgame_id] ?? 0, best = app.profile.best[`story:${c.id}`];
      const fact = (label: string, value: string) => h("div", {}, h("dt", {}, label), h("dd", {}, value));
      return h("article", { class: "poster person", style: `--main:${c.archetype_color};--accent:${c.accent_color}` }, h("div", { class: "person-pic" }, app.bust(c.id, boss ? "joie" : "calme").el),
        h("div", { class: "person-text" }, h("h2", {}, c.name), h("em", {}, c.title), h("p", {}, c.bio), houseCard(app, c.id),
          s ? h("dl", {}, fact(t("stats.played"), formatNumber(s.played)), fact(t("stats.won"), formatNumber(s.won)), fact(t("stats.rate"), `${Math.round(s.won / s.played * 100)}\u00A0%`), ...(best ? [fact(t("stats.best"), formatNumber(best))] : [])) : h("p", { class: "small" }, t("stats.none")),
          s ? h("p", { class: "boss-line" }, icon(boss ? "couronne" : "cadenas"), boss ? t("stats.boss", { n: boss }) : t("stats.no_boss")) : null, visitButton(app, c.id, () => museum(app, "people")), goldCard(app, c.id, render)));
    }));
  };

  const success = () => h("div", { class: "medals" }, ...content.achievements.map((a) => {
    const got = app.profile.achievements.includes(a.id), hide = a.secret && !got, { value, goal } = progressOf(content, app.profile, a);
    return h("article", { class: `poster medal ${got ? "got" : ""}` }, icon(got ? "trophee" : hide ? "cadenas" : "medaille"), h("div", {}, h("h2", {}, hide ? t("museum.secret") : a.name), h("p", {}, hide ? t("museum.secret_text") : a.description),
      got || hide || goal <= 1 ? null : h("div", { class: "meter", style: `--p:${Math.min(1, value / goal)}`, role: "img", "aria-label": `${Math.min(value, goal)} / ${goal}` }, h("i"), h("span", {}, `${formatNumber(Math.min(value, goal))} / ${formatNumber(goal)}`))),
      h("div", { class: "prizes" }, h("span", { class: "prize-tokens" }, icon("jeton"), String(a.reward_tokens)), onSite() ? h("small", {}, t("museum.site_xp", { n: a.site_xp })) : null));
  }));

  const TABS: [Tab, string, string][] = [["items", t("museum.items"), "sablier-horizontal"], ["album", t("museum.album"), "album"], ["people", t("museum.people"), "chapiteau"], ["success", t("museum.success"), "trophee"]];
  const render = () => {
    tabs.replaceChildren(...TABS.map(([id, label, art]) => h("button", { type: "button", class: `tab ${id === tab ? "on" : ""}`, role: "tab", "aria-selected": id === tab ? "true" : "false", onclick: () => { tab = id; render(); } }, icon(art), h("span", {}, label))));
    const y = body.scrollTop, same = body.dataset.tab === tab;
    points.hidden = tab !== "items";
    body.dataset.tab = tab;
    body.replaceChildren(tab === "items" ? items() : tab === "album" ? album() : tab === "people" ? people() : success());
    body.scrollTop = same ? y : 0;
  };
  render();
  const bar = app.bar(t("museum.title"), back, false);
  bar.append(points);
  return {
    theme: content.audio.screens.museum, back, el: h("main", { class: "screen in-place museum" }, placeOf(app, "museum"), bar, tabs, body),
    shown: () => { const c = content.collectibles.find((x) => x.id === open); if (c) { body.querySelector(`[data-item="${c.id}"]`)?.scrollIntoView({ block: "center" }); inspect(c); } },
  };
};

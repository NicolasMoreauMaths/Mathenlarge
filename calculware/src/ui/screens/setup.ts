import { addable, activate, effectsOf } from "../../engine/modifiers.ts";
import { openCharacters, playable } from "../../engine/picker.ts";
import type { Target } from "../../engine/picker.ts";
import { houseText } from "../../engine/run.ts";
import { configFrom } from "../../engine/profile.ts";
import { formatNumber } from "../../engine/math/quantity.ts";
import type { Mode } from "../../schemas/common.ts";
import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { Bust } from "../cast.ts";
import { h } from "../dom.ts";
import { sceneOf } from "../scene.ts";
import { hub, stall } from "./hub.ts";
import { play } from "./play.ts";

export type Choice = { mode: Mode; target: Target };

/** Vrai si le stand attend une classe plus haute. */
const closed = (app: App, id: string) => !openCharacters(app.content, app.profile.level ?? "6e").some((c) => c.id === id);
const opensAt = (app: App, id: string) => app.t("story.closed", { n: `${app.character(id).from_level[0]}ᵉ` });

/** La règle de la maison : ce qui change dans la façon de jouer ce chapitre. */
export const houseCard = (app: App, id: string): HTMLElement => {
  const { house_rule: r } = app.character(id);
  return h("div", { class: "house" }, icon(app.content.scenes.characters[id]!.house_rule), h("p", {}, h("b", {}, r.label), h("span", {}, houseText(r, r.description))));
};

/** Histoire : un stand par personnage. */
export const story = (app: App): Screen => {
  const { content, profile, t } = app, back = () => app.go(() => hub(app));
  // La huitième place, sur ordinateur : la fiche du stand que l'on survole.
  const card = h("aside", { class: "stall-card", "aria-hidden": "true" });
  const present = (id: string) => {
    const c = app.character(id);
    card.style.cssText = `--main:${c.archetype_color};--accent:${c.accent_color}`;
    card.replaceChildren(h("h2", {}, c.name), h("em", {}, c.title), h("q", {}, c.motto), houseCard(app, id),
      h("p", {}, h("b", {}, `${t("story.games")} : `), content.microgames.filter((m) => m.character_id === id && (m.is_boss || playable(content, { kind: "microgame", id: m.id }, profile.level ?? "6e").length || closed(app, id))).map((m) => m.is_boss ? `${t("story.boss")} « ${m.name} »` : m.name).join(" · ")));
  };
  present(content.characters[0]!.id);
  return {
    theme: content.audio.screens.title, back,
    el: h("main", { class: "screen story" }, sceneOf(app, null), app.bar(t("story.title"), back),
      h("div", { class: "stalls fair" }, ...content.characters.map((c, i) => {
        const best = profile.best[`story:${c.id}`], beaten = profile.stats.chapters_won[c.id], shut = closed(app, c.id);
        const s = stall({ art: content.scenes.characters[c.id]!.booth, name: c.name, text: shut ? opensAt(app, c.id) : best ? t("story.best", { n: formatNumber(best) }) : t("story.never"), main: c.archetype_color, accent: c.accent_color, focus: i === 0, cls: shut ? "shut-stall" : "",
          onclick: () => app.go(() => setup(app, { mode: "story", target: { kind: "character", id: c.id } }, () => story(app))),
          tag: shut ? h("span", { class: "won-tag" }, icon("cadenas")) : beaten ? h("span", { class: "won-tag" }, icon("couronne"), t("story.beaten")) : null });
        s.querySelector(".window")!.append(new Bust(c.id, content.scenes, beaten ? "joie" : "malice").el);
        if (shut) s.setAttribute("disabled", "");
        for (const type of ["pointerenter", "focus"]) s.addEventListener(type, () => present(c.id));
        return s;
      }), card)),
    key: (e) => { const c = content.characters[Number(e.key) - 1]; if (c && !closed(app, c.id)) app.go(() => setup(app, { mode: "story", target: { kind: "character", id: c.id } }, () => story(app))); return !!c; },
  };
};

/** Entraînement : un personnage entier, ou un seul micro-jeu. */
export const training = (app: App): Screen => {
  const { content, profile, t } = app, back = () => app.go(() => hub(app)), level = profile.level ?? "6e";
  const open = (target: Target) => app.go(() => setup(app, { mode: "training", target }, () => training(app)));
  return {
    theme: content.audio.screens.title, back,
    el: h("main", { class: "screen training" }, sceneOf(app, null), app.bar(t("training.title"), back),
      h("div", { class: "shelves" }, ...content.characters.map((c) => h("section", { class: "poster coach", style: `--main:${c.archetype_color};--accent:${c.accent_color}` },
        h("div", { class: "coach-who" }, new Bust(c.id, content.scenes).el, h("h2", {}, c.name)),
        h("div", { class: "coach-games" },
          closed(app, c.id) ? h("p", { class: "shut-note" }, icon("cadenas"), opensAt(app, c.id)) : null,
          ...(playable(content, { kind: "character", id: c.id }, level).length ? [h("button", { type: "button", class: "choice all", onclick: () => open({ kind: "character", id: c.id }) }, t("training.all"))] : []),
          ...content.microgames.filter((m) => m.character_id === c.id).map((m) => {
            const usable = playable(content, { kind: "microgame", id: m.id }, level).length > 0, locked = m.is_boss && !profile.seen.includes(m.id);
            if (!usable) return null;
            return h("button", { type: "button", class: `choice ${m.is_boss ? "boss" : ""}`, disabled: locked, title: locked ? t("training.locked") : undefined, onclick: () => open({ kind: "microgame", id: m.id }) },
              icon(locked ? "cadenas" : gameArt(app, m.id)), h("span", {}, m.name, locked ? h("small", {}, t("training.locked")) : null));
          })))))),
  };
};

/** Dessin qui résume un micro-jeu : son outil, sa carte ou sa machine. */
export function gameArt(app: App, id: string): string {
  const s = app.content.scenes.microgames[id]! as Record<string, unknown>;
  const a = s.tool ?? s.machine ?? s.card;
  return typeof a === "string" ? a : app.content.scenes.characters[app.content.microgames.find((m) => m.id === id)!.character_id]!.booth[0]!;
}

/** Dernière étape avant de jouer : qui, quoi, et les modificateurs facultatifs. */
export const setup = (app: App, choice: Choice, from: () => Screen): Screen => {
  const { content, profile, t } = app, rules = content.rules.modes[choice.mode], level = profile.level ?? "6e";
  const mg = choice.target.kind === "microgame" ? content.microgames.find((m) => m.id === (choice.target as { id: string }).id)! : null;
  const who = mg?.character_id ?? (choice.target.kind === "character" ? choice.target.id : null);
  const c = who ? app.character(who) : null;
  let picked: string[] = [];
  const back = () => app.go(from);
  /** Une partie neuve ; « Recommencer » et « Rejouer » en relancent une aussitôt, avec les mêmes choix. */
  const fresh = (): Screen => {
    const seed = `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
    return play(app, configFrom(app.profile, { ...choice, level, seed, modifiers: picked }), fresh);
  };
  const launch = () => app.go(fresh);
  const recap = h("div", { class: "recap", "aria-live": "polite" }), list = h("div", { class: "mods" });
  const render = () => {
    const fx = effectsOf(activate(content, picked)), can = addable(content, picked).map((m) => m.id);
    list.replaceChildren(...content.modifiers.filter((m) => m.scope === "run" && !(rules.lives === null && m.extra_lives && m.score_mult < 1)).map((m) => {
      const on = picked.includes(m.id);
      return h("button", { type: "button", class: `choice mod ${on ? "on" : ""}`, "aria-pressed": on ? "true" : "false", disabled: !on && !can.includes(m.id), "data-mod": m.id, onclick: () => {
        picked = on ? picked.filter((x) => x !== m.id) : [...picked, m.id];
        render();
        list.querySelector<HTMLElement>(`[data-mod="${m.id}"]`)?.focus({ preventScroll: true });
      } }, icon(content.scenes.modifiers[m.id]!), h("span", {}, h("b", {}, m.label), h("small", {}, m.description)));
    }));
    recap.replaceChildren(
      ...(rules.lives === null ? [] : [h("span", {}, icon("coeur"), t("setup.lives", { n: rules.lives + fx.extraLives }))]),
      h("span", {}, icon("etoile"), t("setup.score", { n: formatNumber(fx.scoreMult) })),
      h("span", {}, icon("livre"), `${t("setup.level")} : ${level[0]}ᵉ`));
  };
  render();
  const games = c && !mg ? content.microgames.filter((m) => m.character_id === c.id && (choice.mode === "story" || !m.is_boss)) : [];
  return {
    ...(c && { theme: app.audio.themeOfCharacter(c.id) }), back,
    el: h("main", { class: "screen setup", style: c ? `--main:${c.archetype_color};--accent:${c.accent_color}` : "" }, sceneOf(app, who), app.bar(mg ? mg.name : c && choice.mode === "story" ? c.name : rules.label, back, false),
      h("div", { class: "setup-body" },
        h("section", { class: "poster intro" },
          c ? h("div", { class: "intro-who" }, new Bust(c.id, content.scenes, "malice").el) : h("div", { class: "intro-crowd" }, ...openCharacters(content, level).map((x) => new Bust(x.id, content.scenes, "joie").el)),
          h("div", { class: "intro-text" },
            c && !mg ? h("em", {}, c.title) : null,
            c && !mg ? h("q", {}, c.motto) : null,
            h("p", {}, mg ? mg.scene : c && choice.mode === "story" ? c.bio : rules.description),
            c && choice.mode === "story" ? houseCard(app, c.id) : null,
            games.length ? h("ul", { class: "games", "aria-label": t("story.games") }, ...games.map((m) => h("li", { class: m.is_boss ? "boss" : "" }, icon(gameArt(app, m.id)), h("span", {}, m.is_boss ? `${t("story.boss")} : ${m.name}` : m.name)))) : null)),
        h("section", { class: "poster options" }, h("h2", {}, t("setup.modifiers")), h("p", {}, t("setup.modifiers_help")), list),
        h("footer", { class: "launch" }, recap, app.button(t("nav.start"), launch, { cls: "go huge", focus: true })))),
  };
};

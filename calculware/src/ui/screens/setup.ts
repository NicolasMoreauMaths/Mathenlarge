import { addable, activate, effectsOf } from "../../engine/modifiers.ts";
import { openCharacters, playable } from "../../engine/picker.ts";
import type { Target } from "../../engine/picker.ts";
import { houseText } from "../../engine/run.ts";
import { configFrom } from "../../engine/profile.ts";
import { beatenCharacters, crownsOf, goldProgress, medalOf, openDifficulties } from "../../engine/progress.ts";
import { formatNumber } from "../../engine/math/quantity.ts";
import type { Mode } from "../../schemas/common.ts";
import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { h } from "../dom.ts";
import { placeOf, sceneOf } from "../scene.ts";
import { Tilt } from "../tilt.ts";
import { friendLevel, GOLD, lookOf, wearLook } from "../../engine/friendship.ts";
import { visitButton } from "./friend.ts";
import { hub, stall } from "./hub.ts";
import { play } from "./play.ts";

export type Choice = { mode: Mode; target: Target; difficulty?: string };

/** Une couronne par difficulté : bronze, argent, puis or avec ses pierres. Celles qui restent à gagner sont en ombre. */
export const crowns = (app: App, id: string): HTMLElement => {
  const n = crownsOf(app.content, app.profile, id);
  return h("span", { class: "crowns" }, ...app.content.rules.difficulties.map((d, i) => icon(app.content.scenes.crowns[d.id]!, `crown ${i < n ? "" : "to-win"}`, app.t(i < n ? "gold.crown" : "gold.crown_todo", { name: d.label }))));
};
/** La jauge des défis d'un personnage : pleine, il passe en or. */
export const goldMeter = (app: App, id: string, count = false): HTMLElement => {
  const g = goldProgress(app.content, app.profile, id), won = app.profile.gold.includes(id), n = won ? g.goal : g.value, label = won && !count ? app.t("gold.title") : app.t("gold.short", { n, m: g.goal });
  return h("span", { class: `meter gold-meter ${won ? "full" : ""}`, style: `--p:${g.goal ? n / g.goal : 0}` }, h("i"), h("span", {}, won ? icon("etincelles") : null, label));
};
/** Ce qu'il dit en arrivant : sa devise, ou un mot d'ami. */
export const hello = (app: App, id: string): string => {
  const { friend: f, motto } = app.character(id);
  return friendLevel(app.content, app.profile, id) >= app.content.rules.friendship.greeting_level ? f.greetings[app.profile.stats.rounds % f.greetings.length]! : motto;
};
/** L'encadré des défis, avec le bouton pour mettre ou ranger la tenue en or. */
export const goldCard = (app: App, id: string, redraw: () => void): HTMLElement => {
  const won = app.profile.gold.includes(id), on = won && lookOf(app.content, app.profile, id) === GOLD;
  return h("div", { class: "gold-card" }, h("div", { class: "gold-top" }, h("b", {}, app.t(won ? "gold.title" : "gold.goal")), crowns(app, id)), goldMeter(app, id, true),
    won ? h("label", { class: "set-row toggle" }, h("span", {}, app.t("gold.wear")), h("input", { type: "checkbox", role: "switch", checked: on, class: "wear", onchange: () => {
      app.update(wearLook(app.content, app.profile, id, on ? "" : GOLD)); redraw();
    } }), h("i", { class: "lever", "aria-hidden": "true" })) : h("small", {}, app.t("gold.help")));
};
/** La médaille d'un mini-jeu dans l'album. */
export const medalIcon = (app: App, id: string): HTMLElement | null => {
  const m = app.content.rules.mastery[medalOf(app.content, app.profile, id) - 1];
  return m ? icon(app.content.scenes.medals[m.id]!, "medal-dot", m.label) : null;
};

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
    card.replaceChildren(h("div", {}, h("h2", {}, c.name), h("em", {}, c.title), h("q", {}, c.motto), houseCard(app, id),
      h("p", { class: "games" }, h("b", {}, `${t("story.games")} : `), t("story.count", { n: content.microgames.filter((m) => m.character_id === id && !m.is_boss && (closed(app, id) || playable(content, { kind: "microgame", id: m.id }, profile.level ?? "6e").length)).length, boss: content.microgames.find((m) => m.character_id === id && m.is_boss)!.name }))));
  };
  present(content.characters[0]!.id);
  return {
    theme: content.audio.screens.title, back,
    el: h("main", { class: "screen in-place story" }, placeOf(app, "alley"), app.bar(t("story.title"), back),
      h("div", { class: "stalls fair" }, ...content.characters.map((c, i) => {
        const best = profile.best[`story:${c.id}`], rank = crownsOf(content, profile, c.id), shut = closed(app, c.id);
        const s = stall({ art: content.scenes.characters[c.id]!.booth, name: c.name, ...(shut ? { text: opensAt(app, c.id) } : { more: [h("span", { class: "palmares" }, crowns(app, c.id), h("small", {}, best ? t("story.best", { n: formatNumber(best) }) : t("story.never"))), goldMeter(app, c.id)] }), main: c.archetype_color, accent: c.accent_color, focus: i === 0, cls: shut ? "shut-stall" : "",
          onclick: () => app.go(() => setup(app, { mode: "story", target: { kind: "character", id: c.id } }, () => story(app))),
          tag: shut ? h("span", { class: "won-tag" }, icon("cadenas")) : rank ? h("span", { class: "top-crown", "aria-hidden": "true" }, icon(content.scenes.crowns[content.rules.difficulties[rank - 1]!.id]!)) : null });
        s.querySelector(".window")!.append(app.bust(c.id, rank ? "joie" : "malice").el);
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
    el: h("main", { class: "screen in-place training" }, placeOf(app, "training"), app.bar(t("training.title"), back),
      h("div", { class: "shelves" }, ...content.characters.map((c) => h("section", { class: "poster coach", style: `--main:${c.archetype_color};--accent:${c.accent_color}` },
        h("div", { class: "coach-who" }, app.bust(c.id).el, h("h2", {}, c.name)),
        h("div", { class: "coach-games" },
          closed(app, c.id) ? h("p", { class: "shut-note" }, icon("cadenas"), opensAt(app, c.id)) : null,
          ...(playable(content, { kind: "character", id: c.id }, level).length ? [h("button", { type: "button", class: "choice all", onclick: () => open({ kind: "character", id: c.id }) }, t("training.all"))] : []),
          ...content.microgames.filter((m) => m.character_id === c.id).map((m) => {
            const usable = playable(content, { kind: "microgame", id: m.id }, level).length > 0, locked = m.is_boss && !profile.seen.includes(m.id);
            if (!usable) return null;
            return h("button", { type: "button", class: `choice ${m.is_boss ? "boss" : ""}`, disabled: locked, title: locked ? t("training.locked") : undefined, onclick: () => open({ kind: "microgame", id: m.id }) },
              icon(locked ? "cadenas" : gameArt(app, m.id)), h("span", {}, m.name, locked ? h("small", {}, t("training.locked")) : null), medalIcon(app, m.id));
          })))))),
  };
};

/** Dessin qui résume un micro-jeu : son outil, sa carte ou sa machine. */
export function gameArt(app: App, id: string): string {
  const s = app.content.scenes.microgames[id]! as Record<string, unknown>;
  const a = s.tool ?? s.machine ?? s.card ?? s.item ?? s.creature ?? s.hopper ?? s.car ?? s.left_art ?? s.vessel;
  return typeof a === "string" ? a : app.content.scenes.characters[app.content.microgames.find((m) => m.id === id)!.character_id]!.booth[0]!;
}

/** Jeu libre : tous les forains battus sont invités ; on peut en laisser à la porte. */
export const freeSetup = (app: App): Screen => setup(app, { mode: "free", target: { kind: "some", ids: beatenCharacters(app.content, app.profile) } }, () => hub(app));

/** Dernière étape avant de jouer : qui, quoi, et les modificateurs facultatifs. */
export const setup = (app: App, choice: Choice, from: () => Screen): Screen => {
  const { content, profile, t } = app, rules = content.rules.modes[choice.mode], level = profile.level ?? "6e";
  const mg = choice.target.kind === "microgame" ? content.microgames.find((m) => m.id === (choice.target as { id: string }).id)! : null;
  const who = mg?.character_id ?? (choice.target.kind === "character" ? choice.target.id : null);
  const c = who ? app.character(who) : null;
  let picked: string[] = [];
  const guests = choice.target.kind === "some" ? choice.target.ids : null;
  let invited = guests ? [...guests] : [];
  // Les difficultés s'ouvrent une par une ; on propose la plus haute que l'on vient d'ouvrir.
  const { difficulties } = content.rules, open = openDifficulties(content, profile, choice.mode === "story" ? who : null), ranked = choice.mode !== "training";
  let difficulty = choice.difficulty && open.includes(choice.difficulty) ? choice.difficulty : difficulties[0]!.id;
  const chosen = () => difficulties.find((d) => d.id === difficulty)!;
  const back = () => app.go(from);
  /** Une partie neuve ; « Recommencer » et « Rejouer » en relancent une aussitôt, avec les mêmes choix. */
  const fresh = (): Screen => {
    const seed = `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
    return play(app, configFrom(app.profile, { mode: choice.mode, target: guests ? { kind: "some", ids: invited } : choice.target, difficulty, level, seed, modifiers: picked }), fresh);
  };
  const launch = () => app.go(fresh);
  const levels = h("div", { class: "spice", role: "group", "aria-label": t("setup.difficulty") }), door = h("div", { class: "guests" });
  const recap = h("div", { class: "recap", "aria-live": "polite" }), list = h("div", { class: "mods" });
  const spice = () => {
    if (!ranked) return;
    levels.replaceChildren(...difficulties.map((d) => {
      const shut = !open.includes(d.id), on = d.id === difficulty, before = difficulties[difficulties.indexOf(d) - 1];
      return h("button", { type: "button", class: `choice heat ${on ? "on" : ""}`, "data-heat": d.id, "aria-pressed": on ? "true" : "false", disabled: shut, onclick: () => { difficulty = d.id; render(); levels.querySelector<HTMLElement>(`[data-heat="${d.id}"]`)?.focus({ preventScroll: true }); } },
        icon(shut ? "cadenas" : content.scenes.difficulties[d.id]!), h("b", {}, d.label), h("small", {}, shut ? t(choice.mode === "story" ? "setup.locked_who" : "setup.locked", { name: before!.label }) : d.description),
        choice.mode === "story" && who && difficulties.indexOf(d) < crownsOf(content, profile, who) ? icon(content.scenes.crowns[d.id]!, "heat-crown") : null);
    }));
  };
  const greet = () => {
    if (!guests || guests.length < 2) return;
    door.replaceChildren(...guests.map((id) => {
      const x = app.character(id), on = invited.includes(id);
      return h("button", { type: "button", class: `choice guest ${on ? "on" : ""}`, "aria-pressed": on ? "true" : "false", "aria-label": x.name, title: x.name, style: `--main:${x.archetype_color};--accent:${x.accent_color}`, onclick: () => { if (on && invited.length === 1) return; invited = on ? invited.filter((g) => g !== id) : [...invited, id]; greet(); } }, app.bust(id, on ? "joie" : "calme").el);
    }));
  };
  const render = () => {
    spice();
    const prize = choice.mode === "story" && who ? content.collectibles.find((x) => x.won_by?.character_id === who && x.won_by.difficulty === difficulty) : null;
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
      ...(rules.lives === null ? [] : [h("span", {}, icon("coeur"), t("setup.lives", { n: Math.max(1, rules.lives + fx.extraLives + chosen().extra_lives) }))]),
      h("span", {}, icon("etoile"), t("setup.score", { n: formatNumber(Math.round(fx.scoreMult * chosen().score_mult * 100) / 100) })),
      h("span", {}, icon("livre"), `${t("setup.level")} : ${level[0]}ᵉ`),
      ...(prize ? [h("span", { class: "prize-tag" }, icon(prize.visual_preset.drawing), t(profile.collection[prize.id] ? "setup.prize_won" : "setup.prize", { name: prize.name }))] : []));
  };
  render(); greet();
  /** Sur un appareil qui se tient dans la main : proposer de jouer en le bougeant. */
  const moves = (): HTMLElement | null => {
    if (!Tilt.possible) return null;
    const help = h("small", {}, t("set.tilt_help"));
    const el = h("button", { type: "button", class: "choice mod tilt", onclick: async () => { const wanted = !app.profile.settings.tilt, on = await app.setTilt(wanted); help.textContent = t(wanted && !on ? "set.tilt_no" : "set.tilt_help"); paint(); } }, icon("telephone-penche"), h("span", {}, h("b", {}, t("set.tilt")), help));
    const paint = () => { const { tilt } = app.profile.settings; el.classList.toggle("on", tilt); el.setAttribute("aria-pressed", String(tilt)); };
    paint();
    return el;
  };
  const portrait = h("div", { class: "intro-who" }), goldBox = h("div", { class: "gold-box" });
  const dress = () => { if (!c) return; portrait.replaceChildren(app.bust(c.id, "malice").el); goldBox.replaceChildren(goldCard(app, c.id, () => { dress(); goldBox.querySelector<HTMLElement>(".wear")?.focus({ preventScroll: true }); })); };
  dress();
  const games = c && !mg ? content.microgames.filter((m) => m.character_id === c.id && (choice.mode === "story" || !m.is_boss)) : [];
  return {
    ...(c && { theme: app.audio.themeOfCharacter(c.id) }), back,
    el: h("main", { class: `screen setup ${who ? "" : "in-place"}`, style: c ? `--main:${c.archetype_color};--accent:${c.accent_color}` : "" }, who ? sceneOf(app, who) : placeOf(app, choice.mode === "free" ? "free" : choice.mode === "mixtape" ? "jukebox" : choice.mode === "training" ? "training" : "alley"), app.bar(mg ? mg.name : c && choice.mode === "story" ? c.name : rules.label, back, false),
      h("div", { class: "setup-body" },
        h("section", { class: "poster intro" },
          c ? portrait : h("div", { class: "intro-crowd" }, ...openCharacters(content, level).filter((x) => !guests || guests.includes(x.id)).map((x) => app.bust(x.id, "joie").el)),
          h("div", { class: "intro-text" },
            c && !mg ? h("em", {}, c.title) : null,
            c && !mg ? h("q", {}, hello(app, c.id)) : null,
            h("p", {}, mg ? mg.scene : c && choice.mode === "story" ? c.bio : rules.description),
            guests && guests.length > 1 ? door : null,
            c && choice.mode === "story" ? houseCard(app, c.id) : null,
            c && choice.mode === "story" ? goldBox : null,
            c && choice.mode === "story" ? visitButton(app, c.id, () => setup(app, { ...choice, difficulty }, from)) : null,
            games.length ? h("ul", { class: "games", "aria-label": t("story.games") }, ...games.map((m) => h("li", { class: m.is_boss ? "boss" : "" }, icon(gameArt(app, m.id)), h("span", {}, m.is_boss ? `${t("story.boss")} : ${m.name}` : m.name), medalIcon(app, m.id)))) : null)),
        h("section", { class: "poster options" }, ranked ? h("h2", {}, t("setup.difficulty")) : null, ranked ? levels : null, ranked && !profile.settings.pranks ? h("p", {}, t("setup.pranks_off")) : null, moves(), h("h2", {}, t("setup.modifiers")), h("p", {}, t("setup.modifiers_help")), list),
        h("footer", { class: "launch" }, recap, app.button(t("nav.start"), launch, { cls: "go huge", focus: true })))),
  };
};

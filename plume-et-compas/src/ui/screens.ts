// Écrans du jeu : chaque fonction fabrique le HTML d'un écran à partir de
// l'état de la partie et des données. Aucune règle ni contenu de jeu ici.

import { affinityOf, canPlay, frozenStatuses, intentOf, quizModifiers, relicStat, resolveCard } from "../engine/combat.ts";
import type { CombatState, EnemyState, Fighter } from "../engine/combat.ts";
import { resolveQuiz } from "../engine/quiz.ts";
import { dailyDeck, dailyModifiers, dailySeed, shiftDate, stampStats } from "../engine/daily.ts";
import { progressOf } from "../engine/progress.ts";
import { bookChapters, bookTally } from "../engine/book.ts";
import { asks } from "../schemas/events.ts";
import type { EnemyDef } from "../schemas/enemies.ts";
import { exerciseById } from "../engine/models.ts";
import { campfireHeal, copyableCards, deckOfRun, eventChoiceAvailable, reachable, removableCards, upgradableCards } from "../engine/run.ts";
import { rereadLevels, rereadOpen } from "../engine/rereads.ts";
import type { RereadLevel } from "../schemas/rereads.ts";
import type { RunState } from "../engine/run.ts";
import { app } from "./app.ts";
import type { DeckDef } from "../schemas/decks.ts";
import type { Setting } from "../schemas/interface.ts";
import { RANKS } from "../schemas/progress.ts";
import type { Achievement } from "../schemas/progress.ts";
import { cardHtml, cardNotes, fmt, moveLines, moveText, notesFor, runEffectChips, statusText } from "./describe.ts";
import { progressContext, today } from "./meta.ts";
import { onSite } from "./site.ts";
import { on, pref, settingDef } from "./prefs.ts";
import { art, esc, icon, isWide, num } from "./dom.ts";
import { answerHtml, mathText, tableHtml } from "./mathview.ts";
import { dayStamp, frDate, stampButton, stampNews, stampsScreen } from "./stamps.ts";
import { store } from "./store.ts";

const C = () => app.content;
const btn = (act: string, label: string, cls = "", arg = "", extra = "") =>
  `<button type="button" class="btn ${cls}" data-act="${act}" ${arg !== "" ? `data-arg="${esc(arg)}"` : ""} ${extra}>${label}</button>`;
const themeOf = (id: string) => C().rules.themes.find((t) => t.id === id);
const actOf = (run: RunState) => C().rules.acts.find((a) => a.id === run.act) ?? C().rules.acts[0]!;

// ── Accueil ───────────────────────────────────────────────────────────────

/** Lien de retour vers le site qui héberge le jeu (adresse et libellé dans interface.json). */
function homeLink(cls: string, label: string): string {
  const h = C().ui.home;
  return h ? `<a class="${cls}" href="${esc(h.url)}" title="${esc(h.hint)}" aria-label="${esc(h.hint)}">${icon("ui-accueil")}<span>${esc(label || h.label)}</span></a>` : "";
}

/** Le même réglage en ligne entière, avec son libellé : pour le menu Pause, où il doit se voir d'un coup d'œil. */
function soundRow(): string {
  const m = C().ui.menu;
  const v = on("sound");
  return `<button type="button" class="btn big sound-row ${v ? "on" : ""}" data-act="sound" aria-pressed="${v}">${icon(v ? "ui-son" : "ui-son-coupe")}<span>${esc(v ? m.sound_on : m.sound_off)}</span></button>`;
}

/** Les options d'un réglage, côte à côte. */
function choiceButtons(it: Extract<Setting, { type: "choice" }>): string {
  return `<span class="seg" role="group" aria-label="${esc(it.label)}">${it.options.map((o) => `<button type="button" data-act="choose" data-arg="${it.id}:${o.id}" aria-pressed="${pref(it.id) === o.id}">${esc(o.label)}</button>`).join("")}</span>`;
}
/** Le réglage des effets, dans le menu Pause. */
function effectsRow(): string {
  const it = settingDef("effects");
  return it?.type === "choice" ? `<div class="set-row choice"><span class="set-text"><b>${esc(it.label)}</b></span>${choiceButtons(it)}</div>` : "";
}

function soundButton(): string {
  const m = C().ui.menu;
  const v = on("sound");
  return `<button type="button" class="hud-btn sound ${v ? "on" : ""}" data-act="sound" aria-pressed="${v}" aria-label="${esc(v ? m.sound_on : m.sound_off)}" title="${esc(v ? m.sound_on : m.sound_off)}">${icon(v ? "ui-son" : "ui-son-coupe")}</button>`;
}

export function titleScreen(): string {
  const { rules, texts, ui, achievements } = C();
  const saved = app.run && app.run.screen.kind !== "victory" && app.run.screen.kind !== "defeat" ? app.run : store.loadRun();
  const p = app.profile;
  const cast = Object.values(C().enemies).filter((e) => e.tier !== "boss").slice(0, isWide() ? 6 : 3);
  const day = today();
  const entry = app.progress.daily.days[day];
  const streak = stampStats(app.progress.daily, day).streak;
  const dailyNote = entry ? `${ui.daily.done} · ${fmt(ui.daily.points, { n: entry.score })}` : streak > 1 ? `${ui.daily.todo} · ${fmt(ui.daily.streak, { n: streak })}` : ui.daily.todo;
  const got = achievements.filter((a) => app.progress.earned[a.id]).length;
  const tile = (view: string, ico: string, label: string, note = "") =>
    `<button type="button" class="tile" data-act="nav" data-arg="${view}">${icon(ico)}<span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ""}</span></button>`;
  return (
    `<main class="title paper${saved ? " has-run" : ""}">` +
    `<div class="title-top">${homeLink("site-link", "")}${soundButton()}</div>` +
    `<div class="title-art"><span class="t-hero">${art("hero")}</span>${cast.map((e, i) => `<span class="t-foe f${i}">${art(e.art)}</span>`).join("")}</div>` +
    `<h1 class="logo">${esc(rules.title).replace("&amp;", '<span class="amp">&amp;</span>')}</h1>` +
    `<p class="tagline">${esc(texts.tagline)}</p>` +
    `<nav class="title-nav">` +
    (saved ? btn("resume", `${icon("ui-fleche")}Reprendre<small>${esc(saved.level)} · ${esc(actOf(saved).name)}</small>`, "primary big") : "") +
    btn("nav", `${icon("room-combat")}Nouvelle partie`, saved ? "big" : "primary big", "new") +
    `<div class="daily-row">` + btn("nav", `${icon("card-calendrier")}${esc(ui.menu.daily)}<small>${esc(dailyNote)}</small>`, `big daily ${entry ? "done" : ""}`, "daily") + stampButton() + `</div>` +
    `<div class="tiles">` +
    tile("book", "ui-carnet", ui.menu.book, fmt(ui.book.count, { n: bookTally(app.progress.book, C()).foes_met ?? 0, total: Object.keys(C().enemies).length })) +
    tile("help", "ui-indice", ui.menu.help) +
    tile("achievements", "ui-trophee", ui.menu.achievements, fmt(ui.achievements.count, { n: got, total: achievements.length })) +
    tile("settings", "ui-reglages", ui.menu.settings) +
    tile("banks", "card-liste", ui.menu.banks) +
    `</div></nav>` +
    (p.runs ? `<p class="title-stats">${p.runs} partie${p.runs > 1 ? "s" : ""} · ${p.wins} victoire${p.wins > 1 ? "s" : ""} · meilleure série : ${p.bestStreak}</p>` : "") +
    `</main>`
  );
}

/** Le deck choisi sur l'écran « Nouvelle partie » (à défaut : le dernier joué, sinon le premier de la liste). */
export function chosenDeck(): DeckDef {
  const { decks } = C();
  return decks.find((d) => d.id === (app.newDeck ?? app.profile.deck)) ?? decks[0]!;
}

/** Relecture la plus haute ouverte pour ce deck, et celle choisie sur l'écran « Nouvelle partie » (la dernière ouverte par défaut). */
export const openReread = (deck: string): number => rereadOpen(app.progress.career, C(), deck);
/** « Coup de pouce » : la première lecture, en plus doux. */
export const chosenGentle = (): boolean => app.newGentle ?? app.profile.gentle ?? false;
export const chosenReread = (deck: string): number => chosenGentle() ? 0 : Math.min(app.newReread ?? openReread(deck), openReread(deck));
export const rereadName = (n: number): string => (n ? fmt(C().rereads.texts.level, { n }) : C().rereads.texts.first);
const ruleCard = (l: RereadLevel, i: number): string => `<article class="mod reread-rule">${icon(l.icon)}<div><small>${esc(rereadName(i + 1))}</small><b>${esc(l.name)}</b><p>${esc(l.text)}</p></div></article>`;
/** Les règles d'une relecture, la plus récente en premier. */
export const rereadRules = (n: number): string => (n ? `<div class="mods compact">${rereadLevels(C(), n).map(ruleCard).reverse().join("")}</div>` : `<p class="lead small">${esc(C().rereads.texts.none)}</p>`);

/** L'interrupteur « Coup de pouce ». */
function gentlePicker(): string {
  const { gentle: g, texts: t } = C().rereads, on = chosenGentle();
  return `<button type="button" class="mod gentle ${on ? "on" : ""}" data-act="gentle" aria-pressed="${on}">${icon(g.icon)}<span><b>${esc(g.name)}<em>${esc(on ? t.gentle_on : t.gentle_off)}</em></b><span class="p">${esc(g.text)}</span></span></button>`;
}

function rereadPicker(deck: DeckDef): string {
  const t = C().rereads.texts, max = C().rereads.levels.length;
  const open = openReread(deck.id), n = chosenReread(deck.id);
  const head = `<h2>${icon("ui-relecture")}${esc(t.title)}</h2>`;
  if (!open) return `<section class="reread closed">${head}<p class="lead small">${esc(fmt(t.closed, { deck: deck.name }))}</p></section>`;
  const steps = Array.from({ length: max + 1 }, (_, i) =>
    `<button type="button" class="re-step ${i === n ? "on" : ""}" data-act="reread" data-arg="${i}" aria-pressed="${i === n}" aria-label="${esc(rereadName(i))}" ${i > open ? "disabled" : ""}>${i > open ? icon("ui-cadenas") : i || icon("ui-deck")}</button>`).join("");
  return (
    `<section class="reread" style="--deck:${deck.color}">${head}<p class="lead small">${esc(t.lead)}</p><div class="re-steps">${steps}</div>` +
    `<h3>${esc(rereadName(n))}</h3>${rereadRules(n)}<p class="lead small">${esc(n && n === open ? (n === max ? t.last : fmt(t.next, { n })) : "")}</p></section>`
  );
}

/** Quelques dessins des cartes d'une façon de jouer. */
const styleArts = (deck: string, style: string): string => Object.values(C().cards).filter((c) => c.deck === deck && c.style === style).slice(0, 5).map((c) => icon(c.art)).join("");
/** Ce que contient un deck : façon de jouer, objet et cartes de départ. */
function deckDetails(d: DeckDef): string {
  const { cards, relics, ui } = C();
  const own = Object.values(cards).filter((c) => c.deck === d.id && c.rarity !== "starter" && c.rarity !== "legendary").length;
  const legend = Object.values(cards).find((c) => c.deck === d.id && c.rarity === "legendary");
  return (
    `<section class="deck-details" style="--deck:${d.color}"><p>${esc(d.description)}</p>` +
    (d.styles.length ? `<div class="deck-styles"><h3>${esc(ui.decks.styles)}</h3><ul>${d.styles.map((s) => `<li><b>${esc(s.name)}</b><span>${esc(s.text)}</span><span class="style-arts" aria-hidden="true">${styleArts(d.id, s.id)}</span></li>`).join("")}</ul><p class="lead small">${esc(ui.decks.styles_lead)}</p></div>` : "") +
    `<div class="deck-start"><div><h3>${esc(ui.decks.cards)}</h3><div class="deck-cards">${d.starting_deck.map((x) => `<span class="deck-card">${cardHtml(C(), { id: x.card, upgraded: false }, { cls: "mini" })}<b>×${x.count}</b></span>`).join("")}</div></div>` +
    `<div><h3>${esc(ui.decks.relic)}</h3>${d.starting_relics.filter((r) => relics[r]).map((r) => relicRow(r)).join("")}<p class="lead small">${esc(fmt(ui.decks.more, { n: own }))}</p>` +
    (legend ? `<div class="deck-legend">${cardHtml(C(), { id: legend.id, upgraded: false }, { cls: "mid" })}<div><h3>${icon("ui-legende")}${esc(ui.decks.legendary)}</h3><p class="lead small">${esc(ui.decks.legendary_text)}</p></div></div>` : "") +
    `</div></div></section>`
  );
}

export function newScreen(): string {
  const { rules, texts } = C();
  const { decks, ui } = C();
  const level = app.newLevel ?? app.profile.level;
  const deck = chosenDeck();
  return (
    `<main class="page paper new-run">${backBar("Nouvelle partie")}` +
    `<p class="lead">${esc(texts.intro)}</p>` +
    `<div class="classe"><h2>Ta classe</h2><div class="levels">` +
    rules.levels.map((l) => `<button type="button" class="level ${level === l.id ? "on" : ""}" data-act="level" data-arg="${l.id}"><b>${esc(l.label)}</b><span>${esc(l.description)}</span></button>`).join("") +
    `</div>${gentlePicker()}</div>` +
    `<h2>${esc(ui.decks.title)}</h2><p class="lead small">${esc(ui.decks.lead)}</p><div class="decks">` +
    decks.map((d) => `<button type="button" class="deck-pick ${deck.id === d.id ? "on" : ""}" style="--deck:${d.color}" data-act="pickdeck" data-arg="${d.id}" aria-pressed="${deck.id === d.id}"><span class="sprite">${art(d.hero)}</span>${openReread(d.id) ? `<em class="re-badge">${icon("ui-relecture")}${openReread(d.id)}</em>` : ""}<b>${esc(d.name)}</b><span>${esc(d.style)}</span></button>`).join("") +
    `</div>${rereadPicker(deck)}${deckDetails(deck)}` +
    `<details class="seed"><summary>Jouer la même partie que tes camarades</summary>` +
    `<label for="seed">Code de partie (facultatif) : le même code donne la même carte et les mêmes ennemis.</label>` +
    `<input id="seed" type="text" inputmode="text" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ex. PLUME7"></details>` +
    btn("start", `${icon("ui-fleche")}C'est parti`, "primary big wide", "", level ? "" : "disabled") +
    `</main>`
  );
}

export function helpScreen(): string {
  const { texts, rules } = C();
  const q = rules.quiz;
  return (
    `<main class="page paper">${backBar("Comment jouer")}` +
    `<section class="guide-again"><span class="sprite">${art(chosenDeck().hero)}</span><div><p>${esc(C().guide.offer.text)}</p>${btn("training", `${icon("room-combat")}${esc(C().guide.replay)}`, "primary")}</div></section>` +
    `<details class="help-brief"><summary>${esc(C().guide.brief)}</summary>` +
    texts.help.map((h) => `<section class="help-item">${icon(h.icon)}<div><h2>${esc(h.title)}</h2><p>${esc(h.text)}</p></div></section>`).join("") + `</details>` +
    `<h2>Combo Précision</h2>${tiersList()}` +
    `<h2>Les salles</h2>${legendList()}` +
    `<h2>${esc(C().ui.glossary.title)}</h2><p class="lead small">${esc(C().ui.glossary.lead)}</p>${glossaryList()}` +
    `</main>`
  );
}

function backBar(title: string): string {
  return `<header class="topbar"><button type="button" class="hud-btn" data-act="back" aria-label="${esc(C().ui.menu.back)}">${icon("ui-fleche", "flip")}</button><h1>${esc(title)}</h1></header>`;
}

/** Tous les états du jeu, expliqués : on peut les lire avant de les rencontrer. */
function glossaryList(): string {
  const content = C();
  return `<ul class="legend glossary">${Object.values(content.statuses).map((d) =>
    `<li class="st-${d.kind}">${icon(d.icon)}<span><b>${esc(d.name)}</b> : ${esc(statusText(content, d.id, 1))}</span></li>`).join("")}</ul>`;
}

// ── Paramètres ────────────────────────────────────────────────────────────

export function settingsScreen(): string {
  const { ui, audio } = C();
  const s = ui.settings;
  const sound = on("sound");
  const row = (it: Setting): string => {
    const head = `<span class="set-text"><b>${esc(it.label)}</b>${it.text ? `<small>${esc(it.text)}</small>` : ""}</span>`;
    if (it.type === "toggle") {
      const v = on(it.id);
      return `<button type="button" class="set-row switch ${v ? "on" : ""}" role="switch" aria-checked="${v}" data-act="toggle" data-arg="${it.id}">${head}<span class="knob" aria-hidden="true"></span></button>`;
    }
    if (it.type === "range") {
      const v = Number(pref(it.id));
      return `<label class="set-row range ${sound ? "" : "dim"}">${head}<input type="range" min="${it.min}" max="${it.max}" step="1" value="${v}" data-pref="${it.id}"><output>${v}</output></label>`;
    }
    if (it.type === "choice") return `<div class="set-row choice">${head}${choiceButtons(it)}</div>`;
    return `<div class="set-row action">${head}${btn("askaction", esc(it.button), "ghost small danger", it.id)}</div>`;
  };
  const credit = (x: { title: string; author: string; license: string; url: string }) =>
    `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(fmt(s.credits.line, { title: x.title, author: x.author, license: x.license }))}</a></li>`;
  return (
    `<main class="page paper settings">${backBar(s.title)}` +
    (app.notice ? `<p class="notice" role="status">${icon("ui-ok")}${esc(app.notice)}</p>` : "") +
    s.groups.map((g) => `<section class="set-group"><h2>${esc(g.label)}</h2>${g.items.map(row).join("")}</section>`).join("") +
    `<details class="set-group credits"><summary>${esc(s.credits.title)}</summary><p class="lead small">${esc(s.credits.text)}</p><ul>${audio.sources.map(credit).join("")}</ul></details>` +
    `<details class="set-group credits"><summary>${esc(s.drawing_credits.title)}</summary><p class="lead small">${esc(s.drawing_credits.text)}</p><ul>${s.drawing_credits.sources.map(credit).join("")}</ul></details>` +
    (ui.home ? `<p class="page-foot">${homeLink("site-link", "")}</p>` : "") +
    `</main>`
  );
}

// ── Succès ────────────────────────────────────────────────────────────────

function achievementItem(a: Achievement, withProgress: boolean): string {
  const t = C().ui.achievements;
  const got = !!app.progress.earned[a.id];
  const hidden = !!a.secret && !got;
  const p = withProgress && !got && !hidden ? progressOf(a.condition, progressContext()) : null;
  return (
    `<li class="ach rank-${a.rank} ${got ? "got" : "locked"}"><span class="medal" title="${esc(t.ranks[a.rank])}">${icon(hidden ? "ui-cadenas" : a.icon)}</span>` +
    `<div><b>${esc(hidden ? t.secret_name : a.name)}</b><p>${esc(hidden ? t.secret_text : a.description)}</p>` +
    (p ? `<span class="ach-bar"><span class="meter"><i style="width:${Math.round((p.value / p.target) * 100)}%"></i></span><small>${esc(fmt(t.progress, { n: p.value, total: p.target }))}</small></span>` : "") +
    `</div>${got ? icon("ui-ok", "tick") : ""}</li>`
  );
}

export function achievementsScreen(): string {
  const { ui, achievements } = C();
  const t = ui.achievements;
  const got = achievements.filter((a) => app.progress.earned[a.id]).length;
  const groups = RANKS.map((rank) => {
    const list = achievements.filter((a) => a.rank === rank);
    if (!list.length) return "";
    const n = list.filter((a) => app.progress.earned[a.id]).length;
    return `<section class="ach-group rank-${rank}"><h2>${esc(t.ranks[rank])} <small>${esc(fmt(t.count, { n, total: list.length }))}${onSite() ? ` · ${esc(fmt(t.site_each, { n: t.site_xp[rank] }))}` : ""}</small></h2><ul class="ach-list">${list.map((a) => achievementItem(a, true)).join("")}</ul></section>`;
  }).join("");
  return (
    `<main class="page paper achievements">${backBar(t.title)}` +
    `<p class="lead">${esc(t.lead)}${onSite() ? ` ${esc(t.site_lead)}` : ""}</p>` +
    `<div class="ach-total">${icon("ui-trophee")}<b>${esc(fmt(t.count, { n: got, total: achievements.length }))}</b><span class="meter"><i style="width:${Math.round((got / achievements.length) * 100)}%"></i></span></div>` +
    groups + `</main>`
  );
}

/** Le carnet de tampons du défi du jour (stamps.ts). */
export const stampsPage = (): string => stampsScreen(backBar(C().ui.stamps.title));

// ── Carnet des monstres ───────────────────────────────────────────────────

/** Une vignette : silhouette tant que le monstre n'a pas été croisé, puis portrait et point faible. */
function foeTile(def: EnemyDef): string {
  const t = C().ui.book, r = app.progress.book[def.id];
  if (!r?.met) return `<li><div class="foe-tile unknown" aria-label="${esc(t.unknown)}"><span class="sprite">${art(def.art)}</span><b>???</b></div></li>`;
  const weak = def.affinities.weak.map((th) => `<span class="aff-weak" style="--theme:${themeOf(th)?.color}" ${tip(`${t.weak} : ${themeOf(th)?.label ?? th}`)}>${icon(themeOf(th)?.icon ?? "", "th")}</span>`).join("");
  return `<li><button type="button" class="foe-tile tier-${def.tier} ${r.beaten ? "beaten" : ""}" data-act="modal" data-arg="foe:${def.id}"><span class="sprite">${art(def.art)}</span><b>${esc(def.name)}</b><span class="foe-tags">${weak}${r.beaten ? icon("ui-ok", "done") : ""}</span></button></li>`;
}

export function bookScreen(): string {
  const { ui, rules, enemies } = C();
  const t = ui.book, book = app.progress.book, all = Object.keys(enemies).length, met = bookTally(book, C()).foes_met ?? 0;
  return (
    `<main class="page paper achievements book">${backBar(t.title)}<p class="lead">${esc(t.lead)}</p>` +
    `<div class="ach-total">${icon("ui-carnet")}<b>${esc(fmt(t.count, { n: met, total: all }))}</b><span class="meter"><i style="width:${Math.round((met / all) * 100)}%"></i></span></div>` +
    bookChapters(C()).map(({ act, foes }) => {
      const n = foes.filter((e) => book[e.id]?.met).length;
      return `<section class="ach-group"><h2>${esc(rules.acts.find((a) => a.id === act)!.name)} <small>${esc(fmt(t.count, { n, total: foes.length }))}</small></h2><ul class="foes">${foes.map(foeTile).join("")}</ul></section>`;
    }).join("") + `</main>`
  );
}

/** La page d'un monstre : portrait, histoire, point faible ; ses attaques une fois battu. */
function foePage(def: EnemyDef): string {
  const content = C(), t = content.ui.book, r = app.progress.book[def.id];
  if (!r) return "";
  const act = bookChapters(content).find((c) => c.foes.includes(def))!.act;
  const aff = (kind: "weak" | "resist") => def.affinities[kind].map((th) =>
    `<li class="aff-${kind}" style="--theme:${themeOf(th)?.color}">${icon(themeOf(th)?.icon ?? "", "th")}<span><b>${esc(kind === "weak" ? t.weak : content.texts.affinities.resist.label)} : ${esc(themeOf(th)?.label ?? th)}</b>. ${esc(kind === "weak" ? t.advice : content.texts.affinities.resist.text)}</span></li>`).join("");
  const moves = Object.values(def.moves);
  return (
    `<div class="enemy-card"><span class="sprite">${art(def.art)}</span><p class="flavor">${esc(def.lore)}</p></div>` +
    `<p class="chips"><span class="chip">${esc(fmt(t.first, { n: act }))}</span><span class="chip">${esc(content.texts.tiers[def.tier])}</span><span class="chip">${def.hp.min === def.hp.max ? def.hp.min : `${def.hp.min} à ${def.hp.max}`} PV</span><span class="chip ${r.beaten ? "good" : ""}">${esc(fmt(t.met, { n: r.met }))} · ${esc(r.beaten ? fmt(t.beaten, { n: r.beaten }) : t.never_beaten)}</span></p>` +
    `<ul class="legend">${aff("weak") || `<li><span>${esc(t.no_weak)}</span></li>`}${aff("resist")}</ul>` +
    `<h3>${esc(t.moves)}</h3>` +
    (r.beaten
      ? `<ul class="legend moves foe-moves">${moves.map((m) => `<li><span><b>${esc(m.name)}</b> ${moveText(content, m.effects)}</span></li>`).join("")}</ul>${notesFor(content, moves.flatMap((m) => m.effects))}`
      : `<p class="lead small">${esc(t.moves_hidden)}</p>`)
  );
}

// ── Défi du jour ──────────────────────────────────────────────────────────

function modifierCard(id: string): string {
  const { daily, ui } = C();
  const m = daily.modifiers.find((x) => x.id === id);
  if (!m) return "";
  return `<article class="mod kind-${m.kind}">${icon(m.icon)}<div><small>${esc(ui.daily.kinds[m.kind])}</small><b>${esc(m.name)}</b><p>${esc(m.description)}</p><p class="chips">${runEffectChips(C(), m.effects)}</p></div></article>`;
}

function dailyDeckCard(d: DeckDef): string {
  return `<article class="mod deck-day" style="--deck:${d.color}"><span class="sprite">${art(d.hero)}</span><div><small>${esc(d.style)}</small><b>${esc(d.name)}</b><p>${esc(d.description)}</p></div></article>`;
}

export function dailyScreen(): string {
  const { rules, ui, daily } = C();
  const t = ui.daily;
  const day = today();
  const state = app.progress.daily;
  const entry = state.days[day];
  const streak = stampStats(state, day).streak;
  const level = app.newLevel ?? app.profile.level;
  const week = Array.from({ length: 7 }, (_, i) => shiftDate(day, i - 6)).map((d) =>
    `<li class="${state.stamps[d] ? "done" : ""} ${d === day ? "today" : ""}"><span>${esc(frDate(d, { weekday: "narrow" }).toUpperCase())}</span>${state.stamps[d] ? dayStamp(state.stamps[d], d) : "<i></i>"}</li>`).join("");
  const saved = app.run && app.run.screen.kind !== "victory" && app.run.screen.kind !== "defeat" ? app.run : store.loadRun();
  return (
    `<main class="page paper daily">${backBar(t.title)}` +
    `<p class="day">${icon("card-calendrier")}<b>${esc(frDate(day, { weekday: "long", day: "numeric", month: "long" }))}</b><span class="chip">${esc(t.code)} : ${esc(dailySeed(daily, day))}</span></p>` +
    `<p class="lead">${esc(t.lead)}</p>` +
    `<h2>${esc(t.today)}</h2><div class="mods">${dailyModifiers(daily, day).map((m) => modifierCard(m.id)).join("")}</div>` +
    `<h2>${esc(ui.decks.daily)}</h2>${dailyDeckCard(dailyDeck(daily, C().decks, day))}` +
    `<h2>${esc(t.levels)}</h2><div class="levels">` +
    rules.levels.map((l) => `<button type="button" class="level ${level === l.id ? "on" : ""}" data-act="level" data-arg="${l.id}"><b>${esc(l.label)}</b><span>${esc(l.description)}</span></button>`).join("") +
    `</div>` +
    `<section class="daily-state"><div class="best"><small>${esc(t.best)}</small><b>${entry ? esc(fmt(t.points, { n: entry.score })) : "—"}</b>${entry ? "" : `<span>${esc(t.none)}</span>`}</div>` +
    `<div class="week"><small>${esc(t.week)}${streak > 0 ? ` · ${esc(fmt(t.streak, { n: streak }))}` : ""}</small><ul>${week}</ul></div></section>` +
    `<p class="stamp-rule">${dayStamp(state.stamps[day] ?? "done", "regle")}<span>${esc(fmt(ui.stamps.rule, { n: daily.stamp.min_good }))}</span>${btn("nav", esc(ui.stamps.open), "small", "stamps")}</p>` +
    (saved && saved.daily?.date !== day ? `<p class="lead small warn">${esc(t.replace)}</p>` : "") +
    btn("startdaily", `${icon("ui-fleche")}${esc(entry ? t.retry : t.start)}`, "primary big wide", "", level ? "" : "disabled") +
    `</main>`
  );
}

// ── Bandeau de partie ─────────────────────────────────────────────────────

function hud(run: RunState): string {
  const hp = run.screen.kind === "combat" ? run.screen.combat.player.hp : run.hp;
  if (isWide()) return hudWide(run, hp);
  const shown = run.relics.slice(0, 3);
  return (
    `<header class="hud">` +
    `<button type="button" class="hud-btn" data-act="modal" data-arg="menu" aria-label="Menu">${icon("ui-reglages")}</button>` +
    `<span class="hud-stat hp" data-hud="hp">${icon("ui-coeur")}<b>${hp}</b>/${run.maxHp}</span>` +
    `<span class="hud-stat gold">${icon("ui-piece")}<b>${run.gold}</b></span>` +
    `<button type="button" class="hud-relics" data-act="modal" data-arg="relics" aria-label="Objets">${shown.map((r) => `<span data-relic="${r}">${icon(C().relics[r]?.art ?? "")}</span>`).join("")}${run.relics.length > shown.length ? `<small>+${run.relics.length - shown.length}</small>` : ""}</button>` +
    `<button type="button" class="hud-btn deck" data-act="modal" data-arg="deck" aria-label="Deck">${icon("ui-deck")}<b>${run.deck.length}</b></button>` +
    `</header>` + (run.screen.kind === "combat" ? "" : `<div class="pockets">${pocketsLabel()}${itemsBar(run, true)}</div>`)
  );
}

const tip = (text: string): string => `data-tip="${esc(text)}"`;

/** Bandeau grand écran : tout est visible (objets, chapitre, progression, code de partie). */
function hudWide(run: RunState, hp: number): string {
  const act = actOf(run);
  const row = run.position ? run.map.nodes[run.position]?.row ?? 0 : 0;
  const relics = run.relics.map((r) => {
    const def = C().relics[r];
    return `<button type="button" class="hud-relic" data-act="modal" data-arg="relics" data-relic="${r}" ${tip(`${def?.name ?? r} : ${def?.description ?? ""}`)} aria-label="${esc(def?.name ?? r)}">${icon(def?.art ?? "")}</button>`;
  }).join("");
  return (
    `<header class="hud">` +
    `<button type="button" class="hud-btn" data-act="modal" data-arg="menu" aria-label="Menu" ${tip("Menu (Échap)")}>${icon("ui-reglages")}</button>` +
    `<span class="hud-stat hp" data-hud="hp" ${tip("Tes points de vie")}>${icon("ui-coeur")}<b>${hp}</b>/${run.maxHp}</span>` +
    `<span class="hud-stat gold" ${tip("Tes pièces")}>${icon("ui-piece")}<b>${run.gold}</b></span>` +
    `<div class="hud-relics">${relics}</div>` +
    (run.screen.kind === "combat" ? "" : `<div class="pockets">${pocketsLabel()}${itemsBar(run, true)}</div>`) +
    `<span class="hud-where"><b>Chapitre ${run.act} · ${esc(act.name)}</b><small>page ${row} sur ${run.map.rows + 1} · niveau ${esc(run.level)}${run.reread ? ` · ${esc(rereadName(run.reread).toLowerCase())}` : run.gentle ? ` · ${esc(C().rereads.gentle.name.toLowerCase())}` : ""} · code ${esc(run.seed)}</small></span>` +
    (run.screen.kind === "map" ? "" : `<button type="button" class="hud-btn text" data-act="modal" data-arg="map">${icon("ui-carte")}Carte</button>`) +
    `<button type="button" class="hud-btn text deck" data-act="modal" data-arg="deck">${icon("ui-deck")}Deck <b>${run.deck.length}</b></button>` +
    `</header>`
  );
}

/** Panneau latéral (grand écran) : le deck en un coup d'œil, les objets, la série. */
function sidePanel(run: RunState): string {
  const content = C();
  const groups = new Map<string, { id: string; upgraded: boolean; n: number }>();
  for (const c of run.deck) {
    const k = `${c.id}${c.upgraded ? "+" : ""}`;
    const g = groups.get(k);
    if (g) g.n++; else groups.set(k, { id: c.id, upgraded: c.upgraded, n: 1 });
  }
  const order = Object.keys(content.texts.card_types);
  const rows = [...groups.values()].map((g) => ({ g, card: resolveCard(content, g) }))
    .sort((a, b) => order.indexOf(a.card.def.type) - order.indexOf(b.card.def.type) || a.card.name.localeCompare(b.card.name, "fr"))
    .map(({ g, card }) => `<li class="t-${card.def.type}"><span class="dl-cost">${card.keywords.has("unplayable") ? "" : card.cost}</span><span class="dl-name">${esc(card.name)}</span>${g.n > 1 ? `<b>×${g.n}</b>` : ""}</li>`).join("");
  const st = run.stats;
  const total = st.correct + st.hinted + st.wrong;
  return (
    `<aside class="panel left">` +
    `<section><h2>Tes réponses</h2><ul class="mini-stats"><li><b>${run.streak}</b><span>série en cours</span></li><li><b>${st.bestStreak}</b><span>meilleure série</span></li><li><b>${total ? Math.round(((st.correct + st.hinted) / total) * 100) : 0} %</b><span>de réussite</span></li></ul></section>` +
    `<section class="grow"><h2>Ton deck <small>${run.deck.length} cartes</small></h2><button type="button" class="deck-list" data-act="modal" data-arg="deck" aria-label="Voir le deck"><ul>${rows}</ul></button></section>` +
    `<section><h2>Tes objets</h2>${run.relics.map((r) => relicLine(r)).join("") || `<p class="muted">Aucun objet pour l'instant.</p>`}</section>` +
    `</aside>`
  );
}

function relicLine(id: string): string {
  const r = C().relics[id];
  return r ? `<div class="relic-line" data-relic-line="${id}">${icon(r.art)}<span><b>${esc(r.name)}</b>${esc(r.description)}${relicNotes(id)}</span></div>` : "";
}

/** Cadre d'une salle : sur grand écran, le panneau du deck reste visible à gauche. */
function roomFrame(run: RunState, body: string, cls = ""): string {
  return isWide()
    ? `<main class="game room paper">${hud(run)}<div class="desk">${sidePanel(run)}<div class="room-body ${cls}">${body}</div></div></main>`
    : `<main class="game room paper">${hud(run)}<div class="room-body ${cls}">${body}</div></main>`;
}

// ── Carte d'acte ──────────────────────────────────────────────────────────

const ROW_H = 78;
function jitter(id: string, span: number): number {
  let h = 7;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return ((h % 100) / 100 - 0.5) * span;
}

/** Le plan du chapitre. Sur grand écran il se lit de gauche à droite et tient en entier à l'écran. */
function mapCanvas(run: RunState, o: { horizontal: boolean; readonly?: boolean }): string {
  const map = run.map;
  const W = o.horizontal ? 1000 : 360;
  const H = o.horizontal ? 560 : (map.rows + 1) * ROW_H + 70;
  const pos = (id: string) => {
    const n = map.nodes[id]!;
    if (o.horizontal) {
      if (id === map.boss) return { x: 942, y: H / 2 };
      return { x: 50 + (n.row - 0.5) * (830 / map.rows) + jitter(id, 30), y: 50 + ((n.lane + 0.5) / map.lanes) * (H - 100) + jitter(id + "y", 34) };
    }
    if (id === map.boss) return { x: W / 2, y: 62 };
    return { x: ((n.lane + 0.5) / map.lanes) * W + jitter(id, 22), y: H - 40 - (n.row - 0.5) * ROW_H + jitter(id + "y", 14) };
  };
  const open = new Set(o.readonly ? [] : reachable(run));
  const visited = new Set(run.visited);
  let edges = "";
  for (const n of Object.values(map.nodes)) {
    for (const to of n.next) {
      const a = pos(n.id), b = pos(to);
      const done = visited.has(n.id) && visited.has(to);
      const live = run.position === n.id && open.has(to);
      const cx = (a.x + b.x) / 2 + (o.horizontal ? 0 : jitter(n.id + to, 16)), cy = (a.y + b.y) / 2 + (o.horizontal ? jitter(n.id + to, 22) : 0);
      edges += `<path data-lien="${n.id}>${to}" class="${done ? "done" : live ? "live" : ""}" d="M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}"/>`;
    }
  }
  const nodes = Object.values(map.nodes).map((n) => {
    const p = pos(n.id);
    const state = run.position === n.id ? "here" : visited.has(n.id) ? "visited" : open.has(n.id) ? "open" : "";
    const room = C().texts.rooms[n.type];
    const top = o.horizontal ? `${((p.y / H) * 100).toFixed(2)}%` : `${p.y.toFixed(0)}px`;
    return `<button type="button" class="node n-${n.type} ${state}" style="left:${((p.x / W) * 100).toFixed(2)}%;top:${top}" ${o.readonly ? "" : `data-act="node" data-arg="${n.id}"`} ${open.has(n.id) ? "" : "disabled"} ` +
      `${tip(`${room.label} : ${room.text}`)} aria-label="${esc(room.label)}${state === "visited" ? " (déjà visitée)" : ""}">${icon(`room-${n.type}`)}</button>`;
  }).join("");
  return (
    `<div class="map paper ${o.horizontal ? "horizontal" : ""}" ${o.horizontal ? "" : `style="height:${H}px"`}>` +
    `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>${nodes}` +
    (run.position === null && !o.readonly ? `<p class="map-tip">Choisis ta première page</p>` : "") +
    `</div>`
  );
}

function legendList(): string {
  return `<ul class="legend">${Object.entries(C().texts.rooms).map(([k, r]) => `<li>${icon(`room-${k}`)}<span><b>${esc(r.label)}</b> : ${esc(r.text)}</span></li>`).join("")}</ul>`;
}

/** Les paliers du Combo Précision ; `active` = libellé du palier qui s'appliquera à la prochaine bonne réponse. */
function tiersList(active?: string): string {
  const q = C().rules.quiz;
  return (
    `<ul class="tiers">` +
    q.precision.map((t) => `<li class="${active === t.label ? "on" : ""}"><b>${t.streak}${t.streak > 1 ? " bonnes réponses d'affilée" : " bonne réponse"}</b><span>${esc(t.label)} · effet ×${num(t.multiplier)}</span></li>`).join("") +
    `<li><b>Erreur</b><span>${esc(q.backlash.label)} · effet ×${num(q.backlash.multiplier)}</span></li>` +
    `<li><b>Avec un indice</b><span>effet ×${num(q.hint.multiplier)}${q.hint.keeps_streak ? ", série conservée" : ""}</span></li></ul>`
  );
}

export function mapScreen(run: RunState): string {
  const act = actOf(run);
  if (isWide()) {
    const next = resolveQuiz(C().rules, run.streak, "correct", quizModifiers(C(), run.relics));
    return (
      `<main class="game map-screen bg-${act.background}">${hud(run)}<div class="desk">${sidePanel(run)}` +
      `<section class="map-stage"><div class="map-head"><div><small>Chapitre ${run.act}</small><h1>${esc(act.name)}</h1></div><p class="map-sub">${esc(act.subtitle)}</p></div>` +
      mapCanvas(run, { horizontal: true }) + `</section>` +
      `<aside class="panel right"><section><h2>Légende</h2>${legendList()}</section>` +
      `<section><h2>Combo Précision</h2><p class="muted">Série en cours : <b>${run.streak}</b></p>${tiersList(next.label)}</section></aside>` +
      `</div></main>`
    );
  }
  return (
    `<main class="game map-screen bg-${act.background}">${hud(run)}` +
    `<div class="map-head"><div><small>Chapitre ${run.act}</small><h1>${esc(act.name)}</h1></div>` +
    `<button type="button" class="btn small ghost" data-act="modal" data-arg="legend">${icon("ui-carte")}Légende</button></div>` +
    `<div class="map-scroll" id="map-scroll">${mapCanvas(run, { horizontal: false })}</div></main>`
  );
}

// ── Combat ────────────────────────────────────────────────────────────────

function statusBadges(f: Fighter, frozen?: ReadonlySet<string>): string {
  return Object.entries(f.statuses).filter(([, s]) => s.stacks !== 0).map(([id, s]) => {
    const def = C().statuses[id];
    return `<span class="st st-${def?.kind ?? "buff"}" ${tip(`${def?.name ?? id} ${s.stacks} : ${statusText(C(), id, s.stacks, frozen?.has(id))}`)}>${icon(def?.icon ?? "")}<b>${s.stacks}</b></span>`;
  }).join("");
}

/** Les états d'un combattant, en toutes lettres. */
function statusLines(f: Fighter, frozen?: ReadonlySet<string>): string {
  return Object.entries(f.statuses).filter(([, s]) => s.stacks !== 0).map(([id, s]) => {
    const def = C().statuses[id];
    return `<li>${icon(def?.icon ?? "")}<span><b>${esc(def?.name ?? id)} ${s.stacks}</b> : ${esc(statusText(C(), id, s.stacks, frozen?.has(id)))}${notesFor(C(), (def?.triggers ?? []).flatMap((t) => t.effects), new Set([id]))}</span></li>`;
  }).join("");
}

/** Explique les états que l'action préparée par un ennemi va donner. */
function moveNotes(e: EnemyState): string {
  return notesFor(C(), C().enemies[e.id]?.moves[e.next]?.effects ?? []);
}

/** Explique les états qu'un objet peut donner. */
function relicNotes(id: string): string {
  return notesFor(C(), (C().relics[id]?.triggers ?? []).flatMap((t) => t.effects));
}

function affinityLines(enemyId: string, short = false): string {
  const def = C().enemies[enemyId]!;
  const t = C().texts.affinities;
  const line = (kind: "weak" | "resist", th: string) =>
    `<li class="aff-${kind}" style="--theme:${themeOf(th)?.color}" ${short ? tip(t[kind].text) : ""}>${icon(themeOf(th)?.icon ?? "", "th")}<span><b>${esc(t[kind].label)} : ${esc(themeOf(th)?.label ?? th)}</b>${short ? "" : `. ${esc(t[kind].text)}`}</span></li>`;
  return [...def.affinities.weak.map((th) => line("weak", th)), ...def.affinities.resist.map((th) => line("resist", th))].join("");
}

function bar(f: Fighter): string {
  return (
    `<span class="bar ${f.block > 0 ? "shielded" : ""}"><i style="width:${Math.max(0, (f.hp / f.maxHp) * 100).toFixed(1)}%"></i><b data-hp>${f.hp}/${f.maxHp}</b></span>` +
    `<span class="blk" data-blk ${f.block > 0 ? "" : "hidden"}>${icon("ui-bouclier")}<b>${f.block}</b></span>`
  );
}

function enemyHtml(combat: CombatState, e: EnemyState, targeting: boolean): string {
  const def = C().enemies[e.id]!;
  if (e.hp <= 0) return `<div class="enemy dead" data-ref="e${e.uid}"><span class="sprite">${art(def.art)}</span></div>`;
  const it = intentOf(combat, C(), e);
  const intent = it.kinds.map((k) => icon(`intent-${k}`, `i-${k}`)).join("") + (it.damage !== undefined ? `<b>${it.damage}${(it.hits ?? 1) > 1 ? `×${it.hits}` : ""}</b>` : "");
  const aff = [
    ...def.affinities.weak.map((t) => `<span class="aff weak" style="--theme:${themeOf(t)?.color}" ${tip(`${C().texts.affinities.weak.label} : ${themeOf(t)?.label ?? t}`)}>${icon(themeOf(t)?.icon ?? "")}<i>+</i></span>`),
    ...def.affinities.resist.map((t) => `<span class="aff resist" style="--theme:${themeOf(t)?.color}" ${tip(`${C().texts.affinities.resist.label} : ${themeOf(t)?.label ?? t}`)}>${icon(themeOf(t)?.icon ?? "")}<i>−</i></span>`),
  ].join("");
  const order = combat.enemies.filter((x) => x.hp > 0).indexOf(e) + 1;
  return (
    `<button type="button" class="enemy tier-${def.tier} ${targeting ? "targetable" : ""}" data-act="enemy" data-arg="${e.uid}" data-ref="e${e.uid}" aria-label="${esc(def.name)}, ${e.hp} PV. ${esc(C().texts.intents[it.kinds[0] ?? "attack"])}">` +
    `<span class="intent" aria-hidden="true">${intent}${isWide() ? `<em>${esc(it.name)}</em>` : ""}</span>` +
    (targeting && isWide() ? `<kbd class="key-hint">${order}</kbd>` : "") +
    `<span class="sprite">${art(def.art)}</span>` +
    `<span class="e-name">${esc(def.name)}</span>${bar(e)}` +
    `<span class="e-tags">${aff}${statusBadges(e, frozenStatuses(combat, C()))}</span>` +
    `</button>`
  );
}

export function nextBonus(combat: CombatState): { label: string; multiplier: number } {
  const r = resolveQuiz(C().rules, combat.streak, "correct", quizModifiers(C(), combat.relics));
  return { label: r.label, multiplier: r.multiplier };
}

const pocketsLabel = (): string => `<button type="button" class="pockets-label" data-act="modal" data-arg="relics">${esc(C().texts.supplies.title)}</button>`;
/** Les poches : une case par place, à toucher pour lire l'objet et l'utiliser. En combat, rien tant qu'elles sont vides ; ailleurs (`always`), on voit aussi les places libres. */
function itemsBar(run: RunState, always = false): string {
  if (!run.supplies.length && !always) return "";
  const t = C().texts.supplies;
  return `<div class="items" role="group" aria-label="${esc(t.title)}">${Array.from({ length: C().rules.supplies.slots }, (_, i) => {
    const s = C().supplies[run.supplies[i] ?? ""];
    return s
      ? `<button type="button" class="item ${app.aim === i ? "on" : ""}" data-act="modal" data-arg="supply:${i}" aria-label="${esc(s.name)}" ${tip(`${s.name} : ${s.description}`)}>${icon(s.art)}</button>`
      : `<span class="item" aria-label="${esc(t.slot)}" title="${esc(t.slot)}"></span>`;
  }).join("")}</div>`;
}
function supplyRow(id: string, extra = ""): string {
  const s = C().supplies[id];
  return s ? `<div class="relic-row supply">${icon(s.art, "relic-ico")}<div><b>${esc(s.name)}</b><p>${esc(s.description)}</p>${notesFor(C(), s.effects, new Set([s.id]))}</div>${extra}</div>` : "";
}
const pocketRows = (run: RunState): string => run.supplies.map((s) => supplyRow(s)).join("") || `<p class="lead small">${esc(C().texts.supplies.empty)}</p>`;

export function combatScreen(run: RunState, combat: CombatState): string {
  const content = C();
  const act = actOf(run);
  const selInst = combat.hand.find((c) => c.uid === app.sel);
  const sel = selInst ? resolveCard(content, selInst) : null;
  const alive = combat.enemies.filter((e) => e.hp > 0);
  const playable = selInst ? canPlay(combat, content, selInst.uid) : null;
  const aimed = app.aim !== null ? content.supplies[run.supplies[app.aim] ?? ""] : undefined;
  const needsTarget = !!aimed || !!sel && sel.def.target === "enemy" && alive.length > 1 && !!playable?.ok;
  const maxEnergy = relicStat(content, combat.relics, "energy_per_turn", content.rules.player.energy_per_turn);
  const bonus = nextBonus(combat);
  const n = combat.hand.length;
  // la carte choisie en efface d'autres : on montre lesquelles
  const erases = (sel?.effects ?? []).reduce((k, e) => k + (e.type === "exhaust_hand" ? e.amount : 0), 0);
  const doomed = new Set(combat.hand.filter((c) => c.uid !== app.sel).slice(0, erases).map((c) => c.uid));
  const hand = combat.hand.map((c, i) => {
    const ok = canPlay(combat, content, c.uid).ok;
    const mid = (n - 1) / 2;
    return cardHtml(content, c, {
      combat, cls: `in-hand ${ok ? "" : "off"} ${app.sel === c.uid ? "sel" : ""} ${doomed.has(c.uid) ? "doomed" : ""}`,
      attrs: `role="button" tabindex="0" data-act="card" data-card="${c.id}" data-arg="${c.uid}" data-uid="${c.uid}" data-key="${i < 9 ? i + 1 : i === 9 ? 0 : ""}"`,
      style: `--i:${i};--r:${((i - mid) * (n > 6 ? 2.2 : 3.2)).toFixed(1)}deg;--y:${(Math.abs(i - mid) ** 1.6 * 2.4).toFixed(1)}px`,
    });
  }).join("");
  let focus = "";
  if (aimed) {
    focus = `<div class="focus" role="dialog" aria-label="${esc(aimed.name)}"><span class="sprite item-art aim-art">${icon(aimed.art)}</span><div class="focus-side"><div class="focus-info"><b class="focus-name">${icon(aimed.art)}${esc(aimed.name)}</b></div>` +
      `<div class="focus-acts"><p class="aim">${icon("status-vulnerable")}${esc(content.texts.supplies.aim)}</p>${btn("unaim", `Annuler${isWide() ? "<kbd>Échap</kbd>" : ""}`, "ghost small")}</div></div></div>`;
  }
  if (selInst && sel) {
    const why = playable && !playable.ok ? (playable.reason === "energy" ? "Pas assez d'encre pour cette carte." : playable.reason === "unplayable" ? content.texts.keywords.unplayable.text : "") : "";
    const hintAff = sel.def.tags.length && alive.length
      ? [...new Set(alive.map((e) => ({ e, a: affinityOf(content, e.id, sel.def.tags) })).filter((x) => x.a).map((x) => `<span class="chip ${x.a === "weak" ? "good" : "bad"}">${esc(content.enemies[x.e.id]!.name)} : ${esc(content.texts.affinities[x.a!].label.toLowerCase())}</span>`))].join("")
      : "";
    const action = why ? `<p class="why">${esc(why)}</p>`
      : needsTarget ? `<p class="aim">${icon("status-vulnerable")}${isWide() ? "Clique l'ennemi à viser (ou touche 1, 2, 3…)" : "Touche l'ennemi à viser"}</p>`
      : btn("play", `${icon("ui-ok")}Jouer${isWide() ? "<kbd>Entrée</kbd>" : ""}`, "primary");
    focus =
      `<div class="focus" role="dialog" aria-label="${esc(sel.name)}">` +
      (isWide() ? "" : cardHtml(content, selInst, { combat, cls: "big" })) +
      `<div class="focus-side"><div class="focus-info">${isWide() ? `<b class="focus-name">${esc(sel.name)}</b>` : cardNotes(content, selInst, true)}${hintAff ? `<p class="chips">${hintAff}</p>` : ""}</div>` +
      `<div class="focus-acts">${action}${btn("card", `Annuler${isWide() ? "<kbd>Échap</kbd>" : ""}`, "ghost small", String(selInst.uid))}</div>` +
      `</div></div>`;
  }
  const enemies = `<div class="enemies n${combat.enemies.length}">${combat.enemies.map((e) => enemyHtml(combat, e, needsTarget)).join("")}</div>`;
  const energy = `<span class="energy" data-energy aria-label="Encre" ${tip("Ton encre : chaque carte en coûte")}>${icon("ui-encre")}<b>${combat.player.energy}</b><small>/${maxEnergy}</small></span>`;
  const pile = (which: "draw" | "discard" | "exhaust", ico: string, label: string) =>
    `<button type="button" class="pile" data-act="modal" data-arg="pile:${which}" aria-label="${label}" ${tip(label)}>${icon(ico)}<b>${combat[which].length}</b>${isWide() ? `<small>${label}</small>` : ""}</button>`;
  const endTurn = btn("endturn", `Fin du tour${isWide() ? "<kbd>E</kbd>" : ""}`, `end ${combat.hand.some((c) => canPlay(combat, content, c.uid).ok) ? "" : "pulse"}`);
  const streak = `<div class="streak ${combat.streak >= 3 ? "hot" : ""}" data-streak>${icon("ui-serie")}<b>${combat.streak}</b><span>${isWide() ? `bonne${combat.streak > 1 ? "s" : ""} réponse${combat.streak > 1 ? "s" : ""} d'affilée<br>prochaine : <em>×${num(bonus.multiplier)}</em>` : `prochaine bonne réponse<br><em>×${num(bonus.multiplier)}</em>`}</span></div>`;
  const heroInfo = `<span class="hero-info">${bar(combat.player)}<span class="e-tags">${statusBadges(combat.player)}</span></span>`;
  const handHtml = `<section class="hand n${n}" style="--n:${n}">${hand}</section>`;

  if (isWide()) {
    const mine = statusLines(combat.player);
    const foes = alive.map((e) => {
      const def = content.enemies[e.id]!;
      const it = intentOf(combat, content, e);
      return (
        `<article class="foe-card tier-${def.tier}"><header><b>${esc(def.name)}</b><span>${e.hp}/${e.maxHp} PV${e.block > 0 ? ` · blocage ${e.block}` : ""}</span></header>` +
        `<p class="foe-move"><i>${esc(content.texts.intents[it.kinds[0] ?? "attack"])} :</i> <b>${esc(it.name)}</b></p>` +
        `<ul class="legend moves">${moveLines(content, combat, e).map((l) => `<li><span>${l}</span></li>`).join("")}</ul>${moveNotes(e)}` +
        `<ul class="legend">${affinityLines(e.id, true)}${statusLines(e, frozenStatuses(combat, content))}</ul></article>`
      );
    }).join("");
    return (
      `<main class="game combat bg-${act.background} ${needsTarget ? "aiming" : ""}">${hud(run)}<div class="desk">` +
      `<aside class="panel left">` +
      (selInst && sel ? `<section class="sel-card"><h2>Carte choisie</h2><b class="sel-name">${esc(sel.name)}</b>${cardNotes(content, selInst, true) || `<p class="muted">${esc(content.texts.card_types[sel.def.type])}</p>`}</section>` : "") +
      `<section><h2>Combo Précision</h2>${streak}${tiersList(bonus.label)}</section>` +
      `<section><h2>Tes états</h2><ul class="legend">${mine || `<li><span class="muted">Aucun état en cours.</span></li>`}</ul></section>` +
      `<section><h2>Tes objets</h2>${combat.relics.map((r) => relicLine(r)).join("") || `<p class="muted">Aucun objet pour l'instant.</p>`}</section>` +
      `</aside>` +
      `<section class="arena">` +
      itemsBar(run) + `<div class="stage"><button type="button" class="hero" data-act="modal" data-arg="hero" data-ref="player" aria-label="Ton personnage">` +
      `<span class="sprite">${art(deckOfRun(run, content).hero)}</span>${heroInfo}</button>${enemies}</div>` +
      `<div class="focus-slot">${focus}</div>` +
      `<section class="controls"><div class="ctl-side">${energy}${pile("draw", "ui-deck", "Pioche")}</div>${handHtml}` +
      `<div class="ctl-side right">${endTurn}<div class="piles">${pile("discard", "ui-defausse", "Défausse")}${combat.exhaust.length ? pile("exhaust", "ui-exil", "Sorties du combat") : ""}</div></div></section>` +
      `</section>` +
      `<aside class="panel right"><section><h2>En face</h2>${foes}</section></aside>` +
      `</div></main>`
    );
  }
  return (
    `<main class="game combat bg-${act.background} ${needsTarget ? "aiming" : ""}">${hud(run)}` +
    `<section class="arena">${itemsBar(run)}${enemies}` +
    `<div class="hero-row"><button type="button" class="hero" data-act="modal" data-arg="hero" data-ref="player" aria-label="Ton personnage">` +
    `<span class="sprite">${art(deckOfRun(run, content).hero)}</span>${heroInfo}</button>${streak}</div>` +
    `</section>` +
    `<section class="controls">${energy}${pile("draw", "ui-deck", "Pioche")}${pile("discard", "ui-defausse", "Défausse")}` +
    (combat.exhaust.length ? pile("exhaust", "ui-exil", "Cartes sorties du combat") : "") + endTurn +
    `</section>${handHtml}${focus}</main>`
  );
}

// ── Récompenses, rencontres, papeterie, salle d'étude ─────────────────────

function relicRow(id: string, extra = ""): string {
  const r = C().relics[id];
  if (!r) return "";
  return `<div class="relic-row">${icon(r.art, "relic-ico")}<div><b>${esc(r.name)}</b><p>${esc(r.description)}</p>${relicNotes(id)}${r.flavor ? `<p class="flavor">${esc(r.flavor)}</p>` : ""}</div>${extra}</div>`;
}

export function rewardScreen(run: RunState): string {
  if (run.screen.kind !== "reward") return "";
  const s = run.screen;
  return roomFrame(run,
    `<h1 class="room-title">${icon("ui-ok")}${s.tier === "boss" ? "Chapitre terminé !" : "Erreurs corrigées !"}</h1>` +
    `<p class="loot">${icon("ui-piece")}<b>+${s.gold}</b> pièces</p>` +
    (s.relics.length ? `<h3 class="cited">${esc(C().texts.supplies.elite)}</h3>` : "") + s.relics.map((r) => relicRow(r)).join("") +
    (s.supply ? `<h3 class="cited">${esc(C().texts.supplies.found)}</h3>${supplyRow(s.supply)}` : "") +
    `<p class="room-text">${run.stats.correct + run.stats.hinted} bonne${run.stats.correct + run.stats.hinted > 1 ? "s" : ""} réponse${run.stats.correct + run.stats.hinted > 1 ? "s" : ""} depuis le début · série en cours : ${run.streak}</p>` +
    btn("proceed", `${icon("ui-fleche")}Continuer`, "primary big wide"), "narrow");
}

export function eventScreen(run: RunState): string {
  if (run.screen.kind !== "event") return "";
  const s = run.screen;
  const ev = C().events[s.event]!;
  let body: string;
  if (s.result) {
    const o = ev.choices[s.result.choice]!.outcomes[s.result.outcome]!;
    body = `<p class="room-text result">${esc(o.text)}</p><p class="chips">${runEffectChips(C(), s.result.effects)}</p>` + btn("proceed", `${icon("ui-fleche")}Continuer`, "primary big wide");
  } else {
    body = `<p class="room-text">${esc(ev.text)}</p><div class="choices-list">` + ev.choices.map((c, i) => {
      const ok = eventChoiceAvailable(run, c);
      const th = c.quiz && c.quiz.theme !== "any" ? themeOf(c.quiz.theme) : null;
      const te = C().texts.events;
      const chips = (o: (typeof c.outcomes)[number]) => (o.effects.length ? runEffectChips(C(), o.effects) : `<span class="chip">${esc(te.nothing)}</span>`);
      const line = (label: string, list: typeof c.outcomes) => `<span class="outcome">${label ? `<i>${esc(label)}</i>` : ""}${list.map(chips).join(`<i>${esc(te.or)}</i>`)}</span>`;
      const preview = asks(c)
        ? line(te.correct, c.outcomes.filter((o) => o.when === "correct")) + line(te.wrong, c.outcomes.filter((o) => o.when === "wrong"))
        : line("", c.outcomes);
      return `<button type="button" class="choice-btn" data-act="event" data-arg="${i}" ${ok ? "" : "disabled"}><b>${esc(c.label)}</b>` +
        (c.requires?.gold ? `<span class="chip ${ok ? "" : "bad"}">${icon("ui-piece")}${esc(fmt(ok ? te.cost : te.too_poor, { n: c.requires.gold }))}</span>` : "") +
        (c.quiz ? `<span class="chip ask">${icon(th?.icon ?? "ui-indice")}${esc(te.question)}${th ? ` · ${esc(th.short)}` : ""}</span>` : "") +
        (c.code ? `<span class="chip ask">${icon("ui-cadenas")}${esc(te.code)}</span>` : "") +
        preview + `</button>`;
    }).join("") + `</div>`;
  }
  return roomFrame(run, `<div class="room-art">${icon(ev.art)}</div><h1 class="room-title">${esc(ev.name)}</h1>${body}`);
}

export function shopScreen(run: RunState): string {
  if (run.screen.kind !== "shop") return "";
  const s = run.screen;
  const t = C().texts.shop;
  return roomFrame(run,
    `<div class="room-art">${icon("room-shop")}</div><h1 class="room-title">${esc(t.title)}</h1><p class="room-text">${esc(t.text)}</p>` +
    `<div class="shop-cards">${s.cards.map((it, i) => it.sold
      ? `<div class="card sold-slot"></div>`
      : `<div class="shop-item">${cardHtml(C(), { id: it.id, upgraded: false }, { cls: "shop-card", attrs: `role="button" tabindex="0" data-act="shopcard" data-arg="${i}"` })}<span class="price ${run.gold >= it.price ? "" : "no"}">${icon("ui-piece")}${it.price}</span></div>`).join("")}</div>` +
    `<div class="shop-rows">` + s.relics.map((it, i) => it.sold ? "" : relicRow(it.id, btn("buyrelic", `${icon("ui-piece")}${it.price}`, `small ${run.gold >= it.price ? "primary" : ""}`, String(i), run.gold >= it.price ? "" : "disabled"))).join("") +
    s.supplies.map((it, i) => it.sold ? "" : supplyRow(it.id, btn("buysupply", `${icon("ui-piece")}${it.price}`, `small ${run.gold >= it.price ? "primary" : ""}`, String(i), run.gold >= it.price ? "" : "disabled"))).join("") +
    `<div class="relic-row">${icon("card-gomme", "relic-ico")}<div><b>${esc(t.remove.label)}</b><p>${esc(t.remove.text)}</p></div>` +
    btn("shopremove", s.removed ? "Fait" : `${icon("ui-piece")}${s.removePrice}`, `small ${!s.removed && run.gold >= s.removePrice ? "primary" : ""}`, "", !s.removed && run.gold >= s.removePrice && removableCards(run).length ? "" : "disabled") + `</div></div>` +
    btn("proceed", `${icon("ui-fleche")}Quitter la papeterie`, "big wide"), "shop");
}

export function campfireScreen(run: RunState): string {
  if (run.screen.kind !== "campfire") return "";
  const t = C().texts.campfire;
  const percent = campfireHeal(run, C());
  const healed = Math.min(run.maxHp - run.hp, Math.round((run.maxHp * percent) / 100));
  const canRevise = upgradableCards(run, C()).length > 0;
  const done = run.screen.done;
  return roomFrame(run,
    `<div class="room-art lamp">${icon("room-campfire")}</div><h1 class="room-title">${esc(t.title)}</h1><p class="room-text">${esc(done ? "Te voilà prêt à repartir." : t.text)}</p>` +
    (done
      ? btn("proceed", `${icon("ui-fleche")}Reprendre la route`, "primary big wide")
      : `<div class="choices-list">` +
        `<button type="button" class="choice-btn" data-act="rest"><b>${icon("ui-coeur")}${esc(t.rest.label)}</b><span>${esc(fmt(t.rest.text, { n: healed }))}</span></button>` +
        `<button type="button" class="choice-btn" data-act="revise" ${canRevise ? "" : "disabled"}><b>${icon("status-force")}${esc(t.revise.label)}</b><span>${esc(t.revise.text)}</span></button></div>`));
}

// ── Fin de partie : bilan pour l'élève ────────────────────────────────────

export function endScreen(run: RunState): string {
  const { texts, rules } = C();
  const won = run.screen.kind === "victory";
  const e = won ? texts.ending.victory : texts.ending.defeat;
  const st = run.stats;
  const total = st.correct + st.hinted + st.wrong;
  const rate = total ? (st.correct + st.hinted) / total : 0;
  const grade = texts.ending.grades.find((g) => rate >= g.min) ?? texts.ending.grades.at(-1)!;
  const themes = rules.themes.filter((t) => st.byTheme[t.id]).map((t) => {
    const b = st.byTheme[t.id]!;
    return `<li style="--theme:${t.color}">${icon(t.icon)}<span>${esc(t.short)}</span><span class="meter"><i style="width:${Math.round((b.ok / b.total) * 100)}%"></i></span><b>${b.ok}/${b.total}</b></li>`;
  }).join("");
  const missed = [...st.missed].reverse().slice(0, 8).map((id) => exerciseById(C(), id)).filter((x) => !!x).map((ex) =>
    `<details class="review"><summary>${mathText(ex.prompt)}</summary>${ex.table ? tableHtml(ex.table) : ""}${ex.figure ? `<div data-figure="${esc(ex.id)}"></div>` : ""}<p class="expected">${esc(texts.quiz.expected)} <b>${answerHtml(ex.answer, ex.type)}${ex.unit && ex.type !== "qcm" ? ` ${esc(ex.unit)}` : ""}</b></p>${ex.solution_table ? tableHtml(ex.solution_table) : ""}<ol>${ex.solution_steps.map((s) => `<li>${mathText(s)}</li>`).join("")}</ol></details>`).join("");
  return (
    `<main class="page paper end ${won ? "won" : "lost"}"><div class="end-main">` +
    `<div class="end-art">${won ? art(deckOfRun(run, C()).hero) : art(Object.values(C().enemies).find((x) => x.tier === "boss")?.art ?? "hero")}</div>` +
    `<h1 class="logo small">${esc(e.label)}</h1><p class="lead">${esc(e.text)}</p>` +
    (won ? rereadNews(run) : "") +
    `<section class="grade"><small>Ton bilan (il reste sur cet appareil)</small><h2>${esc(grade.label)}</h2><p>${esc(grade.text)}</p></section>` +
    `<ul class="stats"><li><b>${total ? Math.round(rate * 100) : 0} %</b><span>de réussite</span></li><li><b>${total}</b><span>questions</span></li><li><b>${st.bestStreak}</b><span>meilleure série</span></li>` +
    `<li><b>${st.combats}</b><span>combats gagnés</span></li><li><b>${run.act}/${rules.acts.length}</b><span>chapitre</span></li><li><b>${esc(run.seed)}</b><span>code de partie</span></li></ul>` +
    (run.daily ? stampNews(run.daily.date, st.correct + st.hinted) : "") +
    recapHtml(run) +
    `<div class="end-actions">` + (run.daily ? btn("nav", `${icon("card-calendrier")}${esc(C().ui.daily.retry)}`, "primary big", "daily") : btn("nav", app.recap.opened ? `${icon("ui-relecture")}${esc(C().rereads.texts.go)}` : `${icon("room-combat")}Rejouer`, "primary big", "new")) + btn("nav", "Accueil", "big ghost", "title") + `</div></div>` +
    (themes || missed ? `<div class="end-side">` +
      (themes ? `<h2>Par thème</h2><ul class="by-theme">${themes}</ul>` : "") +
      (missed ? `<h2>À revoir</h2><p class="lead small">Touche une question pour voir sa correction.</p>${missed}` : "") + `</div>` : "") +
    `</main>`
  );
}

/** Ce que la partie a rapporté : score du défi du jour, succès obtenus. */
/** Bilan d'une victoire : la relecture qu'elle vient d'ouvrir. */
function rereadNews(run: RunState): string {
  const { texts: t, levels } = C().rereads;
  const deck = deckOfRun(run, C()).name;
  const n = app.recap.opened;
  if (n) return `<section class="reread news"><h2>${icon("ui-relecture")}${esc(fmt(t.opened, { n, deck }))}</h2><p class="lead small">${esc(t.opened_text)}</p>${ruleCard(levels[n - 1]!, n - 1)}</section>`;
  return run.reread === levels.length ? `<section class="reread news"><h2>${icon("ui-trophee")}${esc(fmt(t.master, { deck }))}</h2></section>` : "";
}

function recapHtml(run: RunState): string {
  const { ui, achievements } = C();
  const r = app.recap;
  const score = run.daily && r.score
    ? `<section class="score ${r.record ? "record" : ""}"><small>${esc(ui.daily.score)}</small><h2>${esc(fmt(ui.daily.points, { n: r.score.total }))}</h2>` +
      (r.record ? `<p class="record-tag">${icon("ui-trophee")}${esc(ui.daily.record)}</p>` : "") +
      `<ul class="score-lines">${r.score.lines.map((l) => `<li><span>${esc(l.label)}</span><i>${l.value}</i><b>${l.points > 0 ? "+" : ""}${l.points}</b></li>`).join("")}</ul></section>`
    : "";
  const earned = achievements.filter((a) => r.earned.includes(a.id));
  const met = r.met.length ? `<section class="earned"><h2>${icon("ui-carnet")}${esc(ui.book.fresh)}</h2><ul class="foes compact">${r.met.map((id) => foeTile(C().enemies[id]!)).join("")}</ul></section>` : "";
  return score + met + (earned.length ? `<section class="earned"><h2>${icon("ui-trophee")}${esc(ui.achievements.earned)}</h2><ul class="ach-list compact">${earned.map((a) => achievementItem(a, false)).join("")}</ul></section>` : "");
}

// ── Choix en attente (carte à prendre, à améliorer, à retirer, objet) ─────

export function pendingSheet(run: RunState): string {
  const p = run.pending[0];
  if (!p) return "";
  const content = C();
  if (p.kind === "card_reward") {
    const legend = p.cards.some((c) => content.cards[c.id]?.rarity === "legendary");
    return `<div class="sheet-wrap"><div class="sheet pending"><h2>${legend ? `${icon("ui-legende")}${esc(content.texts.legendary.offer)}` : "Choisis une carte"}</h2><p class="lead small">${legend ? esc(content.texts.legendary.offer_text) : "Elle rejoint ton deck pour le reste de la partie."}</p>` +
      `<div class="offer">${p.cards.map((c, i) => `<div class="offer-item">${cardHtml(content, c, { cls: `mid ${app.pick === i ? "sel" : ""}`, attrs: `role="button" tabindex="0" data-act="pick" data-arg="${i}"` })}</div>`).join("")}</div>` +
      (app.pick !== null && p.cards[app.pick] ? cardNotes(content, p.cards[app.pick]!) : "") +
      `<div class="q-actions">${btn("pending", "Passer", "ghost", "skip")}${btn("pending", "Prendre", "primary", "take", app.pick === null ? "disabled" : "")}</div></div></div>`;
  }
  if (p.kind === "relic_choice") {
    return `<div class="sheet-wrap"><div class="sheet pending"><h2>Choisis un objet</h2>` +
      p.relics.map((r, i) => `<button type="button" class="relic-pick ${app.pick === i ? "sel" : ""}" data-act="pick" data-arg="${i}">${relicRow(r)}</button>`).join("") +
      `<div class="q-actions">${btn("pending", "Prendre", "primary wide", "take", app.pick === null ? "disabled" : "")}</div></div></div>`;
  }
  if (p.kind === "supply") {
    const t = content.texts.supplies;
    return `<div class="sheet-wrap"><div class="sheet pending"><h2>${esc(t.full)}</h2>${supplyRow(p.supply)}<p class="lead small">${esc(fmt(t.full_text, { n: content.rules.supplies.slots }))}</p>` +
      run.supplies.map((r, i) => `<button type="button" class="relic-pick ${app.pick === i ? "sel" : ""}" data-act="pick" data-arg="${i}">${supplyRow(r)}</button>`).join("") +
      `<div class="q-actions">${btn("pending", esc(t.leave), "ghost", "skip")}${btn("pending", esc(t.swap), "primary", "take", app.pick === null ? "disabled" : "")}</div></div></div>`;
  }
  const upgrade = p.kind === "upgrade_card", copy = p.kind === "copy_card";
  const list = upgrade ? upgradableCards(run, content) : copy ? copyableCards(run, content) : removableCards(run);
  const chosen = list.find((c) => c.uid === app.pick);
  return `<div class="sheet-wrap"><div class="sheet pending tall"><h2>${upgrade ? "Quelle carte améliorer ?" : copy ? "Quelle carte copier ?" : "Quelle carte retirer ?"}</h2>` +
    (chosen
      ? `<div class="compare">${cardHtml(content, chosen, { cls: "mid" })}${upgrade ? `${icon("ui-fleche")}${cardHtml(content, { id: chosen.id, upgraded: true }, { cls: "mid" })}` : ""}</div>${cardNotes(content, upgrade ? { id: chosen.id, upgraded: true } : chosen)}`
      : `<p class="lead small">${upgrade ? "Une carte améliorée est plus forte jusqu'à la fin de la partie." : copy ? "Tu auras cette carte en double : elle reviendra plus souvent dans ta main." : "Un deck plus léger fait revenir plus souvent tes meilleures cartes."}</p>`) +
    `<div class="grid">${list.map((c) => cardHtml(content, c, { cls: `mini ${app.pick === c.uid ? "sel" : ""}`, attrs: `role="button" tabindex="0" data-act="pick" data-arg="${c.uid}"` })).join("")}</div>` +
    `<div class="q-actions">${btn("pending", "Passer", "ghost", "skip")}${btn("pending", upgrade ? "Améliorer" : copy ? "Copier" : "Retirer", "primary", "take", chosen ? "" : "disabled")}</div></div></div>`;
}

// ── Fenêtres d'information ────────────────────────────────────────────────

export function modalHtml(run: RunState | null): string {
  const m = app.modal;
  if (!m) return "";
  const content = C();
  const wrap = (title: string, body: string, cls = "") =>
    `<div class="sheet-wrap" data-act="close"><div class="sheet info ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header class="sheet-head"><h2>${esc(title)}</h2><button type="button" class="hud-btn" data-act="close" aria-label="Fermer">${icon("ui-fermer")}</button></header>${body}</div></div>`;
  const cards = (list: { id: string; upgraded: boolean }[]) => {
    if (!list.length) return `<p class="lead small">Aucune carte ici.</p>`;
    const cited = notesFor(content, list.flatMap((c) => { const r = resolveCard(content, c); return [...r.effects, ...r.combo]; }));
    return `<div class="grid">${list.map((c) => cardHtml(content, c, { cls: "mini" })).join("")}</div>${cited ? `<h3 class="cited">${esc(content.ui.glossary.title)}</h3>${cited}` : ""}`;
  };
  const byName = <T extends { id: string }>(l: T[]) => [...l].sort((a, b) => content.cards[a.id]!.name.localeCompare(content.cards[b.id]!.name, "fr"));
  // une page du carnet : se lit aussi hors partie
  if (m.k === "foe") { const def = content.enemies[m.id]; return def ? wrap(def.name, foePage(def), "tall") : ""; }
  if (m.k === "confirm") return `<div class="sheet-wrap"><div class="sheet info"><p class="lead">${esc(m.text)}</p><div class="q-actions">${btn("close", "Annuler", "ghost")}${btn(m.act, esc(m.yes), "primary", m.arg ?? "")}</div></div></div>`;
  if (m.k === "legend") return wrap("Légende", legendList());
  if (m.k === "guide_offer" || m.k === "guide_done") {
    const g = m.k === "guide_offer" ? content.guide.offer : content.guide.done;
    const acts = "yes" in g ? btn("guideno", esc(g.no), "ghost") + btn("guideyes", esc(g.yes), "primary") : btn("guidedone", `${icon("ui-fleche")}${esc(g.ok)}`, "primary wide");
    return `<div class="sheet-wrap"><div class="sheet info guide-sheet" role="dialog" aria-modal="true" aria-label="${esc(g.title)}"><span class="sprite">${art(chosenDeck().hero)}</span><h2>${esc(g.title)}</h2><p class="lead">${esc(g.text)}</p><div class="q-actions">${acts}</div></div></div>`;
  }
  if (!run) return "";
  const combat = run.screen.kind === "combat" ? run.screen.combat : null;
  switch (m.k) {
    case "act": {
      const act = actOf(run);
      return `<div class="sheet-wrap act-intro" data-act="close"><div class="act-card"><small>Chapitre ${run.act}</small><h1 class="logo small">${esc(act.name)}</h1><p>${esc(act.subtitle)}</p>${btn("close", "Tourner la page", "primary")}</div></div>`;
    }
    case "menu":
      if (app.training) return wrap("Pause", `<div class="choices-list">${btn("close", "Reprendre", "primary big")}${soundRow()}${effectsRow()}${btn("guideskip", esc(content.guide.skip), "big ghost")}</div>`);
      return wrap("Pause", `<p class="lead small">Niveau ${esc(run.level)} · chapitre ${run.act} · code de partie <b>${esc(run.seed)}</b>${run.reread ? ` · ${esc(rereadName(run.reread).toLowerCase())}` : ""}</p><div class="choices-list">` +
        btn("close", "Reprendre", "primary big") + soundRow() + effectsRow() + btn("nav", esc(C().ui.menu.help), "big", "help") + btn("nav", esc(C().ui.menu.settings), "big", "settings") +
        btn("nav", "Retour à l'accueil (partie gardée)", "big", "title") + btn("askabandon", "Abandonner la partie", "big ghost") + `</div>` +
        (run.gentle ? `<h3 class="cited">${esc(C().rereads.gentle.name)}</h3><p class="lead small">${esc(C().rereads.gentle.text)}</p>` : "") +
        (run.reread ? `<h3 class="cited">${esc(C().rereads.texts.rules)}</h3>${rereadRules(run.reread)}` : "") +
        (run.daily ? `<div class="mods compact">${run.daily.modifiers.map(modifierCard).join("")}</div>` : "") +
        (C().ui.home ? `<p class="page-foot">${homeLink("site-link", C().ui.home!.menu)}</p>` : ""));
    case "map": return wrap(`Chapitre ${run.act} · ${actOf(run).name}`, mapCanvas(run, { horizontal: isWide(), readonly: true }) + legendList(), "tall map-modal");
    case "deck": return wrap(`${deckOfRun(run, content).name} (${run.deck.length} cartes)`, `<p class="lead small">${esc(deckOfRun(run, content).description)}</p>` + cards(byName(run.deck)), "tall");
    case "supply": {
      const id = run.supplies[m.i];
      const s = id ? content.supplies[id] : undefined;
      if (!s) return "";
      const t = content.texts.supplies;
      return wrap(s.name, `<div class="enemy-card"><span class="sprite item-art">${icon(s.art)}</span><p class="lead">${esc(s.description)}</p></div>${notesFor(content, s.effects, new Set([s.id]))}<p class="lead small">${esc(combat ? t.lead : t.later)}</p>` +
        `<div class="q-actions">${btn("dropsupply", esc(t.drop), "ghost", String(m.i))}${combat ? btn("usesupply", `${icon("ui-ok")}${esc(t.use)}`, "primary", String(m.i)) : ""}</div>`);
    }
    case "relics": return wrap("Tes objets", (run.relics.map((r) => relicRow(r)).join("") || `<p class="lead small">Aucun objet pour l'instant.</p>`) + `<h3 class="cited">${esc(content.texts.supplies.title)}</h3>` + pocketRows(run), "tall");
    case "pile": {
      if (!combat) return "";
      const title = m.which === "draw" ? "Pioche (dans le désordre)" : m.which === "discard" ? "Défausse" : "Cartes sorties du combat";
      return wrap(title, cards(byName(combat[m.which])), "tall");
    }
    case "hero": {
      if (!combat) return "";
      const sts = statusLines(combat.player);
      const b = nextBonus(combat);
      return wrap("Toi", `<ul class="legend">${sts || "<li><span>Aucun état en cours.</span></li>"}<li>${icon("ui-serie")}<span><b>Série : ${combat.streak}</b>. Prochaine bonne réponse : ${esc(b.label)}, effet ×${num(b.multiplier)}.</span></li>` +
        `<li>${icon("ui-bouclier")}<span><b>Blocage</b> : absorbe les dégâts, puis disparaît au début de ton tour.</span></li></ul>`);
    }
    case "enemy": {
      const e = combat?.enemies.find((x) => x.uid === m.uid);
      if (!combat || !e) return "";
      const def = content.enemies[e.id]!;
      const it = intentOf(combat, content, e);
      const affs = affinityLines(e.id);
      const sts = statusLines(e, frozenStatuses(combat, content));
      return wrap(def.name, `<div class="enemy-card"><span class="sprite">${art(def.art)}</span><p class="flavor">${esc(def.lore)}</p></div>` +
        `<h3>${esc(content.texts.intents[it.kinds[0] ?? "attack"])} : ${esc(it.name)}</h3><ul class="legend moves">${moveLines(content, combat, e).map((l) => `<li><span>${l}</span></li>`).join("")}</ul>${moveNotes(e)}` +
        `<ul class="legend">${affs}${sts}</ul>`, "tall");
    }
  }
}

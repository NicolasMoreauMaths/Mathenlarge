// Chef d'orchestre de l'interface : affiche l'écran courant, traite les
// gestes du joueur, appelle le moteur, anime ce qu'il raconte (journal).

import { countedOutcome, drainLog, foresee, freeHint, intentOf, livingEnemies, needsQuiz, quizModifiers, canPlay, resolveCard } from "../engine/combat.ts";
import type { CombatEvent, CombatState, Ref } from "../engine/combat.ts";
import { asks } from "../schemas/events.ts";
import { exerciseById } from "../engine/models.ts";
import { resolveQuiz } from "../engine/quiz.ts";
import { randomSeed } from "../engine/rng.ts";
import {
  campfireRest, campfireRevise, combatEndTurn, combatPlay, combatUseSupply, deckOfRun, drawLock, dropSupply, enterNode, eventChoose, newRun, proceed, recordAnswer,
  removableCards, resolvePending, shopBuyCard, shopBuyRelic, shopBuySupply, shopRemoveCard, upgradableCards,
} from "../engine/run.ts";
import { dailySeed } from "../engine/daily.ts";
import { guidedRun } from "../engine/guide.ts";
import type { Cue, Scene } from "../schemas/audio.ts";
import type { Level } from "../schemas/common.ts";
import { SETTING_KINDS } from "../schemas/interface.ts";
import type { SettingId } from "../schemas/interface.ts";
import type { Achievement } from "../schemas/progress.ts";
import { app, drawQuestion, loadContent, persist } from "./app.ts";
import type { Modal, View } from "./app.ts";
import { cue, initAudio, scene } from "./audio.ts";
import { creditPast, creditSite } from "./site.ts";
import { beatFoes, meetFoes, checkAchievements, commitFinishedRun, earnStamp, resetRecap, today } from "./meta.ts";
import { poseFresh, stampToast, turnMonth } from "./stamps.ts";
import { applyPrefs, on, setPref, settingDef } from "./prefs.ts";
import { cardHtml, cardNotes, fmt } from "./describe.ts";
import { $, $$, esc, icon, isWide, num, onWideChange, reducedMotion, wait } from "./dom.ts";
import { banksScreen, onBanksAction } from "./editor.ts";
import { mountFigures, openQuiz, quizOpen } from "./quizview.ts";
import type { Outcome } from "./quizview.ts";
import {
  achievementsScreen, bookScreen, campfireScreen, chosenDeck, chosenGentle, chosenReread, combatScreen, dailyScreen, endScreen, eventScreen, helpScreen, mapScreen, modalHtml, newScreen, pendingSheet, rewardScreen, stampsPage,
  settingsScreen, shopScreen, titleScreen,
} from "./screens.ts";
import { store } from "./store.ts";
import { fitCards } from "./fit.ts";
import { guideOn, guideSees, startGuide, stopGuide } from "./guide.ts";
import type { TipScreen } from "../schemas/guide.ts";
import { effets, initEffets } from "./effets.ts";
import { essai } from "virtual:essai";

const root = $("#app")!;
const overlay = document.createElement("div");
overlay.id = "modal";
$("#overlay")!.append(overlay);
let lastHand = new Set<number>();
let lastScreen = "";
let lastOverlay = "";

/** Bruitage d'arrivée sur un écran de partie (le son lui-même est choisi dans audio.json). */
const SCREEN_CUES: Record<string, Cue> = {
  map: "screen.map", combat: "screen.combat", reward: "screen.room", event: "screen.room", shop: "screen.room", campfire: "screen.room",
  victory: "run.victory", defeat: "run.defeat",
};
/** Bruitage d'un geste ; les autres gestes font le clic ordinaire. */
const ACT_CUES: Record<string, Cue | null> = {
  card: "card.select", endturn: "turn.end", close: "ui.close", closepreview: "ui.close", back: "ui.back", modal: "ui.open", shopcard: "ui.open",
  toggle: "ui.toggle", sound: "ui.toggle", level: "ui.toggle", pickdeck: "card.select", reread: "ui.toggle", gentle: "ui.toggle", pick: "card.select", buycard: "shop.buy", buyrelic: "shop.buy", buysupply: "shop.buy", shopremove: "ui.open",
  rest: "rest", revise: "ui.open", stampmonth: "screen.room", play: null, enemy: null, start: null, startdaily: null, pending: null,
};

/** L'ambiance du moment, pour la musique de fond. */
function currentScene(): [Scene, number | undefined] {
  const run = app.run;
  // une page (aide, paramètres) ouverte depuis la partie garde l'ambiance de la partie
  const inGame = app.view === "game" || (app.from === "game" && app.view !== "title");
  if (!inGame || !run) return ["title", undefined];
  const s = run.screen;
  if (s.kind === "map") return ["map", run.act];
  if (s.kind === "combat") return [s.combat.tier === "normal" ? "combat" : s.combat.tier, run.act];
  if (s.kind === "victory" || s.kind === "defeat") return ["end", run.act];
  return ["room", run.act];
}

// ── Affichage ─────────────────────────────────────────────────────────────

export function render(): void {
  const run = app.run;
  let html: string;
  let key: string = app.view;
  if (app.view === "title") html = titleScreen();
  else if (app.view === "new") html = newScreen();
  else if (app.view === "help") html = helpScreen();
  else if (app.view === "banks") html = banksScreen();
  else if (app.view === "daily") html = dailyScreen();
  else if (app.view === "stamps") html = stampsPage();
  else if (app.view === "achievements") html = achievementsScreen();
  else if (app.view === "book") html = bookScreen();
  else if (app.view === "settings") html = settingsScreen();
  else if (!run) { app.view = "title"; html = titleScreen(); }
  else {
    const s = run.screen;
    key = `game:${s.kind}:${run.act}`;
    switch (s.kind) {
      case "map": html = mapScreen(run); break;
      case "combat": html = combatScreen(run, s.combat); break;
      case "reward": html = rewardScreen(run); break;
      case "event": html = eventScreen(run); break;
      case "shop": html = shopScreen(run); break;
      case "campfire": html = campfireScreen(run); break;
      default: html = endScreen(run);
    }
  }
  const scroll = key === lastScreen ? ($("#map-scroll")?.scrollTop ?? $(".room-body, .page, .title")?.scrollTop ?? 0) : null;
  document.documentElement.classList.toggle("wide", isWide());
  root.innerHTML = html;
  root.dataset.screen = key;
  mountFigures(root, (id) => exerciseById(app.content, id));
  // nouvelles cartes en main : petite animation de pioche
  const hand = new Set<number>();
  let drawn = false;
  for (const el of $$(".hand .card")) {
    const uid = Number(el.dataset.uid);
    hand.add(uid);
    if (!lastHand.has(uid)) { el.classList.add("drawn"); drawn = true; }
  }
  lastHand = hand;
  fitCards(root);
  effets()?.monter();
  if (key !== lastScreen && app.view === "game" && run) { const c = SCREEN_CUES[run.screen.kind], s = run.screen; if (s.kind === "combat" && s.combat.tier === "boss") { if (!effets()?.enMarche) cue("boss.enter", s.combat.enemies[0]?.id); } else if (c) cue(c); }
  else if (drawn) cue("card.draw");
  scene(...currentScene());
  if (scroll !== null) { const sc = $("#map-scroll") ?? $(".room-body, .page, .title"); if (sc) sc.scrollTop = scroll; }
  else if (run?.screen.kind === "map" && app.view === "game") scrollMap();
  else window.scrollTo(0, 0);
  lastScreen = key;
  renderOverlay();
  if (app.view === "game" && run && !app.training) announce(checkAchievements());
  poseFresh();
  showTip();
}

function renderOverlay(): void {
  const run = app.run;
  const inGame = app.view === "game" && !!run;
  const pending = inGame && run.pending.length && !app.busy ? run.pending[0]! : null;
  const key = app.modal ? `modal:${app.modal.k}` : pending ? `pending:${pending.kind}:${run!.pending.length}` : "";
  // même fenêtre qu'avant (on a seulement choisi une carte, par exemple) : pas de nouvelle animation d'ouverture, et on garde le défilement
  const same = key !== "" && key === lastOverlay;
  const scroll = same ? $(".sheet", overlay)?.scrollTop ?? 0 : 0;
  overlay.innerHTML = app.modal ? modalHtml(inGame ? run : null) : pending ? pendingSheet(run!) : "";
  fitCards(overlay);
  if (same) { $(".sheet-wrap", overlay)?.classList.add("still"); const sh = $(".sheet", overlay); if (sh) sh.scrollTop = scroll; }
  else if (app.modal?.k === "act") cue("act.intro");
  else if (!app.modal && pending?.kind === "card_reward" && pending.cards.some((c) => app.content.cards[c.id]?.rarity === "legendary")) cue("achievement");
  lastOverlay = key;
  void effets()?.moment("fenetre");
}

function scrollMap(): void {
  const sc = $("#map-scroll");
  if (!sc) return;
  const target = $(".node.here", sc) ?? $(".node.open", sc);
  sc.scrollTop = target ? target.offsetTop - sc.clientHeight * 0.62 : sc.scrollHeight;
}

// ── Petits effets visuels ─────────────────────────────────────────────────

const fx = $("#fx")!;
const speed = (): number => (reducedMotion() ? 0.35 : 1);

function refEl(ref: Ref | null): HTMLElement | null {
  if (ref === null) return null;
  return $(`[data-ref="${ref === "player" ? "player" : `e${ref}`}"]`);
}

function float(target: HTMLElement | null, text: string, cls: string): void {
  const r = (target ?? root).getBoundingClientRect();
  const el = document.createElement("div");
  el.className = `float ${cls}`;
  el.innerHTML = text;
  el.style.left = `${r.left + r.width / 2 + (Math.random() - 0.5) * r.width * 0.3}px`;
  el.style.top = `${r.top + r.height * 0.35}px`;
  fx.append(el);
  setTimeout(() => el.remove(), 1100);
}

/** Annonce les succès qui viennent de tomber (petite étiquette en haut de l'écran). */
function announce(list: Achievement[]): void {
  const t = app.content.ui.achievements;
  const gains = list.map((a) => ({ a, xp: creditSite([a]) }));
  void (async () => {
    if (gains.length) await wait(60);
    for (const { a, xp } of gains) {
      await effets()?.libre(); // après une grande scène (l'entrée d'un boss, la victoire), jamais par-dessus
      const el = document.createElement("div");
      el.className = `toast rank-${a.rank}`;
      el.setAttribute("role", "status");
      el.innerHTML = `<span class="medal">${icon(a.icon)}</span><span><small>${esc(t.unlocked)}</small><b>${esc(a.name)}</b></span>${xp ? `<span class="xp">${esc(fmt(t.site_gain, { n: xp }))}</span>` : ""}`;
      $("#toasts")!.append(el);
      cue("achievement");
      setTimeout(() => el.remove(), 4200);
      await wait(900);
    }
  })();
}

function banner(text: string, cls = ""): void {
  const el = document.createElement("div");
  el.className = `banner ${cls}`;
  el.innerHTML = text;
  fx.append(el);
  setTimeout(() => el.remove(), 1300);
}

function pulse(el: HTMLElement | null, cls: string, ms = 380): void {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

type Shown = Map<string, { hp: number; maxHp: number; block: number }>;
function snapshot(c: CombatState): Shown {
  const m: Shown = new Map();
  m.set("player", { hp: c.player.hp, maxHp: c.player.maxHp, block: c.player.block });
  for (const e of c.enemies) m.set(String(e.uid), { hp: e.hp, maxHp: e.maxHp, block: e.block });
  return m;
}
function paint(ref: Ref, shown: Shown): void {
  const el = refEl(ref);
  const s = shown.get(String(ref));
  if (!el || !s) return;
  const fill = $(".bar i", el), txt = $("[data-hp]", el), blk = $("[data-blk]", el);
  if (fill) fill.style.width = `${Math.max(0, (s.hp / s.maxHp) * 100)}%`;
  if (txt) txt.textContent = `${Math.max(0, s.hp)}/${s.maxHp}`;
  if (blk) { blk.hidden = s.block <= 0; const b = $("b", blk); if (b) b.textContent = String(s.block); }
  $(".bar", el)?.classList.toggle("shielded", s.block > 0);
  if (ref === "player") { const h = $("[data-hud=hp] b"); if (h) h.textContent = String(Math.max(0, s.hp)); }
}

/** Rejoue le journal du moteur sur l'écran encore affiché (avant le nouveau rendu). */
async function animate(events: CombatEvent[], shown: Shown, combat: CombatState): Promise<void> {
  const content = app.content;
  const k = speed();
  const back = events.some((e) => e.t === "take_back");
  const foe = (uid: Ref | null): string | undefined => combat.enemies.find((e) => e.uid === uid)?.id;
  let foesTurn = false;
  for (const ev of events) {
    await effets()?.avant(ev, refEl(ev.t === "damage" || ev.t === "block" || ev.t === "heal" || ev.t === "status" ? ev.target : ev.t === "death" || ev.t === "enemy_move" ? ev.uid : "player"), content);
    switch (ev.t) {
      case "card":
        if (content.cards[ev.id]?.rarity === "legendary" && !effets()?.enMarche) cue("legend.play");
        if (ev.outcome !== "none" && ev.label && !back) {
          banner(`<b>${esc(ev.label)}</b><span>effet ×${num(ev.multiplier)}</span>`, ev.outcome === "wrong" ? "bad" : ev.multiplier > 1 ? "good" : "");
          const st = $("[data-streak] b");
          if (st) st.textContent = String(ev.streak);
          pulse($("[data-streak]"), "bump");
          await wait(420 * k);
        }
        break;
      case "enemy_move": {
        const el = refEl(ev.uid);
        const def = content.enemies[foe(ev.uid) ?? ""], name = def?.moves[ev.move]?.name;
        foesTurn = true;
        pulse(el, "acting", 520);
        if (def?.signature !== ev.move) cue("enemy.move", def?.id); else if (!effets()?.enMarche) cue("boss.special", def?.id);
        if (name && !(def?.signature === ev.move && effets()?.enMarche)) float(el, esc(name), "say");
        await wait(430 * k);
        break;
      }
      case "damage": {
        const s = shown.get(String(ev.target));
        if (s) { s.hp -= ev.amount; s.block = Math.max(0, s.block - ev.blocked); paint(ev.target, shown); }
        const el = refEl(ev.target);
        if (ev.amount > 0) { float(el, `−${ev.amount}`, ev.target === "player" ? "dmg me" : "dmg"); pulse(el, "hit"); if (ev.target === "player") pulse(root, "shake", 300); cue(ev.target === "player" ? "hit.player" : ev.source === null ? "ink.drip" : foesTurn ? "hit.reflect" : "hit.enemy"); }
        else { float(el, "Bloqué", "blocked"); cue("hit.blocked"); }
        if (ev.affinity) float(el, esc(content.texts.affinities[ev.affinity].label), ev.affinity === "weak" ? "aff good" : "aff bad");
        await wait(250 * k);
        break;
      }
      case "block": {
        const s = shown.get(String(ev.target));
        if (s) { s.block += ev.amount; paint(ev.target, shown); }
        float(refEl(ev.target), `${icon("ui-bouclier")}+${ev.amount}`, "blk");
        cue("block.gain");
        await wait(140 * k);
        break;
      }
      case "heal": {
        const s = shown.get(String(ev.target));
        if (s) { s.hp = Math.min(s.maxHp, s.hp + ev.amount); paint(ev.target, shown); }
        float(refEl(ev.target), `+${ev.amount}`, "heal");
        cue("heal");
        await wait(140 * k);
        break;
      }
      case "status": {
        const def = content.statuses[ev.status];
        if (def) { float(refEl(ev.target), `${icon(def.icon)}${esc(def.name)}${ev.stacks > 0 ? ` +${ev.stacks}` : ` ${ev.stacks}`}`, `stat st-${def.kind}`); cue(def.kind === "debuff" ? "status.debuff" : "status.buff"); }
        await wait(160 * k);
        break;
      }
      case "death": {
        refEl(ev.uid)?.classList.add("dying");
        if (content.enemies[foe(ev.uid) ?? ""]?.tier !== "boss") cue("enemy.death", foe(ev.uid)); else if (!effets()?.enMarche) cue("boss.fall", foe(ev.uid));
        await wait(380 * k);
        break;
      }
      case "energy": { float($("[data-energy]"), `+${ev.amount}`, "heal"); break; }
      case "gold": { float($(".hud-stat.gold"), `+${ev.amount}`, "gold"); cue("gold"); break; }
      case "supply": { const s = content.supplies[ev.id]; if (s && !effets()?.enMarche) { banner(`${icon(s.art)}<b>${esc(s.name)}</b>`, "good supply"); cue("supply.use", ev.id); await wait(420 * k); } break; }
      case "replay": case "take_back": {
        const c = content.cards[ev.id];
        if (c) banner(`${icon(c.art)}<b>${esc(c.name)}</b><span>${ev.t === "replay" ? "une deuxième fois !" : "revient en main"}</span>`, "good supply legend");
        cue(ev.t === "replay" ? "quiz.combo" : "card.draw");
        await wait(520 * k);
        break;
      }
      case "relic": { pulse($(`[data-relic="${ev.id}"]`), "bump", 600); if (!effets()?.enMarche) cue("relic.trigger", ev.id); break; }
      case "add_card": { const c = content.cards[ev.id]; float($(".controls"), `${icon(c?.art ?? "")}${esc(c?.name ?? "")}`, `stat st-${c?.type === "status" ? "debuff" : "buff"}`); cue("card.add", ev.id); await wait(200 * k); break; }
      case "exhaust": { const c = $(`.hand [data-uid="${ev.uid}"]`); if (!effets()?.enMarche) c?.classList.add("erased"); cue("card.erase"); float($(".controls"), `${icon("ui-exil")}${esc(content.cards[ev.id]?.name ?? "")}`, "stat st-debuff"); await wait(220 * k); break; }
      case "spend": {
        const def = content.statuses[ev.what];
        cue(ev.what === "energy" ? "ink.pour" : "points.join");
        if (ev.what === "energy") { const e = $("[data-energy]"); float(e, `−${ev.amount}`, "stat"); } else if (def) float(refEl("player"), `${icon(def.icon)}${esc(def.name)} −${ev.amount}`, "stat st-buff");
        await wait(120 * k);
        break;
      }
      case "turn": if (ev.turn > 1) { banner(`<b>À toi !</b><span>Tour ${ev.turn}</span>`, "turn"); cue("turn.start"); await wait(380 * k); } break;
      case "end": if (ev.result === "won" || !effets()?.enMarche) await wait(350 * k); break;
      default: break;
    }
  }
}

/** Le combat s'ouvre : les objets qui agissent au départ le montrent, après l'entrée d'un boss. */
async function openFight(combat: CombatState, events: CombatEvent[]): Promise<void> {
  const seen = events.filter((e) => e.t !== "draw" && e.t !== "turn" && e.t !== "shuffle");
  if (!seen.some((e) => e.t === "relic")) return;
  app.busy = true;
  await effets()?.libre();
  // la page montre déjà le résultat : on revient au départ, puis on rejoue
  const shown = snapshot(combat);
  for (const e of seen) if (e.t === "block") { const s = shown.get(String(e.target)); if (s) { s.block -= e.amount; paint(e.target, shown); } }
  await animate(seen, shown, combat);
  app.busy = false;
  showTip();
}

// ── Actions de combat ─────────────────────────────────────────────────────

function combatNow(): CombatState | null {
  return app.run?.screen.kind === "combat" ? app.run.screen.combat : null;
}

async function resolveMove(combat: CombatState, action: () => void, cardUid?: number): Promise<void> {
  const run = app.run!;
  app.busy = true;
  app.sel = null;
  const shown = snapshot(combat);
  $(".focus")?.remove();
  app.aim = null;
  root.querySelector(".combat")?.classList.remove("aiming");
  if (cardUid !== undefined) { $(`.hand [data-uid="${cardUid}"]`)?.classList.add("played"); cue("card.play"); }
  const actBefore = run.act;
  action();
  const events = drainLog(combat);
  beatFoes(events.flatMap((e) => (e.t === "death" ? combat.enemies.find((x) => x.uid === e.uid)?.id ?? [] : [])));
  persist();
  await animate(events, shown, combat);
  app.busy = false;
  afterStep(actBefore);
}

function afterStep(actBefore: number): void {
  const run = app.run!;
  if (app.training) { afterTrainingStep(); return; }
  if (run.act !== actBefore) app.modal = { k: "act" };
  if (run.screen.kind === "victory" || run.screen.kind === "defeat") finishRun();
  app.pick = null;
  render();
}

/** Après chaque réponse d'une partie du jour : le tampon est-il gagné ? */
function stampCheck(): void {
  const kind = earnStamp();
  if (kind) stampToast(kind);
}

function finishRun(): void {
  const run = app.run!;
  app.profile.runs++;
  if (run.screen.kind === "victory") app.profile.wins++;
  persist();
  const earned = commitFinishedRun();
  if (app.recap.record) cue("daily.record");
  announce(earned);
}

/** Objet à usage unique : tout de suite, ou après avoir choisi l'ennemi. */
function useSupply(i: number, targetUid?: number): void {
  const run = app.run, combat = combatNow();
  const def = app.content.supplies[run?.supplies[i] ?? ""];
  if (!run || !combat || !def || app.busy) return;
  app.modal = null;
  app.sel = null;
  if (def.target === "enemy" && targetUid === undefined && livingEnemies(combat).length > 1) { app.aim = i; render(); return; }
  app.aim = null;
  renderOverlay();
  void resolveMove(combat, () => combatUseSupply(run, app.content, i, targetUid));
}

function playSelected(targetUid?: number): void {
  const run = app.run, combat = combatNow();
  if (!run || !combat || app.sel === null || app.busy) return;
  const inst = combat.hand.find((c) => c.uid === app.sel);
  if (!inst || !canPlay(combat, app.content, inst.uid, targetUid).ok) return;
  const card = resolveCard(app.content, inst);
  const alive = livingEnemies(combat);
  if (card.def.target === "enemy" && targetUid === undefined) {
    if (alive.length !== 1) return;
    targetUid = alive[0]!.uid;
  }
  const uid = inst.uid;
  const go = (outcome: Outcome | "none") => void resolveMove(combat, () => combatPlay(run, app.content, uid, card.def.target === "enemy" ? targetUid : undefined, outcome), uid);
  if (!needsQuiz(app.content, card.def)) { go("none"); return; }
  if (__ESSAI__) { const r = essai?.reponse(); if (r) { effets()?.question(essai!.exercice(card.def.tags)); go(r); return; } }
  const ex = drawQuestion(card.def.tags);
  if (!ex) { go("hinted"); return; }
  app.busy = true;
  persist();
  guideSees("question");
  const mods = quizModifiers(app.content, combat.relics);
  openQuiz(app.content, ex, {
    title: card.name, icon: card.def.art,
    freeHint: !!freeHint(combat, app.content),
    preview: (o) => {
      const counted = countedOutcome(combat, app.content, o);
      const r = resolveQuiz(app.content.rules, combat.streak, counted, mods), f = foresee(combat, app.content, counted), def = f && app.content.statuses[f.status];
      return { label: r.label, multiplier: r.multiplier, ...(def ? { twist: { text: fmt(app.content.texts.legendary[f.type], { name: def.name }), icon: def.icon, back: f.type === "take_back" } } : {}) };
    },
  }, (outcome) => {
    recordAnswer(run, ex, outcome);
    stampCheck();
    effets()?.question(ex);
    go(outcome);
  });
}

// ── Premier combat guidé, bulles de première fois ─────────────────────────

/** Lance le combat d'entraînement ; `after` : ce qui vient ensuite (la partie choisie, ou l'écran d'où l'on vient). */
function startTraining(after: "start" | "daily" | "back"): void {
  const { guide, rules } = app.content;
  app.training = { after, from: app.view === "help" && app.from === "game" ? "game" : "title" };
  app.modal = null;
  app.sel = null;
  app.run = guidedRun(app.content, { seed: randomSeed(), level: (app.newLevel ?? app.profile.level ?? rules.levels[0]!.id) as Level, quiz: app.profile.quiz, deck: chosenDeck().id });
  drainLog(combatNow()!);
  app.view = "game";
  cue("run.start");
  render();
  startGuide({
    steps: guide.fight.steps, hero: chosenDeck().hero, next: guide.next, skip: { label: guide.skip, act: endTraining }, done: () => {},
    vars: () => { const c = combatNow(), e = c && livingEnemies(c)[0]; return { n: (e && intentOf(c, app.content, e).damage) ?? "" }; },
    paused: (at) => !!app.modal || !!$(".banner") || (at === "quiz" || at === "hint" ? !$(".sheet.quiz:not(.done)") : app.busy),
  });
}
function afterTrainingStep(): void {
  const combat = combatNow();
  if (__ESSAI__ && !combat && essai) { essai.fini(); return; }
  if (!combat) { stopGuide(); app.run!.pending = []; app.modal = { k: "guide_done" }; renderOverlay(); return; }
  render();
  guideSees("played");
  if (combat.turn > 1) guideSees("turn");
  if (!combat.hand.some((c) => canPlay(combat, app.content, c.uid).ok)) guideSees("dry");
}
/** Fin de l'entraînement (gagné ou passé) : la vraie partie commence, ou l'on retrouve ce que l'on faisait. */
function endTraining(): void {
  const t = app.training;
  if (!t) return;
  stopGuide();
  app.training = null;
  app.modal = null;
  app.sel = null;
  app.busy = false;
  app.profile.guided = true;
  store.saveProfile(app.profile);
  if (t.after !== "back") { launchRun(t.after === "daily"); return; }
  app.run = store.loadRun();
  app.view = app.run && t.from === "game" ? "game" : "title";
  app.from = "title";
  render();
}

/** Une bulle, la première fois qu'on arrive sur un écran. */
function showTip(): void {
  const run = app.run;
  if (guideOn() || app.training || app.busy || app.modal || app.view !== "game" || !run) return;
  const kind = run.pending.length ? (run.pending[0]!.kind === "card_reward" ? "reward" : null) : run.screen.kind === "combat" && run.supplies.length ? "items" : run.screen.kind;
  const tip = kind && kind in app.content.guide.tips ? app.content.guide.tips[kind as TipScreen] : undefined;
  if (!kind || !tip || app.profile.tips.includes(kind)) return;
  startGuide({
    steps: [tip], hero: deckOfRun(run, app.content).hero, next: app.content.guide.next, paused: () => app.busy || quizOpen() || !!app.modal || !!$(".banner"),
    done: () => { app.profile.tips.push(kind); store.saveProfile(app.profile); },
  });
}

// ── Gestes ────────────────────────────────────────────────────────────────

function openModal(arg: string): void {
  const [k, which] = arg.split(":");
  app.modal = k === "foe" ? { k: "foe", id: which ?? "" } : k === "supply" ? { k: "supply", i: Number(which) } : k === "pile" ? { k: "pile", which: which as "draw" | "discard" | "exhaust" } : ({ k } as Modal);
  renderOverlay();
}

/** `daily` : la partie du jour (même code pour tous, modificateurs tirés dans daily.json). */
function startRun(daily = false): void {
  if (!(app.newLevel ?? app.profile.level)) return;
  app.newSeed = ($<HTMLInputElement>("#seed")?.value ?? "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (app.profile.guided) { launchRun(daily); return; }
  app.modal = { k: "guide_offer", daily };
  renderOverlay();
}
function launchRun(daily: boolean): void {
  const level = (app.newLevel ?? app.profile.level) as Level;
  const date = today();
  app.profile.level = level;
  const deck = chosenDeck().id;
  if (!daily) { app.profile.deck = deck; app.profile.gentle = chosenGentle(); }
  resetRecap();
  app.run = daily
    ? newRun(app.content, { seed: dailySeed(app.content.daily, date), level, quiz: app.profile.quiz, daily: date })
    : newRun(app.content, { seed: app.newSeed || randomSeed(), level, quiz: app.profile.quiz, deck, reread: chosenReread(deck), gentle: chosenGentle() });
  cue("run.start");
  app.view = "game";
  app.modal = { k: "act" };
  app.sel = null;
  persist();
  render();
}

function onAction(act: string, arg: string, el: HTMLElement): void {
  const run = app.run;
  const content = app.content;
  if (app.view === "banks" && onBanksAction(act, arg, el, render)) return;
  switch (act) {
    case "nav":
      app.modal = null;
      app.notice = "";
      // depuis une partie (menu Pause), « retour » ramène à la partie
      // le carnet de tampons ouvert depuis le défi du jour ou le bilan : « retour » y ramène
      app.from = arg === "stamps" && app.view === "daily" ? "daily" : app.view === "game" && arg !== "title" && arg !== "new" && arg !== "daily" ? "game" : "title";
      app.view = arg as View;
      // un carnet repris d'une ancienne sauvegarde peut déjà avoir atteint des paliers : ils se posent à l'ouverture
      if (arg === "stamps") { app.stampMonth = null; if (!app.training) announce(checkAchievements()); }
      if (arg === "new" || arg === "daily") { app.newLevel = app.profile.level; app.newDeck = app.profile.deck; app.newReread = null; app.newGentle = null; }
      render();
      return;
    case "back":
      app.notice = "";
      app.view = app.from === "daily" ? "daily" : app.from === "game" && run && (app.view === "stamps" || (run.screen.kind !== "victory" && run.screen.kind !== "defeat")) ? "game" : "title";
      app.from = "title";
      render();
      return;
    case "stampmonth": turnMonth(Number(arg)); render(); return;
    case "level": app.newLevel = arg; render(); return;
    case "pickdeck": app.newDeck = arg; app.newReread = null; render(); return;
    case "reread": app.newReread = Number(arg); app.newGentle = false; render(); return;
    case "gentle": app.newGentle = !chosenGentle(); app.newReread = null; render(); return;
    case "start": startRun(); return;
    case "startdaily": startRun(true); return;
    case "training": startTraining("back"); return;
    case "guideyes": if (app.modal?.k === "guide_offer") startTraining(app.modal.daily ? "daily" : "start"); return;
    case "guideno": {
      const daily = app.modal?.k === "guide_offer" && app.modal.daily;
      app.profile.guided = true;
      app.profile.tips = [...new Set([...app.profile.tips, ...Object.keys(content.guide.tips)])];
      launchRun(daily);
      return;
    }
    case "guidedone": case "guideskip": endTraining(); return;
    case "sound": setPref("sound", !on("sound")); cue("ui.toggle"); render(); return;
    case "choose": { const [id, v] = arg.split(":"), d = settingDef(id as SettingId); if (d?.type === "choice" && d.options.some((o) => o.id === v)) { setPref(d.id, v!); cue("ui.toggle"); render(); } return; }
    case "toggle":
      if (arg in SETTING_KINDS && settingDef(arg as SettingId)?.type === "toggle") { setPref(arg as SettingId, !on(arg as SettingId)); cue("ui.toggle"); render(); }
      return;
    case "askaction": {
      const def = settingDef(arg as SettingId);
      if (def?.type === "action") { app.modal = { k: "confirm", text: def.confirm, yes: def.yes, act: "doaction", arg }; renderOverlay(); }
      return;
    }
    case "doaction": {
      const def = settingDef(arg as SettingId);
      if (def?.type !== "action") return;
      if (def.id === "reset_progress") {
        store.resetProgress();
        app.profile = store.profile();
        app.progress = store.progress();
        app.run = null;
        resetRecap();
      }
      app.modal = null;
      app.notice = def.done;
      render();
      return;
    }
    case "resume":
      app.run = app.run && app.run.screen.kind !== "victory" && app.run.screen.kind !== "defeat" ? app.run : store.loadRun();
      if (app.run) { app.view = "game"; app.sel = null; render(); }
      return;
    case "close":
      // un clic dans la fenêtre ne la ferme pas : seulement le fond ou un bouton « fermer »
      if (el.classList.contains("sheet-wrap") && lastClickTarget !== el && !el.classList.contains("act-intro")) return;
      if (app.modal?.k === "act") void effets()?.moment("tourner", $(".act-intro", overlay));
      app.modal = null; renderOverlay(); showTip(); return;
    case "modal": if (!app.busy) openModal(arg); return;
    case "askabandon": app.modal = { k: "confirm", text: "Abandonner cette partie ? Tu verras ton bilan.", yes: "Abandonner", act: "abandon" }; renderOverlay(); return;
    case "abandon":
      if (run) { run.screen = { kind: "defeat" }; run.pending = []; app.modal = null; finishRun(); render(); }
      return;
  }
  if (!run || app.view !== "game" || app.busy) return;
  const actBefore = run.act;
  switch (act) {
    case "node": {
      const from = run.position;
      app.busy = true;
      cue("map.path");
      void (async () => {
        await effets()?.moment("chemin", from, arg);
        app.busy = false;
        enterNode(run, content, arg); meetFoes(); app.sel = null;
        const combat = combatNow(), events = combat ? drainLog(combat) : [];
        persist(); render();
        if (combat) await openFight(combat, events);
      })();
      return;
    }
    case "card": {
      const uid = Number(arg);
      app.sel = app.sel === uid ? null : uid;
      app.aim = null;
      render();
      if (app.sel !== null) guideSees("selected");
      return;
    }
    case "play": playSelected(); return;
    case "enemy": {
      const combat = combatNow();
      if (!combat) return;
      if (app.aim !== null) { useSupply(app.aim, Number(arg)); return; }
      const inst = combat.hand.find((c) => c.uid === app.sel);
      if (inst && resolveCard(content, inst).def.target === "enemy" && canPlay(combat, content, inst.uid).ok) playSelected(Number(arg));
      else { app.modal = { k: "enemy", uid: Number(arg) }; renderOverlay(); }
      return;
    }
    case "usesupply": useSupply(Number(arg)); return;
    case "unaim": app.aim = null; render(); return;
    case "dropsupply": dropSupply(run, Number(arg)); app.modal = null; persist(); render(); return;
    case "endturn": {
      const combat = combatNow();
      if (combat) void resolveMove(combat, () => combatEndTurn(run, content));
      return;
    }
    case "pick": {
      const v = Number(arg);
      app.pick = app.pick === v ? null : v;
      renderOverlay();
      return;
    }
    case "pending": {
      const p = run.pending[0];
      if (!p) return;
      const pick = arg === "skip" ? null : app.pick;
      if (arg !== "skip" && pick === null) return;
      app.busy = true;
      void (async () => {
        // la carte choisie est réécrite, dédoublée, jetée ou rangée sous les yeux du joueur
        if (pick !== null) {
          const [a, b] = [...overlay.querySelectorAll<HTMLElement>(".compare .card")], fx = effets();
          if (p.kind === "upgrade_card") { cue("card.upgrade"); await fx?.moment("ameliorer", a ?? null, b ?? null); }
          else if (p.kind === "copy_card") { cue("card.copy"); await fx?.moment("dedoubler", a ?? null); }
          else if (p.kind === "remove_card") { cue("card.remove"); await fx?.moment("jeter", a ?? null); }
          else if (p.kind === "card_reward") { cue("card.play"); await fx?.moment("prendre", $(".offer .card.sel", overlay)); }
          else if (p.kind === "relic_choice") { cue("relic.gain"); await fx?.moment("prendre", $(".relic-pick.sel .ico", overlay)); }
        }
        app.busy = false;
        resolvePending(run, content, pick);
        app.pick = null;
        persist();
        render();
      })();
      return;
    }
    case "proceed": proceed(run, content); persist(); afterStep(actBefore); return;
    case "event": {
      if (run.screen.kind !== "event") return;
      const choice = content.events[run.screen.event]!.choices[Number(arg)]!;
      const finish = (o?: Outcome) => { eventChoose(run, content, Number(arg), o); persist(); app.busy = false; render(); };
      const answered = async (o: Outcome) => { if (choice.code) await effets()?.moment("cadenas", o !== "wrong"); finish(o); };
      if (!asks(choice)) { finish(); return; }
      const ex = choice.code ? drawLock(run, content, choice.code) : drawQuestion([choice.quiz!.theme], choice.quiz!.difficulty as [number, number] | undefined);
      if (!ex) { finish("hinted"); return; }
      app.busy = true;
      openQuiz(content, ex, { title: content.events[run.screen.event]!.name, ...(choice.code ? { icon: "ui-cadenas" } : {}) }, (o) => { recordAnswer(run, ex, o); stampCheck(); void answered(o); });
      return;
    }
    case "shopcard": {
      if (run.screen.kind !== "shop") return;
      const it = run.screen.cards[Number(arg)];
      if (!it || it.sold) return;
      // premier appui : on regarde la carte ; l'achat se confirme dans la fenêtre
      shopPreview(Number(arg));
      return;
    }
    case "buycard": buy($(".shop-preview .card"), () => shopBuyCard(run, Number(arg))); closeShopPreview(); render(); return;
    case "buysupply": buy($(".ico", el.closest(".relic-row")!), () => shopBuySupply(run, content, Number(arg))); render(); return;
    case "buyrelic": buy($(".ico", el.closest(".relic-row")!), () => shopBuyRelic(run, content, Number(arg))); render(); return;
    case "shopremove": if (shopRemoveCard(run)) persist(); render(); return;
    case "rest": void effets()?.moment("repos"); campfireRest(run, content); persist(); render(); return;
    case "revise": campfireRevise(run, content); persist(); render(); return;
  }
}

/** Un achat réussi : l'article (`el`) quitte l'étalage. */
function buy(el: HTMLElement | null, pay: () => boolean): void {
  void effets()?.moment("achat", el); // d'abord : la page va être redessinée
  if (pay()) persist();
}

function shopPreview(index: number): void {
  const run = app.run!;
  if (run.screen.kind !== "shop") return;
  const it = run.screen.cards[index]!;
  const inst = { id: it.id, upgraded: false };
  const can = run.gold >= it.price;
  const wrap = document.createElement("div");
  wrap.className = "sheet-wrap shop-preview";
  wrap.innerHTML =
    `<div class="sheet info"><div class="compare">${cardHtml(app.content, inst, { cls: "big" })}</div>${cardNotes(app.content, inst)}` +
    `<div class="q-actions"><button type="button" class="btn ghost" data-act="closepreview">Retour</button>` +
    `<button type="button" class="btn primary" data-act="buycard" data-arg="${index}" ${can ? "" : "disabled"}>${icon("ui-piece")}Acheter (${it.price})</button></div></div>`;
  closeShopPreview();
  $("#overlay")!.append(wrap);
}
function closeShopPreview(): void { $(".shop-preview")?.remove(); }

let lastClickTarget: EventTarget | null = null;
document.addEventListener("click", (ev) => {
  lastClickTarget = ev.target;
  const target = ev.target as HTMLElement;
  if (target.closest(".quiz-wrap")) return;
  const el = target.closest<HTMLElement>("[data-act]");
  if (!el || (el as HTMLButtonElement).disabled) {
    // toucher ailleurs désélectionne la carte
    if ((app.sel ?? app.aim) !== null && !app.busy && !target.closest(".focus, .hand, #overlay")) { app.sel = null; app.aim = null; render(); }
    return;
  }
  const c = el.dataset.act! in ACT_CUES ? ACT_CUES[el.dataset.act!] : "ui.click";
  if (c) cue(c);
  if (el.dataset.act === "closepreview") { closeShopPreview(); return; }
  onAction(el.dataset.act!, el.dataset.arg ?? "", el);
});
// réglettes des paramètres : on applique sans redessiner la page (le curseur reste sous le doigt)
document.addEventListener("input", (ev) => {
  const el = ev.target as HTMLInputElement;
  const id = el.dataset?.pref as SettingId | undefined;
  if (!id || settingDef(id)?.type !== "range") return;
  setPref(id, Number(el.value));
  const out = el.parentElement?.querySelector("output");
  if (out) out.textContent = el.value;
  cue("ui.toggle");
});
document.addEventListener("keydown", (ev) => {
  if (quizOpen()) return;
  const el = ev.target as HTMLElement;
  if (combatKeys(ev, el)) { ev.preventDefault(); return; }
  if ((ev.key === "Enter" || ev.key === " ") && el.matches?.("[role=button][data-act]")) { ev.preventDefault(); el.click(); }
  if (ev.key === "Escape") {
    if ($(".shop-preview")) closeShopPreview();
    else if (app.modal && app.modal.k !== "act" && app.modal.k !== "guide_done") { app.modal = null; renderOverlay(); }
    else if ((app.sel ?? app.aim) !== null) { app.sel = null; app.aim = null; render(); }
    else if (app.view !== "game" && app.view !== "title") $<HTMLButtonElement>("[data-act=back]")?.click();
  }
});

/** Raccourcis de combat (clavier) : chiffres = cartes ou cibles, Entrée = jouer, E = fin du tour. */
function combatKeys(ev: KeyboardEvent, el: HTMLElement): boolean {
  const combat = combatNow();
  if (!combat || app.view !== "game" || app.busy || app.modal || app.run?.pending.length || ev.ctrlKey || ev.metaKey || ev.altKey) return false;
  if (el.matches?.("input, textarea, select")) return false;
  const content = app.content;
  const inst = combat.hand.find((c) => c.uid === app.sel);
  const alive = livingEnemies(combat);
  const aiming = app.aim !== null || !!inst && resolveCard(content, inst).def.target === "enemy" && alive.length > 1 && canPlay(combat, content, inst.uid).ok;
  if (/^[0-9]$/.test(ev.key)) {
    const i = ev.key === "0" ? 9 : Number(ev.key) - 1;
    if (aiming) { const e = alive[i]; if (e) { if (app.aim !== null) useSupply(app.aim, e.uid); else playSelected(e.uid); } return true; }
    const c = combat.hand[i];
    if (c) onAction("card", String(c.uid), el);
    return true;
  }
  if (ev.key === "Enter" && inst && !aiming && !el.matches?.("button, [role=button]")) { playSelected(); return true; }
  if ((ev.key === "e" || ev.key === "E") && !el.matches?.("button, [role=button]")) { $<HTMLButtonElement>("[data-act=endturn]")?.click(); return true; }
  return false;
}

// ── Démarrage ─────────────────────────────────────────────────────────────

function boot(): void {
  try {
    loadContent();
  } catch (e) {
    root.innerHTML = `<main class="page paper"><h1>Oups…</h1><p class="lead">${esc((e as Error).message)}</p></main>`;
    return;
  }
  applyPrefs();
  initAudio();
  const saved = store.loadRun();
  // une sauvegarde d'une ancienne version du contenu peut citer des cartes disparues : on la laisse de côté
  if (saved && saved.deck.every((c) => app.content.cards[c.id]) && saved.relics.every((r) => app.content.relics[r])) app.run = saved;
  else if (saved) store.clearRun();
  creditPast();
  render();
  if (!__ESSAI__) initEffets();
  if (!__ESSAI__ && "serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => { /* hors ligne indisponible : le jeu fonctionne quand même */ });
}
boot();
onWideChange(() => { if (!quizOpen()) render(); });
// la place change (fenêtre, police enfin chargée) : les cartes se réajustent
let refit = 0;
const refitCards = (): void => { cancelAnimationFrame(refit); refit = requestAnimationFrame(() => fitCards()); };
window.addEventListener("resize", refitCards);
void document.fonts?.ready.then(refitCards);
document.addEventListener("banks-render", () => { if (app.view === "banks") render(); });

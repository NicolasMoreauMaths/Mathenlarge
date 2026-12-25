// Déroulement d'une partie : carte d'acte, combats, récompenses, événements,
// boutique, salle d'étude (repos / révision). L'état d'une partie est un objet
// JSON simple, sauvegardable tel quel et rejouable à l'identique (graine).

import type { Content } from "../content/types.ts";
import type { DeckDef } from "../schemas/decks.ts";
import type { CardDef } from "../schemas/cards.ts";
import type { Level, Tier } from "../schemas/common.ts";
import type { RunEffect } from "../schemas/effects.ts";
import { asks } from "../schemas/events.ts";
import type { EventDef } from "../schemas/events.ts";
import type { Exercise } from "../schemas/math-bank.ts";
import { endTurn, playCard, playSupply, relicStat, startCombat } from "./combat.ts";
import type { CardInstance, CombatState } from "./combat.ts";
import { generateMap, reachableNodes } from "./map.ts";
import type { ActMap } from "./map.ts";
import { difficultyRange, emptyHistory, pickExercise, pickLock } from "./quiz.ts";
import type { QuizHistory, QuizOutcome, QuizResolution } from "./quiz.ts";
import { rereadFoes, rereadQuiz, rereadStart, rereadStat } from "./rereads.ts";
import { dailyDeck, dailyModifiers } from "./daily.ts";
import { nextInt, pick, rngFromSeed, shuffle, weightedPick } from "./rng.ts";
import type { RngState } from "./rng.ts";

export type CardOffer = { id: string; upgraded: boolean };

/** Choix en attente du joueur (traités dans l'ordre par l'interface). */
export type Pending =
  | { kind: "card_reward"; cards: CardOffer[] }
  | { kind: "relic_choice"; relics: string[] }
  | { kind: "remove_card" }
  | { kind: "upgrade_card" }
  | { kind: "copy_card" }
  /** poches pleines : laisser un objet pour prendre celui-ci */
  | { kind: "supply"; supply: string };

export type ShopItem = { id: string; price: number; sold: boolean };

export type Screen =
  | { kind: "map" }
  | { kind: "combat"; combat: CombatState; node: string }
  | { kind: "reward"; tier: Tier; gold: number; relics: string[]; supply?: string }
  | { kind: "event"; event: string; result?: { choice: number; outcome: number; effects: RunEffect[] } }
  | { kind: "shop"; cards: ShopItem[]; relics: ShopItem[]; supplies: ShopItem[]; removePrice: number; removed: boolean }
  | { kind: "campfire"; done: boolean }
  | { kind: "victory" }
  | { kind: "defeat" };

export type RunStats = {
  correct: number;
  hinted: number;
  wrong: number;
  bestStreak: number;
  /** par thème : bonnes réponses (indice compris) / questions posées */
  byTheme: Record<string, { ok: number; total: number }>;
  combats: number;
  elites: number;
  bosses: number;
  rooms: number;
  /** exercices manqués, à revoir en fin de partie (les plus récents à la fin) */
  missed: string[];
};

export type RunState = {
  version: 1;
  seed: string;
  level: Level;
  act: number;
  map: ActMap;
  /** salle actuelle (null = début d'acte) */
  position: string | null;
  visited: string[];
  hp: number;
  maxHp: number;
  gold: number;
  deck: CardInstance[];
  /** deck choisi au départ (decks.json) ; absent d'une partie commencée avant l'arrivée des decks */
  deckId?: string;
  relics: string[];
  /** objets à usage unique, dans l'ordre où on les a trouvés */
  supplies: string[];
  /** derniers objets sortis, pour ne pas revoir les mêmes (absent des parties plus anciennes) */
  recentSupplies?: string[];
  nextUid: number;
  streak: number;
  /** erreurs d'affilée (sert à alléger la difficulté) */
  wrongStreak: number;
  quiz: QuizHistory;
  stats: RunStats;
  seenEvents: string[];
  lastEncounters: string[];
  removals: number;
  rng: { map: RngState; combat: RngState; reward: RngState; quiz: RngState; event: RngState; shop: RngState; supply: RngState };
  screen: Screen;
  pending: Pending[];
  /** défi du jour : date et modificateurs tirés ce jour-là */
  daily?: { date: string; modifiers: string[] };
  /** relecture en cours (absent : première lecture) */
  reread?: number;
  /** partie avec le « Coup de pouce » (jamais avec une relecture ni un défi du jour) */
  gentle?: boolean;
};

const REWARD_RARITIES = ["common", "uncommon", "rare"] as const;
const CARD_RARITIES = [...REWARD_RARITIES, "legendary"] as const;
type RewardKind = "normal" | "elite" | "boss" | "shop";

// ── Création ──────────────────────────────────────────────────────────────

/** Le deck de la partie (le premier de la liste pour une partie commencée avant l'arrivée des decks). */
export function deckOfRun(run: RunState, content: Content): DeckDef {
  return content.decks.find((d) => d.id === run.deckId) ?? content.decks[0]!;
}

/** `deck` : deck de départ (le premier par défaut ; le défi du jour impose le sien).
 *  `daily` : date du défi du jour (AAAA-MM-JJ) ; ses modificateurs, lus dans daily.json, s'appliquent au départ. */
export function newRun(content: Content, opts: { seed: string; level: Level; quiz?: QuizHistory; daily?: string; deck?: string; reread?: number; gentle?: boolean }): RunState {
  const { rules } = content;
  const stream = (name: string) => rngFromSeed(opts.seed, name);
  const rng = { map: stream("map"), combat: stream("combat"), reward: stream("reward"), quiz: stream("quiz"), event: stream("event"), shop: stream("shop"), supply: stream("supply") };
  const start = opts.daily ? dailyDeck(content.daily, content.decks, opts.daily) : content.decks.find((d) => d.id === opts.deck) ?? content.decks[0]!;
  let uid = 1;
  const deck: CardInstance[] = start.starting_deck.flatMap((d) => Array.from({ length: d.count }, () => ({ uid: uid++, id: d.card, upgraded: false })));
  const run: RunState = {
    version: 1, seed: opts.seed, level: opts.level,
    act: 1, map: generateMap(rules, 1, rng.map), position: null, visited: [],
    hp: rules.player.max_hp, maxHp: rules.player.max_hp, gold: rules.player.gold,
    deck, deckId: start.id, relics: [], supplies: [], nextUid: uid,
    streak: 0, wrongStreak: 0,
    quiz: opts.quiz ?? emptyHistory(),
    stats: { correct: 0, hinted: 0, wrong: 0, bestStreak: 0, byTheme: {}, combats: 0, elites: 0, bosses: 0, rooms: 0, missed: [] },
    seenEvents: [], lastEncounters: [], removals: 0,
    rng, screen: { kind: "map" }, pending: [],
  };
  for (const r of start.starting_relics) gainRelic(run, content, r);
  if (opts.gentle && !opts.reread && !opts.daily) {
    run.gentle = true;
    applyRunEffects(run, content, rereadStart(run, content));
  }
  if (opts.reread && !opts.daily) {
    run.reread = Math.min(opts.reread, content.rereads.levels.length);
    applyRunEffects(run, content, rereadStart(run, content));
  }
  if (opts.daily) {
    const mods = dailyModifiers(content.daily, opts.daily);
    run.daily = { date: opts.daily, modifiers: mods.map((m) => m.id) };
    applyRunEffects(run, content, mods.flatMap((m) => m.effects));
  }
  return run;
}

// ── Cartes et reliques ────────────────────────────────────────────────────

export function addCard(run: RunState, id: string, upgraded = false): CardInstance {
  const inst = { uid: run.nextUid++, id, upgraded };
  run.deck.push(inst);
  return inst;
}

export function upgradableCards(run: RunState, content: Content): CardInstance[] {
  return run.deck.filter((c) => !c.upgraded && content.cards[c.id]?.upgrade);
}

export function removableCards(run: RunState): CardInstance[] {
  return run.deck.length > 1 ? run.deck : [];
}

/** Une carte légendaire est unique : on ne peut pas la copier. */
export function copyableCards(run: RunState, content: Content): CardInstance[] {
  return run.deck.filter((c) => content.cards[c.id]?.rarity !== "legendary");
}

export function gainRelic(run: RunState, content: Content, id: string): void {
  if (run.relics.includes(id) || !content.relics[id]) return;
  run.relics.push(id);
  applyRunEffects(run, content, content.relics[id]!.on_pickup ?? []);
}

function rewardableCards(content: Content): CardDef[] {
  return Object.values(content.cards).filter((c) => (CARD_RARITIES as readonly string[]).includes(c.rarity) && c.type !== "status");
}

/** Tire `count` cartes différentes selon les poids de rareté du contexte, parmi les cartes communes et celles du deck choisi.
 *  Quand il y a le choix, `own_deck_cards` places reviennent d'office à des cartes propres au deck. */
export function rollCards(run: RunState, content: Content, kind: RewardKind, count: number, rng: RngState, filter?: (c: CardDef) => boolean): CardOffer[] {
  const mine = deckOfRun(run, content).id;
  const weights: Partial<Record<(typeof CARD_RARITIES)[number], number>> = content.rules.rewards.card_rarity[kind];
  // une légendaire : seulement là où rules.json lui donne un poids, et jamais deux fois dans la même partie
  const open = (c: CardDef) => c.rarity !== "legendary" || (!!weights.legendary && !run.deck.some((d) => d.id === c.id));
  const pool = rewardableCards(content).filter((c) => (!c.deck || c.deck === mine) && open(c) && (!filter || filter(c)));
  const own = count > 1 ? Math.min(content.rules.rewards.own_deck_cards, pool.filter((c) => c.deck === mine).length) : 0;
  const chosen: CardDef[] = [];
  // une façon de jouer déjà commencée a plus de chances de se compléter
  const favour = content.rules.rewards.style_weight, held = new Map<string, number>();
  for (const c of run.deck) { const s = content.cards[c.id]; if (s?.style && s.rarity !== "starter") held.set(s.style, (held.get(s.style) ?? 0) + 1); }
  const begun = new Set([...held].filter(([, n]) => n >= 2).map(([s]) => s));
  const weighted = (l: CardDef[]): boolean => favour > 1 && l.some((c) => begun.has(c.style ?? ""));
  for (let i = 0; i < count; i++) {
    const left = pool.filter((c) => !chosen.includes(c) && (i >= own || c.deck === mine));
    if (left.length === 0) break;
    const rarities = CARD_RARITIES.filter((r) => weights[r] && left.some((c) => c.rarity === r));
    const rarity = rarities.length ? weightedPick(rng, rarities, (r) => weights[r]!) : undefined;
    const same = rarity ? left.filter((c) => c.rarity === rarity) : left;
    chosen.push(weighted(same) ? weightedPick(rng, same, (c) => (begun.has(c.style ?? "") ? favour : 1)) : pick(rng, same));
  }
  return (own ? shuffle(rng, chosen) : chosen).map((c) => ({ id: c.id, upgraded: false }));
}

/** Tire une relique que le joueur n'a pas encore (undefined s'il les a toutes). */
export function rollRelic(run: RunState, content: Content, rng: RngState, rarities: readonly string[] = REWARD_RARITIES, exclude: string[] = []): string | undefined {
  const free = Object.values(content.relics).filter((r) => !run.relics.includes(r.id) && !exclude.includes(r.id) && rarities.includes(r.rarity));
  if (free.length === 0) return undefined;
  const w = content.rules.rewards.relic_rarity as Record<string, number>;
  const present = [...new Set(free.map((r) => r.rarity))];
  const rarity = weightedPick(rng, present, (r) => w[r] ?? 1);
  return pick(rng, free.filter((r) => r.rarity === rarity)).id;
}

// ── Effets hors combat ────────────────────────────────────────────────────

/** Applique des effets d'événement / de relique. Ne fait jamais tomber le joueur à 0 PV. */
/** Complète une partie enregistrée par une version plus ancienne du jeu. */
export function migrateRun(run: RunState): RunState {
  run.supplies ??= [];
  run.rng.supply ??= rngFromSeed(run.seed, "supply");
  if (run.screen.kind === "shop") run.screen.supplies ??= [];
  return run;
}

/** Tire un objet à usage unique, différent des derniers sortis. */
function rollSupply(run: RunState, content: Content, exclude: string[] = []): string | null {
  const recent = run.recentSupplies ??= [];
  const open = Object.values(content.supplies).filter((s) => !exclude.includes(s.id));
  const fresh = open.filter((s) => !recent.includes(s.id)), all = fresh.length ? fresh : open;
  const weights = content.rules.supplies.rarity;
  const rarities = REWARD_RARITIES.filter((r) => weights[r] > 0 && all.some((s) => s.rarity === r));
  if (!rarities.length) return null;
  const rarity = weightedPick(run.rng.supply, rarities, (r) => weights[r]);
  const id = pick(run.rng.supply, all.filter((s) => s.rarity === rarity)).id;
  recent.push(id);
  recent.splice(0, Math.max(0, recent.length - content.rules.supplies.no_repeat));
  return id;
}
/** Met un objet dans les poches ; si elles sont pleines, le joueur choisit ce qu'il garde. */
export function gainSupply(run: RunState, content: Content, id: string): void {
  if (run.supplies.length < content.rules.supplies.slots) run.supplies.push(id);
  else run.pending.push({ kind: "supply", supply: id });
}
export function dropSupply(run: RunState, index: number): void { run.supplies.splice(index, 1); }

export function applyRunEffects(run: RunState, content: Content, effects: RunEffect[]): void {
  for (const e of effects) {
    switch (e.type) {
      case "gold": run.gold = Math.max(0, run.gold + e.amount); break;
      case "heal": {
        const amount = e.amount ?? Math.round((run.maxHp * (e.percent ?? 0)) / 100);
        run.hp = Math.min(run.maxHp, run.hp + amount);
        break;
      }
      case "lose_hp": run.hp = Math.max(1, run.hp - e.amount); break;
      case "max_hp":
        run.maxHp = Math.max(1, run.maxHp + e.amount);
        run.hp = Math.max(1, Math.min(run.maxHp, run.hp + Math.max(0, e.amount)));
        break;
      case "gain_card": {
        if (e.card) { addCard(run, e.card); break; }
        const [offer] = rollCards(run, content, "elite", 1, run.rng.reward, (c) => (!e.rarity || c.rarity === e.rarity) && (!e.card_type || c.type === e.card_type));
        if (offer) addCard(run, offer.id);
        break;
      }
      case "card_reward": {
        const cards = rollCards(run, content, "normal", relicStat(content, run.relics, "card_reward_choices", rereadStat(run, content, "card_reward_choices", content.rules.rewards.card_choices)), run.rng.reward);
        if (cards.length) run.pending.push({ kind: "card_reward", cards });
        break;
      }
      case "remove_card": if (removableCards(run).length) run.pending.push({ kind: "remove_card" }); break;
      case "copy_card": if (copyableCards(run, content).length) run.pending.push({ kind: "copy_card" }); break;
      case "upgrade_card": {
        const count = e.count ?? 1;
        if (e.random) {
          for (const c of shuffle(run.rng.reward, upgradableCards(run, content)).slice(0, count)) c.upgraded = true;
        } else {
          const possible = Math.min(count, upgradableCards(run, content).length);
          for (let i = 0; i < possible; i++) run.pending.push({ kind: "upgrade_card" });
        }
        break;
      }
      case "gain_relic": {
        const id = e.relic ?? rollRelic(run, content, run.rng.reward);
        if (id) gainRelic(run, content, id);
        break;
      }
      case "gain_supply": {
        const id = e.supply ?? rollSupply(run, content);
        if (id) gainSupply(run, content, id);
        break;
      }
    }
  }
}

/** Résout le premier choix en attente. `choice` : indice (cartes, reliques), uid de carte (retirer, améliorer), ou null pour passer. */
export function resolvePending(run: RunState, content: Content, choice: number | null): void {
  const p = run.pending.shift();
  if (!p || choice === null) return;
  switch (p.kind) {
    case "card_reward": { const c = p.cards[choice]; if (c) addCard(run, c.id, c.upgraded); break; }
    case "relic_choice": { const r = p.relics[choice]; if (r) gainRelic(run, content, r); break; }
    case "remove_card": {
      const i = run.deck.findIndex((c) => c.uid === choice);
      if (i >= 0 && run.deck.length > 1) run.deck.splice(i, 1);
      break;
    }
    case "copy_card": { const c = copyableCards(run, content).find((d) => d.uid === choice); if (c) addCard(run, c.id, c.upgraded); break; }
    case "supply": if (choice in run.supplies) run.supplies[choice] = p.supply; break;
    case "upgrade_card": {
      const c = run.deck.find((d) => d.uid === choice);
      if (c && content.cards[c.id]?.upgrade) c.upgraded = true;
      break;
    }
  }
}

// ── Questions ─────────────────────────────────────────────────────────────

function currentTier(run: RunState): Tier | "event" {
  return run.screen.kind === "combat" ? run.screen.combat.tier : "event";
}

/** Tire l'exercice posé par une carte (ou un événement) : étiquettes, niveau de la partie, difficulté du moment. */
export function drawExercise(run: RunState, content: Content, tags: string[], range?: [number, number]): Exercise | null {
  const tier = currentTier(run);
  const up = range ? 0 : rereadQuiz(run, content, tier);
  const [lo, hi] = range ?? difficultyRange(content.rules, run.act, tier, run.wrongStreak);
  const r: [number, number] = [Math.max(1, Math.min(5, lo + up)), Math.max(1, Math.min(5, hi + up))];
  const all = tags.includes("any") ? content.rules.themes.map((t) => t.id) : tags;
  return pickExercise(content.exercises, { tags: all, level: run.level, range: r }, run.quiz, run.rng.quiz, content.rules.quiz.recent_window, content.models);
}

/** Enregistre une réponse dans le bilan de la partie (pour l'élève uniquement). */
/** L'énigme à code d'une rencontre. */
export function drawLock(run: RunState, content: Content, lock: string): Exercise | null {
  return pickLock(content.models, lock, run.level, run.quiz, run.rng.quiz);
}

export function recordAnswer(run: RunState, ex: Exercise, outcome: Exclude<QuizOutcome, "none">): void {
  const s = run.stats;
  s[outcome]++;
  const t = (s.byTheme[ex.theme] ??= { ok: 0, total: 0 });
  t.total++;
  if (outcome !== "wrong") t.ok++;
  if (outcome === "wrong") {
    run.wrongStreak++;
    s.missed = [...s.missed.filter((id) => id !== ex.id), ex.id].slice(-30);
  } else run.wrongStreak = 0;
}

// ── Carte d'acte ──────────────────────────────────────────────────────────

export function reachable(run: RunState): string[] {
  return run.screen.kind === "map" && run.pending.length === 0 ? reachableNodes(run.map, run.position) : [];
}

function chooseEncounter(run: RunState, content: Content, tier: Tier, row: number): { id: string; enemies: string[] } {
  const all = content.encounters.filter((e) => e.act === run.act && e.tier === tier);
  if (all.length === 0) throw new Error(`aucune rencontre « ${tier} » pour l'acte ${run.act}`);
  let pool = all;
  if (tier === "normal") {
    const early = all.filter((e) => e.early), late = all.filter((e) => !e.early);
    pool = row <= 2 && early.length ? early : late.length ? late : all;
  }
  const fresh = pool.filter((e) => !run.lastEncounters.includes(e.id));
  const enc = weightedPick(run.rng.combat, fresh.length ? fresh : pool, (e) => e.weight ?? 1);
  run.lastEncounters = [...run.lastEncounters, enc.id].slice(-2);
  return enc;
}

function priceIn(rng: RngState, range: [number, number], factor: number): number {
  return Math.max(1, Math.round(nextInt(rng, range[0], range[1]) * factor));
}

function openShop(run: RunState, content: Content): Screen {
  const { shop } = content.rules;
  const factor = relicStat(content, run.relics, "shop_price", rereadStat(run, content, "shop_price", 1));
  const rng = run.rng.shop;
  const cards = rollCards(run, content, "shop", shop.card_slots, rng).map((c) => {
    const rarity = content.cards[c.id]!.rarity as "common" | "uncommon" | "rare";
    return { id: c.id, price: priceIn(rng, shop.card_prices[rarity], factor), sold: false };
  });
  const relics: ShopItem[] = [];
  for (let i = 0; i < shop.relic_slots; i++) {
    const exclude = relics.map((r) => r.id);
    // la première place est réservée aux reliques de boutique, s'il en reste
    const id = (i === 0 ? rollRelic(run, content, rng, ["shop"], exclude) : undefined) ?? rollRelic(run, content, rng, REWARD_RARITIES, exclude);
    if (!id) break;
    const rarity = content.relics[id]!.rarity as keyof typeof shop.relic_prices;
    relics.push({ id, price: priceIn(rng, shop.relic_prices[rarity] ?? shop.relic_prices.common, factor), sold: false });
  }
  const removePrice = Math.round((shop.remove_price + shop.remove_price_step * run.removals) * factor);
  const supplies: ShopItem[] = [];
  for (let i = 0; i < content.rules.supplies.shop_slots; i++) {
    const id = rollSupply(run, content, supplies.map((s) => s.id));
    if (id) supplies.push({ id, price: priceIn(run.rng.supply, content.rules.supplies.prices[content.supplies[id]!.rarity], factor), sold: false });
  }
  return { kind: "shop", cards, relics, supplies, removePrice, removed: false };
}

function chooseEvent(run: RunState, content: Content): EventDef {
  const all = Object.values(content.events).filter((e) => e.acts.includes(run.act));
  if (all.length === 0) throw new Error(`aucun événement pour l'acte ${run.act}`);
  const fresh = all.filter((e) => !run.seenEvents.includes(e.id));
  const ev = pick(run.rng.event, fresh.length ? fresh : all);
  run.seenEvents.push(ev.id);
  return ev;
}

/** Entre dans une salle accessible de la carte. */
export function enterNode(run: RunState, content: Content, id: string): void {
  if (!reachable(run).includes(id)) throw new Error(`salle inaccessible : ${id}`);
  const node = run.map.nodes[id]!;
  run.position = id;
  run.visited.push(id);
  run.stats.rooms++;
  switch (node.type) {
    case "combat": case "elite": case "boss": {
      const tier: Tier = node.type === "combat" ? "normal" : node.type;
      const enc = chooseEncounter(run, content, tier, node.row);
      const combat = startCombat(content, {
        act: run.act, tier, encounter: enc.id, enemies: enc.enemies,
        deck: run.deck, relics: run.relics, hp: run.hp, maxHp: run.maxHp, streak: run.streak, rng: run.rng.combat,
        foes: rereadFoes(run, content, tier),
      });
      run.screen = { kind: "combat", combat, node: id };
      syncCombat(run, content);
      break;
    }
    case "event": run.screen = { kind: "event", event: chooseEvent(run, content).id }; break;
    case "shop": run.screen = openShop(run, content); break;
    case "campfire": run.screen = { kind: "campfire", done: false }; break;
  }
}

// ── Combat ────────────────────────────────────────────────────────────────

function combatOf(run: RunState): CombatState {
  if (run.screen.kind !== "combat") throw new Error("aucun combat en cours");
  return run.screen.combat;
}

/** Après chaque action : reporte PV et série, puis gère victoire (récompenses) ou défaite. */
function syncCombat(run: RunState, content: Content): void {
  const combat = combatOf(run);
  run.hp = combat.player.hp;
  run.streak = combat.streak;
  run.stats.bestStreak = Math.max(run.stats.bestStreak, run.streak);
  if (combat.phase === "lost") { run.hp = 0; run.screen = { kind: "defeat" }; return; }
  if (combat.phase !== "won") return;

  const { rewards } = content.rules;
  const tier = combat.tier;
  run.stats.combats++;
  if (tier === "elite") run.stats.elites++;
  if (tier === "boss") run.stats.bosses++;
  const rng = run.rng.reward;
  const gold = Math.round((nextInt(rng, rewards.gold[tier][0], rewards.gold[tier][1]) + combat.gold) * relicStat(content, run.relics, "gold_gain", rereadStat(run, content, "gold_gain", 1)));
  run.gold += gold;
  const relics: string[] = [];
  const lastAct = run.act >= content.rules.acts.length;
  if (tier === "elite") {
    const id = rollRelic(run, content, rng);
    if (id) { gainRelic(run, content, id); relics.push(id); }
  }
  if (tier === "boss" && !lastAct) {
    const choices: string[] = [];
    for (let i = 0; i < rewards.boss_relic_choices; i++) {
      const id = rollRelic(run, content, rng, ["boss"], choices) ?? rollRelic(run, content, rng, ["rare", "uncommon"], choices);
      if (id) choices.push(id);
    }
    if (choices.length) run.pending.push({ kind: "relic_choice", relics: choices });
  }
  if (!(tier === "boss" && lastAct)) {
    const count = relicStat(content, run.relics, "card_reward_choices", rereadStat(run, content, "card_reward_choices", rewards.card_choices));
    const cards = rollCards(run, content, tier, count, rng);
    if (cards.length) run.pending.push({ kind: "card_reward", cards });
  }
  let supply: string | undefined;
  if (!(tier === "boss" && lastAct) && nextInt(run.rng.supply, 1, 100) <= content.rules.supplies.drop_percent[tier]) {
    supply = rollSupply(run, content) ?? undefined;
    if (supply) gainSupply(run, content, supply);
  }
  run.screen = { kind: "reward", tier, gold, relics, ...(supply ? { supply } : {}) };
}

export function combatPlay(run: RunState, content: Content, uid: number, targetUid: number | undefined, outcome: QuizOutcome): QuizResolution {
  const res = playCard(combatOf(run), content, uid, targetUid, outcome);
  syncCombat(run, content);
  return res;
}

/** Utilise l'objet rangé à cette place, pendant un combat. */
export function combatUseSupply(run: RunState, content: Content, index: number, targetUid?: number): void {
  const id = run.supplies[index];
  if (!id) throw new Error("aucun objet à cette place");
  playSupply(combatOf(run), content, id, targetUid);
  run.supplies.splice(index, 1);
  syncCombat(run, content);
}
export function combatEndTurn(run: RunState, content: Content): void {
  endTurn(combatOf(run), content);
  syncCombat(run, content);
}

// ── Événements ────────────────────────────────────────────────────────────

export function eventChoiceAvailable(run: RunState, choice: EventDef["choices"][number]): boolean {
  const r = choice.requires;
  return !r || ((r.gold === undefined || run.gold >= r.gold) && (r.min_hp === undefined || run.hp >= r.min_hp));
}

/** Choisit une option d'événement. `quiz` : issue de la question si l'option en pose une. */
export function eventChoose(run: RunState, content: Content, choiceIndex: number, quiz?: Exclude<QuizOutcome, "none">): void {
  if (run.screen.kind !== "event" || run.screen.result) throw new Error("aucun événement en attente");
  const ev = content.events[run.screen.event]!;
  const choice = ev.choices[choiceIndex];
  if (!choice || !eventChoiceAvailable(run, choice)) throw new Error("choix indisponible");
  if (asks(choice) && !quiz) throw new Error("ce choix pose une question : issue attendue");
  if (choice.requires?.gold) run.gold -= choice.requires.gold;
  const wanted = asks(choice) ? (quiz === "wrong" ? "wrong" : "correct") : undefined;
  const options = choice.outcomes.map((o, i) => ({ o, i })).filter(({ o }) => o.when === wanted);
  const { o, i } = weightedPick(run.rng.event, options, ({ o }) => o.weight ?? 1);
  applyRunEffects(run, content, o.effects);
  run.screen.result = { choice: choiceIndex, outcome: i, effects: o.effects };
}

// ── Boutique ──────────────────────────────────────────────────────────────

function shopOf(run: RunState) {
  if (run.screen.kind !== "shop") throw new Error("pas de boutique ouverte");
  return run.screen;
}

export function shopBuyCard(run: RunState, index: number): boolean {
  const item = shopOf(run).cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  addCard(run, item.id);
  return true;
}

export function shopBuySupply(run: RunState, content: Content, index: number): boolean {
  const item = shopOf(run).supplies[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  gainSupply(run, content, item.id);
  return true;
}
export function shopBuyRelic(run: RunState, content: Content, index: number): boolean {
  const item = shopOf(run).relics[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  gainRelic(run, content, item.id);
  return true;
}

/** Service « retirer une carte » : payé d'avance, puis le joueur choisit la carte. */
export function shopRemoveCard(run: RunState): boolean {
  const shop = shopOf(run);
  if (shop.removed || run.gold < shop.removePrice || removableCards(run).length === 0) return false;
  run.gold -= shop.removePrice;
  shop.removed = true;
  run.removals++;
  run.pending.push({ kind: "remove_card" });
  return true;
}

// ── Salle d'étude (feu de camp) ───────────────────────────────────────────

/** Part des PV que rend une pause en salle d'étude (en %). */
export const campfireHeal = (run: RunState, content: Content): number =>
  relicStat(content, run.relics, "campfire_heal_percent", rereadStat(run, content, "campfire_heal_percent", content.rules.campfire.heal_percent));
export function campfireRest(run: RunState, content: Content): number {
  if (run.screen.kind !== "campfire" || run.screen.done) return 0;
  const percent = campfireHeal(run, content);
  const amount = Math.min(run.maxHp - run.hp, Math.round((run.maxHp * percent) / 100));
  run.hp += amount;
  run.screen.done = true;
  return amount;
}

export function campfireRevise(run: RunState, content: Content): boolean {
  if (run.screen.kind !== "campfire" || run.screen.done || upgradableCards(run, content).length === 0) return false;
  run.screen.done = true;
  run.pending.push({ kind: "upgrade_card" });
  return true;
}

// ── Suite ─────────────────────────────────────────────────────────────────

/** Quitte l'écran en cours (récompense, événement résolu, boutique, salle d'étude) et revient à la carte — ou passe à l'acte suivant. */
export function proceed(run: RunState, content: Content): void {
  if (run.pending.length) throw new Error("des choix sont encore en attente");
  const s = run.screen;
  if (s.kind === "combat" || s.kind === "victory" || s.kind === "defeat" || s.kind === "map") return;
  if (s.kind === "event" && !s.result) throw new Error("l'événement attend un choix");
  if (s.kind === "reward" && s.tier === "boss") {
    if (run.act >= content.rules.acts.length) { run.screen = { kind: "victory" }; return; }
    run.act++;
    run.map = generateMap(content.rules, run.act, run.rng.map);
    run.position = null;
    run.visited = [];
    run.hp = Math.min(run.maxHp, run.hp + Math.round((run.maxHp * content.rules.rewards.boss_heal_percent) / 100));
  }
  run.screen = { kind: "map" };
}

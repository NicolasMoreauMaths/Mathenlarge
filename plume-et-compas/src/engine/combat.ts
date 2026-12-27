// Moteur de combat : pioche / défausse / exil, énergie, blocage, états,
// intentions ennemies, résolution des tours.
//
// Le moteur n'exécute que des « effets » décrits dans les données
// (src/data/*.json). Il ne connaît aucune carte, aucun ennemi, aucune question.
// L'état est un objet JSON simple : il se sauvegarde tel quel.

import type { Content } from "../content/types.ts";
import type { CardDef } from "../schemas/cards.ts";
import type { Tier } from "../schemas/common.ts";
import type { CombatEffect, CombatTarget } from "../schemas/effects.ts";
import type { EnemyDef } from "../schemas/enemies.ts";
import type { RelicDef } from "../schemas/relics.ts";
import type { StatusDef } from "../schemas/statuses.ts";
import { resolveQuiz } from "./quiz.ts";
import type { QuizModifiers, QuizOutcome, QuizResolution } from "./quiz.ts";
import { nextInt, pick, shuffle, weightedPick } from "./rng.ts";
import type { RngState } from "./rng.ts";

export type CardInstance = { uid: number; id: string; upgraded: boolean };
export type StatusState = { stacks: number; fresh?: boolean };
export type Fighter = { hp: number; maxHp: number; block: number; statuses: Record<string, StatusState> };
export type EnemyState = Fighter & {
  uid: number;
  id: string;
  /** actions déjà choisies (la dernière est l'intention en cours) */
  history: string[];
  next: string;
};
export type PlayerState = Fighter & { energy: number };

/** Désigne un combattant : le joueur, ou un ennemi par son numéro. */
export type Ref = "player" | number;

export type CombatEvent =
  | { t: "turn"; turn: number }
  | { t: "card"; uid: number; id: string; outcome: QuizOutcome; multiplier: number; label: string; streak: number }
  | { t: "damage"; target: Ref; source: Ref | null; amount: number; blocked: number; affinity?: "weak" | "resist" }
  | { t: "block"; target: Ref; amount: number }
  | { t: "status"; target: Ref; status: string; stacks: number }
  | { t: "heal"; target: Ref; amount: number }
  | { t: "draw"; count: number }
  | { t: "shuffle" }
  | { t: "energy"; amount: number }
  | { t: "gold"; amount: number }
  | { t: "add_card"; id: string; to: string }
  | { t: "exhaust"; uid: number; id: string }
  | { t: "spend"; what: "energy" | string; amount: number }
  | { t: "enemy_move"; uid: number; move: string }
  | { t: "death"; uid: number }
  | { t: "relic"; id: string }
  | { t: "supply"; id: string }
  | { t: "replay"; id: string }
  | { t: "take_back"; id: string }
  | { t: "end"; result: "won" | "lost" };

export type CombatPhase = "player" | "enemy" | "won" | "lost";

export type CombatState = {
  act: number;
  tier: Tier;
  encounter: string;
  turn: number;
  phase: CombatPhase;
  player: PlayerState;
  enemies: EnemyState[];
  /** pioche : la prochaine carte piochée est la DERNIÈRE du tableau */
  draw: CardInstance[];
  hand: CardInstance[];
  discard: CardInstance[];
  exhaust: CardInstance[];
  relics: string[];
  /** série de bonnes réponses (Combo Précision) */
  streak: number;
  /** compteurs des déclencheurs « toutes les N fois » */
  counters: Record<string, number>;
  /** carte en train d'être jouée : combien de fois elle agit en plus, et si elle revient en main (posé par un état) */
  playing?: { replays: number; back: boolean };
  /** cartes jouées depuis le début du tour (absent dans les parties enregistrées par une version plus ancienne) */
  played?: number;
  /** pièces gagnées pendant le combat */
  gold: number;
  nextUid: number;
  rng: RngState;
  /** journal des événements, lu puis vidé par l'interface (animations) */
  log: CombatEvent[];
};

// ── Lecture des définitions ───────────────────────────────────────────────

export type ResolvedCard = {
  def: CardDef;
  name: string;
  cost: number;
  effects: CombatEffect[];
  combo: CombatEffect[];
  keywords: Set<string>;
};

/** Une carte telle qu'elle se joue, améliorée ou non. */
export function resolveCard(content: Content, card: { id: string; upgraded: boolean }): ResolvedCard {
  const def = content.cards[card.id];
  if (!def) throw new Error(`carte inconnue : ${card.id}`);
  const up = card.upgraded ? def.upgrade : undefined;
  return {
    def,
    name: def.name + (up ? "+" : ""),
    cost: up?.cost ?? def.cost,
    effects: up?.effects ?? def.effects,
    combo: up?.combo ?? def.combo ?? [],
    keywords: new Set(up?.keywords ?? def.keywords ?? []),
  };
}

/** Cette carte pose-t-elle une question quand on la joue ? (règle lue dans rules.json) */
export function needsQuiz(content: Content, def: CardDef): boolean {
  return content.rules.quiz.card_types.includes(def.type) && def.tags.length > 0;
}

export function fighter(state: CombatState, ref: Ref): Fighter | undefined {
  return ref === "player" ? state.player : state.enemies.find((e) => e.uid === ref);
}
export const isAlive = (f: Fighter | undefined): f is Fighter => !!f && f.hp > 0;
export const livingEnemies = (state: CombatState): EnemyState[] => state.enemies.filter(isAlive);

function enemyDef(content: Content, e: EnemyState): EnemyDef {
  const def = content.enemies[e.id];
  if (!def) throw new Error(`ennemi inconnu : ${e.id}`);
  return def;
}

// ── Modificateurs (états et reliques) ─────────────────────────────────────

type StatusStat = NonNullable<StatusDef["modifiers"]>[number]["stat"];

/** Somme et produit des modificateurs d'états d'un combattant pour une statistique. */
export function statusModifiers(content: Content, f: Fighter, stat: StatusStat): { add: number; mul: number } {
  let add = 0, mul = 1;
  for (const [id, st] of Object.entries(f.statuses)) {
    if (st.stacks === 0) continue;
    for (const m of content.statuses[id]?.modifiers ?? []) {
      if (m.stat !== stat) continue;
      const times = m.per_stack ? st.stacks : 1;
      if (m.op === "add") add += m.value * times;
      else mul *= Math.pow(m.value, times);
    }
  }
  return { add, mul };
}

type RelicStat = NonNullable<RelicDef["modifiers"]>[number]["stat"];

/** Valeur d'un réglage après application des reliques possédées. */
export function relicStat(content: Content, relics: string[], stat: RelicStat, base: number): number {
  let add = 0, mul = 1, set: number | undefined;
  for (const id of relics) {
    for (const m of content.relics[id]?.modifiers ?? []) {
      if (m.stat !== stat) continue;
      if (m.op === "add") add += m.value;
      else if (m.op === "mul") mul *= m.value;
      else set = m.value;
    }
  }
  return set ?? (base + add) * mul;
}

export function quizModifiers(content: Content, relics: string[]): QuizModifiers {
  return {
    precisionBonus: relicStat(content, relics, "precision_multiplier", 0),
    backlashBonus: relicStat(content, relics, "backlash_multiplier", 0),
    hintKeepsStreak: relicStat(content, relics, "hint_keeps_streak", 0) > 0,
  };
}

/** L'état qui rend gratuit le prochain indice, s'il y en a un (antisèche). */
export const freeHint = (state: CombatState, content: Content): string | null =>
  Object.keys(state.player.statuses).find((id) => content.statuses[id]?.free_hint && state.player.statuses[id]!.stacks > 0) ?? null;
/** L'issue qui compte : avec un indice gratuit, une réponse juste vaut comme sans indice. */
export const countedOutcome = (state: CombatState, content: Content, outcome: QuizOutcome): QuizOutcome =>
  outcome === "hinted" && freeHint(state, content) ? "correct" : outcome;

/** Les états que quelque chose empêche de s'user sur les ennemis (tant que le joueur porte l'état qui les fige). */
export const frozenStatuses = (state: CombatState, content: Content): Set<string> =>
  new Set(Object.keys(state.player.statuses).flatMap((id) => content.statuses[id]?.freeze ?? []));

/** L'état du joueur qui ferait agir la carte deux fois, ou la rendrait, si la réponse était celle-là ; pour l'annoncer. */
export function foresee(state: CombatState, content: Content, outcome: QuizOutcome): { status: string; type: "replay" | "take_back" } | null {
  const on = outcome === "correct" ? "answer_correct" : outcome === "wrong" ? "answer_wrong" : null;
  if (!on) return null;
  for (const id of Object.keys(state.player.statuses)) {
    for (const [i, trig] of (content.statuses[id]?.triggers ?? []).entries()) {
      const e = trig.effects.find((x) => x.type === "replay" || x.type === "take_back");
      if (trig.on !== on || !e) continue;
      if (conditionHolds(state, `status:player:${id}:${i}`, trig, {}, on === "answer_correct" ? state.streak + 1 : 0)) return { status: id, type: e.type as "replay" | "take_back" };
    }
  }
  return null;
}

/** Affinité notionnelle d'un ennemi face aux étiquettes d'une carte. */
export function affinityOf(content: Content, enemyId: string, tags: string[]): "weak" | "resist" | null {
  const a = content.enemies[enemyId]?.affinities;
  if (!a || tags.length === 0) return null;
  if (a.weak.some((t) => tags.includes(t))) return "weak";
  if (a.resist.some((t) => tags.includes(t))) return "resist";
  return null;
}

/** Arrondi « à l'école » : au plus proche, la moitié vers le haut. */
const round = (x: number) => Math.floor(x + 0.5 + 1e-9);

export type DamageContext = {
  /** multiplicateur de la question (1 si aucune) */
  scale?: number;
  /** vrai pour une attaque (carte ou action ennemie) : les états comptent ; faux pour un effet passif */
  attack?: boolean;
  tags?: string[];
  /** la faiblesse notionnelle ne joue que si la réponse n'était pas fausse */
  allowWeak?: boolean;
};

/** Dégâts d'un coup avant blocage. Fonction pure : sert au calcul ET à l'affichage (cartes, intentions). */
export function computeDamage(content: Content, state: CombatState, base: number, source: Ref | null, target: Ref, ctx: DamageContext = {}): { amount: number; affinity: "weak" | "resist" | null } {
  let dmg = base;
  let affinity: "weak" | "resist" | null = null;
  const src = source === null ? undefined : fighter(state, source);
  const tgt = fighter(state, target);
  let mul = ctx.scale ?? 1;
  if (ctx.attack !== false) {
    if (src) { const m = statusModifiers(content, src, "attack_damage_dealt"); dmg += m.add; mul *= m.mul; }
    if (tgt) { const m = statusModifiers(content, tgt, "attack_damage_taken"); dmg += m.add; mul *= m.mul; }
  }
  if (source === "player" && typeof target === "number" && ctx.tags?.length) {
    const enemy = state.enemies.find((e) => e.uid === target);
    affinity = enemy ? affinityOf(content, enemy.id, ctx.tags) : null;
    if (affinity === "weak") {
      if (ctx.allowWeak === false) affinity = null;
      else mul *= relicStat(content, state.relics, "weak_affinity_multiplier", content.rules.affinity.weak_multiplier);
    } else if (affinity === "resist") mul *= content.rules.affinity.resist_multiplier;
  }
  return { amount: Math.max(0, round(dmg * mul)), affinity };
}

/** Ce que le bonus d'une carte ajoute en ce moment (« +1 par bonne réponse d'affilée »…). */
export function bonusOf(state: CombatState, e: CombatEffect, target?: Ref): number {
  if (!("bonus" in e) || !e.bonus) return 0;
  const b = e.bonus;
  const n = b.per === "streak" ? state.streak
    : b.per === "block" ? state.player.block
    : b.per === "played" ? state.played ?? 0
    : b.per === "energy" ? state.player.energy
    : b.per === "exhausted" ? state.exhaust.length
    : (b.on === "target" ? (target === undefined ? undefined : fighter(state, target)) : state.player)?.statuses[b.status!]?.stacks ?? 0;
  return Math.min(b.max, Math.floor(n / (b.every ?? 1)) * b.amount);
}
/** Les effets d'une carte, bonus ajoutés : la carte vaut ce qu'elle affiche quand on la joue. */
const withBonus = (state: CombatState, effects: CombatEffect[], target?: Ref): CombatEffect[] =>
  effects.map((e) => ("bonus" in e && e.bonus ? { ...e, amount: e.amount + bonusOf(state, e, target) } : e));

/** Blocage obtenu après modificateurs. */
export function computeBlock(content: Content, state: CombatState, base: number, target: Ref, scale = 1): number {
  const f = fighter(state, target);
  const m = f ? statusModifiers(content, f, "block_gained") : { add: 0, mul: 1 };
  return Math.max(0, round((base + m.add) * m.mul * scale));
}

// ── Application des effets ────────────────────────────────────────────────

type EffectContext = {
  source: Ref;
  /** ennemi visé par la carte */
  target?: Ref;
  attacker?: Ref;
  scale: number;
  attack: boolean;
  tags: string[];
  allowWeak: boolean;
  /** charges de l'état qui déclenche (pour per_stack) */
  stacks: number;
};

const over = (state: CombatState) => state.phase === "won" || state.phase === "lost";

function resolveTargets(state: CombatState, target: CombatTarget | undefined, ctx: EffectContext): Ref[] {
  switch (target ?? "self") {
    case "self": return [ctx.source];
    case "player": return ["player"];
    case "enemy": {
      const f = ctx.target !== undefined ? fighter(state, ctx.target) : undefined;
      return isAlive(f) ? [ctx.target!] : [];
    }
    case "all_enemies": case "allies": return livingEnemies(state).map((e) => e.uid);
    case "random_enemy": {
      const alive = livingEnemies(state);
      return alive.length ? [pick(state.rng, alive).uid] : [];
    }
    case "attacker": return ctx.attacker !== undefined && isAlive(fighter(state, ctx.attacker)) ? [ctx.attacker] : [];
  }
}

function checkEnd(state: CombatState, content: Content): void {
  if (over(state)) return;
  if (state.player.hp <= 0) {
    state.phase = "lost";
    state.log.push({ t: "end", result: "lost" });
  } else if (livingEnemies(state).length === 0) {
    state.phase = "won";
    fire(state, content, "combat_end", {});
    state.log.push({ t: "end", result: "won" });
  }
}

function loseHp(state: CombatState, content: Content, ref: Ref, amount: number): void {
  const f = fighter(state, ref);
  if (!isAlive(f) || amount <= 0) return;
  f.hp = Math.max(0, f.hp - amount);
  if (f.hp === 0 && typeof ref === "number") {
    f.block = 0;
    state.log.push({ t: "death", uid: ref });
    fire(state, content, "enemy_killed", {});
  }
  checkEnd(state, content);
}

function dealDamage(state: CombatState, content: Content, base: number, target: Ref, ctx: EffectContext): void {
  const f = fighter(state, target);
  if (!isAlive(f)) return;
  const { amount, affinity } = computeDamage(content, state, base, ctx.source, target, {
    scale: ctx.scale, attack: ctx.attack, tags: ctx.tags, allowWeak: ctx.allowWeak,
  });
  const blocked = Math.min(f.block, amount);
  f.block -= blocked;
  const lost = amount - blocked;
  state.log.push({ t: "damage", target, source: ctx.source, amount: lost, blocked, ...(affinity ? { affinity } : {}) });
  loseHp(state, content, target, lost);
  if (ctx.attack && !over(state)) fire(state, content, "attacked", { owner: target, attacker: ctx.source });
}

export function applyStatus(state: CombatState, content: Content, target: Ref, statusId: string, stacks: number): void {
  const f = fighter(state, target);
  const def = content.statuses[statusId];
  if (!isAlive(f) || !def) return;
  const cur = f.statuses[statusId];
  const total = (cur?.stacks ?? 0) + stacks;
  if (total <= 0) delete f.statuses[statusId];
  else {
    // un état posé pendant le tour des ennemis ne s'use pas à la fin de ce même tour
    const fresh = state.phase === "enemy" && def.decay?.at === "round_end" && !cur;
    f.statuses[statusId] = { stacks: total, ...(fresh || cur?.fresh ? { fresh: true } : {}) };
  }
  state.log.push({ t: "status", target, status: statusId, stacks });
}

function drawCards(state: CombatState, content: Content, count: number): void {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (state.hand.length >= content.rules.player.max_hand_size) break;
    if (state.draw.length === 0) {
      if (state.discard.length === 0) break;
      state.draw = shuffle(state.rng, state.discard);
      state.discard = [];
      state.log.push({ t: "shuffle" });
    }
    state.hand.push(state.draw.pop()!);
    drawn++;
  }
  if (drawn) state.log.push({ t: "draw", count: drawn });
}

function applyEffects(state: CombatState, content: Content, effects: CombatEffect[], ctx: EffectContext): void {
  const scaled = content.rules.quiz.scaled_effects as string[];
  for (const e of effects) {
    if (over(state)) return;
    const times = "per_stack" in e && e.per_stack ? ctx.stacks : 1;
    const scale = scaled.includes(e.type) ? ctx.scale : 1;
    switch (e.type) {
      case "damage":
        for (const t of resolveTargets(state, e.target, ctx)) {
          for (let h = 0; h < (e.hits ?? 1); h++) {
            if (over(state) || !isAlive(fighter(state, t))) break;
            dealDamage(state, content, e.amount * times, t, { ...ctx, scale });
          }
        }
        break;
      case "block":
        for (const t of resolveTargets(state, e.target, ctx)) {
          const f = fighter(state, t);
          if (!isAlive(f)) continue;
          const amount = computeBlock(content, state, e.amount * times, t, scale);
          f.block += amount;
          state.log.push({ t: "block", target: t, amount });
        }
        break;
      case "status":
        // après une erreur, certains états (les taches) sont posés en moins grand nombre, comme les dégâts
        for (const t of resolveTargets(state, e.target, ctx)) applyStatus(state, content, t, e.status, ctx.scale < 1 && content.rules.quiz.backlash.statuses.includes(e.status) ? Math.max(1, round(e.stacks * times * ctx.scale)) : e.stacks * times);
        break;
      case "heal":
        for (const t of resolveTargets(state, e.target, ctx)) {
          const f = fighter(state, t);
          if (!isAlive(f)) continue;
          const amount = Math.min(f.maxHp - f.hp, round(e.amount * times * scale));
          f.hp += amount;
          if (amount > 0) state.log.push({ t: "heal", target: t, amount });
        }
        break;
      case "lose_hp":
        for (const t of resolveTargets(state, e.target, ctx)) {
          state.log.push({ t: "damage", target: t, source: null, amount: e.amount * times, blocked: 0 });
          loseHp(state, content, t, e.amount * times);
        }
        break;
      case "draw":
        if (ctx.source === "player") drawCards(state, content, e.amount * times);
        break;
      case "energy":
        if (ctx.source === "player") {
          state.player.energy += e.amount * times;
          state.log.push({ t: "energy", amount: e.amount * times });
        }
        break;
      case "cleanse":
        for (const t of resolveTargets(state, e.target, ctx)) {
          for (const [id, st] of Object.entries({ ...fighter(state, t)?.statuses })) {
            if (content.statuses[id]?.kind === "debuff") applyStatus(state, content, t, id, -st.stacks);
          }
        }
        break;
      case "gold":
        state.gold += e.amount;
        state.log.push({ t: "gold", amount: e.amount });
        break;
      case "add_card":
        for (let i = 0; i < (e.count ?? 1) * times; i++) {
          const inst: CardInstance = { uid: state.nextUid++, id: e.card, upgraded: false };
          if (e.to === "hand" && state.hand.length < content.rules.player.max_hand_size) state.hand.push(inst);
          else if (e.to === "draw") state.draw.splice(nextInt(state.rng, 0, state.draw.length), 0, inst);
          else state.discard.push(inst);
          state.log.push({ t: "add_card", id: e.card, to: e.to });
        }
        break;
      case "exhaust_hand":
        for (let i = 0; i < e.amount && state.hand.length && !over(state); i++) {
          const c = state.hand.shift()!;
          state.log.push({ t: "exhaust", uid: c.uid, id: c.id });
          exile(state, content, c);
        }
        break;
      case "spend_energy": {
        const n = state.player.energy;
        state.player.energy = 0;
        if (n > 0) state.log.push({ t: "spend", what: "energy", amount: n });
        break;
      }
      case "spend_status": {
        const n = state.player.statuses[e.status]?.stacks ?? 0;
        delete state.player.statuses[e.status];
        if (n > 0) state.log.push({ t: "spend", what: e.status, amount: n });
        break;
      }
      case "replay": if (state.playing) state.playing.replays++; break;
      case "take_back": if (state.playing) state.playing.back = true; break;
    }
  }
}

/** Une carte quitte le combat. */
function exile(state: CombatState, content: Content, card: CardInstance): void {
  state.exhaust.push(card);
  if (!over(state)) fire(state, content, "card_exhausted", { cardType: content.cards[card.id]?.type });
}

// ── Déclencheurs (reliques et états) ──────────────────────────────────────

type TriggerName = NonNullable<StatusDef["triggers"]>[number]["on"];
type TriggerInfo = { owner?: Ref; attacker?: Ref; target?: Ref; cardType?: string; tags?: string[]; givesBlock?: boolean };
type TriggerDef = NonNullable<StatusDef["triggers"]>[number];

/** Événements propres à un combattant (les autres concernent le joueur). */
const OWNED: ReadonlySet<string> = new Set(["turn_start", "turn_end", "attacked"]);

/** Tout sauf « toutes les N fois », qui demande de compter. */
function conditionHolds(state: CombatState, key: string, trig: TriggerDef, info: TriggerInfo, streak = state.streak): boolean {
  const w = trig.when;
  if (!w) return true;
  if (w.streak_every !== undefined && (streak === 0 || streak % w.streak_every !== 0)) return false;
  if (w.once_per_turn && state.counters[`${key}:turn`] === state.turn) return false;
  if (w.turn !== undefined && state.turn !== w.turn) return false;
  if (w.card_type !== undefined && info.cardType !== w.card_type) return false;
  if (w.gives_block !== undefined && w.gives_block !== !!info.givesBlock) return false;
  if (w.tag !== undefined && !info.tags?.includes(w.tag)) return false;
  return true;
}
function conditionMet(state: CombatState, key: string, trig: TriggerDef, info: TriggerInfo): boolean {
  if (!conditionHolds(state, key, trig, info)) return false;
  const w = trig.when;
  if (!w) return true;
  if (w.once_per_turn) state.counters[`${key}:turn`] = state.turn;
  if (w.every !== undefined) {
    const n = (state.counters[key] ?? 0) + 1;
    state.counters[key] = n;
    if (n % w.every !== 0) return false;
  }
  return true;
}

function fire(state: CombatState, content: Content, on: TriggerName, info: TriggerInfo): void {
  const owner: Ref = info.owner ?? "player";
  const base = { target: info.target, attacker: info.attacker, scale: 1, attack: false, tags: [] as string[], allowWeak: false };
  // reliques : toujours du côté du joueur
  if (owner === "player") {
    for (const id of state.relics) {
      const triggers = content.relics[id]?.triggers ?? [];
      triggers.forEach((trig, i) => {
        if (trig.on !== on || (over(state) && on !== "combat_end")) return;
        if (!conditionMet(state, `relic:${id}:${i}`, trig, info)) return;
        state.log.push({ t: "relic", id });
        applyEffectsEvenIfOver(state, content, trig.effects, { ...base, source: "player", stacks: 1 }, on === "combat_end");
      });
    }
  }
  // états du combattant concerné
  const f = fighter(state, owner);
  if (!f || (!OWNED.has(on) && owner !== "player")) return;
  for (const [id, st] of Object.entries({ ...f.statuses })) {
    const triggers = content.statuses[id]?.triggers ?? [];
    triggers.forEach((trig, i) => {
      if (trig.on !== on || over(state) || !isAlive(f)) return;
      if (!conditionMet(state, `status:${owner}:${id}:${i}`, trig, info)) return;
      applyEffects(state, content, trig.effects, { ...base, source: owner, stacks: st.stacks });
    });
  }
}

/** Les effets de fin de combat (soin d'une relique…) s'appliquent alors que le combat est déjà gagné. */
function applyEffectsEvenIfOver(state: CombatState, content: Content, effects: CombatEffect[], ctx: EffectContext, force: boolean): void {
  if (!force) { applyEffects(state, content, effects, ctx); return; }
  const phase = state.phase;
  state.phase = "player";
  applyEffects(state, content, effects, ctx);
  state.phase = phase;
}

function decay(state: CombatState, content: Content, ref: Ref, at: "turn_start" | "turn_end" | "round_end"): void {
  const f = fighter(state, ref);
  if (!f) return;
  const frozen = ref === "player" ? null : frozenStatuses(state, content);
  for (const [id, st] of Object.entries(f.statuses)) {
    const d = content.statuses[id]?.decay;
    if (!d || d.at !== at || frozen?.has(id)) continue;
    if (st.fresh) { delete st.fresh; continue; }
    const left = d.amount === "all" ? 0 : st.stacks - d.amount;
    if (left <= 0) delete f.statuses[id];
    else st.stacks = left;
  }
}

// ── Intentions ennemies ───────────────────────────────────────────────────

function chooseNextMove(state: CombatState, content: Content, enemy: EnemyState): void {
  const p = enemyDef(content, enemy).pattern;
  const step = enemy.history.length;
  const opening = p.opening ?? [];
  let move: string;
  if (step < opening.length) move = opening[step]!;
  else if (p.type === "cycle") move = p.sequence[(step - opening.length) % p.sequence.length]!;
  else {
    const allowed = p.moves.filter((m) => {
      if (!m.max_repeat) return true;
      const last = enemy.history.slice(-m.max_repeat);
      return !(last.length === m.max_repeat && last.every((h) => h === m.move));
    });
    move = weightedPick(state.rng, allowed.length ? allowed : p.moves, (m) => m.weight).move;
  }
  enemy.history.push(move);
  enemy.next = move;
}

export type IntentKind = "attack" | "defend" | "buff" | "debuff";
export type Intent = { move: string; name: string; kinds: IntentKind[]; damage?: number; hits?: number };

/** Ce que l'ennemi s'apprête à faire, avec les dégâts réellement attendus (états compris). */
export function intentOf(state: CombatState, content: Content, enemy: EnemyState): Intent {
  const move = enemyDef(content, enemy).moves[enemy.next];
  if (!move) throw new Error(`action inconnue : ${enemy.id}.${enemy.next}`);
  const kinds = new Set<IntentKind>();
  let damage: number | undefined, hits: number | undefined;
  for (const e of move.effects) {
    if (e.type === "damage") {
      kinds.add("attack");
      if (damage === undefined) {
        damage = computeDamage(content, state, e.amount, enemy.uid, "player").amount;
        hits = e.hits ?? 1;
      }
    } else if (e.type === "block" || e.type === "heal") kinds.add("defend");
    else if (e.type === "status") kinds.add(content.statuses[e.status]?.kind === "debuff" ? "debuff" : "buff");
    else if (e.type === "add_card" || e.type === "lose_hp") kinds.add("debuff");
  }
  return { move: enemy.next, name: move.name, kinds: [...kinds], ...(damage !== undefined ? { damage, hits } : {}) };
}

// ── Déroulement ───────────────────────────────────────────────────────────

export type CombatSetup = {
  act: number;
  tier: Tier;
  encounter: string;
  enemies: string[];
  deck: CardInstance[];
  relics: string[];
  hp: number;
  maxHp: number;
  streak: number;
  rng: RngState;
  /** ce que la relecture en cours donne aux adversaires */
  foes?: { hpFactor: number; statuses: { status: string; stacks: number }[] };
};

export function startCombat(content: Content, setup: CombatSetup): CombatState {
  const rng = setup.rng;
  const deck = shuffle(rng, setup.deck.map((c) => ({ ...c })));
  // cartes « innate » : en haut de la pioche (donc à la fin du tableau)
  const innate = deck.filter((c) => resolveCard(content, c).keywords.has("innate"));
  const others = deck.filter((c) => !innate.includes(c));
  const state: CombatState = {
    act: setup.act, tier: setup.tier, encounter: setup.encounter,
    turn: 0, phase: "player",
    player: { hp: setup.hp, maxHp: setup.maxHp, block: 0, statuses: {}, energy: 0 },
    enemies: [],
    draw: [...others, ...innate], hand: [], discard: [], exhaust: [],
    relics: [...setup.relics],
    streak: setup.streak,
    counters: {}, gold: 0,
    nextUid: Math.max(0, ...setup.deck.map((c) => c.uid)) + 1,
    rng, log: [],
  };
  setup.enemies.forEach((id, i) => {
    const def = content.enemies[id];
    if (!def) throw new Error(`ennemi inconnu : ${id}`);
    const hp = Math.round(nextInt(rng, def.hp.min, def.hp.max) * (setup.foes?.hpFactor ?? 1));
    const enemy: EnemyState = { uid: i + 1, id, hp, maxHp: hp, block: 0, statuses: {}, history: [], next: "" };
    for (const s of [...(def.start_statuses ?? []), ...(setup.foes?.statuses ?? [])]) enemy.statuses[s.status] = { stacks: (enemy.statuses[s.status]?.stacks ?? 0) + s.stacks };
    state.enemies.push(enemy);
    chooseNextMove(state, content, enemy);
  });
  fire(state, content, "combat_start", {});
  beginPlayerTurn(state, content);
  return state;
}

function beginPlayerTurn(state: CombatState, content: Content): void {
  if (over(state)) return;
  state.turn++;
  state.phase = "player";
  state.played = 0;
  // au premier tour, on garde le blocage donné par les reliques de début de combat
  if (state.turn > 1 && !Object.keys(state.player.statuses).some((id) => content.statuses[id]?.keep_block)) state.player.block = 0;
  state.player.energy = relicStat(content, state.relics, "energy_per_turn", content.rules.player.energy_per_turn);
  state.log.push({ t: "turn", turn: state.turn });
  fire(state, content, "turn_start", { owner: "player" });
  decay(state, content, "player", "turn_start");
  if (over(state)) return;
  drawCards(state, content, relicStat(content, state.relics, "hand_size", content.rules.player.hand_size));
}

export type PlayCheck = { ok: true } | { ok: false; reason: "phase" | "not_in_hand" | "unplayable" | "energy" | "target" };

export function canPlay(state: CombatState, content: Content, uid: number, targetUid?: number): PlayCheck {
  if (state.phase !== "player") return { ok: false, reason: "phase" };
  const inst = state.hand.find((c) => c.uid === uid);
  if (!inst) return { ok: false, reason: "not_in_hand" };
  const card = resolveCard(content, inst);
  if (card.keywords.has("unplayable")) return { ok: false, reason: "unplayable" };
  if (card.cost > state.player.energy) return { ok: false, reason: "energy" };
  if (card.def.target === "enemy" && targetUid !== undefined && !isAlive(fighter(state, targetUid))) return { ok: false, reason: "target" };
  return { ok: true };
}

/**
 * Joue une carte. `outcome` est l'issue de la question posée par l'interface
 * (« none » si la carte n'en pose pas). La carte agit TOUJOURS : une erreur
 * l'affaiblit (Contre-coup), elle ne l'annule pas.
 */
export function playCard(state: CombatState, content: Content, uid: number, targetUid: number | undefined, outcome: QuizOutcome): QuizResolution {
  const check = canPlay(state, content, uid, targetUid);
  if (!check.ok) throw new Error(`carte injouable (${check.reason})`);
  const inst = state.hand.find((c) => c.uid === uid)!;
  const card = resolveCard(content, inst);
  let target: number | undefined = targetUid;
  if (card.def.target === "enemy" && target === undefined) {
    const alive = livingEnemies(state);
    if (alive.length !== 1) throw new Error("carte injouable (target)");
    target = alive[0]!.uid;
  }
  const quiz = needsQuiz(content, card.def);
  const free = outcome === "hinted" ? freeHint(state, content) : null;
  if (free) { applyStatus(state, content, "player", free, -1); outcome = "correct"; }
  const res = resolveQuiz(content.rules, state.streak, quiz ? outcome : "none", quizModifiers(content, state.relics));
  if (quiz && outcome === "none") throw new Error("cette carte pose une question : issue attendue (correct, hinted ou wrong)");

  // bonus lus AVANT que la réponse ne change quoi que ce soit : la carte vaut ce qu'elle affichait
  const effects = withBonus(state, card.effects, target), combo = withBonus(state, card.combo, target);

  state.player.energy -= card.cost;
  state.hand.splice(state.hand.indexOf(inst), 1);
  state.streak = res.streak;
  state.log.push({ t: "card", uid, id: inst.id, outcome: res.outcome, multiplier: res.multiplier, label: res.label, streak: res.streak });

  const info: TriggerInfo = { target, cardType: card.def.type, tags: card.def.tags, givesBlock: effects.some((e) => e.type === "block") };
  const playing = (state.playing = { replays: 0, back: false });
  if (res.outcome === "correct") fire(state, content, "answer_correct", info);
  if (res.outcome === "wrong") fire(state, content, "answer_wrong", info);
  delete state.playing;
  if (playing.back) {
    state.player.energy += card.cost;
    state.hand.push(inst);
    state.log.push({ t: "take_back", id: inst.id });
    checkEnd(state, content);
    return res;
  }

  const ctx: EffectContext = {
    source: "player", target, scale: res.multiplier, attack: true,
    tags: card.def.tags, allowWeak: res.outcome !== "wrong", stacks: 1,
  };
  for (let i = 0; i <= playing.replays && !over(state); i++) {
    if (i > 0) state.log.push({ t: "replay", id: inst.id });
    applyEffects(state, content, effects, ctx);
    if (res.combo) applyEffects(state, content, combo, ctx);
  }
  state.played = (state.played ?? 0) + 1;
  if (!over(state)) fire(state, content, "card_played", info);

  // où va la carte : un Pouvoir reste en jeu (il quitte les piles), sinon défausse ou exil
  if (card.def.type !== "power") {
    if (card.keywords.has("exhaust")) exile(state, content, inst);
    else state.discard.push(inst);
  }
  checkEnd(state, content);
  return res;
}

/** Utilise un objet à usage unique : ni encre, ni question. Ses effets sont fixes (les états ne changent pas ses dégâts). */
export function playSupply(state: CombatState, content: Content, id: string, targetUid?: number): void {
  const def = content.supplies[id];
  if (!def || state.phase !== "player") throw new Error("objet inutilisable");
  const target = def.target !== "enemy" ? undefined : targetUid ?? (livingEnemies(state).length === 1 ? livingEnemies(state)[0]!.uid : undefined);
  if (def.target === "enemy" && (target === undefined || !isAlive(fighter(state, target)))) throw new Error("objet inutilisable (target)");
  state.log.push({ t: "supply", id });
  applyEffects(state, content, def.effects, { source: "player", target, scale: 1, attack: false, tags: [], allowWeak: false, stacks: 1 });
  checkEnd(state, content);
}

/** Fin du tour du joueur, puis tour des ennemis, puis début du tour suivant. */
export function endTurn(state: CombatState, content: Content): void {
  if (state.phase !== "player") return;
  fire(state, content, "turn_end", { owner: "player" });
  decay(state, content, "player", "turn_end");
  if (over(state)) return;

  const kept: CardInstance[] = [];
  const gone: CardInstance[] = [];
  for (const c of state.hand) {
    const k = resolveCard(content, c).keywords;
    if (k.has("retain")) kept.push(c);
    else if (k.has("ethereal")) gone.push(c);
    else state.discard.push(c);
  }
  state.hand = kept;
  for (const c of gone) exile(state, content, c);
  if (over(state)) return;

  state.phase = "enemy";
  for (const enemy of [...state.enemies]) {
    if (state.phase !== "enemy") break;
    if (!isAlive(enemy)) continue;
    enemy.block = 0;
    fire(state, content, "turn_start", { owner: enemy.uid });
    decay(state, content, enemy.uid, "turn_start");
    if (!isAlive(enemy) || state.phase !== "enemy") continue;
    const move = enemyDef(content, enemy).moves[enemy.next]!;
    state.log.push({ t: "enemy_move", uid: enemy.uid, move: enemy.next });
    applyEffects(state, content, move.effects, { source: enemy.uid, scale: 1, attack: true, tags: [], allowWeak: false, stacks: 1 });
    if (!isAlive(enemy) || state.phase !== "enemy") continue;
    fire(state, content, "turn_end", { owner: enemy.uid });
    decay(state, content, enemy.uid, "turn_end");
    if (isAlive(enemy)) chooseNextMove(state, content, enemy);
  }
  if (state.phase !== "enemy") return;
  decay(state, content, "player", "round_end");
  for (const e of state.enemies) decay(state, content, e.uid, "round_end");
  beginPlayerTurn(state, content);
}

/** Vide le journal (l'interface l'appelle après avoir joué les animations). */
export function drainLog(state: CombatState): CombatEvent[] {
  return state.log.splice(0, state.log.length);
}

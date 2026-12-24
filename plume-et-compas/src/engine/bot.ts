// Joueur automatique très simple : sert aux tests (une partie entière ne doit
// jamais planter) et à l'équilibrage (src/scripts/simulate.ts). Il ne connaît
// aucune carte : il lit les effets comme le moteur.

import { asks } from "../schemas/events.ts";
import type { Content } from "../content/types.ts";
import { canPlay, intentOf, livingEnemies, needsQuiz, resolveCard } from "./combat.ts";
import type { QuizOutcome } from "./quiz.ts";
import { nextFloat, pick } from "./rng.ts";
import type { RngState } from "./rng.ts";
import {
  campfireRest, campfireRevise, combatEndTurn, combatPlay, combatUseSupply, copyableCards, drawExercise, drawLock, enterNode, eventChoiceAvailable, eventChoose,
  proceed, reachable, recordAnswer, removableCards, resolvePending, shopBuyCard, shopBuyRelic, shopBuySupply, upgradableCards,
} from "./run.ts";
import type { RunState } from "./run.ts";

export type BotOptions = {
  /** probabilité de bonne réponse (0 à 1) */
  accuracy: number;
  /** probabilité de demander l'indice avant de répondre */
  hintRate?: number;
  rng: RngState;
  maxSteps?: number;
};

function answer(run: RunState, content: Content, tags: string[], opts: BotOptions, lock?: string): Exclude<QuizOutcome, "none"> {
  const ex = lock ? drawLock(run, content, lock) : drawExercise(run, content, tags);
  const hinted = nextFloat(opts.rng) < (opts.hintRate ?? 0);
  const ok = nextFloat(opts.rng) < opts.accuracy;
  const outcome = !ok ? "wrong" : hinted ? "hinted" : "correct";
  if (ex) recordAnswer(run, ex, outcome);
  return outcome;
}

/** Joue un pas (une carte, une fin de tour, un choix…). Renvoie false quand la partie est finie. */
export function botStep(run: RunState, content: Content, opts: BotOptions): boolean {
  if (run.pending.length) {
    const p = run.pending[0]!;
    if (p.kind === "supply") { resolvePending(run, content, null); return true; }
    if (p.kind === "card_reward" || p.kind === "relic_choice") resolvePending(run, content, 0);
    else if (p.kind === "copy_card") resolvePending(run, content, pick(opts.rng, copyableCards(run, content)).uid);
    else if (p.kind === "upgrade_card") resolvePending(run, content, upgradableCards(run, content)[0]?.uid ?? null);
    else resolvePending(run, content, nextFloat(opts.rng) < 0.5 ? removableCards(run)[0]?.uid ?? null : null);
    return true;
  }
  const s = run.screen;
  switch (s.kind) {
    case "victory": case "defeat": return false;
    case "map": enterNode(run, content, pick(opts.rng, reachable(run))); return true;
    case "reward": proceed(run, content); return true;
    case "event": {
      if (s.result) { proceed(run, content); return true; }
      const ev = content.events[s.event]!;
      const options = ev.choices.map((c, i) => ({ c, i })).filter(({ c }) => eventChoiceAvailable(run, c));
      const { c, i } = pick(opts.rng, options);
      eventChoose(run, content, i, asks(c) ? answer(run, content, c.quiz ? [c.quiz.theme] : [], opts, c.code) : undefined);
      return true;
    }
    case "shop": {
      const card = s.cards.findIndex((it) => !it.sold && it.price <= run.gold);
      const relic = s.relics.findIndex((it) => !it.sold && it.price <= run.gold);
      if (relic >= 0) shopBuyRelic(run, content, relic);
      else if (card >= 0 && run.deck.length < 25) shopBuyCard(run, card);
      else if (!run.supplies.length && s.supplies.some((it) => !it.sold && it.price <= run.gold)) shopBuySupply(run, content, s.supplies.findIndex((it) => !it.sold && it.price <= run.gold));
      else proceed(run, content);
      return true;
    }
    case "campfire": {
      if (s.done) { proceed(run, content); return true; }
      if (run.hp < run.maxHp * 0.6 || !campfireRevise(run, content)) campfireRest(run, content);
      return true;
    }
    case "combat": {
      const combat = s.combat;
      const incoming = livingEnemies(combat).reduce((sum, e) => {
        const it = intentOf(combat, content, e);
        return sum + (it.damage ?? 0) * (it.hits ?? 1);
      }, 0);
      // objets à usage unique : gardés pour les adversaires coriaces ou les moments difficiles
      const hurt = combat.player.hp < combat.player.maxHp * 0.5;
      if (combat.tier !== "normal" || hurt || run.supplies.length >= content.rules.supplies.slots) {
        const i = run.supplies.findIndex((id) => { const fx = content.supplies[id]!.effects; return fx.some((e) => e.type === "heal") ? hurt : fx.some((e) => e.type === "block" || e.type === "cleanse") ? incoming > combat.player.block + 6 : true; });
        if (i >= 0) { combatUseSupply(run, content, i, livingEnemies(combat)[0]?.uid); return true; }
      }
      const needBlock = incoming > combat.player.block;
      const playable = combat.hand.filter((c) => canPlay(combat, content, c.uid).ok);
      // priorité : pouvoirs, puis blocage si l'on va prendre des coups, puis attaques, puis le reste
      const harmful = (id: string) => (content.statuses[id]?.triggers ?? []).some((t) => t.effects.some((e) => e.type === "lose_hp"));
      const wantsBlock = combat.hand.some((c) => resolveCard(content, c).effects.some((e) => "bonus" in e && e.bonus?.per === "block"));
      const score = (uid: number): number => {
        const card = resolveCard(content, combat.hand.find((c) => c.uid === uid)!);
        if (card.def.type === "power") return 4;
        const blocks = card.effects.some((e) => e.type === "block");
        if (blocks) return needBlock ? 3 : wantsBlock ? 2.5 : 0;
        if (card.def.type === "attack") return 2;
        if (card.effects.some((e) => e.type === "status" && e.target !== "self" && harmful(e.status))) return 2.2;
        return 1;
      };
      const best = playable.map((c) => ({ c, s: score(c.uid) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s)[0];
      if (!best) { combatEndTurn(run, content); return true; }
      const card = resolveCard(content, best.c);
      const target = [...livingEnemies(combat)].sort((a, b) => a.hp + a.block - (b.hp + b.block))[0]?.uid;
      const outcome = needsQuiz(content, card.def) ? answer(run, content, card.def.tags, opts) : "none";
      combatPlay(run, content, best.c.uid, card.def.target === "enemy" ? target : undefined, outcome);
      return true;
    }
  }
}

/** Joue une partie jusqu'au bout. */
export function botPlay(run: RunState, content: Content, opts: BotOptions): { steps: number; finished: boolean } {
  const max = opts.maxSteps ?? 20000;
  let steps = 0;
  while (steps < max && botStep(run, content, opts)) steps++;
  return { steps, finished: run.screen.kind === "victory" || run.screen.kind === "defeat" };
}

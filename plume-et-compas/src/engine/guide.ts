// Combat d'entraînement du guide : un ennemi, une main et une pioche fixes
// (guide.json), pour que chaque étape montre exactement ce qu'elle annonce.
// Il se joue dans une partie à part, qui n'est ni comptée ni enregistrée.

import type { Content } from "../content/types.ts";
import type { Level } from "../schemas/common.ts";
import { startCombat } from "./combat.ts";
import type { QuizHistory } from "./quiz.ts";
import { newRun } from "./run.ts";
import type { RunState } from "./run.ts";

export function guidedRun(content: Content, opts: { seed: string; level: Level; quiz?: QuizHistory; deck?: string }): RunState {
  const { fight } = content.guide;
  const run = newRun(content, opts);
  let uid = 1;
  const cards = (ids: string[]) => ids.map((id) => ({ uid: uid++, id, upgraded: false }));
  const hand = cards(fight.hand), draw = cards(fight.draw);
  run.relics = [];
  run.deck = [...hand, ...draw];
  run.nextUid = uid;
  const combat = startCombat(content, {
    act: 1, tier: "normal", encounter: "guide", enemies: [fight.enemy], deck: run.deck, relics: [],
    hp: run.hp, maxHp: run.maxHp, streak: 0, rng: run.rng.combat,
  });
  combat.hand = hand.map((c) => ({ ...c }));
  combat.draw = draw.map((c) => ({ ...c })).reverse(); // on pioche par la fin
  const foe = combat.enemies[0]!;
  foe.hp = foe.maxHp = fight.hp;
  foe.next = fight.move;
  foe.history = [fight.move];
  const node = Object.keys(run.map.nodes)[0]!;
  run.position = node;
  run.screen = { kind: "combat", node, combat };
  return run;
}

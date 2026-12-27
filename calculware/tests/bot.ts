// Joueur automatique : répond juste ou faux à volonté, pour jouer des parties entières dans les tests.

import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";
import type { Answer } from "../src/engine/judge.ts";
import { solve } from "../src/engine/math/solve.ts";
import { asked, step } from "../src/engine/run.ts";
import type { Effect, RunConfig, RunEvent, RunState, Step } from "../src/engine/run.ts";
import type { Preset } from "../src/schemas/math-presets.ts";
import type { Microgame } from "../src/schemas/microgames.ts";

export const content = validateContent(readRawContent()).content!;

export const config = (over: Partial<RunConfig> = {}): RunConfig => ({
  mode: "story", target: { kind: "character", id: "tata-tartine" }, level: "3e", seed: "test", modifiers: [],
  tempo_cap: "libre", correction: "normale", visual_aids: true, seen: [], recent: [], difficulty: "normal", pranks: true, day: null, ...over,
});

export function rightAnswer(mg: Microgame, p: Preset): Answer {
  const s = solve(mg, p.params);
  return s.kind === "number" ? { kind: "value", value: s.value } : s.kind === "labels" ? { kind: "labels", labels: s.labels } : s.kind === "point" ? { kind: "point", ...s.at } : { kind: "bins", bins: s.bins };
}
export function wrongAnswer(mg: Microgame, p: Preset, choices: string[]): Answer {
  const s = solve(mg, p.params);
  if (s.kind === "number") return { kind: "value", value: s.value + (p.tolerance ?? 1) * 3 + 1 };
  if (s.kind === "point") return { kind: "point", x: s.at.x + 1, y: s.at.y };
  if (mg.mechanic_type === "tug") return { kind: "labels", labels: choices };
  if (mg.validator_rule.check === "mirror") return { kind: "labels", labels: ["99;99"] };
  if (mg.validator_rule.check === "sum_to") return { kind: "labels", labels: choices };
  if (s.kind === "bins") return { kind: "bins", bins: [...s.bins.slice(1), s.bins[0]!] };
  if (mg.validator_rule.check === "order") return { kind: "labels", labels: [...s.labels].reverse() };
  return { kind: "labels", labels: [choices.find((c) => !s.labels.includes(c))!] };
}
export function answerTo(s: RunState, right: boolean): Answer {
  const { mg, preset: p } = asked(content, s);
  return right ? rightAnswer(mg, p) : wrongAnswer(mg, p, s.current.choices);
}

export class Game {
  state: RunState;
  effects: Effect[];
  constructor(start: Step) { this.state = start.state; this.effects = [...start.effects]; }
  send(event: RunEvent): this {
    const next = step(content, this.state, event);
    this.state = next.state;
    this.effects.push(...next.effects);
    return this;
  }
  /** Passe les écrans jusqu'à la prochaine question (ou la fin). */
  toQuestion(): this {
    for (let i = 0; i < 10 && this.state.stage.id !== "playing" && this.state.stage.id !== "over"; i++) this.send({ type: "continue" });
    return this;
  }
  answer(right: boolean): this { return this.toQuestion().send({ type: "answer", answer: answerTo(this.state, right) }); }
  /** Joue toute la manche (toutes les questions d'un boss). */
  round(right: boolean): this {
    this.toQuestion();
    const n = this.state.round;
    while (this.state.round === n && ["playing", "boss_slip"].includes(this.state.stage.id)) this.answer(right);
    return this;
  }
  finish(play: (s: RunState) => boolean): this {
    for (let i = 0; i < 2000 && this.toQuestion().state.stage.id !== "over"; i++) this.answer(play(this.state));
    return this;
  }
  of<T extends Effect["type"]>(type: T): Extract<Effect, { type: T }>[] { return this.effects.filter((e): e is Extract<Effect, { type: T }> => e.type === type); }
}

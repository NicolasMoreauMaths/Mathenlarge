import assert from "node:assert/strict";
import { loadContent } from "../src/content/load.ts";
import { validateContent } from "../src/content/validate.ts";
import type { Content } from "../src/content/validate.ts";
import { createEngine } from "../src/engine/engine.ts";
import type { Engine } from "../src/engine/engine.ts";
import type { Decisions, RunState } from "../src/schemas/index.ts";

const { content } = validateContent(loadContent());
assert.ok(content, "banques non valables");
export const engine = createEngine(content);
/** Les quatre cafés, sans le kiosque du début */
export const CAFES = engine.content.scenarios.filter((s) => !s.prologue);
/** Un moteur aux données modifiées, pour isoler une règle */
export function engineWith(change: (c: Content) => void): Engine { const c = structuredClone(content!); change(c); return createEngine(c); }
/** Tout est ouvert dès le premier jour : pour les règles qui ne parlent pas du chemin */
const open = (c: Content) => { for (const s of c.scenarios) { s.path = null; s.before_path = null; } };
export const wide = engineWith(open);
/** Tout ouvert, sans évènement ni hasard sur l'affluence */
export const calm = (more: (c: Content) => void = () => {}) => engineWith((c) => {
  open(c); c.rules.demand.noise_percent = 0;
  for (const s of c.scenarios) s.events = { daily_chance_percent: 0, pool: [], scripted: [] };
  more(c);
});
export function freeze<T>(x: T): T { if (typeof x === "object" && x !== null && !Object.isFrozen(x)) { Object.freeze(x); Object.values(x).forEach(freeze); } return x; }
/** Joue un jour avec les décisions par défaut, complétées */
export const day = (e: Engine, s: RunState, d: Partial<Decisions> = {}) => e.stepDay(freeze(s), { ...e.defaultDecisions(s), ...d }, e.dayRng(s));
/** De quoi servir tout le monde une journée */
export const plenty = (e: Engine, s: RunState): Decisions["orders"] => Object.fromEntries(e.usedIngredients(s).map((id) => [id, 12]));
export const near = (a: number, b: number, gap = 0.011) => assert.ok(Math.abs(a - b) <= gap, `${a} au lieu de ${b}`);

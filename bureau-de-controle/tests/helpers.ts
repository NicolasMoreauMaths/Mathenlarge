// Contenu fictif et figé : les tests du moteur ne dépendent pas des vraies banques.

import assert from "node:assert/strict";
import type { Content } from "../src/content/types.ts";
import { currentDossier, stamp, tick } from "../src/engine/day.ts";
import type { Level } from "../src/schemas/common.ts";
import type { Directive } from "../src/schemas/directives.ts";
import { StoryFile } from "../src/schemas/story.ts";
import type { Dossier } from "../src/schemas/dossiers.ts";
import type { Career, DayState, StampInput } from "../src/schemas/save.ts";

export function copy(id: string, level: Level, code: string | null, tags = [code ?? "RED"]): Dossier {
  const base = {
    id, theme: "test", level, difficulty: 1, student_alias: "Copie #T-01", directive_tags: tags, prompt: "énoncé",
    lines: [{ id: "l1", text: "un" }, { id: "l2", text: "deux" }, { id: "l3", text: "trois" }], explanation: "explication",
  };
  return code
    ? { ...base, is_valid: false, fault_line_id: "l2", fault_code: code }
    : { ...base, is_valid: true, fault_line_id: null, fault_code: "VALID_COPY" };
}

const day = (n: number, codes: string[], extra: Partial<Directive> = {}): Directive => ({
  day: n, title: "titre", briefing: "consigne", active_fault_codes: codes, dossier_count: 5,
  reason_required: false, second_look: false, reward_per_valid: 10, penalty_per_error: 4, bonus_exact_reason: 3, ...extra,
});

/** Jour 1 : RED. Jour 2 : + BLUE et GREEN (GREEN n'existe qu'en 3e), motif obligatoire, 60 s. */
export function fakeContent(): Content {
  const code = (c: string, levels: Level[]) => ({ code: c, label: c, category: "test", short_hint: "mémo", level_hints: [], levels });
  const all: Level[] = ["5e", "4e", "3e"];
  const make = (prefix: string, level: Level, n: number, c: string | null, tags?: string[]) =>
    Array.from({ length: n }, (_, i) => copy(`${prefix}-${i + 1}`, level, c, tags));
  const story = StoryFile.parse({
    version: 1, intro: [{ picture: "office", title: "i", text: "i" }], goal: { label: "b", item: "b", note: "n", price: 10, count: 2 }, project: { label: "p", target: 6 },
    people: [], mornings: [], briefs: [], letters: [], encounters: [], endings: [{ id: "fin", title: "fin", picture: "rebuild", text: "fin", hint: "h" }], epilogue: [],
  });
  return {
    faultCodes: Object.fromEntries([code("RED", all), code("BLUE", all), code("GREEN", ["3e"]), code("VALID_COPY", all)].map((c) => [c.code, c])),
    mix: { min_valid_share: 0.4, max_valid_share: 0.6 },
    minBalance: 0,
    directives: [day(1, ["RED"]), day(2, ["RED", "BLUE", "GREEN"], { reason_required: true, time_limit_sec: 60 })],
    banks: [],
    texts: {} as Content["texts"],
    visitors: { souvenirs: [] } as unknown as Content["visitors"],
    household: { version: 1, start_money: 0, max_debt: 0, family: [], situations: [], expenses: [], events: [] },
    // rien à acheter : pas de soirée, sauf dans les tests qui en parlent
    story: { ...story, goal: { ...story.goal, count: 0 } },
    achievements: [],
    dossiers: [
      ...make("ok-red", "5e", 6, null), ...make("ok-blue", "5e", 4, null, ["BLUE"]), ...make("ok-3e", "3e", 4, null, ["GREEN"]),
      ...make("red", "5e", 6, "RED"), ...make("blue", "5e", 4, "BLUE"), ...make("green", "3e", 4, "GREEN"),
    ],
  };
}

/** Le bon geste, complet (motif et ligne). */
export const perfect = (d: Dossier): StampInput =>
  d.is_valid ? { stamp: "approve" } : { stamp: "reject", reason: d.fault_code, line_id: d.fault_line_id };
/** Le mauvais tampon. */
export const wrong = (d: Dossier, reason: string): StampInput => (d.is_valid ? { stamp: "reject", reason, line_id: d.lines[0]!.id } : { stamp: "approve" });

/** Joue la journée jusqu'au bout (ou `limit` copies) avec une stratégie. */
export function play(content: Content, state: DayState, strategy: (d: Dossier) => StampInput, limit = Infinity): DayState {
  for (let i = 0; i < limit; i++) {
    const d = currentDossier(content, state);
    if (!d) break;
    const out = stamp(content, state, strategy(d));
    assert.ok(out.ok, "tampon refusé");
    state = out.state;
  }
  return state;
}

export const withToday = (c: Career, f: (s: DayState) => DayState): Career => ({ ...c, current: f(c.current!) });
export const expire = (s: DayState): DayState => tick(s, 10 ** 9);

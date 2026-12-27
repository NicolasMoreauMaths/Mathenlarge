// Le fil rouge : où en est le chantier, qui se présente, ce que changent les
// choix, et quelle fin attend le joueur. Tout le reste vient de story.json.

import type { Content } from "../content/types.ts";
import type { Career } from "../schemas/save.ts";
import type { Choice, Condition, Encounter, Ending, StoryFile } from "../schemas/story.ts";
import { applyPay, isDayOver, netPay } from "./day.ts";
import { isHalf } from "./verdict.ts";
import { nextInt, rngFromSeed, shuffle } from "./rng.ts";

export type Progress = { pieces: number; target: number; done: boolean; goal: number; count: number; rate: number; serene: boolean };

/** État de l'histoire, journée en cours comprise (sauf entraînement). */
export function progressOf(content: Content, c: Career): Progress {
  const days = c.history.filter((h) => h.counted);
  const today = c.current && c.current.day === c.next_day ? c.current.stamped : [];
  // une copie fausse refusée, même à la mauvaise ligne, n'ira pas au chantier : la pièce est bonne
  const right = days.reduce((n, d) => n + d.correct + d.half, 0) + today.filter((r) => r.correct || isHalf(r)).length;
  const treated = days.reduce((n, d) => n + d.treated, 0) + today.length;
  const pieces = Math.max(0, right + c.story.extra), { project, goal } = content.story;
  return {
    pieces, target: project.target, done: pieces >= project.target, goal: c.home.goal, count: goal.count,
    rate: treated ? (100 * right) / treated : 0, serene: !c.home.situations.length && !c.home.debt,
  };
}

const agrees = (flags: string[], x: { needs: string[]; unless: string[] }) => x.needs.every((f) => flags.includes(f)) && !x.unless.some((f) => flags.includes(f));

export function holds(content: Content, c: Career, x: Condition): boolean {
  const p = progressOf(content, c);
  return agrees(c.story.flags, x)
    && p.rate >= (x.min_rate ?? 0)
    && (x.project === undefined || (x.project === "done") === p.done)
    && p.goal >= (x.min_goal ?? 0) && p.goal <= (x.max_goal ?? Infinity)
    && (x.serene === undefined || x.serene === p.serene);
}

/** Dans un tirage, une seule rencontre est retenue pour toute la partie. */
function drawn(content: Content, c: Career, e: Encounter): boolean {
  if (!e.draw) return true;
  const all = content.story.encounters.filter((x) => x.draw === e.draw);
  return all[nextInt(rngFromSeed(c.seed, `tirage:${e.draw}:${c.story.tries}`), 0, all.length - 1)] === e;
}

/** Qui se présente maintenant, avant la prochaine copie ou après la dernière ? Jamais pendant un entraînement. */
export function encounterNow(content: Content, c: Career): Encounter | null {
  const today = c.current;
  if (!today || today.day !== c.next_day) return null;
  const over = isDayOver(today);
  return content.story.encounters.find((e) => e.day === today.day && !c.story.met.includes(e.id)
    && (over ? e.before === undefined : e.before === today.stamped.length + 1) && drawn(content, c, e) && holds(content, c, e)) ?? null;
}

/** Visiteurs pris par une rencontre ce jour-là : ils n'apportent pas aussi une copie. */
export const busyVisitors = (content: Content, day: number): string[] => content.story.encounters.filter((e) => e.day === day).map((e) => e.who);

/** Argent disponible en pleine journée. */
export const pocket = (content: Content, c: Career): number =>
  applyPay(c.balance, c.current ? netPay(c.current.stamped) + c.current.extra : 0, content.minBalance);

export type Option = { choice: Choice; affordable: boolean };
export const optionsOf = (content: Content, c: Career, e: Encounter): Option[] =>
  e.choices.filter((x) => agrees(c.story.flags, x)).map((choice) => ({ choice, affordable: choice.money >= 0 || pocket(content, c) + choice.money >= content.minBalance }));

export function choose(content: Content, c: Career, e: Encounter, choice: Choice): Career {
  if (!c.current || encounterNow(content, c) !== e) throw new Error(`rencontre « ${e.id} » impossible maintenant`);
  if (!optionsOf(content, c, e).some((o) => o.choice === choice && o.affordable)) throw new Error("choix impossible");
  const { flags, met, extra } = c.story;
  return {
    ...c,
    current: { ...c.current, extra: c.current.extra + choice.money },
    story: {
      ...c.story, met: [...met, e.id], choices: { ...c.story.choices, [e.id]: e.choices.indexOf(choice) }, extra: extra + choice.pieces,
      flags: [...flags.filter((f) => !choice.clears.includes(f) && !choice.sets.includes(f)), ...choice.sets],
    },
  };
}

/** Une photo du tableau de souvenirs ; `cell` : sa place sur la planche, une image par choix dans l'ordre de story.json. */
export type Memory = { id: string; title: string; day: number; text: string; cell: number };
export function memoryOf(content: Content, e: Encounter, n: number): Memory | null {
  const { encounters } = content.story, choice = e.choices[n];
  return choice ? { id: e.id, title: e.title, day: e.day, text: choice.memory, cell: encounters.slice(0, encounters.indexOf(e)).reduce((k, x) => k + x.choices.length, n) } : null;
}
/** Les souvenirs de la partie, dans l'ordre des rencontres. */
export const memoriesOf = (content: Content, c: Career): Memory[] =>
  c.story.met.flatMap((id) => { const e = content.story.encounters.find((x) => x.id === id), n = c.story.choices[id]; return (e && n !== undefined && memoryOf(content, e, n)) || []; });

export type Morning = { day: number; front: StoryFile["mornings"][number] | null; letter: string | null; briefs: string[] };

export function morningOf(content: Content, c: Career, day: number): Morning {
  const { mornings, letters, briefs } = content.story;
  const first = <T extends Condition & { day: number }>(list: T[]) => list.find((x) => x.day === day && holds(content, c, x)) ?? null;
  // la même pioche toute la semaine : une brève ne revient pas
  const deck = shuffle(rngFromSeed(c.seed, `breves:${c.story.tries}`), [...briefs]);
  return { day, front: first(mornings), letter: first(letters)?.text ?? null, briefs: deck.slice(2 * (day - 1), 2 * day) };
}

export type Outcome = { ending: Ending; epilogue: string[] };

/** La fin de la partie, ou null tant qu'il reste une journée ou une soirée. */
export function outcomeOf(content: Content, c: Career): Outcome | null {
  if (c.next_day <= content.directives.length || c.evening !== null) return null;
  const { endings, epilogue } = content.story;
  return { ending: endings.find((x) => holds(content, c, x)) ?? endings.at(-1)!, epilogue: epilogue.filter((x) => holds(content, c, x)).map((x) => x.text) };
}

// La carrière d'un inspecteur : jours débloqués, solde, copies déjà vues.

import type { Content } from "../content/types.ts";
import type { Directive } from "../schemas/directives.ts";
import { newHome, newStory } from "../schemas/save.ts";
import type { Career, DaySummary } from "../schemas/save.ts";
import { directiveOf, isDayOver, summarize } from "./day.ts";
import { eveningOf, hasEvening } from "./evening.ts";
import { drawPile } from "./pile.ts";
import { randomSeed, rngFromSeed } from "./rng.ts";

export type CareerOptions = Pick<Career, "level"> & Partial<Pick<Career, "seed" | "mode" | "strict">> & { /** une fin a déjà été vue */ returning?: boolean };

export function newCareer(content: Content, options: CareerOptions): Career {
  return {
    version: 1,
    seed: options.seed || randomSeed(),
    level: options.level,
    mode: options.mode ?? "bureau",
    strict: options.strict ?? false,
    next_day: 1,
    balance: Math.max(content.minBalance, content.household.start_money),
    seen: [],
    history: [],
    current: null,
    home: newHome(),
    evening: null,
    story: { ...newStory(), flags: options.returning && content.story.returning ? [content.story.returning] : [] },
    checkpoints: [],
  };
}

/** Tous les jours prévus sont faits. (Si on ajoute des jours plus tard, la carrière reprend.) */
export const isCareerOver = (content: Content, c: Career): boolean => c.next_day > content.directives.length;

const timeLimit = (directive: Directive, mode: Career["mode"]): number | null =>
  mode === "zen" || !directive.time_limit_sec ? null : directive.time_limit_sec * 1000;

/** Passe du mode bureau au mode zen, ou l'inverse, même en pleine journée. */
export function setMode(content: Content, c: Career, mode: Career["mode"]): Career {
  const today = c.current;
  return { ...c, mode, current: today && { ...today, time_limit_ms: timeLimit(directiveOf(content, today.day), mode) } };
}

/** Ouvre le prochain jour, ou en rejoue un déjà fait. Rouvrir un jour abandonné redonne la même pile. */
export function openDay(content: Content, c: Career, day = c.next_day): Career {
  if (day > c.next_day) throw new Error(`jour ${day} pas encore débloqué`);
  if (day === c.next_day && c.evening !== null) throw new Error(`la soirée du jour ${c.evening} n'est pas réglée`);
  const directive = directiveOf(content, day);
  const attempt = c.history.filter((h) => h.day === day).length, { tries } = c.story;
  const pile = drawPile({ content, directive, level: c.level, seen: c.seen, rng: rngFromSeed(c.seed, `jour-${day}-${attempt}${tries ? `-${tries}` : ""}`) });
  const checkpoints = day < c.next_day ? c.checkpoints
    : [...c.checkpoints.filter((x) => x.day < day), { day, balance: c.balance, history: c.history, home: c.home, story: c.story }];
  return { ...c, checkpoints, current: { day, level: c.level, pile, stamped: [], time_limit_ms: timeLimit(directive, c.mode), elapsed_ms: 0, extra: 0 } };
}

/** Repart du matin d'un jour déjà joué, pour tenter une autre fin. Les copies changent, la suite est oubliée. */
export function rewind(c: Career, day: number): Career {
  const from = c.checkpoints.find((x) => x.day === day);
  if (!from) throw new Error(`pas de point de reprise au jour ${day}`);
  const { balance, history, home, story } = from;
  return { ...c, balance, history, home, story: { ...story, tries: c.story.tries + 1 }, next_day: day, current: null, evening: null, checkpoints: c.checkpoints.filter((x) => x.day < day) };
}

/** Clôt la journée : ticket, solde, budget du soir, jour suivant. Rejouer un jour sert à s'entraîner, sans toucher au solde. */
export function closeDay(content: Content, c: Career): { career: Career; summary: DaySummary } {
  const today = c.current;
  if (!today || !isDayOver(today)) throw new Error("aucune journée à clore");
  const counted = today.day === c.next_day;
  const summary = summarize(today, { balance: c.balance, minBalance: content.minBalance, counted });
  const balance = summary.balance_after;
  const evening = counted && hasEvening(eveningOf(content, { balance, home: c.home }, today.day)) ? today.day : c.evening;
  return {
    summary,
    career: {
      ...c,
      evening,
      next_day: counted ? c.next_day + 1 : c.next_day,
      balance,
      // toute la pile, même non traitée : deux élèves avec la même graine restent synchronisés
      seen: [...c.seen.filter((id) => !today.pile.includes(id)), ...today.pile],
      history: [...c.history, summary],
      current: null,
    },
  };
}

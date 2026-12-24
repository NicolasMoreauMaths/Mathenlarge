// Succès et défi du jour côté interface : lit l'horloge, appelle le moteur
// (progress.ts, daily.ts), enregistre sur l'appareil. Aucun succès ni
// modificateur n'est décrit ici.

import { dailyScore, dailyTally, recordDaily } from "../engine/daily.ts";
import { bookTally, noteBeaten, noteMet } from "../engine/book.ts";
import { careerView, commitRun, isFinished, newlyEarned, runTally } from "../engine/progress.ts";
import { rereadOpen } from "../engine/rereads.ts";
import type { ProgressContext } from "../engine/progress.ts";
import type { Achievement } from "../schemas/progress.ts";
import { app } from "./app.ts";
import { store } from "./store.ts";

/** Date locale du joueur : AAAA-MM-JJ. */
export function today(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function progressContext(): ProgressContext {
  const run = app.run;
  return {
    career: { ...careerView(app.progress.career, run), ...dailyTally(app.progress.daily, today()), ...bookTally(app.progress.book, app.content) },
    run: run ? runTally(run) : null,
  };
}

/** Juge les succès ; enregistre et renvoie ceux qui viennent de tomber. */
export function checkAchievements(): Achievement[] {
  const run = app.run;
  const owned = Object.keys(app.progress.earned);
  const ids = newlyEarned(app.content.achievements, owned, progressContext(), !!run && isFinished(run));
  if (!ids.length) return [];
  const date = today();
  for (const id of ids) app.progress.earned[id] = date;
  app.recap.earned.push(...ids);
  store.saveProgress(app.progress);
  return app.content.achievements.filter((a) => ids.includes(a.id));
}

/** Un combat commence : ses monstres entrent dans le carnet. */
export function meetFoes(): void {
  const run = app.run;
  if (app.training || run?.screen.kind !== "combat") return;
  app.recap.met.push(...noteMet(app.progress.book, run.screen.combat.enemies.map((e) => e.id)));
  store.saveProgress(app.progress);
}
/** Des monstres viennent de tomber. */
export function beatFoes(ids: string[]): void {
  if (app.training || !ids.length) return;
  noteBeaten(app.progress.book, ids);
  store.saveProgress(app.progress);
}

let committed: unknown = null;

/** Partie terminée : cumul, défi du jour, puis succès de fin de partie. À appeler une fois par partie. */
export function commitFinishedRun(): Achievement[] {
  const run = app.run;
  if (!run || !isFinished(run) || committed === run) return [];
  committed = run;
  const score = run.daily ? dailyScore(app.content.daily, run) : null;
  const open = () => (run.deckId ? rereadOpen(app.progress.career, app.content, run.deckId) : 0);
  const before = open();
  app.progress.career = commitRun(app.progress.career, run, score?.total ?? 0);
  app.recap.opened = open() > before ? open() : null;
  app.recap.score = score;
  app.recap.record = false;
  if (run.daily && score) {
    const r = recordDaily(app.progress.daily, app.content.daily, run.daily.date, { score: score.total, victory: run.screen.kind === "victory", level: run.level });
    app.progress.daily = r.state;
    app.recap.record = r.record;
  }
  store.saveProgress(app.progress);
  return checkAchievements();
}

/** Nouvelle partie : le bilan repart de zéro. */
export function resetRecap(): void {
  app.recap = { earned: [], score: null, record: false, opened: null, met: [] };
}

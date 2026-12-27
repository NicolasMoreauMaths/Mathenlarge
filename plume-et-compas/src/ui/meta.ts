// Succès et défi du jour côté interface : lit l'horloge, appelle le moteur
// (progress.ts, daily.ts), enregistre sur l'appareil. Aucun succès ni
// modificateur n'est décrit ici.

import { addStamp, dailyScore, dailyTally, recordDaily, stampFor } from "../engine/daily.ts";
import type { StampKind } from "../engine/daily.ts";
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

/**
 * Le tampon du jour : posé dès qu'il est mérité (assez de bonnes réponses dans la partie du jour), changé en cachet
 * de cire si elle est gagnée. Seule la partie d'aujourd'hui en donne un. Renvoie le tampon qui vient d'être posé.
 */
export function earnStamp(): StampKind | null {
  const run = app.run;
  if (!run?.daily || app.training) return null;
  const t = runTally(run);
  const kind = stampFor(app.content.daily, (t.correct ?? 0) + (t.hinted ?? 0), t.victory === 1);
  if (!kind) return null;
  const r = addStamp(app.progress.daily, run.daily.date, kind, today());
  if (!r.change) return null;
  app.progress.daily = r.state;
  app.recap.stamp = kind;
  store.saveProgress(app.progress);
  return kind;
}
/** Le tampon a été vu en train de se poser. */
export function stampSeen(): void {
  if (!app.progress.daily.fresh) return;
  app.progress.daily = { ...app.progress.daily, fresh: null };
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
  // le score du jour et le tampon ne vont qu'au défi d'aujourd'hui : une partie reprise un autre jour ne compte plus
  if (run.daily && score && run.daily.date === today()) {
    const r = recordDaily(app.progress.daily, app.content.daily, run.daily.date, { score: score.total, victory: run.screen.kind === "victory", level: run.level });
    app.progress.daily = r.state;
    app.recap.record = r.record;
    earnStamp();
  }
  store.saveProgress(app.progress);
  return checkAchievements();
}

/** Nouvelle partie : le bilan repart de zéro. */
export function resetRecap(): void {
  app.recap = { earned: [], score: null, record: false, opened: null, met: [], stamp: null };
}

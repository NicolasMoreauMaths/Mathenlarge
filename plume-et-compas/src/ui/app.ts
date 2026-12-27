// État de l'application (ce qui est affiché) et chargement du contenu.

import data from "virtual:content";
import type { Content, Issue, RawContent } from "../content/types.ts";
import { validateContent } from "../content/validate.ts";
import { MODELS } from "../models/index.ts";
import { drawExercise } from "../engine/run.ts";
import type { RunState } from "../engine/run.ts";
import type { Exercise } from "../schemas/math-bank.ts";
import { tidyAll } from "./mathview.ts";
import { store } from "./store.ts";
import type { Profile, Progress } from "./store.ts";

export type Modal =
  | { k: "menu" } | { k: "deck" } | { k: "relics" } | { k: "hero" } | { k: "legend" }
  | { k: "pile"; which: "draw" | "discard" | "exhaust" }
  | { k: "enemy"; uid: number }
  | { k: "act" } | { k: "map" }
  /** objet à usage unique rangé à cette place */
  | { k: "supply"; i: number }
  /** page du carnet des monstres */
  | { k: "foe"; id: string }
  | { k: "guide_offer"; daily: boolean } | { k: "guide_done" }
  | { k: "confirm"; text: string; yes: string; act: string; arg?: string };

export type View = "title" | "new" | "help" | "banks" | "daily" | "stamps" | "achievements" | "book" | "settings" | "game";

/** Ce que la dernière partie terminée a rapporté (affiché sur l'écran de bilan). */
export type RunRecap = { earned: string[]; score: { total: number; lines: { label: string; value: number; points: number }[] } | null; record: boolean; /** relecture que cette victoire vient d'ouvrir */ opened: number | null;
  /** monstres vus pour la première fois */
  met: string[];
  /** tampon du jour posé grâce à cette partie */
  stamp: "done" | "won" | null;
};

export const app = {
  content: null as unknown as Content,
  /** identifiants des exercices venant des banques ajoutées par l'utilisateur */
  customIds: new Set<string>(),
  /** problèmes rencontrés en chargeant les banques ajoutées */
  customIssues: [] as Issue[],
  run: null as RunState | null,
  profile: store.profile() as Profile,
  progress: store.progress() as Progress,
  /** succès tombés pendant la partie en cours, bilan de la partie terminée */
  recap: { earned: [], score: null, record: false, opened: null, met: [], stamp: null } as RunRecap,
  /** écran d'où l'on a ouvert une page (aide, paramètres…) : on y revient avec « retour » */
  from: "title" as View,
  /** message bref affiché en haut d'une page (réglage appliqué, progression effacée…) */
  notice: "",
  view: "title" as View,
  /** carte sélectionnée dans la main */
  sel: null as number | null,
  /** carte choisie dans un sélecteur (amélioration, retrait) */
  pick: null as number | null,
  /** objet à usage unique pour lequel on choisit un ennemi (sa place dans les poches) */
  aim: null as number | null,
  busy: false,
  modal: null as Modal | null,
  newLevel: null as string | null,
  /** combat d'entraînement du guide : la partie affichée n'est ni comptée ni enregistrée */
  training: null as { after: "start" | "daily" | "back"; from: View } | null,
  /** code de partie saisi avant l'entraînement */
  newSeed: "",
  /** relecture choisie sur l'écran « Nouvelle partie » (null : la plus haute ouverte) */
  newReread: null as number | null,
  /** « Coup de pouce » sur l'écran « Nouvelle partie » (null : comme la dernière fois) */
  newGentle: null as boolean | null,
  /** deck choisi sur l'écran « Nouvelle partie » */
  newDeck: null as string | null,
  /** mois affiché dans le carnet de tampons (AAAA-MM ; null : le mois en cours) */
  stampMonth: null as string | null,
};

export const builtin: RawContent = data.raw;
export const bankTemplate: unknown = data.template;

/** (Re)charge le contenu : banques livrées + banques ajoutées et activées. Tout passe par la même vérification. */
export function loadContent(): void {
  const custom = store.banks().filter((b) => b.enabled);
  const base = validateContent(builtin, MODELS);
  if (!base.content) throw new Error("Contenu du jeu invalide : " + base.issues.filter((i) => i.level === "error").slice(0, 3).map((i) => `${i.file} — ${i.message}`).join(" ; "));
  app.content = polished(base.content);
  app.customIds = new Set();
  app.customIssues = [];
  if (custom.length === 0) return;
  const merged = validateContent({ ...builtin, banks: [...builtin.banks, ...custom.map((b) => ({ file: b.file, data: b.data }))] }, MODELS);
  if (merged.content) {
    const known = new Set(base.content.exercises.map((e) => e.id));
    app.content = polished(merged.content);
    app.customIds = new Set(merged.content.exercises.filter((e) => !known.has(e.id)).map((e) => e.id));
  } else {
    app.customIssues = merged.issues.filter((i) => i.level === "error");
  }
}

/** Textes du jeu prêts à afficher ; les exercices sont traités au moment de les montrer. */
const polished = (c: Content): Content => {
  const { exercises, models, banks, ...rest } = c;
  return { ...tidyAll(rest), exercises, models, banks };
};

/** Tire la question d'une carte ou d'une rencontre ; les exercices ajoutés par l'enseignant passent plus souvent. */
export function drawQuestion(tags: string[], range?: [number, number]): Exercise | null {
  const run = app.run!;
  // pendant l'entraînement : une question facile, sans dessin (on montre le jeu, pas les maths)
  if (app.training) return drawExercise(run, { ...app.content, models: app.content.models.filter((m) => !m.figure) }, tags, [1, 1]);
  if (app.customIds.size && app.profile.preferCustom && Math.random() < 0.6) {
    const own = app.content.exercises.filter((e) => app.customIds.has(e.id) && e.level === run.level);
    const wanted = tags.includes("any") ? null : tags;
    if (own.some((e) => !wanted || wanted.includes(e.theme) || e.tags.some((t) => wanted.includes(t)))) {
      const ex = drawExercise(run, { ...app.content, exercises: own, models: [] }, tags, range);
      if (ex) return ex;
    }
  }
  return drawExercise(run, app.content, tags, range);
}

export function persist(): void {
  const run = app.run;
  if (!run || app.training) return;
  app.profile.quiz = run.quiz;
  app.profile.bestStreak = Math.max(app.profile.bestStreak, run.stats.bestStreak);
  store.saveProfile(app.profile);
  if (run.screen.kind === "victory" || run.screen.kind === "defeat") store.clearRun();
  else store.saveRun(run);
}

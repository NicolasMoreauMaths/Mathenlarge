// Le parcours d'une scène : histoire, enquête, atelier et action, bilan. La partie se range à chaque étape.
import { dropDraft, readDraft, saveDraft } from "../engine/profile.ts";
import { newSession, type Session } from "../engine/session.ts";
import { challengeScene } from "../engine/challenges.ts";
import { sketchScene, stepsOf } from "../engine/sketches.ts";
import type { Ast, Challenge, Scene, Sketch } from "../schemas/index.ts";
import { benchScreen } from "./bench.ts";
import { comicScreen } from "./comic.ts";
import type { Game } from "./game.ts";
import { searchScreen } from "./search.ts";

/** Lance un défi : droit à l'atelier, avec un script blanc ou celui qu'on avait commencé. */
export function playChallenge(g: Game, of: Scene, c: Challenge): void {
  const scene = challengeScene(of, c, g.content.rules.challenges), begun = readDraft(g.content, g.profile, scene), fresh = newSession(scene, g.hero.id, g.profile.seed);
  learn(g, c.hors_serie ? scene : of); g.audio.playArc(of.arc_id); void g.go(benchScreen(scene, begun ? { ...begun, hero_id: g.hero.id } : { ...fresh, phase: "workshop", investigation: { ...fresh.investigation, unlocked: true } }, { of, c }), { word: "DÉFI !" });
}
/** Une esquisse : droit à l'atelier. On reprend le script commencé, s'il y en a un. Un niveau en étapes repart toujours de la première ; `carry` est le script gardé de l'étape d'avant. */
export function playSketch(g: Game, of: Scene, k: Sketch, step = 0, carry?: Ast): void {
  const staged = stepsOf(k) > 1, scene = sketchScene(of, k, staged ? step : undefined), begun = staged ? null : readDraft(g.content, g.profile, scene), fresh = newSession(scene, g.hero.id, g.profile.seed);
  learn(g, of); g.audio.playArc(of.arc_id); void g.go(benchScreen(scene, begun ? { ...begun, hero_id: g.hero.id } : { ...fresh, ...(carry ? { ast: carry } : {}), phase: "workshop", investigation: { ...fresh.investigation, unlocked: true } }, undefined, { of, k, step: staged ? step : undefined }), { word: staged && step ? g.content.rules.sketches.step.replace("{i}", String(step + 1)).replace("{n}", String(stepsOf(k))).toUpperCase() + " !" : "ESQUISSE !" });
}
/** Les mots d'une scène entrent dans le lexique dès qu'on la joue. */
function learn(g: Game, scene: Scene): void { const fresh = scene.new_words.map((w) => w.word).filter((w) => !g.profile.words.includes(w)); if (fresh.length) g.save({ ...g.profile, words: [...g.profile.words, ...fresh] }); }
export const keep = (g: Game, s: Session): void => g.save(saveDraft(g.profile, s));
export function playScene(g: Game, scene: Scene, o: { word?: string; again?: boolean } = {}): void {
  if (o.again) g.save(dropDraft(g.profile, scene.id));
  g.audio.playArc(scene.arc_id);
  const draft = o.again ? null : readDraft(g.content, g.profile, scene), session = draft ?? newSession(scene, g.hero.id, g.profile.seed);
  // Le héros peut avoir changé depuis : la scène se joue avec celui d'aujourd'hui.
  session.hero_id = g.hero.id;
  learn(g, scene);
  if (session.phase === "workshop") { void g.go(benchScreen(scene, session), o); return; }
  if (draft && (draft.investigation.opened.length || draft.seconds.investigation > 5)) { void g.go(searchScreen(scene, session), o); return; }
  g.audio.setMood("investigation"); g.audio.playBackdrop(scene.comic_panels[0]!.backdrop);
  void g.go(comicScreen(scene.comic_panels, scene, scene.title, () => { keep(g, session); void g.go(searchScreen(scene, session)); }), o);
}

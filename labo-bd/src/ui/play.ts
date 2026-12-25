// Le parcours d'une scène : histoire, enquête, atelier et action, bilan. La partie se range à chaque étape.
import { dropDraft, readDraft, saveDraft } from "../engine/profile.ts";
import { newSession, type Session } from "../engine/session.ts";
import type { Scene } from "../schemas/index.ts";
import { benchScreen } from "./bench.ts";
import { comicScreen } from "./comic.ts";
import type { Game } from "./game.ts";
import { searchScreen } from "./search.ts";

export const keep = (g: Game, s: Session): void => g.save(saveDraft(g.profile, s));
export function playScene(g: Game, scene: Scene, o: { word?: string; again?: boolean } = {}): void {
  if (o.again) g.save(dropDraft(g.profile, scene.id));
  g.audio.playArc(scene.arc_id);
  const draft = o.again ? null : readDraft(g.content, g.profile, scene), session = draft ?? newSession(scene, g.hero.id, g.profile.seed);
  // Le héros peut avoir changé depuis : la scène se joue avec celui d'aujourd'hui.
  session.hero_id = g.hero.id;
  const fresh = scene.new_words.map((w) => w.word).filter((w) => !g.profile.words.includes(w));
  if (fresh.length) g.save({ ...g.profile, words: [...g.profile.words, ...fresh] });
  if (session.phase === "workshop") { void g.go(benchScreen(scene, session), o); return; }
  if (draft && (draft.investigation.opened.length || draft.seconds.investigation > 5)) { void g.go(searchScreen(scene, session), o); return; }
  g.audio.setMood("investigation"); g.audio.playBackdrop(scene.comic_panels[0]!.backdrop);
  void g.go(comicScreen(scene.comic_panels, scene, scene.title, () => { keep(g, session); void g.go(searchScreen(scene, session)); }), o);
}

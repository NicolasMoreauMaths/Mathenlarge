// L'atelier de blocs, puis la scène jouée à côté du script : on voit chaque bloc s'allumer pendant que le héros obéit.
import { openingView, type SceneEvent } from "../engine/sandbox/events.ts";
import { diagnose } from "../engine/mistakes.ts";
import { pace } from "../engine/sandbox/pace.ts";
import { Playback } from "../engine/sandbox/playback.ts";
import { launch, passTime, resetScript, withScript, type Session, type Summary } from "../engine/session.ts";
import { recordBlocked, recordChallenge, recordScene, recordSketch } from "../engine/profile.ts";
import { noteOf } from "../engine/investigation.ts";
import { culprit, judge, type Attempt } from "../engine/judge.ts";
import { asSeen, pick, showOf } from "../engine/reveal.ts";
import { isSketched, nextSketch, stepsOf } from "../engine/sketches.ts";
import type { Challenge, Scene, Sketch } from "../schemas/index.ts";
import { arcScreen } from "./arcs.ts";
import { place, preload, tool, ui } from "./art.ts";
import { revealImages } from "./reveal.ts";
import { bubble, drawBubble, pow } from "./bubbles.ts";
import { button, clamp, h, icon, iconButton, steps, tidyText, wait } from "./dom.ts";
import { hasDesk, sketchDesk, type Desk } from "./desk.ts";
import { blockEditor } from "./editor.ts";
import type { Game, Screen, ScreenMaker } from "./game.ts";
import { boom, centre, focus, overlay, scatter } from "./effects.ts";
import { hintButton, stopwatch } from "./hints.ts";
import { openWords, topBar } from "./hud.ts";
import { prowler, type Prowler } from "./noir.ts";
import { keep, playScene, playSketch } from "./play.ts";
import { Reel } from "./reel.ts";
import { isNewGame, presentGame, presentPower, presentTwist, sketchSteps } from "./sketches.ts";
import { StageView } from "./stage.ts";
import { stolenPanel } from "./stolen.ts";
import { challengeWonScreen, summaryScreen } from "./summary.ts";
import { bans } from "./challenges.ts";
import { fitText, phone } from "./phone.ts";

/** Le carnet : sans lui, on ne peut pas écrire le script. */
const NOTES_FIRST = "Tout ce qu'il faut pour écrire ton script est ici. Relis avant de commencer.", NOTES_GO = "C'est lu, je programme", NOTES_STRIP = "ce que tu as trouvé pendant l'enquête";
/** Les carnets déjà relus à l'arrivée, et le volet replié ou non : pour la séance. */
const readNotes = new Set<string>(); let foldedNotes = false;

/** `trial` : la scène est un défi tiré de `of`. `sketch` : c'est une esquisse qui prépare `of`. */
export const benchScreen = (scene: Scene, start: Session, trial?: { of: Scene; c: Challenge }, sketch?: { of: Scene; k: Sketch; step?: number }): ScreenMaker => (g: Game): Screen => {
  let s = start; const arc = g.arcOf(scene), beginner = !Object.keys(g.profile.scenes).length && !g.content.arcs.some((a) => a.scenes.some((x) => x.sketches.some((y) => !hasDesk(y) && isSketched(g.profile, x, y)))), words = g.content.rules.challenges;
  g.darken(arc); g.audio.setMood("workshop"); g.audio.playBackdrop(scene.stage.backdrop);
  const stop = stopwatch((t) => { ghost?.tick(); if (mode === "ecrire") s = passTime(s, t); });
  let mode: "ecrire" | "jouer" = "ecrire";
  const stage = new StageView(g, scene, openingView(scene, scene.validation_rules.cases[0]!));
  const coords = scene.available_blocks.some((b) => ["go_to_xy", "glide_to_xy", "change_x", "change_y", "x_position", "y_position"].includes(b)); stage.grid = sketch ? !!sketch.k.grid : coords;

  // ── La façon de jouer d'une esquisse ──
  const k = sketch?.k, game = k?.game, desk = !!k && hasDesk(k), stages = k ? stepsOf(k) : 1, stepAt = sketch?.step ?? stages - 1, warm = k?.warmups?.[stepAt];
  const reel = new Reel(stage, { speed: () => g.profile.settings.speed, react: (e) => react0(e), lights: (lit) => { if (mode === "ecrire" && desk) ed.lights(lit); } });
  /** Le film à revoir : le coupable en action, ou le numéro à imiter. */
  const film0 = game?.type === "détective" && game.clue === "film" ? game.scripts[game.answer]! : game?.type === "imiter" || game?.type === "rythmer" ? scene.starter_ast : game?.type === "piloter" || game?.type === "repérer" ? game.film ?? null : null;
  const showFilm = () => { const film = ed.film?.() ?? film0; if (!film || mode !== "ecrire" || reel.busy) return; g.cue("ui_click"); g.coach.hide(); zoom?.(true); el.classList.add("en-film"); const c = judge(scene, film, g.content.rules).cases[0]!; reel.play(c, { done: () => setTimeout(() => { if (mode !== "ecrire" || reel.busy) return; el.classList.remove("en-film"); zoom?.(false); stage.snap(openingView(scene, scene.validation_rules.cases[0]!)); }, 700) }); };
  for (const x of scene.validation_rules.cases[0]!.goals) if (x.type === "path" && (game?.type === "dessiner" || (sketch && x.drawing))) stage.sketch(x.points, game?.type === "dessiner" ? game.pen : x.actor);
  // On n'entend rien d'autre que la boucle à retrouver.
  if (game?.type === "rythmer") g.audio.playTheme(null);
  const react0 = (e: SceneEvent) => { stage.react(e); const drum = game?.type === "rythmer" && e.type === "say" ? game.sounds.find((x) => x.word === e.text) : undefined; if (drum) { if (drum.cue) g.cue(drum.cue); } else g.audio.playEvent(e, scene.stage.zones); };
  if (game?.type === "détective" && game.clue === "traces") for (const x of scene.validation_rules.cases[0]!.goals) if (x.type === "path") stage.tracks(x.points);
  let zoom: ((on: boolean) => void) | null = null;

  // ── Le script ──
  const limit = scene.validation_rules.structure.find((r) => r.type === "max_blocks")?.count;
  const ed: Desk = desk ? sketchDesk(g, { scene, sketch: k!, ast: s.ast, stage, reel, failed: s.failed_attempts, busy: () => mode !== "ecrire", changed: (ast) => { s = withScript(s, ast); keep(g, s); }, won: () => begin(), replay: () => showFilm(), gag: (id, actor) => tumble(id, actor) }) : blockEditor(g, { touch: game?.type === "réparer" ? "order" : game?.type === "régler" || game?.type === "dépanner" ? "values" : game?.type === "compléter" ? "slots" : "all", kit: game?.type === "assembler" ? k!.kit : undefined, stock: warm ? undefined : k?.stock, sealed: stages > 1, broken: game?.type === "dépanner" ? k!.starter_ast : undefined, secret: game?.type === "imiter" ? game.model : undefined, scene, ast: s.ast, root: () => el, busy: () => mode !== "ecrire", changed: (ast) => { s = withScript(s, ast); keep(g, s); }, reset: () => resetScript(scene, s).ast, max: limit, par: scene.par_block_count, beginner, oneHat: !!sketch, painted: () => ghost?.painted() });
  const { plan, tabs, reserve } = ed;
  const ghost: Prowler | null = g.dark?.noir && !trial && !sketch ? prowler(g, g.dark.noir, { plan, ast: () => ed.now, show: (a) => { ed.actor = a; ed.shelve(); ed.paint(); }, free: () => mode === "ecrire" && !ed.holding }) : null; stage.rubs = Math.min(3, s.failed_attempts);

  // ── La scène jouée ──
  let play: Playback | null = null, attempt: Attempt | null = null, shown = 0, summary: Summary | null = null, paused = false, raf = 0, last = 0;
  const frame = h("div", { class: "cadre" }, stage.el), clock = h("input", { type: "range", class: "temps", min: 0, max: 1000, value: 0, "aria-label": "Avancement de la scène", oninput: () => { if (!play) return; pause(true); play.seek((Number(clock.value) / 1000) * play.duration); stage.snap(play.view); stage.frame(play, 0); lights(); verdict.hidden = true; } });
  const run = button("Lancer la scène", () => begin(), { look: "vert", big: true, icon: "play", tip: "launch", key: "Ctrl+Entrée" }), halt = iconButton("pause", "Pause", () => { if (play?.done) show(shown); else pause(!paused); }, { look: "jaune", key: "Espace" }), step = button("Pas à pas", () => { if (!play) return; pause(true); for (const e of play.stepBlock(new Set(own()))) react(e); lights(); if (play.done) void finish(); }, { icon: "footprints", key: "→" }), replay = iconButton("skip-back", "Revoir depuis le début", () => show(shown), { key: "R" }), leave = button("Retour à l'atelier", () => edit(), { icon: "wrench", look: "bleu" });
  const speed = h("button", { type: "button", class: "btn b-papier vitesse", title: "Changer la vitesse", onclick: () => { const all = g.content.rules.settings.speeds, i = all.findIndex((x) => x.value === g.profile.settings.speed); g.save({ ...g.profile, settings: { ...g.profile.settings, speed: all[(i + 1) % all.length]!.value } }); g.cue("ui_click"); label(); } }), label = () => { speed.replaceChildren(h("span", null, `× ${String(g.profile.settings.speed).replace(".", ",")}`)); }; label();
  const trials = h("div", { class: "essais", role: "tablist", "aria-label": "Essais" }), controls = h("div", { class: "commandes" }, run, replay, halt, step, speed, clock, leave), mission = h("div", { class: "mission", "data-tip": "mission" }, h("img", { src: game ? tool(g.content.rules.sketches.games[game.type].art as "loupe") : ui("cadenas-ouvert"), alt: "" }), h("div", null, h("b", null, game ? stages > 1 ? g.content.rules.sketches.step.replace("{i}", String(stepAt + 1)).replace("{n}", String(stages)) : g.content.rules.sketches.games[game.type].name : "Mission"), h("p", null, g.text(scene.unlock.mission)), !trial && limit ? h("ul", { class: "regles-defi" }, h("li", { class: "limite" }, icon("puzzle-piece"), g.content.rules.challenges.max_blocks.replaceAll("{n}", String(limit)))) : null)), verdict = h("div", { class: "verdict", hidden: true, "data-tip": "verdict" });
  const own = () => ed.now.scripts.filter((x) => !x.locked).map((x) => x.id);

  function begin(): void {
    if (mode === "jouer" || ghost?.stuck()) return; if (game?.type === "détective" && !game.scripts.some((a) => JSON.stringify(a.scripts) === JSON.stringify(ed.now.scripts))) { g.cue("block_bad"); g.toast("Choisis d'abord un suspect.", { cls: "alerte" }); return; } const lacks = ed.ready?.(); if (lacks) { g.cue("block_bad"); g.toast(tidyText(lacks), { cls: "alerte" }); return; } if (ed.launch?.()) return; reel.stop(); el.classList.remove("en-film"); zoom?.(false); if (ed.holding) ed.putBack(true); (document.activeElement as HTMLElement | null)?.blur?.(); s = withScript(s, ed.now); const r = launch(scene, s, g.content.rules);
    if (!r.ready) { g.cue("block_bad"); g.toast(g.content.rules.notices[r.notice], { cls: "alerte" }); ed.showHoles(r.holes); return; }
    s = r.session; attempt = r.attempt; summary = r.summary; if (attempt.outcome === "blocked" && !trial && !sketch) g.save(recordBlocked(g.profile, scene.id)); if (!summary) keep(g, s);
    ed.choose(null); mode = "jouer"; el.dataset.mode = "jouer"; g.coach.hide(); g.audio.setMood("run"); g.cue("run_start"); trials.hidden = attempt.cases.length < 2;
    stage.dark = trial?.c.twist === "noir" || !!k?.night; if (rival) { wins = 0; losses = 0; round = 0; scores(); } show(rival ? 0 : attempt.shown, true); g.tip("run"); if (scene.stage.variables.length) g.tip("boxes");
  }
  // ── Le duel : les manches s'enchaînent, et le score monte ──
  const rival = game?.type === "duel" ? scene.stage.actors.find((a) => a.id === game.rival)! : null, board = h("div", { class: "score-duel", hidden: true, role: "status" }); let wins = 0, losses = 0, round = -1;
  function scores(): void { if (!rival) return; board.hidden = false; const face = (who: string, costume: string) => g.face(who, costume, "neutre"), h0 = scene.stage.actors.find((a) => a.sprite === "hero"); board.replaceChildren(face("hero", h0?.costume ?? "héros"), h("b", { class: "gagne" }, String(wins)), h("i", null, "–"), h("b", null, String(losses)), face(rival.sprite, rival.costume)); }
  function show(i: number, opening = false): void {
    shown = i; fall = null; ending = false; const c = attempt!.cases[i]!; play = new Playback(pace({ opening: c.opening, events: c.events })); verdict.hidden = true; stage.snap(play.view); if (k?.night) stage.dark = play.view.zones[k.night] !== "on"; clock.value = "0"; lights(); pause(false); trials.replaceChildren(...attempt!.cases.map((x, k) => h("button", { type: "button", role: "tab", class: `essai ${x.outcome}`, "aria-selected": String(k === i), title: x.label, onclick: () => { g.cue("ui_click"); show(k); } }, icon(x.outcome === "success" ? "check" : "x"), phone ? h("b", null, String(k + 1)) : null, h("span", null, !phone && attempt!.cases.length > 3 ? String(k + 1) : tidyText(x.label)))));
    if (opening) requestAnimationFrame(() => { const W = frame.clientWidth, H = frame.clientHeight; if (g.calm) return; focus(stage.el, W / 2, H / 2, 850, "#fff"); const cry = g.gear.shout?.word ?? g.content.rewards.none.word; boom(frame, cry.text, cry.style, W / 2, H / 2, Math.min(W * 0.66, H), 850); });
    cancelAnimationFrame(raf); last = performance.now() + (opening && !g.calm ? 750 : 0); raf = requestAnimationFrame(loop);
  }
  function loop(now: number): void { if (!play || mode !== "jouer") return; const dt = clamp((now - last) / 1000, 0, 0.1); if (now > last) { last = now; if (!paused && !play.done) { for (const e of play.advance(dt * g.profile.settings.speed)) react(e); lights(); if (play.done) halt.replaceChildren(icon("arrow-counter-clockwise")); if (play.done) setTimeout(() => void finish(), g.calm ? 150 : fall ? 60 : 750 / Math.max(1, g.profile.settings.speed)); } stage.frame(play, dt * Math.max(1, g.profile.settings.speed)); clock.value = String(play.duration ? (play.time / play.duration) * 1000 : 1000); } raf = requestAnimationFrame(loop); }
  const react = (e: Parameters<StageView["react"]>[0]) => { if (e.type === "zone" && e.zone === k?.night) stage.dark = e.state === "off"; react0(e); if (e.type === "blocked") fall = tumble(e.gag, e.actor); };
  if (k?.reveal) void preload(revealImages(k.reveal));
  // ── Les ratés ──
  let fall: Promise<void> | null = null, ending = false;
  /** Joue un raté : celui du piège, sinon le suivant dans la liste de la scène. */
  function tumble(id: string | undefined, actor?: string): Promise<void> { const gag = g.content.gags.find((x) => x.id === (id ?? scene.gags[Math.max(0, s.failed_attempts - 1) % scene.gags.length])); if (!gag || g.calm) return Promise.resolve(); g.cue(gag.cue); return stage.prank(gag, actor); }
  function pause(on: boolean): void { paused = on; halt.replaceChildren(icon(on ? "play" : "pause")); halt.title = on ? "Reprendre (Espace)" : "Pause (Espace)"; halt.setAttribute("aria-label", on ? "Reprendre" : "Pause"); }
  const lights = () => ed.lights(new Set(play ? [...play.current.values()] : []));
  async function finish(): Promise<void> {
    if (mode !== "jouer" || !verdict.hidden || !play?.done || ending) return; ending = true;
    if (rival && round >= 0) { const won = attempt!.cases[shown]!.outcome === "success", mine = play; if (won) wins++; else losses++; scores(); g.cue(won ? "gesture_ok" : "blocked"); boom(frame, won ? "UN POINT !" : "RATÉ !", won ? "eclair" : "souffle", frame.clientWidth / 2, frame.clientHeight * 0.4, Math.min(frame.clientWidth * 0.5, frame.clientHeight), 800); await wait(g.calm ? 300 : 1000); if (mode !== "jouer" || play !== mine) return; if (round < attempt!.cases.length - 1) { round++; show(round); return; } round = -1; shown = attempt!.shown; }
    const tape = play, a = attempt!, c = a.cases[shown]!, outcome = a.outcome === "success" ? "success" : c.outcome === "success" ? (a.structure.length && shown === a.shown ? "logic_gap" : "ok") : c.outcome;
    // Le dénouement : le résultat se voit dans la scène, qu'il soit juste ou faux.
    const seen0 = k?.reveal && !warm && !fall ? showOf(k.reveal, scene, asSeen(k.reveal, c, a.structure.length)) : null, show0 = seen0?.type === "gag" && !seen0.acts.length ? null : seen0;
    if (show0) { await stage.reveal(k!.reveal!, show0); if (mode !== "jouer" || play !== tape || !verdict.hidden) return; }
    if (outcome === "ok") { const bad = a.cases.findIndex((x) => x.outcome !== "success"); verdict.replaceChildren(h("p", { class: "gros" }, "Cet essai-là fonctionne."), h("p", null, bad >= 0 ? `Mais pas « ${g.text(a.cases[bad]!.label)} ». Un bon script marche à tous les coups.` : g.text(a.structure[0] ?? "")), h("div", { class: "boutons" }, bad >= 0 && button("Voir l'essai raté", () => show(bad), { look: "jaune", icon: "eye" }), button("Corriger mon script", () => edit(), { look: "bleu", icon: "wrench" }))); verdict.className = "verdict gap"; verdict.hidden = false; return; }
    if (outcome !== "success") {
      const bad = culprit(c, s.ast), at = bad && ed.now.scripts.find((x) => x.id === bad.split("/")[0])?.actor; ed.guilty = bad; if (at && at !== ed.actor) { ed.actor = at; ed.paint(); } plan.querySelector(".coupable")?.scrollIntoView({ block: "nearest" });
      await (fall ?? (desk || show0 ? null : tumble(undefined, c.events.findLast((e) => e.type === "block")?.actor))); if (mode !== "jouer" || play !== tape || !verdict.hidden) return;
    }
    // La chute du gag, une fois le niveau réussi.
    if (outcome === "success" && k?.punchline) { await tumble(k.punchline.gag, k.punchline.on); if (mode !== "jouer" || play !== tape || !verdict.hidden) return; }
    const told = outcome !== "success" && show0 && show0.ending !== "right" ? pick(k!.reveal!.endings, show0.ending) : null, v = told ?? scene.verdicts[outcome], lines = g.hero.lines[outcome], text = v.bubbles[0]!, costume = play.view.actors[scene.stage.actors.find((x) => x.sprite === "hero")?.id ?? ""]?.costume ?? "héros", bang = pow(v.onomatopoeia.text, v.onomatopoeia.style, 4);
    if (outcome === "success") stage.whole = true; g.cue(outcome === "success" ? "scene_win" : outcome === "blocked" ? "blocked" : "logic_gap");
    const say = bubble(text.kind === "caption" ? "speech" : text.kind, g.text(warm && outcome === "success" ? warm.cheer : text.text)), who = text.who ?? "hero", member = scene.stage.actors.find((x) => x.sprite === who), look = who === "hero" ? costume : (member && play.view.actors[member.id]?.costume) ?? g.content.casting.cast.find((m) => m.id === who)!.costumes[0]!.id, face = g.face(who, look, who !== "hero" ? "parle" : outcome === "success" ? "victoire" : outcome === "blocked" ? "surpris" : "réfléchit");
    const why = outcome === "success" ? [] : [...new Set([c.blocked_text, c.notice && g.content.rules.notices[c.notice], ...(c.blocked_text ? [] : c.feedback.slice(0, 2)), ...(c.outcome === "success" || !c.blocked_text ? a.structure.slice(0, 1) : [])].filter((x): x is string => !!x))].slice(0, 3);
    const failed = a.cases.filter((x) => x.outcome !== "success").length;
    // Une erreur classique : Croquis dit pourquoi c'en est une, avant le reste.
    const slip = outcome === "success" || warm || c.notice === "empty_slot" || c.notice === "nothing_to_run" ? null : diagnose(scene, s.ast, game?.type === "ranger"), tutor = g.content.rules.mistakes.who;
    const lesson = slip && h("p", { class: "erreur-classique" }, g.face(tutor, tutor === "croquis" ? "allumé" : g.content.casting.cast.find((m) => m.id === tutor)!.costumes[0]!.id, "parle"), h("span", null, h("b", null, `${g.content.casting.cast.find((m) => m.id === tutor)!.name} : `), g.text(g.content.rules.mistakes.texts[slip])));
    verdict.replaceChildren(bang, h("div", { class: "replique" }, face, say), h("h2", null, outcome === "success" ? "Réussi !" : outcome === "blocked" ? "Bloqué !" : "Presque..."), why.length ? h("div", null, lesson || "", h("ul", null, why.slice(0, lesson ? 1 : 3).map((x) => h("li", null, g.text(x))))) : warm ? "" : sketch ? h("div", { class: "acquis" }, stolenPanel(g, sketch.of, sketch.k), h("p", { class: "retiens" }, h("b", null, g.content.rules.sketches.remember), tidyText(sketch.k.idea))) : h("p", null, a.cases.length > 1 ? `Les ${a.cases.length} essais fonctionnent.` : tidyText(lines[s.seed % lines.length]!)), ...(outcome !== "success" && a.cases.length > 1 ? [h("p", { class: "note" }, `Essai : ${g.text(c.label)}. ${failed} sur ${a.cases.length} à corriger.`)] : []), ...(ed.guilty && outcome !== "success" ? [h("p", { class: "note faute-note" }, "Dans ton script, le bloc marqué en rouge a tout déclenché.")] : []),
      h("div", { class: "boutons" }, ...(outcome === "success" && sketch ? onward() : [outcome === "success" ? button(trial ? "Défi relevé !" : "Voir le bilan", () => finishScene(), { look: "jaune", big: true, icon: "trophy" }) : button(desk ? "Réessayer" : "Corriger mon script", () => edit(), { look: "jaune", big: true, icon: "wrench" })]), outcome !== "success" && carnet && button("Relire mon carnet", () => recall(), { look: "bleu", icon: "notebook" }), button("Revoir", () => show(shown), { icon: "skip-back" })));
    const reveal = () => { if (mode !== "jouer" || play !== mine) return; stage.clear(); verdict.className = `verdict ${outcome}`; verdict.hidden = false; requestAnimationFrame(() => drawBubble(say, { x: -14, y: say.offsetHeight * 0.62 })); verdict.querySelector<HTMLElement>(".btn")?.focus({ preventScroll: true }); if (outcome !== "success") g.tip("fail"); else { const c = centre(verdict); scatter(overlay(), c.x, c.y, 18, 420); } }, mine = play;
    if (g.calm || outcome === "logic_gap") reveal(); else { stage.impact(v.onomatopoeia.text, v.onomatopoeia.style, outcome === "success"); setTimeout(reveal, 900); }
  }
  /** La suite d'une esquisse : le niveau d'après, sans passer par un bilan. */
  function onward(): HTMLElement[] {
    const { of } = sketch!, w = g.content.rules.sketches, label = (a: string, b: string) => h("span", null, a, h("small", null, tidyText(b)));
    // Une étape d'échauffement : on garde son script pour la suivante, sauf si un coup de théâtre le vide.
    if (warm) return [button(label(w.next_step, w.step.replace("{i}", String(stepAt + 2)).replace("{n}", String(stages))), () => playSketch(g, of, k!, stepAt + 1, stepAt + 1 === stages - 1 && k!.twist ? undefined : ed.now), { look: "jaune", big: true, icon: "arrow-right" })];
    g.save(recordSketch(g.profile, scene.id, summary!)); const next = nextSketch(g.profile, of);
    return [button(next ? label("Niveau suivant", next.title) : label(w.big, of.title), () => (next ? playSketch(g, of, next) : playScene(g, of, { word: `SCÈNE ${arc.scenes.indexOf(of) + 1}` })), { look: "jaune", big: true, icon: next ? "arrow-right" : "star" })];
  }
  function finishScene(): void {
    if (trial) { g.save(recordChallenge(g.profile, scene.id, summary!)); const got = g.award(); void g.go(challengeWonScreen(trial.of, trial.c, summary!, got), { word: "RELEVÉ !" }); return; }
    const r = recordScene(g.content, g.profile, summary!); g.save(r.profile); const won = g.award(); void g.go(summaryScreen(scene, summary!, r, won), { word: "FIN !" }); }
  // Quand les essais changent le décor ou le contenu d'une boîte (la porte qui change de place chaque nuit), l'atelier les fait défiler : on voit ce qui change avant d'écrire.
  const cases0 = scene.validation_rules.cases, roams = !desk && new Set(cases0.map((c) => JSON.stringify([Object.entries(c.setup.zones ?? {}).map(([id, z]) => [id, z.x, z.y]), c.setup.variables ?? {}, c.setup.lists ?? {}]))).size > 1; let night = 0, nightHeld = 0;
  const nights = roams ? h("button", { type: "button", class: "essai-montre", title: "Voir l'essai suivant", onclick: (e: Event) => { e.stopPropagation(); g.cue("ui_click"); nightHeld = performance.now() + 6000; tonight(night + 1); } }) : null;
  function tonight(i: number, quiet = false): void { if (!nights) return; night = ((i % cases0.length) + cases0.length) % cases0.length; nights.replaceChildren(icon("arrows-clockwise"), h("b", null, `${night + 1}/${cases0.length}`), h("span", null, tidyText(cases0[night]!.label))); if (!quiet) { stage.snap(openingView(scene, cases0[night]!)); nights.classList.remove("change"); void nights.offsetWidth; nights.classList.add("change"); } }
  const roam = roams ? setInterval(() => { if (mode !== "ecrire" || reel.busy || g.calm || document.hidden || performance.now() < nightHeld || document.querySelector(".voile, .conseil")) return; tonight(night + 1); }, 3400) : 0;
  function edit(): void {
    cancelAnimationFrame(raf); play = null; mode = "ecrire"; el.dataset.mode = "ecrire"; verdict.hidden = true; g.audio.setMood("workshop"); g.cue("page_turn"); board.hidden = true; round = -1;
    // Réussie mais pas validée par le bilan : l'élève préfère retoucher son script.
    if (s.phase === "done") { s = { ...s, phase: "workshop" }; if (!sketch) keep(g, s); }
    stage.rubs = Math.min(3, s.failed_attempts); stage.whole = false; stage.dark = false; if (trial?.c.twist === "un-coup" && attempt?.outcome !== "success") wipe(words.wiped); stage.snap(openingView(scene, scene.validation_rules.cases[attempt?.shown ?? 0]!)); tonight(attempt?.shown ?? 0, true); nightHeld = performance.now() + 2500; lights(); ed.paint();
  }

  // ── Les gênes d'un défi ──
  function wipe(why: string): void { ed.restart(structuredClone(scene.starter_ast)); s = withScript(s, ed.now); keep(g, s); g.cue("rub"); g.toast(why, { cls: "alerte", ms: 5200 }); }
  const total = trial?.c.seconds ?? 0, timer = total ? h("div", { class: "minuteur", role: "timer" }, icon("chrono"), h("b")) : null; let left = total;
  const tick = timer ? setInterval(() => { if (mode !== "ecrire" || document.hidden || g.busy) return; left--; if (left === 10) g.cue("alarm"); else if (left < 10 && left > 0) g.cue("dial_tick"); if (left <= 0) { left = total; if (!g.calm) boom(overlay(), "DRIIING !", "eclair", innerWidth / 2, innerHeight / 2, Math.min(innerWidth, innerHeight) * 0.8, 1000); wipe(words.time_out); ed.shelve(); ed.paint(); } clockFace(); }, 1000) : 0;
  function clockFace(): void { if (!timer) return; timer.querySelector("b")!.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; timer.classList.toggle("presse", left <= 15); } clockFace();
  if (trial) { mission.classList.add("defi"); mission.querySelector("img")!.replaceWith(icon("epees")); mission.querySelector("b")!.remove(); mission.querySelector("p")!.after(bans(g, trial.of, trial.c)); }

  const back = () => { if (mode === "jouer") edit(); else void g.go(arcScreen(arc)); };
  const gridButton = iconButton("map-trifold", "Montrer le repère", () => { stage.grid = !stage.el.classList.contains("reperee"); g.cue("ui_click"); }); gridButton.addEventListener("click", (e) => e.stopPropagation());
  const el = h("main", { class: "ecran-atelier avec-barre", "data-mode": "ecrire", "data-jeu": game?.type ?? null, style: { "--decor": `url(${place(scene.stage.backdrop)})` } }, topBar(g, { back: { label: "Retour", go: back }, title: tidyText(scene.title), sub: sketch ? sketchSteps(g, sketch.of, sketch.k) : trial ? tidyText(`${trial.c.hors_serie ? words.hors_serie : "Défi"} · ${trial.of.title}`) : steps("atelier"), right: sketch ? [iconButton("question", "Comment jouer ?", () => presentGame(g, scene, sketch.k)), !phone && iconButton("book-open", "Lexique", () => openWords(g)), hintButton(g, scene, () => s, (n) => { s = n; keep(g, s); }, true)] : trial ? [timer, !trial.c.hors_serie && (phone ? button("Carnet", () => recall(), { look: "jaune", icon: "notebook", cls: "btn-carnet" }) : iconButton("notebook", "Mon carnet", () => recall())), !phone && iconButton("book-open", "Lexique", () => openWords(g)), trial.c.id === "hors-serie" && hintButton(g, scene, () => s, (n) => { s = n; keep(g, s); }, true)] : [phone ? button("Carnet", () => recall(), { look: "jaune", icon: "notebook", tip: "notebook", cls: "btn-carnet" }) : iconButton("notebook", "Mon carnet", () => recall()), !phone && iconButton("book-open", "Lexique", () => openWords(g)), hintButton(g, scene, () => s, (n) => { s = n; keep(g, s); })] }),
    h("div", { class: "contenu" }, reserve, h("section", { class: "etabli" }, h("header", null, tabs), plan, ed.bar), h("section", { class: "vue" }, ed.board, frame, verdict, trials, controls, mission)));
  // Sur téléphone, la petite scène s'agrandit d'un toucher, et la mission s'ouvre en grand.
  if (film0) frame.append(button(game!.type === "imiter" ? "Revoir le numéro" : game!.type === "détective" || game!.type === "repérer" ? "Revoir le film" : "Réécouter", (e) => { e.stopPropagation(); showFilm(); }, { look: "jaune", icon: "film-strip", cls: "btn-film" }));
  if (phone) {
    const corner = h("button", { type: "button", class: "btn b-jaune round agrandir", "aria-label": "Voir la scène en grand", onclick: (e: Event) => { e.stopPropagation(); big(!el.classList.contains("en-grand")); } }, icon("corners-out")), big = (on: boolean, quiet = false) => { if (on === el.classList.contains("en-grand")) return; el.classList.toggle("en-grand", on); corner.replaceChildren(icon(on ? "corners-in" : "corners-out")); if (!quiet) g.cue("ui_click"); };
    // Un niveau à piste s'ouvre scène en grand, le temps de lire le marquage, puis elle se range dans sa vignette. Toucher l'écran pendant ce temps la laisse ouverte.
    if (!desk && stage.tracked && !g.calm) { let since = 0, held = false; const hold = () => { held = true; }, peek = setInterval(() => {
      if (!el.isConnected || mode !== "ecrire" || held) { clearInterval(peek); el.removeEventListener("pointerdown", hold, true); return; } if (document.querySelector(".voile, .conseil")) return;
      if (!since) { since = performance.now(); big(true, true); el.addEventListener("pointerdown", hold, true); } else if (performance.now() - since > 2600) { held = true; big(false, true); } }, 200); }
    if (!desk) zoom = big; frame.append(corner); /* Sur une table de jeu, la scène a parfois des cibles à toucher : là, seul le bouton agrandit. */ if (!desk) frame.addEventListener("click", () => { if (mode === "ecrire" && !el.classList.contains("en-grand")) big(true); }); run.addEventListener("click", () => { if (el.classList.contains("en-grand")) big(false); }, true); if (!trial?.c.hors_serie && !sketch) mission.addEventListener("click", (e) => { if (!(e.target as Element).closest(".btn")) recall(); });
  }
  gridButton.classList.add("btn-repere"); gridButton.hidden = stage.tracked || arc.level === "6e"; frame.append(gridButton, board); if (nights) { frame.append(nights); tonight(0, true); } trials.hidden = true;
  /** La mission ne donne que le but : tout ce qu'on sait est ici, réponse du cadenas comprise. */
  const noted = () => { const known = scene.escape_clues.filter((c) => c.reveals.length && (s.skipped || trial || s.investigation.opened.includes(c.id))); return [h("li", { class: "cle" }, h("small", null, g.text(scene.unlock.prompt)), h("p", null, g.text(String(scene.unlock.answer)))), ...known.map((c) => h("li", null, h("small", null, c.name), h("p", null, g.text(noteOf(c).replace(/\s*[|/]\s+|\n/g, " · ")))))]; };
  function recall(first = false): void {
    g.cue("page_turn"); el.classList.add("carnet-lu"); const notes = noted();
    g.dialog(h("div", { class: "feuille petite rappel" }, h("h2", null, h("img", { src: ui("carnet"), alt: "" }), "Mon carnet"), first ? h("p", { class: "avant-tout" }, icon("warning"), NOTES_FIRST) : null, h("p", { class: "mission-rappel" }, h("b", null, "Mission : "), g.text(scene.unlock.mission)), h("ul", null, notes), first ? h("div", { class: "boutons" }, button(NOTES_GO, () => g.closeDialog(), { look: "jaune", big: true, icon: "check" })) : null), { label: "Carnet" });
  }
  // Sans le carnet, on ne peut rien écrire. Sur ordinateur il reste ouvert sous le script ; sur téléphone il s'ouvre tout seul en arrivant, et son bouton porte son nom.
  const carnet = !sketch && !trial?.c.hors_serie;
  if (carnet && !phone) {
    const list = h("ul", null, noted()), tab = h("button", { type: "button", class: "volet-titre", "aria-expanded": "true", onclick: () => { const on = volet.classList.toggle("replie"); tab.setAttribute("aria-expanded", String(!on)); g.cue("page_turn"); foldedNotes = on; } }, h("img", { src: ui("carnet"), alt: "" }), h("b", null, "Mon carnet"), h("span", null, NOTES_STRIP), icon("caret-down")), volet = h("aside", { class: "volet-carnet", "data-tip": "notebook", "aria-label": "Mon carnet" }, tab, list);
    if (foldedNotes) { volet.classList.add("replie"); tab.setAttribute("aria-expanded", "false"); } plan.after(volet);
  }

  // « La case vide » : tant que l'élève n'a rien glissé, une main fantôme montre le geste, de la réserve jusqu'au trou.
  let lastTouch = performance.now(); const touched = () => { lastTouch = performance.now(); el.querySelector(".main-fantome")?.remove(); };
  const showHow = game?.type === "compléter" && !g.calm ? window.setInterval(() => {
    if (mode !== "ecrire" || performance.now() - lastTouch < 2600 || el.querySelector(".main-fantome") || document.querySelector(".voile, .conseil")) return;
    const from = el.querySelector<HTMLElement>(".rayon .article .b"), to = el.querySelector<HTMLElement>(".plan input.trou, .plan .case-bloc.trou"); if (!from || !to) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), base = el.getBoundingClientRect(); if (!a.width || !b.width) return;
    const copy = from.cloneNode(true) as HTMLElement, ghost = h("div", { class: "main-fantome", "aria-hidden": "true", style: { left: `${a.left - base.left}px`, top: `${a.top - base.top}px`, "--dx": `${b.left - a.left}px`, "--dy": `${b.top - a.top}px` } }, copy, icon("hand-pointing"));
    ghost.addEventListener("animationend", () => { ghost.remove(); lastTouch = performance.now() - 1200; }); el.append(ghost);
  }, 500) : 0;
  if (showHow) el.addEventListener("pointerdown", touched, true);
  return { el, back, leave: () => { cancelAnimationFrame(raf); reel.stop(); clearInterval(tick); clearInterval(roam); clearInterval(showHow); stop(); ghost?.close(); ed.close(); stage.destroy(); g.coach.hush = []; if (s.phase === "workshop") { s = withScript(s, ed.now); keep(g, s); } },
    ready: () => { void document.fonts.ready.then(() => { fitText(mission, mission.querySelector(":scope > div")!); g.coach.hush = [...(k?.hush ?? []), ...(desk ? ["run", "fail"] as const : [])]; ed.open(); const tips = () => { if (film0 && (!s.failed_attempts || game?.type === "détective")) { setTimeout(showFilm, 500); return; } if (desk) return; g.tip("bench"); if (!sketch && !trial) g.tip("recall"); if (carnet && phone && !s.failed_attempts && !readNotes.has(scene.id)) { readNotes.add(scene.id); const wait = setInterval(() => { if (!el.isConnected) { clearInterval(wait); return; } if (document.querySelector(".voile, .conseil")) return; clearInterval(wait); if (mode === "ecrire") recall(true); }, 400); } if (stage.tracked) g.tip("tracks"); else if (sketch ? sketch.k.grid : coords) g.tip("coordinates"); }; 
      // Une façon de jouer jamais vue s'explique d'abord. Un bloc nouveau arrive comme un pouvoir, à la dernière étape s'il y en a plusieurs.
      const first = k && !isSketched(g.profile, sketch!.of, k) && !s.failed_attempts, rules = () => { if (first && isNewGame(g, k) && (stages === 1 || stepAt === 0)) presentGame(g, scene, k, tips, false); else tips(); }, power = () => { if (k?.new_block && !warm && (first || stages > 1) && !s.failed_attempts) presentPower(g, scene, k, rules); else rules(); };
      if (k?.twist && !warm && stages > 1 && !s.failed_attempts) presentTwist(g, k, power); else power(); }); },
    key: (e) => {
      const k = e.key, ctrl = e.ctrlKey || e.metaKey; if (ctrl && k === "Enter") { begin(); return true; }
      if (e.target instanceof HTMLInputElement && e.target.type === "text") return; if (k === "Escape" && !ed.holding && !ed.chosen && mode === "jouer") { edit(); return true; } if (ed.key(e)) return true; if (ctrl || e.altKey) return; if (k === "Escape") return true;
      if (k.toLowerCase() === "i") { (el.querySelector(".indice") as HTMLElement | null)?.click(); return true; } if (k.toLowerCase() === "m") { (el.querySelector(".son") as HTMLElement | null)?.click(); return true; }
      if (mode === "jouer") { if (k === " " && !(e.target instanceof HTMLButtonElement)) { halt.click(); return true; } if (k === "ArrowRight" && !(e.target as Element).closest("[type=range]")) { step.click(); return true; } if (k.toLowerCase() === "r") { show(shown); return true; } }
    } };
};

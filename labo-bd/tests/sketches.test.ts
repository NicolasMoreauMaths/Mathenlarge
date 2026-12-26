// Les esquisses : jamais deux fois le même niveau, une nouveauté à la fois, et plusieurs bonnes réponses acceptées.
import assert from "node:assert/strict";
import { test } from "node:test";
import { chase, judge, pathOf } from "../src/engine/judge.ts";
import { newProfile, readProfile, recordSketch, saveDraft, readDraft, type Profile } from "../src/engine/profile.ts";
import { launch, newSession, withScript, type Session, type Summary } from "../src/engine/session.ts";
import { isRemote, isSketchOpen, nextSketch, pressed, putTrap, sketchId, sketchScene, solvedScene, without } from "../src/engine/sketches.ts";
import type { Ast, Scene } from "../src/schemas/index.ts";
import { errorsAfter } from "./broken.ts";
import { allScenes, ast, b, content, costume, flag, move, sayf, wait } from "./kit.ts";

const all = allScenes.flatMap((of) => of.sketches.map((k) => ({ of, k, s: sketchScene(of, k) }))), get = (id: string) => all.find((x) => x.k.id === id) ?? assert.fail(id);
const result = (id: string, a: Ast) => judge(get(id).s, a, content.rules).outcome, wins = (id: string, ...x: Ast[]) => { for (const a of x) assert.equal(result(id, a), "success", `${id} : ${JSON.stringify(a)}`); }, loses = (id: string, ...x: Ast[]) => { for (const a of x) assert.notEqual(result(id, a), "success", `${id} : ${JSON.stringify(a)}`); };
const hero = (...x: Parameters<typeof flag>[1][]) => ast(flag("hero", ...x)), look = (degrees: number) => b("point_direction", { degrees }), fly = (target: string) => b("glide_to", { target });
const duo = (a: Parameters<typeof flag>[1][], other: string, c: Parameters<typeof flag>[1][]) => ast(flag("hero", ...a), flag(other, ...c));
const summary = (id: string, failed_attempts = 0): Summary => { const { of, k } = get(id), s = solvedScene(of, k), n = newSession(s, "pixelle", 1), q: Session = { ...n, phase: "workshop", failed_attempts, investigation: { ...n.investigation, unlocked: true } }, r = launch(s, withScript(q, k.solution_ast), content.rules); return (r.ready && r.summary) || assert.fail(id); };
const done = (p: Profile, id: string, fails = 0) => recordSketch(p, sketchId(get(id).of, get(id).k), summary(id, fails));

/** Le script du décor reste en place : on ne remplace que celui de l'élève. */
const among = (id: string, ...x: Parameters<typeof flag>[1][]): Ast => ({ scripts: get(id).k.starter_ast.scripts.map((s) => (s.locked ? s : { ...s, body: x as never })) });

test("l'album de 6e prépare chacune de ses scènes, sans jamais refaire deux fois le même niveau", () => {
  const album = content.arcs[0]!, games = all.map((x) => x.k.game.type); for (const s of album.scenes) assert.ok(s.sketches.length, s.id);
  assert.ok(all.length >= 15); assert.equal(new Set(all.map((x) => x.k.title)).size, all.length); assert.equal(new Set(all.map((x) => x.k.stage.backdrop)).size, all.length, "un lieu différent à chaque fois");
  assert.ok(new Set(games).size >= 11); for (let i = 1; i < games.length; i++) assert.notEqual(games[i], games[i - 1], all[i]!.k.title);
  assert.equal(new Set(all.map((x) => x.k.idea)).size, all.length); assert.ok(isRemote(all[0]!.k), "on commence par jouer, pas par assembler"); assert.equal(all[1]!.k.par_block_count, 2, "puis un seul bloc à poser");
});

test("plusieurs bonnes façons de réussir une esquisse", () => {
  wins("premier-mot", hero(sayf("Salut !")), hero(sayf("Bonjour !"), sayf("Ça va ?"))); wins("discours", hero(sayf("Un"), sayf("Deux"), sayf("Trois"), sayf("Quatre")));
  wins("panne-de-courant", hero(move(110), look(90), move(310)), hero(move(60), move(60), look(90), move(160), move(160)));
  wins("soleil", hero(wait(1), wait(1), wait(1), move(360)), hero(wait(5), move(350))); wins("reflet", among("reflet", costume("camouflage"), sayf("coucou", 1), costume("héros")));
  wins("deux-boutons", duo([fly("bouton-b")], "phylactere", [fly("bouton-a")]), duo([wait(2), fly("bouton-a")], "phylactere", [fly("bouton-b")]));
  wins("la-blague", duo([sayf("Toc toc !"), wait(2), sayf("C'est moi !")], "croquis", [wait(2), sayf("Qui est là ?")]), duo([wait(3), sayf("Quoi ?", 1), wait(2), sayf("Ah.")], "croquis", [sayf("Tu sais quoi ?", 3), wait(1), sayf("Rien.", 2)]));
});

test("les erreurs attendues ratent, avec une explication", () => {
  loses("discours", hero(sayf("Un"), sayf("Deux")), hero(sayf("Bonjour !"), sayf("Bonjour !"), sayf("Bonjour !")));
  loses("panne-de-courant", hero(look(90), move(200)), hero(move(120), move(320)), hero(move(120), look(90), move(200))); loses("soleil", hero(move(360)), hero(wait(1), move(360)), hero(wait(9), move(360)));
  loses("reflet", among("reflet", costume("camouflage"), sayf("Coucou !")), among("reflet", costume("héros"), sayf("Coucou !"), costume("camouflage")), among("reflet", costume("camouflage"), sayf("Bonjour !"), costume("héros")));
  const cry = sayf("SURPRISE !"), open = costume("ouverte"); loses("anniversaire", among("anniversaire", cry, open, wait(3)), among("anniversaire", open, wait(3), cry), among("anniversaire", wait(3), cry, open)); wins("anniversaire", among("anniversaire", wait(3), open, cry));
  loses("deux-boutons", hero(fly("bouton-a")), duo([fly("bouton-a")], "phylactere", [fly("bouton-a")])); loses("concert", hero(wait(2), sayf("LAAA !", 1), wait(4), sayf("LAAA !", 1)), hero(wait(1), sayf("LAAA !", 1), wait(4), sayf("LAAA !", 1)));
  loses("la-blague", duo([sayf("Toc toc !"), sayf("C'est moi !")], "croquis", [sayf("Qui est là ?")]), hero(sayf("Un"), sayf("Deux"), sayf("Trois")));
  for (const { s, k } of all) { const a = judge(s, k.starter_ast, content.rules); assert.notEqual(a.outcome, "success", k.id); assert.ok(a.structure.length || a.cases[0]!.feedback.length || a.cases[0]!.blocked_text, `${k.id} : raté sans explication`); }
});

test("intrus, suspects, piège : une seule réponse est la bonne", () => {
  for (const { of, k, s } of all) {
    const g = k.game, ok = (scene: Scene, a: Ast) => judge(scene, a, content.rules).outcome === "success";
    if (g.type === "intrus") { const n = k.starter_ast.scripts[0]!.body.length; assert.deepEqual([...Array(n).keys()].filter((i) => ok(s, without(k.starter_ast, i))), [g.at], k.id); }
    if (g.type === "détective") assert.deepEqual(g.scripts.flatMap((a, i) => (ok(s, a) ? [i] : [])), [g.answer], k.id);
    if (g.type === "piège") { const at = (x: number, y: number) => { const t = sketchScene(of, k); putTrap(t, g.zone, x, y); return ok(t, k.starter_ast); }; assert.ok(at(g.x, g.y)); assert.ok(at(g.x + 20, g.y + 20), "à une demi-dalle près, ça va"); assert.ok(!at(g.x - 80, g.y) && !at(g.x + 80, g.y) && !at(g.x, g.y - 80)); assert.notEqual(k.stage.zones.find((z) => z.id === g.zone)!.x, g.x, "la scène d'origine n'a pas bougé"); }
  }
});

test("à la télécommande, chaque appui écrit un bloc, et le temps s'arrête avec le script", () => {
  const { s, k } = get("conduits"), g = k.game; assert.ok(g.type === "piloter"); const [up, right, , go] = g.keys as [never, never, never, never]; let a = k.starter_ast;
  for (const x of [up, go, go, go, right, go]) a = pressed(a, x); assert.equal(a.scripts[0]!.body.length, 6); assert.equal(k.starter_ast.scripts[0]!.body.length, 0);
  const c = judge(s, a, content.rules).cases[0]!; assert.deepEqual(pathOf(c.opening.actors.hero!, c.events, "hero"), [[60, 60], [60, 300], [140, 300]], "avancer trois fois tout droit fait un seul trait");
  assert.equal(judge(s, pressed(pressed(k.starter_ast, right), go), content.rules).outcome, "blocked", "la paroi arrête");
  const p = get("poursuite"), hop = (...z: string[]) => { const r = judge(p.s, among("poursuite", ...z.map(fly)), content.rules).cases[0]!; return { hits: chase(r.opening, r.events, "hero", "gommeur"), end: r.events.at(-1)!.at, won: r.outcome === "success" }; };
  assert.deepEqual([hop("soleil").hits, hop("soleil", "etoile").hits, hop("soleil", "lune").hits, hop("lune", "etoile", "lune").hits], [1, 2, 0, 2]); assert.ok(hop("lune", "soleil", "lune", "antenne", "soleil").won, "on peut la rejoindre en route"); assert.ok(hop("soleil").end < 1.5, "un appui, un tour");
});

test("les niveaux s'ouvrent l'un après l'autre, sans rang ni points", () => {
  const of = allScenes[1]!, [first, second] = of.sketches; let p = newProfile(content, 1);
  assert.equal(nextSketch(p, of), first); assert.ok(isSketchOpen(p, of, first!) && !isSketchOpen(p, of, second!)); p = done(p, first!.id); assert.equal(nextSketch(p, of), second); assert.ok(isSketchOpen(p, of, first!), "on peut y rejouer");
  for (const k of of.sketches) p = done(p, k.id, 1); assert.equal(nextSketch(p, of), null, "la grande scène est prête"); assert.deepEqual([p.scenes, p.arcs], [{}, {}], "ni rang ni points");
});

test("une partie d'avant les esquisses garde ses scènes ouvertes, et la sauvegarde retient les nouvelles", () => {
  const of = allScenes[1]!, { sketches: _, ...old } = newProfile(content, 3), p = readProfile(content, { ...old, scenes: { [of.id]: { done: true } } })!;
  assert.deepEqual(p.sketches, {}); assert.equal(nextSketch(p, of), null); assert.equal(nextSketch(saveDraft(newProfile(content, 1), newSession(of, "pixelle", 1)), of), null, "scène commencée");
  const { s } = get("soleil"), n = newSession(s, "pixelle", 1), q = saveDraft(p, { ...n, phase: "workshop", investigation: { ...n.investigation, unlocked: true } }); assert.ok(readDraft(content, q, s), "le brouillon se relit");
  const r = readProfile(content, JSON.parse(JSON.stringify(done(p, "soleil"))))!; assert.ok(r.sketches[s.id]!.first_try);
});

test("le contrôle du contenu refuse les redites et les esquisses abîmées", () => {
  type Bank = Parameters<Parameters<typeof errorsAfter>[0]>[0]; const says = (change: (b: Bank) => void, what: RegExp) => assert.match(errorsAfter(change), what), at = (x: Bank, id: string, i = 0) => (x.scene(id) as any).sketches[i];
  says((x) => { at(x, "6e-02", 3).stage.backdrop = "hall-dalles"; }, /même lieu que « Le piège à Rature »/); says((x) => { (x.scene("6e-01") as any).sketches.splice(0, 0, { ...structuredClone(at(x, "6e-02", 1)), id: "bis" }); }, /même façon de jouer que juste avant/);
  says((x) => { const k = at(x, "6e-01", 3); k.game = { type: "programmer" }; }, /se joue comme « Premier mot »/);
  says((x) => { (x.scene("6e-02") as any).sketches.splice(0, 3); }, /2 blocs nouveaux d'un coup/); says((x) => { (x.scene("6e-04") as any).sketches = []; }, /la grande scène demande un bloc jamais vu : glide_to/);
  says((x) => { delete at(x, "6e-01", 1).new_block; }, /annonce-le/); says((x) => { at(x, "6e-02").stage.zones[0].w = 90; }, /garder la taille/); says((x) => { at(x, "6e-01").stage.zones[0].art = "6e-01-kiosque/tresor"; }, /pas dessiné|dessiné nulle part/);
  says((x) => { at(x, "6e-02").game.x = 120; }, /la solution échoue/); says((x) => { at(x, "6e-01", 2).game.at = 0; }, /sans l'intrus n'est pas la solution/); says((x) => { at(x, "6e-07").game.keys.length = 2; }, /ne se joue pas avec cette télécommande/);
});

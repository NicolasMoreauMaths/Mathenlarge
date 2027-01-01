// Les esquisses : jamais deux fois le même niveau, une nouveauté à la fois, et plusieurs bonnes réponses acceptées.
import assert from "node:assert/strict";
import { test } from "node:test";
import { chase, judge, pathOf, playCase, sameInk } from "../src/engine/judge.ts";
import { newProfile, readProfile, recordSketch, saveDraft, readDraft, type Profile } from "../src/engine/profile.ts";
import { launch, newSession, withScript, type Session, type Summary } from "../src/engine/session.ts";
import { bundle, changes, fold, isRemote, isSketchOpen, leftOver, nextSketch, pieces, pressed, putAnswers, putTrap, sketchId, sketchScene, solvedScene, stepsOf, unfold, used, without } from "../src/engine/sketches.ts";
import { filmed, interrogate, quizOf, still } from "../src/engine/tables.ts";
import { shipped } from "../src/scripts/build.ts";
import type { Ast, Scene } from "../src/schemas/index.ts";
import { errorsAfter } from "./broken.ts";
import { allScenes, ast, b, content, costume, flag, move, sayf, wait } from "./kit.ts";

const all = allScenes.flatMap((of) => of.sketches.map((k) => ({ of, k, s: sketchScene(of, k) }))), get = (id: string) => all.find((x) => x.k.id === id) ?? assert.fail(id);
const result = (id: string, a: Ast) => judge(get(id).s, a, content.rules).outcome, wins = (id: string, ...x: Ast[]) => { for (const a of x) assert.equal(result(id, a), "success", `${id} : ${JSON.stringify(a)}`); }, loses = (id: string, ...x: Ast[]) => { for (const a of x) assert.notEqual(result(id, a), "success", `${id} : ${JSON.stringify(a)}`); };
const hero = (...x: Parameters<typeof flag>[1][]) => ast(flag("hero", ...x)), look = (degrees: number) => b("point_direction", { degrees }), fly = (target: string) => b("glide_to", { target });
const duo = (a: Parameters<typeof flag>[1][], other: string, c: Parameters<typeof flag>[1][]) => ast(flag("hero", ...a), flag(other, ...c));
const summary = (id: string, failed_attempts = 0): Summary => { const { of, k } = get(id), s = solvedScene(of, k), n = newSession(s, "pixelle", 1), q: Session = { ...n, phase: "workshop", failed_attempts, investigation: { ...n.investigation, unlocked: true } }, r = launch(s, withScript(q, k.solution_ast), content.rules); return (r.ready && r.summary) || assert.fail(id); };
const done = (p: Profile, id: string, fails = 0) => recordSketch(p, sketchId(get(id).of, get(id).k), summary(id, fails));

/** Le script est déjà juste : c'est la réponse de l'élève qui compte. */
const READ = new Set(["crocheter", "ranger", "calculer", "repérer", "aiguiller"]);
/** Le script du décor reste en place : on ne remplace que celui de l'élève. */
const among = (id: string, ...x: Parameters<typeof flag>[1][]): Ast => ({ scripts: get(id).k.starter_ast.scripts.map((s) => (s.locked ? s : { ...s, body: x as never })) });

test("chaque album prépare toutes ses scènes, sans jamais refaire deux fois le même niveau", () => {
  const only = (list: unknown[], what: string) => assert.equal(new Set(list).size, list.length, what);
  for (const arc of content.arcs) {
    const mine = all.filter((x) => arc.scenes.includes(x.of)), games = mine.map((x) => x.k.game.type); for (const s of arc.scenes) assert.ok(s.sketches.length, s.id);
    assert.ok(mine.length >= 28, `${arc.id} : de quoi travailler toute une année`); assert.ok(new Set(games).size >= 14, `${arc.id} : pas assez de façons de jouer`);
    // Un décor ne revient qu'une fois, et bien plus tard.
    const places = mine.filter((x) => !x.k.sequel).map((x) => x.k.stage.backdrop), mine2 = mine.filter((x) => !x.k.sequel); places.forEach((p, i) => { const before = places.slice(0, i).lastIndexOf(p); assert.ok(places.filter((q) => q === p).length <= 2, `${arc.id} : ${p} sert trop souvent`); if (before >= 0) assert.ok(i - before >= 6, `${mine2[i]!.k.id} : même lieu que ${mine2[before]!.k.id}`); });
    // Jamais un pouvoir à chaque niveau : après un bloc nouveau, au moins deux niveaux pour s'en servir.
    const powers = mine.flatMap((x, i) => (x.k.new_block ? [i] : [])); for (let i = 1; i < powers.length; i++) { const gap = powers[i]! - powers[i - 1]! - 1 + (mine[powers[i]!]!.of === mine[powers[i - 1]!]!.of ? 0 : 1); assert.ok(gap >= 2, `${mine[powers[i]!]!.k.id} : un pouvoir trop tôt après ${mine[powers[i - 1]!]!.k.id}`); }
    assert.ok(powers.length * 3 <= mine.length, `${arc.id} : trop de pouvoirs pour si peu de niveaux`);
    for (let i = 1; i < games.length; i++) assert.notEqual(games[i], games[i - 1], mine[i]!.k.title);
  }
  only(all.map((x) => x.k.title), "titres"); only(all.map((x) => x.k.idea), "idées"); only(all.map((x) => x.k.id), "noms");
  assert.ok(isRemote(all[0]!.k), "on commence par jouer, pas par assembler"); assert.equal(all[1]!.k.par_block_count, 2, "puis un seul bloc à poser");
});

test("plusieurs bonnes façons de réussir une esquisse", () => {
  wins("premier-mot", hero(sayf("Salut !")), hero(sayf("Bonjour !"), sayf("Ça va ?"))); wins("discours", hero(sayf("Un"), sayf("Deux"), sayf("Trois"), sayf("Quatre")));
  wins("panne-de-courant", hero(move(140), look(90), move(340)), hero(move(75), move(75), look(90), move(175), move(175)));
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
  for (const { s, k } of all.filter((x) => !READ.has(x.k.game.type))) { const a = judge(s, k.starter_ast, content.rules); assert.notEqual(a.outcome, "success", k.id); assert.ok(a.structure.length || a.cases[0]!.feedback.length || a.cases[0]!.blocked_text, `${k.id} : raté sans explication`); }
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

test("un niveau ajouté plus haut ne fait reculer personne", () => {
  const of = allScenes.find((x) => x.sketches.some((k) => k.id === "commande-brutus"))!, i = of.sketches.findIndex((k) => k.id === "commande-brutus"); let p = newProfile(content, 1);
  for (const [j, k] of of.sketches.entries()) if (j !== i && j <= i + 1) p = done(p, k.id); assert.equal(nextSketch(p, of), of.sketches[i + 2], "on continue là où on en était"); assert.ok(isSketchOpen(p, of, of.sketches[i]!), "et le niveau nouveau est ouvert"); assert.ok(!isSketchOpen(p, of, of.sketches[i + 3]!));
  for (const [j, k] of of.sketches.entries()) if (j !== i) p = done(p, k.id); assert.equal(nextSketch(p, of), null, "la grande scène ne se referme pas");
});

test("montrer le bon bloc : chaque réponse existe, le script marche déjà, et le film d'avant montre le problème", () => {
  const mine = all.filter((x) => x.k.game.type === "repérer"); assert.deepEqual([...new Set(mine.map((x) => x.of.id.slice(0, 2)))], ["6e", "5e", "4e", "3e"], "un barreau « reconnaître » dans chaque album");
  for (const { s, k } of mine) { assert.equal(judge(s, k.starter_ast, content.rules).outcome, "success", k.id); if (k.game.type === "repérer" && k.game.film) assert.notEqual(judge(s, k.game.film, content.rules).outcome, "success", k.id); }
  assert.match(errorsAfter((x) => { const k = (x.scene("4e-03") as any).sketches.find((y: any) => y.id === "commande-brutus"); k.game.finds[0].at = ["croquis-script/12"]; }), /ne désigne aucun bloc/);
});

test("une partie d'avant les esquisses garde ses scènes ouvertes, et la sauvegarde retient les nouvelles", () => {
  const of = allScenes[1]!, { sketches: _, ...old } = newProfile(content, 3), p = readProfile(content, { ...old, scenes: { [of.id]: { done: true } } })!;
  assert.deepEqual(p.sketches, {}); assert.equal(nextSketch(p, of), null); assert.equal(nextSketch(saveDraft(newProfile(content, 1), newSession(of, "pixelle", 1)), of), null, "scène commencée");
  const { s } = get("soleil"), n = newSession(s, "pixelle", 1), q = saveDraft(p, { ...n, phase: "workshop", investigation: { ...n.investigation, unlocked: true } }); assert.ok(readDraft(content, q, s), "le brouillon se relit");
  const r = readProfile(content, JSON.parse(JSON.stringify(done(p, "soleil"))))!; assert.ok(r.sketches[s.id]!.first_try);
});

test("le contrôle du contenu refuse les redites et les esquisses abîmées", () => {
  type Bank = Parameters<Parameters<typeof errorsAfter>[0]>[0]; const says = (change: (b: Bank) => void, what: RegExp) => assert.match(errorsAfter(change), what), at = (x: Bank, id: string, i = 0) => (x.scene(id) as any).sketches[i];
  says((x) => { at(x, "6e-02", 5).stage.backdrop = "hall-dalles"; }, /même lieu que « Le piège à Rature »/); says((x) => { (x.scene("6e-01") as any).sketches.splice(0, 0, { ...structuredClone(at(x, "6e-02", 5)), id: "bis" }); }, /même façon de jouer que juste avant/);
  says((x) => { const k = at(x, "6e-01", 3); k.game = { type: "programmer" }; }, /se joue comme « Premier mot »/);
  says((x) => { (x.scene("6e-02") as any).sketches.splice(0, 5); }, /2 blocs nouveaux d'un coup/); says((x) => { (x.scene("6e-04") as any).sketches = []; }, /la grande scène demande un bloc jamais vu : glide_to/);
  says((x) => { delete at(x, "6e-01", 1).new_block; }, /annonce-le/); says((x) => { at(x, "6e-02", 1).stage.zones[0].w = 90; }, /garder la taille/); says((x) => { at(x, "6e-02").reveal.train = "tram"; }, /dénouement : il manque/); says((x) => { at(x, "6e-02").reveal.door = "trou"; }, /dénouement : il manque/); says((x) => { at(x, "6e-01").stage.zones[0].art = "6e-01-kiosque/tresor"; }, /pas dessiné|dessiné nulle part/);
  says((x) => { at(x, "6e-02", 1).game.x = 110; }, /la solution échoue/); says((x) => { at(x, "6e-01", 2).game.at = 0; }, /sans l'intrus n'est pas la solution/); says((x) => { at(x, "6e-07", 2).game.keys.length = 2; }, /ne se joue pas avec cette télécommande/);
  // Le rythme : un pouvoir sert tout de suite, le suivant attend, l'élève pose chaque bloc avant la grande scène, et un décor ne revient pas trois fois.
  says((x) => { (x.scene("6e-02") as any).sketches.splice(1, 4); }, /laisse au moins 2 niveaux pour s'en servir avant « point_direction »/); says((x) => { (x.scene("6e-03") as any).sketches.splice(1, 1); }, /vient de donner « switch_costume » : ce niveau doit s'en servir/);
  says((x) => { (x.scene("5e-02") as any).sketches.splice(6, 1); }, /n'a jamais posé lui-même : say_for/); says((x) => { at(x, "5e-07", 4).stage.backdrop = "toit"; }, /ce décor a déjà servi 2 fois/);
  says((x) => { at(x, "3e-01", 2).late = ["repeat"]; }, /`late` nomme des blocs de la réserve/);
});

test("les maths passent après le bloc : pistes graduées lisibles, pas de repère avant de l'avoir appris", () => {
  const opsOf = (x: unknown): string[] => (JSON.stringify(x).match(/"op":"([a-z_]+)"/g) ?? []).map((m) => m.slice(6, -1));
  type Bank = Parameters<Parameters<typeof errorsAfter>[0]>[0]; const says = (change: (b: Bank) => void, what: RegExp) => assert.match(errorsAfter(change), what), at = (x: Bank, id: string, i = 0) => (x.scene(id) as any).sketches[i];
  for (const { s, k } of all) { if (s.id.startsWith("6e")) { assert.ok(!k.grid, `${k.id} : pas de repère en 6e`); for (const op of opsOf(k.solution_ast)) assert.ok(!["go_to_xy", "change_x", "change_y"].includes(op), `${k.id} : ${op}`); } for (const t of k.stage.tracks ?? []) assert.equal(Math.abs(t.to - t.from) % t.step, 0, k.id); }
  const first = all.filter(({ s }) => s.id.startsWith("5e")).map(({ k }) => k), plane = first.findIndex((k) => k.grid), lane = (axis: string) => first.findIndex((k) => (k.stage.tracks ?? []).some((t) => t.look === "droite" && t.axis === axis));
  assert.ok(lane("x") >= 0 && lane("x") < lane("y") && lane("y") < plane, "5e : x, puis y, puis le plan");
  says((x) => { at(x, "6e-02").grid = true; delete at(x, "6e-02").stage.tracks; }, /pas de repère à deux axes en 6e/); says((x) => { at(x, "6e-02").stage.tracks[0].to = 425; }, /nombre entier de graduations/);
  says((x) => { at(x, "6e-02").stage.tracks[0].zero = 240; }, /pas de nombre négatif/); says((x) => { at(x, "5e-01", 4).grid = true; delete at(x, "5e-01", 4).stage.tracks; }, /arrive après une droite graduée/);
  says((x) => { at(x, "5e-01", 1).stage.tracks[0].follow = ["personne"]; }, /absent de la scène/);
  // L'addition s'apprend avant la multiplication, et « réponse × réponse » ne vient qu'après deux calculs à la suite.
  for (const level of ["5e", "4e"]) { const ops = all.filter(({ s }) => s.id.startsWith(level)).map(({ k }) => opsOf(k.solution_ast)); assert.ok(ops.findIndex((o) => o.includes("add")) < ops.findIndex((o) => o.includes("multiply")), `${level} : ajouter d'abord`); }
  const fourth = all.filter(({ s }) => s.id.startsWith("4e")).map(({ k }) => k.id); assert.ok(fourth.indexOf("machine-a-sous") < fourth.indexOf("folle-chaudiere") && fourth.indexOf("atelier-skate") < fourth.indexOf("machine-a-sous"));
});

test("plier et déplier : la boucle ne prend que ce qui se répète vraiment", () => {
  const x = [move(10), wait(1), move(10), wait(1), move(10)]; assert.deepEqual(fold(x, 0, 1, 2), [b("repeat", { times: 2 }, { body: [move(10), wait(1)] }), move(10)]); assert.equal(fold(x, 0, 1, 3), null); assert.equal(fold(x, 0, 1, 1), null); assert.deepEqual(unfold(fold(x, 0, 1, 2)!, 0), x);
  const a = get("machine-danser").k.starter_ast, made = bundle(a, 0, 3, "danser")!; assert.equal(judge(get("machine-danser").s, made, content.rules).outcome, "success"); assert.notEqual(result("machine-danser", bundle(a, 0, 1, "danser")!), "success", "un motif trop court ne raccourcit pas assez"); assert.equal(bundle(a, 0, 4, "danser"), null, "ce motif-là ne revient pas");
});

test("en kit : la boîte se vide pièce par pièce, et chaque ordre faux se voit", () => {
  for (const { k } of all) if (k.game.type === "assembler") { assert.equal(leftOver(k.kit!, k.starter_ast).length, k.kit!.length, k.id); assert.equal(leftOver(k.kit!, k.solution_ast).length, 0, k.id); assert.equal(pieces(k.solution_ast).length, k.kit!.length, k.id); }
  wins("colis-en-kit", among("colis-en-kit", wait(4), move(160), move(160), sayf("Livraison !"))); loses("colis-en-kit", among("colis-en-kit", move(160), move(160), wait(4), sayf("Livraison !")), among("colis-en-kit", move(160), wait(4), sayf("Livraison !"), move(160)));
});

test("une panne : une seule case à changer, jamais plus", () => {
  for (const { k } of all) if (k.game.type === "dépanner") assert.equal(changes(k.starter_ast, k.solution_ast), 1, k.id);
  assert.equal(changes(hero(move(10)), hero(move(20))), 1); assert.equal(changes(hero(move(10), wait(1)), hero(move(20), wait(2))), 2); assert.equal(changes(hero(move(10)), hero(wait(10))), null);
});

test("les machines répondent, et un seul suspect répond comme elles", () => {
  const { s, k } = get("tirelire"), g = k.game; assert.ok(g.type === "interroger" && g.scripts); assert.deepEqual([[3], [3, 5], [3, 5, 2]].map((x) => interrogate(s, g.machine, x, content.rules).out), ["3", "8", "10"], "elle se souvient"); assert.ok(interrogate(s, g.machine, [3, 5], content.rules).skip > 0);
  for (const x of all) { const q = x.k.game; if ((q.type === "interroger" || q.type === "stopper") && q.scripts) assert.equal(q.scripts.filter((a) => judge(x.s, a, content.rules).outcome === "success").length, 1, x.k.id); }
});

test("serrures : la bonne réponse ouvre, les autres non, et elle ne part pas avec le jeu", () => {
  const opens = (id: string, v: string | number) => { const { of, k } = get(id), t = sketchScene(of, k); putAnswers(t, [v]); return judge(t, k.starter_ast, content.rules).outcome === "success"; };
  assert.deepEqual([...Array(41).keys()].filter((n) => opens("portier", n)), [14]); for (const w of ["BALLE", "BELLE", "BULLE"]) assert.ok(opens("mot-cache", w), `${w} convient aussi`); for (const w of ["TABLE", "BOIRE", "BAL"]) assert.ok(!opens("mot-cache", w), w);
  for (const { k, s, of } of all) if (k.game.type === "crocheter") { assert.equal(judge(solvedScene(of, k), k.starter_ast, content.rules).outcome, "success", k.id); assert.notEqual(judge(s, k.starter_ast, content.rules).outcome, "success", `${k.id} s'ouvre tout seul`); }
  for (const a of shipped(content).arcs) for (const x of a.scenes) for (const k of x.sketches) { assert.equal(k.solution_ast.scripts.length, 0); if (k.game.type === "crocheter") assert.deepEqual(k.game.answers, []); if (k.game.type === "piège") assert.deepEqual([k.game.x, k.game.y], [0, 0]); }
});

test("jouer l'ordinateur : une question par calcul, et la scène ne montre jamais la réponse d'avance", () => {
  for (const { s, k } of all) if (k.game.type === "calculer") {
    const c = playCase(s, k.solution_ast, s.validation_rules.cases[0]!, content.rules), tape = { opening: c.opening, events: c.events }, list = quizOf(k.solution_ast, c.events, c.opening.variables as Record<string, string | number>); assert.ok(list.length >= 3 && list.length <= 9, `${k.id} : ${list.length} questions`);
    for (const q of list) if (q.kind === "box") assert.equal(String(still(tape, q.at).view.variables[q.name]), q.old, `${k.id} : la boîte ${q.name} montre déjà la réponse`);
  }
});

test("planches en vrac : deux cases ne sont jamais pareilles", () => { for (const { s, k } of all) if (k.game.type === "ranger") { const f = filmed(s, k.solution_ast, k.game.frames, content.rules); assert.equal(new Set(f).size, f.length, k.id); } });

test("un dessin se juge à l'encre, pas au sens du trait", () => {
  const L: [number, number][] = [[0, 0], [0, 80], [80, 80]]; assert.ok(sameInk(L, [...L].reverse())); assert.ok(sameInk([[0, 0], [0, 80], [0, 0], [0, 80], [80, 80]], L), "repasser ne gêne pas"); assert.ok(!sameInk(L.slice(0, 2), L) && !sameInk([...L, [80, 0]], L)); assert.ok(!sameInk([[0, 0]], L));
  wins("initiale", hero(move(100), move(100), look(180), move(200), look(90), move(200))); loses("initiale", hero(move(200), look(180), move(200)), hero(look(180), move(200)));
  const { k } = get("fenetre"), other = structuredClone(k.solution_ast); for (const x of other.scripts) if (!x.locked) x.body = [b("repeat", { times: 4 }, { body: [b("call_block", { block: "carré" }), b("turn_left", { degrees: 90 })] })]; assert.equal(result("fenetre", other), "success", "tourner à gauche donne la même fenêtre");
});

test("tri, duel et devinette : la règle tient pour tous les cas, pas seulement le premier", () => {
  for (const id of ["tri-colis", "le-tri", "douze-jetons", "pierre-feuille", "devine", "sonde", "trieuse"]) assert.ok(get(id).s.validation_rules.cases.length >= 2, id);
  const say = (n: number) => sayf(String(n)), nim = (x: Parameters<typeof flag>[1]) => hero(b("repeat", { times: 3 }, { body: [b("ask", { question: "?" }), x] })); loses("douze-jetons", nim(say(1)), nim(say(3)), nim(b("say_for", { text: { op: "answer" }, seconds: 1 })));
});

test("un niveau en étapes : le bloc nouveau n'arrive qu'à la fin, et chaque étape demande plus que celle d'avant", () => {
  const staged = all.filter((x) => x.k.warmups); assert.ok(staged.length >= 2, "au moins deux niveaux en étapes");
  for (const { of, k } of staged) {
    const n = stepsOf(k), scenes = Array.from({ length: n }, (_, i) => sketchScene(of, k, i)), answers = [...k.warmups!.map((w) => w.solution_ast), k.solution_ast];
    scenes.forEach((s, i) => {
      assert.equal(judge(s, answers[i]!, content.rules).outcome, "success", `${k.id}, étape ${i + 1}`); if (i) assert.notEqual(judge(s, answers[i - 1]!, content.rules).outcome, "success", `${k.id} : l'étape ${i} suffit pour l'étape ${i + 1}`);
      for (const op of [k.new_block, ...(k.late ?? [])]) if (op) assert.equal(s.available_blocks.includes(op), i === n - 1, `${k.id} : « ${op} » à l'étape ${i + 1}`); assert.equal(s.id, sketchId(of, k)); assert.equal(s.unlock.mission, i === n - 1 ? k.mission : k.warmups![i]!.mission);
    });
    assert.deepEqual(sketchScene(of, k), scenes.at(-1), "sans numéro d'étape, la scène est celle du niveau");
    // Le stock oblige à changer d'idée : il reste moins de blocs qu'à l'étape d'avant, et bien moins que de gestes à faire.
    assert.ok(k.twist && content.casting.cast.some((m) => m.id === k.twist!.who)); if (!k.stock) continue;
    for (const [key, left] of Object.entries(k.stock)) { assert.equal(used(k.solution_ast, key), left); assert.ok(used(k.warmups!.at(-1)!.solution_ast, key) > left, `${k.id} : le stock ne gêne personne`); }
    // Le script plat, celui qu'on écrirait sans boucle, atteint le but : seul le stock l'interdit, pas le juge.
    const own = k.solution_ast.scripts.find((x) => !x.locked)!, loop = own.body.find((x) => x.op === "repeat")!, flat = { scripts: k.solution_ast.scripts.map((x) => (x === own ? { ...x, body: unfold(own.body, own.body.indexOf(loop)) } : x)) };
    assert.ok(used(flat, Object.keys(k.stock)[0]!) > Object.values(k.stock)[0]!); assert.ok(judge(scenes.at(-1)!, flat, content.rules).cases.every((c) => c.outcome === "success"));
  }
});
test("la boucle arrive par le besoin : là où elle est nouvelle, un niveau en étapes passe avant tout autre", () => {
  let seen = 0;
  for (const arc of content.arcs) {
    const first = arc.scenes.flatMap((s) => s.sketches).find((k) => JSON.stringify(k.solution_ast).includes('"op":"repeat"')); if (!first || (content.rules.sketches.basics[arc.level] ?? []).includes("repeat")) continue;
    seen++; assert.equal(first.new_block, "repeat", arc.id); assert.ok(first.warmups && first.twist && first.stock, `${arc.id} : « ${first.title} » utilise une boucle sans l'avoir amenée`);
  }
  assert.ok(seen >= 2);
});
test("« ajouter à » en 4e et « répéter jusqu'à » en 3e arrivent aussi par le besoin : une étape à la main, puis l'outil", () => {
  for (const [level, op] of [["4e", "change_variable"], ["3e", "repeat_until"]] as const) {
    const arc = content.arcs.find((a) => a.level === level)!, first = arc.scenes.flatMap((s) => s.sketches).find((k) => JSON.stringify([k.solution_ast, k.starter_ast]).includes(`"op":"${op}"`))!;
    assert.equal(first.new_block, op, `${level} : « ${first.title} »`); assert.ok(first.warmups && first.twist && first.late?.includes(op), `${level} : « ${first.title} » utilise « ${op} » sans l'avoir amené`);
    // L'étape à la main n'a qu'un essai ; le niveau lui-même en a plusieurs, que la solution de l'étape ne passe pas tous.
    assert.equal(first.warmups!.at(-1)!.validation_rules.cases.length, 1); assert.ok(first.validation_rules.cases.length >= 3);
    const of = arc.scenes.find((s) => s.sketches.includes(first))!, last = sketchScene(of, first), old = judge(last, first.warmups!.at(-1)!.solution_ast, content.rules);
    assert.ok(old.cases.some((c) => c.outcome !== "success"), `${first.id} : la réponse de l'étape d'avant suffit encore`);
  }
});
test("chaque bloc nouveau a son nom de pouvoir, et le contrôle refuse les étapes bancales", () => {
  for (const { k } of all) if (k.new_block) assert.ok(content.rules.sketches.powers[k.new_block], k.new_block);
  type Bank = Parameters<Parameters<typeof errorsAfter>[0]>[0]; const says = (change: (b: Bank) => void, what: RegExp) => assert.match(errorsAfter(change), what), lvl = (x: Bank) => (x.scene("5e-02") as any).sketches[0];
  says((x) => { delete x.rules.sketches.powers.repeat; }, /arrive comme un pouvoir/); says((x) => { delete lvl(x).warmups; }, /demandent des étapes/);
  says((x) => { const k = lvl(x); k.warmups[1].solution_ast = structuredClone(k.solution_ast); }, /n'arrive qu'à la dernière étape/); says((x) => { const k = lvl(x), own = k.solution_ast.scripts[0]; own.body = [own.body[0].body[0], ...own.body]; }, /stock de « un bond »/);
  says((x) => { lvl(x).twist.who = "personne"; }, /personnage inconnu/); says((x) => { lvl(x).warmups[0].validation_rules.cases[0].goals[0].zone = "drapeau-2"; }, /étape 1/);
  const shippedLvl = shipped(content).arcs.flatMap((a) => a.scenes).flatMap((s) => s.sketches).find((k) => k.warmups)!; assert.ok(shippedLvl.warmups!.every((w) => !w.solution_ast.scripts.length), "les solutions des étapes ne partent pas avec le jeu");
});

test("l'échelle : une idée se lit, se complète, puis s'écrit seul, dans chaque album", async () => {
  const { notionsOf, VALUE_IN, CALC_IN, BOX_LOOP, SCRIPTS } = await import("../src/content/ladder-check.ts");
  type Bank = Parameters<Parameters<typeof errorsAfter>[0]>[0]; const says = (change: (b: Bank) => void, what: RegExp) => assert.match(errorsAfter(change), what), drop = (x: Bank, scene: string, ...ids: string[]) => { const s = x.scene(scene) as any; s.sketches = s.sketches.filter((k: any) => !ids.includes(k.id)); };
  // Un geste n'est pas un bloc : glisser « réponse » dans « dire », c'est une idée à part entière.
  const of = (id: string) => notionsOf(all.find((x) => x.k.id === id)!.k.solution_ast, true);
  assert.ok(of("talkie").has(VALUE_IN) && !of("talkie").has(CALC_IN)); assert.ok(of("pourboire").has(CALC_IN)); assert.ok(of("pompes").has(BOX_LOOP)); assert.ok(of("chacun-sa-croix").has(SCRIPTS));
  // Chaque album a ses niveaux « il manque une case », et aucun ne demande autre chose que de remplir des cases.
  for (const arc of content.arcs.slice(1)) assert.ok(all.some((x) => arc.scenes.includes(x.of) && x.k.game.type === "compléter"), arc.id);
  for (const { k } of all) if (k.game.type === "compléter") assert.ok(JSON.stringify(k.starter_ast).includes("null") && !JSON.stringify(k.solution_ast).includes("null"), k.id);
  // Sans le barreau du milieu, le contrôle refuse le niveau d'écriture qui suit.
  says((x) => drop(x, "4e-02", "pourboire"), /code-tournant : l'élève doit écrire seul un calcul glissé dans une case, sans l'avoir complété avant/);
  says((x) => drop(x, "4e-03", "tableau-score"), /batterie : l'élève doit écrire seul la boîte, sans l'avoir complété avant/);
  says((x) => drop(x, "4e-03", "tableau-score", "guichet-musee", "commande-brutus"), /batterie : l'élève doit écrire seul la boîte, sans l'avoir lu ni complété avant/);
  says((x) => drop(x, "5e-01", "chacun-sa-croix"), /danse-crabe : l'élève doit écrire seul deux scripts à la fois/);
  // Le programme de calcul à boîtes : « réponse » n'est jamais la seule boîte. On lit (la balance, le porteur), on complète (le pressing, le compte-marches), puis on écrit (la billetterie).
  says((x) => { drop(x, "4e-06", "pressing"); drop(x, "4e-07", "podometre"); }, /billetterie : l'élève doit écrire seul un calcul rangé dans une boîte, sans l'avoir complété avant/);
  says((x) => { drop(x, "4e-04", "balance"); drop(x, "4e-06", "garde-difficile", "bagages", "pressing"); drop(x, "4e-07", "podometre", "coffre-bavard"); }, /billetterie : l'élève doit écrire seul un calcul rangé dans une boîte, sans l'avoir lu ni complété avant/);
  says((x) => { drop(x, "3e-02", "programme-brutus"); drop(x, "3e-03", "tour-magie"); }, /planche-geante : l'élève doit écrire seul un calcul rangé dans une boîte, sans l'avoir complété avant/);
  for (const arc of content.arcs.slice(2)) { const mixed = all.filter((x) => arc.scenes.includes(x.of) && /"op":"ask"/.test(JSON.stringify(x.k.solution_ast)) && /"op":"(set|change)_variable"/.test(JSON.stringify(x.k.solution_ast))); assert.ok(mixed.length >= 5, `${arc.id} : ${mixed.length} niveaux où une boîte range ce qu'on fait de la réponse`); }
  says((x) => drop(x, "3e-02", "pompes"), /decollage : l'élève doit écrire seul une boîte qui change dans une boucle/);
  // Un niveau en étapes amène lui-même son idée ; redevenu un niveau ordinaire, il en demande deux d'un coup.
  says((x) => { const k = (x.scene("5e-03") as any).sketches.find((y: any) => y.id === "echo"); delete k.warmups; delete k.twist; delete k.late; }, /echo : deux idées à écrire pour la première fois dans le même niveau/);
  // « La case vide » : rien d'autre ne change entre le départ et la solution.
  says((x) => { const k = (x.scene("5e-03") as any).sketches.find((y: any) => y.id === "haut-parleur"); k.starter_ast.scripts[0].body[0].args.question = "Qui ?"; }, /une à trois cases vides, et rien d'autre ne change/);
});

test("on trace une figure sur un sol vu de haut, jamais le long d'un mur", () => {
  type Bank = Parameters<Parameters<typeof errorsAfter>[0]>[0]; const says = (change: (b: Bank) => void, what: RegExp) => assert.match(errorsAfter(change), what), pick = (x: Bank, scene: string, id: string) => (x.scene(scene) as any).sketches.find((k: any) => k.id === id);
  const above = new Set(content.rules.backdrops.filter((b) => b.from_above).map((b) => b.id)); let n = 0;
  for (const { k } of all) if (k.validation_rules.cases[0]!.goals.some((g) => g.type === "path" && g.drawing)) { n++; assert.ok(above.has(k.stage.backdrop), `${k.id} : ${k.stage.backdrop}`); }
  assert.ok(n >= 7, "des tracés dans chaque album");
  says((x) => { pick(x, "4e-05", "cadre").stage.backdrop = "escalier"; }, /cadre : on trace une figure en marchant sur un sol vu de haut/);
  // La suite garde le lieu, et ce qui y a été peint ; ailleurs, c'est une redite.
  const next = all.find((x) => x.k.id === "panneau-danger")!.k; assert.ok(next.sequel && next.stage.inked?.length === 1);
  says((x) => { delete pick(x, "4e-05", "panneau-danger").sequel; }, /même lieu que « Le logo sur le toit »/);
  says((x) => { pick(x, "4e-05", "plan-conduit").sequel = true; }, /`sequel` : la suite se joue dans le lieu du niveau juste avant/);
});

test("une erreur classique est reconnue, et expliquée par quelqu'un", async () => {
  const { diagnose, MISTAKES } = await import("../src/engine/mistakes.ts"); const pick = (id: string) => structuredClone(all.find((x) => x.k.id === id)!.k) as any, seen = new Set<string>();
  const check = (id: string, change: (ast: any, k: any) => void, want: string | null) => { const k = pick(id), ast = structuredClone(k.solution_ast); change(ast, k); const got = diagnose(k, ast, k.game?.type === "ranger"); assert.equal(got, want, id); if (got) seen.add(got); };
  // La solution, elle, ne se fait jamais reprendre.
  for (const { k } of all) assert.equal(diagnose(k as any, k.solution_ast), null, k.id);
  check("chacun-sa-croix", (a) => { a.scripts[1].body[0].args.dx = 200; }, "sign_x");
  check("chacun-sa-croix", (a) => { a.scripts[1].body[0].args.dx = 50; }, "arrival");
  check("chacun-sa-croix", (a) => { a.scripts[0].body[0].args.dx = 100; }, "arrival");
  check("chacun-sa-croix", (a) => { a.scripts[0].body[0].args.dx = 300; }, null);
  check("panneau-danger", (a) => { a.scripts[0].body[0].body[1].args.degrees = 60; }, "corner");
  check("panneau-danger", (a) => { a.scripts[0].body[0].args.times = 4; }, "count");
  check("panneau-danger", (a) => { a.scripts[0].body[0].body[1].op = "turn_left"; }, "mirror");
  check("panneau-danger", (a) => { a.scripts[0].body[0].body.reverse(); }, "order");
  check("panneau-danger", (a) => { a.scripts[0].body.push(a.scripts[0].body[0].body.pop()); }, "out_of_loop");
  check("monte-charge", (a) => { const b = a.scripts[0].body.find((x: any) => x.op === "change_y"); b.args.dy = -b.args.dy; }, "sign_y");
  check("monte-charge", (a) => { a.scripts[0].body.find((x: any) => x.op === "change_y").op = "change_x"; a.scripts[0].body.forEach((x: any) => { if (x.args?.dy !== undefined && x.op === "change_x") { x.args = { dx: x.args.dy }; } }); }, "axis");
  check("haut-parleur", (a) => { const walk = (b: any[]): boolean => b.some((x) => { for (const k of Object.keys(x.args ?? {})) if (x.args[k]?.op === "answer") { x.args[k] = "réponse"; return true; } return walk(x.body ?? []); }); assert.ok(walk(a.scripts[0].body)); }, "word");
  // Les boîtes d'un programme de calcul : lire la boîte de départ à la place de celle du résultat, ou vider la boîte avec « mettre ».
  check("billetterie", (a) => { a.scripts[0].body[3].args.text = { op: "answer" }; }, "other_box");
  check("pressing", (a) => { a.scripts[0].body[4].args.text = { op: "variable", args: { variable: "capes" } }; }, "other_box");
  check("tour-magie", (a) => { a.scripts[0].body[3].args.value.args.b = { op: "variable", args: { variable: "résultat" } }; }, "other_box");
  check("billetterie", (a) => { const x = a.scripts[0].body[2]; x.op = "set_variable"; x.args = { variable: "prix", value: 3 }; }, "erase");
  // Conditions, choix, calculs, messages : les erreurs qui reviennent le plus en 4e et en 3e.
  const find = (list: any[], op: string): any => { for (const x of list) { if (x.op === op) return x; const y = find([...(x.body ?? []), ...(x.else ?? [])], op); if (y) return y; } }, part = (e: any, op: string): any => (!e || typeof e !== "object" ? null : e.op === op ? e : Object.values(e.args ?? {}).map((x) => part(x, op)).find(Boolean));
  check("batterie", (a) => { part(find(a.scripts[0].body, "if_else").args.condition, "greater").op = "less"; }, "compare");
  check("batterie", (a) => { part(find(a.scripts[0].body, "if_else").args.condition, "greater").args.b = 21; }, "limit");
  check("batterie", (a) => { const x = find(a.scripts[0].body, "if_else"); [x.body, x.else] = [x.else, x.body]; }, "branches");
  check("code-miroir", (a) => { const c = part(a.scripts[0].body[1].args.text, "subtract"); c.args = { a: c.args.b, b: c.args.a }; }, "backwards");
  check("code-miroir", (a) => { part(a.scripts[0].body[1].args.text, "subtract").op = "add"; }, "operation");
  check("planche-geante", (a) => { a.scripts[0].body.pop(); }, "silent");
  check("devine", (a) => { find(a.scripts[0].body, "broadcast").args.message = "MOINS"; }, "wrong_message");
  { const k = pick("tri-colis"), ast = structuredClone(k.solution_ast), x = part(find(ast.scripts[0].body, "if_else").args.condition, "or"); x.op = "and"; assert.equal(diagnose(k, ast), "logic"); seen.add("logic"); }
  { const s = allScenes.find((x) => x.id.startsWith("4e-07"))!, ast = structuredClone(s.solution_ast); ast.scripts[0]!.body.shift(); assert.equal(diagnose(s, ast), "no_reset"); seen.add("no_reset"); }
  check("dernier-metro", (a) => { const x = find(a.scripts[0].body, "move_steps"); x.args.steps = -x.args.steps; }, "sign_steps");
  for (const m of MISTAKES) assert.ok(seen.has(m), m);
  assert.equal(Object.keys(content.rules.mistakes.texts).length, MISTAKES.length); assert.ok(content.casting.cast.some((m) => m.id === content.rules.mistakes.who));
  assert.match(errorsAfter((x) => { ((x.scene("5e-01-escalier") as any).sketches.find((k: any) => k.id === "chacun-sa-croix").stage.actors.find((a: any) => a.id === "rature")).direction = -90; }), /regarde vers la gauche et son script ajoute un nombre négatif/);
  // Les solutions ne partent pas avec le jeu : seules des empreintes illisibles voyagent, et elles suffisent.
  const { shipped } = await import("../src/scripts/build.ts"); const sent = shipped(content).arcs.flatMap((a) => a.scenes.flatMap((s) => s.sketches)).find((k) => k.id === "panneau-danger")! as any;
  assert.equal(sent.solution_ast.scripts.length, 0); assert.equal(diagnose(sent, sent.starter_ast), "corner"); assert.ok(!JSON.stringify(sent.slips).includes("120"));
});

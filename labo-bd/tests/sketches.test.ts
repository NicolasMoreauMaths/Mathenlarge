// Les esquisses : une nouveauté à la fois, plusieurs bonnes réponses acceptées, et un déroulé qui s'adapte à l'élève.
import assert from "node:assert/strict";
import { test } from "node:test";
import { judge } from "../src/engine/judge.ts";
import { newProfile, readProfile, recordSketch, saveDraft, readDraft, type Profile } from "../src/engine/profile.ts";
import { launch, newSession, withScript, type Session, type Summary } from "../src/engine/session.ts";
import { isSketchOpen, isSpared, nextSketch, sketchId, sketchScene } from "../src/engine/sketches.ts";
import type { Ast } from "../src/schemas/index.ts";
import { errorsAfter } from "./broken.ts";
import { allScenes, ast, b, content, costume, flag, move, sayf, wait } from "./kit.ts";

const all = allScenes.flatMap((of) => of.sketches.map((k) => ({ of, k, s: sketchScene(of, k) }))), get = (id: string) => all.find((x) => x.k.id === id) ?? assert.fail(id);
const result = (id: string, a: Ast) => judge(get(id).s, a, content.rules).outcome, wins = (id: string, ...x: Ast[]) => { for (const a of x) assert.equal(result(id, a), "success", `${id} : ${JSON.stringify(a)}`); }, loses = (id: string, ...x: Ast[]) => { for (const a of x) assert.notEqual(result(id, a), "success", `${id} : ${JSON.stringify(a)}`); };
const hero = (...x: Parameters<typeof flag>[1][]) => ast(flag("hero", ...x)), look = (degrees: number) => b("point_direction", { degrees }), fly = (target: string) => b("glide_to", { target });
const summary = (id: string, failed_attempts = 0): Summary => { const { s, k } = get(id), n = newSession(s, "pixelle", 1), q: Session = { ...n, phase: "workshop", failed_attempts, investigation: { ...n.investigation, unlocked: true } }, r = launch(s, withScript(q, k.solution_ast), content.rules); return (r.ready && r.summary) || assert.fail(id); };
const done = (p: Profile, id: string, fails = 0) => recordSketch(p, sketchId(get(id).of, get(id).k), summary(id, fails));

test("l'album de 6e prépare chacune de ses scènes, sans jamais demander deux blocs nouveaux d'un coup", () => {
  const album = content.arcs[0]!; for (const s of album.scenes) assert.ok(s.sketches.length, s.id);
  assert.ok(all.length >= 15); assert.equal(new Set(all.map((x) => x.k.title)).size, all.length);
  assert.equal(album.scenes[0]!.sketches[0]!.par_block_count, 2, "le tout premier niveau : un seul bloc à poser");
});

test("plusieurs bonnes façons de réussir une esquisse", () => {
  wins("premier-mot", hero(sayf("Salut !")), hero(sayf("Bonjour !"), sayf("Ça va ?")));
  wins("bon-prenom", hero(sayf("marcel")), hero(sayf("Marcel !", 1)));
  wins("premiers-pas", hero(move(40), move(40), move(40)), hero(move(110))); wins("lever-les-yeux", hero(b("turn_left", { degrees: 90 }), move(160)));
  wins("le-virage", hero(move(40), move(40), move(40), look(180), move(160)));
  wins("pas-si-vite", hero(wait(1), wait(1), wait(1), sayf("présent")), hero(wait(5), sayf("Présent !")));
  wins("reveil-en-douceur", hero(wait(4), costume("héros"), sayf("Coucou"))); wins("chacun-son-tour", hero(sayf("Qui es-tu ?"), wait(5), sayf("Enchanté !")));
});

test("les erreurs attendues ratent, avec une explication", () => {
  loses("bon-prenom", hero(sayf("Bonjour !"))); loses("compte-a-rebours", hero(sayf("1"), sayf("2"), sayf("3")), hero(sayf("3 2 1")));
  loses("premiers-pas", hero(move(10)), hero(move(200))); loses("pile-dessus", hero(move(240))); loses("lever-les-yeux", hero(move(160)), hero(move(160), look(0)));
  loses("le-virage", hero(look(180), move(160), look(90), move(120))); loses("en-tenue", hero(costume("camouflage"))); loses("pas-si-vite", hero(sayf("Présent")), hero(wait(1), sayf("Présent")));
  loses("premier-vol", hero(fly("lune")), hero(fly("lune"), fly("etoile"))); loses("deux-lampes", hero(fly("lune"), fly("soleil"))); loses("reveil-en-douceur", hero(wait(4), sayf("Bonjour !")));
  loses("chacun-son-tour", hero(sayf("Qui es-tu ?"), sayf("Enchanté !"))); loses("repetition", hero(sayf("J'y suis !"), fly("antenne")));
  for (const { s, k } of all) { const a = judge(s, k.starter_ast, content.rules); assert.notEqual(a.outcome, "success", k.id); assert.ok(a.structure.length || a.cases[0]!.feedback.length || a.cases[0]!.blocked_text, `${k.id} : raté sans explication`); }
});

test("les niveaux s'ouvrent l'un après l'autre ; réussir du premier coup dispense de l'entraînement", () => {
  const of = allScenes[1]!, [first, again, third] = of.sketches; let p = newProfile(content, 1);
  assert.equal(nextSketch(p, of), first); assert.ok(isSketchOpen(p, of, first!) && !isSketchOpen(p, of, again!));
  const direct = done(p, "premiers-pas"), slow = done(p, "premiers-pas", 2);
  assert.ok(isSpared(direct, of, again!)); assert.equal(nextSketch(direct, of), third); assert.ok(isSketchOpen(direct, of, again!), "l'entraînement reste jouable");
  assert.equal(nextSketch(slow, of), again); assert.equal(nextSketch(done(slow, "premiers-pas"), of), again, "réussir en rejouant ne dispense pas");
  for (const k of of.sketches) p = done(p, k.id, 1); assert.equal(nextSketch(p, of), null, "la grande scène est prête");
  assert.deepEqual([p.scenes, p.arcs], [{}, {}], "ni rang ni points");
});

test("une partie d'avant les esquisses garde ses scènes ouvertes, et la sauvegarde retient les nouvelles", () => {
  const of = allScenes[1]!, { sketches: _, ...old } = newProfile(content, 3), p = readProfile(content, { ...old, scenes: { [of.id]: { done: true } } })!;
  assert.deepEqual(p.sketches, {}); assert.equal(nextSketch(p, of), null); assert.equal(nextSketch(saveDraft(newProfile(content, 1), newSession(of, "pixelle", 1)), of), null, "scène commencée");
  const { s } = get("le-virage"), n = newSession(s, "pixelle", 1), q = saveDraft(p, { ...n, phase: "workshop", investigation: { ...n.investigation, unlocked: true } }); assert.ok(readDraft(content, q, s), "le brouillon se relit");
  const r = readProfile(content, JSON.parse(JSON.stringify(done(p, "le-virage"))))!; assert.ok(r.sketches[s.id]!.first_try);
});

test("le contrôle du contenu voit les esquisses abîmées", () => {
  type Bank = Parameters<Parameters<typeof errorsAfter>[0]>[0]; const says = (change: (b: Bank) => void, what: RegExp) => assert.match(errorsAfter(change), what), at = (x: Bank, id: string, i = 0) => (x.scene(id) as any).sketches[i];
  says((x) => { (x.scene("6e-02") as any).sketches.splice(0, 2); }, /2 blocs nouveaux d'un coup/); says((x) => { (x.scene("6e-04") as any).sketches = []; }, /la grande scène demande un bloc jamais vu : glide_to/);
  says((x) => { delete at(x, "6e-01").new_block; }, /annonce-le/); says((x) => { at(x, "6e-02").stage.zones[0].w = 90; }, /garder la taille/); says((x) => { at(x, "6e-02").stage.zones[0].id = "tresor"; }, /pas dessiné/);
  says((x) => { at(x, "6e-02").solution_ast.scripts[0].body[0].args.steps = 40; }, /la solution échoue/);
});

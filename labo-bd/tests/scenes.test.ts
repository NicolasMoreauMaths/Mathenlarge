// Les 28 scènes jouées pour de vrai : d'autres bonnes solutions que la nôtre passent, les fausses échouent, et réparer à moitié ne suffit pas.
import assert from "node:assert/strict";
import { test } from "node:test";
import { judge } from "../src/engine/judge.ts";
import type { Ast } from "../src/schemas/index.ts";
import { add, allScenes, and, answer, ask, ast, b, call, content, costume, define, dx, dy, e, eq, flag, forever, glide, gt, ife, iff, item, left, len, lt, move, on, op2, or, repeat, right, say, sayf, scene, send, sendWait, set, stop, until, v, wait } from "./kit.ts";

const outcome = (id: string, a: Ast) => judge(scene(id), a, content.rules);
const wins = (id: string, what: string, a: Ast) => { const r = outcome(id, a); assert.equal(r.outcome, "success", `${id} ${what} : ${JSON.stringify([r.structure, r.cases.map((c) => [c.blocked_text, c.notice, c.feedback])])}`); };
const loses = (id: string, what: string, a: Ast) => assert.notEqual(outcome(id, a).outcome, "success", `${id} ${what} ne devrait pas réussir`);
/** Toutes les façons de ne réparer qu'une partie : seule la réparation complète réussit. */
const repairs = (id: string, faults: number, build: (...fixed: boolean[]) => Ast) => {
  for (let m = 0; m < 2 ** faults; m++) { const fixed = Array.from({ length: faults }, (_, i) => (m & (1 << i)) !== 0); (fixed.every(Boolean) ? wins : loses)(id, `réparé ${fixed}`, build(...fixed)); }
};

test("la solution de chaque scène réussit, le script de départ échoue avec une explication", () => {
  for (const s of allScenes) {
    assert.equal(judge(s, s.solution_ast, content.rules).outcome, "success", s.id);
    const start = judge(s, s.starter_ast, content.rules), shown = start.cases[start.shown]!;
    assert.notEqual(start.outcome, "success", s.id);
    assert.ok(shown.blocked_text ?? shown.feedback[0] ?? start.structure[0], `${s.id} : aucun message pour l'élève`);
  }
});

test("sabotages : une réparation partielle ne suffit jamais", () => {
  repairs("6e-06", 2, (x, y) => ast(flag("hero", ...(x ? [sayf("Qui a gommé le ciel ?"), send("QUESTION")] : [send("QUESTION"), sayf("Qui a gommé le ciel ?")])), on("croquis", "QUESTION", sayf("Le Gommeur !"), send("RÉPONSE")), on("hero", y ? "RÉPONSE" : "QUESTION", sayf("Alors, on y va !"))));
  repairs("5e-04", 2, (x, y) => ast(flag("caisse", ...(y ? [set("tours", 0)] : []), repeat(x ? 8 : 10, [...(y ? [] : [set("tours", 0)]), dx(30), add("tours")]))));
  repairs("4e-05", 2, (x, y) => ast(define("hero", "couloir", ["longueur"], move(x ? e("param", { param: "longueur" }) : 100), right), flag("hero", ...(y ? [100, 60, 140] : [100, 140, 60]).map((n) => call("couloir", n)))));
  // Avec « = » et sans remise à 0, le cadran saute par-dessus 10 : le garde-fou doit arrêter la scène.
  repairs("4e-07", 3, (x, y, z) => ast(flag("hero", ...(x ? [set("cadran", 0)] : []), until((y ? eq : gt)(v("cadran"), 10), [add("cadran", 2)]), ife((z ? and : or)(eq(v("cadran"), 10), eq(v("alarme"), 0)), [send("OUVRIR")], [sayf("On recule !")]))));
  repairs("3e-06", 3, (x, y, z) => ast(flag("hero", set("i", x ? 1 : 0), set("alertes", 0), repeat(len("capteurs"), [iff(eq(item(v("i"), "capteurs"), 1), [(y ? add : set)("alertes", 1)]), add("i")]), ife(gt(v("alertes"), z ? 1 : 2), [send("VERROU")], [sayf("Fausse alerte")]))));
});

test("6e : d'autres chemins mènent au but", () => {
  wins("6e-02", "avec tourner à gauche", ast(flag("hero", move(200), left, move(120))));
  loses("6e-02", "en haut d'abord, dans l'encre", ast(flag("hero", left, move(120), right, move(200))));
  const lamps: [number, number][] = [[120, 240], [240, 80], [400, 200]];
  wins("6e-04", "avec aller à", ast(flag("hero", ...lamps.map(([x, y]) => b("go_to_xy", { x, y })))));
  loses("6e-04", "mauvais ordre", ast(flag("hero", glide(1, 240, 80), glide(1, 120, 240), glide(1, 400, 200))));
  wins("6e-05", "costume suivant", ast(flag("hero", send("LAMPE")), on("croquis", "LAMPE", b("next_costume"))));
  const signal = on("croquis", "SIGNAL", costume("allumé"));
  loses("6e-07", "sans se changer", ast(flag("hero", glide(2, 360, 240), send("SIGNAL")), signal));
  loses("6e-07", "message trop tôt", ast(flag("hero", costume("héros"), send("SIGNAL"), glide(2, 360, 240)), signal));
});

test("5e : boucles, conditions et cas limites", () => {
  wins("5e-01", "haut puis droite", ast(flag("hero", repeat(6, [dy(30), dx(40)]))));
  loses("5e-01", "recopié 6 fois", ast(flag("hero", ...Array.from({ length: 6 }, () => [dx(40), dy(30)]).flat())));
  loses("5e-02", "sans vider la boîte", ast(flag("hero", repeat(6, [add("jetons", 2)]), send("LIVRAISON"))));
  wins("5e-03", "deux « si »", ast(flag("portique", ask, iff(eq(answer, 27), [sayf("Entrez !")]), iff(eq(answer, 28), [sayf("Halte !")]), iff(eq(answer, 72), [sayf("Halte !")]))));
  wins("5e-05", "comparaison retournée", ast(flag("boitier", ife(lt(5, v("pression")), [send("SOUPAPE")], [sayf("Tout va bien")]))));
  loses("5e-05", "limite à 4", ast(flag("boitier", ife(gt(v("pression"), 4), [send("SOUPAPE")], [sayf("Tout va bien")]))));
  loses("5e-06", "à droite", ast(flag("hero", repeat(4, [move(120), right]))));
  loses("5e-07", "sans vider la boîte", ast(flag("hero", repeat(5, [ask, iff(eq(answer, 8), [add("suspects")])]), say(v("suspects")))));
});

test("4e : attentes, logique et blocs personnalisés", () => {
  loses("4e-01", "pause fixe", ast(flag("hero", wait(2), move(320))));
  wins("4e-01", "plus petit que 1", ast(flag("hero", b("wait_until", { condition: lt(v("laser"), 1) }), move(320))));
  wins("4e-02", "indéfiniment puis stop", ast(flag("hero", forever([iff(e("touching", { target: "porte" }), [sayf("TOC TOC"), stop]), move(10)]))));
  const sas = (c: Parameters<typeof ife>[0]) => ast(flag("hero", ife(c, [send("OUVRIR")], [sayf("On attend")])));
  loses("4e-03", "ou", sas(or(eq(v("badge"), 1), eq(v("alarme"), 0))));
  wins("4e-03", "non", sas(and(eq(v("badge"), 1), e("not", { a: eq(v("alarme"), 1) }))));
  wins("4e-03", "« si » imbriqués", ast(flag("hero", ife(eq(v("badge"), 1), [ife(eq(v("alarme"), 1), [sayf("On attend")], [send("OUVRIR")])], [sayf("On attend")]))));
  wins("4e-04", "sans boucle", ast(define("hero", "saut", [], dy(60), dx(80), dy(-60)), flag("hero", call("saut"), dx(40), call("saut"), dx(40), call("saut"), dx(40))));
  loses("4e-04", "sans sauter", ast(define("hero", "saut", [], dx(80)), flag("hero", repeat(3, [call("saut"), dx(40)]))));
  loses("4e-06", "sans vider la boîte", ast(scene("4e-06").starter_ast.scripts[0]!, flag("hero", b("wait_until", { condition: eq(v("rondes"), 3) }), move(380)), on("hero", "RONDE", add("rondes"))));
  wins("4e-07", "répéter 5 fois", ast(flag("hero", set("cadran", 0), repeat(5, [add("cadran", 2)]), ife(and(eq(v("cadran"), 10), eq(v("alarme"), 0)), [send("OUVRIR")], [sayf("On recule !")]))));
});

test("3e : états, listes et synchronisation", () => {
  wins("3e-01", "modulo", ast(on("console", "BOUTON", set("etat", op2("modulo", op2("add", v("etat"), 1), 3)))));
  loses("3e-01", "sans retour à 0", ast(on("console", "BOUTON", add("etat"))));
  wins("3e-02", "jusqu'à la fin de la liste", ast(flag("hero", set("i", 1), set("total", 0), until(gt(v("i"), len("codes")), [add("total", item(v("i"), "codes")), add("i")]), say(v("total")))));
  loses("3e-02", "i commence à 0", ast(flag("hero", set("i", 0), set("total", 0), repeat(len("codes"), [add("total", item(v("i"), "codes")), add("i")]), say(v("total")))));
  const rail = scene("3e-04").starter_ast.scripts.slice(0, 2);
  loses("3e-04", "sans attendre", ast(...rail, flag("hero", send("PORTE A"), send("PORTE B"), sayf("Tout est ouvert !"))));
  loses("3e-04", "ordre inverse", ast(...rail, flag("hero", sendWait("PORTE B"), sendWait("PORTE A"), sayf("Tout est ouvert !"))));
  const team = scene("3e-07").starter_ast.scripts.slice(0, 2);
  const last = (s: typeof send) => ast(...team, flag("hero", set("i", 1), repeat(len("ordres"), [ife(eq(item(v("i"), "ordres"), "encre"), [s("DESSINER")], [s("PROTÉGER")]), add("i")]), say("Achille")));
  wins("3e-07", "répéter longueur", last(sendWait));
  loses("3e-07", "sans attendre", last(send));
});

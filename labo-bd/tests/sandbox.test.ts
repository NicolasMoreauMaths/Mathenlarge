// Le bac à sable : blocs un par un, déplacements, décor, messages, garde-fous, et relecture des évènements.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { applyEvent, openingView } from "../src/engine/sandbox/events.ts";
import { pace } from "../src/engine/sandbox/pace.ts";
import { Playback } from "../src/engine/sandbox/playback.ts";
import { judge } from "../src/engine/judge.ts";
import type { Scene, Zone } from "../src/schemas/index.ts";
import { add, allScenes, and, answer, ask, ast, b, bare, call, content, costume, define, dx, dy, e, eq, flag, forever, glide, gt, ife, iff, item, kinds, left, len, lt, move, on, op2, or, play, repeat, right, say, sayf, send, sendWait, set, spoken, stop, until, v, wait } from "./kit.ts";

const zone = (id: string, x: number, more: Partial<Zone> = {}): Zone => ({ id, name: id, kind: "door", x, y: 0, w: 20, h: 40, state: "on", hazard: false, ...more });
const trap = (id: string, x: number, more: Partial<Zone> = {}) => zone(id, x, { hazard: true, blocked_text: `pris par ${id}`, ...more });
const hero = (box: ReturnType<typeof play>) => { const { x, y } = box.view.actors.hero!; return [x, y]; };

test("calculs : sans poussière, virgule décimale, reste toujours positif", () => {
  assert.equal(spoken(op2("add", 0.1, 0.2)), "0,3");
  assert.equal(spoken(op2("divide", 7, 2)), "3,5");
  assert.equal(spoken(op2("multiply", "2,5", 4)), "10");
  assert.equal(spoken(op2("modulo", -1, 3)), "2");
  assert.equal(spoken(op2("subtract", "bonjour", 3)), "-3");
  assert.equal(spoken(e("join", { a: "an ", b: 5 })), "an 5");
});

test("comparaisons : nombres entre eux, textes sans majuscules ni accents", () => {
  const yes = (c: ReturnType<typeof eq>) => play([flag("hero", ife(c, [say("oui")], [say("non")]))]).said[0]!.text;
  assert.deepEqual([yes(gt(10, 9)), yes(gt("10", "9")), yes(eq("ZOÉ", "zoe")), yes(eq(-5, 5)), yes(eq("5,0", 5)), yes(lt("abricot", "banane"))], ["oui", "oui", "oui", "non", "oui", "oui"]);
  assert.deepEqual([yes(and(gt(2, 1), gt(1, 2))), yes(or(gt(2, 1), gt(1, 2))), yes(e("not", { a: gt(1, 2) })), yes(e("list_contains", { list: "liste", value: "zoe" }))], ["non", "oui", "oui", "oui"]);
});

test("boîtes et listes", () => {
  const box = play([flag("hero", set("a", 5), add("a", 2), set("b", item(2, "liste")), b("list_add", { value: v("a"), list: "liste" }), say(len("liste")), say(item(9, "liste")))]);
  assert.deepEqual(box.view.variables, { a: 7, b: 7 });
  assert.deepEqual(box.view.lists.liste, [4, 7, "Zoé", 7]);
  assert.deepEqual(box.said.map((s) => s.text), ["4"], "un élément absent est vide, il ne se dit pas");
  assert.deepEqual(play([flag("hero", b("list_clear", { list: "liste" }))]).view.lists.liste, []);
});

test("déplacements : directions de Scratch, tour complet, glissement", () => {
  assert.deepEqual(hero(play([flag("hero", move(50), left, move(30))])), [50, 30]);
  assert.deepEqual(hero(play([flag("hero", repeat(4, [move(60), right]))])), [0, 0]);
  assert.deepEqual([1, 2].map((n) => play([flag("hero", repeat(n, [right]))]).view.actors.hero!.direction), [180, -90]);
  const g = play([flag("hero", glide(1, 100, 50))]);
  assert.deepEqual([...hero(g), g.events.at(-1)!.at], [100, 50, 1]);
  assert.ok(kinds(g, "move").length === 20);
});

test("une zone dangereuse se traverse en marchant, pas en se téléportant ; le héros s'arrête à son bord", () => {
  const laser = (s: Scene) => { s.stage.zones = [trap("laser", 100)]; };
  const walk = play([flag("hero", move(200))], laser);
  assert.equal(walk.view.blocked, "pris par laser");
  assert.ok(Math.abs(hero(walk)[0]! - 90) < 0.001);
  assert.equal(play([flag("hero", b("go_to_xy", { x: 200, y: 0 }))], laser).view.blocked, null);
  assert.equal(play([flag("hero", dy(50), dx(200))], laser).view.blocked, null);
  assert.equal(play([flag("ami", move(-200))], laser).view.blocked, null, "le décor ne prend que les personnages programmés");
});

test("un laser qui clignote : passer au bon moment, et ne pas s'arrêter dessous", () => {
  const blink = (s: Scene) => { s.stage.zones = [trap("laser", 100, { cycle: { on: 2, off: 2, phase: 0, variable: "a" } })]; };
  assert.equal(play([flag("hero", b("wait_until", { condition: eq(v("a"), 0) }), move(200))], blink).view.blocked, null);
  const stay = play([flag("hero", wait(2), move(100), wait(5))], blink);
  assert.equal(stay.view.blocked, "pris par laser");
  assert.equal(stay.events.at(-1)!.at, 4);
  assert.equal(play([flag("hero", move(200))], blink, { zones: { laser: { phase: 2 } } }).view.blocked, null, "l'essai peut décaler le cycle");
});

test("réactions : première condition remplie seulement, retard, enchaînement", () => {
  const scenery = (s: Scene) => {
    s.stage.zones = [zone("porte", 200)];
    s.stage.reactions = [
      { id: "habillé", when: { type: "said", actor: "hero", text: "Sésame" }, given: [{ type: "costume", actor: "hero", costume: "héros" }], delay: 1, do: [{ type: "zone", zone: "porte", state: "off" }, { type: "onomatopoeia", text: "CLAC !" }] },
      { id: "sinon", when: { type: "said", actor: "hero", text: "Sésame" }, do: [{ type: "say", actor: "ami", text: "Qui es-tu ?" }] },
    ];
  };
  const ok = play([flag("hero", costume("héros"), say("SESAME !"))], scenery);
  assert.equal(ok.view.zones.porte, "off");
  assert.deepEqual(kinds(ok, "zone", "onomatopoeia").map((x) => x.at), [1, 1]);
  const no = play([flag("hero", say("sésame"))], scenery);
  assert.deepEqual([no.view.zones.porte, no.view.actors.ami!.bubble?.text, no.said.length], ["on", "Qui es-tu ?", 1]);
});

test("messages : plusieurs scripts à la fois, attente de leur fin, relance", () => {
  const order = (first: typeof send) => play([flag("hero", first("PING"), say("fini")), on("ami", "PING", wait(1), say("ami"))]).said.map((s) => s.text);
  assert.deepEqual(order(send), ["fini", "ami"]);
  assert.deepEqual(order(sendWait), ["ami", "fini"]);
  assert.deepEqual(play([flag("hero", send("PING"), wait(0.5), send("PING")), on("ami", "PING", wait(1), say("là"))]).said.length, 1, "un script relancé repart du début");
  assert.deepEqual(play([on("hero", "PING", add("a"))], undefined, { events: [{ at: 1, message: "PING" }, { at: 3, message: "PING" }] }).view.variables.a, 2);
});

test("demander : une réponse par question, puis plus rien", () => {
  assert.deepEqual(play([flag("hero", ask, set("a", answer), ask, set("b", answer))], undefined, { answers: [27] }).view.variables, { a: "27", b: "" });
});

test("demander : on voit la question, puis la réponse, et qui parle ; un essai qui déplace le décor le montre déplacé", () => {
  const scene = allScenes.find((s) => s.id === "4e-02-couloir-noir")!, cases = scene.validation_rules.cases;
  const run = judge(scene, scene.solution_ast, content.rules).cases[1]!, tape = pace({ opening: run.opening, events: run.events }), asks = tape.events.filter((x) => x.type === "ask");
  assert.equal(asks.length, 1); const a = asks[0]!; assert.ok(a.type === "ask" && a.nth === 0 && a.until !== null && a.until > a.at + 1, "la question reste à l'écran le temps d'être lue");
  const v = openingView(scene, cases[1]!); for (const x of tape.events) { if (x.at > a.at) break; applyEvent(v, x); }
  assert.deepEqual([v.asked?.actor, v.asked?.question, v.asked?.answer], ["hero", "Combien de dalles ?", "2"]);
  assert.equal(scene.stage.reply?.by, "interphone"); assert.ok(scene.stage.actors.some((x) => x.id === "interphone" && x.visible), "celui qui répond est sur la scène");
  // La porte n'est pas au même endroit selon la nuit : la vue d'ouverture la place là où l'essai la met.
  assert.deepEqual(cases.map((c) => openingView(scene, c).spots.porte!.x), [0, -120, 160]);
});
test("blocs personnalisés : paramètres, et « stop » qui n'arrête que le bloc", () => {
  const box = play([define("hero", "pas", ["n"], iff(gt(e("param", { param: "n" }), 50), [stop]), move(e("param", { param: "n" }))), flag("hero", call("pas", 20), call("pas", 60), call("pas", 30))]);
  assert.deepEqual(hero(box), [50, 0]);
});

test("« stop » sort de toutes les boucles ; « stop tout » arrête aussi les autres", () => {
  assert.equal(play([flag("hero", repeat(5, [repeat(5, [add("a"), iff(eq(v("a"), 3), [stop])])]), add("a", 100))]).view.variables.a, 3);
  assert.equal(play([flag("hero", wait(1), b("stop", { what: "tout" })), flag("ami", forever([add("a"), wait(0.4)]))]).view.variables.a, 3);
});

test("garde-fous : rien ne tourne sans fin, et chaque cas a son explication", () => {
  const notice = (scripts: Parameters<typeof play>[0], change?: (s: Scene) => void) => { const start = performance.now(), box = play(scripts, change); assert.ok(performance.now() - start < 1500, "trop lent"); assert.ok(box.over); return box.notice; };
  assert.equal(notice([flag("hero", forever([add("a")]))]), "time_up");
  assert.equal(notice([flag("hero", b("wait_until", { condition: gt(1, 2) }))]), "time_up");
  assert.equal(notice([flag("hero", forever([]))]), "time_up");
  assert.equal(notice([flag("hero", forever(Array.from({ length: 200 }, () => add("a"))))]), "too_many_steps");
  assert.equal(notice([flag("hero", repeat(1e12, [add("a")]))]), "time_up");
  assert.equal(notice([on("hero", "PING", send("PONG")), on("ami", "PONG", send("PING")), flag("hero", send("PING"))]), "message_echo");
  assert.equal(notice([define("hero", "moi", [], call("moi"), call("moi")), flag("hero", call("moi"))]), "call_echo");
  assert.equal(notice([flag("hero", set("a", op2("divide", 5, v("b"))))]), "divide_by_zero");
  assert.equal(notice([flag("hero", set("a", op2("modulo", 5, 0)))]), "divide_by_zero");
  // Un décor qui tourne encore n'est pas la faute de l'élève.
  assert.equal(notice([{ ...flag("ami", forever([wait(1)])), locked: true }, flag("hero", move(10))]), null);
});

test("un script qui tourne encore réussit quand même si tous les buts sont atteints", () => {
  const goal = (equals: number) => bare((s) => { s.validation_rules.cases[0]!.goals = [{ type: "variable", name: "b", equals, feedback: "Regarde la boîte b." }]; });
  const loop = ast(flag("hero", set("b", 1), forever([add("a")])));
  assert.equal(judge(goal(1), loop, content.rules).outcome, "success");
  const missed = judge(goal(2), loop, content.rules);
  assert.deepEqual([missed.outcome, missed.cases[0]!.notice, missed.cases[0]!.feedback], ["logic_gap", "time_up", ["Regarde la boîte b."]]);
});

test("cases vides, zéro répétition, nombres énormes : rien ne plante", () => {
  const box = play([flag("hero", move(null), repeat(null, [add("a")]), repeat(-3, [add("a")]), iff(null, [add("a")]), costume(""), b("broadcast", { message: null }), set("inconnue", 3), call("absent"), set("b", op2("multiply", "1e300", 9)), move(op2("multiply", 9e200, 9e200)))]);
  assert.deepEqual([box.view.variables.a, box.notice, ...hero(box)], [0, null, 0, 0]);
});

test("toujours pareil : aucun hasard ni horloge dans le bac à sable", () => {
  for (const s of allScenes) assert.deepEqual(judge(s, s.solution_ast, content.rules), judge(s, s.solution_ast, content.rules));
  const dir = new URL("../src/engine/sandbox/", import.meta.url);
  for (const f of readdirSync(dir)) assert.doesNotMatch(readFileSync(new URL(f, dir), "utf8"), /Math\.random|Date\b|performance|setTimeout/, f);
});

test("relire les évènements redonne exactement la même fin, en continu comme pas à pas", () => {
  for (const s of allScenes) for (const k of judge(s, s.solution_ast, content.rules).cases) {
    const end = structuredClone(k.opening);
    for (const x of k.events) applyEvent(end, x);
    const film = new Playback(k), steps = new Playback(k);
    let seen = 0;
    while (!film.done) seen += film.advance(0.13).length;
    while (!steps.done) steps.stepBlock();
    assert.equal(seen, k.events.length);
    assert.deepEqual(film.view, end, s.id);
    assert.deepEqual(steps.view, end, s.id);
  }
});

test("lecture : bloc allumé, retour en arrière, bulles qui s'effacent", () => {
  const box = play([flag("hero", sayf("Un", 1), sayf("Deux", 1), move(10))]), id = box.events.find((x) => x.type === "block")!;
  const film = new Playback(box);
  film.stepBlock();
  assert.equal([...film.current.values()][0], id.type === "block" ? id.ref : "");
  film.advance(0.5);
  assert.equal(film.bubble("hero")?.text, "Un");
  film.advance(1);
  assert.equal(film.bubble("hero")?.text, "Deux");
  film.advance(9);
  assert.deepEqual([film.done, film.bubble("hero"), film.current.size, film.view.actors.hero!.x], [true, null, 0, 10]);
  film.seek(0.5);
  assert.deepEqual([film.done, film.bubble("hero")?.text, film.view.actors.hero!.x], [false, "Un", 0]);
});

test("chaque bloc de la palette est compris par le bac à sable", () => {
  for (const def of content.palette.blocks) {
    if (def.shape === "hat") continue;
    const args = Object.fromEntries(def.params.map((p) => [p.name, p.type === "boolean" ? gt(2, 1) : p.type === "number" || p.type === "direction" ? 1 : p.type === "variable" ? "a" : p.type === "list" ? "liste" : p.type === "message" ? "PING" : p.type === "target" ? "bord" : p.type === "costume" ? "civil" : p.type === "stop" ? "tout" : "x"]));
    const block = def.shape === "reporter" ? say(e(def.op, args)) : def.shape === "boolean" ? iff(e(def.op, args), []) : b(def.op, args, def.shape === "c_block" ? { body: [] } : def.shape === "c_else" ? { body: [], else: [] } : {});
    assert.doesNotThrow(() => play([flag("hero", block)]), def.op);
  }
});

test("toucher le bord et un autre personnage", () => {
  const t = (target: string) => e("touching", { target });
  assert.deepEqual(hero(play([flag("hero", until(t("bord"), [move(40)]))])), [240, 0]);
  assert.deepEqual(hero(play([flag("hero", until(t("ami"), [move(20)]))])), [80, 0]);
});

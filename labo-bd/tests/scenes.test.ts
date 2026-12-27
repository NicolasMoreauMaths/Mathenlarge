// Les 28 scènes et leurs hors-série (« 5e-04+ ») joués pour de vrai : d'autres bonnes solutions que la nôtre passent, les fausses échouent, et réparer à moitié ne suffit pas.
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
  repairs("6e-06+", 2, (x, y) => ast(flag("hero", ...(x ? [sayf("Qui a gommé le ciel ?"), send("QUESTION")] : [send("QUESTION"), sayf("Qui a gommé le ciel ?")])), on("croquis", "QUESTION", sayf("Le Gommeur !"), send("RÉPONSE")), on("hero", y ? "RÉPONSE" : "QUESTION", sayf("Alors, on y va !"))));
  repairs("5e-04+", 2, (x, y) => ast(flag("caisse", repeat(x ? 8 : 10, [dx(30)]), costume("ouverte"), repeat(8, [dx(y ? -30 : 30)]))));
  repairs("4e-05+", 2, (x, y) => ast(define("hero", "couloir", ["longueur"], move(x ? e("param", { param: "longueur" }) : 100), right), flag("hero", ...(y ? [100, 60, 140] : [100, 140, 60]).map((n) => call("couloir", n)))));
  // Avec « = » et sans remise à 0, le cadran saute par-dessus 10 : le garde-fou doit arrêter la scène.
  repairs("4e-07+", 3, (x, y, z) => ast(flag("hero", ...(x ? [set("cadran", 0)] : []), until((y ? eq : gt)(v("cadran"), 10), [add("cadran", 2)]), ife((z ? and : or)(eq(v("cadran"), 10), eq(v("alarme"), 0)), [send("OUVRIR")], [sayf("On recule !")]))));
  repairs("3e-06+", 3, (x, y, z) => ast(flag("hero", set("i", x ? 1 : 0), set("alertes", 0), repeat(len("capteurs"), [iff(eq(item(v("i"), "capteurs"), 1), [(y ? add : set)("alertes", 1)]), add("i")]), ife(gt(v("alertes"), z ? 1 : 2), [send("VERROU")], [sayf("Fausse alerte")]))));
});

test("6e : d'autres chemins mènent au but", () => {
  wins("6e-02", "avec tourner à gauche", ast(flag("hero", move(200), left, move(120))));
  loses("6e-02", "en haut d'abord, dans l'encre", ast(flag("hero", left, move(120), right, move(200))));
  const lamps: [number, number][] = [[120, 240], [240, 80], [400, 200]];
  wins("6e-04+", "avec aller à", ast(flag("hero", ...lamps.map(([x, y]) => b("go_to_xy", { x, y })))));
  loses("6e-04+", "mauvais ordre", ast(flag("hero", glide(1, 240, 80), glide(1, 120, 240), glide(1, 400, 200))));
  wins("6e-05+", "costume suivant", ast(flag("hero", send("LAMPE")), on("croquis", "LAMPE", b("next_costume"))));
  const signal = on("croquis", "SIGNAL", costume("allumé"));
  loses("6e-07+", "sans se changer", ast(flag("hero", glide(2, 360, 240), send("SIGNAL")), signal));
  loses("6e-07+", "message trop tôt", ast(flag("hero", costume("héros"), send("SIGNAL"), glide(2, 360, 240)), signal));
});

test("5e : boucles, conditions et cas limites", () => {
  wins("5e-01+six-marches", "haut puis droite", ast(flag("hero", repeat(6, [dy(30), dx(40)]))));
  loses("5e-01+six-marches", "recopié 6 fois", ast(flag("hero", ...Array.from({ length: 6 }, () => [dx(40), dy(30)]).flat())));
  const T = sayf("TOURNE", 1), C = sayf("CLIC", 1), L = sayf("LIVRAISON");
  loses("5e-02+", "six tours d'un coup", ast(flag("hero", repeat(6, [T]), L))); loses("5e-02+", "un CLIC à chaque tour", ast(flag("hero", repeat(6, [T, C]), L))); loses("5e-02+", "sans boucle dans la boucle", ast(flag("hero", repeat(2, [T, T, T, C]), L)));
  loses("5e-02+trois-blocs", "comme avant", ast(flag("hero", repeat(2, [repeat(3, [T]), C]), L))); wins("5e-02+trois-blocs", "débloquer d'abord", ast(flag("hero", repeat(2, [C, repeat(3, [T])]), L)));
  wins("5e-03+", "deux « si »", ast(flag("portique", ask, iff(eq(answer, 27), [sayf("Entrez !")]), iff(eq(answer, 28), [sayf("Halte !")]), iff(eq(answer, 72), [sayf("Halte !")]))));
  wins("5e-05+", "comparaison retournée", ast(flag("boitier", ife(lt(5, v("pression")), [send("SOUPAPE")], [sayf("Tout va bien")]))));
  loses("5e-05+", "limite à 4", ast(flag("boitier", ife(gt(v("pression"), 4), [send("SOUPAPE")], [sayf("Tout va bien")]))));
  loses("5e-06", "à droite", ast(flag("hero", repeat(4, [move(120), right]))));
  const who = (test: Parameters<typeof ife>[0]) => ast(flag("hero", repeat(5, [ask, ife(test, [sayf("Voleur !", 1)], [sayf("Passez !", 1)])])));
  wins("5e-07+", "réponse retournée", who(eq(8, answer))); loses("5e-07+", "plus grand que 7", who(gt(answer, 7))); loses("5e-07+au-dessus-de-cinq", "5 compris", who(gt(answer, 4)));
  // En 5e, on lit une boîte, mais on ne la modifie jamais : ça s'apprend en 4e, barreau par barreau. Même dans un hors-série.
  for (const s of allScenes.filter((x) => x.id.startsWith("5e"))) for (const b of s.hors_serie?.available_blocks ?? []) assert.ok(!["set_variable", "change_variable"].includes(b), `${s.id} : ${b}`);
});

test("4e : attentes, logique et blocs personnalisés", () => {
  loses("4e-01+", "pause fixe", ast(flag("hero", wait(2), move(320))));
  wins("4e-01+", "plus petit que 1", ast(flag("hero", b("wait_until", { condition: lt(v("laser"), 1) }), move(320))));
  wins("4e-02+", "indéfiniment puis stop", ast(flag("hero", forever([iff(e("touching", { target: "porte" }), [sayf("TOC TOC"), stop]), move(10)]))));
  const sas = (c: Parameters<typeof ife>[0]) => ast(flag("hero", ife(c, [send("OUVRIR")], [sayf("On attend")])));
  loses("4e-03+", "ou", sas(or(eq(v("badge"), 1), eq(v("alarme"), 0))));
  wins("4e-03+", "non", sas(and(eq(v("badge"), 1), e("not", { a: eq(v("alarme"), 1) }))));
  wins("4e-03+", "« si » imbriqués", ast(flag("hero", ife(eq(v("badge"), 1), [ife(eq(v("alarme"), 1), [sayf("On attend")], [send("OUVRIR")])], [sayf("On attend")]))));
  wins("4e-04+", "sans boucle", ast(define("hero", "saut", [], dy(60), dx(80), dy(-60)), flag("hero", call("saut"), dx(40), call("saut"), dx(40), call("saut"), dx(40))));
  loses("4e-04+", "sans sauter", ast(define("hero", "saut", [], dx(80)), flag("hero", repeat(3, [call("saut"), dx(40)]))));
  loses("4e-06+", "sans vider la boîte", ast(scene("4e-06+").starter_ast.scripts.find((x) => x.locked)!, flag("hero", b("wait_until", { condition: eq(v("rondes"), 3) }), move(380)), on("hero", "RONDE", add("rondes"))));
  wins("4e-07+", "répéter 5 fois", ast(flag("hero", set("cadran", 0), repeat(5, [add("cadran", 2)]), ife(and(eq(v("cadran"), 10), eq(v("alarme"), 0)), [send("OUVRIR")], [sayf("On recule !")]))));
});

test("3e : états, listes et synchronisation", () => {
  wins("3e-01+deux-blocs", "modulo", ast(on("console", "BOUTON", set("état", op2("modulo", op2("add", v("état"), 1), 3)))));
  loses("3e-01+deux-blocs", "sans retour à 0", ast(on("console", "BOUTON", add("état"))));
  wins("3e-02+", "jusqu'à la fin de la liste", ast(flag("hero", set("i", 1), set("total", 0), until(gt(v("i"), len("codes")), [add("total", item(v("i"), "codes")), add("i")]), say(v("total")))));
  loses("3e-02+", "i commence à 0", ast(flag("hero", set("i", 0), set("total", 0), repeat(len("codes"), [add("total", item(v("i"), "codes")), add("i")]), say(v("total")))));
  const rail = scene("3e-04+").starter_ast.scripts.filter((x) => x.locked);
  loses("3e-04+", "sans attendre", ast(...rail, flag("hero", send("PORTE A"), send("PORTE B"), sayf("Tout est ouvert !"))));
  loses("3e-04+", "ordre inverse", ast(...rail, flag("hero", sendWait("PORTE B"), sendWait("PORTE A"), sayf("Tout est ouvert !"))));
  const team = scene("3e-07+").starter_ast.scripts.filter((x) => x.locked);
  const last = (s: typeof send) => ast(...team, flag("hero", set("i", 1), repeat(len("ordres"), [ife(eq(item(v("i"), "ordres"), "encre"), [s("DESSINER")], [s("PROTÉGER")]), add("i")]), say("Achille")));
  wins("3e-07+", "répéter longueur", last(sendWait));
  loses("3e-07+", "sans attendre", last(send));
});

// ── L'histoire principale, au niveau de chaque classe ──
const to = (target: string) => b("glide_to", { target });
test("histoire : réparer un sabotage à moitié ne suffit jamais", () => {
  const ask1 = sayf("Qui a gommé le ciel ?"), go = sayf("Alors, on y va !"), robot = scene("6e-06").starter_ast.scripts.find((x) => x.locked)!;
  repairs("6e-06", 1, (x) => ast(flag("hero", ...(x ? [ask1, wait(2)] : [wait(2), ask1]), go), robot));
  loses("6e-06", "sans laisser répondre", ast(flag("hero", ask1, go, wait(2)), robot));
  repairs("5e-04", 2, (x, y) => ast(flag("caisse", repeat(x ? 8 : 10, [dx(30), ...(y ? [] : [costume("ouverte")])]), ...(y ? [costume("ouverte")] : []))));
  repairs("4e-05", 1, (x) => ast(flag("hero", set("longueur", 60), repeat(3, [move(v("longueur")), right, (x ? add : set)("longueur", 40)]))));
  repairs("4e-07", 3, (x, y, z) => { const yes = [send("OUVRIR")], no = [sayf("On recule !")]; return ast(flag("hero", set("cadran", x ? 0 : 4), repeat(y ? 5 : 4, [add("cadran", 2)]), ife(eq(v("alarme"), 0), z ? yes : no, z ? no : yes))); });
  repairs("3e-06", 3, (x, y, z) => ast(flag("hero", ...(x ? [set("alertes", 0)] : []), repeat(4, [...(x ? [] : [set("alertes", 0)]), ask, iff(eq(answer, 1), [(y ? add : set)("alertes", 1)])]), ife(gt(v("alertes"), z ? 1 : 2), [send("VERROU")], [sayf("Fausse alerte")]))));
});

test("histoire : les erreurs qu'un élève fera vraiment échouent, et les autres bons chemins passent", () => {
  loses("6e-02", "trop court", ast(flag("hero", move(200), b("point_direction", { degrees: 0 }), move(40))));
  loses("6e-04", "mauvais ordre", ast(flag("hero", to("etoile"), to("lune"), to("soleil"))));
  loses("6e-05", "sans attendre", ast(flag("hero", sayf("LAMPE"), sayf("Bonjour !")))); loses("6e-05", "mauvais mot", ast(flag("hero", sayf("Debout"), wait(4), sayf("Bonjour !"))));
  wins("6e-05", "en attendant plus longtemps", ast(flag("hero", sayf("LAMPE"), wait(6), sayf("Bonjour !"))));
  loses("6e-07", "sans se changer", ast(flag("hero", to("antenne"), sayf("SIGNAL"))));
  loses("6e-07", "mot dit trop tôt", ast(flag("hero", costume("héros"), sayf("SIGNAL"), to("antenne"))));
  loses("5e-01", "une marche de trop", ast(flag("hero", ...Array.from({ length: 4 }, () => [dx(40), dy(30)]).flat())));
  loses("5e-02", "livraison dans la boucle", ast(flag("hero", repeat(6, [sayf("TOURNE"), sayf("LIVRAISON")])))); loses("5e-02", "un tour de moins", ast(flag("hero", repeat(5, [sayf("TOURNE")]), sayf("LIVRAISON"))));
  wins("5e-02", "avec une pause à chaque tour", ast(flag("hero", repeat(6, [sayf("tourne"), wait(1)]), sayf("livraison"))));
  loses("5e-03", "numéro écrit d'avance", ast(flag("portique", ask, sayf("27"), sayf("Entrez !"))));
  loses("5e-05", "résultat écrit d'avance", ast(flag("boitier", ask, sayf("14"))));
  loses("5e-07", "un seul robot", ast(flag("hero", ask, sayf(op2("subtract", answer, 8)))));
  loses("4e-01", "d'un trait", ast(flag("hero", wait(2), move(320))));
  loses("4e-01", "deux rayons à la fois", ast(flag("hero", repeat(2, [wait(2), move(160)]))));
  loses("4e-02", "distance écrite d'avance", ast(flag("hero", ask, move(200), sayf("TOC TOC"))));
  loses("4e-03", "à l'envers", ast(flag("hero", ife(eq(v("badge"), 1), [sayf("On attend")], [sayf("Ouverture")]))));
  const [course] = scene("4e-04").starter_ast.scripts.filter((x) => x.locked);
  loses("4e-04", "sans vider la boîte", ast(course!, on("hero", "SAUT", add("sauts"))));
  loses("4e-04", "sans compter", ast(course!, flag("hero", set("sauts", 3))));
  const [brutus] = scene("4e-06").starter_ast.scripts.filter((x) => x.locked), leave = (c: Parameters<typeof iff>[0]) => ast(brutus!, on("hero", "RONDE", iff(c, [move(380)])));
  loses("4e-06", "à la deuxième ronde", leave(eq(v("rondes"), 2))); loses("4e-06", "sans se poser de question", ast(brutus!, on("hero", "RONDE", move(380))));
  const [counter] = scene("3e-01").starter_ast.scripts.filter((x) => x.locked);
  loses("3e-01", "retour au mauvais moment", ast(counter!, on("console", "VOYANT", iff(eq(v("état"), 2), [set("état", 0)])))); loses("3e-01", "toujours à 0", ast(counter!, on("console", "VOYANT", set("état", 0))));
  loses("3e-02", "remplacer au lieu d'ajouter", ast(flag("hero", repeat(3, [ask, set("total", answer)]), say(v("total")))));
  const sort = (c: Parameters<typeof ife>[0]) => ast(flag("hero", ask, ife(c, [sayf("Robot !")], [sayf("Lampe")])));
  loses("3e-03", "et à la place de ou", sort(and(lt(answer, 60), gt(answer, 100)))); loses("3e-03", "une seule limite", sort(gt(answer, 100)));
  const [second] = scene("3e-04").starter_ast.scripts.filter((x) => x.locked), felt = e("touching", { target: "bouton-a" });
  loses("3e-04", "nombre de pas fixe", ast(second!, flag("croquis", repeat(11, [move(10)]), send("PORTE A"))));
  loses("3e-04", "message avant d'arriver", ast(second!, flag("croquis", send("PORTE A"), until(felt, [move(10)]))));
  const team = scene("3e-07").starter_ast.scripts.filter((x) => x.locked);
  wins("3e-07", "avec si, sinon", ast(...team, flag("hero", until(eq(answer, "fin"), [ask, ife(eq(answer, "bouclier"), [send("PROTÉGER")], [iff(eq(answer, "encre"), [send("DESSINER")])])]), say("Achille"))));
  loses("3e-07", "« fin » pris pour un ordre", ast(...team, flag("hero", until(eq(answer, "fin"), [ask, ife(eq(answer, "bouclier"), [send("PROTÉGER")], [send("DESSINER")])]), say("Achille"))));
});

test("histoire : un élève ordinaire a plusieurs chemins, et on les accepte tous", () => {
  const locked = (id: string) => scene(id).starter_ast.scripts.filter((x) => x.locked), times = (n: number, ...x: ReturnType<typeof move>[]) => Array.from({ length: n }, () => x).flat();
  wins("6e-01", "mot en minuscules", ast(flag("hero", sayf("bulle"))));
  wins("6e-02", "une dalle à la fois", ast(flag("hero", ...times(5, move(40)), b("point_direction", { degrees: 0 }), ...times(3, move(40)))));
  wins("6e-03", "avec une pause plus longue", ast(flag("hero", costume("héros"), wait(4), sayf("ENCRE"))));
  wins("6e-05", "avec la pause telle qu'elle sort de la réserve, quatre fois", ast(flag("hero", sayf("lampe"), ...times(4, wait(1)), sayf("bonjour"))));
  wins("6e-06", "avec une pause plus longue", ast(...locked("6e-06"), flag("hero", sayf("Qui a gommé le ciel ?"), wait(3), sayf("Alors, on y va !"))));
  wins("5e-01", "en montant de 30 après chaque pas, marche par marche", ast(flag("hero", ...times(3, dx(40), dy(30)))));
  wins("5e-03", "sans majuscule", ast(flag("portique", ask, sayf(answer), sayf("entrez"))));
  wins("5e-04", "ouvrir après une pause", ast(flag("caisse", repeat(8, [dx(30)]), wait(1), costume("ouverte"))));
  wins("5e-05", "2 fois la réponse", ast(flag("boitier", ask, sayf(op2("multiply", 2, answer))))); wins("5e-05", "réponse plus réponse", ast(flag("boitier", ask, sayf(op2("add", answer, answer)))));
  wins("4e-02", "la réponse à droite", ast(flag("hero", ask, move(op2("multiply", 40, answer)), sayf("toc toc"))));
  wins("4e-03", "en commençant par le badge refusé", ast(flag("hero", ife(eq(v("badge"), 0), [sayf("on attend")], [sayf("ouverture")]))));
  wins("4e-04", "sans boîte à zéro au même endroit", ast(...locked("4e-04"), on("hero", "SAUT", add("sauts")), flag("hero", set("sauts", 0))));
  wins("4e-06", "l'égalité écrite à l'envers", ast(...locked("4e-06"), on("hero", "RONDE", iff(eq(3, v("rondes")), [move(380)]))));
  wins("3e-02", "en vidant quand même la boîte", ast(flag("hero", set("total", 0), repeat(3, [ask, add("total", answer)]), say(v("total")))));
  wins("3e-02", "sans boucle", ast(flag("hero", ...times(3, ask, add("total", answer)), say(v("total")))));
  const robot = [sayf("Robot !")], lamp = [sayf("Lampe")];
  wins("3e-03", "une question, puis l'autre", ast(flag("hero", ask, ife(lt(answer, 60), robot, [ife(gt(answer, 100), robot, lamp)]))));
  wins("3e-03", "en cherchant les lampes", ast(flag("hero", ask, ife(and(gt(answer, 59), lt(answer, 101)), lamp, robot))));
  wins("3e-05", "avec la boîte clé", ast(...locked("3e-05"), define("hero", "décoder", [], ask, sayf(e("letter_of", { index: op2("subtract", answer, v("clé")), text: v("alphabet") }), 1))));
});

test("histoire : la marche reste à la taille de la classe", () => {
  // Blocs à écrire ou à lire, au plus : la première moitié de l'album, puis la seconde. Voir LISEZMOI.md.
  const most = { "6e": [4, 5], "5e": [7, 5], "4e": [5, 8], "3e": [6, 9] } as const;
  for (const arc of content.arcs) for (const [i, s] of arc.scenes.entries()) assert.ok(s.par_block_count <= most[arc.level as keyof typeof most][i < 4 ? 0 : 1], `${s.id} : ${s.par_block_count} blocs`);
  for (const arc of content.arcs.filter((a) => a.level === "3e" || a.level === "4e")) assert.ok(arc.scenes[0]!.par_block_count <= 4, `${arc.id} : première scène trop longue`);
});

test("histoire : rien au-dessus du programme de la classe, et les nouveautés n'arrivent pas dès la première scène", () => {
  const level = (op: string) => content.palette.blocks.find((x) => x.op === op)!, order = ["6e", "5e", "4e", "3e"];
  for (const arc of content.arcs) {
    for (const s of arc.scenes) for (const op of s.available_blocks) { const x = level(op); assert.ok(!x.bonus && order.indexOf(x.level) <= order.indexOf(arc.level), `${s.id} : ${op}`); }
    if (arc.level === "6e") continue; // Tout y est nouveau.
    const fresh = arc.scenes[0]!.available_blocks.filter((op) => level(op).level === arc.level); if (arc.level !== "5e") assert.deepEqual(fresh, [], arc.id);
  }
  assert.ok(content.arcs[0]!.scenes[0]!.available_blocks.filter((x) => x !== "when_flag").length === 1, "la toute première scène ne propose qu'un bloc");
});
